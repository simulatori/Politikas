// Spatial metadata on developmentProjects. All decisions and payments remain in the original form.
const SITE_TYPES={
 TRANSPORT:['Stacion hekurudhor','Terminal autobusësh','Terminal mallrash','Aeroport i ri'],
 ECONOMIC_ZONE:['Fabrikë','Zonë industriale','Park teknologjik','Qendër logjistike','Depo','Zonë ekonomike','Qendër tregtare','Zonë biznesi'],
 SCHOOL:['Shkollë','Universitet','Bibliotekë'],
 HEALTH:['Spital','Qendër shëndetësore'],
 ENERGY_EFF:['Termocentral','Energji e ripërtëritshme','Nënstacion elektrik'],
 WATER:['Ujësjellës','Trajtim ujërash','Kanalizim','Rezervuar'],
 GREEN_SPACE:['Park','Hapësirë publike'],
 ROAD:['Parking publik','Zgjerim','Asfaltim','Rehabilitim','Modernizim'],
 URBAN:['Lagje e re','Zonë banimi','Ndërtesë administrative','Stadium','Palestër sportive']
};
// ASHNA BKPR AD 2 (17 April 2025), 42°34′22″N 021°02′09″E.
const BKPR_POINT={name:'Adem Jashari',x:(21+2/60+9/3600)*304.87993518475554-6093.258229465326,y:17931.484226270088-(42+34/60+22/3600)*414.24810132431236};
const atlasAccess=new Map(),atlasTiles=new Map(),loadingAtlasTiles=new Set();
function siteCategory(kind){return Object.keys(SITE_TYPES).find(k=>SITE_TYPES[k].includes(kind));}
function isStation(kind){return SITE_TYPES.TRANSPORT.slice(0,2).includes(kind);}
function siteQuote(site){
 const cat=DEVELOPMENT_PROJECT_CATALOG.find(c=>c.type===siteCategory(site.kind));
 if(!cat)throw Error('Lloji i projektit mungon.');
 const weight=isStation(site.kind)?(site.level-1)/4:site.way?Math.min(1,site.length/15):.35;
 const scale=r=>r[0]+weight*(r[1]-r[0]);
 return {costM:+scale(cat.costRangeM).toFixed(2),weeks:Math.ceil(scale(cat.weeksRange))};
}

function inspectAtlasSite(el,host,event){
 const profile=host.querySelector('#atlasProfile'),c=atlasCamera('development'),svg=host.querySelector('.atlas-plot svg');
 const e=catalogEscape,select=host.querySelector('#atlasPlacement'),mode=select.value;
 if(el.dataset.site==='BKPR'){
  profile.innerHTML='<h3>Aeroporti Ndërkombëtar i Prishtinës</h3>'+airportMarkup(state)+works3DButton('BKPR')+'<button class="btn-top" onclick="switchMainTab(\'tab-transport\')">Transporti dhe flotat</button>';
  return;
 }
 let pt=settlementPoints().get(+el.dataset.place),way,xy;
 const chosen=state.developmentProjects.find(p=>p.id===el.dataset.site);
 if(chosen)pt=settlementPoints().get(chosen.site.place);
 if(el.dataset.way){
  way=el.dataset.way;
  const row=[...atlasTiles.values()].map(rows=>rows.find(r=>r[0]===way)).find(Boolean);
  if(!row)return;
  xy=row[3];
  const anchor=event.type==='click'?new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse()):new DOMPoint(xy[0]/100,xy[1]/100);
  const area=[...svg.querySelectorAll('path[data-area]')].find(path=>path.isPointInFill(anchor));
  if(!area)return showToast('Pika është jashtë kufijve të hartës.');
  const d=p=>Math.hypot(p.x-anchor.x,p.y-anchor.y);
  pt=[...settlementPoints().values()].filter(p=>p.city===area.dataset.area).sort((a,b)=>d(a)-d(b))[0];
 }
 if(!pt)return;
 c.currentPlace=null;
 atlasView().selected=pt.city;
 host.querySelector('[data-atlas-focus="city"]').value=pt.city;
 for(const area of svg.querySelectorAll('[data-area]'))area.classList.toggle('chosen',area.dataset.area===pt.city);
 c.access=null;
 svg.querySelector('[data-access-path]')?.remove();
 const projects=state.developmentProjects.filter(p=>p.site&&p.status!=='CANCELLED'&&(way?p.site.way===way:p.site.place===pt.id));
 profile.innerHTML='<h3>'+e(pt.name)+'</h3><p>'+e(railName(state,pt.city))+' · '+pt.lat.toFixed(4)+'°, '+pt.lon.toFixed(4)+'°</p><p>Lidhshmëria e komunës · '+e(state.municipalityProfiles[pt.city]?.connectivity??'—')+'/10</p>'+
 projects.map(p=>'<p>'+e(p.name)+' · '+e(stateDevelopmentStatus(p))+' · '+Math.round(p.progress||0)+'%</p>'+(p.status==='PROPOSED'?'<button class="btn-top" data-resume="'+e(p.id)+'">Hap draftin</button>':works3DButton(p.id))).join('');
 for(const b of profile.querySelectorAll('[data-resume]'))b.onclick=()=>openDevelopmentProjectModal(b.dataset.resume);
 function button(title,fn){const b=document.createElement('button');b.className='btn-top';b.type='button';b.textContent=title;b.onclick=fn;profile.append(b);}
 if(!way&&!chosen?.site.way&&mode!=='LINE'){
  const access=ATLAS_ACCESS[pt.id],note=document.createElement('p');profile.append(note);
  note.textContent=!access?'Lidhja me qendrën nuk u verifikua në ekstraktin rrugor.':access[0]===pt.id?'Qendër komunale':access[1].toFixed(1)+' km deri te '+settlementPoints().get(access[0]).name+' · afërsisht, në rrjetin OSM pa drejtimet e qarkullimit.';
  if(access?.[1]>0)button('Shfaq lidhjen ekzistuese',()=>{
   c.access=pt.id;
   const display=()=>{
    if(!svg.isConnected||c.access!==pt.id)return;
    const xy=atlasAccess.get(pt.city)[pt.id],xs=xy.filter((_,i)=>!(i%2)),ys=xy.filter((_,i)=>i%2);
    const dx=Math.max(...xs)-Math.min(...xs),dy=Math.max(...ys)-Math.min(...ys);
    Object.assign(c,{x:(Math.min(...xs)+dx/2)/100,y:(Math.min(...ys)+dy/2)/100,z:clamp(Math.min(42500/dx,46500/dy),3,36),roads:true});
    svg.setAttribute('viewBox',atlasBounds(c));svg.style.touchAction='none';
    host.querySelector('[data-overlay="roads"]').checked=true;
    paintAtlasSites(svg,c,host);
   };
   if(atlasAccess.has(pt.city))return display();
   const script=document.createElement('script');script.src='data/osm191/'+pt.city+'.js';
   script.onload=()=>{script.remove();display();};script.onerror=()=>{script.remove();showToast('Lidhja OSM nuk u ngarkua.');};document.head.append(script);
  });
 }
 if(way||chosen?.site.way){
  if(way){
   const note=document.createElement('p');note.textContent=el.getAttribute('aria-label')+' · '+wayKm(xy)+' km · Vendbanimi më i afërt në komunën e pikës së zgjedhur.';profile.append(note);
   if(!projects.length&&agendaExecutive())for(const kind of SITE_TYPES.ROAD.slice(1))button(kind,()=>startAtlasSite({place:pt.id,way,xy,length:wayKm(xy),level:1,kind}));
  }
 }else if(mode==='LINE'&&!chosen){
  c.route??=[];
  if(!c.route.includes(pt.id)&&c.route.length<8)c.route.push(pt.id);
  paintAtlasSites(svg,c,host);
  const ids=c.route.slice(),names=document.createElement('p');
  names.textContent=routePlaceNames(ids);profile.append(names);
  button('Pastro trasenë',()=>{c.route=[];paintAtlasSites(svg,c,host);profile.innerHTML='Zgjidh pikën e parë.';});
  if(ids.length>=2&&agendaExecutive()){
   const towns=settlementTrace(ids).map(p=>p.city);
   if(new Set(towns).size===1||towns.at(-1)!==towns[0])button('Rrugë',()=>openSettlementRoad({kind:towns[0]===towns.at(-1)?'LOCAL':'REGIONAL',ids}));
   if(towns.at(-1)!==towns[0])button('Autostradë',()=>{try{openSettlementTender(ids);}catch(err){showToast(err.message);}});
   for(const kind of ['BRIDGE','TUNNEL'])button(SETTLEMENT_ROAD_TYPES[kind],()=>openSettlementRoad({kind,ids}));
   if(ids.length<=4&&new Set(towns).size===ids.length)button('Hekurudhë',()=>{
    openRailPlanner(towns[0]);
    document.getElementById('railRef').value='CUSTOM';
    for(const [k,v] of Object.entries({Start:towns[0],End:towns.at(-1),Via:towns.length>2?towns[1]:'',Via2:towns.length===4?towns[2]:''}))document.getElementById('rail'+k).value=v;
    document.getElementById('railCustom').places=ids;
    railPreview();
   });
   else names.textContent+=' · Hekurudha kërkon 2–4 vendbanime në komuna të ndryshme.';
  }
 }else if(agendaExecutive()){
  const picker=select;c.currentPlace=pt.id;
  const options=document.createElement('div');profile.append(options);
  function showOptions(){
   options.replaceChildren();const kind=picker.value;if(!kind||kind==='LINE'){
    if(!kind)button('Zgjidh projektin',()=>{picker.scrollIntoView({block:'center'});picker.focus();});
    return;
   }
   const level=document.createElement('select');level.setAttribute('aria-label','Niveli i stacionit');level.className='btn-top';
   ['Bazik','I zgjeruar','Rajonal','I integruar','Multimodal'].forEach((name,i)=>level.add(new Option((i+1)+' · '+name,i+1)));
   if(isStation(kind))options.append(level);
   const quote=document.createElement('p'),go=document.createElement('button');go.type='button';go.className='btn-top';go.textContent='Hap projektin';
   options.append(quote,go);
   level.onchange=()=>{
    const s={place:pt.id,kind,level:+level.value},q=siteQuote(s);
    quote.textContent=q.costM+' M€ · '+q.weeks+' javë · vlerësim i simulimit'+(isStation(kind)?' · '+s.level+' platforma · '+(s.level*400)+' udhëtarë/ditë':'');
    go.disabled=projects.some(p=>siteKey(p.site)===siteKey(s));go.onclick=()=>startAtlasSite(s);
   };level.onchange();
  }showOptions();
 }
 button('Komuna',()=>atlasSelect(pt.city));
 if(innerWidth<800&&(mode!=='LINE'||c.route?.length>=2))profile.scrollIntoView({block:'nearest'});
}
function siteKey(s){return s.way?'osm:'+s.way:s.place+'|'+s.kind;}
function checkAtlasSite(s,mid,type){
 if(!s||(s.funds!==undefined&&!['budget','reserve'].includes(s.funds))||settlementPoints().get(s.place)?.city!==mid||siteCategory(s.kind)!==type||
 !Number.isInteger(s.level)||s.level<1||s.level>(isStation(s.kind)?5:1)||
 !!s.way!==SITE_TYPES.ROAD.slice(1).includes(s.kind))throw Error('Lokacioni ose lloji nuk përputhet me projektin.');
 if(s.way&&(!/^\d+_\d+_\d+$/.test(s.way)||!Array.isArray(s.xy)||s.xy.length<4||s.xy.length%2||s.xy.some(v=>!Number.isInteger(v)||v< -5000||v>65000)||s.length!==wayKm(s.xy)))throw Error('Segmenti rrugor nuk përputhet.');
}
function validateAtlasSites(st){
 const keys=new Set();
 for(const p of st.developmentProjects){
  if(p.site===undefined)continue;
  checkAtlasSite(p.site,p.municipalityId,p.type);
  if(p.status==='CANCELLED')continue;
  const k=siteKey(p.site);
  if(keys.has(k))throw Error('Dy projekte në të njëjtin lokacion.');
  keys.add(k);
 }
}
function readAtlasSite(draft,cat,mid,cost,weeks,forDraft){
 const s=draft?.site||document.getElementById('devProjDraftId')?.atlasSite;
 if(!s)return;
 checkAtlasSite(s,mid,cat.type);
 if(state.developmentProjects.some(p=>p!==draft&&p.site&&p.status!=='CANCELLED'&&siteKey(p.site)===siteKey(s)))throw Error('Ky investim ekziston në hartë.');
 const q=siteQuote(s);
 if(cost<q.costM||weeks<q.weeks)throw Error('Minimumi i simuluar për këtë lokacion është '+q.costM+' M€ dhe '+q.weeks+' javë.');
 const funds=document.getElementById('siteFunds')?.value||s.funds||'budget';
 if(funds==='budget'&&cost/1000>state.budgetTotalB&&!forDraft)throw Error('Arka nuk mjafton. Zgjidh përdorimin e rezervës ose ruaje si draft.');
 return {...s,funds};
}
function bindAtlasForm(s){
 document.getElementById('devProjDraftId').atlasSite=s;
 const funding=document.createElement('label');
 funding.textContent='Financimi · ';
 funding.innerHTML+='<select class="btn-top" id="siteFunds"><option value="budget">Vetëm arka publike</option><option value="reserve">Arka dhe rezerva për mungesën</option></select>';
 document.getElementById('devProjPreview').before(funding);
 funding.querySelector('select').value=s.funds||'budget';
 for(const id of ['devProjMuni','devProjType'])document.getElementById(id).disabled=true;
}
function startAtlasSite(s){
 const pt=settlementPoints().get(s.place),type=siteCategory(s.kind),q=siteQuote(s);
 if(!agendaExecutive()||openDevelopmentProjectModal()===false)return;
 const fields={Muni:pt.city,Type:type,Cost:q.costM,Weeks:q.weeks,Name:s.kind+' · '+pt.name+(isStation(s.kind)?' · Niveli '+s.level:''),Desc:s.way?'Segment ekzistues OSM '+s.way.split('_')[0]+' · '+s.length+' km':'Lokacion orientues në '+pt.name+' · buxheti publik'};
 for(const [key,value] of Object.entries(fields))document.getElementById('devProj'+key).value=value;
 bindAtlasForm(s);updateDevProjectPreview();
}
function wayKm(xy){
 let d=0;for(let i=2;i<xy.length;i+=2)d+=Math.hypot(xy[i]-xy[i-2],xy[i+1]-xy[i-1]);
 return +(d*.00268).toFixed(3);
}
function wayTrace(xy){
 let path='';for(let i=0;i<xy.length;i+=2)path+=(i?'L':'M')+xy[i]/100+','+xy[i+1]/100;
 return path;
}
function atlasSiteTools(){
 return '<input type="search" class="btn-top" id="atlasSearch" list="atlasMatches" aria-label="Kërko qytet ose fshat" placeholder="Qyteti ose fshati…" autocomplete="off"><datalist id="atlasMatches"></datalist><select aria-label="Vendos projekt në hartë" id="atlasPlacement" class="btn-top"><option value="">Shfleto hartën</option><option value="LINE">Vizato rrugë ose hekurudhë</option>'+
 Object.entries(SITE_TYPES).map(([type,names])=>'<optgroup label="'+catalogEscape(DEVELOPMENT_PROJECT_CATALOG.find(c=>c.type===type)?.name||type)+'">'+names.filter(n=>!SITE_TYPES.ROAD.slice(1).includes(n)).map(n=>'<option>'+n+'</option>').join('')+'</optgroup>').join('')+'</select><span id="atlasInstruction" role="status">Zmadho dhe prek emrin e vendbanimit ose një rrugë.</span>';
}
function bindAtlasSiteTools(host){
 const select=host.querySelector?.('#atlasPlacement');if(!select)return;
 const search=host.querySelector('#atlasSearch'),matches=host.querySelector('#atlasMatches');
 const view=atlasCamera('development');select.value=view.mode||'';
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 search.oninput=()=>{
  const q=fold(search.value.trim());matches.replaceChildren();if(q.length<2)return;
  for(const p of settlementPoints().values()){
   const label=p.name+' · '+railName(state,p.city);
   if(fold(label)===q){
    Object.assign(view,{x:p.x,y:p.y,z:24,labels:true,focus:p.id});
    renderMunicipalAtlas();
    const el=host.querySelector('[data-place="'+p.id+'"]');
    if(el)inspectAtlasSite(el,host,{type:'search'});return;
   }
   if(matches.children.length<20&&fold(p.name+' '+(p.alias||'')).includes(q))matches.append(new Option(label,label));
  }
 };
 select.onchange=()=>{
  view.mode=select.value;
  const retained=view.currentPlace;
  view.currentPlace=null;
  const c=atlasCamera('development');c.route=[];c.access=null;
  paintAtlasSites(host.querySelector('.atlas-plot svg'),c,host);
  host.querySelector('#atlasInstruction').textContent=select.value==='LINE'?'Prek emrat e vendbanimeve sipas radhës.':select.value?'Prek vendbanimin ku do të ndërtosh.':'Zmadho për vendbanimet.';
  if(c.z<4&&select.value)atlasSelect(atlasView().selected,null,true);
  const previous=retained&&host.querySelector('[data-place="'+retained+'"]');
  if(previous&&select.value!=='LINE')inspectAtlasSite(previous,host,{type:'choice'});
  const current=host.querySelector('#atlasPlacement');if(current)current.value=select.value;
 };
}
const atlasWayBounds=new WeakMap();
function atlasRoadBounds(xy){
 let box=atlasWayBounds.get(xy);
 if(!box){
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let i=0;i<xy.length;i+=2){l=Math.min(l,xy[i]);r=Math.max(r,xy[i]);t=Math.min(t,xy[i+1]);b=Math.max(b,xy[i+1]);}
  box={l:l/100,r:r/100,t:t/100,b:b/100};
  atlasWayBounds.set(xy,box);
 }
 return box;
}
function paintAtlasSites(svg,c,host){
 if(svg.classList?.contains('atlas-moving'))return;
 if(!svg.querySelector||!svg.getScreenCTM)return;
 const scale=svg.getScreenCTM()?.a;if(!scale)return;
 const far=c.z<2.9,visible=(x,y)=>Math.abs(x-c.x)<282/c.z&&Math.abs(y-c.y)<303/c.z;
 const labels=svg.querySelector('.atlas-labels');labels.style.display=far?'':'none';
 labels.setAttribute('aria-hidden',String(!far));
 for(const node of labels.querySelectorAll('text[data-place],text[data-seat]')){
  if(far&&node.dataset.seat){node.dataset.place=node.dataset.seat;delete node.dataset.seat;}
  if(!far&&node.dataset.place){node.dataset.seat=node.dataset.place;delete node.dataset.place;}
  node.setAttribute('tabindex',far?'0':'-1');
 }
 let places=svg.querySelector('.site-labels'),base=svg.querySelector('.site-network');
 if(!places){
  places=document.createElementNS(svg.namespaceURI,'g');places.setAttribute('class','site-labels');svg.append(places);
  base=document.createElementNS(svg.namespaceURI,'g');base.setAttribute('class','site-network');svg.firstElementChild.after(base);
 }
 const occupied=[],text=[],ways=[],pins=[],e=catalogEscape;
 if(!far&&c.labels)for(const p of (c.focus?[settlementPoints().get(c.focus),...[...settlementPoints().values()].filter(p=>p.id!==c.focus)]:settlementPoints().values())){
  if(!visible(p.x,p.y))continue;
  const w=(p.name.length*3.6+5)/scale;
  if(c.z<60&&occupied.some(a=>Math.abs(p.y-a.y)<16/scale&&Math.abs(p.x-a.x)<w+a.w))continue;
  occupied.push({x:p.x,y:p.y,w});
  text.push('<text data-place="'+p.id+'" tabindex="0" role="button" aria-label="'+e(p.name+' · '+railName(state,p.city))+'" x="'+p.x+'" y="'+p.y+'" text-anchor="middle" style="font:bold '+12/scale+'px system-ui;fill:white;stroke:#10253b;stroke-width:'+3/scale+';paint-order:stroke;cursor:pointer">'+e(p.name)+'</text>');
 }
 const visited=new Set();
 if(c.z>=6&&(c.roads||c.rail))for(const id of ATLAS_TILES){
  const [x,y]=id.split('_').map(Number);
  if(Math.abs(c.x-x*80-40)>40+280/c.z||Math.abs(c.y-y*80-40)>40+300/c.z)continue;
  if(!atlasTiles.has(id)){
   if(!loadingAtlasTiles.has(id)){
    loadingAtlasTiles.add(id);
    const script=document.createElement('script');script.src='data/osm191/'+id+'.js';
    script.onload=()=>{loadingAtlasTiles.delete(id);script.remove();if(svg.isConnected)paintAtlasSites(svg,c,host);else if(host.isConnected)renderMunicipalAtlas();};
    script.onerror=()=>{loadingAtlasTiles.delete(id);script.remove();if(svg.isConnected)host.querySelector('#atlasInstruction').textContent='Rrjeti OSM nuk u ngarkua. Provo sërish.';};
    document.head.append(script);
   }
   continue;
  }
  for(const [key,kind,name,xy] of atlasTiles.get(id)){
   const rail=kind==='rail',minor=/residential|living_street/.test(kind);
   if(visited.has(key)||(rail?!c.rail:!c.roads)||minor&&c.z<11)continue;
   visited.add(key);
   const {l,r,t,b}=atlasRoadBounds(xy);
   if(l>c.x+280/c.z||r<c.x-280/c.z||t>c.y+300/c.z||b<c.y-300/c.z)continue;
   ways.push('<path d="'+wayTrace(xy)+'" fill="none" stroke="'+(rail?'#d1b8f0':minor?'#aac1c6':'#ffe1a6')+'" stroke-width="'+(rail?2.4:minor?1.2:2)/scale+'" '+(rail?'stroke-dasharray="'+4/scale+' '+2/scale+'"':'data-way="'+key+'" style="cursor:pointer"')+' aria-label="'+e(name||kind)+' · OSM"/>');
  }
 }
 base.innerHTML=ways.join('');
 if(c.access&&c.roads){
  const pt=settlementPoints().get(c.access),xy=atlasAccess.get(pt.city)?.[pt.id];
  if(xy)pins.push('<path data-access-path="" d="'+wayTrace(xy)+'" fill="none" stroke="#87f2ff" stroke-width="'+3/scale+'" pointer-events="none"/>');
 }
 if(c.works&&visible(BKPR_POINT.x,BKPR_POINT.y))pins.push('<text x="'+BKPR_POINT.x+'" y="'+BKPR_POINT.y+'" data-site="BKPR" tabindex="0" role="button" aria-label="Aeroporti Adem Jashari" style="font:bold '+11/scale+'px system-ui;stroke:#11263a;stroke-width:'+3/scale+';paint-order:stroke;fill:#ffdc94;cursor:pointer">BKPR</text>');
 if(c.works)for(const p of state.developmentProjects){
  if(!p.site||p.status==='CANCELLED')continue;
  const pt=settlementPoints().get(p.site.place),attr=' data-site="'+e(p.id)+'" role="button" tabindex="0" style="cursor:pointer" aria-label="'+e(p.name)+'" ',color=roadPlanColor(p);
  pins.push(p.site.xy?'<path '+attr+'d="'+wayTrace(p.site.xy)+'" fill="none" stroke="'+color+'" stroke-width="'+4/scale+'"/>':'<rect '+attr+' x="'+(pt.x-4/scale)+'" y="'+(pt.y+3/scale)+'" width="'+8/scale+'" height="'+8/scale+'" fill="'+color+'" stroke="#14273c" stroke-width="'+1/scale+'"/>');
 }
 if(c.route?.length>1)pins.unshift('<polyline points="'+settlementTrace(c.route).map(p=>p.x+','+p.y).join(' ')+'" fill="none" stroke="#ffc463" stroke-width="'+2/scale+'" pointer-events="none"/>');
 places.innerHTML=text.join('')+pins.join('');
}

