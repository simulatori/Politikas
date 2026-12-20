// Stable GIS IDs only in saved routes. Keep the original municipal formula for legacy contracts.
let settlementIndex;
function settlementPoints(){
    if(!settlementIndex){
        settlementIndex=new Map();
        for(const [city,rows] of Object.entries(KOSOVO_SETTLEMENTS)){
            for(const [id,name,lon,lat,alias] of rows){
                const x=lon*304.87993518475554-6093.258229465326;
                const y=17931.484226270088-lat*414.24810132431236;
                settlementIndex.set(id,{id,city,name,alias,lon,lat,x,y});
            }
        }
    }
    return settlementIndex;
}
function settlementTrace(ids){
    return ids.map(id=>settlementPoints().get(id));
}
function settlementDistance(ids,from,to){
    if(!Array.isArray(ids)||ids.length<2||ids.length>8||new Set(ids).size!==ids.length)throw Error('Zgjidh 2 deri në 8 vendbanime të ndryshme.');
    const points=settlementTrace(ids);
    if(points.some(p=>!p)||points[0].city!==from||points.at(-1).city!==to)throw Error('Traseja nuk përputhet me komunat.');
    let km=0;
    const rad=Math.PI/180;
    for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
        km+=12742*Math.asin(Math.sqrt(h));
    }
    return km;
}
function routePlaceNames(ids){
    return settlementTrace(ids).map(p=>p.name).join(' → ');
}
function plannedRouteIds(){
    const value=document.getElementById('routeTenderPreview')?.dataset?.places;
    return value?JSON.parse(value):undefined;
}
function openSettlementTender(ids){
    const points=settlementTrace(ids),from=points[0].city,to=points.at(-1).city;
    routeQuote(state,from,to,'STANDARD',ids);
    if(!agendaExecutive())return;
    openHighwayRouteTender();
    const preview=document.getElementById('routeTenderPreview');
    preview.dataset.places=JSON.stringify(ids);
    for(const [id,value] of [['routeFrom',from],['routeTo',to]]){
        const field=document.getElementById(id);field.value=value;field.disabled=true;
    }
    const info=document.createElement('p');
    info.textContent=routePlaceNames(ids)+' · Trase e simuluar sipas pikave të zgjedhura.';
    const edit=document.createElement('button');edit.className='btn-top';edit.textContent='Ndrysho trasenë';
    edit.onclick=()=>{toggleModal('interactiveActionModal',false);openSettlementPlanner(ids);};
    preview.before(info,edit);previewHighwayRoute();
}
let settlementLoader;
async function openSettlementPlanner(ids=[],kind='HIGHWAY'){
    if(!settlementLoader)settlementLoader=new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='settlement-planner.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
    try{await settlementLoader;showSettlementPlanner(ids,kind);}
    catch(error){settlementLoader=null;console.error(error);showToast('Harta e vendbanimeve nuk u hap. Provo përsëri.');}
}
const SETTLEMENT_ROAD_TYPES={LOCAL:'Rrugë lokale',REGIONAL:'Rrugë rajonale',BRIDGE:'Urë',TUNNEL:'Tunel'};
function roadPlanColor(p){
    return ['AVAILABLE','PROPOSED','REVIEW','DEFERRED','APPROVED'].includes(p.status)?'#bac9df':p.status==='COMPLETED'?'#57dfae':p.delayReason||p.status==='DELAYED'?'#ff7373':'#ffb554';
}
function mappedRoadProjects(st){
    return [...(st.developmentProjects||[]),...municipal14Records(st)].filter(p=>p.roadPlan&&!['CANCELLED','REJECTED'].includes(p.status)&&
        (p.status!=='AVAILABLE'||municipal14RequestRecords(st).some(r=>r.projectId===p.id&&r.status==='PENDING')));
}
function settlementRoadLinks(st){
    return mappedRoadProjects(st).map(p=>{
        const {points,title}=settlementRoadInfo(p.roadPlan);
        const xy=points.map(v=>v.x+','+v.y).join(' ');
        const label=catalogEscape(title+' · '+stateDevelopmentStatus(p)+' · '+Math.round(p.progress||0)+'%');
        return `<g class="road-link" data-plan="${catalogEscape(p.id)}" tabindex="0" role="button" aria-label="${label}" style="--phase:${roadPlanColor(p)}"><title>${label}</title>
          <polyline points="${xy}" fill="none" class="road-hit"/><polyline points="${xy}" fill="none" class="road-base"/><polyline points="${xy}" fill="none" class="road-dash"/></g>`;
    }).join('');
}
function openMappedRoad(id){
    const grant=municipal14Find(id);
    if(grant?.roadPlan){
        const request=municipal14RequestRecords(state).find(r=>r.projectId===id&&r.status==='PENDING');
        if(request)return openMunicipal14Request(request.id);
        if(['ACTIVE','COMPLETED','DELAYED'].includes(grant.status))return openWorks3D(id);
        return openMunicipalProject14(id);
    }
    const project=state.developmentProjects.find(p=>p.id===id&&p.roadPlan);
    if(!project)return;
    if(project.status==='PROPOSED')return openDevelopmentProjectModal(id);
    openWorks3D(id);
}
function settlementRoadInfo(plan){
    if(!plan||!Object.hasOwn(SETTLEMENT_ROAD_TYPES,plan.kind)||!Array.isArray(plan.ids)||plan.ids.length<2||plan.ids.length>8)throw Error('Trase e pavlefshme.');
    const points=settlementTrace(plan.ids),from=points[0]?.city,to=points.at(-1)?.city;
    const km=settlementDistance(plan.ids,from,to);
    if(plan.kind==='LOCAL'&&points.some(p=>p.city!==from))throw Error('Për rrugë lokale zgjidh pika brenda një komune.');
    if(plan.kind==='REGIONAL'&&from===to)throw Error('Rruga rajonale duhet të lidhë dy komuna të ndryshme.');
    const link=plan.kind+'|'+[plan.ids.join('-'),plan.ids.slice().reverse().join('-')].sort()[0];
    return {from,points,km,link,title:SETTLEMENT_ROAD_TYPES[plan.kind]+' · '+routePlaceNames(plan.ids)};
}
function validateSettlementRoads(st){
    const seen=new Set();
    for(const p of st.developmentProjects){
        if(p.roadPlan===undefined)continue;
        const {from,link}=settlementRoadInfo(p.roadPlan);
        if(p.type!=='ROAD'||p.municipalityId!==from||p.sectorId!=='sec_roads')throw Error('Traseja nuk përputhet me projektin rrugor.');
        if(p.status==='CANCELLED')continue;
        if(seen.has(link))throw Error('Trase e dyfishtë.');
        seen.add(link);
    }
}
function checkSettlementRoad(plan,municipalityId,type,except){
    const info=settlementRoadInfo(plan);
    if(municipalityId!==info.from||type!=='ROAD')throw Error('Komuna ose lloji nuk përputhet me trasenë.');
    for(const p of mappedRoadProjects(state)){
        if(p!==except&&p.roadPlan&&p.status!=='CANCELLED'&&settlementRoadInfo(p.roadPlan).link===info.link)
            throw Error('Kjo trase ekziston. Hape nga regjistri i projekteve.');
    }
    return info;
}
function bindSettlementRoad(plan){
    const info=settlementRoadInfo(plan);
    document.getElementById('devProjMuni').disabled=true;
    document.getElementById('devProjType').disabled=true;
    document.getElementById('devProjDraftId').dataset.roadPlan=JSON.stringify(plan);
    const note=document.createElement('p');note.className='mun-note';
    note.textContent=info.title+' · '+info.km.toFixed(1)+' km mes pikave. Efekti lokal llogaritet në '+state.municipalities.find(m=>m.id===info.from).name+'.';
    document.getElementById('devProjPreview').before(note);
}
function openSettlementRoad(plan){
    const info=settlementRoadInfo(plan);
    if(!openInfrastructureProject('ROAD',info.from))return;
    document.getElementById('devProjName').value=info.title;
    document.getElementById('devProjDesc').value='Trase e simuluar · '+routePlaceNames(plan.ids);
    bindSettlementRoad(plan);
}
