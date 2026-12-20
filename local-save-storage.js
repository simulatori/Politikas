/* Manual snapshots use IndexedDB; transaction autosaves keep the synchronous contract. */
let uiSaveTimer=null,uiSaveIdle=null,localSlotsReady=null,localSlotCache=null,localSlotBusy=false;
const legacySlotRead=getSaveSlots,legacySlotSave=saveToSlot,legacySlotLoad=loadFromSlot,legacySlotRender=renderSaveSlots;
function scheduleUIAutosave(){if(uiSaveTimer!==null||uiSaveIdle!==null)return;uiSaveTimer=setTimeout(()=>{uiSaveTimer=null;if(typeof window.requestIdleCallback==='function')uiSaveIdle=window.requestIdleCallback(()=>{uiSaveIdle=null;saveGameAuto();},{timeout:1200});else saveGameAuto();},400);}
function flushPendingUIAutosave(){if(uiSaveTimer!==null||uiSaveIdle!==null){if(uiSaveTimer!==null)clearTimeout(uiSaveTimer);if(uiSaveIdle!==null&&typeof window.cancelIdleCallback==='function')window.cancelIdleCallback(uiSaveIdle);uiSaveTimer=null;uiSaveIdle=null;saveGameAuto();}}
if(typeof window.addEventListener==='function')window.addEventListener('pagehide',flushPendingUIAutosave);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushPendingUIAutosave();});

// Repack only an already durable autosave. A failed/stale worker never changes
// the current save, simulation, manual slots or the synchronous commit contract.
let autosaveCompressionPending=null,autosaveCompressionTimer=null,autosaveCompressionRunning=false;
function scheduleAutosaveCompression(json,raw){
 if(typeof Worker==='undefined'||json.length<100000||raw.startsWith('RKS-LZW1:'))return;
 autosaveCompressionPending={json,raw};
 if(autosaveCompressionTimer===null&&!autosaveCompressionRunning)autosaveCompressionTimer=setTimeout(runAutosaveCompression,600);
}
async function runAutosaveCompression(){
 autosaveCompressionTimer=null;const job=autosaveCompressionPending;autosaveCompressionPending=null;if(!job||autosaveCompressionRunning)return;
 autosaveCompressionRunning=true;
 try{
  if(lastAutosaveJSON!==job.json||lastAutosaveRaw!==job.raw||localStorage.getItem(STORAGE_KEY_AUTO)!==job.raw)return;
  const packed=await packManualSnapshot(job.json);
  if(typeof packed!=='string'||!packed.startsWith('RKS-LZW1:')||packed.length>=job.raw.length)return;
  // Another commit/tab may have written while the worker was busy.
  if(lastAutosaveJSON!==job.json||lastAutosaveRaw!==job.raw||localStorage.getItem(STORAGE_KEY_AUTO)!==job.raw)return;
  localStorage.setItem(STORAGE_KEY_AUTO,packed);lastAutosaveRaw=packed;
 }catch{/* Original atomic localStorage value remains intact. */}
 finally{autosaveCompressionRunning=false;if(autosaveCompressionPending&&autosaveCompressionTimer===null)autosaveCompressionTimer=setTimeout(runAutosaveCompression,600);}
}
function localSaveDatabase(){return new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB nuk është i disponueshëm.'));return;}const req=indexedDB.open('republika-local-saves',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('slots'))req.result.createObjectStore('slots');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Mbyll dritaren tjetër të lojës për ta hapur ruajtjen lokale.'));});}
async function localSlotTransaction(mode,work){const db=await localSaveDatabase();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('slots',mode),store=tx.objectStore('slots');let result;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Ruajtja u ndërpre.'));try{work(store,value=>{result=value;});}catch(error){tx.abort();reject(error);}});}finally{db.close();}}
function initialiseLocalSlots(){if(localSlotsReady)return localSlotsReady;localSlotsReady=(async()=>{const old=legacySlotRead();if(!old)throw Error('Slotet e vjetra nuk lexohen; nuk u ndryshuan.');const rows=await localSlotTransaction('readwrite',(store,done)=>{const values=[null,null,null];for(let i=0;i<3;i++){const req=store.get(i);req.onsuccess=()=>{values[i]=req.result||old[i]||null;if(!req.result&&old[i])store.put(old[i],i);};}done(values);});localSlotCache=rows;
 // Remove the old copy only after the IndexedDB transaction has committed.
 if(localStorage.getItem(STORAGE_KEY_SLOTS))localStorage.removeItem(STORAGE_KEY_SLOTS);return rows;})().catch(error=>{localSlotsReady=null;throw error;});return localSlotsReady;}
getSaveSlots=function(){return localSlotCache||legacySlotRead();};
let localPackWorker=null,localPackCounter=0;const localPackPending=new Map();
function packManualSnapshot(json,mode='local'){if(typeof Worker==='undefined')return Promise.resolve(mode==='cloud'?encodeCloudSaveJSON(json):json);return new Promise(resolve=>{try{if(!localPackWorker){localPackWorker=new Worker('./local-save-worker.js');localPackWorker.onmessage=e=>{const r=localPackPending.get(e.data.id);if(r){localPackPending.delete(e.data.id);clearTimeout(r.timer);r.resolve(e.data.error?r.json:e.data.packed);}};localPackWorker.onerror=()=>{localPackWorker.terminate();localPackWorker=null;for(const r of localPackPending.values()){clearTimeout(r.timer);r.resolve(r.json);}localPackPending.clear();};}const id=++localPackCounter,timer=setTimeout(()=>{const r=localPackPending.get(id);if(r){localPackPending.delete(id);r.resolve(r.json);}},15000);localPackPending.set(id,{resolve,json,timer});localPackWorker.postMessage({id,json,mode});}catch{resolve(json);}});}
saveToSlot=async function(i){if(!state||_committingVote||weeklyProcessing||localSlotBusy||!Number.isInteger(i)||i<0||i>2)return false;localSlotBusy=true;showToast('Duke ruajtur kopjen lokale…');try{const json=JSON.stringify(state),summary=state.parties[state.playerParty].short+' • '+MONTHS_SQ[state.monthIndex]+' '+state.year+' (Java '+state.week+')',savedAt=new Date().toLocaleString('sq-AL');await initialiseLocalSlots();
 const packed=await packManualSnapshot(json),row={savedAt,summary,packed};await localSlotTransaction('readwrite',(store)=>store.put(row,i));localSlotCache[i]=row;legacySlotRender();showToast('Loja u ruajt në Slotin #'+(i+1)+'.');return true;
 }catch(error){reportSaveError(error);return false;}finally{localSlotBusy=false;}};
loadFromSlot=async function(i){if(localSlotBusy||!Number.isInteger(i)||i<0||i>2)return false;localSlotBusy=true;try{await initialiseLocalSlots();const row=localSlotCache[i];if(!row)return false;const data=row.packed?unpackLocalSlots(row.packed):row.data;localSlotCache[i]={...row,data};try{return legacySlotLoad(i);}finally{if(row.packed)localSlotCache[i]=row;}}catch(error){reportSaveError(error);return false;}finally{localSlotBusy=false;}};
renderSaveSlots=function(){if(typeof indexedDB==='undefined')return legacySlotRender();if(localSlotCache)return legacySlotRender();const box=document.getElementById('saveSlotsContainer');if(box)box.textContent='Duke hapur ruajtjet lokale…';initialiseLocalSlots().then(()=>legacySlotRender()).catch(error=>{if(box)box.textContent='Slotet nuk u ndryshuan. '+error.message;});};
const storageReset=hardResetAllSaves;
hardResetAllSaves=async function(){if(localSlotBusy)return false;try{await localSlotTransaction('readwrite',store=>store.clear());localSlotCache=[null,null,null];storageReset();}catch(error){reportSaveError(error);return false;}};
// Migrate lazily during idle startup, away from the first button click.
if(typeof indexedDB!=='undefined')setTimeout(()=>initialiseLocalSlots().catch(()=>{}),1200);

if(typeof indexedDB==='undefined'){saveToSlot=legacySlotSave;loadFromSlot=legacySlotLoad;hardResetAllSaves=storageReset;}

window.republikaCloudGame.encodeJSONAsync=json=>packManualSnapshot(json,'cloud');
