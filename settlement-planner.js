// Loaded only when the player opens the territorial route editor.
function showSettlementPlanner(initial=[],kind='HIGHWAY'){
 if(document.getElementById('settlementPlanner'))return;
 const host=document.createElement('dialog');host.id='settlementPlanner';
 host.setAttribute('aria-labelledby','settlementTitle');
 host.innerHTML=`<style>
 #settlementPlanner{background:#0d1a2a;color:#eef6ff;padding:0;border:1px solid #375064;border-radius:16px;width:min(1100px,96vw);max-width:96vw;max-height:94dvh;margin:auto;overscroll-behavior:contain}
 #settlementPlanner::backdrop{background:#020b16df}
 #settlementPlanner *{box-sizing:border-box}
 #settlementPlanner>.workspace-back{display:none}
 #settlementPlanner .sp-head,#settlementPlanner .sp-controls{display:flex;gap:6px;align-items:center}
 #settlementPlanner .sp-head{justify-content:space-between;padding:12px 16px;border-bottom:1px solid #294055}
 #settlementPlanner h2{font-size:18px;color:inherit;margin:0}
 #settlementPlanner .sp-body{display:grid;grid-template-columns:minmax(0,1fr) 340px}
 #settlementPlanner .sp-map{position:relative;background:radial-gradient(#193954,#081322);min-height:0}
 #settlementPlanner canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
 #settlementPlanner .sp-controls{position:absolute;bottom:10px;left:10px}
 #settlementPlanner :is(input,select,button){font:inherit;font-size:14px;border:1px solid #415971;background:#172e45;color:#f2f8ff;border-radius:8px;padding:9px;min-height:40px;min-width:0}
 #settlementPlanner :is(input,select){width:100%}
 #settlementPlanner button{cursor:pointer}
 #settlementPlanner button:hover{border-color:#62dfca}
 #settlementPlanner button:disabled{opacity:.52;cursor:default}
 #settlementPlanner .sp-controls button{min-width:40px}
 #settlementPlanner .sp-side{padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}
 #settlementPlanner small,#settlementPlanner .sp-count{color:#b4cade;font-size:12px;line-height:1.5}
 #settlementPlanner .sp-results,#settlementPlanner .sp-stops{overflow:auto;overscroll-behavior:contain}
 #settlementPlanner .sp-results{height:clamp(106px,22vh,210px)}
 #settlementPlanner .sp-stops{max-height:150px}
 #settlementPlanner .sp-side button{width:100%;text-align:left;overflow-wrap:anywhere}
 #settlementPlanner .sp-results button,#settlementPlanner .sp-stops button{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px}
 #settlementPlanner .sp-results button{background:#102339}
 #settlementPlanner .sp-stops button{color:#ffdc91}
 #settlementPlanner .sp-side [data-submit]{background:#6bd9c2;color:#09222c;font-weight:700;text-align:center}
 #settlementPlanner .sp-quote{font-size:14px;line-height:1.45;color:#a7eddc}
 #settlementPlanner .sp-hint{position:absolute;top:10px;left:10px;max-width:93%;background:#081728ed;padding:6px 10px;border-radius:7px;font-size:13px;pointer-events:none}
 #settlementPlanner .sp-credit{display:block;padding:10px 15px;border-top:1px solid #294055}
 #settlementPlanner a{color:#97ddd7}
 @media(max-width:760px){#settlementPlanner .sp-body{display:flex;flex-direction:column}#settlementPlanner .sp-map{height:clamp(245px,37dvh,380px)}#settlementPlanner .sp-side{padding:10px;gap:5px}#settlementPlanner .sp-results{height:100px}}
 </style>
 <div class="sp-head"><h2 id="settlementTitle">Vendbanimet e Kosovës</h2><button data-close>Mbyll ×</button></div>
 <div class="sp-body">
 <div class="sp-map"><canvas aria-label="Vendbanimet. Zgjidh pikat në hartë ose përdor kërkimin."></canvas>
 <span class="sp-hint">Zmadho për emrat · Tërhiq për të lëvizur</span>
 <div class="sp-controls"><button data-in aria-label="Zmadho">+</button><button data-out aria-label="Zvogëlo">−</button><button data-fit>Rikthe</button></div></div>
 <div class="sp-side"><input type="search" placeholder="Kërko fshat ose qytet…" aria-label="Kërko vendbanim">
 <select aria-label="Filtro sipas komunës"><option value="">Të gjitha komunat</option></select>
 <span class="sp-count" role="status"></span><div class="sp-results"></div>
 <label>Lloji i projektit<select data-kind><option value="HIGHWAY">Autostradë</option></select></label><div class="sp-stops"></div>
 <div class="sp-quote" aria-live="polite"></div><button data-submit>Shqyrto ofertat →</button>
 <small>Deri në 8 pika. Traseja është skematike. Çmimi dhe afati janë vlerësime të lojës.</small>
 </div></div>
 <small class="sp-credit">Vendbanimet sipas <a href="https://ask.rks-gov.net/Releases/Details/8471" target="_blank" rel="noopener">ASK · ReKos 2024</a> · <a href="https://github.com/justinelliotmeyers/Kosovo_Official_Shapefile_Data" target="_blank" rel="noopener">Pikat GIS</a> · © OpenStreetMap, GeoNames. Kufijtë e thjeshtuar të vitit 2017 mund të dallojnë nga ndarja e regjistrimit. <a href="settlement-sources.html" target="_blank" rel="noopener">Burimet</a></small>`;
 const find=s=>host.querySelector(s),canvas=find('canvas'),ctx=canvas.getContext('2d'),search=find('input'),city=find('select'),hint=find('.sp-hint'),submit=find('[data-submit]');
 const cities=new Map(state.municipalities.map(m=>[m.id,m.name]).sort((a,b)=>a[1].localeCompare(b[1],'sq')));
 for(const [id,name] of cities)city.add(new Option(name,id));
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s-]/g,'');
 const points=[...settlementPoints().values()].sort((a,b)=>a.name.localeCompare(b.name,'sq'));
 const keys=new Map(points.map(p=>[p,norm(p.name)+'|'+norm(p.alias||'')]));
 const boundaries=Object.entries(MUNICIPALITY_SHAPES).map(([id,m])=>[id,new Path2D(m.path)]);
 const routes=routeRows(state).filter(r=>r.places).map(r=>[settlementTrace(r.places),highwayView(state,r).color]);
 const type=find('[data-kind]');
 for(const [id,label] of Object.entries(SETTLEMENT_ROAD_TYPES))type.add(new Option(label,id));
 type.value=kind;type.onchange=redrawRoute;
 for(const p of mappedRoadProjects(state))
  routes.push([settlementTrace(p.roadPlan.ids),roadPlanColor(p)]);
 const chosen=settlementTrace(initial);
 const title=p=>p.name+' · '+cities.get(p.city)+(p.id===1469?' (pikë e përafërt)':'');
 let visible=points,frame,scale=1,cx=280,cy=300,z=1,drag,hover;
 function paint(){if(!frame)frame=requestAnimationFrame(draw);}
 function screen(p){return [canvas.clientWidth/2+(p.x-cx)*scale,canvas.clientHeight/2+(p.y-cy)*scale];}
 function draw(){
  frame=0;if(!host.open)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
  scale=Math.min(w/580,h/635)*z;
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
  ctx.lineWidth=1/scale;ctx.strokeStyle='#6292ac';
  for(const [id,path] of boundaries){ctx.fillStyle=city.value===id?'#27685f':'#1e425d';ctx.fill(path);ctx.stroke(path);}
  ctx.restore();
  function line(path,color,width){
   ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(...screen(p)):ctx.moveTo(...screen(p)));
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();
  }
  for(const [path,color] of routes)line(path,color,3);
  line(chosen,'#091724',7);line(chosen,'#ffbf55',4);
  const labels=[];
  ctx.font='bold 12px system-ui';ctx.textBaseline='middle';
  function mark(p,index){
   const [x,y]=screen(p);if(x<0||y<0||x>w||y>h)return;
   const picked=index>=0;
   ctx.beginPath();ctx.arc(x,y,picked?10:p===hover?6:Math.min(4,1.3*z),0,Math.PI*2);
   ctx.fillStyle=picked?'#ffd17a':p===hover?'white':'#83e3d7';ctx.fill();
   if(picked){ctx.textAlign='center';ctx.fillStyle='#102338';ctx.fillText(index+1,x,y);}
   if(!picked&&z<3&&visible.length>18&&p!==hover)return;
   const width=ctx.measureText(p.name).width+6,left=x+width+12>w?x-width-10:x+11;
   if(labels.some(l=>Math.abs(y-l.y)<16&&left<l.end&&left+width>l.left))return;
   labels.push({left,end:left+width,y});ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle='#081628';ctx.strokeText(p.name,left,y);ctx.fillStyle='white';ctx.fillText(p.name,left,y);
  }
  chosen.forEach(mark);
  for(const p of visible)if(!chosen.includes(p))mark(p,-1);
 }
 function fit(rows){
  if(!rows.length||rows===points){cx=280;cy=300;z=1;}
  else{
   const xs=rows.map(p=>p.x),ys=rows.map(p=>p.y);
   cx=(Math.min(...xs)+Math.max(...xs))/2;cy=(Math.min(...ys)+Math.max(...ys))/2;
   z=clamp(Math.min(415/(Math.max(...xs)-Math.min(...xs)||1),450/(Math.max(...ys)-Math.min(...ys)||1)),1,12);
  }
  paint();
 }
 function redrawRoute(){
  const box=find('.sp-stops'),quote=find('.sp-quote');box.replaceChildren();submit.disabled=true;
  chosen.forEach((p,i)=>{
   const b=document.createElement('button');b.textContent=(i+1)+'. '+title(p)+'  ×';b.setAttribute('aria-label','Hiq '+title(p));
   b.onclick=()=>{chosen.splice(i,1);redrawRoute();fit(chosen.length?chosen:visible);};box.append(b);
  });
  for(const b of host.querySelectorAll('[data-place]'))b.disabled=chosen.length===8||chosen.some(p=>p.id===+b.dataset.place);
  paint();
  const highway=type.value==='HIGHWAY';
  submit.textContent=highway?'Shqyrto ofertat →':'Hap projektin →';
  if(chosen.length<2){quote.textContent=chosen.length?'Zgjidh pikën tjetër.':'Zgjidh nisjen në hartë ose nga lista.';return;}
  const from=chosen[0].city,to=chosen.at(-1).city;
  if(!highway){
   try{
    const info=checkSettlementRoad({kind:type.value,ids:chosen.map(p=>p.id)},from,'ROAD');
    const cat=DEVELOPMENT_PROJECT_CATALOG.find(c=>c.type==='ROAD');
    quote.textContent=info.km.toFixed(1)+' km mes pikave · '+cat.costRangeM.join('–')+' mil. € · '+cat.weeksRange.join('–')+' javë. Efekti lokal në '+cities.get(from)+'.';
    quote.textContent+=' MAPL ka '+enterpriseMoney(ministryRemaining(MINISTRY_SECTORS.sec_local,state))+' të lira.';
    submit.disabled=!agendaExecutive();
    if(submit.disabled)quote.textContent+=' Kërkohet mandat qeverisës.';
   }catch(error){quote.textContent=error.message;}
   return;
  }
  if(from===to){quote.textContent='Pika e fundit duhet të jetë në një komunë tjetër.';return;}
  if(routeRows(state).some(r=>[r.from,r.to].includes(from)&&[r.from,r.to].includes(to))){quote.textContent='Këto komuna kanë tashmë një lidhje.';return;}
  const q=routeQuote(state,from,to,'STANDARD',chosen.map(p=>p.id));
  quote.textContent=q.km+' km · '+enterpriseMoney(q.costB)+' · '+q.weeks+' javë pune me ofertën standarde.';
  const free=ministryRemaining('mmphi',state);
  if(Number.isFinite(free)){
   quote.textContent+=' MMPHI ka '+enterpriseMoney(free)+' të lira.';
   if(q.costB>free)quote.textContent+=' Mungojnë '+enterpriseMoney(q.costB-free)+' nga ndarja e ministrisë.';
  }
  submit.disabled=!agendaExecutive();
  if(submit.disabled)quote.textContent+=' Tenderi kërkon mandat qeverisës.';
 }
 function pick(p){
  if(!p||chosen.includes(p)||chosen.length>=8)return;
  chosen.push(p);
  if(search.value||city.value){search.value='';city.value='';filter();}
  hint.textContent=title(p);redrawRoute();fit(chosen);find('.sp-stops').scrollTop=find('.sp-stops').scrollHeight;
 }
 function filter(){
  const q=norm(search.value);
  visible=points.filter(p=>(!city.value||p.city===city.value)&&keys.get(p).includes(q));
  const list=find('.sp-results');list.replaceChildren();list.scrollTop=0;
  find('.sp-count').textContent=visible.length+' nga '+points.length+' vendbanime';
  let limit=0;
  function more(){
   const end=Math.min(limit+40,visible.length);
   while(limit<end){
    const p=visible[limit++],b=document.createElement('button');b.dataset.place=p.id;b.textContent=title(p);
    b.disabled=chosen.includes(p)||chosen.length>=8;b.onclick=()=>pick(p);list.append(b);
   }
  }
  more();list.onscroll=()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-50)more();};
  hover=null;hint.textContent=visible.length?'Prek një pikë për ta shtuar':'Nuk ka rezultate';fit(visible);
 }
 function zoom(f,x=0,y=0){
  const next=clamp(z*f,1,35);
  cx=clamp(cx+x/scale*(1-z/next),0,559);cy=clamp(cy+y/scale*(1-z/next),0,600);z=next;paint();
 }
 function closest(e){
  const r=canvas.getBoundingClientRect();let best=16,hit;
  for(const p of visible){const [x,y]=screen(p),dist=Math.hypot(e.clientX-r.left-x,e.clientY-r.top-y);if(dist<best){best=dist;hit=p;}}
  return hit;
 }
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,move:false};};
 canvas.onpointermove=e=>{
  if(!e.isPrimary)return;
  if(!drag){const p=closest(e);if(hover!==p){hover=p;hint.textContent=p?title(p):'Prek një pikë për ta shtuar';paint();}return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.move&&Math.hypot(dx,dy)<5)return;
  cx=clamp(cx-dx/scale,0,559);cy=clamp(cy-dy/scale,0,600);drag={x:e.clientX,y:e.clientY,move:true};paint();
 };
 canvas.onpointerup=e=>{if(e.isPrimary&&drag){if(!drag.move)pick(closest(e));drag=null;}};
 canvas.onpointercancel=()=>drag=null;
 canvas.onwheel=e=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoom(e.deltaY<0?1.35:1/1.35,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);};
 find('[data-in]').onclick=()=>zoom(1.6);find('[data-out]').onclick=()=>zoom(1/1.6);find('[data-fit]').onclick=()=>fit(points);
 find('[data-close]').onclick=()=>host.close();
 search.oninput=city.onchange=filter;
 submit.onclick=()=>{
  if(submit.disabled)return;
  const ids=chosen.map(p=>p.id);
  host.close();
  if(type.value==='HIGHWAY')openSettlementTender(ids);
  else openSettlementRoad({kind:type.value,ids});
 };
 const observer=new ResizeObserver(paint);
 host.onclose=()=>{observer.disconnect();cancelAnimationFrame(frame);host.remove();};
 document.body.append(host);host.showModal();observer.observe(canvas);filter();redrawRoute();if(chosen.length)fit(chosen);
}
