/* Party appointments, not public offices. Stored in the existing save/transaction. */
const ADVISER_ROLES=Object.freeze({
 CHIEF:{title:'Shefi i Shtabit',specialties:['Mobilizim'],benefit:'Deri +12% anëtarë nga aksionet; +0.2 unitet në javë.'},
 MEDIA:{title:'Media & Komunikim',specialties:['Media'],benefit:'Deri +12% efekt pozitiv në fjalime, debate dhe postime, brenda kufijve ekzistues.'},
 LEGAL:{title:'Politik / Juridik',specialties:['Drejtësi','Diplomaci'],benefit:'Deri −15% rrezik global rrjedhjeje; +0.1 unitet në javë.'},
 ECONOMY:{title:'Ekonomi / Strategji',specialties:['Ekonomi'],benefit:'Deri +12% efekt i programit ekonomik dhe takimeve me biznese; analizë buxheti dhe projektesh.'}
});
function adviserDB(st=state){return st?.partyAdvisers;}
function migrateAdvisers(st){if(!st.partyAdvisers)st.partyAdvisers={version:1,owner:st.playerParty,setupComplete:false,onboarding:false,lastTurn:st.turnCount,slots:{},invitations:[],welcomed:[],counter:0};}
function adviserPeople(st=state){
 const p=st.parties[st.playerParty],inside=(p.candidates||[]).concat((p.reserves||[]), (careerDB(st)?.recruits||[]).filter(r=>r.status==='ACCEPTED').map(r=>({id:r.actorId,name:r.name,role:'Bashkëpunëtor i subjektit'})),(st.mps||[]).filter(m=>m.party===st.playerParty).map(m=>({id:'adviser-mp:'+m.seatNumber,name:m.name,role:'Deputet i subjektit'})));
 const rows=inside.map(r=>({id:r.id||'party:'+personIdentity(r.name),name:canonicalPersonName(r.name),role:r.role||'Anëtar i subjektit',group:'PARTY',specializimi:/jur|ligj|drejt/i.test(r.role||'')?'Drejtësi':/ekon|financ/i.test(r.role||'')?'Ekonomi':/media|komun/i.test(r.role||'')?'Media':'Mobilizim',besueshmeria:70,description:'Këshillim nga brenda subjektit.'}));
 const outsiders=PERSONNEL_PROFILES.concat(CAREER_STUDENTS).map(r=>({id:r.id,name:canonicalPersonName(r.emri||r.name),role:r.roli||r.profesioni||r.role,group:r.group==='STUDENT'||r.id.startsWith('student-')?'STUDENT':'CIVIC',specializimi:r.specializimi||({ECONOMY:'Ekonomi',LAW:'Drejtësi',MEDIA:'Media',INTERNATIONAL:'Diplomaci'}[r.filter]||'Mobilizim'),besueshmeria:r.besueshmeria||80,description:r.description||r.pershkrimi||'Përvojë profesionale e dokumentuar publikisht.',source:r.source}));
 const leader=personIdentity(p.leader),occupied=new Set((st.ministries||[]).map(m=>personIdentity(m.minister)).concat((st.municipalities||[]).map(m=>personIdentity(m.mayorName)),(st.personnelRegistry?.appointments||[]).filter(a=>personnelAppointmentActive(st,a)).map(a=>personIdentity(personnelProfile(a.profileId)?.emri))));
 return uniquePeople(rows.concat(outsiders)).filter(r=>personIdentity(r.name)!==leader&&!occupied.has(personIdentity(r.name))&&(r.group==='PARTY'||!careerOfficeOccupied(r.name,st)));
}
function adviserBonus(role,st=state){const d=adviserDB(st),r=d?.slots[role];if(!d?.setupComplete||!r)return 0;return (r.group==='PARTY'?.06:.1)*(ADVISER_ROLES[role].specialties.includes(r.specializimi)?1.2:1);}
function adviserSlotBonus(role,st=state){return role==='LEGAL'?Math.min(.15,adviserBonus(role,st)*1.25):adviserBonus(role,st);}
function adviserCommit(change){if(!state||_voteInProgress||hasOpenElectionProcess())return false;return lifeCommit(()=>{migrateAdvisers(state);change(adviserDB());},false);}
function choosePartyAdviser(role,id){if(!ADVISER_ROLES[role])return false;const ok=adviserCommit(d=>{
 const p=adviserPeople().find(r=>r.id===id);if(!p)throw Error('Personi nuk është më i disponueshëm.');const key=personIdentity(p.name);
 if(Object.values(d.slots).some(r=>personIdentity(r.name)===key))throw Error('Një person mund të mbajë vetëm një pozitë këshilltari.');
 const previous=d.invitations.filter(r=>r.personKey===key).at(-1);if(previous&&state.turnCount-previous.turn<8)throw Error('Prit tetë javë para një ftese të re për këtë person.');
 if(!d.onboarding&&d.invitations.filter(r=>r.turn===state.turnCount).length>=12)throw Error('Ke dërguar mjaft ftesa këtë javë. Zgjidh nga partia ose vazhdo javën.');
 const risk=globalLeakRisk(),fit=ADVISER_ROLES[role].specialties.includes(p.specializimi),chance=p.group==='PARTY'?1:Math.min(.95,.62+(state.governance.credibility>=60?.12:0)+(fit?.12:0));
 const condition=p.group==='PARTY'||risk<=25,roll=electionRandom(electionSeed(d.owner+':'+key+':'+role+':'+d.counter))(),accepted=condition&&roll<chance;
 d.invitations.push({id:'adviser-invite:'+(++d.counter),actorId:p.id,group:p.group,specializimi:p.specializimi,personKey:key,name:p.name,role,turn:state.turnCount,accepted,reason:!condition?'Kërkon rrezik rrjedhjeje jo mbi 25%.':accepted?'E pranoi ftesën.':'Nuk dëshiron angazhim partiak në këtë moment.'});d.invitations=d.invitations.slice(-80);
 if(!accepted)return;
 d.slots[role]={id:p.id,name:p.name,group:p.group,specializimi:p.specializimi,appointedTurn:state.turnCount,invitationId:d.invitations.at(-1).id};
 if(!d.welcomed.includes(key)){const initialWelcome=d.welcomed.length<4;d.welcomed.push(key);if(initialWelcome){const party=state.parties[state.playerParty];party.internalCohesion=clamp(party.internalCohesion+(p.group==='PARTY'?1:-1),0,100);state.governance.credibility=clamp(state.governance.credibility+(p.group==='PARTY'?.1:.5),0,100);}}
 });if(ok){renderAdvisers();renderAdviserCard();}return ok;}
function dismissPartyAdviser(role){if(!ADVISER_ROLES[role])return false;const ok=adviserCommit(d=>{if(!d.slots[role])throw Error('Pozita është e lirë.');delete d.slots[role];});if(ok)renderAdvisers();return ok;}
function finishAdviserSetup(){const ok=adviserCommit(d=>{if(Object.keys(d.slots).length<3)throw Error('Zgjidh së paku tre këshilltarë.');d.setupComplete=true;d.onboarding=false;});if(ok){toggleModal('partyAdviserModal',false);if(personalDB()?.onboarding&&!personalDB()?.profile)openPersonalSetup();}return ok;}
function processAdviserWeek(turn){const d=adviserDB();if(!d||turn!==state.turnCount||turn<=d.lastTurn)return;d.lastTurn=turn;if(!d.setupComplete)return;
 const available=adviserPeople();for(const role of Object.keys(d.slots))if(!available.some(p=>p.id===d.slots[role].id&&personIdentity(p.name)===personIdentity(d.slots[role].name)))delete d.slots[role];
 const p=state.parties[state.playerParty];p.internalCohesion=clamp(p.internalCohesion+(d.slots.CHIEF ? 0.2 : 0)+(d.slots.LEGAL ? 0.1 : 0),0,100);
}
const advisersFresh=createFreshState,advisersPrepare=prepareLoadedState,advisersValidate=validateLoadedState,advisersWeek=processPoliticalLifeWeek;
createFreshState=function(...args){const st=advisersFresh(...args);migrateAdvisers(st);return st;};
prepareLoadedState=function(...args){const st=advisersPrepare(...args);migrateAdvisers(st);return st;};
processPoliticalLifeWeek=function(turn){const r=advisersWeek(turn);processAdviserWeek(turn);return r;};
validateLoadedState=function(st){advisersValidate(st);const d=adviserDB(st);if(!d)return;const bad=()=>{throw Error('Rrethi i këshilltarëve është i pavlefshëm.');};
 if(d.version!==1||d.owner!==st.playerParty||typeof d.setupComplete!=='boolean'||typeof d.onboarding!=='boolean'||!Number.isInteger(d.lastTurn)||d.lastTurn>st.turnCount||!Number.isInteger(d.counter)||d.counter<0||!d.slots||Array.isArray(d.slots)||!Array.isArray(d.invitations)||d.invitations.length>80||!Array.isArray(d.welcomed)||new Set(d.welcomed).size!==d.welcomed.length)bad();
 const seen=new Set();for(const [role,r] of Object.entries(d.slots)){if(!ADVISER_ROLES[role]||typeof r.name!=='string'||typeof r.id!=='string'||!['PARTY','CIVIC','STUDENT'].includes(r.group)||!Number.isInteger(r.appointedTurn)||r.appointedTurn>st.turnCount||seen.has(personIdentity(r.name)))bad();seen.add(personIdentity(r.name));const invite=d.invitations.find(i=>i.id===r.invitationId);if(invite&&(!invite.accepted||invite.role!==role||invite.actorId!==r.id||invite.group!==r.group||invite.specializimi!==r.specializimi||invite.personKey!==personIdentity(r.name)||invite.turn!==r.appointedTurn))bad();if(!d.welcomed.includes(personIdentity(r.name)))bad();}
 const ids=new Set();for(const r of d.invitations){if(ids.has(r.id)||!ADVISER_ROLES[r.role]||!Number.isInteger(r.turn)||r.turn>st.turnCount||typeof r.accepted!=='boolean'||typeof r.personKey!=='string'||typeof r.reason!=='string')bad();ids.add(r.id);}
};
// Bonuses alter only current effects, never the frozen dialogue/answer palette.
const adviserDebateStats=applyContextDebateStats;
applyContextDebateStats=function(changes){return adviserDebateStats({...changes,popularity:changes.popularity>0?changes.popularity*(1+adviserBonus('MEDIA')):changes.popularity});};
const adviserGlobalRisk=globalLeakRisk;
globalLeakRisk=function(st=state){const raw=leakDB(st)?.sources.filter(r=>r.status==='ACTIVE').reduce((sum,r)=>sum+r.remaining,0)||0;return +Math.min(100,raw*(1-adviserSlotBonus('LEGAL',st))).toFixed(2);};

const adviserPersonnelAvailable=personnelAvailable,adviserCareerPool=careerActorPool;
personnelAvailable=function(st,p){return adviserPersonnelAvailable(st,p)&&!Object.values(adviserDB(st)?.slots||{}).some(r=>personIdentity(r.name)===personIdentity(p?.emri));};
careerActorPool=function(st=state){const assigned=new Set(Object.values(adviserDB(st)?.slots||{}).map(r=>personIdentity(r.name)));return adviserCareerPool(st).filter(r=>!assigned.has(personIdentity(r.name)));};
