// The existing parcel is the first tenancy. Only extra units draw incremental grid load.
const PARK_EXTRA_UNITS=2;
function parkMW(){return assetMW({sector:'light',level:1});}
function parkLive(st,id){
    return !!id&&(st.foreignInvestments?.bidders||[]).some(b=>b.id===id&&['NEGOTIATING','SIGNED','COMPLETED'].includes(b.status))&&!socioAnchorClosed(st,id);
}
function parkTenants(st){
    return (socioDB(st)?.cases||[]).filter(r=>r.kind==='SITES'&&r.parkUnit===true&&parkLive(st,r.source));
}
function parkProject(st,city){
    return (st.developmentProjects||[]).find(p=>p.municipalityId===city&&p.type==='ECONOMIC_ZONE'&&['ACTIVE','COMPLETED'].includes(stateDevelopmentGroup(p)));
}
function parkReady(st,city){
    const p=institutionDB(st)?.parcels[city];
    return p?.use==='INDUSTRY'&&stateDevelopmentGroup(parkProject(st,city)||{})==='COMPLETED'
        &&!institutionRows(st,'LAND').some(r=>r.source===city&&['ACTIVE','WAITING'].includes(r.status));
}
function parkSlots(st,city){
    const parcel=institutionDB(st)?.parcels[city];
    const extra=parkTenants(st).filter(r=>r.city===city).length;
    return {base:parkLive(st,parcel?.occupant),extra};
}
function parkCandidates(st,top){
    const result=top.slice();
    for(const m of st.municipalities){
        if(result.includes(m.id)||!parkReady(st,m.id))continue;
        const {base,extra}=parkSlots(st,m.id);
        if(!base||extra<PARK_EXTRA_UNITS)result.push(m.id);
    }
    return result;
}
function parkReserve(st,r){
    if(!parkReady(st,r.city))throw Error('Parcela është rezervuar për një investim tjetër.');
    if(parkSlots(st,r.city).extra>=PARK_EXTRA_UNITS)throw Error('Parku nuk ka vende të lira.');
    const grid=resourceEnergy(st);
    if(grid.capacity-grid.demand<parkMW())throw Error('Për vendin shtesë duhen '+parkMW()+' MW të lira në rrjet.');
    r.parkUnit=true;
}
function validateParkUnits(st){
    const cities=new Map(),ids=new Set();
    for(const r of socioDB(st)?.cases||[]){
        if(r.parkUnit===undefined)continue;
        if(r.parkUnit!==true||r.kind!=='SITES'||!r.choice||!r.city||ids.has(r.source))throw Error('Rezervim industrial i pavlefshëm.');
        ids.add(r.source);
        if(!parkLive(st,r.source))continue;
        const count=(cities.get(r.city)||0)+1;
        if(!parkReady(st,r.city)||count>PARK_EXTRA_UNITS||institutionDB(st).parcels[r.city].occupant===r.source)throw Error('Kapaciteti i parkut industrial nuk përputhet.');
        cities.set(r.city,count);
    }
}
// Established network consumers retain priority. Allocate remaining power in reservation order.
const parkGridBase=resourceEnergy;
resourceEnergy=function(st){
    const grid=parkGridBase(st),tenants=parkTenants(st);
    if(!tenants.length)return grid;
    const demand=tenants.length*parkMW();
    const supplied=Math.min(tenants.length,Math.max(0,Math.floor((grid.capacity-grid.demand)/parkMW())));
    return {...grid,demand:grid.demand+demand,used:grid.used+supplied*parkMW(),parkMW:demand,
        parkOutages:new Set(tenants.slice(supplied).map(r=>r.source))};
};
function parkOutage(st,b){
    return !!socioCase('SITES',b.id,st)?.parkUnit&&resourceEnergy(st).parkOutages?.has(b.id);
}
function openParkProject(city){
    if(!agendaExecutive(state)||institutionDB()?.parcels[city]?.use!=='INDUSTRY'||parkProject(state,city))return false;
    openDevelopmentProjectModal();
    const type=document.getElementById('devProjType');
    if(!type)return false;
    const cat=DEVELOPMENT_PROJECT_CATALOG.find(t=>t.type==='ECONOMIC_ZONE');
    type.value=cat.type;
    document.getElementById('devProjMuni').value=city;
    document.getElementById('devProjName').value=cat.name+' · '+socioName(state,city);
    document.getElementById('devProjCost').value=cat.costRangeM[0];
    document.getElementById('devProjWeeks').value=cat.weeksRange[0];
    developmentProjectTypeChanged();
}
function industrialParkMarkup(st,city){
    if(!institutionDB(st)||!st.productionResources)return '';
    const grid=resourceEnergy(st),e=catalogEscape;
    const ready=st.municipalities.filter(m=>parkReady(st,m.id));
    const links=ready.map(m=>`<button class="btn-top" data-park="${m.id}">${e(m.name)}</button>`).join('');
    const head=`<b>Zona industriale · ${ready.length} të gatshme</b>
      <small>Rrjeti · ${grid.capacity} MW kapacitet · ${grid.demand} MW kërkesë · ${grid.parkMW||0} MW për vendet shtesë</small>
      <div class="portfolio-tabs">${links}<button class="btn-top" onclick="openProductionResources();focusProductionResource('energy')">Menaxho energjinë</button></div>`;
    const p=institutionDB(st).parcels[city];
    if(!p)return head+'<small>Zgjidh një komunë në hartë për të planifikuar parkun.</small>';
    const land=institutionRows(st,'LAND').findLast(r=>r.source===city&&institutionLive(r));
    const project=parkProject(st,city),slots=parkSlots(st,city);
    let action='';
    if(land?.status==='OPEN'){
        const key=p.use==='SOLD'?'BUYBACK':'INDUSTRY';
        action=institutionChoiceAllowed(land,key,st)?`<button class="btn-top" onclick="chooseInstitutionCase('${land.id}','${key}')">${e(INSTITUTIONAL_IDEAS.LAND.choices[key][0])}</button>`:'Shqyrtimi i parcelës është i hapur.';
    }else if(land)action=land.status==='WAITING'?e(land.blockReason||'Në pritje'):'Procedura e parcelës · '+Math.max(0,land.dueTurn-st.turnCount)+' javë të mbetura';
    else if(p.use!=='INDUSTRY'){
        const reason=institutionReason('LAND',city,st);
        action=reason?e(reason):`<button class="btn-top" onclick="openInstitutionCase('LAND','${city}')">Hap shqyrtimin e parcelës</button>`;
    }else if(!project)action=`<button class="btn-top" onclick="openParkProject('${city}')">Projekto parkun e biznesit</button>`;
    else if(!parkReady(st,city))action=`Në ndërtim · ${e(project.name)} · ${project.weeksLeft} / ${project.weeksTotal} javë të mbetura`;
    else action=`${Number(slots.base)+slots.extra} / ${1+PARK_EXTRA_UNITS} vende të zëna · Parku merr pjesë në negociatat e reja për vendndodhjen.`;
    return head+`<strong>${e(socioName(st,city))} · ${p.use==='INDUSTRY'?'Zonim industrial':p.use==='SOLD'?'Parcelë e shitur':'Nevojitet zonimi industrial'}</strong>
        <small>Pas zonimit dhe ndërtimit, parku pranon deri në tri kompani. Çdo vend shtesë kërkon ${parkMW()} MW. Mungesa e energjisë pengon nënshkrimin dhe ndërtimin.</small>
        <div class="portfolio-tabs">${action}</div>`;
}
