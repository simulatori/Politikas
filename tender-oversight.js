// Fictional procurement scenarios. The original report owns dismissal, leaks and coalition effects.
function tenderRecord(st,p){
    const key=p.stops?railKey(p):'ROUTE|'+p.id;
    return st.rogueMinisters?.cases.find(c=>c.key===key);
}
function startTenderOversight(p,favor){
    const c=tenderRecord(state,p);
    if(!c)throw Error('Mungon regjistrimi i kontratës.');
    const bids=p.stops?['STANDARD','PREMIUM']:Object.keys(BUILDERS);
    const rival=bids.find(b=>b!==p.bid&&!builderProfile(state,b).block);
    if(favor&&!rival)throw Error('Nuk ka ofertues tjetër të kualifikuar.');
    const m=state.ministries.find(m=>m.id===c.ministryId);
    if(favor&&m.minister==='I/E paemëruar')throw Error('Ministria nuk ka ministër.');
    c.oversight={rival:favor?rival:null,audit:favor?state.turnCount:null,referral:null,closed:null};
    if(favor){
        m.loyalty=clamp((m.loyalty??50)+5,0,100);
        state.historyLog.unshift('Simulim · '+BUILDERS[rival].name+' kundërshtoi favorizimin e '+BUILDERS[p.bid].name+'. Nis auditimi.');
    }
}
function tenderHold(st,p,turn){
    const c=tenderRecord(st,p),o=c?.oversight;
    if(c?.status==='REPORT')return 'Pritet vendimi për raportin e tenderit.';
    if(o?.rival&&turn<o.audit+4)return 'Ankesë nga '+BUILDERS[o.rival].name+' · punimet presin auditimin.';
    return '';
}
function requestTenderAudit(id){
    const ok=routeCommit(()=>{
        const c=state.rogueMinisters.cases.find(x=>x.id===id);
        if(c?.oversight?.audit!==null||c.oversight.referral!==null)throw Error('Kontrolli nuk mund të përsëritet.');
        c.oversight.audit=state.turnCount;
        if(c.status==='HIDDEN')c.reportTurn=Math.min(c.reportTurn,state.turnCount+2);
    });
    if(ok)openTenderProject(id);
    return ok;
}
function openTenderProject(id){
    const c=state.rogueMinisters.cases.find(x=>x.id===id);
    if(c?.oversight)(c.key.startsWith('RAIL|')?openRailDossier:openRoadDossier)(c.key.split('|')[1]);
}
function processTenderOversight(c,turn){
    const o=c.oversight;
    if(!o)return;
    if(o.closed!==null)return processTenderCourt(c,turn);
    const report=c.status==='PROSECUTED'||c.status==='EXPOSED';
    const finding=o.rival&&turn>=o.audit+4;
    if(o.referral===null&&(report||finding)){
        o.referral=turn;
        addMediaNews('Drejtësia','Skenar fiktiv · Prokuroria hapi hetim për kontratën '+c.key+'.','NEUTRAL');
    }
    if(o.referral===null||turn<o.referral+3)return;
    o.closed=turn;
    const p=rogueProject(c.key);
    if(o.rival){
        const m=state.ministries.find(m=>m.id===c.ministryId);
        if(m?.minister===c.minister)m.loyalty=clamp((m.loyalty??50)-10,0,100);
        if(c.owner===state.playerParty&&agendaExecutive()){
            state.governance.credibility=clamp(state.governance.credibility-5,0,100);
            recordCrisisPressEvent('TENDER',c.id,'Favorizim në tender · simulim',c.sector);
        }
    }
    const news='Simulim · Hetimi për '+BUILDERS[p.bid].name+' përfundoi. Dosja i kaloi gjykatës për shqyrtim.';
    state.historyLog.unshift(news);
    addMediaNews('Drejtësia',news,'NEGATIVE');
}
function validateTenderOversight(st,c){
    const o=c.oversight;
    if(o===undefined)return;
    const p=rogueProject(c.key,st);
    const valid=t=>Number.isInteger(t)&&t>=c.fundingTurn&&t<=st.turnCount;
    if(!o||!p?.builder||p.paymentId!==c.receiptId||p.startTurn!==c.fundingTurn||
        !/^(RAIL|ROUTE)\|/.test(c.key)||
        (o.rival!==null&&(!Object.hasOwn(BUILDERS,o.rival)||o.rival===p.bid||
            (p.stops&&o.rival==='CHEAP')||o.audit!==c.fundingTurn))||
        (o.audit!==null&&!valid(o.audit))||
        (o.referral!==null&&(!valid(o.referral)||!(
            (o.rival&&o.referral>=o.audit+4)||(c.status==='PROSECUTED'&&o.referral>c.decisionTurn)||
            (c.status==='EXPOSED'&&o.referral>=c.exposedTurn))))||
        (o.closed!==null&&(o.referral===null||!valid(o.closed)||o.closed<o.referral+3)))
        throw Error('Kontrolli i kontratës nuk përputhet me tenderin.');
    validateTenderCourt(st,c);
}
function favorOption(){
    return `<label class="tender-favor"><input type="checkbox" id="favorBid">
        <span>Favorizo kompaninë që zgjedh · skenar fiktiv<br><small>+5 besnikëri e ministrit. Rivali ankohet, punimet presin 4 javë nga nënshkrimi dhe hapet hetim.</small></span></label>`;
}
function tenderOversightList(st){
    const rows=(st.rogueMinisters?.cases||[]).filter(c=>c.oversight);
    if(!rows.length)return '';
    return '<h3>Kontratat e transportit · simulim</h3>'+rows.reverse().map(c=>{
        const p=rogueProject(c.key,st),o=c.oversight;
        const stage=o.closed!==null?courtLabel(o.court):o.referral!==null?'Hetim':o.rival?'Ankesë':
            o.audit===null?'Pa auditim':st.turnCount<o.audit+2?'Auditim':'Kontrolluar';
        return `<button class="btn-top" onclick="openTenderProject('${c.id}')">${p.stops?'Hekurudhë':'Autostradë'} · ${catalogEscape(p.id)} · ${BUILDERS[p.bid].name} · ${stage}</button>`;
    }).join(' ');
}
function oversightPanel(c){
    const o=c?.oversight;
    if(!o)return '';
    const due=o.audit+(o.rival?4:2),now=state.turnCount;
    const status=o.closed!==null?courtLabel(o.court):
        o.referral!==null?'Hetim i prokurorisë · deri më '+diplomaticDate(o.referral+3):
        o.audit===null?'Pa auditim':now<due?'Auditim deri më '+diplomaticDate(due):
        o.rival?'Favorizim i konstatuar':'Pa ankesë për favorizim';
    const report={REPORT:'Raporti sekret pret vendim.',PROSECUTED:'Raporti iu referua prokurorisë.',EXPOSED:'Raporti i fshehur u publikua.'}[c.status];
    return `<details ${o.audit!==null||report||o.court?'open':''}><summary>Mbikëqyrja · ${status}</summary>
        <p>Simulim · ${catalogEscape(c.ministryId.toUpperCase())} · ${o.rival?'Ankuesi '+BUILDERS[o.rival].name:'Pa ankesë nga ofertuesit'}</p>
        ${tenderCourtPanel(c)}
        ${report?`<p>${report}</p>`:''}
        ${o.rival&&o.closed!==null?'<p>Reputacioni i kompanisë −15. Përgjegjësia politike vlerësohet veçmas nga gjykimi.</p>':''}
        ${agendaExecutive()&&o.audit===null&&o.referral===null?`<button class="action-btn" onclick="requestTenderAudit('${c.id}')">Kërko auditim · 2 javë pa pezullim</button>`:''}</details>`;
}
