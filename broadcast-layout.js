/* Render adapters only: fixed modal chrome, scrollable content, native actions. */
const broadcastLayoutRoots=new WeakMap();
function fitBroadcastModal(id){
 if(typeof document.createElement!=='function')return;
 const modal=document.getElementById(id),box=modal?.querySelector('.conference-box,.live-speech-box'),body=modal?.querySelector('.conference-body,.speech-body');if(!box||!body)return;
 let footer=box.querySelector(':scope > .broadcast-modal-footer');if(!footer){footer=document.createElement('footer');footer.className='broadcast-modal-footer';box.appendChild(footer);}
 const primary=body.querySelector(id==='liveSpeechModal'?'.speech-finish':'.conference-next'),ticker=body.querySelector('.live-tv-ticker');
 // Native renderers can skip an unchanged view. Do not erase its already moved action.
 if(!primary&&!ticker&&broadcastLayoutRoots.get(body)===body.firstElementChild&&footer.childElementCount)return;
 footer.replaceChildren();
 if(ticker)footer.appendChild(ticker);
 if(primary)footer.appendChild(primary);
 else{const button=document.createElement('button');button.className='btn-top';button.textContent=id==='liveSpeechModal'?'Ruaj draftin · Më vonë':id==='careerDebateModal'?'Ruaj dhe dil':'Më vonë';button.addEventListener('click',()=>id==='liveSpeechModal'?closeLiveSpeech():id==='careerDebateModal'?toggleModal(id,false):closeDynamicConference());footer.appendChild(button);}
 broadcastLayoutRoots.set(body,body.firstElementChild);body.scrollTop=0;
}
const broadcastRenderConference=renderDynamicConference,broadcastRenderSpeech=renderLiveSpeech,broadcastRenderDebate=renderCareerDebate;
renderDynamicConference=function(...args){const r=broadcastRenderConference(...args);fitBroadcastModal('dynamicConferenceModal');return r;};
renderLiveSpeech=function(...args){const r=broadcastRenderSpeech(...args);fitBroadcastModal('liveSpeechModal');return r;};
renderCareerDebate=function(...args){const r=broadcastRenderDebate(...args);fitBroadcastModal('careerDebateModal');return r;};
function weeklyPendingPriorities(items,summaryTurn){
 const current=new Map(stateCalendarEntries(state).map(r=>[r.id,r]));
 return items.map((item,index)=>{const row=typeof item==='string'?{}:{...(current.get(item.id)||{}),...item};return {item,index,due:Number.isInteger(row.turn)?row.turn:Infinity,institution:['institution','session'].includes(row.source)?0:1};}).sort((a,b)=>(a.due<=summaryTurn?0:1)-(b.due<=summaryTurn?0:1)||a.due-b.due||a.institution-b.institution||a.index-b.index).map(r=>r.item);
}
