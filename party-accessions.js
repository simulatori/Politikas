/* Private collaborators are not electoral candidates until their public release. */
const ACCESSION_METHODS=Object.freeze({OFFICIAL:{title:'Konferencë / Prezantim Zyrtar',gain:.4,credibility:.4},SOCIAL:{title:'Përmes Rrjetit Social',gain:.6,credibility:.1}});
function accessionDB(st=state){return st?.partyAccessions;}
function migrateAccessions(st){if(!st.partyAccessions)st.partyAccessions={version:1,owner:st.playerParty,counter:0,lastTurn:st.turnCount,publications:[]};}
function privateAccessions(st=state){return (careerDB(st)?.recruits||[]).filter(r=>r.status==='PRIVATE');}
function accessionOnAccepted(r,visibility){migrateAccessions(state);r.accession={visibility:visibility==='PRIVATE'?'PRIVATE':'PENDING',acceptedTurn:state.turnCount,publishedTurn:null,method:null,publicationId:null,exposedTurn:null,workWeeks:0,lastWorkTurn:state.turnCount};if(visibility==='PUBLIC')accessionPublishRecords([r],'OFFICIAL');}
function accessionCandidate(r){
 const rows=state.candidateRegistry[state.playerParty],existing=rows.find(c=>personIdentity(c.name)===personIdentity(r.name));
 if(existing){r.candidateId=existing.id;return;}
 const id='career-person:'+r.id;r.candidateId=id;rows.push({id,name:r.name,partyId:state.playerParty,listNumber:Math.max(0,...rows.map(c=>c.listNumber||0))+1,source:'CAREER_PUBLIC',publicSource:r.source,originalParty:r.originalParty,gender:null,genderStatus:'UNCONFIRMED'});
 state.parties[state.playerParty].candidates.push({id,name:r.name,gender:null,genderStatus:'UNCONFIRMED',region:'PRISHTINA',pop:30,loyalty:70,role:'Kandidat në skenarin e lojës'});
 const list=getCurrentElectoralList();if(list&&electoralListEditable(state,list)&&!list.candidateIds.includes(id)){list.candidateIds.push(id);list.savedAt=null;}
}
function accessionClearRisk(r){for(const source of leakDB().sources)if(source.id.startsWith('accession:'+r.id+':')&&source.status==='ACTIVE'){source.status='CLEARED';source.remaining=0;}}
function accessionPost(pub,rows){
 const d=citizenSocialDB(),owner=state.playerParty,party=state.parties[owner],names=rows.slice(0,5).map(r=>r.name).join(', ')+(rows.length>5?' dhe '+(rows.length-5)+' figura të tjera':''),isMP=rows.some(r=>r.group==='MP'),text=(pub.method==='SOCIAL'?'Mirë se vini në ekip, ':'Sot prezantuam bashkëpunimin me ')+names+'. '+(isMP?'Bashkëpunimi për kandidimin e ardhshëm nuk ndryshon mandatet aktuale.':'Do të punojmë së bashku për programin dhe organizimin e '+party.short+'.');
 const source={key:pub.id,title:'ekipin e ri të '+party.short,tone:'INFORMUES'};
 const comments=[{id:pub.id+':c0',name:'Arta K.',role:'Qytetare',text:'Emra të rinj në ekip; tani dua të kuptoj çfarë do të ndryshojnë konkretisht.',likes:47,canReply:true,reply:null},{id:pub.id+':c1',name:'Analiza Publike',role:'Analist · profil i simuluar',text:pub.method==='SOCIAL'&&rows.length>1?'Prezantimi në grup po merr vëmendje; testi mbetet si do të punojë ky ekip.':'Prezantim i ri, por qytetarët do të kërkojnë përgjegjësi dhe rezultate.',likes:62,canReply:true,reply:null},{id:pub.id+':c2',name:'Zëri i Bazës',role:'Përkrahës · profil i simuluar',text:'Mirë se vini! Ekipi po rritet. 🔥',likes:pub.method==='SOCIAL'?180:80,canReply:false,reply:null}];
 d.feed.unshift(expandPromotedPost({id:'event:'+pub.id,owner,turn:state.turnCount,kind:'Aderim',replyTopic:'accession',name:pub.method==='SOCIAL'?party.leader:'Qendra e mediave · '+party.short,role:pub.method==='SOCIAL'?'Postim zyrtar i lojtarit':'Prezantim zyrtar',text:text.slice(0,500),tone:'INFORMUES',likes:pub.method==='SOCIAL'?240+rows.length*50:90,actual:pub.actual,comments},pub.promotion));d.feed=d.feed.slice(0,60);
}
function accessionPublishRecords(rows,method,boost='NONE'){
 const def=ACCESSION_METHODS[method],db=accessionDB();if(!def||!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!r.accession||!['PRIVATE','PENDING'].includes(r.accession.visibility)))throw Error('Zgjidh aderimet e papublikuara.');
 if(rows.some(r=>r.group!=='MP'&&careerOfficeOccupied(r.name)))throw Error('Një nga figurat ka marrë post tjetër. Kontrollo disponueshmërinë para prezantimit.');
 migrateCitizenSocial(state);const social=citizenSocialDB();socialReset(social);if(method==='SOCIAL'&&social.posts>=2)throw Error('Dy postimet zyrtare të kësaj jave janë përdorur. Zgjidh prezantim zyrtar ose javën tjetër.');
 const id='accession-publication:'+(++db.counter),promotion=buySocialBoost(boost,id),impacts=rows.map(r=>r.impact||recruitImpact(r)),raw=rows.reduce((sum,r,i)=>sum+impacts[i].support*(r.accession.exposedTurn===null?1:.5),0),wave=rows.length>3?Math.sqrt(3/rows.length):1,requested=(raw*wave*(method==='SOCIAL'?1.15:1)+(method==='SOCIAL'&&rows.length>1?.2:0))*SOCIAL_BOOST_PLANS[boost].effect,beforeCred=state.governance.credibility;
 const actual=accessionSupportApply(requested,boost,id),credibilityGain=impacts.reduce((sum,p)=>sum+p.credibility,0)*(method==='OFFICIAL'?1:.4);state.governance.credibility=clamp(beforeCred+credibilityGain,0,100);
 const pub={id,owner:state.playerParty,turn:state.turnCount,method,rewardVersion:2,promotion,recruitIds:rows.map(r=>r.id),names:rows.map(r=>r.name),actual,credibility:state.governance.credibility-beforeCred};
 for(const r of rows){if((r.impact||recruitImpact(r)).tier===3&&r.originalParty&&r.originalParty!==state.playerParty&&state.parties[r.originalParty]){const origin=state.parties[r.originalParty],owner=state.parties[state.playerParty];origin.relations=origin.relations||{};owner.relations=owner.relations||{};origin.relations[state.playerParty]=clamp((origin.relations[state.playerParty]??50)-4,0,100);owner.relations[r.originalParty]=clamp((owner.relations[r.originalParty]??50)-4,0,100);}accessionCandidate(r);r.status='ACCEPTED';Object.assign(r.accession,{visibility:'PUBLIC',publishedTurn:state.turnCount,method,publicationId:id});accessionClearRisk(r);}
 db.publications.push(pub);if(method==='SOCIAL')social.posts++;accessionPost(pub,rows);careerLog('U prezantuan publikisht: '+pub.names.join(', ')+'. '+def.title+'.');return pub;
}
function publishPartyAccessions(ids,method,boost='NONE'){if(!Array.isArray(ids)||!state||_voteInProgress||hasOpenElectionProcess())return false;const ok=lifeCommit(()=>{const rows=ids.map(id=>careerDB().recruits.find(r=>r.id===id));if(rows.some(r=>!r||r.status!=='PRIVATE'))throw Error('Aderimi është publikuar ose nuk është i disponueshëm.');accessionPublishRecords(rows,method,boost);},false);if(ok){renderPartyAccessions();renderCitizenSocial();updateSocialBadges();}return ok;}
function processAccessionWeek(turn){const db=accessionDB();if(!db||turn!==state.turnCount||turn<=db.lastTurn)return;db.lastTurn=turn;
 let workers=0;for(const r of privateAccessions()){
 const a=r.accession,age=turn-a.acceptedTurn;
 if(workers<3&&a.workWeeks<8&&turn>a.lastWorkTurn){careerDB().members+=(r.impact||recruitImpact(r)).members;state.parties[state.playerParty].internalCohesion=clamp(state.parties[state.playerParty].internalCohesion+.05,0,100);a.workWeeks++;a.lastWorkTurn=turn;workers++;}
 if(a.exposedTurn===null)for(const stage of [4,8,12])if(age>=stage)addLeakRisk({id:'accession:'+r.id+':'+stage,source:'Bashkëpunim i paprezantuar me '+r.name,amount:stage===4?4:2});
 }
 for(const pub of db.publications)if(!pub.scrutinyTurn&&turn>=pub.turn+1){pub.scrutinyTurn=turn;
 const name=pub.names.length>1?'ekipin e prezantuar':pub.names[0],id='accession-scrutiny:'+pub.id,d=citizenSocialDB();if(!d.feed.some(p=>p.id===id)){d.feed.unshift({id,owner:state.playerParty,turn,kind:'Reagim politik',replyTopic:'accession',name:'Analiza Publike',role:'Media · profil i simuluar',text:'Kundërshtarët kërkojnë shpjegime për '+name+': cili do të jetë roli dhe çfarë përgjegjësie do të marrë?',tone:'INFORMUES',likes:65,comments:[{id:id+':c0',name:'Driton M.',role:'Qytetar',text:'Dua të dëgjoj planin e punës, jo vetëm emrat.',likes:31,canReply:true,reply:null}]});d.feed=d.feed.slice(0,60);}}
}
function accessionForLeak(row,st=state){return (careerDB(st)?.recruits||[]).find(r=>row.id.startsWith('accession:'+r.id+':'));}
function leakPenaltyForSource(row){return accessionForLeak(row)?{support:2,credibility:2}:{support:6,credibility:8};}
const accessionLeakPublish=leakPublish;
leakPublish=function(row,loss,st=state){const r=accessionForLeak(row,st);if(!r)return accessionLeakPublish(row,loss,st);r.accession.exposedTurn=st.turnCount;for(const other of leakDB(st).sources)if(other.id!==row.id&&other.id.startsWith('accession:'+r.id+':')&&other.status==='ACTIVE'){other.status='CLEARED';other.remaining=0;}
 const title='Raportohet bashkëpunimi i paprezantuar me '+r.name;addMediaNews('Redaksia Politike · simulim',title,'WARNING','Një bashkëpunim konfidencial doli në media përpara prezantimit zyrtar.');
 const d=citizenSocialDB(st),id='accession-leak:'+r.id;if(!d.feed.some(p=>p.id===id)){d.feed.unshift({id,owner:st.playerParty,turn:st.turnCount,kind:'Aderim i zbuluar',name:'Redaksia Politike',role:'Media · profil i simuluar',text:title,tone:'INFORMUES',likes:100,comments:[{id:id+':c0',name:'Arta K.',role:'Qytetare',text:'Pse nuk e prezantuat vetë bashkëpunimin? Prisnim më shumë transparencë.',likes:74,canReply:true,reply:null}]});d.feed=d.feed.slice(0,60);}showGovernmentNotification({audience:'POLITICAL',title:'Aderimi doli në media',message:r.name+' · Prezantimi e humbi elementin e befasisë.',status:'warning'});
};
const accessionFresh=createFreshState,accessionPrepare=prepareLoadedState,accessionValidate=validateLoadedState,accessionWeek=processPoliticalLifeWeek,accessionPool=careerActorPool;
createFreshState=function(...args){const st=accessionFresh(...args);migrateAccessions(st);return st;};
prepareLoadedState=function(...args){const st=accessionPrepare(...args);migrateAccessions(st);return st;};
processPoliticalLifeWeek=function(turn){const r=accessionWeek(turn);processAccessionWeek(turn);return r;};
careerActorPool=function(st=state){const held=new Set(privateAccessions(st).map(r=>personIdentity(r.name)));return accessionPool(st).filter(p=>!held.has(personIdentity(p.name)));};
const accessionAdviserPeople=adviserPeople,accessionPersonnelAvailable=personnelAvailable;
adviserPeople=function(st=state){const held=new Set(privateAccessions(st).map(r=>personIdentity(r.name)));return accessionAdviserPeople(st).filter(p=>!held.has(personIdentity(p.name)));};
personnelAvailable=function(st,p){return accessionPersonnelAvailable(st,p)&&!privateAccessions(st).some(r=>personIdentity(r.name)===personIdentity(p?.emri));};
validateLoadedState=function(st){accessionValidate(st);const db=accessionDB(st);if(!db)return;const bad=()=>{throw Error('Regjistri i aderimeve është i pavlefshëm.');},turn=t=>Number.isInteger(t)&&t>=0&&t<=st.turnCount;
 if(db.supportTurn!==undefined&&(!turn(db.supportTurn)||!Number.isFinite(db.supportGained)||db.supportGained<0||db.supportGained>12.00001))bad();
 if(db.version!==1||db.owner!==st.playerParty||!Number.isInteger(db.counter)||db.counter<0||!turn(db.lastTurn)||!Array.isArray(db.publications))bad();const pubs=new Set();
 for(const p of db.publications){if(pubs.has(p.id)||p.owner!==st.playerParty||!turn(p.turn)||!ACCESSION_METHODS[p.method]||!Array.isArray(p.recruitIds)||p.recruitIds.length<1||new Set(p.recruitIds).size!==p.recruitIds.length||!Array.isArray(p.names)||p.names.length!==p.recruitIds.length||!Number.isFinite(p.actual)||p.actual<0||p.actual>(p.rewardVersion===2?12.00001:3.00001)||!Number.isFinite(p.credibility)||p.credibility<0||p.credibility>(p.rewardVersion===2?100:1.200001)||p.scrutinyTurn!==undefined&&(!turn(p.scrutinyTurn)||p.scrutinyTurn<=p.turn))bad();pubs.add(p.id);}
 const privateNames=new Set();for(const r of careerDB(st)?.recruits||[]){const a=r.accession;if(r.status==='PRIVATE'&&!a)bad();if(!a)continue;if(!['PRIVATE','PUBLIC'].includes(a.visibility)||!turn(a.acceptedTurn)||a.acceptedTurn!==r.decisionTurn||!turn(a.lastWorkTurn)||!Number.isInteger(a.workWeeks)||a.workWeeks<0||a.workWeeks>8||a.exposedTurn!==null&&(!turn(a.exposedTurn)||a.exposedTurn<a.acceptedTurn))bad();
 if(a.visibility==='PRIVATE'){if(r.status!=='PRIVATE'||r.candidateId!==null||a.publishedTurn!==null||a.publicationId!==null||a.method!==null||privateNames.has(personIdentity(r.name))||(st.candidateRegistry[st.playerParty]||[]).some(c=>personIdentity(c.name)===personIdentity(r.name)))bad();privateNames.add(personIdentity(r.name));}
 else{const p=db.publications.find(p=>p.id===a.publicationId);if(r.status!=='ACCEPTED'||!turn(a.publishedTurn)||a.publishedTurn<a.acceptedTurn||!p||p.turn!==a.publishedTurn||p.method!==a.method||!p.recruitIds.includes(r.id))bad();}
 }
};
