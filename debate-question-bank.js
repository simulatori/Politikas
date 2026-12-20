/* Context selects the subject, authored dialogue supplies the spoken words. */
const DEBATE_DEFINITION_PACK={
 public_sector_strike:'sociale',national_emergency:'komuniteti',tax_decision:'ekonomia',fiscal_decision:'ekonomia',inflation_pressure:'ekonomia',
 community_decision:'komuniteti',coalition_decision:'politika',party_action:'politika',minister_scandal:'drejtesia',strike_response:'sociale',
 party_specific_volunteers:'komuniteti',party_specific_branch:'politika',party_specific_leaflets:'politika',party_specific_policy:'politika',party_specific_research:'drejtesia',
 party_programme_education:'sociale',party_programme_health:'sociale',party_programme_economy:'ekonomia',party_programme_justice:'drejtesia'
};
function debatePackForPlan(plan){
 if(DEBATE_DEFINITION_PACK[plan?.definitionId])return DEBATE_DEFINITION_PACK[plan.definitionId];
 const sector=plan?.sector||'',topic=plan?.topic||'';
 if(/sec_def|sec_dip|defen|secur|foreign|diplom|dialog|integr|international/i.test(sector+' '+topic))return 'diplomacia';
 if(plan?.definitionId==='active_protest'&&/uj[ëi]|rrug|lagj|banim/i.test((plan.event?.title||'')+' '+(plan.bindings?.facts||'')))return 'komuniteti';
 if(/justice|rule|corrupt/i.test(sector+' '+topic))return 'drejtesia';
 if(/edu|health|social|welfare|pension/i.test(sector+' '+topic))return 'sociale';
 if(/econ|financ|tax|budget|trade|industr|energy|agri/i.test(sector+' '+topic))return 'ekonomia';
 if(/local|transport|infra|water|housing|community/i.test(sector+' '+topic))return 'komuniteti';
 return 'politika';
}
function debateBankText(text,{emri,partia}){return text.replace(/\{(emri|partia)\}/g,(_,key)=>String(key==='emri'?emri:partia));}
function debateNaturalPrompt(plan,step,st){const pack=DEBATE_QUESTION_PACKS[debatePackForPlan(plan)],p=st.parties[st.playerParty];return debateBankText(pack.questions[step%pack.questions.length].question,{emri:p.leader,partia:p.name});}
function debateBankOrder(seed,pack){const result=DEBATE_QUESTION_PACKS[pack].questions.map(q=>q.id),random=electionRandom(electionSeed(seed+'|bank|'+pack));for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
function actionStudioOption(round,styleId,names){
 const style=LIVE_TV_STYLES[styleId],text=round.studio[styleId];
 const reply={shmanges:'Pyetja mbeti pa përgjigje.',autokritik:'E pranuat mangësinë.',sulmues:'Po ju pyes ju, jo kritikët tuaj.',pragmatik:'Do ta ndjekim këtë qëndrim.',sarkastik:'Le t’u kthehemi fakteve.',emocional:'E kuptoj shqetësimin.'};
 return {styleId,label:style.label,text,moderatorReply:reply[styleId],tickerText:names.emri+' · '+text};
}
function buildAuthoredDebateFrames(r,st=state){
 const tv=r.liveTV;if(!tv||!r.contextEvent)return false;
 const packKey=debatePackForPlan(r.contextEvent),pack=DEBATE_QUESTION_PACKS[packKey],step=r.answers.length;
 if(step===5&&!tv.bankVersion)return true;
 if(!tv.bankVersion){tv.bankVersion=1;tv.bankStartStep=step;}
 const previous=tv.bankQuestionIds||[],used=new Set(tv.frames.slice(0,step).map(f=>f?.bankQuestionId).filter(Boolean)),order=debateBankOrder(tv.seed,packKey);
 const ids=Array.from({length:5},(_,i)=>i<step?previous[i]||null:null);
 for(let i=step;i<5;i++){
  const candidate=previous[i],id=pack.questions.some(q=>q.id===candidate)&&!used.has(candidate)?candidate:order.find(id=>!used.has(id));
  if(!id)throw Error('Banka nuk ka pyetje të mjaftueshme pa përsëritje.');used.add(id);ids[i]=id;
  const q=pack.questions.find(q=>q.id===id),names={emri:r.snapshot.leader,partia:r.snapshot.party};
  // All five rounds discuss the selected subject; past frames remain historical.
  if(Array.isArray(r.contextFrames))r.contextFrames[i]=r.contextEvent;
  const round=mediaRound({contextEvent:r.contextEvent},i);
  tv.frames[i]={bankPack:packKey,bankQuestionId:id,...(round?{actionVersion:1}:{}),question:round?.question||debateBankText(q.question,names),options:tv.schedule[i].map(styleId=>{
   const o=round?actionStudioOption(round,styleId,names):q.options.find(o=>o.styleId===styleId);return {...o,code:'TV_'+styleId,text:debateBankText(o.text,names),tickerText:debateBankText(o.tickerText,names),stat_changes:{...LIVE_TV_STYLES[styleId].stat_changes}};
  })};
 }
 tv.bankPack=packKey;tv.bankQuestionIds=ids;return true;
}
function validateAuthoredDebate(r){
 const tv=r.liveTV;if(!tv?.bankVersion)return;
 if(tv.bankVersion!==1||tv.bankPack!==debatePackForPlan(r.contextEvent)||!Number.isInteger(tv.bankStartStep)||tv.bankStartStep<tv.startStep||tv.bankStartStep>r.answers.length||tv.bankStartStep>4||!Array.isArray(tv.bankQuestionIds)||tv.bankQuestionIds.length!==5)throw Error('Banka e debatit është e pavlefshme.');
 const used=new Set(),names={emri:r.snapshot.leader,partia:r.snapshot.party};
 for(let i=tv.bankStartStep;i<5;i++){
  const f=tv.frames[i],q=DEBATE_QUESTION_PACKS[f?.bankPack]?.questions.find(q=>q.id===f.bankQuestionId);
  const round=f?.actionVersion===1&&mediaRound({contextEvent:r.contextFrames?.[i]||r.contextEvent},i);
  if(f?.actionVersion!==undefined&&!round||!q||used.has(q.id)||tv.bankQuestionIds[i]!==q.id||f.question!==(round?.question||debateBankText(q.question,names)))throw Error('Pyetja nuk përputhet me bankën e studios.');used.add(q.id);
  for(const o of f.options){const authored=round?actionStudioOption(round,o.styleId,names):q.options.find(a=>a.styleId===o.styleId);if(!authored||['label','moderatorReply'].some(k=>o[k]!==authored[k])||o.text!==debateBankText(authored.text,names)||o.tickerText!==debateBankText(authored.tickerText,names))throw Error('Përgjigjja nuk i përket pyetjes së studios.');}
 }
 if(tv.feedback&&tv.feedback.step>=tv.bankStartStep){const answer=r.answers[tv.feedback.step],option=tv.frames[tv.feedback.step].options.find(o=>o.code===answer.code);if(option&&(tv.feedback.reply!==option.moderatorReply||tv.ticker!=='LIVE: '+option.tickerText))throw Error('Reagimi LIVE nuk përputhet me përgjigjen.');}
}
const debateBankValidate=validateCareerDebate;
validateCareerDebate=function(r,st){debateBankValidate(r,st);validateAuthoredDebate(r);};
