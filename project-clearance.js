// Time in game weeks. Only municipalities explicitly named in the contract participate.
function clearanceSites(p){return p.stops||[p.from,p.to];}
function newProjectReview(st,p){
    return clearanceSites(p).map(id=>{
        const m=st.municipalities.find(x=>x.id===id);
        return {id,weeks:m.relationWithGov<50?3:1};
    });
}
function validateProjectReview(st,p){
    validateBuilder(st,p);
    if(p.review===undefined)return; // Existing contracts keep their original calendar.
    const ids=clearanceSites(p);
    if(!p.paymentId||!Array.isArray(p.review)||p.review.length!==ids.length||
        !ids.every((id,i)=>p.review[i]?.id===id&&[1,3].includes(p.review[i].weeks))||
        p.elapsed>(p.stops?1:3)*Math.max(0,(p.completedTurn??st.turnCount)-reviewDeadline(p)))
        throw Error('Afati i koordinimit komunal nuk përputhet me kontratën.');
}
function reviewDeadline(p){
    return p.startTurn+(p.review?Math.max(...p.review.map(s=>s.weeks))+1:0);
}
function projectLandCase(st,p){
    const key=p.stops?railKey(p):'ROUTE|'+p.id;
    return resilienceRows(st,'EXPROPRIATION').findLast(r=>r.source===key);
}
function worksHold(st,p,turn=st.turnCount){
    const oversight=tenderHold(st,p,turn);
    if(oversight)return oversight;
    const land=projectLandCase(st,p);
    if(land&&governingLive(land))return land.status==='OPEN'?'Shpronësimi pret vendim.':'Procedura e shpronësimit është aktive.';
    if(lifeProjectPaused(st,p.stops?railKey(p):'ROUTE|'+p.id))return 'Punimet janë pezulluar nga një vendim ose rast aktiv.';
    if(builderHold(st,p))return builderHold(st,p);
    if(!p.review)return '';
    const due=reviewDeadline(p);
    if(turn<due-1)return 'Koordinim me komunat · edhe '+(due-1-turn)+' javë.';
    if(turn<due)return 'Leja e ndërtimit është në shqyrtim.';
    return '';
}
function projectLandDecision(id,choice){
    const rail=id.startsWith('rail:');
    const p=(rail?railLines(state):routeRows(state)).find(x=>x.id===id);
    if(!agendaExecutive()||p?.status!=='BUILDING')return false;
    const land=projectLandCase(state,p);
    const ok=choice==='OPEN'?openGoverningCase('EXPROPRIATION',rail?railKey(p):'ROUTE|'+id):
        land?.status==='OPEN'&&['FAIR','FAST','REROUTE'].includes(choice)&&chooseGoverningCase(land.id,choice);
    if(ok)(rail?openRailDossier:openRoadDossier)(id);
    return !!ok;
}
function projectReviewPanel(p){
    if(!p.paymentId)return '';
    const land=projectLandCase(state,p),due=reviewDeadline(p),now=state.turnCount;
    const live=land&&governingLive(land),active=p.status==='BUILDING';
    const key=p.stops?railKey(p):'ROUTE|'+p.id;
    const button=(code,label)=>`<button class="action-btn" onclick="projectLandDecision('${p.id}','${code}')">${catalogEscape(label)}</button>`;
    const sites=(p.review||[]).map(s=>{
        const left=p.startTurn+s.weeks-now;
        return `<div class="mun-line"><b>${catalogEscape(state.municipalities.find(m=>m.id===s.id).name)}</b>
            <span>${left<=0?'Konsultuar':(s.weeks===3?'Konsultim shtesë':'Në konsultim')+' · '+left+' javë'}</span></div>`;
    }).join('');
    const permit=!p.review?'Pa të dhëna për lejen':now>=due?'Leja u miratua · '+diplomaticDate(due):
        now===due-1?'Leja në shqyrtim':'Në pritje të konsultimit';
    let actions='';
    if(active&&agendaExecutive()){
        if(land?.status==='OPEN')actions=Object.entries(governingChoices(land)).map(([code,opt])=>button(code,opt.label)).join('');
        else if(!governingReason('EXPROPRIATION',key))actions=button('OPEN','Hap rast shpronësimi');
    }
    return oversightPanel(tenderRecord(state,p))+builderPanel(p)+`<details ${live||now<due?'open':''}><summary>Leja dhe shpronësimi · ${permit}</summary>
        ${sites}<p class="mun-note">Simulim për komunat e kontratës. Konsultimi zgjat 1 javë ose 3 kur raporti me qeverinë është nën 50 në nënshkrim. Shqyrtimi i lejes zgjat 1 javë. Shpronësimi trajtohet veçmas.</p>
        ${land?`<p>Shpronësimi · ${land.choice?catalogEscape(governingChoices(land)[land.choice].label):'Pa vendim'} · ${live?'Në proces':land.status==='DONE'?'Përfunduar':'Mbyllur'}</p>
            ${land.receipts.map(r=>`<small>${catalogEscape(r.id)} · ${enterpriseMoney(r.costB)}</small>`).join('')}
            ${land.courtDue?`<p>${land.courtProcessed?'Shqyrtimi gjyqësor përfundoi':'Shqyrtim gjyqësor · '+diplomaticDate(land.courtDue)}</p>`:''}`:
            '<p>Pa rast shpronësimi. Hapja e rastit ndal punimet deri në zgjidhje.</p>'}
        <div class="clearance-actions">${actions}</div></details>`;
}
