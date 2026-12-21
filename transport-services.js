// Scenario parameters. Receipts remain exclusively in processTransportFiscal and enterprisePay.
const SERVICE_MODES={
 rail:{name:'Hekurudha',types:['passenger','freight']},
 bus:{name:'Autobusë ndërkomunalë',types:['bus']},
 urban:{name:'Autobusë urbanë',types:['bus']},
 taxi:{name:'Taksi publike',types:['taxi']},
 logistics:{name:'Terminale dhe logjistikë',types:['freight']}
};
// Each train purchase includes one locomotive and a fixed consist.
const SERVICE_BASE={passenger:[180,8,4],freight:[400,5,12],bus:[40,56,1],taxi:[3,70,1]};
function activeTransportAct(st,code){
 return st.laws.find(l=>l.serviceAct===code&&!['FAILED','ANNULLED','WITHDRAWN'].includes(l.status));
}

function serviceCharges(st,type,base,extra=0,plan){
 if(type==='plane'){
  const cost=fiscalRound(base*(airportHas(st,'equipment') ? .9 : 1));
  return {operatingB:cost,maintenanceB:0,subsidyB:0,requiredB:cost};
 }
 const v=plan||servicePlan(st,type,extra),operatingB=fiscalRound(base*v.operating),maintenanceB=fiscalRound(base*v.maintenance),subsidyB=fiscalRound(base*v.subsidy);
 return {operatingB,maintenanceB,subsidyB,requiredB:fiscalRound(operatingB+maintenanceB+subsidyB)};
}
function serviceChargeValid(row,base){
 if(row.rateVersion!==3)return Math.abs(row.requiredB-base)<1e-8;
 return [row.operatingB,row.maintenanceB,row.subsidyB,row.requiredB].every(n=>Number.isFinite(n)&&n>=0)&&row.requiredB<=base*1.6+1e-8&&
 Math.abs(row.requiredB-row.operatingB-row.maintenanceB-row.subsidyB)<1e-8;
}
function serviceReport(st,type){
 const v=servicePlan(st,type),o=operatorFor(st,type),rail=['passenger','freight'].includes(type);
 const rows=(st.transportFleets.history.at(-1)?.rows||[]).filter(r=>st.transportFleets.purchases.find(p=>p.id===r.fleetId)?.type===type);
 const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
 return '<p>'+catalogEscape(o?.name||'Shërbimi ekzistues')+' · '+(v.blocked||'Në dispozicion')+'</p><p>'+(rail?v.lines+' linja · '+v.n+' lokomotiva · '+v.wagons+' vagonë për grupet e blera · ':'')+v.n*v.trips+' nisje të planifikuara / javë · '+v.levels+' platforma shtesë</p><p>Kërkesa '+v.demand+' · Kapaciteti '+v.capacity+' · Parashikimi '+v.volume+(type==='freight'?' tonë':' udhëtarë')+'</p>'+
 (rows.length?'<p>Java e fundit · '+(rows.some(r=>r.volume!==undefined)?sum('volume')+(type==='freight'?' tonë · ':' udhëtarë · '):'')+fleetMoney(sum('revenueB'))+' të hyra · '+fleetMoney(sum('operatingB'))+' operim · '+fleetMoney(sum('maintenanceB'))+' mirëmbajtje · '+fleetMoney(sum('subsidyB'))+' subvencione · Detyrime '+fleetMoney(sum('requiredB')-sum('paidB'))+' · Neto '+fleetMoney(sum('revenueB')-sum('requiredB'))+'</p>':'');
}
function serviceAccounts(st,o){
 const ids=new Set(st.transportFleets.purchases.filter(p=>SERVICE_MODES[o.mode].types.includes(p.type)).map(p=>p.id));
 const rows=st.transportFleets.history.filter(h=>h.turn>o.turn).flatMap(h=>h.rows.filter(r=>ids.has(r.fleetId)));
 const total=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
 return '<p>Raporti i operatorit · deri në 48 javë · Kapital fillestar 1 M€ · Të hyra '+fleetMoney(total('revenueB'))+
  ' · Shpenzime '+fleetMoney(total('requiredB'))+' · Prej tyre subvencione '+fleetMoney(total('subsidyB'))+
  ' · Detyrime të regjistruara '+fleetMoney(total('requiredB')-total('paidB'))+' · Neto '+fleetMoney(total('revenueB')-total('requiredB'))+'</p>';
}
function operatorMarkup(st){
 const db=st.transportFleets,e=catalogEscape;
 let html='<details class="card"><summary>Operatorët publikë · '+(db.operators?.length||0)+'</summary><p>Shërbimet ekzistuese mbeten aktive derisa t’ia kalosh flotën një operatori. Ligji hap themelimin. Kapitali i simuluar është 1 M€ për operator. Licenca aktivizohet veçmas. Bordet administrohen te Ndërmarrjet publike.</p>';
 if(!transportActReady(st,'services'))return html+transportActMarkup(st,'services')+'</details>';
 html+='<form class="municipal-ask" onsubmit="event.preventDefault();createServiceOperator(this.mode.value,this.titleField.value,this.manager.value,this.city.value)"><select name="mode" aria-label="Veprimtaria">'+Object.entries(SERVICE_MODES).map(([id,m])=>'<option value="'+id+'">'+m.name+'</option>').join('')+'</select><input name="titleField" placeholder="Emri i ndërmarrjes" minlength="3" maxlength="75" required><input name="manager" placeholder="Drejtori" minlength="3" maxlength="75" required><select name="city" aria-label="Komuna partnere për taksi ose autobusë urbanë">'+st.municipalities.map(m=>'<option value="'+m.id+'">'+e(m.name)+'</option>').join('')+'</select><button class="btn-top">Themelo operatorin</button></form>';
 for(const o of db.operators||[]){
  const select=(k,title,values)=>'<label>'+title+' <select name="'+k+'">'+values.map(n=>'<option value="'+n+'" '+(o[k]===n?'selected':'')+'>'+n+'%</option>').join('')+'</select></label>';
  const assets=db.purchases.filter(p=>SERVICE_MODES[o.mode].types.includes(p.type));
  const rows=(db.history.at(-1)?.rows||[]).filter(r=>assets.some(p=>p.id===r.fleetId));
  const count=assets.reduce((s,p)=>s+p.count,0);
  html+='<h3>'+e(o.name)+'</h3><p>'+SERVICE_MODES[o.mode].name+' · '+(o.mid?'Shërbim lokal në '+e(railName(st,o.mid)):'Shërbim qendror')+' · '+e(o.director)+' · '+(o.licensed?'Licencuar':'Pa licencë')+'</p><p>Bordi i transportit · '+e(boardProfile(st,'transport',st.turnCount)?.appointment||'Ekzistues')+' · '+count+' mjete · '+(count*3)+' vende pune të simuluara · Investime në flotë '+fleetMoney(assets.reduce((s,p)=>s+p.costB,0))+' · Neto javore '+fleetMoney(rows.reduce((s,r)=>s+r.revenueB-r.requiredB,0))+'</p>'+
   serviceAccounts(st,o)+'<form class="municipal-ask" data-mode="'+o.mode+'" onsubmit="event.preventDefault();updateService(this.dataset.mode,this.titleField.value,+this.fare.value,+this.trips.value,+this.maintenance.value,+this.subsidy.value,this.licensed.checked)"><input name="titleField" aria-label="Emri" value="'+e(o.name)+'">'+select('fare','Tarifa',[75,100,125])+select('trips','Frekuenca',[50,100,125])+select('maintenance','Mirëmbajtja',[75,100,125])+select('subsidy','Subvencion mbi koston bazë',[0,10,25])+'<label><input type="checkbox" name="licensed" '+(o.licensed?'checked':'')+'> Licenco shërbimin</label><button class="btn-top">Ruaj kushtet</button></form>';
 }
 return html+'</details>';
}
function transportActReady(st,code){
 const l=activeTransportAct(st,code);
 return !!(l?.status==='PASSED'&&l.voteHistory?.some(v=>v.passed)&&!courtLawFrozen(l,st)&&!courtMajorPending(l,st));
}
function draftTransportAct(code){
 if(!['services','airport'].includes(code))return false;
 return transportCommit(()=>{
  if(activeTransportAct(state,code))throw Error('Nisma ekziston në Kuvend.');
  if(code==='airport'&&airportStage(state)!==3)throw Error('Përfundo negociatat.');
  const airport=code==='airport';
  const l={id:'transport-act:'+(++state.billCounter),title:airport?'Autorizimi i tranzicionit të aeroportit':'Organizimi i operatorëve publikë të transportit',
   desc:airport?'Autorizim i simuluar pas analizës ligjore dhe negociatave. Pagesa kërkon vendim financiar.':'Kornizë e simuluar për operatorët publikë dhe licencimin e shërbimeve. Nuk ndan fonde.',
   sector:airport?'sec_roads':'sec_rail',ministry:'Ministria e Infrastrukturës',proposer:state.parties[state.playerParty].leader,
   costB:0,duration:1,approvalEffect:0,status:'DRAFT',majorityType:'SIMPLE_61',requiredVotes:61,supportParties:state.coalitionParties.slice(),
   voteHistory:[],stageHistory:[{stage:'DRAFT',week:state.turnCount}],applied:false,legalEffectMode:'PROCEDURAL',serviceAct:code};
  initializeCatalogBill(l);state.laws.push(l);
 });
}
function transportActMarkup(st,code){
 const law=activeTransportAct(st,code);
 if(!law)return '<button class="btn-top" data-code="'+code+'" onclick="draftTransportAct(this.dataset.code)">Harto projektligjin</button>';
 return '<p>'+catalogEscape(law.title)+' · '+catalogEscape(shortLawStatus(law))+'</p>'+shortLawActions(law,st.laws.indexOf(law));
}
// These are gameplay quotes, never concession terms or engineering estimates.
const AIRPORT_WORKS={
 runway:{name:'Zgjerim piste',costB:.065,benefit:'kapacitet për 3 avionë shtesë në javë'},
 equipment:{name:'Pajisje tokësore',costB:.012,benefit:'10% më pak shpenzime të flotës ajrore'},
 cargo:{name:'Terminal mallrash',costB:.036,benefit:'shërbim mallrash për fluturimet aktive me kërkesë logjistike'}
};
function airportHas(st,kind){return st.transportFleets?.airport?.completed?.some(a=>a.facility===kind);}
function airportCapacity(st){return st.transportFleets.airport.level*5+(airportHas(st,'runway')?3:0);}
function airportCharges(st){
 if(airportStage(st)!==5)return 0;
 const demand=st.developmentProjects.some(p=>p.status==='COMPLETED'&&['Qendër logjistike','Terminal mallrash','Depo'].includes(p.site?.kind));
 return .05+(airportHas(st,'cargo')&&demand ? .1 : 0);
}
function airportFacilities(st){
 const db=st.transportFleets,ap=db.airport;
 if(airportStage(st)!==5)return '';
 const earned=(db.history.at(-1)?.rows||[]).reduce((s,r)=>s+(r.airportRevenueB||0),0);
 return '<p>Operatori publik · '+fleetMoney(earned)+' nga shërbimet aeroportuale javën e fundit, përfshirë në totalin e transportit. Kontratat e mallrave kërkojnë depo ose terminal logjistik të përfunduar.</p>'+
 Object.entries(AIRPORT_WORKS).map(([kind,s])=>'<p>'+s.name+' · '+s.benefit+' · '+(airportHas(st,kind)?'Në shërbim':ap.project?.facility===kind?'Në ndërtim':'<button class="btn-top" data-kind="'+kind+'" onclick="upgradeAirport(this.dataset.kind)" '+(ap.project||ap.level<2||!agendaExecutive(st)?'disabled':'')+'>'+enterpriseMoney(s.costB)+' · 8 javë</button>')+'</p>').join('');
}
function airportStage(st){return st.transportFleets.airport.transition?.length||0;}
const AIRPORT_STEPS=['Nis analizën ligjore','Shqyrto marrëveshjen','Negocio kushtet','Financo tranzicionin','Cakto operatorin publik'];
const AIRPORT_WAIT=[8,2,2,4,4];
function changeAirportControl(){
 return transportCommit(db=>{
  const ap=db.airport,stage=airportStage(state),steps=ap.transition??=[];
  if(stage>=5||ap.project||state.turnCount<(steps.at(-1)?.turn||0)+AIRPORT_WAIT[stage])throw Error('Prit përfundimin e fazës.');
  if(stage>=3&&!transportActReady(state,'airport'))throw Error('Mungon autorizimi i Kuvendit.');
  const step={turn:state.turnCount};
  if(stage===3){
   if(railBlock(state))throw Error(railBlock(state));
   step.paymentId=enterprisePay(.04,'Tranzicioni i aeroportit','CAPITAL_PAYMENT');
  }
  steps.push(step);
 });
}
function airportMarkup(st){
 const db=st.transportFleets,flights=db.history.at(-1)?.rows.filter(r=>db.purchases.some(p=>p.id===r.fleetId&&p.type==='plane'))||[];
 const passengers=Math.round(flights.reduce((n,r)=>n+(r.revenueB>0?1200*r.count*r.utilization*r.paidB/r.requiredB/(1+(r.airportFactor||0)):0),0));
 const turnover=flights.reduce((n,r)=>n+r.revenueB-(r.airportRevenueB||0),0);
 const ap=st.transportFleets.airport,i=airportStage(st),wait=(ap.transition?.at(-1)?.turn||0)+(AIRPORT_WAIT[i]||0)-st.turnCount;
 return '<p>Prishtinë · Adem Jashari · '+(i===5?'Operator publik i simuluar':'Operim privat me koncesion · Limak Kosovo International Airport')+'</p>'+
 '<p>Kontrata fillestare 20 vjet · zgjatja e raportuar 20 muaj. Tranzicioni në lojë është skenar i negociuar. Kosto e simuluar 40 M€. Të hyrat e aviokompanisë llogariten veçmas.</p>'+
 '<p>Kapacitet i simuluar · '+(airportCapacity(st)*1200)+' udhëtarë në javë · '+(ap.level>=2?'Terminal i zgjeruar':'Terminal bazë')+' · '+(airportHas(st,'runway')?'Pistë e zgjeruar':'Pistë bazë')+'</p>'+
  '<p>Flota e lojës · '+passengers+' udhëtarë javën e fundit · '+fleetMoney(turnover)+' të hyra nga fluturimet. Investime publike '+enterpriseMoney([...(ap.completed||[]),...(ap.project?[ap.project]:[])].reduce((s,p)=>s+p.costB,0))+'</p>'+
  '<p>Niveli 2 · Terminal për udhëtarë dhe hapja e investimeve të specializuara. Niveli 3 · Kapacitet shtesë. Vlerat janë skenarë të simuluar.</p>'+airportFacilities(st)+works3DButton('BKPR')+
  (i===5?'':i===3&&!transportActReady(st,'airport')?transportActMarkup(st,'airport'):
 '<button class="btn-top" onclick="changeAirportControl()" '+(wait>0||ap.project||!agendaExecutive(st)?'disabled':'')+'>'+AIRPORT_STEPS[i]+(wait>0?' · prit '+wait+' javë':'')+'</button>');
}
function operatorFor(st,type){
 return st.transportFleets?.operators?.find(o=>SERVICE_MODES[o.mode].types.includes(type));
}
function serviceNameValid(s){return typeof s==='string'&&s.trim().length>=3&&s.length<=75&&!/[<>\x00-\x1f]/.test(s);}
function createServiceOperator(mode,name,director,mid){
 return transportCommit(db=>{
  if(!transportActReady(state,'services')||!Object.hasOwn(SERVICE_MODES,mode)||!serviceNameValid(name)||!serviceNameValid(director))throw Error('Kërkohet ligji në fuqi, emri dhe drejtori.');
  if(state.stateEnterprises.companies.transport.mode==='PRIVATIZED'||railBlock(state))throw Error('Kontrollo pronësinë publike dhe kufizimet kapitale.');
  if(SERVICE_MODES[mode].types.some(t=>operatorFor(state,t)))throw Error('Flota e këtij shërbimi i është caktuar një operatori.');
  const local=['urban','taxi'].includes(mode);
  if(local&&!state.developmentProjects.some(p=>p.type==='TRANSPORT'&&p.municipalityId===mid&&p.status==='COMPLETED'&&(!p.site||p.site.kind===SITE_TYPES.TRANSPORT[1])))throw Error('Kërkohet terminal ose projekt transporti urban i përfunduar në komunën partnere.');
  const paymentId=enterprisePay(.001,'Kapitali fillestar · '+mode,'CAPITAL_PAYMENT');
  (db.operators??=[]).push({name:name.trim(),director:director.trim(),mode,mid:local?mid:null,turn:state.turnCount,paymentId,licensed:false,fare:100,trips:100,maintenance:100,subsidy:0});
 });
}
function updateService(mode,name,fare,trips,maintenance,subsidy,licensed){
 return transportCommit(db=>{
  const o=db.operators?.find(v=>v.mode===mode);
  if(!o||!transportActReady(state,'services')||state.stateEnterprises.companies.transport.mode==='PRIVATIZED')throw Error('Operatori nuk është i autorizuar.');
  Object.assign(o,{name:name.trim(),fare,trips,maintenance,subsidy,licensed});
  validateServiceRegister(state);
 });
}
function validateServiceRegister(st){
 const db=st.transportFleets,used=new Set(),names=new Set(),fail=()=>{throw Error('Regjistri i operatorëve është i pavlefshëm.');};
 function paid(id,turn,source,amount){
  const r=st.publicFinance.ledger.find(r=>r.id===id);
  if(!r||r.turn!==turn||r.type!=='CAPITAL_PAYMENT'||r.source!==source||Math.abs(r.amountB+amount)>1e-9)fail();
 }
 const steps=db.airport?.transition??[];
 if(!Array.isArray(steps)||steps.length>5)fail();
 steps.forEach((s,i)=>{
  if(!Number.isInteger(s.turn)||s.turn>st.turnCount||s.turn<(steps[i-1]?.turn||0)+AIRPORT_WAIT[i])fail();
  if(i===3)paid(s.paymentId,s.turn,'Tranzicioni i aeroportit',.04);
 });
 if(db.operators!==undefined&&!Array.isArray(db.operators))fail();
 for(const o of db.operators||[]){
  if(!Object.hasOwn(SERVICE_MODES,o.mode)||!serviceNameValid(o.name)||!serviceNameValid(o.director)||names.has(o.name.toLowerCase())||typeof o.licensed!=='boolean'||!Number.isInteger(o.turn)||o.turn>st.turnCount||
     ![75,100,125].includes(o.fare)||![50,100,125].includes(o.trips)||![75,100,125].includes(o.maintenance)||![0,10,25].includes(o.subsidy))fail();
  if(['urban','taxi'].includes(o.mode)?!st.municipalities.some(m=>m.id===o.mid):o.mid!==null)fail();
  for(const t of SERVICE_MODES[o.mode].types){if(used.has(t))fail();used.add(t);}
  names.add(o.name.toLowerCase());paid(o.paymentId,o.turn,'Kapitali fillestar · '+o.mode,.001);
 }
}
function servicePlan(st,type,extra=0){
 const rail=['passenger','freight'].includes(type),o=operatorFor(st,type);
 const fleet=(st.transportFleets?.purchases||[]).filter(p=>p.type===type);
 const n=extra+fleet.reduce((s,p)=>s+p.count,0);
 const lines=rail?railLines(st).filter(p=>p.status==='COMPLETED'&&[type,'both'].includes(p.service)&&['OPERATIONAL','EARLY'].includes(commissionRecord(st,railKey(p))?.status)):[];
 const towns=new Set(lines.flatMap(p=>p.stops));
 const stations=st.developmentProjects.filter(p=>p.status==='COMPLETED'&&p.site&&(rail?lines.some(line=>line.plan.places?line.plan.places.includes(p.site.place):line.stops.includes(p.municipalityId))&&[SITE_TYPES.TRANSPORT[0],...(type==='freight'?[SITE_TYPES.TRANSPORT[2]]:[])].includes(p.site.kind):(!o?.mid||p.municipalityId===o.mid)&&p.site.kind===SITE_TYPES.TRANSPORT[1]));
 const levels=stations.reduce((s,p)=>s+p.site.level,0);
 const strength=rail?fieldStrength(st,'sec_rail','rail'):fieldStrength(st,'sec_roads','maintenance');
 const blocked=st.stateEnterprises?.companies?.transport?.mode==='PRIVATIZED'?'Operator privat · pa arkëtime publike.':o&&(!o.licensed||!transportActReady(st,'services')||st.stateEnterprises.companies.transport.mode==='PRIVATIZED')?'Licenca e operatorit nuk është aktive.':
  rail&&!lines.length?'Kërkohet linjë e pranuar për këtë shërbim.':rail&&!strength?'Financo mirëmbajtjen e shinave te sektorët.':'';
 const [unit,frequency,wagons]=SERVICE_BASE[type],fare=(o?.fare??100)/100,trips=Math.round(frequency*(o?.trips??100)/100),maintenance=(o?.maintenance??100)/100;
 const routes=routeRows(st).filter(r=>r.status==='COMPLETED'&&commissionOpen(st,'ROUTE|'+r.id));
 const builtRoads=mappedRoadProjects(st).filter(p=>p.status==='COMPLETED'&&(!o?.mid||municipalRoadCities(p).includes(o.mid)));
 const corridors=new Set(builtRoads.flatMap(p=>municipalRoadCities(p)));
 const access=o?.mid?KOSOVO_SETTLEMENTS[o.mid].filter(([id])=>ATLAS_ACCESS[id]?.[1]>0).length:0;
 const infrastructure=rail?lines.reduce((s,p)=>s+(commissionRecord(st,railKey(p)).status==='EARLY' ? .5 : 1),0)*3+levels:(o?.mid?Math.min(20,3+access):20)+levels*4+routes.length*3+corridors.size;
 const cap=Math.min(n,infrastructure)*unit*trips;
 const areas=st.municipalities.filter(m=>rail?towns.has(m.id):!o?.mid||m.id===o.mid);
 const metric=type==='freight'?'employment':'connectivity';
 const index=areas.reduce((s,m)=>s+(st.municipalityProfiles[m.id]?.[metric]||0),0)/Math.max(1,areas.length);
 const board=boardProfile(st,'transport',st.turnCount);
 const delivery=board?.appointment==='EXPERT'&&board.readyTurn<=st.turnCount?1.1:st.stateEnterprises?.companies?.transport?.mode==='PROFITABLE'?1.05:1;
 const demand=Math.round(delivery*infrastructure*unit*frequency*(.7+index/10)*(2-fare));
 const volume=blocked?0:Math.floor(Math.min(cap,demand)*Math.min(1,maintenance));
 const factor=rail?Math.min(1.6,.7+strength*.15+.05*lines.length+.05*levels):Math.min(2,1+strength*.08+fieldStrength(st,'sec_env','urbanisation')*.08+.05*routes.length+.03*levels+.02*corridors.size);
 return {n,lines:rail?lines.length:routes.length+builtRoads.length,levels,blocked,volume,trips,capacity:cap,demand,wagons:n*wagons,utilization:n?Math.min(2,factor*fare*volume/(n*unit*frequency)):0,
 operating: .7*trips/frequency,maintenance:.3*maintenance,subsidy:volume?(o?.subsidy||0)/100:0};
}

