// Fictional firms. Existing contracts without a builder keep their original rules.
const BUILDERS={
    CHEAP:{name:'Ndërtim 01',slots:1,base:45},
    STANDARD:{name:'Korridori 02',slots:2,base:70},
    PREMIUM:{name:'Transit 03',slots:3,base:85}
};
function builderProjects(st){
    return [...routeRows(st),...railLines(st)].filter(p=>p.builder);
}
function builderRisk(score){return Math.ceil((100-score)/7);}
function builderProfile(st,bid){
    const firm=BUILDERS[bid];
    let busy=0,score=firm.base,until=0,ban=0,completed=0;
    for(const p of builderProjects(st)){
        if(p.bid!==bid)continue;
        const b=p.builder;
        if(b.failure){
            until=Math.max(until,b.failure.turn+24);
            score-=20;
        }else if(p.status==='BUILDING')busy++;
        else{completed++;score+=4;}
        if(b.delay)score-=8;
        const o=tenderRecord(st,p)?.oversight;
        if(o?.rival&&o.closed!==null)score-=15;
        if(o?.court?.verdict==='GUILTY')ban=Math.max(ban,o.court.decided+TENDER_BAN_WEEKS);
        if(p.scandalTurn!=null)score-=10;
    }
    score=clamp(score,10,95);
    const block=ban>st.turnCount?'Përjashtim gjyqësor deri më '+diplomaticDate(ban):
        until>st.turnCount?'Në ristrukturim · deri më '+diplomaticDate(until):
        busy>=firm.slots?'Kapaciteti i plotë':'';
    return {...firm,busy,score,completed,block,risk:builderRisk(score)};
}
function signBuilder(st,bid){
    const f=builderProfile(st,bid);
    if(f.block)throw Error(f.name+' · '+f.block);
    return {score:f.score,roll:Math.random(),delay:null,failure:null};
}
function builderHold(st,p){
    const b=p.builder;
    if(!b)return '';
    const event=b.failure||b.delay;
    if(!event)return '';
    const left=event.turn+(b.failure?4:2)-1-st.turnCount;
    return left>0?(b.failure?'Falimentim · kalimi te garantuesi':'Vonesë e kontraktorit')+' · edhe '+left+' javë':'';
}
function builderPenalty(p,kind){
    return fiscalRound(p.costB*(kind==='failure'?.01:.002));
}
function builderSource(p,kind){return 'Penalitet kontrate · '+p.id+' · '+kind;}
function collectBuilderPenalty(st,p,kind){
    const amount=builderPenalty(p,kind);
    let receipt=null;
    if(amount>0){
        fiscalSetBalance(st,'budgetTotalB',fiscalRound(st.budgetTotalB+amount),builderSource(p,kind),'REVENUE');
        receipt=st.publicFinance.ledger.at(-1).id;
    }
    p.builder[kind]={turn:st.turnCount,receipt};
}
// Invoked only on eligible work weeks. Delays caused by public authorities incur no penalty.
function builderStopsWork(st,p,turn){
    const b=p.builder;
    if(!b)return false;
    const event=b.failure||b.delay;
    if(event)return turn<event.turn+(b.failure?4:2);
    if(p.elapsed<Math.floor(p.weeks/2))return false;
    const risk=builderRisk(b.score);
    if(b.roll*100>=risk)return false;
    if(b.roll*100<risk/4){
        for(const other of builderProjects(st)){
            if(other.bid===p.bid&&other.status==='BUILDING'&&!other.builder.failure)
                collectBuilderPenalty(st,other,'failure');
        }
        st.historyLog.unshift(BUILDERS[p.bid].name+' falimentoi. Garantuesi merr përsipër punimet pas 4 javësh.');
    }else{
        collectBuilderPenalty(st,p,'delay');
        st.historyLog.unshift(BUILDERS[p.bid].name+' vonoi punimet 2 javë. Shteti arkëtoi penalitetin.');
    }
    return true;
}
function validateBuilder(st,p){
    if(p.builder===undefined)return;
    const b=p.builder,fail=()=>{throw Error('Kontraktori ose penaliteti nuk përputhet me kontratën.');};
    if(!b||!p.paymentId||!Object.hasOwn(BUILDERS,p.bid)||!Number.isInteger(b.score)||b.score<10||b.score>95||
        !Number.isFinite(b.roll)||b.roll<0||b.roll>=1)fail();
    for(const kind of ['delay','failure']){
        const event=b[kind];
        if(event===null)continue;
        if(!Number.isInteger(event?.turn)||event.turn<p.startTurn||event.turn>st.turnCount||
            (p.completedTurn!=null&&p.completedTurn<event.turn+(kind==='failure'?4:2)))fail();
        const amount=builderPenalty(p,kind);
        const rows=st.publicFinance.ledger.filter(r=>r.source===builderSource(p,kind));
        if(!amount){if(event.receipt!==null||rows.length)fail();continue;}
        const r=rows[0];
        if(rows.length!==1||r.id!==event.receipt||r.turn!==event.turn||r.type!=='REVENUE'||
            r.account!=='budgetTotalB'||Math.abs(r.amountB-amount)>1e-10)fail();
    }
}
function builderOffer(bid){
    const f=builderProfile(state,bid);
    return `<div class="builder-card"><b>${f.name} · simulim</b>
        <span>Reputacioni ${f.score}/100 · ${f.completed} të përfunduara</span>
        <span>Kontrata aktive ${f.busy}/${f.slots} · Rreziku ${f.risk}%</span>
        <small>Vonesë 2 javë ose falimentim 4 javë. Shteti arkëton përkatësisht 0,2% ose 1% të kontratës.</small>
        ${f.block?`<strong>${f.block}</strong>`:''}</div>`;
}
function builderPanel(p){
    const b=p.builder;
    if(!b)return '';
    const f=builderProfile(state,p.bid);
    return `<details ${b.failure||b.delay?'open':''}><summary>Kontraktori · ${f.name}${b.failure?' · Falimentim':b.delay?' · Vonesë':''}</summary>
        <p>Reputacioni në nënshkrim ${b.score}/100 · Sot ${f.score}/100 · Kontrata aktive ${f.busy}/${f.slots}</p>
        ${b.failure?'<p>Garantuesi merr përsipër punimet pa pagesë shtesë pas 4 javësh. Kompania përjashtohet nga tenderët për 24 javë.</p>':''}
        ${['delay','failure'].filter(k=>b[k]).map(k=>`<p>${diplomaticDate(b[k].turn)} · ${k==='delay'?'Vonesë 2 javë':'Falimentim'} · Arkëtuar ${enterpriseMoney(builderPenalty(p,k))} · ${catalogEscape(b[k].receipt||'—')}</p>`).join('')}
        <small>Kompani dhe kushte të simuluara. Rreziku në nënshkrim ${builderRisk(b.score)}%.</small></details>`;
}
