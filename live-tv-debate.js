/* One saved studio draft per existing debate; one foreground clock for the visible modal. */
const liveTVNativeStep=careerDebateStep,liveTVNativeRender=renderCareerDebate,liveTVNativeAnswer=answerCareerDebate,
 liveTVNativeValidate=validateCareerDebate,liveTVNativeAttach=attachContextDebate,liveTVNativeOpen=openCareerDebate,
 liveTVNativePrepare=prepareLoadedState,liveTVNativeToggle=toggleModal;
let liveTVClock=null,liveTVOpenId=null,liveTVSaveBlocked=false;
function liveTVInit(r,st=state){
 if(!r||!r.contextEvent||['COMPLETED','CANCELLED'].includes(r.status))return;
 if(r.liveTV){if(!r.liveTV.bankVersion&&typeof buildAuthoredDebateFrames==='function'&&r.answers.length<5)buildAuthoredDebateFrames(r,st);return;}
 const seed=r.id+'|'+r.createdTurn+'|'+r.snapshot.leader,schedule=liveTVSchedule(seed);
 r.liveTV={version:1,startStep:r.answers.length,seed,schedule,frames:[],basePulse:50,pulse:50,remainingMs:20000,feedback:null,ticker:'LIVE: Studioja pret përgjigjen tuaj.'};
 liveTVBuildFrames(r,st);
}
function liveTVBuildFrames(r,st=state){
 if(!r.liveTV)return;
 if(typeof buildAuthoredDebateFrames==='function'&&buildAuthoredDebateFrames(r,st))return;
 for(let step=r.answers.length;step<5;step++){
  const plan=r.contextFrames?.[step]||r.contextEvent;
  r.liveTV.frames[step]={question:plan.question,options:liveTVOptions(plan,r.liveTV.schedule[step])};
 }
}
attachContextDebate=function(r,st=state){const ok=liveTVNativeAttach(r,st);if(ok&&r.liveTV){liveTVBuildFrames(r,st);r.liveTV.remainingMs=20000;}return ok;};
careerDebateStep=function(r){const step=r.answers.length,frame=r.liveTV?.frames[step];return frame&&step>=r.liveTV.startStep?{...frame,contextEvent:r.contextFrames?.[step]||r.contextEvent}:liveTVNativeStep(r);};
openCareerDebate=function(id){const r=careerDebate(id);if(r&&['INVITED','ACTIVE'].includes(r.status)&&(!r.liveTV||!r.liveTV.bankVersion&&r.answers.length<5)){if(!careerCommit(()=>liveTVInit(careerDebate(id))))return false;}liveTVSaveBlocked=false;return liveTVNativeOpen(id);};
function liveTVStop(){if(liveTVClock){liveTVTick();clearInterval(liveTVClock.timer);liveTVClock=null;}}
function liveTVVisible(){return document.visibilityState!=='hidden'&&!!document.getElementById('careerDebateModal')?.classList.contains('show');}
function liveTVNow(){return typeof performance!=='undefined'?performance.now():Date.now();}
function liveTVStart(id){
 liveTVStop();const r=careerDebate(id);
 if(!r?.liveTV||r.status!=='ACTIVE'||r.liveTV.feedback||!liveTVVisible()||liveTVSaveBlocked)return;
 liveTVClock={id,record:r,step:r.answers.length,last:liveTVNow(),timer:null};
 liveTVClock.timer=setInterval(liveTVTick,100);
 liveTVPaintClock(r);
}
function liveTVPaintClock(r){const fill=document.getElementById('liveTVTimeFill'),label=document.getElementById('liveTVSeconds');if(fill)fill.style.width=(r.liveTV.remainingMs/200)+'%';if(label)label.textContent=Math.ceil(r.liveTV.remainingMs/1000)+' s';}
function liveTVTick(){
 const clock=liveTVClock;if(!clock)return;const r=careerDebate(clock.id),now=liveTVNow();
 if(!r?.liveTV||r!==clock.record||r.status!=='ACTIVE'||r.answers.length!==clock.step||r.liveTV.feedback){clearInterval(clock.timer);liveTVClock=null;return;}
 const busy=weeklyProcessing||weeklyVisualBusy||state.pendingVote||_voteInProgress||hasOpenElectionProcess()||!careerEligible();
 if(liveTVVisible()&&!busy)r.liveTV.remainingMs=Math.max(0,r.liveTV.remainingMs-Math.max(0,now-clock.last));
 clock.last=now;liveTVPaintClock(r);
 if(r.liveTV.remainingMs===0&&liveTVVisible()&&!busy){clearInterval(clock.timer);liveTVClock=null;answerCareerDebate(r.id,r.answers.length,'TV_HESITATE');}
}
function liveTVRefreshStale(r){
 const plan=GenerateDebateQuestion(state),asked=careerDebateStep(r)?.contextEvent;
 if(!(asked&&!contextPlanIsCurrent(asked,state)||plan?.category==='CRISIS'&&contextPlanKey(r.contextEvent)!==contextPlanKey(plan)))return false;
 const ok=careerCommit(()=>{const current=careerDebate(r.id);if(plan)attachContextDebate(current);else current.status='CANCELLED';});
 if(ok){renderCareerDebate(r.id);showToast('Aktualiteti ndryshoi. Lexoje pyetjen e re para se të përgjigjesh.');}else liveTVSaveBlocked=true;
 return true;
}
answerCareerDebate=function(id,step,code){
 let r=careerDebate(id);if(!r?.liveTV)return liveTVNativeAnswer(id,step,code);
 if(r.status!=='ACTIVE'||r.answers.length!==step||step>4||r.liveTV.feedback)return false;
 // Capture foreground elapsed time before accepting a click; do not recursively expire here.
 if(liveTVClock?.id===id){const now=liveTVNow();if(liveTVVisible())r.liveTV.remainingMs=Math.max(0,r.liveTV.remainingMs-(now-liveTVClock.last));clearInterval(liveTVClock.timer);liveTVClock=null;}
 if(liveTVRefreshStale(r))return false;
 if(r.liveTV.remainingMs<=0)code='TV_HESITATE';
 const choice=code==='TV_HESITATE'?(r.liveTV.remainingMs<=0?LIVE_TV_HESITATION:null):careerDebateStep(r).options.find(o=>o.code===code);
 if(!choice){liveTVStart(id);return false;}
 const style=choice.styleId==='hezitim'?LIVE_TV_HESITATION:LIVE_TV_STYLES[choice.styleId];
 const ok=careerCommit(()=>{
  const current=careerDebate(id);if(current.status!=='ACTIVE'||current.answers.length!==step||current.liveTV.feedback)throw Error('Përgjigjja është regjistruar.');
  current.answers.push({code:choice.code,text:choice.text,turn:state.turnCount,styleId:choice.styleId});
  applyContextDebateStats(choice.stat_changes);
  const tv=current.liveTV,before=tv.pulse;tv.pulse=Math.max(0,Math.min(100,tv.pulse+style.pulse));
  tv.ticker='LIVE: '+(choice.tickerText||current.snapshot.leader+' '+style.headline+'.');
  tv.feedback={step,styleId:choice.styleId,reply:choice.moderatorReply||style.reply,delta:tv.pulse-before};tv.remainingMs=20000;
 });
 if(!ok)liveTVSaveBlocked=true;renderCareerDebate(id);return ok;
};
function continueLiveTVDebate(id){
 const r=careerDebate(id);if(!r?.liveTV?.feedback||r.status!=='ACTIVE')return false;
 const ok=careerCommit(()=>{const current=careerDebate(id);current.liveTV.feedback=null;if(current.answers.length===5){current.status='COMPLETED';if(typeof captureDebateFollowup==='function')captureDebateFollowup(current);careerLog('Debati për '+CAREER_DEBATE_TOPICS[current.topic].name+' përfundoi; qëndrimet u regjistruan dhe u vlerësuan në sondazh.');}});
 if(ok){liveTVSaveBlocked=false;renderCareerDebate(id);}return ok;
}
function retryLiveTV(id){liveTVSaveBlocked=false;liveTVStart(id);}
renderCareerDebate=function(id){
 liveTVStop();const r=careerDebate(id),h=document.getElementById('careerDebateBody');if(!r?.liveTV||!h)return liveTVNativeRender(id);
 liveTVOpenId=id;const e=catalogEscape,tv=r.liveTV,feedback=tv.feedback,active=r.status==='ACTIVE',finished=['COMPLETED','CANCELLED'].includes(r.status),step=r.answers.length;
 let html='<div class="live-tv-top"><span>'+e(r.mediaOutlet||'Studioja e debatit')+'</span><span class="live-tv-badge '+(active?'is-live':'')+'">'+(active?'● LIVE':finished?'PËRFUNDUAR':'NË PRITJE')+'</span></div>';
 html+='<h2>'+e(r.snapshot.leader)+'</h2><p class="live-tv-format">'+e(r.studioFormat||'Debat politik')+' · '+e(CAREER_DEBATE_TOPICS[r.topic].name)+'</p>';
 const briefing=r.contextFrames?.[Math.min(step,4)]||r.contextEvent;
 html+='<details class="career-debate-facts"><summary>Konteksti i debatit</summary><p>'+e(briefing?.event?.title||'Tema e diskutimit')+'</p><p>'+e(briefing?.bindings?.facts||r.contextEvent?.bindings?.facts||'')+'</p><p>Mjetet e partisë në përgatitjen e debatit: €'+Number(r.snapshot.partyFunds||0).toLocaleString('sq-AL')+'.</p></details>';
 html+='<div class="live-tv-pulse"><span>Pulsi i Studios</span><strong>'+tv.pulse+'%'+(feedback?'<small class="'+(feedback.delta>=0?'positive':'negative')+'"> '+(feedback.delta>=0?'+':'')+feedback.delta+'%</small>':'')+'</strong></div><div class="live-tv-meter" role="progressbar" aria-label="Pulsi i Studios" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+tv.pulse+'"><i class="'+(feedback?.delta<0?'negative':'positive')+'" style="width:'+tv.pulse+'%;--previous-pulse:'+(feedback?tv.pulse-feedback.delta:tv.pulse)+'%"></i></div>';
 if(finished)html+='<h3>'+(r.status==='CANCELLED'?'Aktualiteti ndryshoi':'Debati përfundoi')+'</h3>'+r.answers.map(a=>'<p>'+e(a.text)+'</p>').join('');
 else if(feedback)html+='<div class="live-tv-feedback" role="status"><p>Moderatorja · '+step+'/5</p><h3>'+e(feedback.reply)+'</h3><blockquote>'+e(r.answers[step-1].text)+'</blockquote><button class="action-btn" onclick="continueLiveTVDebate(\''+e(id)+'\')">'+(step===5?'Përfundo debatin':'Vazhdo')+'</button></div>';
 else{const q=careerDebateStep(r);html+='<p>Moderatorja · '+(step+1)+'/5</p><h3 class="live-tv-question">'+e(q.question)+'</h3><div class="live-tv-countdown" aria-hidden="true"><span id="liveTVSeconds">'+Math.ceil(tv.remainingMs/1000)+' s</span><div><i id="liveTVTimeFill" style="width:'+tv.remainingMs/200+'%"></i></div></div><div class="live-tv-options">'+q.options.map(o=>'<button class="conference-option live-tv-option" data-career-answer="'+o.code+'" data-style="'+o.styleId+'" onclick="answerCareerDebate(\''+e(id)+'\','+step+',\''+o.code+'\')"><strong>'+e(o.label)+'</strong><span>'+e(o.text)+'</span></button>').join('')+'</div>';}
 if(liveTVSaveBlocked)html+='<p role="alert">Ruajtja nuk u krye. Përgjigjja nuk u aplikua.</p><button class="btn-top" onclick="retryLiveTV(\''+e(id)+'\')">Provo përsëri</button>';
 html+='<div class="live-tv-ticker" aria-live="polite">'+e(tv.ticker)+'</div>';h.innerHTML=html;h.closest?.('.conference-box')?.scrollTo?.({top:0});liveTVStart(id);
};
toggleModal=function(id,show){if(id==='careerDebateModal'&&!show){liveTVStop();if(liveTVOpenId&&careerDebate(liveTVOpenId)?.liveTV&&saveGameAuto()===false)showToast('Drafti i studios nuk u ruajt. Provo përsëri para se ta mbyllësh lojën.');}const result=liveTVNativeToggle(id,show);if(id==='careerDebateModal'&&show&&liveTVOpenId)liveTVStart(liveTVOpenId);return result;};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){liveTVStop();if(liveTVOpenId&&careerDebate(liveTVOpenId)?.liveTV)saveGameAuto();}else if(liveTVOpenId)liveTVStart(liveTVOpenId);});
window.addEventListener('pagehide',()=>{liveTVStop();if(liveTVOpenId&&careerDebate(liveTVOpenId)?.liveTV)saveGameAuto();});
validateCareerDebate=function(r,st){
 if(!r.liveTV)return liveTVNativeValidate(r,st);
 const tv=r.liveTV;if(tv.version!==1||!Number.isInteger(tv.startStep)||tv.startStep<0||tv.startStep>r.answers.length||tv.startStep>4||!Number.isFinite(tv.remainingMs)||tv.remainingMs<0||tv.remainingMs>20000||JSON.stringify(tv.schedule)!==JSON.stringify(liveTVSchedule(tv.seed)))throw Error('Drafti i studios është i pavlefshëm.');
 // The native validator checks every saved word against the same frozen getter, including legacy prefixes.
 const checked={...r,answers:r.answers.map(a=>a.code==='TV_HESITATE'?{...a,code:'TV_HESITATE'}:a)};
 if(!CAREER_DEBATE_TOPICS[r.topic]||!Number.isInteger(r.createdTurn)||r.createdTurn>st.turnCount||!['INVITED','ACTIVE','COMPLETED','CANCELLED'].includes(r.status)||!r.snapshot||r.answers.length>5||r.status==='COMPLETED'&&r.answers.length!==5)throw Error('Debati është i pavlefshëm.');
 let pulse=tv.basePulse;
 for(let i=0;i<5;i++)if(i>=tv.startStep){const f=tv.frames[i];if(!f||!Array.isArray(f.options)||f.options.length!==3||f.options.some((o,j)=>o.styleId!==tv.schedule[i][j]||o.code!=='TV_'+o.styleId||typeof o.text!=='string'||JSON.stringify(o.stat_changes)!==JSON.stringify(LIVE_TV_STYLES[o.styleId].stat_changes)))throw Error('Opsionet e studios janë të pavlefshme.');}
 for(const [i,a]of checked.answers.entries()){
  const q=careerDebateStep({...r,answers:r.answers.slice(0,i)}),o=a.code==='TV_HESITATE'&&i>=tv.startStep?LIVE_TV_HESITATION:q.options.find(o=>o.code===a.code);
  if(!o||o.text!==a.text||!Number.isInteger(a.turn)||a.turn<r.createdTurn||a.turn>st.turnCount)throw Error('Përgjigjja nuk i përket pyetjes.');
  if(i>=tv.startStep){if(a.styleId!==o.styleId)throw Error('Stili nuk përputhet.');pulse=Math.max(0,Math.min(100,pulse+(o.styleId==='hezitim'?LIVE_TV_HESITATION:LIVE_TV_STYLES[o.styleId]).pulse));}
 }
 if(tv.basePulse!==50||tv.pulse!==pulse||tv.feedback&&(tv.feedback.step!==r.answers.length-1||tv.feedback.styleId!==r.answers.at(-1)?.styleId)||r.status==='COMPLETED'&&tv.feedback||r.status==='ACTIVE'&&r.answers.length===5&&!tv.feedback)throw Error('Pulsi ose faza e studios është e pavlefshme.');
};
prepareLoadedState=function(raw){const st=liveTVNativePrepare(raw);for(const r of careerDB(st)?.debates||[])liveTVInit(r,st);return st;};
