/* A bounded, fictional public feed. Canonical actions remain the source of truth. */
const SOCIAL_TONES={INFORMUES:'Informues',SULMUES:'Sulmues',POPULLIST:'Popullist',FALENDERUES:'Falënderues'};
const SOCIAL_PROFILES=[['Arta K.','Qytetare'],['Driton M.','Qytetar'],['Analiza Publike','Analist · profil i simuluar'],['Zëri i Bazës','Përkrahës partiak · profil i simuluar']];
function citizenSocialDB(st=state){return st.citizenSocial;}
function socialSources(st){
 const rows=recentPlayerActions(st).map(a=>({key:'ACTION:'+a.action_key,title:a.title||a.kind,turn:a.turn,kind:'Vendim',tone:'INFORMUES'}));
 for(const r of (liveSpeechDB(st)?.records||[]).slice(-3))if(r.status==='FINISHED'&&r.owner===st.playerParty)rows.push({key:'SPEECH:'+r.id,title:r.source.title,turn:r.completedTurn,kind:'Fjalim',tone:r.choices.some(c=>['populist','i_ashper'].includes(c.tone))?'POPULLIST':'INFORMUES'});
 for(const r of (careerDB(st)?.debates||[]).slice(-3)){const a=r.answers.at(-1);if(a)rows.push({key:'DEBATE:'+r.id+':'+r.answers.length,title:r.contextEvent?.event?.title||CAREER_DEBATE_TOPICS[r.topic].name,turn:a.turn,kind:'Debat',tone:['sulmues','sarkastik'].includes(a.styleId)?'SULMUES':'INFORMUES'});}
 for(const r of (conferenceDB(st)?.sessions||[]).slice(-3)){const a=r.answers.at(-1);if(a&&r.owner===st.playerParty)rows.push({key:'MEDIA:'+r.id+':'+r.answers.length,title:r.questions?.[r.answers.length-1]?.contextEvent?.event?.title||'pyetja e medias',turn:a.turn??st.turnCount,kind:'Konferencë',tone:'INFORMUES'});}
 if(agendaExecutive(st))for(const r of (st.urgentSituations?.events||[]).slice(-3))if(r.status==='RESOLVED')rows.push({key:'URGENT:'+r.id+':'+r.resolvedTurn,title:r.title||'Vendimi për situatën urgjente',turn:r.resolvedTurn,kind:'Vendim urgjent',tone:'INFORMUES'});
 return rows;
}
function migrateCitizenSocial(st){if(!st.citizenSocial)st.citizenSocial={version:1,owner:st.playerParty,counter:0,turn:st.turnCount,posts:0,replies:0,gained:0,lost:0,seen:socialSources(st).map(s=>s.key),feed:[]};}
function socialReset(d){if(d.turn!==state.turnCount){d.turn=state.turnCount;d.posts=0;d.replies=0;d.gained=0;d.lost=0;}}
function socialSubject(text){const topics=[[/arsim|shkoll|student|diplom/i,'arsimin dhe mundësitë për të rinjtë'],[/shënd|spital|barn|pacient/i,'shërbimet shëndetësore'],[/rrym|energ|elektr/i,'furnizimin me energji'],[/punës|vende.*pune|biznes|ekonom/i,'punësimin dhe ekonominë'],[/korrups|audit|drejtësi/i,'llogaridhënien publike'],[/taks|buxhet|financ/i,'buxhetin dhe barrën financiare']];return topics.find(([pattern])=>pattern.test(text))?.[1]||'angazhimin e prezantuar';}
function socialReactions(source,count=4){
 const topic=source.title.slice(0,160),hostile=source.tone==='SULMUES';
 const texts=[hostile?'Akuzat për '+topic+' nuk mjaftojnë; cili është propozimi juaj?':source.tone==='FALENDERUES'?'Faleminderit edhe juve, por mos i harroni kërkesat që ju dërguam.':'Për '+topic+', dua të shoh rezultat edhe në lagjen tonë.',hostile?'Thumbimet bëjnë zhurmë; problemet tona mbeten.':source.tone==='POPULLIST'?'Na pëlqen që na dëgjoni; tani tregoni si do ta mbani këtë zotim.':'Së paku po diskutohet për '+topic+'; tani presim zbatim.',hostile?'Toni i ashpër sjell vëmendje, por rrezikon ta largojë debatin nga zgjidhja.':source.tone==='FALENDERUES'?'Falënderimi e zbut tonin; besimi afatgjatë varet nga puna.':'Për '+topic+', duhen kosto, përgjegjësi dhe afate të kontrollueshme.','Kështu mbahet qëndrimi! 🔥'];
 return Array.from({length:count},(_,i)=>({id:source.key+':c'+i,name:SOCIAL_PROFILES[i][0],role:SOCIAL_PROFILES[i][1],text:texts[i],likes:3+electionSeed(source.key+':'+i)%187,canReply:i===0||i===2,reply:null}));
}
function socialObserve(st){migrateCitizenSocial(st);const d=citizenSocialDB(st),sources=socialSources(st);for(const source of sources.slice().reverse())if(!d.seen.includes(source.key)){d.feed.unshift({id:'event:'+source.key,owner:st.playerParty,turn:source.turn,kind:source.kind,name:'Pulsi i Qytetarëve',role:'Reagime të simuluara',text:source.title,tone:source.tone,likes:0,comments:socialReactions(source)});}const activeKeys=new Set(sources.map(s=>s.key));d.seen=[...d.seen.filter(key=>!activeKeys.has(key)),...activeKeys].slice(-180);d.feed=d.feed.slice(0,60);}
function socialSupport(){return agendaExecutive()?state.approval:state.parties[state.playerParty].poll;}
function socialApply(delta,key){
 const d=citizenSocialDB(),before=socialSupport();if(delta>0&&typeof adviserBonus==='function')delta*=1+adviserBonus('MEDIA');delta=delta>0?Math.min(delta,3-d.gained):-Math.min(-delta,3-d.lost);
 if(agendaExecutive())adjustPublicSupport(delta,{source:'citizen-social:'+key},state);else careerPollGain(delta);
 const actual=+(socialSupport()-before).toFixed(6);if(actual>0)d.gained+=actual;else d.lost-=actual;return actual;
}
function socialCommit(change){if(!state||_voteInProgress||hasOpenElectionProcess())return false;const ok=lifeCommit(()=>{migrateCitizenSocial(state);const d=citizenSocialDB();if(d.owner!==state.playerParty)throw Error('Feed-i i përket një partie tjetër.');socialReset(d);change(d);},false);if(ok)renderCitizenSocial();return ok;}
function socialOutcome(tone){const crisis=!!contextEventManager.select(state)?.category?.includes('CRISIS');return tone==='SULMUES'?(state.governance.credibility>=65&&!crisis?3:-2):tone==='POPULLIST'?(crisis?-1:2):tone==='FALENDERUES'?1:2;}
function publishCitizenSocial(text,tone,boost='NONE',proposal=null){return socialCommit(d=>{
 if(!Object.hasOwn(SOCIAL_TONES,tone))throw Error('Zgjidh tonin e postimit.');text=String(text||'').trim();if(text.length>280)throw Error('Postimi mund të ketë deri 280 shkronja.');if(d.posts>=2)throw Error('Mund të publikosh dy herë në javë.');
 if(!text){const plan=GenerateDebateQuestion(state),topic=plan?.event?.title||'prioritetet e qytetarëve';text=({INFORMUES:'Do të publikoj hapat e propozuar për '+topic+'.',SULMUES:'Kritikët duhet të japin zgjidhje konkrete për '+topic+'.',POPULLIST:'Zëri i qytetarëve do të jetë në qendër të çdo angazhimi tim.',FALENDERUES:'Faleminderit qytetarëve që na përcjellin shqetësimet dhe propozimet e tyre.'})[tone];}
 const id='social:'+state.playerParty+':'+(++d.counter),source={key:id,title:socialSubject(text),tone};
 const row={id,owner:state.playerParty,turn:state.turnCount,kind:'Status',name:state.parties[state.playerParty].leader,role:politicalPlayerRole().label,text,tone,likes:10+electionSeed(id)%251,comments:socialReactions(source,3)};
 if(proposal){const prepared=prepareSocialComposerPost(proposal,text,tone,id);row.composerSource=prepared.meta;row.replyTopic=prepared.replyTopic;row.comments=prepared.comments;}
 const promotion=buySocialBoost(boost,id);expandPromotedPost(row,promotion);row.actual=socialApply(socialOutcome(tone)*SOCIAL_BOOST_PLANS[boost].effect,id);d.posts++;d.feed.unshift(row);d.feed=d.feed.slice(0,60);
 });}
function replyCitizenSocial(postId,commentId,style){return socialCommit(d=>{
 const post=d.feed.find(p=>p.id===postId),comment=post?.comments.find(c=>c.id===commentId);
 if(!comment?.canReply||comment.reply)throw Error('Ky koment është përgjigjur ose nuk pranon përgjigje.');if(d.replies>=2)throw Error('Mund të përgjigjesh dy herë në javë.');if(!['CALM','EMPATHY','SHARP'].includes(style))throw Error('Përgjigjja nuk njihet.');
 const selected=socialReplyOptions(post,comment).find(o=>o.style===style),text=selected.text;
 const requested=style==='SHARP'?(socialOutcome('SULMUES')>0?3:-3):style==='EMPATHY'?1:.5;
 comment.reply={text,style,topic:selected.topic,dialogueVersion:1,turn:state.turnCount,name:state.parties[state.playerParty].leader,actual:socialApply(requested,comment.id)};d.replies++;
 if(style==='CALM')state.governance.credibility=clamp(state.governance.credibility+.1,0,100);
 });}
const citizenSocialFresh=createFreshState,citizenSocialPrepare=prepareLoadedState,citizenSocialValidate=validateLoadedState,citizenSocialSave=saveGameAuto;
createFreshState=function(...args){const st=citizenSocialFresh(...args);migrateCitizenSocial(st);return st;};
prepareLoadedState=function(raw){const st=citizenSocialPrepare(raw);migrateCitizenSocial(st);return st;};
saveGameAuto=function(...args){if(state)socialObserve(state);return citizenSocialSave(...args);};
validateLoadedState=function(st){citizenSocialValidate(st);const d=citizenSocialDB(st);if(!d)return;if(d.version!==1||d.owner!==st.playerParty||!Number.isInteger(d.counter)||d.counter<0||!Number.isInteger(d.turn)||d.turn>st.turnCount||!Number.isInteger(d.posts)||d.posts<0||d.posts>2||!Number.isInteger(d.replies)||d.replies<0||d.replies>2||!Number.isFinite(d.gained)||d.gained<0||d.gained>3.00001||!Number.isFinite(d.lost)||d.lost<0||d.lost>3.00001||!Array.isArray(d.seen)||d.seen.length>180||!Array.isArray(d.feed)||d.feed.length>60)throw Error('Regjistri i rrjetit social është i pavlefshëm.');if(d.seen.some(k=>typeof k!=="string"||k.length>500))throw Error("Burimi social është i pavlefshëm.");const ids=new Set();for(const p of d.feed){if(!Number.isInteger(p.likes)||p.likes<0||typeof p.name!=="string"||typeof p.role!=="string"||p.actual!==undefined&&(!Number.isFinite(p.actual)||Math.abs(p.actual)>(p.engagementVersion===2?12.00001:3.00001))||ids.has(p.id)||typeof p.id!=='string'||typeof p.text!=='string'||p.text.length>500||p.owner!==st.playerParty||!Number.isInteger(p.turn)||p.turn>st.turnCount||!Array.isArray(p.comments)||p.comments.length>(p.engagementVersion===2?6:4))throw Error('Postimi është i pavlefshëm.');ids.add(p.id);for(const c of p.comments)if(typeof c.text!=='string'||c.text.length>500||c.reply&&(typeof c.reply.text!=='string'||!Number.isFinite(c.reply.actual)||Math.abs(c.reply.actual)>3.00001))throw Error('Komenti është i pavlefshëm.');}};
