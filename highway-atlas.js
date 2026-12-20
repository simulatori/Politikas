// Read-only views. Ownership, payments and commissioning remain in their original modules.
const ROAD_PHASES={
    BUILDING:['Në ndërtim','#ffad54'],BLOCKED:['Punimet janë bllokuar','#ff696e'],
    READY:['Në pritje të pranimit','#b7c4d8'],PREPARING:['Në përgatitje','#b7c4d8'],
    EARLY:['Hapur para kontrollit','#ffad54'],FAILED:['Shërbimi i pezulluar','#ff696e'],
    OPERATIONAL:['Në shërbim','#52dfaa'],REPAIR:['Kërkon riparim','#ff696e']
};
function highwayView(st,r){
    const key='ROUTE|'+r.id,commission=commissionRecord(st,key);
    const name=id=>st.municipalities.find(m=>m.id===id)?.name||id;
    let phase=r.status,reason='';
    if(phase==='BUILDING'){
        if(municipalCapitalBlocked(st))reason='Investimet kapitale janë në shqyrtim gjyqësor.';
        else if(municipalAusterity(st))reason='Masat fiskale kanë ngrirë investimet kapitale.';
        else if(st.rogueMinisters?.cases.some(c=>c.key===key&&c.status==='REPORT'))reason='Pritet vendimi për raportin e tenderit.';
        if(!reason)reason=worksHold(st,r);
        if(reason)phase='BLOCKED';
    }else if(phase==='COMPLETED'){
        phase=commission?.status||'OPERATIONAL'; // Projects predating commissioning were already open.
        if(phase==='PREPARING'||phase==='FAILED'||phase==='EARLY')reason=commission.reason;
    }
    const [label,color]=ROAD_PHASES[phase];
    return {r,phase,label,color,commission,reason,title:name(r.from)+' – '+name(r.to)};
}
function highwayDevelopmentRecord(st,r){
    const view=highwayView(st,r);
    return {key:r.id,source:'highway',municipalityId:'',endpoints:[r.from,r.to],view,
        project:{id:r.id,title:'Autostradë '+view.title,field:'transport',sector:'sec_roads',
            status:view.phase==='OPERATIONAL'?'COMPLETED':'ACTIVE',routeStatus:view.label,
            progress:r.progress,costB:r.costB,startTurn:r.startTurn,completedTurn:r.completedTurn,
            fundingSource:'Buxheti i shtetit',desc:ROUTE_BIDS[r.bid].name}};
}
function highwayListButton(view){
    const {r,color,label,title}=view,e=catalogEscape;
    return `<button type="button" class="atlas-action road-entry" style="--phase:${color}" onclick="openRoadDossier('${e(r.id)}')">
        <span>${e(title)}<small>${label} · ${enterpriseMoney(r.costB)}</small></span>
        <b>${r.progress}% ›</b></button>`;
}
function highwayLinks(roads){
    return roads.map(({view})=>{
        const {r,title,label,color}=view;
        const trace=r.places?settlementTrace(r.places):[MUNICIPALITY_SHAPES[r.from],MUNICIPALITY_SHAPES[r.to]];
        const a=trace[0],b=trace.at(-1);
        if(!a||!b)return '';
        const text=catalogEscape(`${r.places?routePlaceNames(r.places):title} · ${label} · ${r.progress}%`);
        const lines=trace.slice(1).map((p,i)=>{
            const segment=`x1="${trace[i].x}" y1="${trace[i].y}" x2="${p.x}" y2="${p.y}"`;
            return ['road-hit','road-base','road-dash'].map(cls=>`<line ${segment} class="${cls}"/>`).join('');
        }).join('');
        const mid=Math.floor(trace.length/2),center=trace.length%2?trace[mid]:{x:(trace[mid-1].x+trace[mid].x)/2,y:(trace[mid-1].y+trace[mid].y)/2};
        return `<g class="road-link" data-road="${catalogEscape(r.id)}" tabindex="0" role="button" aria-label="${text}" style="--phase:${color}">
          <title>${text}</title>${lines}<circle cx="${a.x}" cy="${a.y}" r="5"/><circle cx="${b.x}" cy="${b.y}" r="5"/>
          <g transform="translate(${center.x} ${center.y})"><g class="road-badge"><rect x="-22" y="-11" width="44" height="22" rx="7"/><text y="4">${r.progress}%</text></g></g>
        </g>`;
    }).join('');
}
function atlasRoadTender(city){
    if(!agendaExecutive())return;
    openHighwayRouteTender();
    const from=document.getElementById('routeFrom'),to=document.getElementById('routeTo');
    from.value=city;
    if(to.value===city)to.selectedIndex=0;
    previewHighwayRoute();
}
function roadDecision(id,action){
    const r=routeRows(state).find(r=>r.id===id);
    if(!r||!agendaExecutive())return false;
    const c=commissionRecord(state,'ROUTE|'+id);
    const ok=action==='REPAIR'?repairHighwayRoute(id):c&&chooseCommissioning(c.id,action);
    if(ok)openRoadDossier(id);
    return !!ok;
}
function openRoadDossier(id){
    const r=routeRows(state).find(x=>x.id===id);
    if(!r)return;
    const {title,label,color,commission:c,reason,phase}=highwayView(state,r);
    const e=catalogEscape,box=document.getElementById('interactiveActionModalContent');
    const line=(k,v)=>`<div class="mun-line"><span>${k}</span><b>${e(String(v))}</b></div>`;
    const euro=b=>'€'+Math.round(b*1e9).toLocaleString('sq-AL');
    const receipt=key=>key&&state.publicFinance.ledger.find(x=>x.id===key);
    const pay=receipt(r.paymentId),setup=receipt(c?.receiptId),repair=receipt(r.repairId);
    const funding=pay?.ministryFunding;
    const paid=[pay,setup,repair].filter(Boolean).reduce((n,v)=>n-v.amountB,0);
    const fullPayment=pay&&Math.abs(pay.amountB+r.costB)<1e-9;
    const sources=(funding?.parts||[]).map(part=>[eName(part.ministryId),part.amountB]);
    if(funding?.centralB)sources.push(['Fondi i pandarë',funding.centralB]);
    const buttons=[];
    const button=(action,text)=>`<button type="button" class="action-btn" onclick="roadDecision('${e(id)}','${action}')">${text}</button>`;
    if(agendaExecutive()){
        if(phase==='REPAIR')buttons.push(button('REPAIR','Financo riparimin · '+euro(fiscalRound(r.costB*.25))));
        else if(phase==='READY'||phase==='FAILED'){
            buttons.push(button('SAFE','Përgatit hapjen · '+euro(c.setupB)+' · '+c.requiredWeeks+' javë'));
            if(c.choice===null)buttons.push(button('EARLY','Hap menjëherë me rrezik pezullimi'));
        }
    }
    const finish=r.completedTurn??state.turnCount;
    const delay=Math.max(0,finish-reviewDeadline(r)-r.elapsed);
    const checks=c&&['READY','PREPARING','EARLY','FAILED'].includes(phase)?commissioningConditions(state,c).tests:[];
    box.innerHTML=`<section class="mun-dossier road-dossier" style="--phase:${color}">
        <header><div><small>Autostradë · ${r.km} km sipas modelit të lojës</small><h2>${e(title)}</h2></div>
        <button class="btn-top" onclick="toggleModal('interactiveActionModal',false)">Mbyll ×</button></header>
        <div class="mun-mayor"><b style="color:var(--phase)">${label}</b><span>Punimet · ${r.progress}%</span></div>
        ${works3DButton(r.id,'Shiko autostradën në 3D')}
        ${r.places?line('Traseja e planifikuar',routePlaceNames(r.places)):''}
        <progress value="${r.progress}" max="100" aria-label="Punimet fizike"></progress>
        ${reason?`<p class="mun-priority">${e(reason)}</p>`:''}
        ${projectReviewPanel(r)}
        ${line('Kontrata',diplomaticDate(r.startTurn))}
        ${line('Afati fillestar',diplomaticDate(reviewDeadline(r)+r.weeks))}
        ${line('Punime të realizuara',r.elapsed+' / '+r.weeks+' javë pune')}
        ${delay?line('Vonesa neto',delay+' javë'):''}
        ${r.completedTurn?line('Përfundimi fizik',diplomaticDate(r.completedTurn)):''}
        ${c?.openedTurn?line('Në shërbim nga',diplomaticDate(c.openedTurn)):''}
        <details open><summary>Kontrata dhe financimi</summary>
        ${line('Ofertuesi fitues',ROUTE_BIDS[r.bid].name)}
        ${line(fullPayment?'Kontrata e paguar në fillim':'Kontrata e ndërtimit',euro(r.costB))}
        ${fullPayment?'':line('Pagesa në fillim',pay?euro(-pay.amountB):'Pa dëshmi në regjistër')}
        ${sources.length===1?line('Financuesi',sources[0][0]):sources.map(([name,amount])=>line(name,euro(amount))).join('')}
        ${setup?line('Përgatitja',euro(-setup.amountB)):''}
        ${repair?line('Riparimi',euro(-repair.amountB)):''}
        ${(setup||repair)?line('Pagesa të regjistruara',euro(paid)):''}
        <small>Buxheti i shtetit · ${[pay,setup,repair].filter(Boolean).map(x=>e(x.id)).join(' · ')}</small>
        ${r.bid==='CHEAP'&&!r.repairId?'<p>Oferta e lirë mbart rrezik defektesh. Kontrolli bëhet 12 javë pas hapjes.</p>':''}
        </details>
        ${checks.length?`<details open><summary>Kushtet e hapjes</summary>${checks.map(t=>line(t.label,t.ok?'Plotësohet':'Mungon')).join('')}
        ${phase==='PREPARING'?line('Përgatitja',c.progress+' / '+c.requiredWeeks+' javë'):''}</details>`:''}
        <p class="mun-note">Harta lidh dy komunat e kontratës. Traseja e saktë dhe emri i kompanisë nuk janë regjistruar në këtë simulim.</p>
        <footer>${buttons.join('')}</footer></section>`;
    toggleModal('interactiveActionModal',true);
    box.scrollTop=0;
    function eName(mid){return state.ministries.find(m=>m.id===mid)?.name||mid;}
}
