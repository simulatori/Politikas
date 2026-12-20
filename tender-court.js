// Fictional rules for transport tenders. All dates are simulation turns.
const TENDER_TRIAL_WEEKS=4,TENDER_BAN_WEEKS=12;
function tenderEvidence(c,turn){
    const report=c.status==='PROSECUTED'&&c.decisionTurn<=turn;
    const exposed=c.status==='EXPOSED'&&c.exposedTurn<=turn;
    return [c.oversight.rival?'Auditimi konstatoi favorizim':'',
        report?'Raporti sekret iu dorëzua prokurorisë':'',
        exposed?'Mbulimi i raportit u zbulua':'',
        exposed&&c.partyKickback>0?'Transferimi i fondeve te partia u dokumentua':''].filter(Boolean);
}
function courtSource(c){return 'Konfiskim tenderi · '+c.id;}
function recoveredEuros(t){return t.payments.reduce((sum,p)=>sum+p.euros,0);}
function courtOrder(c){
    const t=c.oversight.court;
    return t?.verdict==='GUILTY'&&c.status==='EXPOSED'&&c.exposedTurn<=t.decided?c.partyKickback:0;
}
function courtLabel(t){
    if(!t)return 'Në shqyrtim gjyqësor';
    if(t.verdict)return t.verdict==='GUILTY'?'Dënim':'Pafajësi';
    return t.hearing?'Në gjykim':'Aktakuzë';
}
function processTenderCourt(c,turn){
    const o=c.oversight;
    if(turn<=o.closed)return;
    // A v163 referral starts on the next processed week, without retroactive penalties.
    if(!o.court){
        o.court={filed:turn,hearing:null,decided:null,verdict:null,payments:[]};
        state.historyLog.unshift('Simulim · Aktakuzë për tenderin '+c.key+'.');
    }
    const t=o.court;
    if(!t.hearing&&turn>=t.filed+2)t.hearing=turn;
    if(!t.verdict&&turn>=t.filed+TENDER_TRIAL_WEEKS){
        t.decided=turn;
        t.verdict=tenderEvidence(c,turn).length>=2?'GUILTY':'ACQUITTED';
        const p=rogueProject(c.key);
        const news='Simulim · '+courtLabel(t)+' për '+BUILDERS[p.bid].name+' · '+c.key+
            (t.verdict==='GUILTY'?'. Përjashtim nga tenderët e rinj të transportit për '+TENDER_BAN_WEEKS+' javë.':'. Nuk pati prova të mjaftueshme.');
        state.historyLog.unshift(news);
        addMediaNews('Drejtësia',news,t.verdict==='GUILTY'?'NEGATIVE':'NEUTRAL');
    }
    const balance=courtOrder(c)-recoveredEuros(t);
    if(balance<=0||t.payments.at(-1)?.turn===turn)return;
    const party=state.parties[c.owner];
    const euros=Math.min(balance,Math.floor(party.partyFunds));
    if(!(euros>0))return;
    fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB+euros/1e9),courtSource(c),'REVENUE');
    party.partyFunds-=euros;
    t.payments.push({turn,euros,id:state.publicFinance.ledger.at(-1).id});
}
function validateTenderCourt(st,c){
    const o=c.oversight,t=o.court;
    const fail=()=>{throw Error('Dosja gjyqësore nuk përputhet me tenderin ose arkëtimet.');};
    const rows=st.publicFinance.ledger.filter(r=>r.source===courtSource(c));
    if(t===undefined){if(rows.length)fail();return;}
    const valid=(v,min)=>Number.isInteger(v)&&v>=min&&v<=st.rogueMinisters.lastTurn;
    if(!t||o.closed===null||!valid(t.filed,o.closed+1)||!Array.isArray(t.payments)||
        t.payments.length!==rows.length)fail();
    if(t.hearing===null?st.rogueMinisters.lastTurn>=t.filed+2:!valid(t.hearing,t.filed+2))fail();
    if(t.decided===null){
        if(t.verdict!==null||st.rogueMinisters.lastTurn>=t.filed+TENDER_TRIAL_WEEKS)fail();
    }else if(!valid(t.decided,t.filed+TENDER_TRIAL_WEEKS)||!t.hearing||t.hearing>t.decided||
        t.verdict!==(tenderEvidence(c,t.decided).length>=2?'GUILTY':'ACQUITTED'))fail();
    let prior=t.decided-1;
    for(const [i,p] of t.payments.entries()){
        const r=rows[i];
        if(!p||!valid(p.turn,prior+1)||!Number.isSafeInteger(p.euros)||p.euros<=0||
            r.turn!==p.turn||r.id!==p.id||r.type!=='REVENUE'||r.account!=='budgetTotalB'||
            r.amountB!==p.euros/1e9)fail();
        prior=p.turn;
    }
    if(recoveredEuros(t)>courtOrder(c))fail();
}
function tenderCourtPanel(c){
    const t=c.oversight.court;
    if(!t)return '';
    const evidence=tenderEvidence(c,t.decided??state.turnCount);
    const order=courtOrder(c),paid=recoveredEuros(t);
    const euro=n=>'€'+n.toLocaleString('de-DE');
    const ban=t.decided+TENDER_BAN_WEEKS;
    return `<section class="tender-court">
        <b>${courtLabel(t)} · ${BUILDERS[rogueProject(c.key).bid].name}</b>
        <div>Aktakuza · ${diplomaticDate(t.filed)}</div>
        <div>Seanca · ${diplomaticDate(t.hearing??t.filed+2)}</div>
        <div>${t.decided?'Vendimi':'Vendimi pritet'} · ${diplomaticDate(t.decided??t.filed+TENDER_TRIAL_WEEKS)}</div>
        <ul>${evidence.map(e=>`<li>${e}</li>`).join('')}</ul>
        <small>Rregull i lojës · Dënimi kërkon së paku dy prova. Qeveria nuk zgjedh vendimin.</small>
        ${t.verdict==='GUILTY'?`<p>${state.turnCount<ban?'Përjashtim nga tenderët e rinj të transportit deri më ':'Përjashtimi përfundoi më '}${diplomaticDate(ban)}. Kontratat aktive vazhdojnë.</p>`:''}
        ${order?`<p>Konfiskimi nga fondi i partisë · ${euro(order)}<br>Arkëtuar ${euro(paid)} · Mbeten ${euro(order-paid)}</p>
            ${t.payments.map(p=>`<div>${diplomaticDate(p.turn)} · ${euro(p.euros)} · ${catalogEscape(p.id)}</div>`).join('')}`:''}
    </section>`;
}
