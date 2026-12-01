/* Global projection of existing dossiers and new private deals. Native fiscal,
   parliamentary and scandal records remain authoritative. */
const LEAK_SOURCE_LABELS={TENDER:'Ndërhyrje në tender',POLICE:'Ndërhyrje te policia',FAVOUR:'Favor politik',STRIKE:'Pazar me sindikatën',VETERANS:'Pazar me organizata',BRIBE:'Ryshfet politik',SECTOR:'Ndërhyrje sektoriale'};
const COFFEE_DEALS={
 BUSINESS:{actor:'Biznesmen i fuqishëm',title:'Financim në këmbim të ndikimit',benefit:'€150,000 për partinë',risk:15,condition:'Kërkon premtim të fshehtë për ndikim në tender. Nuk jepet kontratë publike nga ky takim.'},
 MEDIA:{actor:'Pronar medie',title:'Mbulim i favorshëm',benefit:'+6 pikë mbështetje',risk:18,condition:'Kërkon trajtim të privilegjuar në komunikimin politik.'},
 UNION:{actor:'Përfaqësues sindikal',title:'Ndërmjetësim i fshehtë',benefit:'+4 besueshmëri institucionale',risk:12,condition:'Kërkon përparësi në negociata. Greva mbyllet vetëm përmes procedurës zyrtare të sindikatave.'},
 MP:{actor:'Deputet i pakënaqur',title:'Zotim për mocionin',benefit:'+1 votë e zotuar për mocion, 12 javë',risk:20,condition:'Kërkon premtim posti pas ndryshimit të pushtetit. Nuk ndryshon mandati apo partia e deputetit.'},
 AMBASSADOR:{actor:'Përfaqësues diplomatik',title:'Mbështetje në këmbim të lëshimit',benefit:'+4 marrëdhënie me BE-në',risk:14,condition:'Kërkon zotim për konsultim paraprak politik. Traktatet dhe ligjet kërkojnë ende procedurat zyrtare.'}
};
function leakDB(st=state){return st.leakExposure;}
function migrateLeakExposure(st){if(!st.leakExposure)st.leakExposure={version:1,owner:st.playerParty,startTurn:st.turnCount,lastTurn:st.turnCount,seed:electionSeed(st.playerParty+':'+st.year+':'+st.turnCount),sources:[],seen:[],checks:[],nativeCursor:0,portalCursor:0,voteCursor:0,clean:[],offers:[],nextOfferTurn:st.turnCount+1,counter:0};syncLeakSources(st);}
// Call inside the caller's existing transaction; persistence/rollback belongs to that transaction.
function addLeakRisk({id,source,amount,owner=state.playerParty,turn=state.turnCount,native=false},st=state){
 const d=leakDB(st);if(!d)throw Error('Inicializo regjistrin e rrezikut para përdorimit.');
 if(typeof id!=='string'||!id||id.length>200||typeof source!=='string'||!source||source.length>240||!Number.isFinite(amount)||amount<0||amount>100||owner!==st.playerParty||!Number.isInteger(turn)||turn<0||turn>st.turnCount)throw Error('Burimi i rrezikut është i pavlefshëm.');
 if(d.seen.includes(id)||d.sources.some(r=>r.id===id))return false;
 d.seen.push(id);d.sources.push({id,source,amount,remaining:amount,owner,turn,native,status:amount?'ACTIVE':'CLEAN',exposedTurn:null});return true;
}
function clearNativeLeakRows(st,through,status){const d=leakDB(st);for(const r of d.sources)if(r.native&&Number(r.id.slice(7))<through&&r.status==='ACTIVE'){r.remaining=0;r.status=status;r.exposedTurn=status==='PUBLIC'?st.turnCount:null;}}
function leakPenaltyAlreadyApplied(nativeActionId,st=state){const index=(st.mediaDossiers?.actions||[]).findIndex(a=>a.id===nativeActionId);return leakDB(st)?.sources.some(r=>r.id==='native:'+index&&r.status==='PUBLIC')||false;}
function leakManagedTender(row,st=state){if(!row.native)return null;const action=st.mediaDossiers?.actions[Number(row.id.slice(7))];return (st.rogueMinisters?.cases||[]).find(c=>action?.id==='TENDER:'+c.id)||null;}
function syncLeakSources(st=state){
 const d=leakDB(st);if(!d)return;
 const actions=st.mediaDossiers?.actions||[];
 for(let i=d.nativeCursor;i<actions.length;i++){const a=actions[i];if(a.owner!==st.playerParty)continue;const delta=a.riskDelta??15;
  if(delta>0)addLeakRisk({id:'native:'+i,source:LEAK_SOURCE_LABELS[a.kind]||'Veprim me rrezik të regjistruar',amount:delta,turn:a.turn,native:true,owner:a.owner},st);
  else{let reduction=-delta;for(const r of d.sources.filter(r=>r.native&&r.status==='ACTIVE')){const take=Math.min(reduction,r.remaining);r.remaining-=take;reduction-=take;if(!r.remaining)r.status='COOLED';}}
 }d.nativeCursor=actions.length;
 for(const c of st.mediaDossiers?.cases||[]){if(c.choice===null||c.choice==='ATTACK')clearNativeLeakRows(st,c.triggerActions,'PUBLIC');else if(c.closedActions!==null)clearNativeLeakRows(st,c.closedActions,'CLEARED');}
 for(const row of d.sources.filter(r=>r.native&&r.status==='ACTIVE')){const tender=leakManagedTender(row,st);if(tender&&['EXPOSED','CLEARED'].includes(tender.status)){row.status=tender.status==='EXPOSED'?'PUBLIC':'CLEARED';row.remaining=0;row.exposedTurn=tender.exposedTurn;}}
 const portals=st.mediaWarfare?.actions||[];for(let i=d.portalCursor;i<portals.length;i++){const a=portals[i];if(a.owner!==st.playerParty)continue;if(a.exposed){d.clean.push({turn:a.turn,source:'Financimi i portaleve tashmë u zbulua; ndëshkimi ekzistues u aplikua.',kind:'PUBLIC'});}else addLeakRisk({id:'portal:'+i,source:'Financim i fshehtë portalesh',amount:20,turn:a.turn,owner:a.owner},st);}d.portalCursor=portals.length;
 const votes=paidPartyDB(st)?.votePurchases||[];for(let i=d.voteCursor;i<votes.length;i++){const a=votes[i];if(a.owner===st.playerParty)addLeakRisk({id:'vote:'+i,source:'Blerje zotimi nga deputeti, €80,000',amount:10,turn:a.turn,owner:a.owner},st);}d.voteCursor=votes.length;
 for(const op of st.securityOps?.operations||[]){const id='security:'+op.id;if(!d.seen.includes(id))addLeakRisk({id,source:'Operacion i fshehtë: '+(SECURITY_OPERATIONS[op.kind]?.name||op.kind),amount:10,turn:op.startedTurn},st);const row=d.sources.find(r=>r.id===id);if(row?.status==='ACTIVE'&&(op.exposed||st.darkPolitics?.exposedTurn!==null&&st.darkPolitics?.exposedTurn!==undefined)){row.status='PUBLIC';row.remaining=0;row.exposedTurn=op.resolvedTurn??st.darkPolitics.exposedTurn;}}
 if(st.darkPolitics?.exposedTurn!==null&&st.darkPolitics?.exposedTurn!==undefined)for(const row of d.sources.filter(r=>r.native&&r.status==='ACTIVE')){const action=actions[Number(row.id.slice(7))];if(action&&/dark-|diversion/i.test(action.id)){row.status='PUBLIC';row.remaining=0;row.exposedTurn=st.darkPolitics.exposedTurn;}}
 d.clean=d.clean.slice(-20);
 // Retain active obligations; discard only old public/cooled details. Source IDs prevent re-import.
 if(d.sources.length>180)d.sources=d.sources.filter(r=>r.status==='ACTIVE').concat(d.sources.filter(r=>r.status!=='ACTIVE').slice(-80));
}
function globalLeakRisk(st=state){return Math.min(100,+(leakDB(st)?.sources.filter(r=>r.status==='ACTIVE').reduce((sum,r)=>sum+r.remaining,0)||0).toFixed(2));}
const leakNativeTrigger=triggerMediaBomb;
triggerMediaBomb=function(){if(!leakDB())return leakNativeTrigger();syncLeakSources();const active=leakDB().sources.filter(r=>r.native&&r.status==='ACTIVE').reduce((s,r)=>s+r.remaining,0);if(active>=80||pendingMediaDossier(state)?.bomb){leakNativeTrigger();syncLeakSources();}};
function coffeeEligible(kind,st=state){
 if(kind==='UNION')return agendaExecutive(st)&&generalStrikeActive(st);
 if(kind==='AMBASSADOR')return agendaExecutive(st);
 if(kind==='MP')return !agendaExecutive(st)&&!st.coalitionParties.includes(st.playerParty)&&st.mps.some(m=>m.party===st.playerParty)&&st.mps.some(m=>m.party!==st.playerParty&&!specialBlockedSeats(st).has(m.seatNumber));
 return !!st.parties[st.playerParty];
}
function coffeeCreateOffer(st=state){const d=leakDB(st);if(d.offers.some(o=>o.status==='OPEN')||st.turnCount<d.nextOfferTurn)return null;const pool=Object.keys(COFFEE_DEALS).filter(k=>coffeeEligible(k,st));if(!pool.length)return null;
 const kind=pool[d.counter%pool.length],id='coffee:'+(++d.counter);const offer={id,kind,owner:st.playerParty,turn:st.turnCount,dueTurn:st.turnCount+2,status:'OPEN',choice:null,resolvedTurn:null,actual:null,presented:false};d.offers.push(offer);d.nextOfferTurn=st.turnCount+4;d.offers=d.offers.slice(-40);return offer;
}
function coffeeDecide(id,choice){if(!['ACCEPT','CAREFUL','OFFICIAL'].includes(choice)||_voteInProgress||hasOpenElectionProcess()||pendingMediaDossier(state))return false;
 const ok=lifeCommit(()=>{migrateLeakExposure(state);const d=leakDB(),o=d.offers.find(o=>o.id===id);if(!o||o.status!=='OPEN'||o.owner!==state.playerParty||state.turnCount>o.dueTurn||!coffeeEligible(o.kind))throw Error('Ky takim nuk është më i disponueshëm për rolin tënd.');
 const def=COFFEE_DEALS[o.kind],factor=choice==='ACCEPT'?1:choice==='CAREFUL'?.5:0,before=socialSupport();
 if(factor){if(o.kind==='BUSINESS')state.parties[state.playerParty].partyFunds+=150000*factor;
 if(o.kind==='MEDIA')mediaPopularity(6*factor);
 if(o.kind==='UNION')state.governance.credibility=clamp(state.governance.credibility+4*factor,0,100);
 if(o.kind==='AMBASSADOR')executiveRelation('EU',4*factor);
 if(o.kind==='MP'){const m=state.mps.find(m=>m.party!==state.playerParty&&!specialBlockedSeats(state).has(m.seatNumber)&&!oppositionSecureSeats().has(m.seatNumber));if(!m)throw Error('Nuk ka deputet të disponueshëm.');migrateOpposition(state);state.opposition.pledges.push({owner:state.playerParty,seat:m.seatNumber,party:m.party,expiresTurn:state.turnCount+(choice==='CAREFUL'?6:12),coffeeDealId:id});o.seat=m.seatNumber;}
 addLeakRisk({id,source:def.actor+': '+def.title,amount:def.risk*factor});
 }else{d.clean.push({turn:state.turnCount,source:def.actor+': takim i mbajtur zyrtar',kind:'CLEAN'});d.clean=d.clean.slice(-20);}
 o.status='DECIDED';o.choice=choice;o.resolvedTurn=state.turnCount;o.actual={support:+(socialSupport()-before).toFixed(6),risk:def.risk*factor};
 },false);if(ok){renderLeakRiskHUD();renderCoffee();}return ok;
}
function leakPublish(row,loss,st=state){
 const title='Rrjedhje në media: '+row.source;
 addMediaNews('Redaksia Hulumtuese · simulim',title,'CRITICAL','Publikohet pazari i fshehtë. Ky është skenar i lojës, jo pretendim për persona realë.');
 recordCrisisPressEvent('MEDIA','leak:'+row.id,title,'sec_justice');
 const d=citizenSocialDB(st);if(d){const id='leak:'+row.id;if(!d.feed.some(p=>p.id===id)){d.feed.unshift({id,owner:st.playerParty,turn:st.turnCount,kind:'Skandal',name:'Redaksia Hulumtuese',role:'Skenar i simuluar',text:title,tone:'SULMUES',likes:240,comments:[{id:id+':c0',name:'Arta K.',role:'Qytetare',text:'Për pazaret gjendet kohë, ndërsa për problemet tona vetëm premtime!',likes:184,canReply:true,reply:null},{id:id+':c1',name:'Analiza Publike',role:'Analist · profil i simuluar',text:'Duhet shpjeguar marrëveshja dhe kush përfitoi; qytetarët meritojnë llogari.',likes:153,canReply:true,reply:null},{id:id+':c2',name:'Driton M.',role:'Qytetar',text:'Kjo nuk është transparenca që na u premtua.',likes:121,canReply:false,reply:null}]});d.feed=d.feed.slice(0,60);}}
 showGovernmentNotification({audience:'POLITICAL',title:'Pazari doli në publik',message:row.source+' · Mbështetja ndryshoi '+loss.toFixed(1)+' pikë.',status:'failure',critical:true});
}
function processLeakExposureWeek(turn){
 migrateLeakExposure(state);const d=leakDB();if(turn!==state.turnCount||turn<=d.lastTurn)return false;
 d.lastTurn=turn;syncLeakSources();for(const o of d.offers)if(o.status==='OPEN'&&(turn>o.dueTurn||!coffeeEligible(o.kind))){o.status='EXPIRED';o.resolvedTurn=turn;}
 const total=globalLeakRisk(),active=d.sources.filter(r=>r.status==='ACTIVE'),random=electionRandom(electionSeed(d.seed+':'+turn)),roll=random();
 // The random draw is derived from the saved game seed/turn: reload never rerolls it.
 const candidates=active.filter(r=>leakManagedTender(r)?.status!=='COVERED'&&(!r.id.startsWith('security:')||(state.securityOps?.operations||[]).find(o=>'security:'+o.id===r.id)?.status!=='PENDING'));
 let exposed=null;if(total>25&&candidates.length&&roll<total/100&&!pendingMediaDossier(state)){
  let ticket=random()*candidates.reduce((s,r)=>s+r.remaining,0);exposed=candidates.find(r=>(ticket-=r.remaining)<0)||candidates.at(-1);
  exposed.status='PUBLIC';exposed.remaining=0;exposed.exposedTurn=turn;const before=socialSupport();const penalty=typeof leakPenaltyForSource==='function'?leakPenaltyForSource(exposed):{support:6,credibility:8};mediaPopularity(-penalty.support);state.governance.credibility=clamp(state.governance.credibility-penalty.credibility,0,100);exposed.actualLoss=+(socialSupport()-before).toFixed(6);leakPublish(exposed,exposed.actualLoss);
  if(state.opposition?.pledges)state.opposition.pledges=state.opposition.pledges.filter(p=>p.coffeeDealId!==exposed.id);
 }
 // Quiet weeks reduce the *total* risk by two points, not each source by two.
 if(!active.some(r=>r.turn>=turn-1)){let cooling=2;for(const r of d.sources.filter(r=>r.status==='ACTIVE')){const n=Math.min(cooling,r.remaining);r.remaining=+(r.remaining-n).toFixed(4);cooling-=n;if(!r.remaining)r.status='COOLED';}}
 d.checks.push({turn,risk:total,roll,exposed:exposed?.id||null});d.checks=d.checks.slice(-60);coffeeCreateOffer();return true;
}
const leakFresh=createFreshState,leakPrepare=prepareLoadedState,leakValidate=validateLoadedState,leakSave=saveGameAuto,leakWeek=processPoliticalLifeWeek,leakRefresh=refreshAllUI;
createFreshState=function(...args){const st=leakFresh(...args);migrateLeakExposure(st);return st;};
prepareLoadedState=function(raw){const st=leakPrepare(raw);migrateLeakExposure(st);return st;};
saveGameAuto=function(...args){if(state)migrateLeakExposure(state);return leakSave(...args);};
processPoliticalLifeWeek=function(turn){const result=leakWeek(turn);processLeakExposureWeek(turn);return result;};
refreshAllUI=function(...args){const result=leakRefresh(...args);renderLeakRiskHUD();scheduleMorningCoffee();return result;};
const leakSocialSources=socialSources;
socialSources=function(st){return leakSocialSources(st).concat((st.mediaDossiers?.cases||[]).filter(c=>c.owner===st.playerParty&&c.choice!=='ARCHIVED').slice(-3).map(c=>({key:'PUBLIC-DOSSIER:'+c.id,title:'Publikohen pazaret e fshehta të qeverisë',turn:c.turn,kind:'Skandal',tone:'SULMUES'})),(st.mediaWarfare?.actions||[]).filter(a=>a.owner===st.playerParty&&a.exposed).slice(-2).map(a=>({key:'PUBLIC-PORTAL:'+a.turn,title:'Zbulohet financimi i fshehtë i portaleve',turn:a.turn,kind:'Skandal',tone:'SULMUES'})));};
validateLoadedState=function(st){leakValidate(st);const d=leakDB(st);if(!d)return;const turn=n=>Number.isInteger(n)&&n>=0&&n<=st.turnCount;if(d.version!==1||d.owner!==st.playerParty||!turn(d.startTurn)||!turn(d.lastTurn)||!Number.isInteger(d.seed)||!Array.isArray(d.sources)||!Array.isArray(d.seen)||!Array.isArray(d.offers)||d.offers.length>40||!Array.isArray(d.checks)||d.checks.length>60||!Array.isArray(d.clean)||d.clean.length>20)throw Error('Regjistri i rrjedhjeve është i pavlefshëm.');if(!Number.isInteger(d.counter)||d.counter<0||!Number.isInteger(d.nextOfferTurn)||d.nextOfferTurn<0||new Set(d.seen).size!==d.seen.length||d.seen.some(k=>typeof k!=="string")||[[d.nativeCursor,st.mediaDossiers?.actions.length||0],[d.portalCursor,st.mediaWarfare?.actions.length||0],[d.voteCursor,paidPartyDB(st)?.votePurchases.length||0]].some(([cursor,length])=>!Number.isInteger(cursor)||cursor<0||cursor>length))throw Error("Numëruesi i rrjedhjeve është i pavlefshëm.");const ids=new Set();for(const r of d.sources){if(ids.has(r.id)||typeof r.id!=='string'||typeof r.source!=='string'||r.owner!==st.playerParty||!turn(r.turn)||!Number.isFinite(r.amount)||r.amount<0||r.amount>100||!Number.isFinite(r.remaining)||r.remaining<0||r.remaining>r.amount||!['ACTIVE','CLEAN','COOLED','PUBLIC','CLEARED'].includes(r.status)||r.status!=='ACTIVE'&&r.remaining!==0||r.exposedTurn!==null&&!turn(r.exposedTurn))throw Error('Burimi i rrjedhjes është i pavlefshëm.');ids.add(r.id);}for(const o of d.offers)if(!COFFEE_DEALS[o.kind]||o.owner!==st.playerParty||!turn(o.turn)||o.dueTurn!==o.turn+2||!['OPEN','DECIDED','EXPIRED'].includes(o.status)||o.status==='DECIDED'&&!['ACCEPT','CAREFUL','OFFICIAL'].includes(o.choice)||o.resolvedTurn!==null&&!turn(o.resolvedTurn))throw Error('Takimi joformal është i pavlefshëm.');for(const c of d.checks)if(!turn(c.turn)||!Number.isFinite(c.roll)||c.roll<0||c.roll>=1||c.risk<0||c.risk>100)throw Error('Kontrolli i rrjedhjes është i pavlefshëm.');};
