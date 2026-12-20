// Read-only links to existing decisions, reports, allocations and project files.
let pmSummarySelection='';
function pmBlockedProjects(st,records){
    const items=[];
    for(const check of st.localObstructions?.checks||[]){
        if(!['WAITING','LEGAL'].includes(check.status)||!localProjectLive(check.key,st))continue;
        const privateProject=!check.key.startsWith('BUILD|');
        const title=privateProject?'Investim privat':check.title;
        const city=st.municipalities.find(m=>m.id===check.municipalityId);
        items.push({key:check.key,title,detail:(city?.name||'Komuna')+' · '+(check.status==='WAITING'?'Pritet vendimi për pengesën lokale':'Shqyrtim deri më '+diplomaticDate(check.releaseTurn)),type:'local'});
    }
    for(const row of records){
        const p=row.project,v=row.view;
        if(stateDevelopmentGroup(p)!=='ACTIVE')continue;
        const title=p.title||p.name||'Projekt publik';
        if(['highway','rail'].includes(row.source)){
            if(!['BLOCKED','FAILED','REPAIR'].includes(v.phase))continue;
            const detail=v.reason||(row.source==='rail'&&v.phase==='BLOCKED'&&(railBlock(st)||worksHold(st,v.p)))||v.label;
            items.push({key:p.id,title,detail,type:row.source});
        }else if((p.delayReason||p.status==='DELAYED')&&!items.some(x=>x.key==='BUILD|'+p.id)){
            items.push({key:row.key,title,detail:p.delayReason||stateDevelopmentStatus(p),type:'project',sector:p.sectorId||p.sector});
        }
    }
    return items;
}
function pmSummaryData(st,records,deskRows){
    const decisions=deskRows.filter(r=>executiveDeskGroup(r)==='DECISION').map(r=>({
        key:r.key,title:r.title,type:'decision',item:r,
        detail:r.person+' · '+(r.due<st.turnCount?'Afati kaloi':r.due===st.turnCount?'Këtë javë':diplomaticDate(r.due))
    }));
    const reviews=[],funds=[];
    const allocations=new Map(ministryAllocations(st).map(a=>[a.id,a.budgetM/1000]));
    for(const m of st.ministries){
        const term=ministerTerm(st,m.id),report=term&&st.ministerPerformance.reviews.findLast(r=>r.termId===term.id);
        const probation=term?.probation?.status==='ACTIVE';
        if(report&&(report.status==='OPEN'||report.score<60||probation)){
            const status=probation?'Në provë':report.status==='OPEN'?'Për vendim':'Shqyrtuar';
            reviews.push({key:report.id,type:'review',title:m.minister,score:report.score,
                detail:`${m.name} · ${report.score}/100 · ${status}`,warn:report.score<60||probation});
        }
        const budget=allocations.get(m.id)||0,left=ministryRemaining(m.id,st),spent=ministrySpent(m.id,st);
        funds.push({key:m.id,title:m.name,type:'funds',warn:left<=0,ratio:budget?left/budget:0,
            detail:`Lirë ${enterpriseMoney(left)} · Shpenzuar ${enterpriseMoney(spent)} · Ndarja ${enterpriseMoney(budget)}`});
    }
    reviews.sort((a,b)=>Number(b.warn)-Number(a.warn)||a.score-b.score);
    funds.sort((a,b)=>a.ratio-b.ratio);
    return {decisions,reviews,blocks:pmBlockedProjects(st,records),funds};
}
function pmSummaryMarkup(data){
    const e=catalogEscape;
    const groups=[
        ['decisions','Dosje për vendim','Kërkesa, dosje dhe ftesa që presin përgjigje.'],
        ['reviews','Raporte ministrash','Raporte të hapura, ministra në provë ose me vlerësim nën 60/100.'],
        ['blocks','Projekte në pritje','Punime të bllokuara, vonesa, pezullime dhe riparime.'],
        ['funds','Pa fonde të lira','Të gjitha ministritë sipas pjesës së mbetur nga ndarja vjetore.']
    ];
    const active=groups.find(g=>g[0]===pmSummarySelection);
    const buttons=groups.map(([key,label])=>{
        const rows=data[key],count=key==='funds'?rows.filter(r=>r.warn).length:rows.length;
        return `<button type="button" data-pm-group="${key}" aria-expanded="${key===pmSummarySelection}" aria-controls="pmSummaryList" onclick="togglePmSummary(this.dataset.pmGroup)">
            <b>${count}</b><span>${label}</span></button>`;
    }).join('');
    const list=active?data[active[0]].map(r=>`<button class="office-task" data-key="${e(r.key)}" onclick="openPmSummaryItem(this)">
        <span>${e(r.title)}<small>${e(r.detail)}</small></span><b>${r.warn?'! ':''}›</b></button>`).join(''):'';
    return `<section class="pm-summary" aria-label="Qendra e Kryeministrit"><div class="pm-switch">${buttons}</div>
        <div id="pmSummaryList" ${active?'':'hidden'}>${active?`<p>${active[2]}</p>${list||'<p>Nuk ka raste për këtë kategori.</p>'}`:''}</div></section>`;
}
function togglePmSummary(key){
    if(!agendaExecutive())return;
    pmSummarySelection=pmSummarySelection===key?'':key;
    renderExecutiveDesk();
    document.querySelector(`[data-pm-group="${key}"]`)?.focus({preventScroll:true});
}
function openPmSummaryItem(button){
    if(!agendaExecutive()||state.pendingVote||weeklyProcessing||weeklyVisualBusy)return false;
    const data=pmSummaryData(state,stateDevelopmentRecords(state),executiveDeskRows(state));
    const row=data[pmSummarySelection]?.find(r=>r.key===button.dataset.key);
    if(!row){renderExecutiveDesk();return false;}
    switch(row.type){
        case 'decision':return executiveDeskOpen(row.item.kind,row.item.index);
        case 'review':return openMinisterReview(row.key);
        case 'local':
            renderLocalObstructions(row.key);
            revealWorkspaceTarget(document.getElementById('localObstructionsPanel'));
            return true;
        case 'highway':return openRoadDossier(row.key);
        case 'rail':return openRailDossier(row.key);
        case 'project':
            if(SECTOR_MANAGEMENT_DEFS[row.sector]&&openSectorManagement(row.sector))return true;
            return openDeskProjects();
        case 'funds':{
            switchMainTab('tab-government');
            switchSubTab('gov','cabinet',document.querySelector('[data-gov-section="cabinet"]'));
            document.getElementById('cabinetQuery').value='';
            document.getElementById('cabinetFilter').value='';
            filterCabinetRoster();
            const file=Array.from(document.querySelectorAll('.cabinet-member')).find(el=>el.dataset.ministry===row.key);
            if(!file)return false;
            file.open=true;
            revealWorkspaceTarget(file);
            return true;
        }
    }
}
