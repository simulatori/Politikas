/* Shared appointment constraints and lossless local-save codec. */
function packLocalSlots(slots,maxChars=64000000){return packLocalJSON(JSON.stringify(slots),maxChars);}
function packLocalJSON(json,maxChars=64000000){
 const text=json.replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 if(text.length>maxChars)throw Error('Ruajtja tejkalon kufirin e dekompresimit.');
 if(!text.length)return 'RKS-LZW1:';
 const dict=new Map(),out=[];let next=256,word=text.charCodeAt(0);
 for(let i=1;i<text.length;i++){const ch=text.charCodeAt(i),key=word*256+ch,code=dict.get(key);if(code!==undefined){word=code;continue;}out.push(String.fromCharCode(word+1));if(next<65534)dict.set(key,next++);word=ch;}
 out.push(String.fromCharCode(word+1));return 'RKS-LZW1:'+out.join('');
}
function unpackLocalSlots(raw,maxChars=64000000){
    if(!raw?.startsWith('RKS-LZW1:'))return JSON.parse(raw);
    const data=raw.slice(9),dict=[];let next=256,word='',parts=[],size=0;
    for(let i=0;i<data.length;i++){const code=data.charCodeAt(i)-1;let entry=code<256?String.fromCharCode(code):dict[code];
        if(entry===undefined&&code===next&&word)entry=word+word[0];
        if(entry===undefined)throw Error('Ruajtja e kompresuar është e dëmtuar.');
        size+=entry.length;if(size>maxChars)throw Error('Ruajtja e dekompresuar tejkalon kufirin.');
        parts.push(entry);if(word&&next<65534)dict[next++]=word+entry[0];word=entry;
    }
    return JSON.parse(parts.join(''));
}
// Transport UTF-16 codes as base64: Firestore strings cannot preserve lone surrogates.
function encodeCloudSaveJSON(json){
    const packed=packLocalSlots(JSON.parse(json),32000000).slice(9);let bytes='';
    for(let i=0;i<packed.length;i++){const code=packed.charCodeAt(i);bytes+=String.fromCharCode(code>>>8,code&255);}
    const encoded='RKS-LZW1:U16:'+btoa(bytes);
    return new TextEncoder().encode(encoded).length<new TextEncoder().encode(json).length?encoded:json;
}
function decodeCloudSaveJSON(raw){
    if(!raw.startsWith('RKS-LZW1:'))return raw;
    if(!raw.startsWith('RKS-LZW1:U16:'))throw Error('Formati i Cloud nuk njihet.');
    const data=atob(raw.slice(13));if(data.length%2)throw Error('Ruajtja në Cloud është e dëmtuar.');
    let codes='';for(let i=0;i<data.length;i+=2)codes+=String.fromCharCode((data.charCodeAt(i)<<8)|data.charCodeAt(i+1));
    return JSON.stringify(unpackLocalSlots('RKS-LZW1:'+codes,32000000));
}
function compactExistingLocalSlots(){
    const raw=localStorage.getItem(STORAGE_KEY_SLOTS);if(!raw||raw.startsWith('RKS-LZW1:'))return false;
    const packed=packLocalSlots(unpackLocalSlots(raw));if(packed.length>=raw.length)return false;
    localStorage.setItem(STORAGE_KEY_SLOTS,packed);return true;
}
function downloadLocalGameBackup(){
    try{const json=window.republikaCloudGame.exportJSON(),url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='republika-java-'+state.turnCount+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}
    catch(e){reportSaveError(e);return false;}
}
async function importLocalGameBackup(input){
    const file=input.files?.[0];if(!file)return;
    try{window.republikaCloudGame.importJSON(await file.text());showToast('Kopja lokale u ngarkua.');}
    catch(e){reportSaveError(e);}finally{input.value='';}
}
function cabinetReservedName(st,name){
    const key=cabinetIdentity(name),pm=st.parties[st.mandatar||st.playerParty]?.leader;
    return key===cabinetIdentity(pm||'')||st.speakerElected&&key===cabinetIdentity(st.speakerOfAssembly);
}
function cabinetNomineeAvailable(st,name,proposal,index){
    return !!name&&!cabinetReservedName(st,name)&&!proposal.some((m,i)=>i!==index&&cabinetIdentity(m.ministerName)===cabinetIdentity(name));
}
function cabinetProposalProblem(st){
    const rows=st.cabinetProposal||[];
    if(rows.length!==st.ministries.length||new Set(rows.map(m=>m.ministryId)).size!==rows.length)return 'Kabineti duhet të përmbajë çdo ministri vetëm një herë.';
    if(rows.some(r=>!st.ministries.some(m=>m.id===r.ministryId)||!st.coalitionParties.includes(r.party)))return 'Ministri ose subjekt jashtë marrëveshjes së koalicionit.';
    let allocation;try{allocation=coalitionCabinetAllocation(st);}catch(error){return error.message;}
    if(rows.some(r=>allocation.owners.get(r.ministryId)!==r.party))return 'Kabineti duhet të respektojë ministritë konkrete të marrëveshjes së koalicionit.';
    for(let i=0;i<rows.length;i++)if(!cabinetNomineeAvailable(st,rows[i].ministerName,rows,i))return 'Kryeministri/Kryetari i Kuvendit nuk emërohet ministër dhe një person nuk mban dy ministri.';
    return '';
}
function oppositionConsultationParties(st){return Object.keys(st.parties).filter(id=>id!==st.playerParty&&!st.coalitionParties.includes(id)&&['PDK','LDK','AAK','LVV','NISMA'].includes(id));}
function consultationOptionText(option,st){return option.consultOpposition?'Fto liderët e '+(oppositionConsultationParties(st).map(id=>st.parties[id].short).join(', ')||'subjekteve të tjera parlamentare')+' në takim për platformë shtetërore':option.text;}
function priorityCandidateOrder(a,b,metadata,seed){
    if(metadata?.listPriorityPolicy==='TOP10_POOL30_V1'){
        const ap=a.ballotPosition||a.listNumber,bp=b.ballotPosition||b.listNumber;
        const core=Number(bp<=10)-Number(ap<=10);if(core)return core;
        return b.personalVotes-a.personalVotes||ap-bp||a.id.localeCompare(b.id);
    }
    return b.personalVotes-a.personalVotes||assemblyDraw(seed,a.id)-assemblyDraw(seed,b.id)||a.id.localeCompare(b.id);
}

// Keep the last good autosave intact; unchanged UI refreshes never rewrite it.
let lastAutosaveJSON=null,lastAutosaveRaw=null;
function writeLocalAutosave(st){
 const json=JSON.stringify(st);
 if(json===lastAutosaveJSON&&localStorage.getItem(STORAGE_KEY_AUTO)===lastAutosaveRaw)return;
 function write(raw){localStorage.setItem(STORAGE_KEY_AUTO,raw);lastAutosaveJSON=json;lastAutosaveRaw=raw;if(raw===json&&typeof scheduleAutosaveCompression==='function')scheduleAutosaveCompression(json,raw);}
 // A background-compressed predecessor may have freed room. Do not permanently
 // force every later decision through synchronous compression after one quota hit.
 try{write(json);return;}catch(error){if(error?.name!=='QuotaExceededError')throw error;}
 const packed=packLocalJSON(json);
 try{write(packed);return;}catch(error){if(error?.name!=='QuotaExceededError')throw error;}
 if(compactExistingLocalSlots()){write(packed);return;}
 const error=new Error('Hapësira e autoruajtjes nuk mjafton. Ruaje në një slot lokal ose eksporto kopjen.');error.name='QuotaExceededError';throw error;
}
