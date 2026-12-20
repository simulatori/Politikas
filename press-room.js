// Fictional correspondents. The outlets and all topics come from the existing simulation.
const PRESS_DESK=[
 ['Era Kodra','ECONOMY INVESTMENT','Ekonomi dhe punësim','Analitike','Skeptike','Cila shifër e mbështet përgjigjen tuaj?',0],
 ['Arben Drita','LAW ACCOUNTABILITY','Kuvend dhe drejtësi','Këmbëngulës','Kritik','Kush mban përgjegjësi konkretisht?',1],
 ['Lira Gashi','PROJECT SERVICE','Infrastrukturë dhe shërbime','Gazetare terreni','E pavarur','Çfarë afati mund t’u jepni banorëve?',2],
 ['Dion Krasniqi','DIALOGUE HOSTING','Diplomaci','I matur','I hapur ndaj dialogut','Për cilin hap keni marrë konfirmim?',3],
 ['Mira Berisha','SCANDAL CRISIS','Hulumtime dhe kriza','Hulumtuese','Kritike','Cilin dokument mund ta bëni publik sot?',4],
 ['Ilir Leka','ENERGY PROTEST CIVIL','Energji dhe çështje sociale','I drejtpërdrejtë','I rezervuar','Si do ta ndiejnë qytetarët këtë ndryshim?',5]
].map(([name,topics,beat,style,stance,probe,seat])=>({name,topics:topics.split(' '),beat,style,stance,probe,seat}));
function pressReporter(q){return PRESS_DESK[q.pressSeat]||PRESS_DESK.find(p=>p.topics.includes(q.template))||PRESS_DESK[0];}
function assignPressDesk(q,st){
 const legacy=q.source.kind==='LEGACY_PROMISE';
 const promise=legacy?st.governance.promises.find(p=>p.eventId===q.source.ref):q.source.kind==='FOLLOWUP'&&conferenceDB(st)?.promises.find(p=>p.id===q.source.ref);
 const old=legacy?conferenceDB(st)?.sessions.flatMap(s=>s.questions).find(item=>item.source.kind==='LEGACY'&&item.source.ref===q.source.ref):promise&&conferenceSession(promise.sessionId,st)?.questions[promise.index];
 const event=q.source.contextEvent?.event;
 const beats={TAX:0,FISCAL:0,INFLATION:0,LAW:1,COALITION:1,PARTY:1,COMMUNITY:2,SCANDAL:4,EMERGENCY:4,STRIKE:5,STRIKE_DECISION:5,PROTEST:5};
 const p=old?pressReporter(old):PRESS_DESK[beats[event?.kind]]||pressReporter(q);
 q.pressSeat=p.seat;q.reporter=p.name;
 if(old&&promise){
  const result=promise.status==='FULFILLED'?'Treguesi u përmirësua. Çfarë mund të verifikojnë qytetarët sot?':'Afati kaloi pa përmirësimin e kërkuar. Ku ngeci puna?';
  q.returnQuestion='Në javën '+promise.createdTurn+' morët përsipër një zotim për këtë çështje. '+result;
  q.returnTopic=old.source.title;
 }
 q.outlet=old?.outlet||RESPONSIBILITY_MEDIA[p.seat]+' · simulim';
 return q;
}
function pressDirect(q){
 if(q.source.kind==='PROJECT'&&q.source.phase==='BUILDING'){
  if(/Financimi operativ[^;]*: mungon/.test(q.deepContext?.proof))return 'Ende nuk kemi financim të mjaftueshëm për hapjen.';
  return 'Punimet vazhdojnë. Sot nuk mund të konfirmoj datën e hapjes.';
 }
 const vat=q.source.contextEvent?.event?.facts?.match(/TVSH ([\d.]+)% → ([\d.]+)%/);
 if(vat)return 'Po, vendosëm ta '+(+vat[2]>+vat[1]?'rritim':'ulim')+' TVSH-në nga '+vat[1]+'% në '+vat[2]+'%. Marr përgjegjësi për këtë vendim.';
 const answer=q.options.find(o=>o.tone==='TECHNOCRATIC').text;
 const clauses=answer.split(/(?<=[.!?])\s+/);
 return clauses.length>1?clauses.at(-1):answer;
}
function pressProbe(q){
 if(q.source.kind==='PROJECT')return 'Cilin kusht duhet ta plotësoni të parin për këtë projekt?';
 if(q.source.contextEvent?.event?.kind==='TAX')return 'Kush do ta përballojë ndryshimin e tatimit?';
 if(q.source.kind==='COMMUNICATION')return 'A pati ndonjë zotim të konfirmuar nga pala tjetër?';
 return pressReporter(q).probe;
}
function pressFloor(r,q){return r.floor?.key===q.source.key&&r.floor.index===r.answers.length?r.floor:null;}
function pressChallenge(q,text){
 const fact=q.source.contextEvent?.event?.facts||q.source.facts||'';
 const rate=fact.match(/TVSH ([\d.]+)% → ([\d.]+)%/);
 if(rate&&/TVSH/i.test(text)){
  const claimed=text.match(/TVSH[^%\d]{0,28}([\d.,]+)\s*%/i);
  if(claimed&&!/nga\b/i.test(text)&&Number(claimed[1].replace(',','.'))!==+rate[2]||(+rate[2]>+rate[1]?/e ulëm|nuk e rritëm/i:/e rritëm|nuk e ulëm/i).test(text))
   return 'Vendimi për TVSH-në tregon ndryshim nga '+rate[1]+'% në '+rate[2]+'%. Si e shpjegoni dallimin me atë që sapo thatë?';
 }
 if(q.source.kind==='PROJECT'&&q.source.phase==='BUILDING'&&/e kemi përfunduar|ka përfunduar|është hapur/i.test(text)&&!/nuk|ende jo/i.test(text))
  return 'Në raport projekti figuron ende në ndërtim. Çfarë ka përfunduar saktësisht?';
 return null;
}
function pressDelivery(r,q,tone,choice){
 const floor=pressFloor(r,q),mode=choice?.mode||'OPTION';
 const original=q.options.find(o=>o.tone===tone).text;
 if(!['OPTION','CUSTOM','AVOID','DECLINE','DIRECT'].includes(mode)||!['OPTION','CUSTOM'].includes(mode)&&tone!=='TECHNOCRATIC')throw Error('Zgjedhje e pavlefshme.');
 let text=original;
 if(mode==='CUSTOM'){
  if(tone==='POPULIST')throw Error('Për zotim me afat zgjidh propozimin e regjistruar.');
  text=String(choice.text||'').trim().replace(/\s+/g,' ');
  if(text.length<12||text.length>320||/[<>]/.test(text))throw Error('Shkruaj 12–320 karaktere pa shenja HTML.');
 }
 if(mode==='DIRECT')text=pressDirect(q);
 if(mode==='AVOID')text='Sot dua të ndalem te prioritetet e tjera.';
 if(mode==='DECLINE'){
  if(!floor)throw Error('Nuk ka pyetje pasuese.');
  text='Nuk kam sqarim tjetër për këtë çështje.';
 }
 const conflict=mode==='CUSTOM'&&pressChallenge(q,text);
 const avoid=mode==='AVOID'||mode==='CUSTOM'&&/pa koment|nuk (do të |dua të )?përgjigjem|s.ka koment|nuk kam koment/i.test(text);
 if(!floor&&(conflict||avoid)){
  r.floor={index:r.answers.length,key:q.source.key,statement:text,question:conflict||pressProbe(q),reason:conflict?'CONFLICT':'AVOID'};
  conferenceSeal(r);return null;
 }
 if(conflict||avoid)throw Error('Sqaroje përgjigjen ose lëre hapur pyetjen.');
 return {mode,text,floor,unanswered:mode==='DECLINE',coalition:r.mode==='GOVERNMENT'&&state.governance.coalitionTrust.records.some(p=>p.status==='ACTIVE'&&p.governmentKey===crisisGovernmentKey(state))};
}
function pressTone(base,delivery,q){
 if(!delivery)return base;
 const result={...base};
 if(delivery.unanswered){
  Object.assign(result,{approval:-.3,international:0,opposition:.4,stability:-.2,media:-.6,credibility:-.5});
 }else if(delivery.floor){
  result.media-=.2;result.credibility-=.15;
 }else if(delivery.mode==='DIRECT'){
  result.media+=.1;result.stability=0;
 }
 if(delivery.floor&&[0,1,4].includes(q.pressSeat))result.media-=.1;
 return result;
}
function pressRecord(r,q,a,delivery){
 if(!delivery)return;
 if(delivery.mode!=='OPTION'||delivery.floor){
  a.delivery=delivery.mode;
  a.text=delivery.text;
  if(delivery.floor)a.exchange=delivery.floor;
  if(delivery.unanswered){a.headline=q.reporter+' mbeti pa përgjigje · '+q.source.title;a.reaction='Pyetja mbeti e hapur edhe pas insistimit të gazetarit.';}
  else if(delivery.floor)a.reaction='Pas insistimit të gazetarit, sqarimi u regjistrua bashkë me përgjigjen fillestare.';
 }
 a.coalition=delivery.coalition;
 delete r.floor;
}
function pressValidAnswer(q,a,option){
 if(a.exchange&&(a.exchange.key!==q.source.key||a.exchange.index!==a.index||!['AVOID','CONFLICT'].includes(a.exchange.reason)||typeof a.exchange.statement!=='string'||typeof a.exchange.question!=='string'))return false;
 if(!a.delivery||a.delivery==='OPTION')return a.text===option.text;
 if(a.delivery==='CUSTOM')return typeof a.text==='string'&&a.text.length>=12&&a.text.length<=320&&!/[<>]/.test(a.text);
 return a.tone==='TECHNOCRATIC'&&(a.delivery==='DIRECT'&&a.text===pressDirect(q)||a.delivery==='DECLINE'&&a.exchange&&a.text==='Nuk kam sqarim tjetër për këtë çështje.');
}
function pressSend(id,index,mode){
 const body=document.getElementById('dynamicConferenceBody'),input=body.querySelector('textarea');
 if(mode==='CUSTOM'&&!input.reportValidity())return;
 const tone=mode==='CUSTOM'?body.querySelector('select').value:'TECHNOCRATIC';
 return answerDynamicConference(id,index,tone,{mode,text:input?.value});
}
function pressCamera(button){
 const room=button.closest('.pr-layout');
 room.classList.add('pr-manual');
 const focusing=room.classList.toggle('pr-focus');
 button.textContent=focusing?'Kthehu te podiumi':'Fokusohu te gazetari';
 button.setAttribute('aria-pressed',String(focusing));
}
function pressControls(r,q,floor){
 const e=lifeUIEscape,i=r.answers.length,call=mode=>"pressSend('"+r.id+"',"+i+",'"+mode+"')";
 const labels={TECHNOCRATIC:'Sqarim',AGGRESSIVE:'Kundërshtim',DIPLOMATIC:'Diplomaci',POPULIST:'Qëndrim publik'};
 const options=q.options.filter(o=>!conferenceChoiceReason(r,i,o.tone)&&o.tone!=='POPULIST');
 const busy=conferenceChoiceReason(r,i,'TECHNOCRATIC');
 if(busy)return '';
 return `<div class="pr-tools">
 <details><summary>Përgjigju drejtpërdrejt</summary><p>${e(pressDirect(q))}</p><button onclick="${call('DIRECT')}">Thuaje LIVE</button></details>
 <button onclick="${call(floor?'DECLINE':'AVOID')}">${floor?'Lëre pa përgjigje':'Shmange pyetjen'}</button>
 <details><summary>Me fjalët e mia</summary>
 <label>Qëndrimi <select>${options.map(o=>'<option value="'+o.tone+'">'+e(labels[o.tone])+'</option>').join('')}</select></label>
 <textarea required minlength="12" maxlength="320" aria-label="Përgjigjja jote" placeholder="Shkruaj përgjigjen për transmetim…"></textarea>
 <small>Ndikimi varet nga qëndrimi. Për zotim me afat përdor opsionin e zotimit.</small>
 <button onclick="${call('CUSTOM')}">Thuaje LIVE</button></details></div>`;
}
function pressRoom(r,q,feedback,actions){
 const e=lifeUIEscape,p=pressReporter(q),floor=feedback?.exchange||pressFloor(r,q);
 const name=q.pressSeat===undefined?p.name:q.reporter,outlet=q.outlet.split(' · ')[0];
 const question=floor?.question||feedback?.askedText||conferenceAskedText(r,r.answers.length);
 const speaker=r.pressSpeaker||r.speakerLabel;
 return `<div class="pr-layout ${feedback?'pr-answer':'pr-asking'}">
 <section class="pr-left">
 <div class="pr-film">${pressStudio(p,r.mode==='GOVERNMENT')}
 <span class="pr-live">● LIVE</span>
 <span class="pr-number">${(feedback?.index??r.answers.length)+1} / ${r.questions.length}</span>
 <div class="pr-strap pr-pm"><b>${e(speaker)}</b><small>${e(r.speakerLabel)}</small></div>
 <div class="pr-strap pr-journalist"><b>${e(name)}</b><small>${e(outlet)} · ${e(p.beat)}</small></div></div>
 <div class="pr-feed"><small>${e(q.returnTopic||q.source.title)}</small>
 <p class="pr-caption">${e(feedback?feedback.text:question)}</p>
 ${feedback?'':'<p class="pr-call">Moderatorja · Fjalën e ka '+e(name)+' nga '+e(outlet)+'.</p>'}</div>
 <div class="pr-person"><span>${e(name.split(' ').map(n=>n[0]).join(''))}</span><div><strong>${e(name)} · ${e(outlet)}</strong><small>${e(p.beat)} · ${e(p.style)} · ${e(p.stance)}</small></div>
 ${feedback?'':'<button type="button" aria-pressed="false" onclick="pressCamera(this)">Fokusohu te gazetari</button>'}</div>
 </section><section class="pr-right">
 ${floor?'<div class="pr-follow"><small>PYETJE PASUESE</small><p>'+e(feedback?.askedText||conferenceAskedText(r,r.answers.length))+'</p><b>Ju · </b>'+e(floor.statement)+'</div>':''}
 <h2 id="dynamicConferenceQuestion" class="conference-question">${e(question)}</h2>
 ${actions}${feedback?'':pressControls(r,q,floor)}
 </section></div>`;
}
function pressReport(r){
 const e=lifeUIEscape,rows=r.answers;
 const labels={approval:r.mode==='GOVERNMENT'?'Përkrahja publike':'Sondazhi i partisë',media:'Besimi i mediave',credibility:'Besueshmëria',opposition:'Tensioni me kundërshtarët',stability:rows.some(a=>a.coalition)?'Besimi i koalicionit':'Kohezioni politik',international:'Marrëdhëniet me partnerët'};
 const score=key=>+rows.reduce((sum,a)=>sum+a.actual[key],0).toFixed(2);
 const totals=Object.entries(labels).map(([key,label])=>{
  const n=score(key);
  return '<div><small>'+label+'</small><b class="'+(n===0?'':(key==='opposition'?-n:n)>0?'up':'down')+'">'+(n>0?'+':'')+n+'</b></div>';
 }).join('');
 const reactions=[
  score('media')>0?'Besimi i mediave u rrit.':score('media')<0?'Mediat treguan më pak besim pas përgjigjeve.':'Besimi i mediave mbeti i pandryshuar.',
  score('opposition')>0?'Tensionet me kundërshtarët u shtuan.':score('opposition')<0?'Tensionet me kundërshtarët u zbutën.':'Marrëdhëniet me kundërshtarët mbetën të njëjta.',
  rows.some(a=>a.coalition)?(score('stability')>0?'Partnerët e koalicionit treguan më shumë besim.':score('stability')<0?'Besimi i partnerëve në koalicion ra.':'Besimi në koalicion nuk ndryshoi.'):''
 ].join(' ');
 const open=rows.filter(a=>a.delivery==='DECLINE');
 const promises=rows.map(a=>{
  const q=r.questions[a.index],p=a.promiseId?conferenceDB().promises.find(p=>p.id===a.promiseId):q.source.kind==='LEGACY'&&a.tone==='POPULIST'?state.governance.promises.find(p=>p.eventId===q.source.ref):null;
  return p?'<p>'+e(q.source.title)+' · Java '+p.dueTurn+' · '+e(({OPEN:'Në pritje',FAILED:'I papërmbushur',FULFILLED:'I përmbushur',CANCELLED:'I anuluar'})[p.status]||p.status)+'</p>':'';
 }).join('');
 return `<section class="pr-report"><small>RAPORTI I TRANSMETIMIT · JAVA ${r.completedTurn}</small>
 <h2>${e(r.pressSpeaker||r.speakerLabel)}</h2>
 <div class="pr-stats">${totals}</div>
 <p>${reactions}</p>
 <h3>Pyetje të hapura · ${open.length}</h3>${open.map(a=>'<p>'+e(a.askedText)+'</p>').join('')}
 <h3>Zotimet</h3>${promises||'<p>Asnjë zotim i ri me afat.</p>'}
 <h3>Reagimet dhe transkripti</h3><div class="conference-transcript">${rows.map(a=>{
  const q=r.questions[a.index];
  return '<article><small>'+e(q.reporter)+' · '+e(q.outlet)+'</small><h3>'+e(a.askedText)+'</h3>'+(a.exchange?'<p>'+e(a.exchange.statement)+'</p><b>'+e(a.exchange.question)+'</b>':'')+'<p>'+e(a.text)+'</p><em>'+e(a.reaction)+'</em></article>';
 }).join('')}</div></section><button class="conference-next" onclick="closeDynamicConference()">Kthehu në zyrë</button>`;
}
