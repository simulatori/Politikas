/* The same spoken language boundary applies to the shared scenario meeting UI. */
const broadcastPrepareMeeting=prepareDeepMeeting,broadcastStrategyMeeting=renderStrategyMeeting;
function meetingBroadcastProfile(m){const d=m.deepDialogue?.context,law=d?.lawId&&BROADCAST_LAW_LANGUAGE[d.profile];return law?BROADCAST_ALL_PROFILES[law.profile]:broadcastQuestionData({kind:'BRIEF',title:m.topic,topic:d?.topic});}
prepareDeepMeeting=function(m){
 broadcastPrepareMeeting(m);const d=m.deepDialogue,answers=contextMeetingScene(m)?.contextDialogue?.answers||[];
 if(!d||d.broadcastVersion===1||m.status!=='SCHEDULED'||answers.length>=2)return;
 const p=meetingBroadcastProfile(m);
 if(!answers.length){d.question=d.context.lawId&&BROADCAST_LAW_LANGUAGE[d.context.profile]?.question||p.question;d.opening=[{code:'COORDINATE',label:'Zgjidhje e përbashkët',text:p.answers.DIPLOMATIC},{code:'VERIFY',label:'Kontrollo propozimin',text:p.answers.TECHNOCRATIC},{code:'PRIORITY',label:'Përcakto përparësinë',text:p.answers.POPULIST}];}
 const questions={COORDINATE:'Cilin hap mund ta ndërmarrim të parin?',VERIFY:'Çfarë ju duhet përpara se ta mbështesni propozimin?',PRIORITY:'Çfarë mund të marrim përsipër në këtë fazë?'};
 for(const code of Object.keys(questions))d.paths[code]={question:questions[code],options:[{code:'WORKSPACE',label:'Përcille për shqyrtim',text:'Propozimin do ta përcjellim për shqyrtim te institucioni që mund të vendosë për të.'},{code:'DOCUMENTS',label:'Kërko dokumentet',text:'Kërkoj dokumentet që tregojnë nëse puna mund të nisë dhe kush përgjigjet për të.'},{code:'DECLINE',label:'Mos u angazho',text:'Nuk mund ta mbështes këtë hap tani; kërkesa mund të rishikohet pasi të sqarohen pengesat.'}]};
 d.broadcastVersion=1;
};
renderStrategyMeeting=function(index){const out=broadcastStrategyMeeting(index),m=state.scheduledMeetings[index],host=document.getElementById('meetingSceneModalContent');if(!m?.deepDialogue||!host?.querySelectorAll)return out;
 const p=meetingBroadcastProfile(m),flow=contextMeetingScene(m)?.negotiationFlow,question=host.querySelector?.('.scene-dialogue .conference-question');
 if(question&&flow)question.textContent=flow.phase==='TONE'?p.question:flow.phase==='OFFER'?'Çfarë propozimi dëshironi t’i paraqisni palës?':flow.phase==='LEVERAGE'?'Oferta nuk u pranua; a doni ta ndryshoni apo ta lini për një rast tjetër?':'Si dëshironi ta mbyllni takimin?';
 for(const button of host.querySelectorAll('button')){const action=button.getAttribute('onclick')||'';if(action.includes("'TONE','FRIENDLY'"))button.textContent=p.answers.DIPLOMATIC;if(action.includes("'TONE','BUSINESS'"))button.textContent=p.answers.TECHNOCRATIC;if(action.includes("'TONE','AGGRESSIVE'"))button.textContent=p.answers.AGGRESSIVE;}
 return out;
};
