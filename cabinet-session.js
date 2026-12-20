// The selected topic is presentation only. Decisions and building IDs belong to the saved session.
function sessionAgenda(s,remaining,current){
    const e=catalogEscape;
    if(!s.items.length)return '';
    const rows=s.items.map((id,i)=>{
        const item=state.cabinetAgenda.find(x=>x.id===id),d=s.decisions.find(r=>r.itemId===id);
        const result={FULL_APPROVE:'Miratuar',MODIFIED_BUDGET:'Rishikuar',POSTPONE:'Shtyrë'}[d?.mode];
        return `<option value="${i}" ${id===current?'selected':''} ${remaining.includes(id)?'':'disabled'}>${i+1}. ${e(item?.title||id)}${result?' · '+result:''}</option>`;
    });
    return `<label class="meeting-select">Rendi i ditës<select aria-label="Zgjidh pikën e rendit të ditës" ${remaining.length?'':'disabled'} onchange="renderRegularCabinet(regularCabinetDB().session.items[this.value])">${rows.join('')}</select></label>`;
}
function sessionFinance(item){
    const m=state.ministries.find(m=>m.id===ministryForRecord(item));
    const amount=m?ministryRemaining(m.id):null;
    const preview=cost=>{
        if(amount===null)return enterpriseMoney(cost);
        return cost>amount?'Mungojnë '+enterpriseMoney(cost-amount):'Mbeten '+enterpriseMoney(amount-cost);
    };
    return `<section class="meeting-costs"><span>Arka e shtetit<b>${enterpriseMoney(state.budgetTotalB)}</b></span>
        <span>Ndarja e lirë${m?' · '+catalogEscape(m.id.toUpperCase()):''}<b>${m?enterpriseMoney(amount):'Pa ndarje të identifikuar'}</b></span>
        <span>Miratim i plotë<b>${preview(item.costB)}</b></span>
        <span>Varianti 70%<b>${preview(+(item.costB*.7).toFixed(3))}</b></span></section>`;
}
function sessionWorksMarkup(s){
    const e=catalogEscape;
    const rows=state.stateSectors.filter(r=>SECTOR_MANAGEMENT_DEFS[r.id]?.length&&MINISTRY_SECTORS[r.id]);
    return `<details class="meeting-build" ontoggle="if(this.open&&!this.querySelector('#meetingQuote').children.length)previewMeetingBuild(true)">
        <summary>Propozo ndërtim sektorial</summary>
        <label class="meeting-select">Sektori<select id="meetingSector" onchange="previewMeetingBuild(true)">${rows.map(r=>`<option value="${e(r.id)}">${e(r.name)}</option>`).join('')}</select></label>
        <label class="meeting-select">Objekti<select id="meetingBuilding" onchange="previewMeetingBuild(false)"></select></label>
        <div id="meetingQuote"></div></details>`;
}
function previewMeetingBuild(reset){
    const sector=document.getElementById('meetingSector')?.value,select=document.getElementById('meetingBuilding');
    const defs=SECTOR_MANAGEMENT_DEFS[sector],s=regularCabinetDB()?.session,e=catalogEscape;
    if(!defs||!select||s?.status!=='ACTIVE')return;
    if(reset)select.innerHTML=defs.map(c=>`<option value="${e(c.id)}">${e(c.building)} · ${enterpriseMoney(c.costB)}</option>`).join('');
    const q=sectorConstructionQuote(state,sector,select.value);
    if(!q)return;
    const m=state.ministries.find(m=>m.id===MINISTRY_SECTORS[sector]);
    const remaining=ministryRemaining(m.id),gap=Math.max(0,q.costB-remaining,ministryCapitalShortfall(q.costB));
    document.getElementById('meetingQuote').innerHTML=`<p><b>${e(m.name)}</b> · ${e(m.minister)}</p>
        <section class="meeting-costs"><span>Kostoja<b>${enterpriseMoney(q.costB)}</b></span><span>Afati<b>${q.weeks} javë pune</b></span>
        <span>Fonde të lira<b>${enterpriseMoney(remaining)}</b></span><span>Kapaciteti aktual<b>${q.cap}/10 ★</b></span></section>
        <p>${e(q.reason||(gap>0?'Kërkohet konfirmim për '+enterpriseMoney(gap)+' nga fondet qendrore.':'Pagesa kryhet një herë në nisje. Punimet dhe pranimi ndiqen te sektori.'))}</p>
        <button type="button" class="action-btn btn-gold" ${q.reason?'disabled':''} data-session="${s.number}" data-sector="${e(sector)}" data-category="${e(select.value)}" data-signature="${e(q.signature)}" onclick="approveMeetingBuild(this)">Mirato dhe nis ndërtimin · ${enterpriseMoney(q.costB)}</button>`;
}
function approveMeetingBuild(button){
    const {session,sector,category,signature}=button.dataset;
    const s=regularCabinetDB()?.session;
    if(!agendaExecutive()||s?.status!=='ACTIVE'||s.number!==Number(session)||urgentInterfaceBusy()||governmentCrisisPending(state))return false;
    const q=sectorConstructionQuote(state,sector,category);
    if(!q||q.signature!==signature||q.reason){showToast(q?.reason||'Oferta ndryshoi. Rishikoje përsëri.');previewMeetingBuild(false);return false;}
    q.cabinetSession=s.id;
    if(!applySectorConstruction(q))return false;
    renderRegularCabinet();
    showToast('Punimet nisën. Pagesa dhe projekti u regjistruan në procesverbal.');
    return true;
}
function recordMeetingBuild(sessionId,p){
    const s=regularCabinetDB()?.session;
    if(!s||s.status!=='ACTIVE'||s.id!==sessionId)throw Error('Mbledhja nuk është më aktive.');
    (s.buildings??=[]).push(p.id);
}
function validateMeetingBuilds(st,db){
    const sessions=[...db.minutes,db.session].filter(s=>s?.buildings!==undefined);
    if(!sessions.length)return;
    const index=new Map(Object.values(st.sectorManagement?.sectors||{}).flatMap(r=>r.buildings.map(p=>[p.id,p])));
    const used=new Set();
    for(const s of sessions){
        if(!Array.isArray(s.buildings)||s.status==='DEFERRED')throw Error('Lista e ndërtimeve nuk është e vlefshme.');
        for(const id of s.buildings){
            const p=index.get(id);
            if(!p||!p.paymentId||used.has(id)||p.startTurn<s.startedTurn||p.startTurn>(s.completedTurn??st.turnCount))
                throw Error('Ndërtimi nuk përputhet me procesverbalin.');
            used.add(id);
        }
    }
}
function sessionMinutes(s){
    if(!s)return '';
    const e=catalogEscape;
    const decisions=s.decisions.map(d=>{
        const a=state.cabinetAgenda.find(x=>x.id===d.itemId);
        const label={POSTPONE:'Shtyrë',FULL_APPROVE:'Miratuar',MODIFIED_BUDGET:'Rishikuar'}[d.mode];
        const cost=d.mode==='POSTPONE'?0:d.mode==='MODIFIED_BUDGET'?+(a?.costB*.7).toFixed(3):a?.costB;
        return `<li>${e(a?.title||d.itemId)} · <b>${label}${Number.isFinite(cost)?' · '+enterpriseMoney(cost):''}</b></li>`;
    });
    for(const id of s.buildings||[]){
        const p=localProject('BUILD|'+id,state);
        if(p)decisions.push(`<li>${e(p.title)} · <b>${enterpriseMoney(p.costB)} · ${Math.round(p.progress)}%</b> · ${e(p.paymentId)}${p.delayReason?' · '+e(p.delayReason):''}</li>`);
    }
    return decisions.length?`<details class="meeting-build" ${s.status==='ACTIVE'?'open':''}><summary>Procesverbali nr. ${s.number} · ${decisions.length} pika</summary><ul>${decisions.join('')}</ul></details>`:'';
}
