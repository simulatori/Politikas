// Presentation only. The fleet ledger owns train income and expenses.
function railInfo(st,p){
    const c=commissionRecord(st,railKey(p));
    const reason=p.status==='BUILDING'?railBlock(st)||worksHold(st,p):p.status==='COMPLETED'?c?.reason:'';
    const phase=p.status==='COMPLETED'?c?.status:reason?'BLOCKED':p.status;
    const [label,color]=({PROPOSED:['Propozuar','#bac9df'],TENDER:['Në tender','#bac9df'],CANCELLED:['Tërhequr','#8290a4']})[phase]||ROAD_PHASES[phase];
    return {p,c,phase,label,color,reason,title:railTitle(st,p),progress:p.weeks?Math.round(100*p.elapsed/p.weeks):0};
}
function railDevelopmentRecord(st,p){
    const view=railInfo(st,p);
    const status=view.phase==='OPERATIONAL'?'COMPLETED':p.paymentId?'ACTIVE':p.status;
    return {key:p.id,source:'rail',endpoints:p.stops,view,municipalityId:'',
        project:{id:p.id,title:'Hekurudhë · '+view.title,field:'transport',sector:'sec_rail',status,routeStatus:view.label,
        progress:view.progress,startTurn:p.startTurn,completedTurn:p.completedTurn,costB:p.costB??p.plan.euros/1e9}};
}
function railButton(v){
    return `<button type="button" class="atlas-action road-entry" style="--phase:${v.color}" onclick="openRailDossier('${v.p.id}')">
        <span>Hekurudhë · ${catalogEscape(v.title)}<small>${v.label} · ${v.p.stops.length} stacione</small></span><b>${v.p.paymentId?v.progress+'% ':''}›</b></button>`;
}
function railLinks(rows){
    return rows.map(({view:v})=>{
        const pts=v.p.plan.places?settlementTrace(v.p.plan.places):v.p.stops.map(id=>MUNICIPALITY_SHAPES[id]);
        const points=pts.map(a=>`${a.x},${a.y}`).join(' ');
        const text=catalogEscape(`Hekurudhë · ${v.title} · ${v.label} · ${v.progress}%`);
        return `<g class="road-link rail-link" data-rail="${v.p.id}" tabindex="0" role="button" aria-label="${text}" style="--phase:${v.color}">
            <title>${text}</title><polyline class="road-hit" points="${points}"/><polyline class="road-base" points="${points}"/>
            <polyline class="rail-track" points="${points}"/>
            ${pts.map(a=>`<circle cx="${a.x}" cy="${a.y}" r="6"/>`).join('')}</g>`;
    }).join('');
}
function railWorkspace(st){
    const lines=railLines(st).filter(p=>p.status!=='CANCELLED'),db=st.transportFleets;
    const stats=['passenger','freight'].map(type=>{
        const fleet=db.purchases.filter(p=>p.type===type),count=fleet.reduce((s,p)=>s+p.count,0);
        const rows=(db.history.at(-1)?.rows||[]).filter(r=>fleet.some(p=>p.id===r.fleetId));
        const net=rows.reduce((n,r)=>n+r.revenueB-r.paidB,0);
        return `<div><small>${RAIL_SERVICES[type]} · ${count} trena</small><strong>${fleetMoney(net)}</strong><small>${railServiceCount(st,type)} linja në përdorim</small></div>`;
    }).join('');
    return `<section class="rail-desk"><div class="atlas-title"><h2>Rrjeti hekurudhor</h2>
        ${agendaExecutive(st)?'<button class="action-btn btn-gold" onclick="openRailPlanner()">+ Linjë e re</button>':''}</div>
        <p class="mun-note">Bilanci i flotës së trenave për javën e fundit, pas kostove operative</p>
        <div class="mun-grid">${stats}</div>
        ${!fieldStrength(st,'sec_rail','rail')?'<p class="mun-note">Për qarkullim, financo mirëmbajtjen hekurudhore mbi nivelin 3 te sektorët.</p>':''}
        ${lines.map(p=>railButton(railInfo(st,p))).join('')}</section>`;
}
function railModal(title,html){
    const box=document.getElementById('interactiveActionModalContent');
    box.innerHTML=`<section class="mun-dossier rail-panel"><header><h2>${catalogEscape(title)}</h2>
        <button class="btn-top" onclick="toggleModal('interactiveActionModal',false)">Mbyll ×</button></header>
        ${html}<p id="railError" role="alert"></p></section>`;
    toggleModal('interactiveActionModal',true);
    box.scrollTop=0;
}
function railReference(ref){
    const v=RAIL_REFERENCES[ref];
    return v?`<a href="${RAIL_REPORT}#page=${v.page}" target="_blank" rel="noopener">Infrakos · 2025 ↗</a> · Vlera fillestare dhe ${v.days} ditët e kontratës historike. Afati është përshtatur me vitin e lojës prej 48 javësh.`:
        'Skenar i lojtarit. Komunat, afati dhe kostoja janë propozime për lojën.';
}
function railStations(st,ids){
    return `<ol class="rail-stations">${ids.map(id=>`<li>${catalogEscape(railName(st,id))}</li>`).join('')}</ol>`;
}
function openRailPlanner(city){
    if(!agendaExecutive())return;
    const opts=state.municipalities.map(m=>`<option value="${m.id}">${catalogEscape(m.name)}</option>`).join('');
    const station=(key,title,optional=false)=>`<label>${title}<select id="rail${key}">${optional?'<option value="">Pa ndalesë</option>':''}${opts}</select></label>`;
    railModal('Propozo linjë hekurudhore',`<div id="railForm" onchange="railPreview()">
        <label>Alternativa e projektit<select id="railRef">${Object.entries(RAIL_REFERENCES).map(([id,r])=>`<option value="${id}">${r.title}</option>`).join('')}
        <option value="CUSTOM">Linjë sipas planit tim</option></select></label>
        <div id="railCustom" hidden><div class="rail-fields">${station('Start','Nisja')}${station('End','Destinacioni')}
        ${station('Via','Stacioni ndërmjetës 1',true)}${station('Via2','Stacioni ndërmjetës 2',true)}
        <label>Buxheti bazë në €<input id="railCost" type="number" min="1" step="1" oninput="railPreview()"></label>
        <label>Afati në javë<input id="railWeeks" type="number" min="1" step="1" oninput="railPreview()"></label></div></div>
        <label>Shërbimi<select id="railMode">${Object.entries(RAIL_SERVICES).map(([id,v])=>`<option value="${id}">${v}</option>`).join('')}</select></label>
        </div><div id="railPreview"></div>
        <div id="railCompare" aria-live="polite"></div>
        <footer><button id="railPin" class="btn-top" onclick="railPinAlternative()">Mbaj për krahasim</button>
        <button id="railSubmit" class="action-btn btn-gold" onclick="submitRailPlan()">Regjistro propozimin</button></footer>`);
    if(city){
        document.getElementById('railStart').value=city;
        document.getElementById('railRef').value=Object.keys(RAIL_REFERENCES).find(k=>RAIL_REFERENCES[k].stops.includes(city))||'CUSTOM';
    }
    document.getElementById('railEnd').value=city==='m_prizreni'?'m_prishtina':'m_prizreni';
    railPreview();
}
function railPinAlternative(){
    const slot=document.getElementById('railCompare');
    if(slot.alternative)delete slot.alternative;
    else slot.alternative=railPreview();
    railPreview();
}
function railComparison(input){
    const slot=document.getElementById('railCompare'),pin=document.getElementById('railPin');
    const a=slot.alternative;
    slot.innerHTML='';
    pin.disabled=!a&&!input;
    pin.textContent=a?'Hiq krahasimin':'Mbaj për krahasim';
    if(!a)return;
    const d=input&&input.plan;
    const diff=d?d.euros-a.plan.euros:0,weeks=d?d.weeks-a.plan.weeks:0;
    slot.innerHTML=`<div class="mun-priority"><small>Alternativa për krahasim · ${RAIL_SERVICES[a.service]}</small>
        <b>${a.plan.stops.map(id=>catalogEscape(railName(state,id))).join(' → ')}</b>
        <span>${fleetMoney(a.plan.euros/1e9)} · ${a.plan.weeks} javë</span>
        ${d?`<b>Plani aktual · ${diff?(diff>0?'+':'−')+fleetMoney(Math.abs(diff)/1e9):'kosto e njëjtë'} · ${weeks?(weeks>0?'+':'')+weeks+' javë':'afat i njëjtë'}</b>`:''}
        <button class="btn-top" onclick="submitRailPlan(true)">Propozo alternativën e ruajtur</button></div>`;
}
function railPreview(){
    const val=k=>document.getElementById('rail'+k).value,ref=val('Ref'),host=document.getElementById('railPreview');
    document.getElementById('railCustom').hidden=ref!=='CUSTOM';
    const submit=document.getElementById('railSubmit');
    submit.disabled=true;
    try{
        const plan=railBase(ref,['Start','Via','Via2','End'].map(val).filter(Boolean),Number(val('Cost')),Number(val('Weeks')));
        const places=document.getElementById('railCustom').places;
        if(ref==='CUSTOM'&&places&&settlementTrace(places).map(p=>p.city).join()===plan.stops.join())plan.places=places;
        const service=val('Mode');
        railCheckPlan(state,plan,service);
        host.innerHTML=`${railStations(state,plan.stops)}<div class="mun-mayor"><b>${fleetMoney(plan.euros/1e9)}</b><b>${plan.weeks} javë</b></div>
            <p class="mun-note">${railReference(ref)}</p><p>Propozimi nuk tërheq fonde. Pagesa bëhet kur jepet kontrata.</p>`;
        submit.disabled=false;
        railComparison({plan,service});
        return {plan,service};
    }catch(error){host.textContent=error.message;railComparison(null);}
}
function submitRailPlan(pinned=false){
    const input=pinned?document.getElementById('railCompare').alternative:railPreview();
    if(!input)return;
    if(proposeRail(input.plan,input.service))openRailDossier(railLines(state).at(-1).id);
    else document.getElementById('railError').textContent=governmentActionError;
}
function railDecision(id,code){
    const p=railLines(state).find(x=>x.id===id);
    if(!p||!agendaExecutive())return;
    const c=commissionRecord(state,railKey(p));
    const ok=['SAFE','EARLY'].includes(code)?c&&chooseCommissioning(c.id,code):railAction(id,code,document.getElementById('favorBid')?.checked);
    if(ok)openRailDossier(id);
    else document.getElementById('railError').textContent=governmentActionError;
}
function openRailDossier(id){
    const p=railLines(state).find(x=>x.id===id);
    if(!p)return;
    const v=railInfo(state,p),c=v.c,exec=agendaExecutive(),e=catalogEscape;
    const action=(code,label)=>exec?`<button class="action-btn" onclick="railDecision('${id}','${code}')">${label}</button>`:'';
    const tender=p.status==='TENDER',waiting=tender&&p.published===state.turnCount;
    const available=tender?ministryRemaining('mmphi'):0;
    const offers=tender?['STANDARD','PREMIUM'].map(bid=>{
        const q=railQuote(p.plan,bid);
        return `<div class="mun-priority"><b>${e(ROUTE_BIDS[bid].name)}</b>${builderOffer(bid)}<span>${fleetMoney(q.costB)} · ${q.weeks} javë</span>
            <span>${available>=q.costB?'Mbeten në ministri '+fleetMoney(available-q.costB):'Nevojiten fonde shtesë '+fleetMoney(q.costB-available)}</span>
            ${waiting||builderProfile(state,bid).block?'':action(bid,'Jep kontratën · '+fleetMoney(q.costB))}</div>`;
    }).join(''):'';
    const check=c&&p.status==='COMPLETED'&&c.status!=='OPERATIONAL'?commissioningConditions(state,c):null;
    const receipt=state.publicFinance.ledger.find(x=>x.id===p.paymentId);
    railModal(v.title,`<div class="mun-mayor"><b style="color:${v.color}">${v.label}</b><span>${RAIL_SERVICES[p.service]}</span></div>
        ${works3DButton(p.id,'Shiko hekurudhën në 3D')}
        ${railStations(state,p.stops)}
        <p class="mun-note">${railReference(p.plan.ref)}</p>
        ${p.paymentId?`<b>Punimet · ${v.progress}%</b><progress value="${v.progress}" max="100"></progress>
            <p>${p.elapsed} / ${p.weeks} javë pune · Afati fillestar ${diplomaticDate(reviewDeadline(p)+p.weeks)}</p>
            <p>${e(ROUTE_BIDS[p.bid].name)} · ${fleetMoney(p.costB)}</p>
            <small>Pagesa nga buxheti i shtetit · ${e(receipt?.id||'—')} ${c?.receiptId?' · Përgatitja '+fleetMoney(c.setupB):''}</small>`:
            `<p>Baza e skenarit · ${fleetMoney(p.plan.euros/1e9)} · ${p.plan.weeks} javë</p>`}
        ${p.status==='BUILDING'&&v.reason?`<p>${e(v.reason)}</p>`:''}
        ${projectReviewPanel(p)}
        ${p.status==='PROPOSED'?action('TENDER','Shpall tenderin'):''}
        ${tender?`<div class="mun-grid"><div><small>MMPHI · të lira</small><strong>${fleetMoney(available)}</strong></div><div><small>Arka e shtetit</small><strong>${fleetMoney(state.budgetTotalB)}</strong></div></div>
            <p class="mun-note">Para punimeve shtohen ${1+Math.max(...newProjectReview(state,p).map(s=>s.weeks))} javë për konsultim dhe leje. Ofertat përdorin koeficientët e tenderëve të transportit në lojë. Ruhet rezerva për 10 javë operimi të flotës.</p>${waiting?'<p>Kontrata mund të jepet javën tjetër.</p>':''}${waiting?'':favorOption()}${offers}`:''}
        ${!p.paymentId&&p.status!=='CANCELLED'?action('CANCEL','Tërhiq propozimin'):''}
        ${check?`<h3>Pranimi · ${c.progress}/${c.requiredWeeks} javë</h3>${check.tests.map(t=>`<p>${t.ok?'✓':'×'} ${e(t.label)}</p>`).join('')}`:''}
        ${['READY','FAILED'].includes(v.phase)?action('SAFE','Përgatit hapjen · '+fleetMoney(c.setupB))+(c.choice===null?action('EARLY','Hap para kontrollit · rrezik pezullimi'):''):''}
        ${['OPERATIONAL','EARLY'].includes(v.phase)?'<p>Shërbimi ndikon te përdorimi i flotës përkatëse. Të hyrat kërkojnë trena, mirëmbajtje dhe financim operativ.</p>':''}
        <footer><button class="btn-top" onclick="toggleModal('interactiveActionModal',false);switchMainTab('tab-transport')">Flota e trenave</button>
        <button class="btn-top" onclick="toggleModal('interactiveActionModal',false);switchMainTab('tab-development');atlasCamera('development').rail=true;atlasSelect('${p.stops[0]}','projects',false);revealWorkspaceTarget(document.getElementById('municipalAtlas'))">Shiko në hartë</button></footer>`);
}
