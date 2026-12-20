/* A persistent, bounded electoral effect over existing projects, pledges and public scandals. */
const memoryInit=initialiseProduction,memoryPrepare=prepareLoadedState,memoryValidate=validateLoadedState,memoryGovCommit=governmentCrisisCommit,memoryMunicipalWeek=processMunicipalDevelopmentWeek,memoryDevelopmentWeek=processDevelopmentWeek,memoryPromiseWeek=processElectoralPromisesWeek,memorySpecialWeek=processSpecialPromisesWeek,memoryMarketWeek=processMediaMarketWeek,memoryFiscal=processStateServicesFiscal,memoryLocalWeek=processLocalElectionsWeek,memoryWeights=localWeights,memoryManifest=buildElectionDayManifest,memoryMunicipalRender=renderMunicipalities;
const memorySave=saveGameAuto,memoryRoutesWeek=processHighwayRoutesWeek;
let electoralMapCity=null,electoralMapLayer='POLITICS';
function memoryProjectStatus(p){return p.status==='COMPLETED'&&!p.effectsApplied?'COMPLETED_PENDING_EFFECTS':p.status;}
function electoralGovernor(st){return agendaExecutive(st)?st.playerParty:st.parties[st.mandatar]?st.mandatar:st.coalitionParties.find(p=>st.parties[p])||st.playerParty;}
function electoralMemorySources(st){
 const rows=[],gov=electoralGovernor(st);
 for(const p of municipal14Records(st))rows.push({key:'project:'+p.id,status:memoryProjectStatus(p),party:p.fundingCommitted?gov:null,city:p.municipalityId,title:p.title,kind:'PROJECT',score:p.status==='COMPLETED'&&p.effectsApplied?1.5:['FAILED','CANCELLED'].includes(p.status)?-1:0});
 for(const p of st.developmentProjects||[])rows.push({key:'development:'+p.id,status:memoryProjectStatus(p),party:p.fundingCommitted?gov:null,city:p.municipalityId||null,title:p.name||p.title||'Projekt publik',kind:'PROJECT',score:p.status==='COMPLETED'&&p.effectsApplied?1.5:['FAILED','CANCELLED'].includes(p.status)?-1:0});
 for(const r of routeRows(st))for(const city of [r.from,r.to])rows.push({key:'route:'+r.id+':'+city,status:r.status,party:r.owner,city,title:r.status==='REPAIR'?'Autostradë me defekte pas inaugurimit':'Autostradë e përfunduar',kind:'PROJECT',score:r.status==='COMPLETED'?.75:r.status==='REPAIR'?-1.5:0});
 for(const p of st.promises||[]){const g=p.electoralGoal||p.specialPromise;if(g)rows.push({key:'promise:'+p.id,status:g.status,party:g.owner,city:g.municipalityId||null,title:p.title,kind:'PROMISE',score:g.status==='FULFILLED'?2:g.status==='FAILED'?-3:0});}
 for(const s of st.governance?.scandals||[])rows.push({key:'scandal:'+s.id,status:'PUBLIC',party:gov,city:null,title:'Skandal publik i kabinetit',kind:'SCANDAL',score:-2});
 for(const [i,s] of (st.mediaWarfare?.market?.scandals||[]).entries())rows.push({key:'media:'+i+':'+s.turn,status:'PUBLIC',party:s.party,city:null,title:'Skandal i publikuar në media',kind:'SCANDAL',score:-2.5});
 for(const s of st.mediaDossiers?.cases||[])rows.push({key:'dossier:'+s.id,status:'PUBLIC',party:s.owner,city:null,title:'Dosje publike e përgjimeve',kind:'SCANDAL',score:-3});
 return rows;
}
function migrateElectoralMemory(st){if(st.electoralMemory!==undefined)return;st.electoralMemory={version:1,startTurn:st.turnCount,lastTurn:st.turnCount,observed:Object.fromEntries(electoralMemorySources(st).map(s=>[s.key,{status:s.status,party:s.party}])),events:[]};}
initialiseProduction=function(st){memoryInit(st);migrateElectoralMemory(st);};
prepareLoadedState=function(raw){const st=memoryPrepare(raw);migrateElectoralMemory(st);return st;};
function syncElectoralMemory(st){
 migrateElectoralMemory(st);const d=st.electoralMemory,seen=new Set(d.events.map(e=>e.id));
 for(const source of electoralMemorySources(st)){
  const prior=d.observed[source.key],party=prior?.party||source.party,id=source.key+':'+source.status;
  if(source.score&&(!prior||prior.status!==source.status)&&st.parties[party]&&!seen.has(id)){d.events.push({id,source:source.key,kind:source.kind,party,city:source.city,title:source.title,turn:st.turnCount,score:source.score,...(source.sector?{sector:source.sector}:{}),...(source.context?{context:source.context}:{})});seen.add(id);}
  d.observed[source.key]={status:source.status,party};
 }d.lastTurn=st.turnCount;
}
function electoralMemoryScore(st,party,city,turn=st.turnCount){return +clamp((st.electoralMemory?.events||[]).filter(e=>e.party===party&&(!e.city||e.city===city)&&e.turn<=turn).reduce((sum,e)=>sum+e.score*Math.max(0,1-(turn-e.turn)/(e.score<0?144:96)),0),-8,8).toFixed(4);}
function electoralMemorySnapshot(st,city){return {version:1,turn:st.turnCount,scores:Object.fromEntries(Object.keys(st.parties).map(p=>[p,electoralMemoryScore(st,p,city)]))};}
function nationalElectoralMemory(st,party){let voters=0,total=0;for(const m of st.municipalities){const n=Math.max(1,m.voters||1);voters+=n;total+=n*electoralMemoryScore(st,party,m.id);}return voters?+(total/voters).toFixed(4):0;}
governmentCrisisCommit=function(change){return memoryGovCommit(()=>{change();syncElectoralMemory(state);});};
processMunicipalDevelopmentWeek=function(...args){const result=memoryMunicipalWeek(...args);syncElectoralMemory(state);return result;};
processDevelopmentWeek=function(...args){const result=memoryDevelopmentWeek(...args);syncElectoralMemory(state);return result;};
processHighwayRoutesWeek=function(...args){const result=memoryRoutesWeek(...args);syncElectoralMemory(state);return result;};
processElectoralPromisesWeek=function(...args){const result=memoryPromiseWeek(...args);syncElectoralMemory(state);return result;};
processSpecialPromisesWeek=function(...args){const result=memorySpecialWeek(...args);syncElectoralMemory(state);return result;};
processMediaMarketWeek=function(...args){const result=memoryMarketWeek(...args);syncElectoralMemory(state);return result;};
processStateServicesFiscal=function(turn){const result=memoryFiscal(turn);if(turn===state.turnCount)syncElectoralMemory(state);return result;};
processLocalElectionsWeek=function(...args){syncElectoralMemory(state);return memoryLocalWeek(...args);};
localWeights=function(c,m,parties,inputs){return memoryWeights(c,m,parties,inputs).map(r=>({...r,weight:r.weight*(1+(inputs.electoralMemory?.scores?.[r.party]||0)*.02)}));};
buildElectionDayManifest=function(st){syncElectoralMemory(st);const manifest=memoryManifest(st),scores=Object.fromEntries(manifest.parties.map(p=>[p.partyId,nationalElectoralMemory(st,p.partyId)]));manifest.electoralMemory={version:1,turn:st.turnCount,scores};for(const p of manifest.parties){const factor=1+scores[p.partyId]*.02;p.lastPoll=clamp(p.lastPoll*factor,0,100);p.meanPoll=clamp(p.meanPoll*factor,0,100);}return manifest;};
saveGameAuto=function(...args){if(!state?.municipalities)return memorySave(...args);const before=JSON.stringify(state.electoralMemory);try{syncElectoralMemory(state);validateElectoralMemory(state);const saved=memorySave(...args);if(!saved)state.electoralMemory=before===undefined?undefined:JSON.parse(before);return saved;}catch(error){lastGameSaveError=error;state.electoralMemory=before===undefined?undefined:JSON.parse(before);return false;}};
function electoralMapReport(st,id){const m=st.municipalities.find(m=>m.id===id);if(!m)return null;const p=st.municipalityProfiles[id]||{},projects=municipal14Records(st).concat(st.developmentProjects||[]).filter(p=>p.municipalityId===id),services=['education','health','water','services'].reduce((s,k)=>s+(Number(p[k])||0),0)/4,memory=electoralMemoryScore(st,st.playerParty,id);return {m,profile:p,projects,services,memory,support:clamp((m.localSupportPlayer??35)+memory,0,100),completed:projects.filter(p=>p.status==='COMPLETED').length,active:projects.filter(p=>['FUNDED','ACTIVE','DELAYED','IN_PROGRESS'].includes(p.status)).length};}
function electoralMapColor(st,r){if(electoralMapLayer==='POLITICS')return r.m.mayorIndependent?'#64748b':st.parties[r.m.mayorParty]?.color||'#64748b';const v=electoralMapLayer==='SUPPORT'?r.support/10:electoralMapLayer==='SERVICES'?r.services:Math.min(10,r.completed*2);return v>=7?'#16a34a':v>=4?'#d97706':'#be123c';}
function selectElectoralMapCity(id){if(!state.municipalities.some(m=>m.id===id))return;electoralMapCity=id;
 const camera=atlasCamera('politics'),center=MUNICIPALITY_SHAPES[id];
 camera.x=center.x;camera.y=center.y;renderElectoralMap();}
function setElectoralMapLayer(layer){if(!['POLITICS','SUPPORT','SERVICES','PROJECTS'].includes(layer))return;electoralMapLayer=layer;renderElectoralMap();}
function renderElectoralMap(){
 const host=document.getElementById('electoralMapPanel');if(!host)return;const e=catalogEscape;if(!state.municipalities.some(m=>m.id===electoralMapCity))electoralMapCity=state.municipalities[0].id;
 const r=electoralMapReport(state,electoralMapCity),party=r.m.mayorIndependent?{short:'I pavarur'}:state.parties[r.m.mayorParty],events=(state.electoralMemory?.events||[]).filter(x=>!x.city||x.city===r.m.id).slice(-8).reverse();
 const paths=[],marks=[],parties=new Map();
 for(const m of state.municipalities){
    const row=electoralMapReport(state,m.id),chosen=r.m.id===m.id,point=MUNICIPALITY_SHAPES[m.id];
    const value={POLITICS:m.mayorIndependent?'I pavarur':m.mayorParty==='MIN_MULTI'?'Komunitetet':m.mayorParty,SUPPORT:row.support.toFixed(1)+'%',SERVICES:row.services.toFixed(1)+'/10',PROJECTS:row.completed+' projekte'}[electoralMapLayer];
    if(electoralMapLayer==='POLITICS')parties.set(value,{color:electoralMapColor(state,row),count:(parties.get(value)?.count||0)+1});
    const path=atlasArea(m,electoralMapColor(state,row),chosen,m.name+' / '+value+' / '+m.mayorName,'electoral-map-node');
    if(chosen)paths.push(path);else paths.unshift(path);
    if(chosen||(['m_prishtina','m_prizreni','m_peja','m_ferizaj','m_gjilani','m_mitrovica_j','m_gjakova'].includes(m.id)&&Math.hypot(point.x-MUNICIPALITY_SHAPES[r.m.id].x,point.y-MUNICIPALITY_SHAPES[r.m.id].y)>68))
        marks.push('<g transform="translate('+point.x+' '+point.y+')"><text y="4">'+e(m.name)+'</text></g>');
 }
 const legend=[...parties].sort((a,b)=>b[1].count-a[1].count).map(([name,p])=>'<span><i style="background:'+e(p.color)+'"></i>'+e(name)+' '+p.count+'</span>').join('');
 host.innerHTML='<div class="electoral-map-heading"><h2>Harta Politike dhe Ekonomike</h2><small>Kufijt\u00eb e komunave · 38 komuna · tregues të simuluar</small></div><div class="electoral-map-tools">'+[['POLITICS','Pushteti lokal'],['SUPPORT','Disponimi elektoral'],['SERVICES','Shërbimet'],['PROJECTS','Projektet e përfunduara']].map(([id,t])=>'<button class="btn-top" aria-pressed="'+(electoralMapLayer===id)+'" onclick="setElectoralMapLayer(\''+id+'\')">'+t+'</button>').join('')+'<label>Komuna<select id="electoralMapSelect" onchange="selectElectoralMapCity(this.value)">'+state.municipalities.map(m=>'<option value="'+e(m.id)+'" '+(m.id===r.m.id?'selected':'')+'>'+e(m.name)+'</option>').join('')+'</select></label></div><div class="electoral-map-layout"><div class="electoral-map-canvas">'+(legend?'<div class="atlas-legend">'+legend+'</div>':'')+atlasCanvas('politics','Harta politike',paths,marks)+'<p>Ngjyrat: '+(electoralMapLayer==='POLITICS'?'partia e kryetarit; prek një komunë për detajet.':'e kuqe = më ulët · portokalli = mesatar · e gjelbër = më lart.')+'</p>'+ATLAS_SOURCE+'</div><article class="electoral-map-detail"><h3>'+e(r.m.name)+'</h3><p>'+e(party?.short||r.m.mayorParty)+' · '+e(r.m.mayorName)+'</p><div class="electoral-map-stats">'+[['Mbështetja lokale e modeluar',r.support.toFixed(1)+'%'],['Kujtesa për partinë tënde',(r.memory>=0?'+':'')+r.memory.toFixed(1)+' pikë'],['Shërbimet',r.services.toFixed(1)+'/10'],['Zhvillimi',(r.profile.development||0).toFixed(1)+'/10'],['Infrastruktura',(r.profile.infrastructure||0).toFixed(1)+'/10'],['Punësimi',(r.profile.employment||0).toFixed(1)+'/10'],['Buxheti komunal','€'+r.m.budgetM.toFixed(1)+'M'],['Projektet',r.active+' aktive · '+r.completed+' të përfunduara']].map(([t,v])=>'<div><small>'+t+'</small><strong>'+v+'</strong></div>').join('')+'</div><button class="btn-top" onclick="openMuniProfile('+state.municipalities.indexOf(r.m)+')">Profili i komunës</button><button class="btn-top" onclick="openMunicipalDevelopment(\''+r.m.id+'\')">Projektet ekzistuese</button><h4>Çfarë mban mend elektorati</h4><p>Ndikimi zbehet për 96 javë te sukseset dhe 144 javë te dështimet; pesha zgjedhore kufizohet, nuk garanton fitore.</p>'+(events.length?'<ol class="electoral-memory-list">'+events.map(x=>'<li><strong>'+e(x.title)+'</strong><span>'+e(x.party)+' · Java '+x.turn+' · '+(x.score>0?'+':'')+x.score+' pikë fillestare'+(!x.city?' · ndikim nacional':'')+'</span></li>').join('')+'</ol>':'<div class="electoral-memory-empty">Ende nuk ka ngjarje të reja të regjistruara. Historia fillon nga aktivizimi i këtij versioni.</div>')+'</article></div>';
 atlasBind(host,r.m.id,selectElectoralMapCity);
}
renderMunicipalities=function(){memoryMunicipalRender();renderElectoralMap();};
function validateElectoralMemory(st){
 const d=st.electoralMemory;if(d===undefined)return;const bad=()=>{throw Error('Kujtesa e elektoratit është e pavlefshme.');},turn=n=>Number.isInteger(n)&&n>=0&&n<=st.turnCount;
 if(d.version!==1||!turn(d.startTurn)||!turn(d.lastTurn)||d.lastTurn<d.startTurn||!d.observed||Array.isArray(d.observed)||!Array.isArray(d.events))bad();const ids=new Set();for(const x of d.events){if(typeof x.id!=='string'||ids.has(x.id)||typeof x.source!=='string'||!d.observed[x.source]||!['PROJECT','PROMISE','SCANDAL','POLICY','SERVICE','SHADOW'].includes(x.kind)||!st.parties[x.party]||x.city!==null&&!st.municipalities.some(m=>m.id===x.city)||typeof x.title!=='string'||!turn(x.turn)||x.turn<d.startTurn||![.5,-.5,.75,1.5,-1,-1.5,2,-3,-2,-2.5].includes(x.score))bad();ids.add(x.id);}
 const snapshot=(s,participants=Object.keys(st.parties))=>{if(s.version!==1||!turn(s.turn)||!s.scores||Object.entries(s.scores).some(([p,n])=>!participants.includes(p)||!Number.isFinite(n)||Math.abs(n)>8))bad();};
 for(const cycle of st.localElections?.cycles||[])for(const city of cycle.municipalities)for(const round of [city.first,city.runoff].filter(Boolean))if(round.inputs.electoralMemory)snapshot(round.inputs.electoralMemory);
 for(const cycle of st.parliamentaryElections||[])if(cycle.manifest.electoralMemory)snapshot(cycle.manifest.electoralMemory,cycle.manifest.parties.map(p=>p.partyId));
}
validateLoadedState=function(st){memoryValidate(st);validateElectoralMemory(st);return st;};
