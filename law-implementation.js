/* Executive chains extend, rather than replace, funded catalog implementation. */
const GENERIC_PROFILES={EXPERT:'Ekspert i Pavarur',PARTY:'Përfaqësues Partiაკ',BUSINESS:'Biznesmen'};
function genericLawTemplate(l){var sector=l.sector||l.sectorId,field=String(l.field||l.category||'').toLowerCase();return sector==='sec_econ'||!sector&&/ekonom|buxhet/.test(field)?'ECONOMY':['sec_edu','sec_health'].includes(sector)||!sector&&/arsim|shëndet|shendet/.test(field)?'DIRECTIVE':'GENERAL';}
function genericLawReady(l){return !!l.applied&&(!!l.implementation||!!l.annualBudgetYear||!!l.constitutionChange||!!l.internationalAgreementId||l.legalEffectMode==='PROCEDURAL');}
function genericFastCost(l){return fiscalRound(Math.min(.005,Math.max(.0005,Math.max(0,l.costB||0)*.05)));}
function fundGenericLaw(id){if(sovereignLaw(state.laws.find(l=>l.id===id)))return false;return governmentCrisisCommit(function(){var l=state.laws.find(l=>l.id===id);if(l?.status!=='PASSED'||l.executiveChain?.kind!=='GENERIC'||l.implementation||courtLawFrozen(l,state)||governmentCrisisPending())throw Error('Ligji nuk mund të financohet në këtë gjendje.');startCatalogImplementation(l);if(!l.implementation)throw Error('Financimi nuk u autorizua; gjendja u rikthye.');});}
function chooseGenericLaw(id,choice){if(sovereignLaw(state.laws.find(l=>l.id===id)))return false;return governmentCrisisCommit(function(){migrateLawImplementation(state);var l=state.laws.find(l=>l.id===id),c=l?.executiveChain;if(c?.kind!=='GENERIC'||c.status!=='PENDING'||!genericLawReady(l)||courtLawFrozen(l,state)||governmentCrisisPending())throw Error('Ligji nuk është gati për këtë vendim.');
    if(Object.hasOwn(GENERIC_PROFILES,choice)){if(c.template!=='ECONOMY'||c.profile!==null)throw Error('Bordi është zgjedhur ose nuk kërkohet.');c.profile=choice;return;}
    if(!['STANDARD','FAST'].includes(choice)||c.template==='ECONOMY'&&!c.profile)throw Error('Zgjidhni fillimisht profilin e bordit.');
    c.speed=choice;c.startedTurn=state.turnCount;c.lastTurn=state.turnCount;c.status='ACTIVE';c.delayWeeks=choice==='FAST'&&c.template==='DIRECTIVE'&&Math.random()<.25?2:0;c.weeks=(choice==='FAST'?2:4)+c.delayWeeks;
    if(choice==='FAST'){c.costB=genericFastCost(l);c.paymentId=enterprisePay(c.costB,'Zbatim i përshpejtuar: '+l.id);genericLawBenefit(l,.25);c.bonusGranted=true;crisisApproval(1);recordCrisisPressEvent('IMPLEMENTATION','fast:'+l.id,'Opozita kundërshton procedurën e përshpejtuar: '+l.title,l.sector);}
    if(c.profile==='PARTY'){executiveRelation('EU',-2);state.governance.credibility=clamp(state.governance.credibility-3,0,100);}if(c.profile==='BUSINESS')applyInterestDecision('implementation-board:'+l.id,{business:2,public:-1});if(c.profile==='EXPERT')state.governance.credibility=clamp(state.governance.credibility+2,0,100);
});}
function genericLawBenefit(l,fraction){var j=l.implementation;if(!j||j.status==='COMPLETED')return;var before=j.progress||0,target=Math.min(100,before+(100-before)*fraction),delta=(target-before)/100;var s=state.stateSectors.find(s=>s.id===l.sector);if(s)s.score=clamp(s.score+8*delta,10,100);adjustPublicSupport((l.approvalEffect||0)*delta,{source:'implementation:'+l.id,sectorId:l.sector,implemented:true});j.progress=target;if(target===100){j.elapsed=l.duration||8;j.status='COMPLETED';}j.lastTurn=state.turnCount;}
function processGenericLaw(l){var c=l.executiveChain;if(!state.governmentFormed||courtLawFrozen(l,state)||!genericLawReady(l)||c.status!=='ACTIVE'||state.turnCount<=c.startedTurn)return;if(typeof streetSectorBlocked==='function'&&streetSectorBlocked(l.sector,state.turnCount,state))return;c.elapsed++;if(c.elapsed>=c.weeks){genericLawBenefit(l,1);c.status='COMPLETED';c.completedTurn=state.turnCount;state.historyLog.unshift('Zbatimi u përfundua: '+l.title);}}
function validateGenericLaw(l,st){var c=l.executiveChain,bad=()=>{throw Error('Zbatimi standard i ligjit është i pavlefshëm.');};if(l.status!=='PASSED'||c.version!==2||c.kind!=='GENERIC'||executiveLawKind(l)!==null||c.template!==genericLawTemplate(l)||!['PENDING','ACTIVE','COMPLETED'].includes(c.status)||!Number.isInteger(c.lastTurn)||c.lastTurn<0||c.lastTurn>st.turnCount||!Number.isInteger(c.elapsed)||c.elapsed<0||!(c.profile===null||c.template==='ECONOMY'&&Object.hasOwn(GENERIC_PROFILES,c.profile)))bad();if(c.status==='PENDING'){if(c.speed!==null||c.startedTurn!==null||c.completedTurn!==null||c.weeks!==null||c.delayWeeks!==0||c.elapsed!==0||c.paymentId!==null||c.costB!==0||c.bonusGranted!==false)bad();return;}if(!genericLawReady(l)||!['STANDARD','FAST'].includes(c.speed)||c.template==='ECONOMY'&&!c.profile||!Number.isInteger(c.startedTurn)||c.startedTurn<0||c.startedTurn>st.turnCount||c.elapsed>st.turnCount-c.startedTurn||![0,2].includes(c.delayWeeks)||c.delayWeeks&&!(c.speed==='FAST'&&c.template==='DIRECTIVE')||c.weeks!==(c.speed==='FAST'?2:4)+c.delayWeeks||c.elapsed>c.weeks||c.status==='ACTIVE'&&c.elapsed>=c.weeks||c.status==='COMPLETED'&&(c.elapsed!==c.weeks||!Number.isInteger(c.completedTurn)||c.completedTurn<c.startedTurn||c.completedTurn>st.turnCount)||c.status==='ACTIVE'&&c.completedTurn!==null)bad();if(c.speed==='FAST'){var r=st.publicFinance.ledger.find(r=>r.id===c.paymentId);if(c.costB!==genericFastCost(l)||c.bonusGranted!==true||!r||r.source!=='Zbatim i përshpejtuar: '+l.id||r.type!=='EXPENSE'||r.turn!==c.startedTurn||Math.abs(r.amountB+c.costB)>1e-8)bad();}else if(c.costB!==0||c.paymentId!==null||c.bonusGranted!==false)bad();}
function renderGenericLaw(l,allowed){var c=l.executiveChain,e=catalogEscape,frozen=courtLawFrozen(l,state),ready=genericLawReady(l),disabled=!allowed||frozen||!ready;function button(label,choice){return '<button class="action-btn" '+(disabled?'disabled':'')+' onclick="chooseGenericLaw(\''+e(l.id)+'\',\''+choice+'\')">'+e(label)+'</button>';}
    return '<article class="card executive-law"><h3>'+e(l.title)+'</h3>'+lawOutcomeMarkup(l)+'<p>'+(frozen?'Pezulluar nga Gjykata':!ready?'Në pritje të financimit':c.status==='COMPLETED'?'Zbatimi u përfundua':c.status==='ACTIVE'?'Zbatimi në vazhdim':'Kërkohet vendim')+'</p>'+(!ready&&!l.implementation?'<button class="action-btn" '+(!allowed||frozen?'disabled':'')+' onclick="fundGenericLaw(\''+e(l.id)+'\')">Financo zbatimin</button>':'')+'<h4>'+({ECONOMY:'Caktimi i Bordit Mbikëqyrës',DIRECTIVE:'Shpërndarja e Udhëzimit Administrativ',GENERAL:'Miratimi i Planit të Zbatimit'})[c.template]+'</h4>'+(c.profile?'<p>Bordi: '+e(GENERIC_PROFILES[c.profile])+'</p>':'')+(c.status==='PENDING'?(c.template==='ECONOMY'&&!c.profile?Object.entries(GENERIC_PROFILES).map(([k,v])=>button(v,k)).join('')+'<p>Eksperti: +2 kredibilitet. Partiaku: −2 marrëdhënie BE, −3 kredibilitet. Biznesmeni: +2 Bizneset, −1 Sektori Publik.</p>':button('Zbatimi Standard · 4 javë · pa kosto shtesë','STANDARD')+button('Zbatimi i Përshpejtuar · 2 javë · '+enterpriseMoney(genericFastCost(l)),'FAST')+'<p>Përshpejtimi jep +1 mbështetje dhe 25% të përfitimit teknik të mbetur menjëherë; zemëron opozitën. Udhëzimet kanë 25% rrezik vonese prej 2 javësh.</p>'):'<progress max="'+c.weeks+'" value="'+c.elapsed+'"></progress><p>'+c.elapsed+' / '+c.weeks+' javë'+(c.delayWeeks?' · Vonesë administrative: +2 javë':'')+'</p>')+'</article>';
}
const EXECUTIVE_OPTIONS={INDEPENDENT:{label:'Ekspert i Pavarur',weeks:8,revenueB:.006,eu:6},MILITANT:{label:'Militant Partiak',weeks:2,revenueB:.018,eu:-12},USA:{label:'Negocio me SHBA-në',weeks:6,ally:5},EU:{label:'Negocio me partnerët e BE-së',weeks:4,ally:5}};
function executiveLawKind(l){if(l.id==='law_vetting_bureau'||['cat_vetting_law','cat_confiscation'].includes(l.catalogId))return 'BUREAU';if(l.id==='law_fsk_defense_fund'||l.catalogId==='cat_defense_fund')return 'FSK';if(l.id==='law_civil_code')return 'CIVIL';return null;}
function migrateLawImplementation(st){st.laws.forEach(l=>{var kind=executiveLawKind(l);if(l.status==='PASSED'&&!kind&&!l.executiveChain)l.executiveChain={version:2,kind:'GENERIC',template:genericLawTemplate(l),status:'PENDING',profile:null,speed:null,startedTurn:null,lastTurn:st.turnCount,elapsed:0,weeks:null,delayWeeks:0,completedTurn:null,costB:0,paymentId:null,bonusGranted:false};if(l.status==='PASSED'&&kind&&!l.executiveChain)l.executiveChain={version:1,kind,status:'PENDING',choice:null,startedTurn:null,lastTurn:st.turnCount,elapsed:0,completedTurn:null,ledgerId:null,pressKey:null,conservativeSupport:60};});}
function executiveChainBlocked(l){var c=l.executiveChain;return !!c&&c.status!=='COMPLETED';}
function executiveRelation(partner,delta){state.diplomacy[partner].score=clamp(state.diplomacy[partner].score+delta,0,100);}
function executiveCivilEvent(l){var c=l.executiveChain;if(c.status!=='PENDING'||!l.implementation||courtLawFrozen(l,state)||!agendaExecutive())return;c.startedTurn=state.turnCount;c.status='PRESS';c.conservativeSupport=40;executiveRelation('EU',5);crisisApproval(-4);c.pressKey='civil-implementation:'+l.id;recordCrisisPressEvent('CIVIL',c.pressKey,l.title,l.sector);state.historyLog.unshift('Kodi Civil: mbështetje ndërkombëtare, kundërshtim konservator. Kërkohet Konferencë për Shtyp.');}
function chooseExecutiveLaw(id,choice){return governmentCrisisCommit(function(){migrateLawImplementation(state);var l=state.laws.find(l=>l.id===id),c=l?.executiveChain;if(!c||c.status!=='PENDING'||!l.implementation||courtLawFrozen(l,state)||governmentCrisisPending())throw Error('Ligji duhet të jetë i financuar, në fuqi dhe në pritje të vendimit.');if(!(c.kind==='BUREAU'&&['INDEPENDENT','MILITANT'].includes(choice)||c.kind==='FSK'&&['USA','EU'].includes(choice)))throw Error('Zgjedhje e pavlefshme.');var o=EXECUTIVE_OPTIONS[choice];if(choice==='MILITANT')recordLeakRisk('FAVOUR','bureau:'+id,'md');c.choice=choice;c.status='ACTIVE';c.startedTurn=state.turnCount;c.lastTurn=state.turnCount;
    if(c.kind==='BUREAU'){executiveRelation('EU',o.eu);if(choice==='MILITANT'){crisisApproval(-4);state.governance.grantsBlockedUntil=Math.max(state.governance.grantsBlockedUntil,state.turnCount+4);recordCrisisPressEvent('SCANDAL','bureau:'+l.id,'Skandal ndërkombëtar: emërim partiak dhe konfiskime selektive',l.sector);addMediaNews('Diplomacia','Skandal ndërkombëtar në Byronë e Konfiskimit','CRITICAL');}}
    else{executiveRelation(choice,o.ally);executiveRelation(choice==='USA'?'EU':'USA',-2);state.historyLog.unshift('Prokurim konfidencial FSK: u negociua me '+choice+'. Financimi mbulohet nga fondi i ligjit; nuk ka pagesë të dytë.');}
});}
function processLawImplementationWeek(){processBureauBattleWeek();migrateLawImplementation(state);state.laws.forEach(l=>{var c=l.executiveChain;if(!c||c.lastTurn>=state.turnCount)return;c.lastTurn=state.turnCount;if(typeof socioLawQueued==='function'&&socioLawQueued(l,state))return;if(c.kind==='GENERIC'){if(!sovereignLaw(l))processGenericLaw(l);return;}if(!state.governmentFormed||courtLawFrozen(l,state)||!l.implementation)return;if(c.kind==='CIVIL'){executiveCivilEvent(l);completeExecutivePress(l);return;}if(c.status!=='ACTIVE'||state.turnCount<=c.startedTurn)return;if(l.strategicFinance?.kind==='CONFISCATION'&&!justiceReformCompleted(state))return;c.elapsed++;var o=EXECUTIVE_OPTIONS[c.choice];if(c.elapsed<o.weeks)return;if(c.kind==='BUREAU'&&l.bureauBattle?.confiscationReceipt)c.ledgerId=l.bureauBattle.confiscationReceipt;else if(c.kind==='BUREAU'){var source='Konfiskime të simuluara: '+l.id;fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB+strategicBureauRecovery(l,o.revenueB)),source,'REVENUE');c.ledgerId=state.publicFinance.ledger.at(-1).id;}syncStrategicBureauReceipt(l);c.status='COMPLETED';c.completedTurn=state.turnCount;state.historyLog.unshift('Zinxhiri ekzekutiv u përfundua: '+l.title);});}
function completeExecutivePress(l){var c=l.executiveChain;if(c?.status==='PRESS'&&state.governance?.pressEvents.some(e=>e.key===c.pressKey&&e.answered)){c.status='COMPLETED';c.completedTurn=state.turnCount;}}
function executiveLawPassed(l){migrateLawImplementation(state);activateStrategicLaw(l);if(l.executiveChain?.kind==='CIVIL')executiveCivilEvent(l);}
function validateLawImplementation(st){st.laws.forEach(l=>{validateLawService(l,st);var c=l.executiveChain;if(!c)return;if(c.kind==='GENERIC'){validateGenericLaw(l,st);return;}var bad=()=>{throw Error('Zinxhiri ekzekutiv i ligjit është i pavlefshëm.');};if(l.status!=='PASSED'||c.version!==1||c.kind!==executiveLawKind(l)||!['PENDING','ACTIVE','PRESS','COMPLETED'].includes(c.status)||!Number.isInteger(c.lastTurn)||c.lastTurn<0||c.lastTurn>st.turnCount||!Number.isInteger(c.elapsed)||c.elapsed<0||c.conservativeSupport!==(c.kind==='CIVIL'&&c.status!=='PENDING'?40:60))bad();if(c.status==='PENDING'){if(c.choice!==null||c.startedTurn!==null||c.completedTurn!==null||c.elapsed!==0||c.ledgerId!==null||c.pressKey!==null)bad();return;}if(!Number.isInteger(c.startedTurn)||c.startedTurn<0||c.startedTurn>st.turnCount||!l.implementation)bad();if(c.kind==='CIVIL'){if(c.choice!==null||!['PRESS','COMPLETED'].includes(c.status)||c.pressKey!=='civil-implementation:'+l.id||!st.governance?.pressEvents.some(e=>e.key===c.pressKey)||c.elapsed!==0)bad();}else{if(!(c.kind==='BUREAU'&&['INDEPENDENT','MILITANT'].includes(c.choice)||c.kind==='FSK'&&['USA','EU'].includes(c.choice)))bad();var o=EXECUTIVE_OPTIONS[c.choice];if(!['ACTIVE','COMPLETED'].includes(c.status)||c.pressKey!==null||c.elapsed>st.turnCount-c.startedTurn||c.elapsed>o.weeks||c.status==='COMPLETED'&&c.elapsed!==o.weeks||c.status==='ACTIVE'&&c.elapsed>=o.weeks)bad();if(c.status==='COMPLETED'&&c.kind==='BUREAU'){var r=st.publicFinance.ledger.find(r=>r.id===c.ledgerId);if(!r||r.type!=='REVENUE'||r.source!=='Konfiskime të simuluara: '+l.id||r.turn!==(l.bureauBattle?.confiscationReceipt?st.constitutionalCourt.cases.find(x=>x.id===l.bureauBattle.courtId).verdictTurn:c.completedTurn)||Math.abs(r.amountB-(l.bureauBattle?.confiscationReceipt ? strategicBureauRecovery(l,.04,st) : strategicBureauRecovery(l,o.revenueB,st)))>1e-8)bad();}else if(c.ledgerId!==null)bad();}if(c.kind==='CIVIL'&&c.status==='COMPLETED'&&!st.governance.pressEvents.some(e=>e.key===c.pressKey&&e.answered))bad();if(c.status==='COMPLETED'? !Number.isInteger(c.completedTurn)||c.completedTurn<c.startedTurn||c.completedTurn>st.turnCount:c.completedTurn!==null)bad();});}
function renderLawImplementation(){var host=document.getElementById('lawImplementationTracker');if(!host)return;var e=catalogEscape,allowed=agendaExecutive()&&!governmentCrisisPending();host.innerHTML='<div class="card"><h2>Zbatimi i Ligjeve</h2><p>Miratimi → financimi → vendimet ekzekutive → funksionalizimi.</p>'+lawWeeklySummary(state)+'</div>'+state.laws.filter(l=>l.status==='PASSED'&&!courtMajorPending(l,state)).map(l=>{var c=l.executiveChain;if(sovereignLaw(l))return '<article class="card"><h3>'+e(l.title)+'</h3><button class="action-btn" onclick="openSovereignFund()">Hap AKP / Fondin Sovran</button></article>';if(c?.kind==='GENERIC')return renderGenericLaw(l,allowed);var frozen=courtLawFrozen(l,state),html='<article class="card executive-law"><h3>'+e(l.title)+'</h3><p>'+(frozen?'Pezulluar nga Gjykata':!l.implementation?'Në pritje të financimit':c?.status==='COMPLETED'?'Hapat ekzekutivë u përfunduan':c?.status==='PENDING'?'Kërkohet vendim ekzekutiv':c?.status==='PRESS'?'Kërkohet Konferencë për Shtyp':c?.status==='ACTIVE'?'Në zbatim':'Zbatim standard')+'</p>';if(!l.implementation&&!frozen&&l.legalEffectMode!=='PROCEDURAL')html+='<button class="action-btn" '+(!allowed?'disabled':'')+' onclick="fundClearedCourtLaw(\''+e(l.id)+'\')">Financo zbatimin</button>';if(c?.status==='PENDING'&&c.kind!=='CIVIL'){html+='<h4>'+(c.kind==='BUREAU'?'Zgjedhja e Drejtorit':'Prokurimi konfidencial · fondi ekzistues €180M')+'</h4>';var choices=c.kind==='BUREAU'?['INDEPENDENT','MILITANT']:['USA','EU'];html+=choices.map(k=>'<button class="action-btn" '+(!allowed||frozen||!l.implementation?'disabled':'')+' onclick="chooseExecutiveLaw(\''+e(l.id)+'\',\''+k+'\')">'+e(EXECUTIVE_OPTIONS[k].label)+' · '+EXECUTIVE_OPTIONS[k].weeks+' javë</button>').join('');html+='<p>'+(c.kind==='BUREAU'&&l.bureauBattle?.confiscationReceipt?'Goditja e Madhe arkëtoi €40M. Drejtori vazhdon punën pa një pagesë të dytë konfiskimi.':c.kind==='BUREAU'?(l.strategicFinance?.kind==='CONFISCATION'?'Drejtori zgjedhet ketu. Pas Vettingut, rikuperimi eshte \u20ac150M, vetem nje here; rruga partiake ruan rrezikun e skandalit.':'Eksperti: +6 marrëdhënie BE, €6M pas 8 javësh. Militanti: €18M pas 2 javësh, −12 marrëdhënie BE, −4 mbështetje dhe pezullim grantesh 4 javë.'):'Partneri i zgjedhur: +5 marrëdhënie; aleati tjetër: −2. Nuk zbritet sërish fondi i ligjit.')+'</p>';}if(c?.status==='ACTIVE')html+='<progress max="'+EXECUTIVE_OPTIONS[c.choice].weeks+'" value="'+c.elapsed+'"></progress><p>'+c.elapsed+' / '+EXECUTIVE_OPTIONS[c.choice].weeks+' javë</p>';if(c?.status==='PRESS'){var p=state.governance?.pressEvents.find(p=>p.key===c.pressKey&&!p.answered);if(p)html+='<button class="action-btn" '+(!allowed||frozen?'disabled':'')+' onclick="openCrisisPress(\''+p.id+'\')">Thirr Konferencë</button>';}return html+'<p>Zbatimi teknik: '+Math.round(l.implementation?.progress||0)+'%</p></article>';}).join('')+(!state.laws.some(l=>l.status==='PASSED')?'<p>Nuk ka ligje të miratuara.</p>':'');}
/* The oligarch confrontation belongs to the existing Bureau law, not a second Bureau. */
function bureauLaw(st){return st.laws.find(l=>l.bureauBattle)||st.laws.find(l=>l.id==='law_vetting_bureau')||st.laws.find(l=>executiveLawKind(l)==='BUREAU');}
function bureauBattlePending(st){var l=bureauLaw(st);return agendaExecutive(st)&&l?.bureauBattle?.status==='PENDING'&&l.bureauBattle.governmentKey===crisisGovernmentKey(st);}
function bureauOppositionQuiet(st){return st.laws.some(l=>l.bureauBattle?.status==='UPHELD'&&st.turnCount<l.bureauBattle.quietUntil);}
function bureauExpeditedReady(l){return !!l?.bureauBattle&&['FORCE_READY','VENICE_READY'].includes(l.bureauBattle.status)&&l.status==='SCHEDULED'&&l.debated;}
function bureauVoteBlocked(l){return !!l?.bureauBattle&&['PENDING','VENICE_WAIT','AMNESTY'].includes(l.bureauBattle.status);}
function stabilizeBureauCourtActivation(l){var c=state.constitutionalCourt.cases.find(c=>c.id===l.bureauBattle.courtId);if(c?.status==='RESOLVED')c.activated=true;}
function validateBureauLeakAction(st,a,index){
    var l=st.laws.find(l=>a.id==='FAVOUR:bureau-amnesty:'+l.id),d=st.mediaDossiers,closed=Math.max(0,...d.cases.filter(c=>!(c.bomb&&c.choice==='ATTACK')&&c.closedActions!==null&&c.closedActions<=index).map(c=>c.closedActions)),before=mediaRiskTotal(d.actions.slice(closed,index));
    if(l?.bureauBattle?.choice!=='AMNESTY'||l.bureauBattle.decisionTurn!==a.turn||a.riskDelta!==Math.max(0,60-before))throw Error('Rreziku i amnistisë nuk rakordohet me Byronë ekzistuese.');
}
function processBureauBattleWeek(){
    var l=bureauLaw(state);if(!l)return;var b=l.bureauBattle;
    if(!b){
        if(!agendaExecutive(state)||governmentCrisisPending(state)||state.laws.some(x=>executiveLawKind(x)==='BUREAU'&&x.status==='PASSED')||!['DRAFT','SUBMITTED','UNDER_REVIEW','SCHEDULED'].includes(l.status)||state.turnCount-(state.governmentApprovalWeek||0)<48)return;
        b=l.bureauBattle={version:1,owner:state.playerParty,governmentKey:crisisGovernmentKey(state),openedTurn:state.turnCount,lastTurn:state.turnCount,status:'PENDING',choice:null,decisionTurn:null,veniceUntil:null,courtId:null,amnestyReceipt:null,confiscationReceipt:null,legalReceipt:null,legalPaidB:0,legalArrearsB:0,quietUntil:null};
        state.historyLog.unshift('Byroja ekzistuese · Populli po kërkon drejtësi! Drafti është gati; oligarkët kërcënojnë bllokimin e ekonomisë.');return;
    }
    if(b.lastTurn>=state.turnCount)return;b.lastTurn=state.turnCount;
    if(['PENDING','VENICE_WAIT'].includes(b.status)&&b.governmentKey!==crisisGovernmentKey(state)){b.status='EXPIRED';return;}
    if(b.status==='VENICE_WAIT'&&state.turnCount>=b.veniceUntil){b.status='VENICE_READY';l.status='SCHEDULED';l.debated=true;l.govStage='APPROVED';l.scheduledWeek=state.turnCount;l.stage='Rekomandimi i Venecias përfundoi; gati për Kuvend';l.stageHistory.push({stage:'SCHEDULED',week:state.turnCount});state.historyLog.unshift('Komisioni i Venecias përfundoi shqyrtimin 12-javor. Ligji ekzistues i Byrosë është gati për votim.');}
}
function resolveBureauBattle(choice){
    if(!['FORCE','VENICE','AMNESTY'].includes(choice))return false;var id=null;
    var ok=governmentCrisisCommit(function(){var l=bureauLaw(state),b=l?.bureauBattle;if(!bureauBattlePending(state))throw Error('Nuk ka nismë të Byrosë në pritje.');id=l.id;b.choice=choice;b.decisionTurn=state.turnCount;
        if(choice==='FORCE'){b.status='FORCE_READY';crisisApproval(30);state.internationalPressure=Math.min(100,state.internationalPressure+25);l.status='SCHEDULED';l.debated=true;l.govStage='APPROVED';l.scheduledWeek=state.turnCount;l.stage='Procedurë e përshpejtuar për Byronë';l.stageHistory.push({stage:'SCHEDULED',week:state.turnCount});}
        if(choice==='VENICE'){b.status='VENICE_WAIT';b.veniceUntil=state.turnCount+12;state.internationalPressure=Math.max(0,state.internationalPressure-15);crisisApproval(-15);l.stage='Në pritje të Komisionit të Venecias';}
        if(choice==='AMNESTY'){b.status='AMNESTY';l.status='WITHDRAWN';l.stage='Tërhequr pas amnistisë';l.stageHistory.push({stage:'WITHDRAWN',week:state.turnCount});crisisApproval(-20);fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB+.015),'Pakti i amnistisë: '+l.id,'REVENUE');b.amnestyReceipt=state.publicFinance.ledger.at(-1).id;recordLeakRisk('FAVOUR','bureau-amnesty:'+l.id,'md');}
    });if(ok&&choice==='FORCE')beginLawVote(state.laws.find(l=>l.id===id));return ok;
}
function bureauBattleVoteResult(l,result){if(l.bureauBattle?.choice==='VENICE'&&result.passed)l.bureauBattle.status='STANDARD';if(l.bureauBattle&&['FORCE_READY','VENICE_READY'].includes(l.bureauBattle.status)&&!result.passed)l.bureauBattle.status='VOTE_FAILED';}
function processBureauCourt(c,turn){
    if(c.status!=='PENDING'||turn<c.resumeTurn)return;var l=state.laws.find(l=>l.id===c.lawId),b=l.bureauBattle;c.verdictTurn=turn;c.cleanVetting=justiceReformCompleted(state);c.status=c.cleanVetting?'RESOLVED':'ANNULLED';l.judicialStatus=c.cleanVetting?'UPHELD':'ANNULLED';
    if(c.cleanVetting){b.status='UPHELD';b.quietUntil=turn+10;fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB+strategicBureauRecovery(l,.04)),'Konfiskime të simuluara: '+l.id,'REVENUE');b.confiscationReceipt=state.publicFinance.ledger.at(-1).id;syncStrategicBureauReceipt(l);migrateLawImplementation(state);var p=activeStreetProtest(state);if(p&&/opozit|opposition/i.test(p.reason))applyStreetProtestResolution(p,'COURT');state.institutionalConflicts.obstructions.filter(o=>o.status==='ACTIVE'&&!o.associationUltimatumId).forEach(o=>{o.status='EXPIRED';o.resolvedTurn=turn;});state.historyLog.unshift('Goditja e Madhe: '+enterpriseMoney(strategicBureauRecovery(l,.04))+' nga konfiskimi. Financuesit e opozites humbin ndikimin per 10 jave.');}
    else{b.status='ANNULLED';l.status='ANNULLED';l.stage='Ligji i Byrosë u shpall antikushtetues';l.failureReason='Vettingu nuk është përfunduar.';delete l.executiveChain;crisisApproval(-20);b.legalPaidB=fiscalRound(Math.min(.005,Math.max(0,state.budgetTotalB)));b.legalArrearsB=fiscalRound(.005-b.legalPaidB);if(b.legalPaidB){fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB-b.legalPaidB),'Shpenzime gjyqësore të Byrosë: '+l.id,'EXPENSE');b.legalReceipt=state.publicFinance.ledger.at(-1).id;}state.publicFinance.arrearsB=fiscalRound(state.publicFinance.arrearsB+b.legalArrearsB);recordCrisisPressEvent('LAW',c.id,l.title,l.sector);state.historyLog.unshift('Kushtetuesja rrëzoi Byronë: −20 mbështetje dhe €5M shpenzime gjyqësore.');}
}
function validateBureauBattle(st){st.laws.forEach(l=>{var b=l.bureauBattle;if(!b)return;var turn=n=>Number.isInteger(n)&&n>=0&&n<=st.turnCount;function bad(){throw Error('Beteja e Byrosë është e pavlefshme.');}if(executiveLawKind(l)!=='BUREAU'||b.version!==1||!st.parties[b.owner]||typeof b.governmentKey!=='string'||!turn(b.openedTurn)||!turn(b.lastTurn)||b.lastTurn<b.openedTurn||!['PENDING','FORCE_READY','VENICE_WAIT','VENICE_READY','REVIEW','UPHELD','ANNULLED','AMNESTY','VOTE_FAILED','EXPIRED','STANDARD'].includes(b.status)||![null,'FORCE','VENICE','AMNESTY'].includes(b.choice)||b.choice===null&&b.decisionTurn!==null||b.choice!==null&&(!turn(b.decisionTurn)||b.decisionTurn<b.openedTurn))bad();
    if(b.choice==='VENICE'?b.veniceUntil!==b.decisionTurn+12:b.veniceUntil!==null)bad();if(['REVIEW','UPHELD','ANNULLED'].includes(b.status)){var c=st.constitutionalCourt.cases.find(c=>c.id===b.courtId);if(!c?.bureauBattle||c.lawId!==l.id||b.choice!=='FORCE'||c.duration!==4||b.status!==({PENDING:'REVIEW',RESOLVED:'UPHELD',ANNULLED:'ANNULLED'})[c.status])bad();}else if(b.courtId!==null)bad();
    function receipt(id,type,amount,source,t){var r=st.publicFinance.ledger.find(r=>r.id===id);if(!r||r.type!==type||r.turn!==t||r.source!==source||Math.abs(r.amountB-amount)>1e-9)bad();}
    if(b.status==='AMNESTY'){if(l.status!=='WITHDRAWN')bad();receipt(b.amnestyReceipt,'REVENUE',.015,'Pakti i amnistisë: '+l.id,b.decisionTurn);if(!st.mediaDossiers.actions.some(a=>a.id==='FAVOUR:bureau-amnesty:'+l.id&&a.turn===b.decisionTurn))bad();}else if(b.amnestyReceipt!==null)bad();
    if(b.status==='UPHELD'){var c=st.constitutionalCourt.cases.find(c=>c.id===b.courtId);if(c.status!=='RESOLVED'||b.quietUntil!==c.verdictTurn+10)bad();receipt(b.confiscationReceipt,'REVENUE',strategicBureauRecovery(l,.04,st),'Konfiskime të simuluara: '+l.id,c.verdictTurn);}else if(b.confiscationReceipt!==null||b.quietUntil!==null)bad();
    if(b.status==='ANNULLED'){var c=st.constitutionalCourt.cases.find(c=>c.id===b.courtId);if(c.status!=='ANNULLED'||!Number.isFinite(b.legalPaidB)||b.legalPaidB<0||!Number.isFinite(b.legalArrearsB)||b.legalArrearsB<0||Math.abs(b.legalPaidB+b.legalArrearsB-.005)>1e-9)bad();if(b.legalPaidB)receipt(b.legalReceipt,'EXPENSE',-b.legalPaidB,'Shpenzime gjyqësore të Byrosë: '+l.id,c.verdictTurn);else if(b.legalReceipt!==null)bad();}else if(b.legalPaidB!==0||b.legalArrearsB!==0||b.legalReceipt!==null)bad();
});if(st.laws.filter(l=>l.bureauBattle).length>1)throw Error('Byroja nuk mund të dyfishohet.');}
var bureauBattleRetry=null;
function renderBureauBattle(){
    var l=bureauLaw(state),b=l?.bureauBattle,host=document.getElementById('bureauBattlePanel'),dialog=document.getElementById('bureauBattleDialog');
    if(host)host.innerHTML='<h3>Byroja · Beteja me Oligarkët</h3><p>'+catalogEscape(l?.title||'Nuk ka ligj të Byrosë në këtë ruajtje.')+'</p>'+(b?'<p>'+catalogEscape(({PENDING:'Kërkohet vendim',FORCE_READY:'Gati për votim të përshpejtuar',VENICE_WAIT:'Në pritje të Venecias',VENICE_READY:'Rekomandimi përfundoi; gati për votim',REVIEW:'Në Kushtetuese për 4 javë',UPHELD:'Goditja e Madhe: €40M u arkëtuan',ANNULLED:'Ligji u rrëzua: €5M shpenzime gjyqësore',AMNESTY:'Ligji u tërhoq pas amnistisë',STANDARD:'Miratuar; vazhdon zbatimi ekzistues',VOTE_FAILED:'Nuk u siguruan 61 vota',EXPIRED:'Nisma u arkivua'})[b.status])+'</p>'+(b.status==='VENICE_WAIT'?'<progress max="12" value="'+Math.min(12,state.turnCount-b.decisionTurn)+'"></progress><p>Edhe '+Math.max(0,b.veniceUntil-state.turnCount)+' javë pritje.</p>':'')+(bureauExpeditedReady(l)?'<button class="action-btn" onclick="beginLawVote(state.laws.find(l=>l.id==='+catalogEscape(JSON.stringify(l.id))+'))">Voto ligjin ekzistues · kërkohen 61 vota</button>':'')+(bureauOppositionQuiet(state)?'<p>Tensioni i opozitës: 0 · edhe '+(b.quietUntil-state.turnCount)+' javë.</p>':''):'<p>Nisma hapet në vitin e dytë, nëse Byroja nuk është miratuar tashmë.</p>');
    if(!dialog||typeof dialog.showModal!=='function')return;if(!bureauBattlePending(state)){if(dialog.open)dialog.close();return;}
    if(state.pendingVote||weeklyProcessing||weeklyVisualBusy||!document.getElementById('startScreen')?.classList.contains('hidden')||document.querySelector('dialog[open]:not(#bureauBattleDialog)')){if(bureauBattleRetry===null)bureauBattleRetry=setTimeout(()=>{bureauBattleRetry=null;renderBureauBattle();},250);return;}
    document.getElementById('bureauBattleContent').innerHTML='<h2 id="bureauBattleTitle">Populli po kërkon drejtësi!</h2><p>Draft-ligji për Konfiskimin është gati. Oligarkët kërcënojnë me bllokim të ekonomisë. Skenar i simuluar.</p><button class="action-btn" onclick="resolveBureauBattle(\'FORCE\')">Kaloje me Forcë · Injoro Komisionin e Venecias</button><p>+30 popullaritet, +25 presion. Votim real me 61 vota; pas miratimit, Kushtetuesja vendos pas 4 javësh sipas Vettingut.</p><button class="action-btn" onclick="resolveBureauBattle(\'VENICE\')">Prit Komisionin e Venecias · Rruga Evropiane</button><p>Pritje 12 javë, −15 presion dhe −15 mbështetje.</p><button class="action-btn" onclick="resolveBureauBattle(\'AMNESTY\')">Bëj Pakt të Fshehtë me Oligarkët · Amnisti</button><p>Tërhiqet ligji, +€15M, −20 popullaritet dhe rreziku i përgjimeve të paktën 60.</p>';if(!dialog.open)if(!governmentCrisisPresentationBlocked('renderBureauBattle'))dialog.showModal();
}
document.addEventListener('DOMContentLoaded',()=>document.getElementById('bureauBattleDialog')?.addEventListener('cancel',e=>{if(bureauBattlePending(state))e.preventDefault();}));

// Scenario parameters, not statutory rates. A re-enacted law replaces the
// previous program. The treasury remains the sole record of cash flows.
const LAW_PROGRAMS={
 cat_health_insurance:'Punëtori dhe punëdhënësi paguajnë nga 1.5% të pagës së simuluar. Klinikat paguhen për trajtimet e kryera. Kërkesa e pambuluar kalon në javën tjetër.',
 cat_health_digital:'Rezervimet elektronike rrisin kapacitetin e trajtimeve me 15% dhe ulin koston administrative të sigurimit nga 5% në 3%.',
 cat_essential_medicines:'Për çdo recetë të mbuluar shteti paguan 8 €. Furnizimi varet nga kujdesi parësor.',
 cat_anti_informality:'Kontrollet sjellin arkëtime shtesë deri në 1% të bazës javore tatimore. Rezultati varet nga kapaciteti policor.',
 cat_investment_law:'Kompanitë mund të dërgojnë propozime çdo 8 javë në vend të 12. Kërkohet partner i lirë dhe qeveri funksionale.',
 cat_higher_education:'Programi universitar mbulon praktika të paguara sipas kapacitetit të arsimit. Përgatitja e punonjësve ndihmon negociatat me investitorët.',
 cat_preuniversity:'Praktikat profesionale të financuara përmirësojnë përgatitjen e fuqisë punëtore për investitorët.',
 cat_police_reform:'Patrullat e financuara rrisin sigurinë për investitorët dhe kapacitetin e kontrollit të informalitetit.'
};
// Each mandate names its existing operating service, work unit, unit cost
// in euros, and weekly demand at the scenario's reference population.
const LAW_MANDATES={
 cat_sme_support:['sec_econ','grants','Garanci për kredi të NVM-ve',2500,60],
 cat_highways:['sec_roads','expropriation','Dosje shpronësimi',500,60],
 cat_railway:['sec_rail','rail','Inspektime të linjave funksionale',4000,10],
 cat_anti_corruption:['sec_justice','courts','Shqyrtime të kontratave',600,35],
 cat_environment:['sec_env','illegal_dumps','Pika të pastruara',1200,45],
 cat_agriculture:['sec_agri','farm_grants','Fermerë të subvencionuar',180,750],
 cat_renewable_energy:['sec_energy','green','Vlerësime të kapaciteteve të gjelbra',800,25],
 cat_energy_strategy:['sec_energy','efficiency','Auditime të kursimit të energjisë',260,120],
 cat_local_gov:['sec_local','e_municipality','Kërkesa komunale të digjitalizuara',4,6000],
 cat_capital_grants:['sec_local','performance_grants','Dosje për grante kapitale',900,38],
 cat_communities:['sec_local','services','Shërbime të përkthyera',18,1200],
 cat_cultural_heritage:['sec_local','planning','Inspektime të trashëgimisë',500,30],
 cat_cyber_security:['sec_tech','incident_team','Kontrolle të sigurisë së operatorëve',950,45],
 cat_sports_law:['sec_local','staff','Seanca sportive të financuara',160,120],
 cat_culture_fund:['sec_local','services','Bursa për artistë',400,65],
 cat_property_tax:['sec_local','urban_permits','Prona të rivlerësuara',30,750],
 cat_corporate_tax:['sec_econ','tax','Deklarata të verifikuara',25,1200]
};
function lawMandateTargets(st,id,weekly){
 if(id==='cat_railway')return Math.min(weekly,railServiceCount(st,'passenger')+railServiceCount(st,'freight'));
 if(id==='cat_highways')return Math.min(weekly,routeRows(st).filter(p=>p.status!=='COMPLETED').length*12);
 if(id==='cat_anti_corruption')return Math.min(weekly,st.publicFinance.ledger.filter(p=>p.type==='CAPITAL_PAYMENT'&&p.turn===st.turnCount-1).length);
 if(id==='cat_capital_grants')return st.municipalities.filter(m=>m.projects?.some(p=>p.status==='ACTIVE')).length;
 return Math.round(weekly*populationFactor(st));
}
function lawMandateText(st,id){
 const [sector,key,label,price]=LAW_MANDATES[id];
 const c=SECTOR_MANAGEMENT_DEFS[sector].find(c=>c.id===key);
 return label+' · '+price+' € për njësi. Kapaciteti varet nga shërbimi “'+c.label+'”.'+
  (id==='cat_corporate_tax'?' Verifikimi rikuperon një pjesë të tatimit sipas normës aktuale.':'')+
  (id==='cat_railway'?' Kërkohet linjë aktive.':'');
}
function operatingLaw(st,id){
 return st.laws?.find(l=>l.catalogId===id&&l.status==='PASSED'&&l.applied&&l.implementation?.status==='COMPLETED'&&l.executiveChain?.status==='COMPLETED'&&!courtLawFrozen(l,st));
}
function lawServiceBonus(st,sector){
 const ids=sector==='sec_police'?['cat_police_reform']:sector==='sec_edu'?['cat_preuniversity','cat_higher_education']:[];
 return ids.reduce((n,id)=>{
  const r=operatingLaw(st,id)?.serviceReport;
  return n+(r?.units>0&&r.turn>=st.turnCount-1 ? .5 : 0);
 },0);
}
function processLawServices(st){
 const turn=st.turnCount, cash=()=>Math.max(0,st.budgetTotalB);
 const level=id=>sectorManagementAverage(st,id);
 const workers=Math.max(0,populationWorkforce(st)-populationUnemployed(st));
 const run=(id,plan)=>{
  const law=operatingLaw(st,'cat_'+id);
  if(!law||law.serviceReport?.turn>=turn)return;
  const old=law.serviceReport, q=plan(old);let income=fiscalRound(q.income||0);
  const source='Zbatimi: '+law.title;
  if(income)fiscalSetBalance(st,'budgetTotalB',fiscalRound(cash()+income),source,'REVENUE');
  const overhead=Math.min(cash(),fiscalRound(q.overhead||0));
  const units=Math.min(q.capacity,q.demand,Math.max(0,Math.floor((cash()-overhead)*1e9/q.price)));
  const cost=fiscalRound(overhead+units*q.price/1e9);
  if(cost)fiscalSetBalance(st,'budgetTotalB',Math.max(0,fiscalRound(cash()-cost)),source,'EXPENSE');
  if(id==='corporate_tax'&&units>0){
   income=fiscalRound(units*500*Math.max(0,st.taxPolicy.corporateTax)/100/1e9);
   if(income)fiscalSetBalance(st,'budgetTotalB',fiscalRound(cash()+income),source,'REVENUE');
  }
  law.serviceReport={turn,income,cost,units,label:q.label,demand:q.demand,capacity:q.capacity,
   waiting:q.demand-units,totalIncome:fiscalRound((old?.totalIncome||0)+income),totalCost:fiscalRound((old?.totalCost||0)+cost)};
  if(!old)st.historyLog.unshift('Filloi shërbimi javor • '+law.title);
 };
 for(const [id,sector,price] of [['police_reform','sec_police',100],['higher_education','sec_edu',60],['preuniversity','sec_edu',40]]){
  run(id,()=>({label:sector==='sec_edu'?'Praktikantë':'Patrulla',price,demand:1000,capacity:Math.floor(level(sector)*100)}));
 }
 run('anti_informality',()=>{const count=Math.floor(Math.min(10,level('sec_police')+lawServiceBonus(st,'sec_police'))*100);
  return {label:'Kontrolle',price:50,demand:count,capacity:count,income:Math.max(0,st.taxRevenueB)/FISCAL_WEEKS*count/100000};});
 for(const [id,[sector,key,label,price,weekly]] of Object.entries(LAW_MANDATES)){
  run(id.slice(4),()=>{
   const demand=lawMandateTargets(st,id,weekly);
   const service=sectorManagementLevel(sectorManagementRow(st,sector),key,true);
   const capacity=Math.floor(weekly*Math.min(1,Math.min(service,level(sector))/5));
   return {label,price,capacity,demand};
  });
 }
 const health=level('sec_health'),row=sectorManagementRow(st,'sec_health');
 const sites=key=>(row?.buildings||[]).filter(p=>p.categoryId===key&&p.status==='COMPLETED'&&commissionOpen(st,'BUILD|'+p.id)).length;
 const base=health?Math.floor(health*1800+sites('insurance')*750+sectorExpansionStrength(st,'sec_health','insurance')*150+sites('primary')*1200+sites('hospitals')*3500):0;
 run('health_digital',()=>({label:'Rezervime elektronike',price:2,demand:Math.floor(base*.15),capacity:Math.floor(base*.15)}));
 const digital=operatingLaw(st,'cat_health_digital')?.serviceReport?.units||0;
 run('health_insurance',old=>{
  const income=workers*600*12/FISCAL_WEEKS*.03/1e9;
  return {label:'Trajtime',income,overhead:income*(digital ? .03 : .05),price:180,
   demand:Math.ceil(workers*.02)+(old?.waiting||0),capacity:base+digital};
 });
 run('essential_medicines',()=>({label:'Receta',price:8,demand:Math.ceil(workers*.03),
  capacity:Math.floor(health*2400+sites('primary')*1800)}));
}
function lawOutcomeMarkup(l){
 const service=proceduralService(state,l);if(service)return proceduralServiceMarkup(service);
 const mandate=LAW_MANDATES[l.catalogId];const text=mandate?lawMandateText(state,l.catalogId):LAW_PROGRAMS[l.catalogId];if(!text)return '';
 const live=operatingLaw(state,l.catalogId)===l,r=l.serviceReport,m=value=>Math.round(value*1e9).toLocaleString('sq-AL')+' €';
 let html='<section class="law-results"><strong>'+(live?'Në fuqi':'Pas financimit dhe zbatimit')+'</strong><p>'+text+'</p>';
 if(l.catalogId==='cat_health_insurance')html+='<small>Modeli i lojës • pagë 600 €/muaj · 180 €/trajtim · administrim 3–5%. Pas hapjes, qendra shëndetësore shton 1 200 vende, spitali 3 500 dhe SISH 750 në javë.</small>';
 if(r)html+='<p><b>Java '+r.turn+' · '+catalogEscape(r.label)+' '+r.units.toLocaleString('sq-AL')+' / '+r.demand.toLocaleString('sq-AL')+'</b> · Kapaciteti '+r.capacity+'</p><p>Arkëtime '+m(r.income)+' · Pagesa '+m(r.cost)+' · Neto '+m(r.income-r.cost)+'</p><p>Që nga fillimi · Të hyra '+m(r.totalIncome)+' · Shpenzime '+m(r.totalCost)+'</p>';
 if(live&&mandate&&r?.waiting&&agendaExecutive()){
  const [sector,key]=mandate;
  html+='<button class="btn-top" onclick="reviewLawService(\''+sector+'\',\''+key+'\')">Shqyrto rritjen e kapacitetit</button>';
 }
 if(live&&r?.waiting&&l.catalogId==='cat_health_insurance'){
  html+='<p>'+r.waiting+' trajtime në pritje. '+(r.units<Math.min(r.demand,r.capacity)?'Mungojnë para në arkë.':'Zgjero kapacitetin e trajtimit.')+'</p>';
  if(agendaExecutive())html+='<button class="btn-top" onclick="reviewHealthCapacity()">Shqyrto spitalin e ri · +3 500 trajtime/javë</button>';
 }
 return html+'</section>';
}
function reviewLawService(id,key){
 toggleModal('interactiveActionModal',false);
 openSectorManagement(id);
 const current=sectorManagementLevel(sectorManagementRow(state,id),key);
 if(current<sectorManagementCap(state,id,key))selectSectorQuality(key,current+1);
 else previewSectorConstruction(key);
}
function reviewHealthCapacity(){
 toggleModal('interactiveActionModal',false);openSectorManagement('sec_health');previewSectorConstruction('hospitals');
}
function validateLawService(l,st){
 const r=l.serviceReport;if(r===undefined)return;
 if(!r||r.turn>st.turnCount||!Number.isInteger(r.turn)||r.turn<0||
  ![r.income,r.cost,r.totalIncome,r.totalCost].every(v=>Number.isFinite(v)&&v>=0)||
  r.totalIncome<r.income||r.totalCost<r.cost||
  ![r.units,r.demand,r.capacity,r.waiting].every(v=>Number.isSafeInteger(v)&&v>=0)||
  r.units>r.capacity||r.waiting!==r.demand-r.units||typeof r.label!=='string')
   throw Error('Raporti i zbatimit nuk përputhet me shërbimet.');
}
function lawWeeklySummary(st){
 const reports=st.laws.map(l=>l.serviceReport).filter(r=>r?.turn===st.turnCount);
 if(!reports.length)return '';
 const sum=k=>reports.reduce((n,r)=>n+r[k],0);
 return '<p><strong>Java '+st.turnCount+' · '+reports.length+' programe</strong></p><p>Të hyra '+enterpriseMoney(sum('income'))+' · Shpenzime '+enterpriseMoney(sum('cost'))+' · Neto '+enterpriseMoney(sum('income')-sum('cost'))+'</p>';
}
// Procedural acts share sector services. Count savings once per funded
// service, even if multiple bills regulate the same work.
const LAW_SERVICE_KEYS={
 vocational:'secondary',inclusive_schooling:'primary',school_governance:'teachers',
 prevention:'prevention',hospital_quality:'hospitals',
 crime_prevention:'patrol',civil_emergency:'training',police_accountability:'investigation',border_services:'border',
 defence_organisation:'readiness',defence_oversight:'logistics',defence_training:'training',defence_procurement:'logistics',
 road_maintenance:'maintenance',road_standards:'safety',road_safety:'safety',road_planning:'planning',
 energy_efficiency:'efficiency',energy_supply:'grid',energy_market:'storage',
 digital_services:'services',personal_data:'cyber',cyber_resilience:'cyber',electronic_identity:'services',digital_administration:'skills',
 food_safety:'food',livestock:'advice',agricultural_land:'irrigation',rural_services:'advice',
 air_quality:'monitoring',nature_protection:'nature',environmental_review:'monitoring',urban_green:'nature',
 employment_services:'employment',pension_reporting:'care',work_safety:'access',family_support:'care',
 administrative_procedure:'courts',civil_service:'aid',
 public_transport:'service',transport_safety:'rail',freight_logistics:'rail',transport_access:'access',
 water_resources:'supply',drinking_water:'supply',sewerage:'sewage',wastewater:'sewage',water_risk:'network'
};
function proceduralService(st,l){
 if(!l.catalogId?.startsWith('cat_sector_'))return;
 const key=LAW_SERVICE_KEYS[l.catalogId.slice(11)],sector=l.sector||l.sectorId;
 const c=SECTOR_MANAGEMENT_DEFS[sector]?.find(c=>c.id===key);if(!c)return;
 const row=sectorManagementRow(st,sector);
 const live=l.applied&&l.status==='PASSED'&&l.executiveChain?.status==='COMPLETED'&&!courtLawFrozen(l,st);
 const funded=row?.status==='FUNDED'&&sectorManagementLevel(row,key,true)>3&&sectorManagementAverage(st,sector)>0;
 const paid=funded?sectorQualityPrice(c,sectorManagementLevel(row,key,true))*(1-(sectorEffectiveGrants(st,row.grantRates)[key]||0)):0;
 return {key,sector,label:c.label,live,funded,savings:live?fiscalRound(paid*.05):0};
}
function lawOperatingSavings(st){
 const services=new Map();
 for(const l of st.laws||[]){
  const p=proceduralService(st,l);
  if(p?.savings)services.set(p.sector+'/'+p.key,p.savings);
 }
 return Array.from(services.values()).reduce((a,b)=>a+b,0);
}
function proceduralServiceMarkup(p){
 const button=p.live&&!p.funded&&agendaExecutive()?'<button class="btn-top" onclick="reviewLawService(\''+p.sector+'\',\''+p.key+'\')">Shqyrto financimin</button>':'';
 return '<section class="law-results"><strong>'+catalogEscape(p.label)+'</strong><p>Pas zbatimit dhe financimit shtesë, procedurat e përbashkëta ulin shpenzimet operative deri në 5% të kostos publike të shërbimit. Zbritja zbatohet një herë për shërbim.</p><p>Kursim i mundshëm këtë javë · '+Math.round(p.savings*1e9).toLocaleString('sq-AL')+' €</p>'+button+'</section>';
}
