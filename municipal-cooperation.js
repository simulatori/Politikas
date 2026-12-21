// The 114 catalogue templates stay intact. A road requested by a mayor uses
// the same inbox, review, grant, expenditure and gradual effects as a template.
function canRequestMunicipalProposal(st){
    const requests=municipal14RequestRecords(st);
    return !requests.some(r=>r.createdTurn===st.turnCount)&&requests.filter(r=>r.status==='PENDING').length<2;
}
let reliefGraph;
function roadNeighbors(id){
    if(!reliefGraph){
        reliefGraph=new Map();
        for(const [a,b,rise] of ROAD_RELIEF_V1){
            for(const [u,v] of [[a,b],[b,a]]){
                if(!reliefGraph.has(u))reliefGraph.set(u,new Map());
                reliefGraph.get(u).set(v,rise);
            }
        }
    }
    return reliefGraph.get(id)||new Map();
}
function municipalRoadCities(p){
    return p.roadPlan?[...new Set(settlementTrace(p.roadPlan.ids).map(v=>v.city))]:[p.municipalityId];
}
function roadSegment(a,b){return Math.min(a,b)+'-'+Math.max(a,b);}
function chooseAsphaltRoute(mid,count,cities,blocked){
    if(!Number.isInteger(count)||count<2||count>5||!Number.isInteger(cities)||cities<1||cities>Math.min(3,count))return null;
    const points=settlementPoints();
    let options=KOSOVO_SETTLEMENTS[mid].map(([id])=>({ids:[id],towns:[mid],score:0}));
    for(let i=1;i<count;i++){
        const next=[];
        for(const route of options){
            const a=points.get(route.ids.at(-1));
            for(const [id,rise] of roadNeighbors(a.id)){
                const b=points.get(id);
                if(route.ids.includes(id)||blocked.has(roadSegment(a.id,id)))continue;
                if(b.city!==a.city&&route.towns.includes(b.city))continue;
                const towns=b.city===a.city?route.towns:route.towns.concat(b.city);
                if(towns.length>cities||towns.length+count-i-1<cities)continue;
                const km=settlementDistance([a.id,id],a.city,b.city);
                // Scenario limit for mean absolute gradient on a straight corridor.
                if(rise>km*150)continue;
                const prev=points.get(route.ids.at(-2));
                if(prev&&(a.x-prev.x)*(b.x-a.x)+(a.y-prev.y)*(b.y-a.y)<0)continue;
                next.push({ids:route.ids.concat(id),towns,score:route.score+km+rise/100});
            }
        }
        next.sort((a,b)=>a.score-b.score);
        // Keep alternatives near different administrative borders.
        const seen=new Set();
        options=next.filter(r=>{
            const key=r.towns.join('/')+'-'+r.ids.at(-1);
            if(seen.has(key))return false;
            seen.add(key);return true;
        }).slice(0,160);
        if(!options.length)return null;
    }
    return {kind:cities===1?'LOCAL':'REGIONAL',ids:options[0].ids,reliefVersion:1};
}
function municipalRoadTerms(plan){
    const info=settlementRoadInfo(plan),spec=MUNICIPAL_PROJECT_CATALOG.find(c=>c.type==='ROAD_RURAL');
    const km=Math.round(info.km*10)/10;
    if(plan.reliefVersion!==undefined){
        const towns=municipalRoadCities({roadPlan:plan});
        if(plan.reliefVersion!==1||plan.ids.length>5||towns.length>3||plan.kind!==(towns.length===1?'LOCAL':'REGIONAL'))throw Error('Trase komunale e pavlefshme.');
        let rise=0;
        for(let i=1;i<plan.ids.length;i++){
            const a=info.points[i-1],b=info.points[i],delta=roadNeighbors(a.id).get(b.id);
            if(delta===undefined||delta>150*settlementDistance([a.id,b.id],a.city,b.city))throw Error('Segment pa profil të përshtatshëm.');
            rise+=delta;
        }
        const effort=info.km+rise/100;
        return {km,mid:info.from,rise,grade:rise/(10*info.km),costM:Math.round((spec.costRangeM[0]+effort*13/15)*100)/100,duration:Math.ceil(spec.weeksRange[0]+effort*10/15)};
    }
    // Interpolate inside the existing rural-road scenario ranges. No real bid prices.
    const referenceKm=15; // Scenario distance at which both catalogue ranges reach their maximum.
    const share=clamp(km/referenceKm,0,1);
    const scaled=range=>range[0]+(range[1]-range[0])*share;
    return {km,mid:info.from,costM:Math.round(scaled(spec.costRangeM)*100)/100,duration:Math.round(scaled(spec.weeksRange))};
}
function validateMunicipalCooperation(st,records){
    if(st.municipalCollection!==undefined&&typeof st.municipalCollection!=='boolean')throw Error('Vendimi për inkasim është i pavlefshëm.');
    const cities=new Set();
    for(const p of records){
        if(p.roadPlan===undefined)continue;
        const terms=municipalRoadTerms(p.roadPlan);
        if((!p.roadPlan.reliefVersion&&(p.roadPlan.kind!=='LOCAL'||p.roadPlan.ids.length!==2))||p.id!=='asphalt_'+terms.mid||p.municipalityId!==terms.mid||
            cities.has(terms.mid)||!p.requestIssued||p.field!=='transport'||p.metric!=='connectivity'||p.sector!=='sec_roads'||
            p.costB!==terms.costM/1000||p.duration!==terms.duration)throw Error('Propozimi i asfaltimit nuk përputhet me trasenë.');
        cities.add(terms.mid);
    }
}
function requestMunicipalAsphalt(mid,count=2,cities=1){
    const used=new Set(municipal14Records(state).filter(p=>p.roadPlan).map(p=>p.municipalityId));
    const rank=m=>state.municipalityProfiles?.[m.id]?.connectivity??10;
    const candidates=state.municipalities.filter(m=>(!mid||m.id===mid)&&!used.has(m.id)&&KOSOVO_SETTLEMENTS[m.id]?.length)
        .sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));
    const blocked=new Set();
    for(const p of mappedRoadProjects(state)){
        if(!['LOCAL','REGIONAL'].includes(p.roadPlan.kind))continue;
        p.roadPlan.ids.slice(1).forEach((b,i)=>blocked.add(roadSegment(p.roadPlan.ids[i],b)));
    }
    for(const m of candidates){
        const plan=chooseAsphaltRoute(m.id,count,cities,blocked);
        if(!plan)continue;
        const {km,costM,duration,rise,grade}=municipalRoadTerms(plan),title='Asfaltim · '+routePlaceNames(plan.ids);
        const names=municipalRoadCities({roadPlan:plan}).map(id=>state.municipalities.find(v=>v.id===id).name);
        const description=names.join(' → ')+' · '+km.toFixed(1)+' km mes pikave · '+rise+' m ngjitje e zbritje gjithsej · pjerrësi mesatare absolute '+grade.toFixed(1)+'%. Afati i simuluar '+duration+' javë. Granti paguhet një herë dhe përmirëson lidhshmërinë në çdo komunë pjesëmarrëse';
        const p=municipalProjectSpec(state,m,'asphalt_'+m.id,[title,'transport',description,costM,duration]);
        p.roadPlan=plan;p.approvedFundingB=0;
        state.governmentCatalog.projects.push(p);
        return createMunicipal14Request(m.id,p);
    }
    return null;
}
function askMayorForRoad(mid,count=2,cities=1){
    let request;
    const ok=governmentCrisisCommit(()=>{
        if(!canRequestMunicipalProposal(state))throw Error('Shqyrto kërkesat e hapura ose prit javën tjetër.');
        request=requestMunicipalAsphalt(mid,count,cities);
        if(!request)throw Error('Nuk u gjet trase e përshtatshme. Ndrysho numrin e vendbanimeve, komunat ose pikën e nisjes.');
    });
    if(ok)openMunicipal14Request(request.id);
    return ok;
}

// Recover a share of the existing informal tax gap. Never debit municipal funds
// or apply the multiplier to dividends, document fees, foreign projects or aid.
const MUNICIPAL_COLLECTION_SOURCE='ATK · inkasim përmes shërbimeve komunale';
function municipalRecovery(st,base,preview=false){
    if(!preview&&!st.municipalCollection)return 0;
    const gap=clamp(((st.informalEconomy??30)-sectorExpansionSum(st,'informal'))/100,0,1);
    if(gap<=0||gap>=1||!(base>0)||!st.municipalities?.length)return 0;
    let access=0;
    for(const m of st.municipalities){
        const profile=st.municipalityProfiles?.[m.id];
        for(const key of ['services','connectivity']){
            const score=profile?.[key];
            if(Number.isFinite(score))access+=clamp(score,0,10);
        }
    }
    const coverage=access/(20*st.municipalities.length);
    const domestic=Math.max(0,base-securityCustomsLoss(st,base));
    const collected=domestic*fiscalCollectionFactor(st);
    const missing=Math.max(0,Math.min(domestic-collected,collected*gap/(1-gap)));
    return fiscalRound(missing*coverage/FISCAL_WEEKS);
}
function toggleMunicipalCollection(){
    return governmentCrisisCommit(()=>{state.municipalCollection=!state.municipalCollection;});
}
function municipalCollectionMarkup(st){
    const estimate=municipalRecovery(st,st.taxRevenueB,true),enabled=!!st.municipalCollection;
    const last=st.publicFinance?.lastWeek;
    const credited=st.publicFinance?.ledger?.findLast(r=>r.turn===last&&r.source===MUNICIPAL_COLLECTION_SOURCE)?.amountB||0;
    return `<div class="municipal-income"><strong>Inkasimi javor · ${enabled?'aktiv':'joaktiv'}</strong>
        <span>Vlerësim me programin aktiv <b>${enterpriseMoney(estimate)} / javë</b></span>
        <span>Inkasuar javën e fundit <b>${enterpriseMoney(credited)}</b></span>
        ${agendaExecutive(st)?`<button class="btn-top" type="button" data-collection onclick="toggleMunicipalCollection()">${enabled?'Pezullo':'Aktivizo'} inkasimin</button>`:''}
        <small>ATK mbledh një pjesë të tatimeve të humbura nga informaliteti. Shërbimet dhe lidhjet rrugore më të mira rrisin mbulimin. Të hyrat vetanake i mbeten komunës. Ndryshimi vlen nga java tjetër.</small></div>`;
}
function renderMunicipalCooperation(){
    const host=document.getElementById('municipalCooperation');if(!host)return;
    const e=catalogEscape,requests=municipal14RequestRecords(state),pending=requests.filter(r=>r.status==='PENDING').sort((a,b)=>a.dueTurn-b.dueTurn);
    const projects=municipal14Records(state).filter(p=>p.requestIssued&&['REVIEW','APPROVED','DEFERRED','DELAYED'].includes(p.status));
    const towns=state.municipalities.filter(m=>KOSOVO_SETTLEMENTS[m.id]?.length&&!municipal14Find('asphalt_'+m.id)).sort((a,b)=>a.name.localeCompare(b.name,'sq'));
    const town=id=>e(state.municipalities.find(m=>m.id===id)?.name||id);
    const chosen=document.getElementById('proposalCity')?.value;
    host.innerHTML=`<div class="municipal-desk"><div><h3>Propozimet e komunave · ${pending.length+projects.length} të hapura</h3>
    ${pending.map(r=>`<button class="municipal-case" data-mayor-request="${e(r.id)}"><strong>${town(r.municipalityId)} · ${e(r.title)}</strong><span>${e(r.senderName)} · ${enterpriseMoney(r.proposedCostB)} · Afati ${e(diplomaticDate(r.dueTurn))}</span></button>`).join('')}
    ${projects.map(p=>`<button class="municipal-case" data-grant-case="${e(p.id)}"><strong>${town(p.municipalityId)} · ${e(p.title)}</strong><span>${e(MUNICIPAL_14_STATUS[p.status])} · ${enterpriseMoney(p.costB)}${p.status==='REVIEW'?' · Vendimi nga '+e(diplomaticDate(p.reviewTurn+1)):''}</span></button>`).join('')}
    <small>Kryetarët dërgojnë kërkesa çdo katër javë. Çdo komunë mund të udhëheqë një asfaltim. Zgjidh nisjen dhe madhësinë e lidhjes. Loja kërkon pika të afërta me pjerrësi më të ulët. <a href="settlement-sources.html#relief" target="_blank" rel="noopener">Si matet relievi?</a></small>
    ${agendaExecutive(state)&&towns.length?`<div class="municipal-ask"><select id="proposalCity" aria-label="Komuna për asfaltim">${towns.map(m=>`<option value="${e(m.id)}" ${chosen===m.id?'selected':''}>${e(m.name)}</option>`).join('')}</select>
    <select id="proposalStops" aria-label="Numri i vendbanimeve">${[2,3,4,5].map(n=>`<option value="${n}">${n} vendbanime</option>`).join('')}</select>
    <select id="proposalTowns" aria-label="Numri i komunave"><option value="1">1 komunë</option><option value="2">2 komuna</option><option value="3" disabled>3 komuna</option></select>
    <button class="btn-top" data-ask-road ${canRequestMunicipalProposal(state)?'':'disabled'}>Kërko asfaltim</button></div>
    ${canRequestMunicipalProposal(state)?'':'<small>Lejohet një kërkesë e re në javë dhe deri në dy të hapura.</small>'}`:''}
    </div>${municipalCollectionMarkup(state)}</div>`;
    if(!host.querySelectorAll)return;
    for(const b of host.querySelectorAll('[data-mayor-request]'))b.onclick=()=>openMunicipal14Request(b.dataset.mayorRequest);
    for(const b of host.querySelectorAll('[data-grant-case]'))b.onclick=()=>openMunicipalProject14(b.dataset.grantCase);
    const ask=host.querySelector('[data-ask-road]');
    if(ask){
        const stops=host.querySelector('#proposalStops'),cities=host.querySelector('#proposalTowns');
        stops.onchange=()=>{
            cities.options[2].disabled=+stops.value<3;
            if(+cities.value>+stops.value)cities.value=stops.value;
        };
        ask.onclick=()=>askMayorForRoad(document.getElementById('proposalCity').value,+stops.value,+cities.value);
    }
}
