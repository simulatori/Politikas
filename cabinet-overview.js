// Read existing allocations, annual receipts, minister terms and the development registry.
function cabinetOverview(){
    const allocations=new Map(ministryAllocations().map(a=>[a.id,a.budgetM/1000]));
    const profiles=new Map(state.ministries.map(m=>{
        const budget=allocations.get(m.id)??0,spent=ministrySpent(m.id);
        const term=ministerTerm(state,m.id);
        const report=term&&state.ministerPerformance.reviews.findLast(r=>r.termId===term.id);
        const sectors=state.stateSectors.filter(s=>MINISTRY_SECTORS[s.id]===m.id&&SECTOR_MANAGEMENT_DEFS[s.id]);
        return [m.id,{budget,spent,left:ministryRemaining(m.id),report,sectors,projects:[],completed:0}];
    }));
    for(const row of stateDevelopmentRecords(state)){
        const p=row.project;
        if(row.source==='municipal'&&!p.ministryId)continue;
        const id=ministryForRecord(p),profile=profiles.get(id);
        if(!profile)continue;
        const stage=stateDevelopmentGroup(p);
        if(stage==='COMPLETED')profile.completed++;
        if(stage==='ACTIVE')profile.projects.push(row);
    }
    return profiles;
}
function cabinetWorkMarkup(profile){
    const e=catalogEscape;
    const {projects,completed,sectors,report}=profile;
    const review=report?`<button class="btn-top" onclick="openMinisterReview('${report.id}')">Raporti · ${report.score}/100 · Java ${report.turn}</button>`:'';
    const links=sectors.map(s=>`<button class="btn-top" onclick="openSectorManagement('${s.id}')">${e(s.name)}</button>`).join('');
    const works=projects.map(row=>{
        const p=row.project,progress=Number.isFinite(p.progress)?Math.round(clamp(p.progress,0,100)):null;
        const open=row.source==='highway'?'openRoadDossier':row.source==='rail'?'openRailDossier':null;
        const title=e(p.title||p.name||row.key);
        return `<div class="cabinet-work">
            ${open?`<button class="btn-top" onclick="${open}('${p.id}')">${title} ↗</button>`:`<b>${title}</b>`}
            <span>${e(p.delayReason||stateDevelopmentStatus(p))}${progress!==null?' · '+progress+'%':''}</span>
            ${progress!==null?`<progress max="100" value="${progress}" aria-label="${title}"></progress>`:''}</div>`;
    }).join('');
    return `<section class="cabinet-worklist"><strong>Projektet · ${projects.length} aktive · ${completed} të përfunduara</strong>
        ${works?`<div class="cabinet-work-scroll">${works}</div>`:''}
        <div class="cabinet-links">${review}${links}</div></section>`;
}
function cabinetBudgetMarkup(profile){
    const {budget,spent,left}=profile;
    return `<div class="cabinet-spending">
        <span>Ndarja ${state.year}<b>${enterpriseMoney(budget)}</b></span>
        <span>Shpenzuar<b>${enterpriseMoney(spent)}</b></span>
        <span>Disponibël<b>${enterpriseMoney(left)}</b></span>
        <progress max="${budget||1}" value="${Math.min(budget,spent)}" aria-label="Shpenzuar nga ndarja vjetore"></progress>
        <small>Plani vjetor nuk ndryshon automatikisht fondet e ndara.${profile.sectors.length?' Për transferime hap sektorin përkatës.':''}</small></div>`;
}
function filterCabinetRoster(){
    const grid=document.getElementById('ministriesGrid');
    if(!grid?.querySelectorAll)return;
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const query=normalize(document.getElementById('cabinetQuery')?.value?.trim()||'');
    const filter=document.getElementById('cabinetFilter')?.value;
    const rows=grid.querySelectorAll('.cabinet-member');
    let count=0;
    rows.forEach(row=>{
        const match=normalize(row.dataset.search).includes(query)&&(!filter||row.dataset.flags.split(' ').includes(filter));
        row.hidden=!match;
        if(match)count++;
    });
    const out=document.getElementById('cabinetCount');
    if(out)out.textContent=count?`${count} / ${rows.length}`:'Pa rezultate';
}
