// Atlas space is the game's equirectangular projection. Heights in metres,
// Mapzen Terrarium z9. See settlement-sources.html for data/attribution.
const WORK_METRES=268;
let workDEM;
function loadWorkDEM(){
 if(!workDEM)workDEM=fetch('assets/terrain-dem.bin').then(r=>{
  if(!r.ok)throw Error('DEM');
  return r.arrayBuffer();
 }).then(data=>{
  if(data.byteLength!==768*1024*2)throw Error('DEM dimensions');
  return new DataView(data);
 }).catch(()=>{workDEM=null;return null;});
 return workDEM;
}
function workHeight(dem,x,y){
 if(!dem)return 0;
 const lat=(17931.484226270088-y)/414.24810132431236,lon=(x+6093.258229465326)/304.87993518475554;
 const a=(lon/360*512-28)*256-.5,b=(69-256*Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*256-.5;
 if(a<0||a>=767||b<0||b>=1023)return 0;
 const i=(Math.floor(b)*768+Math.floor(a))*2,u=a%1,v=b%1;
 const h=j=>dem.getUint16(j)-32768;
 return (1-v)*(h(i)*(1-u)+h(i+2)*u)+v*(h(i+1536)*(1-u)+h(i+1538)*u);
}
function workAlignment(trace){
 const pts=[];
 let length=0;
 for(const p of trace){
  const last=pts.at(-1);
  if(last){
   const gap=Math.hypot(p.x-last.x,p.y-last.y)*WORK_METRES;
   if(gap<.001)continue;
   length+=gap;
  }
  pts.push({...p,d:length});
 }
 function at(m){
  const end=pts.findIndex(p=>p.d>=m);
  if(end<0||pts.length<2)return pts.at(-1);
  const i=Math.max(1,end),a=pts[i-1],b=pts[i],t=clamp((m-a.d)/(b.d-a.d),0,1);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
 }
 const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
 const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
 return {pts,length,at,x,y,radius:Math.max(...pts.map(p=>Math.hypot(p.x-x,p.y-y)))*WORK_METRES};
}
function workTileIDs(x,y,r){
 return ATLAS_TILES.filter(id=>{
  const [i,j]=id.split('_').map(Number);
  return Math.abs(x-i*80-40)<=40+r&&Math.abs(y-j*80-40)<=40+r;
 });
}
// Texture coordinates, projected markers and the depth mesh all use the same centre.
function workSurface(row,route,x,y,span,ids,size){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const g=canvas.getContext('2d'),k=size/span,px=1/k;
 g.translate(size/2,size/2);g.scale(k,k);
 const X=a=>(a-x)*WORK_METRES,Y=b=>(b-y)*WORK_METRES;
 g.lineJoin=g.lineCap='round';
 const stroke=(color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke();};
 const buildings=workLandPaint(g,ids,x,y,span,px);
 const seen=new Set(),roads=[];
 for(const id of ids)for(const [key,type,,xy] of atlasTiles.get(id)||[]){
  if(seen.has(key)||key===row.way)continue;
  seen.add(key);
  if(px>8&&/residential|living_street|service/.test(type))continue;
  let visible=false;
  for(let i=2;i<xy.length;i+=2){
   const a=X(xy[i-2]/100),b=Y(xy[i-1]/100),c=X(xy[i]/100),d=Y(xy[i+1]/100);
   if(Math.abs(a+c)<=span+Math.abs(a-c)&&Math.abs(b+d)<=span+Math.abs(b-d)){visible=true;break;}
  }
  if(!visible)continue;
  const width=/motorway|trunk/.test(type)?11:/primary|secondary/.test(type)?8:type==='rail'?4:5;
  roads.push({xy,width,type});
 }
 for(const {xy,width,type} of roads.sort((a,b)=>a.width-b.width)){
  g.beginPath();for(let i=0;i<xy.length;i+=2)g.lineTo(X(xy[i]/100),Y(xy[i+1]/100));
  stroke('#958e7c',Math.max(px*1.8,width+1.6));stroke(type==='rail'?'#595553':'#686865',Math.max(px,width));
  if(width>=8&&px<2){g.setLineDash([4,5]);stroke('#ccc6ad',Math.max(.15,px*.5));g.setLineDash([]);}
 }
 if(route.length){
  const rail=row.kind==='rail',wide=row.kind==='highway',width=rail?4.2:wide?23:row.kind==='LOCAL'?6.4:8;
  const cut=route.length*(row.percent??0)/100;
  const path=(end,offset=0)=>{
   g.beginPath();
   for(let i=1;i<route.pts.length;i++){
    const a=route.pts[i-1],b=route.pts[i],c=end<b.d?route.at(end):b;
    if(a.d>=end)break;
    const dx=(b.x-a.x)*WORK_METRES/(b.d-a.d),dy=(b.y-a.y)*WORK_METRES/(b.d-a.d);
    g.lineTo(X(a.x)-dy*offset,Y(a.y)+dx*offset);g.lineTo(X(c.x)-dy*offset,Y(c.y)+dx*offset);
   }
  };
  const strip=(end,w,color,offset=0,dash=[])=>{
   if(!end)return;
   path(end,offset);g.setLineDash(dash);stroke(color,w);g.setLineDash([]);
  };
  const w=Math.max(width,px*6);
  if(row.osm)strip(route.length,w,'#646363');
  strip(route.length,w+Math.max(3,px*3),row.stage==='blocked'?'#bf5642':'#cc9e62');
  strip(route.length,w,'#987553');
  strip(route.length,Math.max(.2,px),'#efd196',0,[Math.max(2,px*3),Math.max(3,px*4)]);
  g.lineCap='butt';
  strip(cut,w+Math.max(1.5,px*2),px>width/8?'#ffe4a6':'#b9b4a3');
  strip(cut,w,rail?'#726e67':'#393e41');
  if(px<width/6){
   if(rail){
    strip(cut,2.7,'#4e4036',0,[.23,.43]);
    for(const sign of [-1,1])strip(cut,.14,'#ddd9ce',sign*.72);
   }else{
    const paint=Math.max(.14,px*.85);
    for(const sign of [-1,1]){
     strip(cut,paint,'#f3f1df',sign*(width/2-.4));
     if(wide){
      strip(cut,paint,'#eee9d7',sign*1.5);
      strip(cut,paint,'#eee9d7',sign*5.5,[4,7]);
     }
    }
    if(wide)strip(cut,2,'#797c54');
    else strip(cut,paint,'#f3efda',0,[3,5]);
   }
  }
 }
 const trees=workWoodland(g,x,y,span,size);
 return {canvas,count:roads.length,buildings,trees};
}

// Perspective WebGL terrain. One indexed draw per camera change. The surface
// and elevation samples are retained across rotations, not rebuilt per frame.
function workTerrainGL(){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:false,antialias:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const obj=gl.createShader(type);gl.shaderSource(obj,src);gl.compileShader(obj);
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
  gl.attachShader(program,obj);gl.deleteShader(obj);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 vertex;
 attribute float sunlight;
 uniform vec4 rot;
 uniform vec4 camera;
 uniform vec2 shift;
 varying vec2 uv;
 varying vec3 light;
 void main(){
  uv=vertex.xy+.5;
  vec2 p=vertex.xy-shift;
  float a=dot(p,vec2(rot.x,-rot.y)),b=dot(p,rot.yx),z=vertex.z-camera.w;
  float depth=camera.x-b*rot.w-z*rot.z;
  gl_Position=vec4(a*camera.y,(z*rot.w-b*rot.z)*camera.z,depth*.998-camera.x*.02,depth);
  light=vec3(sunlight,depth/camera.x,vertex.z);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 varying vec3 light;
 uniform sampler2D sheet;
 uniform vec2 origin;
 uniform float span;
 float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
  vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(hash(q),hash(q+vec2(1,0)),a.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1)),a.x),a.y);
 }
 void main(){
  vec2 p=origin+(uv-.5)*span;
  float grain=hash(gl_FragCoord.xy);
  float meadow=.62*noise(p*.001)+.2*noise(p*.007)+.10*noise(p*.048)+.08*noise(p*.31);
  vec3 base=mix(vec3(.245,.34,.225),vec3(.645,.64,.415),smoothstep(.04,.94,meadow));
  base=mix(base,vec3(.42,.44,.38),smoothstep(1000.,2100.,light.z*span)*.7);
  vec4 map=texture2D(sheet,uv);
  vec3 color=mix(base,map.rgb,map.a)*light.x+(grain-.5)*.052;
  float fog=max(smoothstep(.95,3.25,light.y)*.7,smoothstep(.42,.5,max(abs(uv.x-.5),abs(uv.y-.5))));
  gl_FragColor=vec4(mix(color,vec3(.72,.81,.87),fog),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=name=>gl.getUniformLocation(program,name);
 const n=128,triangles=[];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=j*(n+1)+i,b=a+n+1;triangles.push(a,a+1,b,b,a+1,b+1);
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(const [key,size,offset] of [['vertex',3,0],['sunlight',1,12]]){
  const id=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,16,offset);
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
 if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.72,.81,.87,1);
 let loaded;
 return {
  close(){gl.getExtension('WEBGL_lose_context')?.loseContext();},
  draw(ctx,surface,view){
   const {x,y,span,dem}=surface;
   if(loaded!==surface){
    const data=new Float32Array((n+1)**2*4),step=span/WORK_METRES;
    let index=0;
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
     const a=i/n-.5,b=j/n-.5,X=x+a*step,Y=y+b*step,d=Math.max(.43,step/n);
     const slope=(workHeight(dem,X+d,Y+d)-workHeight(dem,X-d,Y-d))/(d*WORK_METRES*2);
     data[index++]=a;data[index++]=b;data[index++]=workHeight(dem,X,Y)/span;
     data[index++]=clamp(1+slope*.78,.52,1.28);
    }
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface.canvas);gl.generateMipmap(gl.TEXTURE_2D);
    loaded=surface;
   }
   if(canvas.width!==ctx.canvas.width||canvas.height!==ctx.canvas.height){canvas.width=ctx.canvas.width;canvas.height=ctx.canvas.height;}
   const {w,h,c,s,u,v,f,d,z}=view;
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.uniform4f(loc('rot'),c,s,v,u);
   gl.uniform4f(loc('camera'),d/span,2*f/w,2*f/h,z/span);
   gl.uniform2f(loc('shift'),(view.x-x)*WORK_METRES/span,(view.y-y)*WORK_METRES/span);
   gl.uniform2f(loc('origin'),x*WORK_METRES,y*WORK_METRES);gl.uniform1f(loc('span'),span);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
   ctx.drawImage(canvas,0,0,w,h);
  }
 };
}

// Software path for devices with WebGL disabled. Draw the same texture on
// projected triangles, including elevation, instead of showing a stock road.
function workSoftware(ctx,surface,view){
 const {canvas,span,x,y}=surface,n=view.moving?12:20,size=canvas.width/n;
 const grid=[];
 ctx.fillStyle='#adc4d1';ctx.fillRect(0,0,view.w,view.h);
 for(let j=0;j<=n;j++){
  const line=[];grid.push(line);
  for(let i=0;i<=n;i++)line.push(view.point(x+(i/n-.5)*span/WORK_METRES,y+(j/n-.5)*span/WORK_METRES));
 }
 function tri(a,b,c,i,j,sign){
  if(!a||!b||!c)return;
  const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3;
  ctx.save();ctx.beginPath();
  for(const [u,v] of [a,b,c]){
   const m=1.6/Math.max(1,Math.hypot(u-x,v-y));
   ctx.lineTo(u+(u-x)*m,v+(v-y)*m);
  }
  ctx.closePath();ctx.clip();ctx.fillStyle='#7e905b';ctx.fillRect(0,0,view.w,view.h);
  ctx.transform((b[0]-a[0])/size*sign,(b[1]-a[1])/size*sign,(c[0]-a[0])/size*sign,(c[1]-a[1])/size*sign,a[0],a[1]);
  ctx.drawImage(canvas,-i*size,-j*size);ctx.restore();
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i],d=grid[j+1][i+1];
  tri(a,b,c,i,j,1);tri(d,c,b,i+1,j+1,-1);
 }
}
function workRouteDetails(ctx,row,route,view){
 const {d,point}=view,cut=route.length*(row.percent??0)/100;
 if(!route.length||d>850)return;
 const half=row.kind==='rail'?2.1:row.kind==='highway'?11.5:row.kind==='LOCAL'?3.2:4;
 const rail=row.kind==='rail',bridge=row.kind==='BRIDGE';
 function vertex(m,side,height){
  const a=route.at(m),k=side/WORK_METRES;
  return point(a.x-Math.sin(a.angle)*k,a.y+Math.cos(a.angle)*k,height);
 }
 function face(color,...p){
  if(p.includes(null))return;
  ctx.fillStyle=color;ctx.beginPath();for(const a of p)ctx.lineTo(...a);ctx.closePath();ctx.fill();
 }
 function beam(m,to,r,h,thick,color){
  face(color,vertex(m,r,h),vertex(m,r,h+thick),vertex(to,r,h+thick),vertex(to,r,h));
 }
 const start=Math.max(0,view.chain-d*2),end=Math.min(route.length,view.chain+d*2);
 for(let i=Math.floor(start/8)*8;i<end;i+=8){
  const built=i<cut;
  for(const side of [-1,1]){
   const off=side*(half+.65),height=built ? .85:1.05;
   const a=vertex(i,off,0),b=vertex(i,off,height);
   if(!a||!b||a[0]<-80||a[0]>view.w+80||a[1]<-80||a[1]>view.h+80)continue;
   if((rail||bridge)&&built)continue;
   face('#14160d50',a,vertex(i+1.1,off+.52,0),vertex(i+1.3,off+.46,0),vertex(i+.2,off,0));
   beam(i,i+.22,off,0,height,built?'#e5e4d9':'#fa661c');
   beam(i,i+.22,off,.53,.22,built?'#1e252b':'#fff7de');
   if(built&&(bridge||row.kind==='highway'))beam(i,Math.min(i+8,cut),off,.55,.25,'#c1c5c2');
  }
 }
 if(bridge&&cut>0){
  // Deck is a visual engineering profile on the alignment, not a surveyed design.
  for(let m=Math.floor(start/6)*6;m<Math.min(end,cut);m+=6){
   const n=Math.min(m+6,cut);
   const altitude=q=>Math.min(6,q*.12,(route.length-q)*.12);
   const deck=(a,r,h)=>vertex(a,r,altitude(a)+h);
   if(m%30===0){
    for(const side of [-2,2])beam(m,Math.min(m+1.5,n),side,0,altitude(m),'#918d83');
   }
   for(const side of [-half,half])face('#807d78',deck(m,side,-.9),deck(n,side,-.9),deck(n,side,0),deck(m,side,0));
   face('#414649',deck(m,-half,0),deck(n,-half,0),deck(n,half,0),deck(m,half,0));
   for(const side of [-half,half])face('#d2d0bf',deck(m,side,0),deck(n,side,0),deck(n,side,.6),deck(m,side,.6));
   const to=(n+m)/2;
   face('#f7f6eb',deck(m,-.09,.01),deck(to,-.09,.01),deck(to,.09,.01),deck(m,.09,.01));
  }
 }
 if(row.kind==='TUNNEL'){
  for(const m of [0,route.length]){
   const arch=(r,i)=>vertex(m,Math.cos(i*Math.PI/16)*r,1.1+Math.sin(i*Math.PI/16)*r);
   for(let i=0;i<16;i++)face('#bbb9af',arch(half,i),arch(half+1,i),arch(half+1,i+1),arch(half,i+1));
   for(const r of [-half,half])face('#aaa79d',vertex(m,r,0),vertex(m,r,1.1),vertex(m,r*1.25,1.1),vertex(m,r*1.25,0));
   face('#1b2023',vertex(m,half,0),...Array.from({length:17},(_,i)=>arch(half,i)),vertex(m,-half,0));
  }
 }
 if(cut<route.length&&!bridge){
  if(!rail&&row.stage==='active')workEquipment(ctx,route,view,cut);
  const m=Math.min(cut+1,route.length);
  for(let i=0;i<10;i++){
   const side=half*(i/5-1),next=side+half/5;
   face(i%2?'#ffebd3':'#e24d19',vertex(m,side,.22),vertex(m,next,.22),vertex(m,next,.94),vertex(m,side,.94));
  }
 }
}
function workTerrainViewer(paint){
 let renderer,dem,closed=false,surface;
 const missing=new Set(),pending=new Set();
 try{renderer=workTerrainGL();}catch(e){console.warn(e.message);}
 loadWorkDEM().then(data=>{if(!closed){dem=data;paint();}});
 function load(ids){
  for(const id of ids){
   if(!workLandTiles.has(id)&&!pending.has(id)&&!missing.has('land'+id)){
    pending.add(id);
    fetch('data/context194/'+id+'.bin').then(r=>{if(!r.ok)throw Error('OSM');return r.arrayBuffer();})
     .then(data=>{workLandTiles.set(id,workLandTile(id,data));if(workLandTiles.size>14)workLandTiles.delete(workLandTiles.keys().next().value);})
     .catch(()=>missing.add('land'+id)).finally(()=>{pending.delete(id);if(!closed)paint();});
   }
   if(atlasTiles.has(id)||missing.has(id))continue;
   if(loadingAtlasTiles.has(id)){
    const running=document.querySelector('script[src$="osm191/'+id+'.js"]');
    if(running&&!pending.has('road'+id)){
     pending.add('road'+id);
     const loaded=()=>{pending.delete('road'+id);if(!closed)paint();};
     running.addEventListener('load',loaded,{once:true});running.addEventListener('error',loaded,{once:true});
    }
    continue;
   }
   loadingAtlasTiles.add(id);
   const script=document.createElement('script');script.src='data/osm191/'+id+'.js';
   script.onload=script.onerror=()=>{
    loadingAtlasTiles.delete(id);script.remove();
    if(!atlasTiles.has(id))missing.add(id);
    if(!closed)paint();
   };
   document.head.append(script);
  }
 }
 return {
  close(){closed=true;renderer?.close();surface=null;},
  draw(ctx,row,route,view){
   const {x,y,w,h,c,s,u,v,f,d}=view;
   const z=workHeight(dem,x,y);
   view.z=z;
   view.point=(X,Y,dz=0)=>{
    const a=(X-x)*WORK_METRES,b=(Y-y)*WORK_METRES,r=a*s+b*c,H=workHeight(dem,X,Y)-z+dz;
    const depth=d-r*u-H*v;if(depth<=.02*d)return null;
    const scale=f/depth;
    return [w/2+(a*c-b*s)*scale,h/2+(r*v-H*u)*scale];
   };
   const span=d*Math.max(5,2.65*w/h),radius=span/WORK_METRES/2;
   const ids=workTileIDs(x,y,radius).sort((a,b)=>{const dist=id=>{const [i,j]=id.split("_").map(Number);return Math.hypot(x-40-i*80,y-40-j*80);};return dist(a)-dist(b);}).slice(0,9);
   load(ids);
   const count=ids.filter(id=>atlasTiles.has(id)&&workLandTiles.has(id)).length;
   const incomplete=ids.some(id=>missing.has(id)||missing.has('land'+id));
   const signature=ids.map(id=>id+Number(atlasTiles.has(id))+Number(workLandTiles.has(id))).sort().join();
   // Keep the existing terrain buffers through a swipe. Rebuild on release,
   // or earlier if the camera would reach the edge of the loaded grid.
   const reuse=view.moving&&surface?.row===row&&Math.hypot(x-surface.x,y-surface.y)<surface.span*.18/WORK_METRES&&span/surface.span<1.24&&span/surface.span>.5;
   if(!reuse&&(!surface||surface.row!==row||surface.dem!==dem||surface.signature!==signature||
      Math.hypot(x-surface.x,y-surface.y)>radius*.17||span/surface.span<.76||span/surface.span>1.16)){
    const size=d>6000||!renderer?1024:2048;
    surface={...workSurface(row,route,x,y,span,ids,size),row,x,y,span,dem,signature};
   }
   if(renderer)renderer.draw(ctx,surface,view);else workSoftware(ctx,surface,view);
   workScenery(ctx,surface,view);
   const point=view.point;
   if(route.length)workRouteDetails(ctx,row,route,view);
   else{
    const k=row.kind==='airport'?25:6;
    const center=row.trace[0];
    if(Math.hypot(x-center.x,y-center.y)*WORK_METRES<d*.65){
     drawWorksite(ctx,row,(a,b,h)=>point(center.x+a*k/WORK_METRES,center.y+b*k/WORK_METRES,h*k)||[-500,-500],c,s,v,u);
    }
   }
   const used=[];
   ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.lineJoin='round';
   for(const p of [...route.pts,...settlementPoints().values()]){
    if(!p.name||Math.abs(p.x-x)>radius||Math.abs(p.y-y)>radius)continue;
    const screen=point(p.x,p.y);if(!screen)continue;
    const [a,b]=screen,r=ctx.measureText(p.name).width/2+6;
    if(a<r||a>w-r||b<70||b>h-52||used.some(t=>Math.abs(t[0]-a)<r+t[2]&&Math.abs(t[1]-b)<26))continue;
    used.push([a,b,r]);ctx.strokeStyle='#162529';ctx.fillStyle='#fff';
    ctx.strokeText(p.name,a,b-9);ctx.fillText(p.name,a,b-9);
   }
   ctx.textAlign='left';
   const scale=10**Math.floor(Math.log10(100*d/f)),len=scale*f/d;
   const mult=len<21?5:len<46?2:1;
   const value=scale*mult;
   ctx.fillStyle='#081922d9';ctx.fillRect(9,h-48,Math.max(86,len*mult+16),39);
   ctx.fillStyle='#f8f9ed';ctx.fillText(value>=1000?value/1000+' km':value+' m',17,h-30);
   ctx.fillRect(17,h-21,len*mult,2);
   ctx.save();ctx.translate(w-33,33);
   ctx.fillStyle='#0b1b29cc';ctx.beginPath();ctx.arc(0,0,23,0,Math.PI*2);ctx.fill();
   ctx.rotate(Math.atan2(s,c));ctx.fillStyle='#ee7554';ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(-6,1);ctx.lineTo(6,1);ctx.fill();
   ctx.fillStyle='#ecefef';ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(-6,1);ctx.lineTo(6,1);ctx.fill();ctx.restore();
   ctx.canvas.dataset.renderer=renderer?'webgl':'software';
   ctx.canvas.dataset.location=[x,y].join(',');
   return (dem?Math.round(z)+' m mbi det':'Relievi '+(dem===null?'nuk u ngarkua':'po ngarkohet'))+
    ' · '+(incomplete?'OSM · mbulim i pjesshëm':count<ids.length?'Rrjeti '+count+'/'+ids.length:'OSM · '+surface.count+(surface.count===1?' segment':' segmente'));
  }
 };
}
// Static OSM polygons indexed by the same 80-unit cells as the road atlas.
const workLandTiles=new Map();
function workLandTile(id,buffer){
 const [x,y]=id.split('_').map(i=>Number(i)*80);
 const data=new Uint16Array(buffer),records=[];
 let offset=0;
 while(offset<data.length){
  const type=data[offset++],rings=data[offset++],start=offset;
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(let i=0;i<rings;i++){
   const n=data[offset++];
   if(!n||offset+2*n>data.length)throw Error('OSM geometry');
   for(let j=0;j<n;j++){
    const a=data[offset++],v=data[offset++];
    l=Math.min(l,a);t=Math.min(t,v);r=Math.max(r,a);b=Math.max(b,v);
   }
  }
  records.push({l,t,r,b,type,start,rings});
 }
 records.sort((a,b)=>a.type>=10||b.type>=10?a.type-b.type:(b.r-b.l)*(b.b-b.t)-(a.r-a.l)*(a.b-a.t));
 return {data,records,x,y};
}
function workLandPaint(g,ids,x,y,span,px){
 const colors=['','#214936cb','#8ca44fa0','#507240b0','#bca55c99','#638042a0','#b6aa93dc','#aba398e0','#b59778cf','#6477429f','#3f7688','#8d6955'];
 const buildings=[],half=span/2;
 for(const id of ids){
  const tile=workLandTiles.get(id);if(!tile)continue;
  const {data,records}=tile,X=(tile.x-x)*WORK_METRES,Y=(tile.y-y)*WORK_METRES;
  for(const {type,rings,start,l,t,r,b} of records){
   if(X+l/2>half||X+r/2<-half||Y+t/2>half||Y+b/2<-half||type===11&&px>8)continue;
   let k=start;
   const outline=[];
   g.beginPath();
   for(let i=0;i<rings;i++){
    const n=data[k++];
    for(let j=0;j<n;j++){
     const u=X+data[k++]/2,v=Y+data[k++]/2;
     if(j)g.lineTo(u,v);else g.moveTo(u,v);
     if(type===11&&!i)outline.push([u,v]);
    }
    g.closePath();
   }
   if(type===11&&px<1.6&&rings===1){
    const height=5+((l*3+t)%5)*1.25;
    buildings.push({outline,height});
    // Swept footprint under a fixed north-west sun.
    const dx=height*.88,dy=height*.62;
    g.beginPath();
    for(let j=0;j<outline.length;j++){
     const [a,b]=outline[j],[c,d]=outline[(j+1)%outline.length];
     if((c-a)*dy>(d-b)*dx)continue;
     g.moveTo(a,b);g.lineTo(c,d);g.lineTo(c+dx,d+dy);g.lineTo(a+dx,b+dy);g.closePath();
    }
    g.moveTo(outline[0][0]+dx,outline[0][1]+dy);
    for(const [a,b] of outline)g.lineTo(a+dx,b+dy);
    g.fillStyle='#15212c65';g.fill();
    g.beginPath();for(const [a,b] of outline)g.lineTo(a,b);g.closePath();
    g.lineWidth=2;g.strokeStyle='#5d574e44';g.stroke();
   }
   g.fillStyle=colors[type];g.fill('evenodd');
   if(type===4||type===5){g.strokeStyle='#6659355a';g.lineWidth=Math.max(px,.7);g.stroke();}
  }
 }
 return buildings;
}
// Canopies are a deterministic visual treatment within mapped woodland.
// They aren't individual surveyed trees.
function workWoodland(g,x,y,span,size){
 if(span>2750)return [];
 const half=span/2,ox=x*WORK_METRES,oy=y*WORK_METRES,points=[];
 const pixels=g.getImageData(0,0,size,size).data;
 const hash=(i,j)=>{const v=Math.sin(i*41.917+j*9.757)*43758.545;return v-Math.floor(v);};
 const spacing=span<1000?7:14;
 for(let i=Math.floor((ox-half)/spacing);i<(ox+half)/spacing;i++)for(let j=Math.floor((oy-half)/spacing);j<(oy+half)/spacing;j++){
  const a=(i+hash(i,j)*.87)*spacing-ox,b=(j+hash(j,i)*.87)*spacing-oy;
  const u=Math.floor((a/span+.5)*size),v=Math.floor((b/span+.5)*size);
  const k=(v*size+u)*4;
  if(u<0||v<0||u>=size||v>=size||pixels[k+3]!==203||pixels[k]>36)continue;
  const h=6+hash(i+417,j)*8;
  points.push({a,b,h});
  g.beginPath();g.ellipse(a+h*.32,b+h*.24,h*.62,h*.29,.64,0,Math.PI*2);g.fillStyle='#0b211e7a';g.fill();
 }
 return points;
}
function workScenery(ctx,surface,view){
 const {point,c,s,d,w,h}=view,queue=[];
 const X=surface.x,Y=surface.y;
 const project=(a,b,z)=>point(X+a/WORK_METRES,Y+b/WORK_METRES,z);
 const visible=p=>p&&p[0]>-100&&p[0]<w+100&&p[1]>-100&&p[1]<h+100;
 const distance=(a,b)=>a*s+b*c;
 for(const tree of surface.trees){
  const {a,b}=tree;
  if(visible(project(a,b,0)))queue.push({tree,depth:distance(a,b)});
 }
 for(const block of surface.buildings){
  const [a,b]=block.outline[0];
  if(visible(project(a,b,0)))queue.push({block,depth:distance(a,b)});
 }
 function face(vertices,color){
  if(vertices.includes(null))return;
  ctx.fillStyle=color;ctx.beginPath();for(const p of vertices)ctx.lineTo(...p);ctx.closePath();ctx.fill();
 }
 for(const {tree,block} of queue.sort((a,b)=>a.depth-b.depth)){
  if(tree){
   const {a,b,h}=tree,p=project(a,b,0),top=project(a,b,h);
   if(!top)continue;
   const height=Math.max(2,Math.hypot(p[0]-top[0],p[1]-top[1]));
   const id=Math.floor((h-6)*1.5);
   const width=height*(id%3===0?.69:1);
   ctx.drawImage(workCrown(id),p[0]-width/2,p[1]-height,width,height);
  }else{
   const {outline,height}=block;
   const base=outline.map(([a,b])=>project(a,b,0)),roof=outline.map(([a,b])=>project(a,b,height));
   for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length,[a,b]=outline[i],[e,f]=outline[j];
    const dx=e-a,dy=f-b;
    if(dx*c-dy*s>=0)continue;
    face([base[i],base[j],roof[j],roof[i]],dx>dy?'#e2dac6':'#acaa9e');
    const n=Math.floor(Math.hypot(dx,dy)/3);
    if(!view.moving&&d<420)for(let k=0;k<n;k++)for(let z=1;z<height-1.6;z+=3.1){
     const win=(u,v)=>project(a+dx*u,b+dy*u,v);
     const l=(k+.26)/n,r=(k+.7)/n;
     face([win(l,z),win(r,z),win(r,z+1.35),win(l,z+1.35)],'#52616a');
    }
   }
   const tint=Math.round((height-5)/1.25);
   face(roof,['#9c5b43','#b57155','#a48070','#966552','#a6a299'][tint]);
   if(outline.length===4&&tint!==4){
    const length=i=>Math.hypot(outline[i+1][0]-outline[i][0],outline[i+1][1]-outline[i][1]);
    const index=length(0)<length(1)?0:1;
    const vertices=[0,1,2,3].map(i=>outline[(i+index)%4]);
    const eaves=vertices.map(([a,b])=>project(a,b,height+.14));
    const ridge=(a,b)=>project((a[0]+b[0])/2,(a[1]+b[1])/2,height+Math.min(3,length(index)*.24));
    const a=ridge(vertices[0],vertices[1]),b=ridge(vertices[2],vertices[3]);
    const end=i=>distance(...vertices[i])+distance(...vertices[i+1]);
    const gable=i=>face([eaves[i],eaves[i+1],i?b:a],'#c7b9a3');
    gable(end(0)>end(2)?2:0);
    const slope=i=>face([eaves[i],eaves[(i+1)%4],i===1?b:a,i===1?a:b],i===1?'#a35f47':'#724031');
    const front=distance(...vertices[1])>distance(...vertices[0]);
    slope(front?3:1);slope(front?1:3);
    gable(end(0)>end(2)?0:2);
   }
  }
 }
}
// Shade irregular crowns once, then place each billboard with its
// projected trunk height. Seeded per variant so camera movement is stable.
const canopySprites=new Map();
function workCrown(id){
 if(canopySprites.has(id))return canopySprites.get(id);
 const sprite=document.createElement('canvas');sprite.width=sprite.height=112;
 const g=sprite.getContext('2d');
 let seed=317+id*19;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const conifer=id%3===0;
 g.fillStyle='#473c2c';g.fillRect(54,36,4,76);
 for(let k=0;k<160;k++){
  const angle=random()*Math.PI*2,r=Math.sqrt(random());
  const y=conifer?90-k*.5:49+Math.sin(angle)*r*36;
  const x=56+Math.cos(angle)*r*(conifer?y*.35:36);
  const light=1.42-(x+y)/154+random()*.23;
  const h=3+random()*6;
  for(let i=0;i<32;i++){
   const a=random()*Math.PI*2,t=random()*h*1.6;
   const m=light*(.56+random()*.6)+(.5-i/64)*.09;
   g.fillStyle='rgb('+Math.round((conifer?44:64+id*2)*m)+','+Math.round((conifer?79:102+id)*m)+','+Math.round((conifer?57:43)*m)+')';
   g.beginPath();g.ellipse(x+Math.cos(a)*t,y+Math.sin(a)*t,h*(.18+random()*.48),h*.33,a,0,Math.PI*2);g.fill();
  }
 }
 canopySprites.set(id,sprite);return sprite;
}
// Work front at the exact distance paid for by the simulation.
// Truck, roller and steel drums are modelled in metres in a local road frame.
function workEquipment(ctx,route,view,cut){
 const meshes=[];
 function truck(m,roller){
  if(m<4||m>route.length-4)return;
  const a=route.at(m),dx=Math.cos(a.angle),dy=Math.sin(a.angle);
  const vertex=(x,y,z)=>view.point(a.x+(x*dx-y*dy)/WORK_METRES,a.y+(x*dy+y*dx)/WORK_METRES,z);
  const pos=vertex(0,0,0);if(!pos||pos[0]<-80||pos[0]>view.w+80||pos[1]<-80||pos[1]>view.h+80)return;
  const rot=a.angle+Math.atan2(view.s,view.c),sn=Math.sin(rot),cs=Math.cos(rot);
  function poly(pts,color,shade=0){
   const p=pts.map(v=>vertex(...v));
   if(p.includes(null))return;
   const order=pts.reduce((n,[x,y,z])=>n+(x*sn+y*cs)*view.u+z*view.v,0)/pts.length;
   meshes.push({p,color,order,shade});
  }
  function box(x,y,z,l,w,h,color){
   const x1=x-l/2,x2=x+l/2,y1=y-w/2,y2=y+w/2,X=sn>0?x2:x1,Y=cs>0?y2:y1;
   poly([[X,y1,z],[X,y2,z],[X,y2,z+h],[X,y1,z+h]],color,.26);
   poly([[x1,Y,z],[x2,Y,z],[x2,Y,z+h],[x1,Y,z+h]],color,.13);
   poly([[x1,y1,z+h],[x2,y1,z+h],[x2,y2,z+h],[x1,y2,z+h]],color);
  }
  const gold='#f3a314',black='#252b2b',white='#eee9da';
  poly([[-3,-1.4,0],[4,-1.4,0],[5,2.7,0],[-2,2.7,0]],'#12151070');
  box(0,0,.63,roller?4.8:7.5,2.36,.57,black);
  for(const i of (roller?[-1.65,1.65]:[-2.6,-1.25,2.6])){
   box(i,0,0,1.11,2.5,1.08,roller?'#797975':black);
   for(const j of [-1,1])box(i,j*1.26,.23,.61,.09,.62,roller?gold:'#989792');
  }
  const cab=roller?.15:2.54;
  box(cab,0,1.15,1.97,2.45,.74,roller?gold:white);
  box(cab,0,1.89,1.85,2.33,1.06,'#264353');
  box(cab,0,2.95,2.04,2.48,.17,roller?gold:white);
  box(cab,0,3.13,.26,.5,.24,'#ff7c0d');
  if(roller)box(-1.75,0,1.14,1.8,2.68,.76,gold);
  else{
   box(-1.19,0,1.26,5.1,2.65,1.36,gold);
   box(-1.19,0,2.62,4.68,2.3,.09,'#524c40');
   for(const side of [-1,1])for(let i=0;i<5;i++)box(-3.5+i,side*1.34,1.36,.11,.12,1.15,'#ffcd54');
  }
 }
 truck(cut+6,false);truck(cut-8,true);
 for(const face of meshes.sort((a,b)=>a.order-b.order)){
  ctx.beginPath();for(const p of face.p)ctx.lineTo(...p);ctx.closePath();
  ctx.fillStyle=face.color;ctx.fill();
  if(face.shade){ctx.fillStyle='rgba(10,15,21,'+face.shade+')';ctx.fill();}
 }
}
