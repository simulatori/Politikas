// The 114 catalogue templates stay intact. A road requested by a mayor uses
// the same inbox, review, grant, expenditure and gradual effects as a template.
function canRequestMunicipalProposal(st){
    const requests=municipal14RequestRecords(st);
    return !requests.some(r=>r.createdTurn===st.turnCount)&&requests.filter(r=>r.status==='PENDING').length<2;
}
function municipalRoadTerms(plan){
    const info=settlementRoadInfo(plan),spec=MUNICIPAL_PROJECT_CATALOG.find(c=>c.type==='ROAD_RURAL');
    const km=Math.round(info.km*10)/10;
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
        if(p.roadPlan.kind!=='LOCAL'||p.roadPlan.ids.length!==2||p.id!=='asphalt_'+terms.mid||p.municipalityId!==terms.mid||
            cities.has(terms.mid)||!p.requestIssued||p.field!=='transport'||p.metric!=='connectivity'||p.sector!=='sec_roads'||
            p.costB!==terms.costM/1000||p.duration!==terms.duration)throw Error('Propozimi i asfaltimit nuk përputhet me trasenë.');
        cities.add(terms.mid);
    }
}
function requestMunicipalAsphalt(mid){
    const used=new Set(municipal14Records(state).filter(p=>p.roadPlan).map(p=>p.municipalityId));
    const rank=m=>state.municipalityProfiles?.[m.id]?.connectivity??10;
    const candidates=state.municipalities.filter(m=>(!mid||m.id===mid)&&!used.has(m.id)&&KOSOVO_SETTLEMENTS[m.id]?.length>=2)
        .sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));
    for(const m of candidates){
        const ids=KOSOVO_SETTLEMENTS[m.id].map(row=>row[0]);
        const origin=ids[(state.turnCount+ids.length)%ids.length];
        const routes=ids.filter(id=>id!==origin).map(id=>({kind:'LOCAL',ids:[origin,id]}));
        const existing=new Set(state.developmentProjects.filter(p=>p.roadPlan&&p.status!=='CANCELLED').map(p=>settlementRoadInfo(p.roadPlan).link));
        const plan=routes.map(plan=>({plan,info:settlementRoadInfo(plan)})).filter(r=>!existing.has(r.info.link)).sort((a,b)=>a.info.km-b.info.km)[0]?.plan;
        if(!plan)continue;
        const {km,costM,duration}=municipalRoadTerms(plan),title='Asfaltim · '+routePlaceNames(plan.ids);
        const description='Lidhje lokale prej rreth '+km.toFixed(1)+' km mes pikave. Komuna kërkon grant për '+duration+' javë punime. Trase dhe preventiv të simuluar';
        const p=municipalProjectSpec(state,m,'asphalt_'+m.id,[title,'transport',description,costM,duration]);
        p.roadPlan=plan;p.approvedFundingB=0;
        state.governmentCatalog.projects.push(p);
        return createMunicipal14Request(m.id,p);
    }
    return null;
}
function askMayorForRoad(mid){
    let request;
    const ok=governmentCrisisCommit(()=>{
        if(!canRequestMunicipalProposal(state))throw Error('Shqyrto kërkesat e hapura ose prit javën tjetër.');
        request=requestMunicipalAsphalt(mid);
        if(!request)throw Error('Nuk ka një trase tjetër të disponueshme për këtë komunë.');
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
    const towns=state.municipalities.filter(m=>KOSOVO_SETTLEMENTS[m.id]?.length>=2&&!municipal14Find('asphalt_'+m.id)).sort((a,b)=>a.name.localeCompare(b.name,'sq'));
    const town=id=>e(state.municipalities.find(m=>m.id===id)?.name||id);
    const chosen=document.getElementById('proposalCity')?.value;
    host.innerHTML=`<div class="municipal-desk"><div><h3>Propozimet e komunave · ${pending.length+projects.length} të hapura</h3>
    ${pending.map(r=>`<button class="municipal-case" data-mayor-request="${e(r.id)}"><strong>${town(r.municipalityId)} · ${e(r.title)}</strong><span>${e(r.senderName)} · ${enterpriseMoney(r.proposedCostB)} · Afati ${e(diplomaticDate(r.dueTurn))}</span></button>`).join('')}
    ${projects.map(p=>`<button class="municipal-case" data-grant-case="${e(p.id)}"><strong>${town(p.municipalityId)} · ${e(p.title)}</strong><span>${e(MUNICIPAL_14_STATUS[p.status])} · ${enterpriseMoney(p.costB)}${p.status==='REVIEW'?' · Vendimi nga '+e(diplomaticDate(p.reviewTurn+1)):''}</span></button>`).join('')}
    <small>Kryetarët dërgojnë kërkesa çdo katër javë. Mund të kërkosh edhe një propozim asfaltimi për komunë me të paktën dy vendbanime.</small>
    ${agendaExecutive(state)&&towns.length?`<div class="municipal-ask"><select id="proposalCity" aria-label="Komuna për asfaltim">${towns.map(m=>`<option value="${e(m.id)}" ${chosen===m.id?'selected':''}>${e(m.name)}</option>`).join('')}</select>
    <button class="btn-top" data-ask-road ${canRequestMunicipalProposal(state)?'':'disabled'}>Kërko asfaltim</button></div>
    ${canRequestMunicipalProposal(state)?'':'<small>Lejohet një kërkesë e re në javë dhe deri në dy të hapura.</small>'}`:''}
    </div>${municipalCollectionMarkup(state)}</div>`;
    if(!host.querySelectorAll)return;
    for(const b of host.querySelectorAll('[data-mayor-request]'))b.onclick=()=>openMunicipal14Request(b.dataset.mayorRequest);
    for(const b of host.querySelectorAll('[data-grant-case]'))b.onclick=()=>openMunicipalProject14(b.dataset.grantCase);
    const ask=host.querySelector('[data-ask-road]');
    if(ask)ask.onclick=()=>askMayorForRoad(document.getElementById('proposalCity').value);
}
