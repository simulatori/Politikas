// Read-only orthographic viewer. Coordinates on the atlas are municipal anchors.
function worksSnapshot(st){
 const rows=[];
 for(const rec of stateDevelopmentRecords(st)){
  const {project:p,source,view,key}=rec,g=stateDevelopmentGroup(p);
  if(source==='sector-reform'||g==='CANCELLED'||g==='OTHER'&&!view)continue;
  const done=g==='COMPLETED',blocked=developmentBlocked(rec);
  const opening=rec.opening;
  const stage=blocked?'blocked':opening&&opening.status!=='OPERATIONAL'?'other':done?'done':view&&view.phase!=='BUILDING'?'other':'active';
  const ids=p.roadPlan?.ids||view?.r?.places||view?.p?.plan?.places||(p.site?[p.site.place]:null);
  let trace=ids?settlementTrace(ids):null;
  if(p.site?.xy)trace=Array.from({length:p.site.xy.length/2},(_,i)=>({city:p.municipalityId,x:p.site.xy[2*i]/100,y:p.site.xy[2*i+1]/100}));
  rows.push({key,title:p.title||p.name||'Projekt publik',osm:!!p.site?.way,level:p.site?.level,kind:p.site?.kind==='Aeroport i ri'?'airport':p.site?.way?"LOCAL":p.site&&isStation(p.site.kind)?(p.site.kind===SITE_TYPES.TRANSPORT[0]?"trainStation":"busStation"):p.roadPlan?.kind||source,area:p.roadPlan?[...new Set(trace.map(pt=>pt.city))]:rec.endpoints||[rec.municipalityId],
   stage,trace,
   label:opening?commissioningStatusLabel(opening):view?.label||stateDevelopmentStatus(p),color:view?.color||(blocked?'#ff7373':stage==='other'?'#bac9df':done?'#57dfae':'#ffb554'),
   percent:Number.isFinite(p.progress)?clamp(p.progress,0,100):done?100:null,
   reason:opening?.reason||view?.reason||p.delayReason||'',cost:Number.isFinite(p.costB)?p.costB:Number.isFinite(p.costM)?p.costM/1000:null});
 }
 const atlas=municipalAtlasData(st);
 for(const row of [...atlas.rows.values(),atlas.unplaced])for(const b of row.investors){
  if(b.status==='NEGOTIATING')continue;
  const terms=b.legacy?FDI_TYPES[b.type]:fdiBidderTerms(b),done=b.status==='COMPLETED';
  const elapsed=b.legacy?b.elapsed:b.executionElapsed,weeks=b.legacy?terms.weeks:terms.executionWeeks;
  const reason=b.legacy?'':investmentConstructionHold(st,b,terms);
  rows.push({key:'invest:'+b.id,title:b.legacy?terms.title:fdiBidderTitle(b),kind:'factory',area:[row.m?.id],
   stage:done?'done':reason?'blocked':'active',reason,
   label:done?'I realizuar':reason?'Pezulluar':'Në ndërtim',color:done?'#57dfae':reason?'#ff7373':'#ffb554',percent:done?100:weeks&&Number.isFinite(elapsed)?clamp(100*elapsed/weeks,0,100):null});
 }
 const airport=st.transportFleets?.airport;
 if(airport){
  const p=airport.project;
  const ctx=typeof Path2D==='function'?document.createElement('canvas').getContext('2d'):null;
  const mid=ctx&&Object.keys(MUNICIPALITY_SHAPES).find(id=>ctx.isPointInPath(new Path2D(MUNICIPALITY_SHAPES[id].path),BKPR_POINT.x,BKPR_POINT.y));
  rows.push({key:'BKPR',title:'Aeroporti Adem Jashari',kind:'airport',facilities:(airport.completed||[]).map(a=>a.facility),facility:p?.facility,area:[mid],trace:[{...BKPR_POINT,city:mid}],level:p?.target||airport.level,stage:p?'active':'done',percent:p?100*p.elapsed/p.weeks:100,color:p?'#ffb554':'#57dfae',label:p?(AIRPORT_WORKS[p.facility]?.name||'Zgjerim'):airportStage(st)===5?'Operim publik':'Koncesion',cost:p?.costB??null});
 }
 return rows.sort((a,b)=>(a.percent===100)-(b.percent===100));
}
function showWorks3D(key){
 if(document.getElementById('works3d'))return;
 const all=worksSnapshot(state),shapes=MUNICIPALITY_SHAPES;
 let items=all;
 const paths=Object.entries(shapes).map(([id,s])=>[id,new Path2D(s.path)]);
 const dialog=document.createElement('dialog');dialog.id='works3d';
 dialog.setAttribute('aria-labelledby','worksHeading');
 dialog.innerHTML=`<style>
 #works3d{width:min(1060px,96vw);max-width:96vw;max-height:94dvh;box-sizing:border-box;background:#0d1929;color:#f0f6ff;border:1px solid #405972;border-radius:16px;padding:0;margin:auto;overscroll-behavior:contain}
 #works3d::backdrop{background:#030914de}
 #works3d > .workspace-back{display:none}
 #works3d header,#works3d .w-bar{display:flex;align-items:center;gap:8px;padding:12px 16px;flex-wrap:wrap}
 #works3d header{justify-content:space-between;border-bottom:1px solid #294055}
 #works3d h2{font-size:18px;margin:0;color:#eef6ff}
 #works3d :is(button,select){background:#192d44;border:1px solid #405872;color:#f1f6ff;border-radius:9px;font:inherit;font-size:14px;padding:9px 12px;min-height:42px;cursor:pointer}
 #works3d button:is(:hover,[aria-pressed=true]){background:#7ce3c9;color:#081d26}
 #works3d button:disabled{opacity:.45;cursor:default}
 #works3d select{flex:1;min-width:150px;max-width:100%}
 #works3d .w-filters{display:flex;gap:8px;padding:0 16px 8px}
 #works3d .w-filters[hidden]{display:none}
 #works3d .w-filters select{min-width:0;flex:1 1 0;padding:6px;font-size:13px;min-height:38px;color:#aeefde}
 #works3d .w-stage{position:relative;background:radial-gradient(ellipse at 50% 47%,#26415b,#091624 80%)}
 #works3d canvas{display:block;width:100%;height:clamp(285px,54dvh,580px);touch-action:none;cursor:grab}
 #works3d canvas:active{cursor:grabbing}
 #works3d .w-tools{position:absolute;left:9px;top:9px;display:flex;gap:4px}
 #works3d .w-tools[hidden]{display:none}
 #works3d .w-tools button{min-height:38px;padding:7px 10px}
 #works3d .w-camera{position:absolute;right:10px;bottom:10px;display:flex;gap:4px}
 #works3d .w-camera button{min-width:42px;padding:7px;background:#0a192bea;color:white}
 #works3d .w-list{position:absolute;inset:auto 10px 10px;max-height:85%;overflow:auto;overscroll-behavior:contain;background:#0d1929;border:1px solid #405972;border-radius:12px;padding:10px;max-width:420px;margin:auto;box-shadow:0 8px 28px #02091599}
 #works3d .w-list div{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:-10px;background:#0d1929;padding:4px 0}
 #works3d .w-list [data-project]{display:block;width:100%;text-align:left;margin-top:6px;overflow-wrap:anywhere}
 #works3d .w-list small{display:block;margin-top:4px}
 #works3d .w-list button:hover small{color:inherit}
 #works3d footer{display:block;padding:12px 16px;font-size:14px}#works3d footer p{margin:5px 0;line-height:1.5}
 #works3d small{color:#aec5db;line-height:1.5}
 #works3d progress{width:100%;height:9px;display:block;margin:6px 0}
 @media(max-width:660px){#works3d select{order:3;flex-basis:100%}#works3d canvas{height:45dvh}#works3d :is(header,footer,.w-bar){padding:9px}}
 </style>
 <header><h2 id="worksHeading">Punimet në 3D</h2><button data-close>Mbyll ×</button></header>
 <div class="w-bar"><button data-mode="map">Harta</button><button data-mode="site">Kantieri</button><select aria-label="Zgjidh projektin"></select></div>
 <div class="w-filters"><select data-stage aria-label="Gjendja e punimeve"></select><select data-city aria-label="Komuna e projektit"></select></div>
 <div class="w-stage"><canvas tabindex="0" aria-label="Pamja 3D. Rrotullo me shigjeta, lëviz hartën me Shift dhe shigjeta. Zmadho me plus ose minus."></canvas>
 <div class="w-tools" role="group" aria-label="Veprimi gjatë tërheqjes"><button data-drag="move" aria-pressed="true">Zhvendos</button><button data-drag="rotate" aria-pressed="false">Rrotullo</button></div>
 <div class="w-camera"><button data-cam="left" aria-label="Rrotullo majtas">↶</button><button data-cam="right" aria-label="Rrotullo djathtas">↷</button><button data-cam="out" aria-label="Zvogëlo">−</button><button data-cam="in" aria-label="Zmadho">+</button><button data-cam="reset">Rikthe</button></div></div>
 <footer><div aria-live="polite"></div><small></small></footer>`;
 const find=s=>dialog.querySelector(s),canvas=find('canvas'),ctx=canvas.getContext('2d'),select=find('select');
 const list=document.createElement('section');
 list.className='w-list';list.hidden=true;find('.w-stage').append(list);
 if(!ctx)throw Error('Canvas unavailable');
 let selected=items.findIndex(r=>r.key===key),site=selected>=0;
 if(selected<0)selected=0;
 let yaw,pitch,zoom,frame,hits=[],mapCamera,panX=0,panY=0,rotate=false;
 const pointers=new Map();
 const city=id=>state.municipalities.find(m=>m.id===id)?.name;
 const byCity=new Map();
 const stageFilter=find('[data-stage]'),cityFilter=find('[data-city]');
 const stages={all:'Të gjitha',active:'Në ndërtim',blocked:'Të bllokuara',done:'Përfunduar',other:'Faza të tjera'};
 const inCity=(r,id)=>id==='all'||(id==='none'?!r.area.some(a=>shapes[a]):r.area.includes(id));
 cityFilter.add(new Option('Çdo komunë','all'));
 for(const m of state.municipalities.slice().sort((a,b)=>a.name.localeCompare(b.name,'sq'))){
  if(all.some(r=>inCity(r,m.id)))cityFilter.add(new Option(m.name,m.id));
 }
 if(all.some(r=>inCity(r,'none')))cityFilter.add(new Option('Pa komunë','none'));
 function filterWorks(){
  const current=items[selected],local=all.filter(r=>inCity(r,cityFilter.value));
  const stage=stageFilter.value||'all';
  stageFilter.replaceChildren();
  for(const [id,label] of Object.entries(stages)){
   const count=id==='all'?local.length:local.filter(r=>r.stage===id).length;
   const option=new Option(label+' ('+count+')',id);
   option.disabled=!count&&id!=='all'&&id!==stage;stageFilter.add(option);
  }
  stageFilter.value=stage;
  items=local.filter(r=>stageFilter.value==='all'||r.stage===stageFilter.value);
  selected=Math.max(0,items.indexOf(current));
  byCity.clear();hits=[];select.replaceChildren();
  items.forEach((r,i)=>{
   select.add(new Option(r.title+' · '+(r.percent===null?r.label:Math.round(r.percent)+'%'),i));
   for(const id of new Set(r.area)){
    if(!shapes[id])continue;
    if(!byCity.has(id))byCity.set(id,[]);
    byCity.get(id).push(i);
   }
  });
  if(!items.length)select.add(new Option(all.length?'Asnjë projekt me këta filtra':'Nuk ka punime të regjistruara'));
  select.disabled=find('[data-mode="site"]').disabled=!items.length;
 }
 filterWorks();
 stageFilter.onchange=cityFilter.onchange=()=>{filterWorks();changeView(false);};
 function dismissList(){
  list.hidden=true;list.replaceChildren();
 }
 function changeView(next,index=selected){
  if(!site)mapCamera={yaw,pitch,zoom,panX,panY};
  selected=index;site=next;dismissList();update();
  if(!site&&mapCamera)({yaw,pitch,zoom,panX,panY}=mapCamera);
 }
 function openPin(id){
  const group=byCity.get(id);
  if(group.length===1){changeView(true,group[0]);return;}
  const header=document.createElement('div'),title=document.createElement('strong'),close=document.createElement('button');
  title.textContent=city(id)+' · '+group.length+' projekte';
  close.textContent='Kthehu';close.onclick=()=>{dismissList();canvas.focus();};
  header.append(title,close);list.replaceChildren(header);
  for(const i of group){
   const r=items[i],button=document.createElement('button'),detail=document.createElement('small');
   button.dataset.project=i;button.textContent=r.title;
   detail.textContent=r.label+(r.percent===null?'':' · '+Math.round(r.percent)+'%');
   button.append(detail);button.onclick=()=>{changeView(true,i);canvas.focus();};list.append(button);
  }
  list.hidden=false;list.scrollTop=0;close.focus({preventScroll:true});
 }
 dialog.oncancel=e=>{if(!list.hidden){e.preventDefault();dismissList();canvas.focus();}};
 function reset(){yaw=site?-.58:0;pitch=site?.55:.91;zoom=1;panX=panY=0;pointers.clear();paint();}
 function update(){
  const r=items[selected],info=find('footer div');
  select.selectedIndex=selected;
  find('.w-tools').hidden=site;
  find('.w-filters').hidden=site||!all.length;
  for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String((b.dataset.mode==='site')===site));
  info.replaceChildren();
  if(r){
   const title=document.createElement('b');title.textContent=r.title;info.append(title);
   const desc=document.createElement('p');desc.style.color=r.color;
   desc.textContent=[r.trace?.[0]?.name||'',r.area.map(city).filter(Boolean).join(' – ')||'Pa komunë të caktuar',r.label,r.percent===null?'':Math.round(r.percent)+'%',Number.isFinite(r.cost)?enterpriseMoney(r.cost):''].filter(Boolean).join(' · ');info.append(desc);
   if(r.percent!==null){const bar=document.createElement('progress');bar.max=100;bar.value=r.percent;bar.style.accentColor=r.color;bar.setAttribute('aria-label','Ecuria e punimeve');info.append(bar);}
   if(r.reason)info.append(document.createTextNode(r.reason));
  }else info.textContent=all.length?'Ndrysho komunën ose zgjidh “Të gjitha” për të parë punimet.':'Nis një projekt për ta parë kantierin në këtë hartë.';
  find('footer small').textContent=site?'Model ilustrues sipas progresit të lojës. Tërhiq për ta rrotulluar.':'Prek një pikë për të parë punimet. Numri tregon sa projekte ka në komunë. Linjat mes komunave janë skematike.';
  reset();
 }
 function paint(){if(!frame)frame=requestAnimationFrame(draw);}
 function draw(){
  frame=0;if(!dialog.open)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),u=Math.cos(pitch);
  const scale=zoom*(site?Math.min(w/24,h/20):Math.min(w/730,h/(700*v+50)));
  panX=clamp(panX,-scale*280,scale*280);
  panY=clamp(panY,-scale*300*v,scale*300*v);
  const ox=w/2+panX,oy=site?h*.57:h*.47+panY;
  const point=(x,y,z)=>[ox+(x*c-y*s)*scale,oy+((x*s+y*c)*v-z*u)*scale];
  hits=[];
  if(site){
   const row=items[selected],anchor=row.trace?.[0];
   drawWorksite(ctx,row,point,c,s,v,u);
   if(anchor){
    // North-up locator uses the exact same projection and vertices as the 2D selection.
    const size=Math.min(156,w*.32,h*.38),left=w-size-10,top=10;
    const xs=row.trace.map(p=>p.x),ys=row.trace.map(p=>p.y);
    const minX=Math.min(...xs),minY=Math.min(...ys),dx=Math.max(...xs)-minX,dy=Math.max(...ys)-minY,k=(size-20)/Math.max(dx,dy,38);
    ctx.save();ctx.beginPath();ctx.rect(left,top,size,size);ctx.clip();ctx.fillStyle='#0e2134';ctx.fillRect(left,top,size,size);
    ctx.translate(left+size/2,top+size/2);ctx.scale(k,k);ctx.translate(-minX-dx/2,-minY-dy/2);
    for(const [id,path] of paths){ctx.fillStyle=row.area.includes(id)?'#36697b':'#233e52';ctx.fill(path);ctx.strokeStyle='#7590a0';ctx.lineWidth=.6/k;ctx.stroke(path);}
    if(!row.nearby||row.nearby.tiles!==atlasTiles.size){
     const lines=[];
     for(const rows of atlasTiles.values())for(const [,kind,,xy] of rows){
     if(Math.abs(xy[0]/100-minX-dx/2)>size/k||Math.abs(xy[1]/100-minY-dy/2)>size/k)continue;
     lines.push([kind,new Path2D(wayTrace(xy))]);
     }
     row.nearby={tiles:atlasTiles.size,lines};
    }
    for(const [kind,path] of row.nearby.lines){ctx.strokeStyle=kind==='rail'?'#c4a2e4':'#748f99';ctx.lineWidth=.6/k;ctx.stroke(path);}
    ctx.beginPath();row.trace.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=row.color;ctx.lineWidth=3/k;ctx.stroke();
    ctx.fillStyle='#ffdc8b';ctx.beginPath();ctx.arc(anchor.x,anchor.y,4/k,0,Math.PI*2);ctx.fill();ctx.restore();
   }
   return;
  }
  ctx.save();ctx.translate(ox,oy);ctx.transform(c*scale,s*v*scale,-s*scale,c*v*scale,0,0);ctx.translate(-280,-300);
  const project=items[selected];
  for(let level=3;level>=0;level--){
   ctx.save();ctx.translate(s*level*5,c*level*5);
   for(const [id,path] of paths){
    ctx.fillStyle=level?'#112a41':project?.area.includes(id)?'#5287a2':'#305770';ctx.fill(path);
    if(!level){ctx.strokeStyle='#80a8bb';ctx.lineWidth=1/scale;ctx.stroke(path);}
   }ctx.restore();
  }ctx.restore();
  ctx.lineJoin=ctx.lineCap='round';
  for(const i of [...items.keys()].sort((a,b)=>(a===selected)-(b===selected))){
   const r=items[i],active=i===selected;
   const anchors=(r.trace||r.area.map(id=>shapes[id]).filter(Boolean)).map(p=>({xy:point(p.x-280,p.y-300,0)}));
   if(anchors.length>1){
    ctx.beginPath();anchors.forEach(({xy},j)=>j?ctx.lineTo(...xy):ctx.moveTo(...xy));ctx.lineWidth=active?6:3;ctx.strokeStyle=r.color;ctx.stroke();
   }
  }
  for(const [id,group] of byCity){
   const active=group.includes(selected),r=items[active?selected:group[0]];
   const anchor=r.trace?.find(p=>p.city===id)||shapes[id];
   const [x,y]=point(anchor.x-280,anchor.y-300,0);
   const top=y-22,radius=group.length>1?12:active?7:5;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,top);ctx.strokeStyle=r.color;ctx.lineWidth=3;ctx.stroke();
   ctx.beginPath();ctx.arc(x,top,radius,0,Math.PI*2);ctx.fillStyle=r.color;ctx.fill();ctx.strokeStyle='#101e30';ctx.lineWidth=2;ctx.stroke();
   ctx.textAlign='center';
   if(group.length>1){ctx.font='bold 12px system-ui';ctx.fillStyle='#071827';ctx.fillText(group.length,x,top+4,20);}
   hits.push({x,y:top,id,active,radius});
  }
  ctx.font='bold 13px system-ui';ctx.fillStyle='#fff';ctx.lineWidth=4;
  const labels=[];
  for(const pin of hits.filter(p=>p.active)){
   if(pin.x<0||pin.x>w||pin.y>h)continue;
   const name=city(pin.id),half=ctx.measureText(name).width/2+4;
   const x=clamp(pin.x,half,w-half),y=pin.y-pin.radius-6;
   if(y<14||hits.some(p=>p!==pin&&Math.abs(p.x-x)<half+p.radius&&Math.abs(p.y-y+5)<8+p.radius)
    ||labels.some(l=>Math.abs(l.x-x)<l.half+half&&Math.abs(l.y-y)<16))continue;
   ctx.strokeText(name,x,y);ctx.fillText(name,x,y);labels.push({x,y,half});
  }
 }
 function adjust(dx,dy,factor=1,anchorX=0,anchorY=0){
  yaw+=dx;pitch=clamp(pitch+dy,.24,1.43);
  const next=clamp(zoom*factor,.55,3);
  if(!site&&next!==zoom){
   panX=anchorX+(panX-anchorX)*next/zoom;
   panY=anchorY+(panY-anchorY)*next/zoom;
  }
  zoom=next;paint();
 }
 function zoomAt(x,y,factor){
  const rect=canvas.getBoundingClientRect();
  adjust(0,0,factor,x-rect.left-rect.width/2,y-rect.top-rect.height*.47);
 }
 function camera(cmd){if(cmd==='reset')reset();else adjust(cmd==='left'?-.33:cmd==='right'?.33:0,cmd==='up'?.12:cmd==='down'?-.12:0,cmd==='in'?1.2:cmd==='out'?1/1.2:1);}
 find('[data-close]').onclick=()=>dialog.close();
 select.onchange=()=>changeView(true,select.selectedIndex);
 for(const b of dialog.querySelectorAll('[data-mode]'))b.onclick=()=>changeView(b.dataset.mode==='site');
 for(const b of dialog.querySelectorAll('[data-cam]'))b.onclick=()=>camera(b.dataset.cam);
 for(const b of dialog.querySelectorAll('[data-drag]'))b.onclick=()=>{
  rotate=b.dataset.drag==='rotate';
  for(const option of dialog.querySelectorAll('[data-drag]'))option.setAttribute('aria-pressed',String(option===b));
 };
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  dismissList();canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:false});
  if(pointers.size===2)for(const p of pointers.values())p.moved=true;
 };
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!p.moved&&Math.hypot(dx,dy)<6)return;
  p.moved=true;
  if(pointers.size===2){
   const other=[...pointers.values()].find(q=>q!==p);
   const before=Math.max(8,Math.hypot(p.x-other.x,p.y-other.y));
   const after=Math.max(8,Math.hypot(e.clientX-other.x,e.clientY-other.y));
   zoomAt((p.x+other.x)/2,(p.y+other.y)/2,after/before);
   if(!site){panX+=dx/2;panY+=dy/2;}
  }else if(site||rotate)adjust(dx*.009,dy*.006);
  else{panX+=dx;panY+=dy;paint();}
  p.x=e.clientX;p.y=e.clientY;
 };
 canvas.onpointerup=e=>{
  const p=pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if(p&&!p.moved&&!site){
   const rect=canvas.getBoundingClientRect();
   let nearest=19,hit;
   for(const p of hits){
    const distance=Math.hypot(e.clientX-rect.left-p.x,e.clientY-rect.top-p.y);
    if(distance<nearest){nearest=distance;hit=p;}
   }
   if(hit)openPin(hit.id);
  }
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.1:1/1.1);};
 canvas.onkeydown=e=>{
  const cmd={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','-':'out',Home:'reset'}[e.key];
  if(!cmd)return;
  e.preventDefault();
  if(!site&&e.shiftKey&&e.key.startsWith('Arrow')){
   panX+=cmd==='left'?-32:cmd==='right'?32:0;
   panY+=cmd==='up'?-32:cmd==='down'?32:0;
   paint();
  }else camera(cmd);
 };
 const observer=new ResizeObserver(paint);
 dialog.onclose=()=>{observer.disconnect();cancelAnimationFrame(frame);dialog.remove();};
 document.body.append(dialog);dialog.showModal();observer.observe(canvas);update();
}

// Flat-shaded, depth-sorted mesh. No frame loop while the camera is stationary.
function drawWorksite(ctx,r,project,c,s,v,u){
 const faces=[],progress=(r.percent??0)/100,road=['highway','REGIONAL','LOCAL'].includes(r.kind),rail=r.kind==='rail';
 const industrial=r.kind==='factory'||/fabrik|energji|industrial/i.test(r.title);
 const hospital=/spital|shëndet|mjekës|ambulanc/i.test(r.title);
 const asphalt='#465669',sand='#ceab75',yellow='#ffbc39',white='#e6eced',steel='#637b91',dark='#243346';
 function face(points,color,shade,layer){
  const depth=points.reduce((n,[x,y,z])=>n+(x*s+y*c)*u+z*v,0)/points.length;
  faces.push({points:points.map(p=>project(...p)),color,shade,order:layer*100+depth});
 }
 let ground=0;
 function box(x,y,z,w,d,h,color,layer=0){
  z+=ground;
  if(w<=0||d<=0||h<0)return;
  const a=x-w/2,b=x+w/2,l=y-d/2,t=y+d/2,X=s>0?b:a,Y=c>0?t:l,k=z+h;
  if(h){
   face([[X,l,z],[X,t,z],[X,t,k],[X,l,k]],color,.34,layer);
   face([[a,Y,z],[b,Y,z],[b,Y,k],[a,Y,k]],color,.16,layer);
  }
  face([[a,l,k],[a,t,k],[b,t,k],[b,l,k]],color,0,layer);
 }
 function tree(x,y,h){
  box(x,y,0,.18,.18,h*.55,'#826347');
  box(x,y,h*.4,.88,.88,h*.5,'#35946e');
  box(x,y,h*.86,.53,.53,h*.28,'#6db57d');
 }
 function truck(x,y){
  for(const i of [-.59,.59])for(const j of [-.41,.41])box(x+i,y+j,.02,.39,.26,.42,dark,2);
  box(x,y,.34,2,.94,.18,steel,3);
  box(x-.36,y,.52,1.27,1.02,.47,yellow,4);
  box(x-.36,y,1,1.08,.84,.06,'#936443',5);
  box(x+.63,y,.52,.64,.97,.78,'#ef7739',4);
  box(x+.64,y,.91,.68,.99,.32,'#22415b',5);
  box(x+.64,y,1.23,.7,1,.08,white,6);
 }
 function crane(x,y){
  box(x,y,0,1.25,1.25,.3,steel,1);
  for(const i of [-.24,.24])for(const j of [-.24,.24])box(x+i,y+j,.3,.095,.095,7,yellow,2);
  for(let z=.45;z<7.3;z+=.65)box(x,y,z,.56,.56,.1,yellow,3);
  box(x,y,7.25,.8,.8,.35,yellow,4);
  box(x-2.35,y,7.6,8.9,.42,.34,yellow,5);
  box(x+1.5,y,7.18,1,.64,.69,steel,6);
  box(x-.7,y,6.7,.66,.71,.89,white,5);
  box(x-.7,y,6.96,.68,.74,.48,'#255575',6);
  box(x-4,y,5.45,.05,.05,2.16,dark,6);
  box(x-4,y,5.2,.27,.27,.28,yellow,6);
 }
 box(0,0,-.85,18,12,.8,'#466762',-5);
 box(0,0,-.05,18,12,.05,'#73996e',-4);
 for(const x of [-7.9,-6.55,-4,1,7,8.2])tree(x,-5.25,1.3+(x*x%1));
 if(r.osm){
  // Keep the surveyed bends. A minimum visual width keeps long segments legible.
  const xs=r.trace.map(p=>p.x),ys=r.trace.map(p=>p.y);
  const l=Math.min(...xs),t=Math.min(...ys),dx=Math.max(...xs)-l,dy=Math.max(...ys)-t;
  const k=Math.min(15/(dx||.001),9/(dy||.001)),pts=r.trace.map(p=>[(p.x-l-dx/2)*k,(p.y-t-dy/2)*k]);
  const distance=i=>Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  let length=0;for(let i=1;i<pts.length;i++)length+=distance(i);
  let cursor=0;
  const width=clamp(.013*k,.34,1.12);
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[X,Y]=pts[i],d=distance(i);
   if(!d)continue;
   const vx=(X-x)/d,vy=(Y-y)/d;
   const vtx=(along,side,h)=>[x+vx*along-vy*side,y+vy*along+vx*side,h];
   function strip(from,to,side,w,z,color,order){
    if(to>from)face([vtx(from,side-w,z),vtx(to,side-w,z),vtx(to,side+w,z),vtx(from,side+w,z)],color,0,order);
   }
   const laid=clamp(length*progress-cursor,0,d);
   strip(-.05,d+.05,0,width*1.22,.05,sand,-2);
   strip(0,d,0,width,.08,'#818581',-1);
   strip(0,laid,0,width,.1,asphalt,0);
   for(const side of [-1,1])strip(0,laid,width*.9*side,width*.024,.11,white,1);
   for(let j=Math.floor(cursor);j<cursor+laid;j++)strip(Math.max(0,j-cursor),Math.min(laid,j+.52-cursor),0,width*.024,.12,white,1);
   if(laid<d&&cursor<=length*progress)truck(x+vx*laid,y+vy*laid);
   cursor+=d;
  }
 }else if(r.kind==='airport'){
  const level=r.level||1;
  const built=id=>r.facilities?.includes(id)?1:r.facility===id?progress:0;
  const runway=15+3*built('runway');
  box(0,3,0,runway,2,.09,asphalt,-2);
  for(let x=-runway/2+.2;x<runway/2-.3;x++)box(x,3,.1,.52,.055,.01,white,-1);
  for(const y of [2.12,3.88])for(let x=-runway/2;x<=runway/2;x+=.8)box(x,y,.1,.07,.07,.04,'#ffe5ac',0);
  box(0,-.5,0,16,4,.08,steel,-1);
  box(-3,-3,.1,7,2.4,1.6,'#39778e',1);box(-3,-3,1.7,7.5,2.7,.2,white,2);
  for(let x=-6;x<=0;x+=1.2)box(x,-1.35,.1,.55,1.65,.9,'#b6c3ce',2);
  box(6,-3,0,.6,.6,3.6,white,2);box(6,-3,3.6,1.35,1.35,.7,'#415976',3);
  if(built('cargo'))box(-5,5,.05,5,1.6,1.5*built('cargo'),'#b7ada2',2);
  if(built('equipment'))for(let j=0;j<3;j++)box(2+j*1.3,0,.1,.95,.55,.65*built('equipment'),yellow,2);
  for(let i=2;i<=level;i++){const p=i===level&&!r.facility?progress:1;box(1.6+2*(i-2),-3,.1,1.95,2.4,1.6*p,i===2?'#38768a':'#a8a399',1);if(p>.85)box(1.6+2*(i-2),-3,1.7,2,2.65,.16,white,2);}
 }else if(['trainStation','busStation'].includes(r.kind)){
  const train=r.kind==='trainStation',n=r.level,len=7+1.8*n;
  const foundation=clamp(progress*4,0,1),shell=clamp((progress-.2)*2.5,0,1);
  box(0,-3,0,len*foundation,3,.2,sand,-2);
  for(let j=0;j<n;j++){
   const y=-.6+j*1.25,span=16*clamp(progress*2.6-.18*j,0,1),x=-8+span/2;
   box(x,y,0,span,1.2,.08,train?'#999891':asphalt,-2);
   if(train){
    for(let k=0;k<span;k+=.5)box(k-8,y,.08,.12,.75,.05,'#69574b',-1);
    for(const offset of [-.23,.23])box(x,y+offset,.13,span,.055,.07,steel,0);
   }else for(let k=0;k<span;k+=2)box(k-8,y-.4,.08,.95,.06,0,white,-1);
   if(progress>.55){
    box(x,y+.52,.08,span,.32,.2,white,1);
    for(let k=-6;k<=6;k+=3)box(k,y+.52,.28,.08,.08,1.05,steel,2);
    if(progress>.75)box(0,y+.52,1.33,len*.85,.68,.09,'#3b6880',3);
   }
  }
  if(shell){
   const w=len*.62,h=shell*(n>=3?2.3:1.45);
   box(0,-3,.2,w,2,h,'#45708a',2);
   for(let i=0;i<=n+2;i++)box(-w/2+w*i/(n+2),-1.97,.2,.1,.13,h,white,3);
   if(n>=2)box(-w/2-1,-3,.2,1.9,2,h*.7,'#bcc4c6',2);
   if(n>=3)box(0,-3,.2+h/2,w+.15,2.2,.12,white,4);
   if(n>=4)box(w/2+1,-3,.2,1.8,2,h*1.4,steel,3);
   if(n===5&&progress>.85){box(0,1,2.6,1.1,7,.55,'#83afba',5);for(const y of [0,4])box(0,y,.1,.38,.38,2.5,white,4);}
   if(progress>.8)box(0,-3,h+.2,w+.6,2.8,.15,white,5);
  }
  if(progress<.8)crane(-7,3);
 }else if(r.kind==='BRIDGE'){
  box(0,0,0,11,12,.08,'#317e9a',-3);
  for(const x of [-7.25,7.25]){
   box(x,0,0,3.5,8,2.1,sand,-2);
   box(x,0,2.1,3.5,3.8,.14,asphalt,-1);
  }
  for(let i=0;i<4;i++){
   const part=clamp(progress*3-i*.36,0,1);
   if(part)box(-4.5+3*i,0,.08,.68,3.2,1.9*part,white,0);
  }
  const span=11*clamp((progress-.38)/.62,0,1),mid=-5.5+span/2;
  box(mid,0,1.96,span,4,.28,steel,1);
  box(mid,0,2.24,span,3.75,.05,asphalt,2);
  for(const y of [-1.9,1.9])box(mid,y,2.24,span,.14,.36,white,3);
  if(progress<1){ground=2.1;crane(6.3,-2.9);ground=2.24;truck(-7,0);ground=0;}
 }else if(r.kind==='TUNNEL'){
  box(0,0,0,18,4.6,.09,sand,-3);
  box(-9+9*progress,0,.09,18*progress,4,.12,asphalt,-2);
  for(let i=0;i<10;i++){
   const x=i-4.5;
   for(const side of [-1,1]){
    box(x,side*3.25,0,1,2.25,3.3,'#7c8b81',0);
    box(x,side*4.95,0,1,1.2,1.8,'#638365',0);
   }
   if(i>=progress*10)box(x,0,0,1,4.3,3.3,'#856751',0);
   if(i===0||i===9){
    for(const y of [-2.28,2.28])box(x,y,0,1.1,.42,3.4,white,1);
    box(x,0,3.28,1.1,5,.44,white,2);
   }else if(i%2===0)box(x,0,3.28,.35,4.6,.26,steel,1);
  }
  if(progress<1)truck(-7,0);
 }else if(rail||road){
  const width=rail?3.2:r.kind==='LOCAL'?2.6:r.kind==='REGIONAL'?4:6;
  box(0,0,0,18,width+.6,.08,sand,-3);
  const span=18*progress,mid=-9+span/2;
  box(mid,0,.08,span,width,.09,rail?'#859098':asphalt,-2);
  if(rail){
   for(let x=-8.8;x< -9+span;x+=.5)box(x,0,.17,.18,2.6,.08,'#634e49',-1);
   for(const y of [-.85,.85])box(mid,y,.25,span,.13,.15,'#c7d5df',0);
   if(progress>.55){
    box(-3,-2.55,0,7,1.45,.55,'#b4bfc4',0);
    for(let i=0;i<3;i++)box(-5.5+i*2.5,-2.7,.55,.15,.15,1.8,steel,1);
    box(-3,-2.65,2.35,7,1.6,.15,'#518abd',2);
   }
  }else if(r.kind!=='highway'){
   for(const side of [-1,1])box(mid,side*(width/2-.12),.18,span,.075,0,white,-1);
   for(const side of [-1,1]){
    box(mid,side*(width/2+.2),.09,span,.38,.16,'#abb5b5',0);
    if(progress>.8)for(let x=-8;x< -9+span;x+=4){
     box(x,side*(width/2+.23),.25,.06,.06,1.55,steel,1);
     box(x,side*(width/2+.02),1.8,.12,.47,.06,'#f9e2ad',2);
    }
   }
   for(let x=-9;x< -9+span-.6;x+=1.1)box(x+.3,0,.18,.6,.08,0,white,-1);
  }else{
   for(const y of [-2.78,2.78])box(mid,y,.18,span,.075,0,white,-1);
   for(let x=-9;x< -9+span-.6;x+=1.1)for(const y of [-1.5,1.5])box(x+.3,y,.18,.6,.08,0,white,-1);
   box(mid,0,.18,span,.26,.25,'#c3cccf',0);
  }
  if(progress<1){
   for(let j=0;j<6;j++){
    const x=Math.min(8.4,span-8.6),y=(j-2.5)*width/6;
    box(x,y,.18,.25,.25,.35,'#ff762a',1);box(x,y,.53,.15,.15,.11,white,2);
   }
   truck(clamp(span-9,-7,7),4.35);
  }
 }else{
  box(0,0,0,14,8.4,.06,progress<1?sand:'#b2bfbd',-3);
  box(0,5,0,18,1.65,.05,asphalt,-2);
  const floors=industrial?1:3;
  for(let i=0;i<6;i++){
   const x=-5+i*1.65;
   box(x,0,.06,1.64,5,.23,'#acada5',-1);
   for(let j=0;j<floors;j++){
    const z=.29+j*1.55,part=clamp(progress*floors*6-j*6-i,0,1),height=industrial?3.5:1.55;
    if(!part)continue;
    for(const y of [-2.3,2.3])box(x-.68,y,z,.22,.22,height*part,steel,j*3);
    if(part>.45){
     box(x,0,z,1.62,4.8,height*.94,industrial?'#9ebacc':white,j*3);
     for(const side of [-1,1])box(x,side*2.41,z+.37,1.18,.08,industrial?2.28:.85,industrial?'#4c6273':'#2d6584',j*3+1);
     if(part===1)box(x,0,z+height-.1,1.66,5.1,.12,j===floors-1?'#4d697e':'#d1d9d9',j*3+2);
    }
   }
  }
  if(progress===1){
   box(-.9,2.64,.27,2,.62,1.45,dark,10);
   box(-.9,2.84,1.72,2.5,1.45,.18,hospital?'#da494b':'#4684c0',11);
   if(hospital){box(-.9,2.52,3.1,.35,.1,1.1,'#dd3b42',11);box(-.9,2.52,3.48,1.1,.1,.35,'#dd3b42',11);}
   if(industrial)for(let i=0;i<2;i++){box(5+i,-1,0,.68,.68,5.6,steel);box(5+i,-1,5.6,.68,.68,.6,'#c95345');}
   for(const x of [-7.8,6.3,7.8])tree(x,3.3,2);
  }else{
   crane(5.75,-2.8);truck(4.25,3.48);
   for(let i=0;i<4;i++)box(-5.4,3.5,.06+i*.16,2.1,.74,.12,'#b47943',1);
  }
 }
 for(const f of faces.sort((a,b)=>a.order-b.order)){
  ctx.beginPath();f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  ctx.fillStyle=f.color;ctx.fill();
  if(f.shade){ctx.fillStyle='rgba(4,17,40,'+f.shade+')';ctx.fill();}
  ctx.strokeStyle='#0e213220';ctx.lineWidth=.6;ctx.stroke();
 }
}
