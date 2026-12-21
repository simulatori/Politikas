// Transport-owned append-only contracts. Old saves have no railLines field.
// Original accepted amounts (EUR, rounded to whole euros) and original days,
// Infrakos Jan-Jun 2025 report, pp. 15, 38. Selected stations, not track geometry.
const RAIL_REPORT='https://infrakos.com/wp-content/uploads/2025/08/PPR-Kosovo-Route-10-Jan-June-2025.pdf';
const RAIL_REFERENCES={
    SOUTH:{title:'Linja 10 · Fushë Kosovë – Hani i Elezit',stops:['m_fushkosova','m_lipjani','m_ferizaj','m_kacaniku','m_hanielezit'],euros:78625639,days:730,page:15},
    NORTH:{title:'Linja 10 · Fushë Kosovë – Mitrovicë',stops:['m_fushkosova','m_vushtrria','m_mitrovica_j'],euros:47927505,days:455,page:38}
};
const RAIL_SERVICES={both:'Udhëtarë dhe mallra',passenger:'Udhëtarë',freight:'Mallra'};
function railLines(st){return st.transportFleets?.railLines??[];}
function railName(st,id){return st.municipalities.find(m=>m.id===id)?.name||id;}
function railTitle(st,p){return railName(st,p.stops[0])+' – '+railName(st,p.stops.at(-1));}
function railBase(ref,stops,euros,weeks){
    if(ref==='CUSTOM')return {ref,stops:[...stops],euros,weeks};
    if(!Object.hasOwn(RAIL_REFERENCES,ref))throw Error('Linja nuk ekziston.');
    const v=RAIL_REFERENCES[ref];
    return {ref,stops:[...v.stops],euros:v.euros,weeks:Math.ceil(v.days*FISCAL_WEEKS/365)};
}
function railQuote(plan,bid){
    if(!['STANDARD','PREMIUM'].includes(bid))throw Error('Oferta nuk ekziston.');
    const v=ROUTE_BIDS[bid];
    return {costB:fiscalRound(plan.euros*v.price/1e9),weeks:Math.ceil(plan.weeks*v.speed)};
}
function railCheckPlan(st,plan,service){
    const ids=plan.stops;
    if(!Array.isArray(ids)||ids.length<2||ids.length>38||new Set(ids).size!==ids.length||ids.some(id=>!st.municipalities.some(m=>m.id===id)))throw Error('Zgjidh komuna të ndryshme për çdo stacion.');
    if(!Number.isSafeInteger(plan.euros)||plan.euros<=0||!Number.isSafeInteger(plan.weeks)||plan.weeks<=0||!Object.hasOwn(RAIL_SERVICES,service))throw Error('Kontrollo koston, javët dhe shërbimin.');
    if(plan.places!==undefined&&(plan.ref!=='CUSTOM'||!Array.isArray(plan.places)||plan.places.length!==ids.length||plan.places.some((id,i)=>settlementPoints().get(id)?.city!==ids[i])))throw Error('Stacionet nuk përputhen me trasenë.');
    const expected=railBase(plan.ref,ids,plan.euros,plan.weeks);
    if(expected.euros!==plan.euros||expected.weeks!==plan.weeks||expected.stops.join()!==ids.join())throw Error('Referenca hekurudhore nuk përputhet.');
}
function railPair(p){return [p.stops[0],p.stops.at(-1)].sort().join('|');}
function railKey(p){return 'RAIL|'+p.id;}
function railSource(p){return 'Hekurudhë: '+p.id;}
function railBlock(st){
    return municipalCapitalBlocked(st)?'Investimet kapitale janë në shqyrtim gjyqësor.':municipalAusterity(st)?'Investimet kapitale janë ngrirë.':'';
}
function proposeRail(plan,service){
    return transportCommit(db=>{
        railCheckPlan(state,plan,service);
        const rows=db.railLines??=[];
        if(rows.some(p=>p.status!=='CANCELLED'&&railPair(p)===railPair(plan)))throw Error('Këto dy komuna kanë një lidhje të hapur ose në shqyrtim.');
        rows.push({id:'rail:'+rows.length,plan:{...railBase(plan.ref,plan.stops,plan.euros,plan.weeks),...(plan.places?{places:[...plan.places]}:{})},stops:[...plan.stops],service,
            status:'PROPOSED',proposed:state.turnCount,elapsed:0});
    });
}
function railAction(id,action,favor=false){
    return transportCommit(db=>{
        const p=railLines(state).find(x=>x.id===id);
        if(!p)throw Error('Projekti nuk ekziston.');
        if(action==='CANCEL'&&['PROPOSED','TENDER'].includes(p.status)){
            p.status='CANCELLED';p.cancelled=state.turnCount;return;
        }
        if(action==='TENDER'&&p.status==='PROPOSED'){
            p.status='TENDER';p.published=state.turnCount;return;
        }
        if(p.status!=='TENDER'||state.turnCount<=p.published)throw Error('Prit një javë pas shpalljes së tenderit.');
        const blocked=railBlock(state);
        if(blocked)throw Error(blocked);
        const q=railQuote(p.plan,action);
        assertFleetReserve(q.costB,transportAnnualOperating(state)/FISCAL_WEEKS);
        const builder=signBuilder(state,action);
        const paymentId=enterprisePay(q.costB,railSource(p),'CAPITAL_PAYMENT');
        Object.assign(p,q,{builder,review:newProjectReview(state,p),bid:action,status:'BUILDING',paymentId,startTurn:state.turnCount});
        registerRogueTender(railKey(p),'sec_rail',paymentId);
        startTenderOversight(p,favor);
        syncCommissioning(state);
    });
}
function railCommissioningRows(st){
    return railLines(st).filter(p=>p.paymentId).map(p=>({key:railKey(p),kind:'RAIL',sector:'sec_rail',start:p.startTurn,
        complete:p.status==='COMPLETED',costB:p.costB,baseLevel:0,p:{...p,title:'Hekurudhë · '+railTitle(st,p)}}));
}
// Called under the single-turn guard of processTransportFiscal.
function advanceRailWorks(st,turn){
    if(!railLines(st).length||railBlock(st))return;
    for(const p of railLines(st)){
        if(p.status!=='BUILDING'||turn<=p.startTurn||worksHold(st,p,turn-1)||builderStopsWork(st,p,turn))continue;
        if(++p.elapsed===p.weeks){p.status='COMPLETED';p.completedTurn=turn;}
    }
    syncCommissioning(st);
}
function railServiceCount(st,type){
    return railLines(st).filter(p=>p.status==='COMPLETED'&&(p.service==='both'||p.service===type)&&
        ['EARLY','OPERATIONAL'].includes(commissionRecord(st,railKey(p))?.status)).length;
}
function validateRailLines(st){
    const rows=st.transportFleets.railLines;
    if(rows===undefined)return;
    const fail=()=>{throw Error('Kontratat hekurudhore nuk përputhen me regjistrin e lojës.');};
    const turn=(v,min=0)=>Number.isInteger(v)&&v>=min&&v<=st.turnCount;
    if(!Array.isArray(rows))fail();
    const pairs=new Set(),receipts=new Map();
    for(const r of st.publicFinance.ledger){
        if(!r.source?.startsWith('Hekurudhë: rail:'))continue;
        if(receipts.has(r.source))fail();
        receipts.set(r.source,r);
    }
    rows.forEach((p,i)=>{
        validateProjectReview(st,p);
        railCheckPlan(st,p.plan,p.service);
        if(p.id!=='rail:'+i||!Array.isArray(p.stops)||JSON.stringify(p.stops)!==JSON.stringify(p.plan.stops)||!turn(p.proposed))fail();
        if(p.status!=='CANCELLED'){
            if(pairs.has(railPair(p)))fail();
            pairs.add(railPair(p));
        }
        if(p.status==='CANCELLED'&&!turn(p.cancelled,p.published??p.proposed))fail();
        if(p.status==='PROPOSED'||(p.status==='CANCELLED'&&p.published===undefined)){
            if(p.published!==undefined)fail();
        }else if(!turn(p.published,p.proposed))fail();
        const payment=receipts.get(railSource(p));
        const c=commissionRecord(st,railKey(p));
        if(['PROPOSED','TENDER','CANCELLED'].includes(p.status)){
            if(payment||c||p.elapsed!==0||['bid','costB','paymentId','startTurn','completedTurn','weeks'].some(k=>p[k]!==undefined))fail();
            return;
        }
        const q=railQuote(p.plan,p.bid),r=payment;
        if(!turn(p.startTurn,p.published+1)||q.costB!==p.costB||q.weeks!==p.weeks||!Number.isInteger(p.elapsed)||p.elapsed<0||p.elapsed>st.turnCount-p.startTurn)fail();
        if(!r||r.id!==p.paymentId||r.turn!==p.startTurn||r.type!=='CAPITAL_PAYMENT'||Math.abs(r.amountB+p.costB)>1e-9||!c||c.startTurn!==p.startTurn)fail();
        receipts.delete(r.source);
        if(p.status==='BUILDING'){
            if(p.elapsed>=p.weeks||p.completedTurn!==undefined||c.status!=='BUILDING')fail();
        }else if(p.status!=='COMPLETED'||p.elapsed!==p.weeks||!turn(p.completedTurn,p.startTurn+p.weeks)||c.physicalTurn!==p.completedTurn||c.status==='BUILDING')fail();
    });
    if(receipts.size)fail();
}
