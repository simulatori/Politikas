/* Appropriation controls annotate the existing cash receipts; they never create a second treasury. */
const ministryBalanceBase=fiscalSetBalance,ministryPrepareBase=prepareLoadedState,ministryFreshBase=createFreshState,ministryValidateBase=validateLoadedState,ministryFiscalRenderBase=renderPublicFinance,ministrySpendingBase=fiscalSpendingCheck;
const MINISTRY_SECTORS={sec_edu:'mashti',sec_health:'msh',sec_police:'mpb',sec_security:'mm',sec_fsk:'mm',sec_env:'mmphi',sec_social:'mfpt',sec_rail:'mmphi',sec_water:'mmphi',sec_justice:'md',sec_energy:'me',sec_roads:'mmphi',sec_local:'mapl',sec_econ:'mfpt',sec_agri:'mbpzhr',sec_tech:'me',sec_culture:'mkrs'};
let ministryExplicitContext=null;
let ministryCapturedAction=null,ministryApproval=null,ministryPendingRequest=null,ministryOperatingQuote=null,ministryReplay=false;
function ministryEnvelopeDB(st=state){return st.publicFinance?.ministryEnvelopes;}
function migrateMinistryEnvelopes(st){if(!st.publicFinance)return;if(!ministryEnvelopeDB(st))st.publicFinance.ministryEnvelopes={version:1,inheritedYear:st.year,inheritedAllocations:st.ministries.map(m=>({id:m.id,budgetM:m.budget}))};for(const row of st.publicFinance.ledger)if(row.amountB<0&&!row.ministryFunding){if(row.source==='Shpenzimet operative të ministrive')row.ministryFunding={year:row.year,parts:ministryProportions(-row.amountB,st.ministries.map(m=>({id:m.id,budgetM:m.budget}))),centralB:0,override:false};else{const id=ministryPaymentId(row.source||'',st);row.ministryFunding={year:row.year,parts:id?[{ministryId:id,amountB:-row.amountB}]:[],centralB:id?0:-row.amountB,override:false};}}}
function ministryAllocations(st=state){
    const base=ministryBaseAllocations(st),moves=ministryEnvelopeDB(st)?.moves||[];
    if(!moves.length)return base;
    const delta=new Map();
    for(const r of moves){
        if(r.year!==st.year)continue;
        if(r.from)delta.set(r.from,(delta.get(r.from)||0)-r.amountM);
        if(r.to)delta.set(r.to,(delta.get(r.to)||0)+r.amountM);
    }
    return base.map(a=>({...a,budgetM:fiscalRound(a.budgetM+(delta.get(a.id)||0))}));
}
function ministryCapitalShift(st){
    return fiscalRound((ministryEnvelopeDB(st)?.moves||[]).reduce((sum,r)=>sum+(r.year===st.year&&r.from&&r.to?r.amountM/1000:0),0));
}
function ministryFundLimit(from,st=state){
    if(from){
        const m=st.ministries.find(m=>m.id===from);
        return Math.max(0,Math.min(m?.budget||0,fiscalRound(ministryRemaining(from,st)*1000)));
    }
    const b=st.publicFinance.budgets[st.year];
    let room=ministryCentralAvailable(st);
    if(b?.status==='APPROVED'){
        const paid=st.publicFinance.ledger.reduce((sum,r)=>sum+(r.year===st.year&&r.type==='CAPITAL_PAYMENT'?-r.amountB:0),0);
        room=Math.min(room,b.plannedB+(b.rolloverB||0)-st.realizedExpenses,b.capitalB+ministryCapitalShift(st)+fiscalCapitalRollover(st)-paid);
    }
    return Math.max(0,fiscalRound(room*1000));
}
function validateMinistryMoves(st){
    const db=ministryEnvelopeDB(st);
    if(!db||db.moves===undefined)return;
    const ids=new Set(st.ministries.map(m=>m.id));
    const invalid=()=>{throw Error('Rishpërndarja e buxhetit është e pavlefshme.');};
    if(!Array.isArray(db.moves))invalid();
    for(const r of db.moves){
        if(!r||!Number.isInteger(r.year)||r.year>st.year||r.year<db.inheritedYear||
            !Number.isInteger(r.turn)||r.turn<0||r.turn>st.turnCount||
            !Number.isInteger(r.amountM)||r.amountM<=0||!Object.hasOwn(MINISTRY_SECTORS,r.sector)||
            (r.from!==null&&!ids.has(r.from))||r.from===r.to||
            (r.to!==null&&r.to!==MINISTRY_SECTORS[r.sector]))invalid();
    }
    if(ministryAllocations(st).some(a=>a.budgetM<0))invalid();
}
function moveSectorFunds(sector,from,amountM,quality,revision){
    const db=ministryEnvelopeDB(),target=MINISTRY_SECTORS[sector],to=quality?null:target;
    const donor=state.ministries.find(m=>m.id===from);
    const fail=msg=>{showToast(msg);return false;};
    if(!db||!agendaExecutive()||!Object.hasOwn(MINISTRY_SECTORS,sector)||!ministryAllocations().some(a=>a.id===target)||
        from===to||from===target||from!==null&&!donor||revision!==(db.moves?.length||0))return fail('Rihap planin e financimit.');
    if(quality&&(!sectorManagementView.quote?.shortfallB||sectorManagementView.sectorId!==sector||amountM>Math.ceil(sectorManagementView.quote.shortfallB*1000)))return fail('Kontrollo shumën që mungon për yjet.');
    if(!Number.isInteger(amountM)||amountM<1||amountM>ministryFundLimit(from))return fail('Zgjidh një shumë të plotë në milionë brenda kufirit të lirë.');
    const name=id=>state.ministries.find(m=>m.id===id)?.name;
    const note=state.year+' · €'+amountM+'M nga '+(name(from)||'fondi i pandarë')+' për '+(name(to)||'financimin e cilësisë sektoriale')+'.';
    const record=()=>{
        (db.moves??=[]).push({year:state.year,turn:state.turnCount,sector,from,to,amountM});
        validateMinistryMoves(state);
        state.historyLog.unshift(note);
    };
    // A transfer changes spending authority. Cash moves only on the actual purchase.
    const ok=donor?fiscalAdjustMinistry(state.ministries.indexOf(donor),donor.budget-amountM,record):fiscalCommit(record);
    if(ok){renderSectorManagement();showToast(note);}
    return ok;
}
function ministryBaseAllocations(st=state){const voted=st.publicFinance.budgets[st.year];return voted?.status==='APPROVED'?voted.allocations||[]:ministryEnvelopeDB(st)?.inheritedYear===st.year?ministryEnvelopeDB(st).inheritedAllocations:[];}
function ministryProportions(amount,allocations){const total=allocations.reduce((n,a)=>n+a.budgetM,0),rows=allocations.filter(a=>a.budgetM>0);if(!total)return [];let left=fiscalRound(amount);return rows.map((a,i)=>{const paid=i===rows.length-1?left:Math.min(left,fiscalRound(amount*a.budgetM/total));left=fiscalRound(Math.max(0,left-paid));return {ministryId:a.id,amountB:paid};});}

const ministrySpendCache=new WeakMap();
function ministrySpent(id,st=state){let cache=ministrySpendCache.get(st);if(!cache||cache.year!==st.year||cache.counter!==st.publicFinance.counter||cache.length!==st.publicFinance.ledger.length){const totals={};for(const r of st.publicFinance.ledger)if(r.year===st.year&&r.amountB<0)for(const p of r.ministryFunding?.parts||[])totals[p.ministryId]=(totals[p.ministryId]||0)+p.amountB;cache={year:st.year,counter:st.publicFinance.counter,length:st.publicFinance.ledger.length,totals};ministrySpendCache.set(st,cache);}return fiscalRound(cache.totals[id]||0);}

function ministryRemaining(id,st=state){return fiscalRound(Math.max(0,(ministryAllocations(st).find(a=>a.id===id)?.budgetM||0)/1000-ministrySpent(id,st)));}
function ministryCentralAvailable(st=state){return fiscalRound(Math.max(0,st.budgetTotalB-ministryAllocations(st).reduce((s,a)=>s+ministryRemaining(a.id,st),0)));}
function ministryPaymentId(source,st=state){if(ministryExplicitContext&&st.ministries.some(m=>m.id===ministryExplicitContext))return ministryExplicitContext;if(/^Cilësia sektoriale:/.test(source))return null;for(const [sector,ministry] of Object.entries(MINISTRY_SECTORS))if(source.includes(sector))return ministry;const m=st.ministries.find(m=>source.includes(m.name));if(m)return m.id;const patterns=[[/shkoll|arsim|universitet|konvikt/i,'mashti'],[/spital|shëndet|mjek/i,'msh'],[/ujësjell|kanaliz|rrug|autostrad|hekurudh/i,'mmphi'],[/polic|sigurim publik/i,'mpb'],[/energ|rrym|termocentral/i,'me'],[/bujq|fermer|korr|blegtor/i,'mbpzhr'],[/IHD|investitor|bashkëfinancimi i investimit/i,'mint'],[/kultur|sport|stadium/i,'mkrs'],[/diplom|ambasad|delegacion/i,'mpjd']];return patterns.find(([re])=>re.test(source))?.[1]||null;}
function ministryOperatingAllowance(amount,st=state){if(!ministryEnvelopeDB(st))return amount;const desired=ministryProportions(amount,st.ministries.map(m=>({id:m.id,budgetM:m.budget}))),parts=desired.map(p=>({...p,amountB:Math.min(p.amountB,ministryRemaining(p.ministryId,st))})).filter(p=>p.amountB>0),total=fiscalRound(parts.reduce((n,p)=>n+p.amountB,0));ministryOperatingQuote={st,turn:st.turnCount,amountB:total,parts};return total;}
function ministryCapitalShortfall(cost,st=state){const b=st.publicFinance.budgets[st.year];if(b?.status!=='APPROVED')return 0;const paid=st.publicFinance.ledger.filter(r=>r.year===st.year&&r.type==='CAPITAL_PAYMENT').reduce((n,r)=>n-r.amountB,0);return fiscalRound(Math.max(0,cost-Math.max(0,b.capitalB+ministryCapitalShift(st)+fiscalCapitalRollover(st)-paid)));}
function ministryPlanWarning(st,cost,capital){
 const b=st.publicFinance.budgets[st.year];
 if(b?.status!=='APPROVED')return st.year!==st.publicFinance.openingYear?'Buxheti i ri ende nuk është miratuar.':'';
 if(cost>b.plannedB+(b.rolloverB||0)-st.realizedExpenses+1e-9)return 'Pagesa kalon planin vjetor.';
 return capital&&ministryCapitalShortfall(cost,st)>0?'Pagesa kalon ndarjen kapitale.':'';
}
fiscalSpendingCheck=function(cost,capital){
 const result=ministrySpendingBase(cost,capital);
 if(result.allowed||!ministryEnvelopeDB()||!Number.isFinite(cost)||cost<=0||cost>state.budgetTotalB||capital&&municipalCapitalBlocked(state))return result;
 const warning=ministryPlanWarning(state,cost,capital);
 return warning?{allowed:true,requiresCentralApproval:true,message:warning}:result;
};
function ministryPaymentError(text){const e=Error(text);e.ministryBudgetBlocked=true;return e;}
function ministryBudgetRequest(cost,source,id,centralB,field){const action=ministryCapturedAction,request={costB:cost,source,ministryId:id,centralB,field,turn:state.turnCount,counter:state.publicFinance.counter,action};ministryPendingRequest=request;setTimeout(()=>{if(ministryPendingRequest===request)showMinistryBudgetRequest();},0);return request;}
fiscalSetBalance=function(st,field,value,source='',type){const cost=['budgetTotalB','fiscalReserve'].includes(field)?fiscalRound(st[field]-value):0,tracked=ministryEnvelopeDB(st)&&cost>0&&!['TRANSFER','DEBT_REPAYMENT'].includes(type),operating=source==='Shpenzimet operative të ministrive';let funding=null;if(tracked){let id=operating?null:ministryPaymentId(source,st),parts=[],centralB=cost;if(operating){const q=ministryOperatingQuote;if(q?.st===st&&q.turn===st.turnCount&&Math.abs(q.amountB-cost)<1e-8)parts=q.parts.map(p=>({...p}));else parts=ministryProportions(cost,st.ministries.map(m=>({id:m.id,budgetM:m.budget})));centralB=fiscalRound(Math.max(0,cost-parts.reduce((n,p)=>n+p.amountB,0)));}else if(id){const covered=Math.min(cost,ministryRemaining(id,st));if(covered)parts=[{ministryId:id,amountB:covered}];centralB=fiscalRound(cost-covered);}
 const capitalShortfall=type==='CAPITAL_PAYMENT'?ministryCapitalShortfall(cost,st):0;if(capitalShortfall>centralB){centralB=capitalShortfall;parts=id&&cost>centralB?[{ministryId:id,amountB:fiscalRound(cost-centralB)}]:[];}
 const manual=st===state&&!weeklyProcessing&&(!!ministryCapturedAction||!!id),needsConsent=manual&&(centralB>1e-9&&(!!id||capitalShortfall>0)||!!ministryCapturedAction&&!!ministryPlanWarning(st,cost,type==='CAPITAL_PAYMENT')),approved=needsConsent&&ministryApproval?.grants.find(g=>!g.used&&g.turn===st.turnCount&&g.counter===st.publicFinance.counter&&g.source===source&&g.field===field&&g.ministryId===id&&g.centralB+1e-8>=centralB&&Math.abs(g.costB-cost)<1e-8);
 if(needsConsent&&!approved){ministryBudgetRequest(cost,source,id,centralB,field);throw ministryPaymentError('Shqyrto pagesën jashtë planit dhe konfirmo përdorimin e arkës.');}if(approved)approved.used=true;funding={year:st.year,parts,centralB,override:!!approved};}
 const counter=st.publicFinance?.counter,result=ministryBalanceBase(st,field,value,source,type);if(funding&&st.publicFinance.counter!==counter)st.publicFinance.ledger.at(-1).ministryFunding=funding;return result;};
function withMinistryBudgetAction(fn){const old=ministryCapturedAction;ministryCapturedAction={fn,turn:state.turnCount,counter:state.publicFinance.counter};try{return fn();}finally{ministryCapturedAction=old;}}
function showMinistryBudgetRequest(){
 const r=ministryPendingRequest;if(!r||r.turn!==state.turnCount)return;
 const cash=state[r.field],free=r.field==='fiscalReserve'?cash:ministryCentralAvailable();
 const m=state.ministries.find(m=>m.id===r.ministryId),enough=cash+1e-9>=r.costB&&!!r.action;
 const warning=ministryPlanWarning(state,r.costB,false),overlap=Math.max(0,r.centralB-free);
 const money=enterpriseMoney;
 document.getElementById('ministryBudgetConfirmBody').innerHTML='<h2>Pagesë jashtë ndarjes</h2><p>'+catalogEscape(r.source)+'</p>'+
  '<p>'+warning+' '+(m?catalogEscape(m.name)+' ka '+money(ministryRemaining(m.id))+' në dispozicion.':'')+'</p>'+
  '<p>Pagesa <strong>'+money(r.costB)+'</strong> · Në llogari '+money(cash)+' · Pas pagesës '+money(Math.max(0,cash-r.costB))+'</p>'+
  '<p>Jashtë ndarjes '+money(r.centralB)+' · Të pandara '+money(free)+'</p>'+
  (overlap?'<p class="crisis-warning">'+money(overlap)+' do të merren nga paratë e planifikuara për detyrime të tjera. Pagesat e ardhshme mund të mbeten pa mbulim.</p>':'')+
  (enough?'<button class="action-btn btn-gold" onclick="confirmMinistryBudgetPayment()">Vazhdo dhe paguaj '+money(r.costB)+'</button>':'<p>'+(cash<r.costB?'Nuk ka para të mjaftueshme në llogari.':'Hape përsëri veprimin për ta konfirmuar.')+'</p>')+
  '<button class="btn-top" onclick="cancelMinistryBudgetPayment()">Anulo pagesën</button>';
 toggleModal('ministryBudgetConfirmModal',true);document.querySelector('#ministryBudgetConfirmBody .btn-top')?.focus?.({preventScroll:true});
}
function restoreSectorPaymentPreview(r){if(!r||state.turnCount!==r.turn||r.action?.counter!==state.publicFinance.counter)return;if(typeof sectorManagementView!=='undefined'&&sectorManagementView.quote?.kind==='CONSTRUCTION'&&r.source.startsWith('Ndërtim sektorial:')){const q=sectorManagementView.quote;sectorManagementView.stateRef=state;sectorManagementView.quote={...q,stateRef:state};}}
function cancelMinistryBudgetPayment(){restoreSectorPaymentPreview(ministryPendingRequest);ministryPendingRequest=null;ministryApproval=null;toggleModal('ministryBudgetConfirmModal',false);}
function confirmMinistryBudgetPayment(){const r=ministryPendingRequest;if(!r?.action||r.turn!==state.turnCount||r.action.counter!==state.publicFinance.counter||r.costB>state[r.field]+1e-9){showToast('Gjendja ose fondet kanë ndryshuar. Provoje sërish nga dosja.');return false;}ministryPendingRequest=null;toggleModal('ministryBudgetConfirmModal',false);r.action.grants=[...(r.action.grants||[]),{turn:r.turn,counter:r.counter,source:r.source,field:r.field,ministryId:r.ministryId,costB:r.costB,centralB:r.centralB}];ministryApproval={grants:r.action.grants.map(g=>({...g,used:false}))};ministryReplay=true;const previous=ministryCapturedAction;ministryCapturedAction=r.action;try{restoreSectorPaymentPreview(r);return r.action.fn();}finally{ministryApproval=null;ministryCapturedAction=previous;ministryReplay=false;}}
document.addEventListener('click',event=>{if(ministryReplay||!state||!ministryEnvelopeDB())return;const el=event.target?.closest?.('[onclick],[data-budget-action]');if(!el||typeof el.onclick!=='function'||el.closest('#ministryBudgetConfirmModal'))return;const fn=el.onclick,action={fn:()=>fn.call(el,event),turn:state.turnCount,counter:state.publicFinance.counter};ministryCapturedAction=action;queueMicrotask(()=>{if(ministryCapturedAction===action)ministryCapturedAction=null;});},true);
document.addEventListener('submit',event=>{if(ministryReplay||!state||!ministryEnvelopeDB())return;const form=event.target;if(typeof form?.onsubmit!=='function')return;const fn=form.onsubmit,action={fn:()=>fn.call(form,event),turn:state.turnCount,counter:state.publicFinance.counter};ministryCapturedAction=action;queueMicrotask(()=>{if(ministryCapturedAction===action)ministryCapturedAction=null;});},true);
createFreshState=function(...args){const st=ministryFreshBase(...args);migrateMinistryEnvelopes(st);return st;};
prepareLoadedState=function(...args){const st=ministryPrepareBase(...args);migrateMinistryEnvelopes(st);validateLoadedState(st);return st;};
function ministryEnvelopeMarkup(st=state){return '<section class="card"><h3>Ndarjet e ministrive · '+st.year+'</h3><p>Fondi i lirë jashtë ndarjeve: '+enterpriseMoney(ministryCentralAvailable(st))+'. Pagesat operative ndahen proporcionalisht në regjistrin ekzistues.</p><div class="budget-envelope-table"><table><thead><tr><th>Ministria</th><th>Ndarja vjetore</th><th>Shpenzuar</th><th>Mbetur</th></tr></thead><tbody>'+ministryAllocations(st).map(a=>'<tr><td>'+catalogEscape(st.ministries.find(m=>m.id===a.id)?.name||a.id)+'</td><td>'+enterpriseMoney(a.budgetM/1000)+'</td><td>'+enterpriseMoney(ministrySpent(a.id,st))+'</td><td>'+enterpriseMoney(ministryRemaining(a.id,st))+'</td></tr>').join('')+'</tbody></table></div><button class="action-btn" onclick="openAnnualBudgetDesk('+annualBudgetActionYear(st)+')">Buxheti i vitit '+annualBudgetActionYear(st)+'</button></section>';}
renderPublicFinance=function(...args){const r=ministryFiscalRenderBase(...args),host=document.getElementById('fiscalPanelContainer');if(host&&state&&ministryEnvelopeDB())host.innerHTML+=ministryEnvelopeMarkup();return r;};
validateLoadedState=function(st){ministryValidateBase(st);validateMinistryMoves(st);const d=ministryEnvelopeDB(st);if(!d)return st;const bad=()=>{throw Error('Ndarjet dhe burimi i pagesës buxhetore janë të pavlefshme.');};if(d.version!==1||!Number.isInteger(d.inheritedYear)||!Array.isArray(d.inheritedAllocations)||d.inheritedAllocations.length!==st.ministries.length||new Set(d.inheritedAllocations.map(a=>a.id)).size!==st.ministries.length||d.inheritedAllocations.some(a=>!st.ministries.some(m=>m.id===a.id)||!Number.isFinite(a.budgetM)||a.budgetM<0))bad();for(const r of st.publicFinance.ledger){const f=r.ministryFunding;if(!f)continue;if(r.amountB>=0||f.year!==r.year||!Array.isArray(f.parts)||typeof f.override!=='boolean'||!Number.isFinite(f.centralB)||f.centralB<0||f.parts.some(p=>!st.ministries.some(m=>m.id===p.ministryId)||!Number.isFinite(p.amountB)||p.amountB<0)||Math.abs(f.parts.reduce((s,p)=>s+p.amountB,0)+f.centralB+r.amountB)>1e-7)bad();}return st;};

document.addEventListener('keydown',event=>{const id=['ministryBudgetConfirmModal','annualBudgetReminderModal'].find(id=>document.getElementById(id)?.classList.contains('show'));if(!id)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(id==='ministryBudgetConfirmModal')cancelMinistryBudgetPayment();else toggleModal(id,false);}if(event.key==='Tab'){const buttons=Array.from(document.querySelectorAll('#'+id+' button:not(:disabled)')).filter(b=>b.getClientRects().length),first=buttons[0],last=buttons.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}event.stopPropagation();}});
function ministryForRecord(r){if(!r)return null;if(state.ministries.some(m=>m.id===r.ministryId))return r.ministryId;const named=r.ministry&&state.ministries.find(m=>m.name===r.ministry||m.name.startsWith(r.ministry+',')||m.name.startsWith(r.ministry+' dhe')||m.name.startsWith(r.ministry+' ('));return named?.id||MINISTRY_SECTORS[r.sectorId||r.sector]||ministryPaymentId([r.title,r.name,r.desc,r.description,r.ministry].filter(Boolean).join(' '));}
function ministryAtomicLegacy(fn,resolve){return function(...args){if(weeklyProcessing)return fn(...args);const before=JSON.stringify(state),previous=ministryExplicitContext;ministryExplicitContext=resolve?.(...args)||null;try{return fn(...args);}catch(error){if(!error.ministryBudgetBlocked)throw error;state=JSON.parse(before);showToast(error.message);refreshAllUI();return false;}finally{ministryExplicitContext=previous;}};}
resolvePMRequest=ministryAtomicLegacy(resolvePMRequest,i=>ministryForRecord(state.pmInboxRequests[i]));
resolveWeeklyDossier=ministryAtomicLegacy(resolveWeeklyDossier);
fulfillPromiseNow=ministryAtomicLegacy(fulfillPromiseNow,i=>ministryForRecord(state.promises[i]));
evaluateCoalitionRound3=ministryAtomicLegacy(evaluateCoalitionRound3);
interactWithMP=ministryAtomicLegacy(interactWithMP);
resolveMinisterMeeting=ministryAtomicLegacy(resolveMinisterMeeting,i=>state.ministries[i]?.id);
launchStateSectorProject=ministryAtomicLegacy(launchStateSectorProject,i=>MINISTRY_SECTORS[state.stateSectors[i]?.id]);
resolveCabinetDecision=ministryAtomicLegacy(resolveCabinetDecision,i=>ministryForRecord(state.cabinetAgenda[i]));
createDevelopmentProject=ministryAtomicLegacy(createDevelopmentProject,()=>MINISTRY_SECTORS.sec_local);
const ministryCatalogFundBase=ministryAtomicLegacy(catalogFund,x=>ministryForRecord(x));
catalogFund=function(x){if(_committingVote&&x?.costB>0&&!state.governmentCatalog?.ledger.some(r=>r.id===x.id)){const id=ministryForRecord(x),covered=id?Math.min(x.costB,ministryRemaining(id)):0;if(x.costB-covered>1e-9||fiscalCatalogIsCapital(x)&&ministryCapitalShortfall(x.costB)>1e-9)return false;}return ministryCatalogFundBase(x);};
chooseGenericLaw=ministryAtomicLegacy(chooseGenericLaw,id=>ministryForRecord(state.laws.find(l=>l.id===id)));
fundGenericLaw=ministryAtomicLegacy(fundGenericLaw,id=>ministryForRecord(state.laws.find(l=>l.id===id)));
const ministryWorldPayBase=worldPay;
worldPay=function(r,...args){if(!ministryCapturedAction)return ministryWorldPayBase(r,...args);const previous=ministryExplicitContext,sector=WORLD_CASE_DEFS[r.kind]?.sector;ministryExplicitContext=MINISTRY_SECTORS[sector]||(r.eventId?(WORLD_HOST_EVENTS[r.eventId]?.group==='Sport'?'mkrs':'mpjd'):previous);try{return ministryWorldPayBase(r,...args);}finally{ministryExplicitContext=previous;}};
