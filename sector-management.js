/* National service quality and physical capacity. All amounts in B euros. */
function sectorCategory(id,label,unitM,building,costM,weeks,sponsor,share){return {id,label,unitB:unitM/1000,building,costB:costM/1000,weeks,sponsor:sponsor||null,share:share||0};}
const SECTOR_MANAGEMENT_DEFS={
    sec_edu:[sectorCategory('teachers','Trajnimi i mësimdhënësve',.5,'Qendër trajnimi për mësimdhënës',8,6,'EU',.5),sectorCategory('primary','Shkollat Fillore',.35,'Shkollë e re fillore',12,8),sectorCategory('secondary','Shkollat e Mesme',.4,'Shkollë e re e mesme',18,10),sectorCategory('universities','Universitetet',.6,'Kampus i ri universitar',45,14),sectorCategory('tutoring','Mësimi Shtesë',.15,'Qendër e mësimit shtesë',4,4)],
    sec_health:[sectorCategory('staff','Trajnimi i personelit shëndetësor',.4,'Qendër simulimi klinik',10,6,'EU',.4),sectorCategory('primary','Kujdesi parësor',.35,'Qendër e re shëndetësore',15,8),sectorCategory('hospitals','Spitalet dhe klinikat',.7,'Spital i ri',65,16),sectorCategory('prevention','Parandalimi dhe diagnostikimi',.25,'Laborator diagnostik',12,8,'EU',.3)],
    sec_police:[sectorCategory('training','Trajnimi policor',.3,'Qendër trajnimi policor',10,6),sectorCategory('patrol','Patrullimi dhe reagimi',.3,'Stacion i ri policor',9,7),sectorCategory('investigation','Hetimet dhe forenzika',.35,'Laborator forenzik',16,9),sectorCategory('border','Kontrolli kufitar',.25,'Pikë e re kufitare',12,8,'EU',.3)],
    sec_fsk:[sectorCategory('training','Trajnimi ushtarak',.4,'Poligon i ri stërvitor',18,8),sectorCategory('logistics','Logjistika dhe mirëmbajtja',.5,'Bazë e re logjistike',35,12),sectorCategory('readiness','Gatishmëria dhe mbrojtja',.6,'Kazermë e re',45,14)],
    sec_econ:[sectorCategory('tax','Administrimi tatimor',.3,'Qendër rajonale tatimore',10,6),sectorCategory('enterprise','Shërbimet për ndërmarrjet',.25,'Qendër e biznesit',12,8),sectorCategory('audit','Auditimi dhe kontrolli financiar',.2,'Qendër e auditimit publik',8,6)],
    sec_roads:[sectorCategory('maintenance','Mirëmbajtja rrugore',.5,'Bazë e mirëmbajtjes rrugore',20,8),sectorCategory('safety','Siguria dhe sinjalistika',.25,'Qendër e menaxhimit të trafikut',15,8),sectorCategory('planning','Planifikimi i infrastrukturës',.2,'Qendër e projektimit rrugor',10,6)],
    sec_energy:[sectorCategory('green','Energjia e Gjelbër',.5,'Park i ri solar',55,12,'EU',.5),sectorCategory('grid','Cilësia e rrjetit',.45,'Nënstacion i ri energjetik',35,10),sectorCategory('storage','Ruajtja dhe siguria e furnizimit',.5,'Sistem i ri i baterive',45,12),sectorCategory('efficiency','Efiçienca energjetike',.2,'Qendër e efiçiencës',10,6,'EU',.4)],
    sec_tech:[sectorCategory('services','Shërbimet digjitale',.3,'Qendër e shërbimeve digjitale',15,8),sectorCategory('cyber','Siguria kibernetike',.4,'Qendër e sigurisë kibernetike',25,10),sectorCategory('skills','Aftësitë digjitale',.2,'Qendër e aftësive digjitale',8,6,'EU',.5)],
    sec_agri:[sectorCategory('advice','Këshillimi bujqësor',.2,'Qendër këshillimi bujqësor',6,5,'EU',.5),sectorCategory('irrigation','Menaxhimi i ujitjes',.3,'Sistem i ri ujitjeje',22,10),sectorCategory('food','Cilësia dhe siguria ushqimore',.25,'Laborator i kontrollit ushqimor',12,8)],
    sec_env:[sectorCategory('recycling','Riciklimi dhe menaxhimi i mbetjeve',.3,'Impiant i ri riciklimi',25,10,'EU',.5),sectorCategory('monitoring','Monitorimi i ndotjes',.2,'Stacion i monitorimit mjedisor',8,6),sectorCategory('nature','Mbrojtja e natyrës',.2,'Qendër e menaxhimit të zonave natyrore',7,6)],
    sec_social:[sectorCategory('employment','Aftësimi dhe punësimi',.3,'Qendër e aftësimit profesional',12,8,'EU',.5),sectorCategory('care','Kujdesi dhe shërbimet sociale',.35,'Qendër e re e kujdesit social',18,10),sectorCategory('access','Qasja në asistencë',.2,'Qendër e shërbimeve sociale',8,6)],
    sec_justice:[sectorCategory('judges','Trajnimi i gjyqtarëve',.25,'Qendër e trajnimit gjyqësor',10,7,'EU',.4),sectorCategory('courts','Administrimi i gjykatave',.35,'Gjykatë e re',28,12),sectorCategory('aid','Ndihma juridike',.2,'Qendër e ndihmës juridike',7,5)],
    sec_rail:[sectorCategory('service','Shërbimi i transportit publik',.3,'Depo e re e transportit publik',22,10),sectorCategory('rail','Mirëmbajtja hekurudhore',.45,'Bazë e mirëmbajtjes hekurudhore',35,12),sectorCategory('access','Qasja dhe organizimi i udhëtimit',.2,'Terminal i ri i udhëtarëve',18,9)],
    sec_water:[sectorCategory('supply','Cilësia e ujit të pijshëm',.3,'Impiant i trajtimit të ujit',28,12,'EU',.4),sectorCategory('network','Mirëmbajtja e rrjetit',.3,'Stacion i ri pompimi',14,8),sectorCategory('sewage','Trajtimi i ujërave të zeza',.35,'Impiant i ujërave të zeza',35,14,'EU',.5)],
    sec_local:[sectorCategory('services','Cilësia e shërbimeve komunale',.25,'Qendër e shërbimeve komunale',10,7),sectorCategory('staff','Aftësimi i administratës lokale',.2,'Qendër e trajnimit administrativ',6,5,'EU',.4),sectorCategory('planning','Planifikimi dhe pjesëmarrja lokale',.15,'Qendër e planifikimit lokal',8,6)]
};
const SECTOR_BASE_LEVEL=3,SECTOR_BASE_CAP=5;
var sectorManagementView={sectorId:null,stateRef:null,revision:0,draft:{},building:null,quote:null,returnFocus:null};
function sectorManagementDefault(){return {levels:{},effectiveLevels:{},grantRates:{},policies:[],payments:[],buildings:[],qualityBonus:0,status:'BASELINE',lastFundingReason:'',lastFundedTurn:null};}
function sectorManagementRow(st,id){return st.sectorManagement?.sectors[id]||null;}
function sectorManagementLevel(row,key,effective){return row?.[effective?'effectiveLevels':'levels']?.[key]??SECTOR_BASE_LEVEL;}
function sectorManagementCap(st,id,key){return Math.min(10,SECTOR_BASE_CAP+(sectorManagementRow(st,id)?.buildings||[]).filter(p=>p.categoryId===key&&p.status==='COMPLETED').length*(SECTOR_MANAGEMENT_DEFS[id]?.find(c=>c.id===key)?.capacityBoost||1));}
function sectorManagementEnsure(st,id){
    if(!st.sectorManagement)st.sectorManagement={version:1,revision:0,counter:0,lastFundingTurn:st.turnCount,lastConstructionTurn:st.turnCount,sectors:{}};
    if(!st.sectorManagement.sectors[id]){const row=sectorManagementDefault();SECTOR_MANAGEMENT_DEFS[id].forEach(c=>{row.levels[c.id]=row.effectiveLevels[c.id]=SECTOR_BASE_LEVEL;row.grantRates[c.id]=0;});st.sectorManagement.sectors[id]=row;}
    migrateSectorExpansion(st);return st.sectorManagement.sectors[id];
}
function sectorQualityPrice(category,level){return fiscalRound(category.unitB*Math.max(0,(level*(level+1)-SECTOR_BASE_LEVEL*(SECTOR_BASE_LEVEL+1))/2));}
function sectorQualityCosts(id,levels,grants){return SECTOR_MANAGEMENT_DEFS[id].reduce((a,c)=>{const gross=sectorQualityPrice(c,levels[c.id]??SECTOR_BASE_LEVEL),grant=fiscalRound(gross*(grants[c.id]||0));a.grossB=fiscalRound(a.grossB+gross);a.grantB=fiscalRound(a.grantB+grant);a.publicB=fiscalRound(a.publicB+gross-grant);return a;},{grossB:0,grantB:0,publicB:0});}
function sectorEffectiveGrants(st,grants){return typeof foreignGrantsBlocked==='function'&&foreignGrantsBlocked(st)?Object.fromEntries(Object.keys(grants).map(k=>[k,0])):grants;}
function sectorManagementAnnualPublicCost(st){return fiscalRound(Object.entries(st.sectorManagement?.sectors||{}).reduce((sum,[id,row])=>sum+sectorQualityCosts(id,row.levels,sectorEffectiveGrants(st,row.grantRates)).publicB,0)*FISCAL_WEEKS);}
function sectorManagementFinanceMarkup(){const annual=sectorManagementAnnualPublicCost(state);return annual?'<p class="sector-finance-note">Cilësia sektoriale: <strong>'+sectorManagementMoney(annual/FISCAL_WEEKS)+'/javë · '+sectorManagementMoney(annual)+'/vit</strong>, shtesë ndaj planeve të ministrive. Bashkëfinancimi i partnerëve mbulon drejtpërdrejt shërbimin.</p>':'';}
function sectorManagementRawAverage(st,id){if(typeof brainDrainCollapsed==='function'&&brainDrainCollapsed(st,id))return 1;if(typeof imfSectorCap==='function'&&imfSectorCap(st,id)<10)return Math.min(imfSectorCap(st,id),sectorManagementUncappedAverage(st,id));return sectorManagementUncappedAverage(st,id);}
function sectorManagementUncappedAverage(st,id){if(id==='sec_justice'&&typeof justiceReformCompleted==='function'&&justiceReformCompleted(st))return 10;const row=sectorManagementRow(st,id),defs=SECTOR_MANAGEMENT_DEFS[id];return defs?(()=>{const active=defs.filter(c=>!c.expanded||sectorManagementLevel(row,c.id,true)!==3);return active.reduce((sum,c)=>sum+sectorManagementLevel(row,c.id,true),0)/active.length;})():SECTOR_BASE_LEVEL;}
function sectorManagementAverage(st,id){return typeof unionOnStrike==='function'&&unionOnStrike(st,id)?0:sectorManagementRawAverage(st,id);}
function sectorManagementEligibleGrant(st,c){return c.sponsor&&st.diplomacy[c.sponsor]?.score>=50?c.share:0;}
function sectorQualityQuote(st,id,draft){
    const defs=SECTOR_MANAGEMENT_DEFS[id],row=sectorManagementRow(st,id),levels={},grants={},changes=[];let reason='';
    if(!defs||!st.stateSectors.some(s=>s.id===id)||!draft||Object.keys(draft).some(key=>!defs.some(c=>c.id===key)))return null;
    for(const c of defs){const current=sectorManagementLevel(row,c.id),next=draft[c.id]??current;if(!Number.isInteger(next)||next<1||next>10)return null;levels[c.id]=next;grants[c.id]=next===current?(row?.grantRates[c.id]||0):sectorManagementEligibleGrant(st,c);if(next!==current){changes.push(c.id);if(next>sectorManagementCap(st,id,c.id))reason='Niveli '+next+' për '+c.label+' kërkon ndërtime të përfunduara. Kufiri aktual: '+sectorManagementCap(st,id,c.id)+'.';}}
    for(const c of defs){if(changes.includes(c.id)){const gate=sectorExpansionGate(st,id,c,levels[c.id],false);if(gate)reason=gate;}}
    if(typeof specialSectorConceded==='function'&&specialSectorConceded(st,id))reason='Sektori i eshte dorezuar partnerit opozitar ne marreveshjen e shumices.';
    if(typeof imfSectorCap==='function'&&imfSectorCap(st,id)<10&&changes.some(key=>levels[key]>sectorManagementLevel(row,key)))reason='FMN ndalon rritjet e cilesise ne kete sektor per 20 jave.';
    const costs=sectorQualityCosts(id,levels,sectorEffectiveGrants(st,grants)),old=sectorQualityCosts(id,row?.levels||{},sectorEffectiveGrants(st,row?.grantRates||{})),annual=fiscalRound(sectorManagementAnnualPublicCost(st)+(costs.publicB-old.publicB)*FISCAL_WEEKS),b=st.publicFinance.budgets[st.year];
    let shortfallB=0,warning='';
    if(!reason&&b?.status==='APPROVED'&&costs.publicB>old.publicB){
        const shortfall=st.ministries.reduce((n,m)=>n+m.budget/1000,0)-fiscalMinistryEnvelope(st,annual);
        if(shortfall>1e-8)shortfallB=fiscalRound(shortfall);
        if(shortfallB)warning='Plani kalon ndarjen vjetore me '+sectorManagementMoney(shortfall)+'. Pagesat vazhdojnë sa ka para në arkë.';
    }
    if(!changes.length)reason='Zgjidhni yjet për të parë koston e përmirësimit.';
    if(costs.publicB>0){if(!reason&&st.publicFinance.openingYear!==st.year&&b?.status!=='APPROVED')warning='Buxheti i ri mungon. Shërbimet do të paguhen nga arka.';if(!reason&&st.budgetTotalB<costs.publicB)reason='Arka nuk e mbulon javën e parë të shërbimit.';
    }
    const q={kind:'QUALITY',warning,shortfallB,sectorId:id,turn:st.turnCount,revision:st.sectorManagement?.revision||0,levels,grants,changes,costs,old,annual,reason,stateRef:st};
    q.signature=JSON.stringify([q.kind,id,q.turn,q.revision,levels,grants,st.governance?.grantsBlockedUntil||0,typeof foreignGrantsBlocked==='function'&&foreignGrantsBlocked(st),defs.map(c=>sectorManagementCap(st,id,c.id))]);return q;
}
// Comparable offers for one contract. Legacy construction used base terms.
const SECTOR_BIDDERS={
 STANDARD:{name:'Gurthemeli Projekt',price:1,time:1},
 ECONOMY:{name:'Drini Ndërtim',price:.91,time:1.25},
 EXPRESS:{name:'Horizont Inxhinieri',price:1.12,time:.8}
};
function sectorBid(c,id){
 const bidder=Object.hasOwn(SECTOR_BIDDERS,id)&&SECTOR_BIDDERS[id];
 return bidder&&c?{company:bidder.name,costB:fiscalRound(c.costB*bidder.price),weeks:Math.max(1,Math.ceil(c.weeks*bidder.time))}:null;
}
function sectorOfferButtons(c,q){
 return '<fieldset><legend>Ofertat e kompanive · simulim</legend>'+Object.keys(SECTOR_BIDDERS).map(id=>{
  const bid=sectorBid(c,id),selected=id===q.bid;
  return '<button type="button" class="'+(selected?'action-btn btn-gold':'btn-top')+'" aria-pressed="'+selected+'" onclick="sectorManagementView.bid=\''+id+'\';renderSectorManagement()">'+(selected?'✓ ':'')+bid.company+' · '+sectorManagementMoney(bid.costB)+' · '+bid.weeks+' javë</button>';
 }).join('')+'</fieldset>';
}
function sectorConstructionQuote(st,id,key,bid='STANDARD'){
    const c=SECTOR_MANAGEMENT_DEFS[id]?.find(c=>c.id===key);if(!c||!st.stateSectors.some(s=>s.id===id))return null;
    const offer=sectorBid(c,bid);if(!offer)return null;
    const cap=sectorManagementCap(st,id,key),row=sectorManagementRow(st,id);let reason=typeof specialSectorConceded==='function'&&specialSectorConceded(st,id)?'Sektori administrohet nga partneri opozitar.':'';
    if(c.expanded){const gate=sectorExpansionGate(st,id,c,0,true);if(gate)reason=gate;}
    if(cap>=10)reason='Kapaciteti për këtë nënkategori ka arritur 10 yje.';
    if(row?.buildings.some(p=>p.categoryId===key&&p.status==='ACTIVE'))reason='Ka tashmë një ndërtim aktiv për këtë nënkategori.';
    const check=fiscalSpendingCheck(offer.costB,true);if(!reason&&!check.allowed)reason=check.message;if(!reason&&st.budgetTotalB<offer.costB)reason='Arka nuk e mbulon koston e plotë të ndërtimit.';

    const q={kind:'CONSTRUCTION',sectorId:id,categoryId:key,turn:st.turnCount,revision:st.sectorManagement?.revision||0,costB:offer.costB,bid,weeks:offer.weeks,cap,reason,stateRef:st};q.signature=JSON.stringify([q.kind,id,key,bid,q.turn,q.revision,q.costB,q.weeks,cap]);return q;
}
function sectorManagementCommit(change){return fiscalCommit(function(){change();validateSectorManagement(state);});}
function applySectorQuality(q){
    const fresh=q?.kind==='QUALITY'&&sectorQualityQuote(state,q.sectorId,q.levels);if(!fresh||q.stateRef!==state||fresh.signature!==q.signature){showToast('Parapamja ka ndryshuar. Zgjidhni përsëri nivelet.');return false;}if(fresh.reason){showToast(fresh.reason);return false;}
    return sectorManagementCommit(function(){const row=sectorManagementEnsure(state,q.sectorId),db=state.sectorManagement;row.levels={...fresh.levels};row.grantRates={...fresh.grants};row.policies.push({id:'sector-policy:'+(++db.counter),turn:state.turnCount,levels:{...fresh.levels},grantRates:{...fresh.grants}});row.status='PENDING';db.revision++;const b=state.publicFinance.budgets[state.year];state.plannedExpenses=fiscalRound(calculatePlannedMinistriesBudget()+sectorManagementAnnualPublicCost(state)+fiscalCapitalShift(state)+(b?.capitalB||0)+(b?.interestB||0)+veteransAnnualCost(state)+northAnnualCost(state)+generalStrikeAnnualCost(state)+laborSubsidyWeekly(state)*FISCAL_WEEKS+highwayWeeklyCost(state)*FISCAL_WEEKS+sovereignWeeklyCost(state)*FISCAL_WEEKS-rtkAnnualSavings(state)+sectorExpansionAnnualNet(state));state.historyLog.unshift('Java '+state.turnCount+' · Cilësia '+q.sectorId+': angazhim '+sectorManagementMoney(fresh.costs.publicB)+'/javë. Pagesa nis javën pasuese.');});
}
function applySectorConstruction(q){
    const fresh=q?.kind==='CONSTRUCTION'&&sectorConstructionQuote(state,q.sectorId,q.categoryId,q.bid);if(!fresh||q.stateRef!==state||fresh.signature!==q.signature){showToast('Parapamja e ndërtimit ka ndryshuar. Shqyrtojeni përsëri.');return false;}if(fresh.reason){showToast(fresh.reason);return false;}
    return sectorManagementCommit(function(){const row=sectorManagementEnsure(state,q.sectorId),db=state.sectorManagement,c=SECTOR_MANAGEMENT_DEFS[q.sectorId].find(c=>c.id===q.categoryId);fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB-fresh.costB),'Ndërtim sektorial: '+q.sectorId+' / '+c.id,'CAPITAL_PAYMENT');row.buildings.push({id:'sector-building:'+(++db.counter),sectorId:q.sectorId,categoryId:c.id,title:c.building,costB:fresh.costB,bid:fresh.bid,contractor:SECTOR_BIDDERS[fresh.bid].name,weeks:fresh.weeks,elapsed:0,progress:0,startTurn:state.turnCount,completedTurn:null,status:'ACTIVE',paymentId:state.publicFinance.ledger.at(-1).id,delayReason:''});if(q.cabinetSession)recordMeetingBuild(q.cabinetSession,row.buildings.at(-1));if(typeof registerEUCohesionBuilding==='function')registerEUCohesionBuilding(row.buildings.at(-1));registerRogueTender('BUILD|'+row.buildings.at(-1).id,q.sectorId,row.buildings.at(-1).paymentId);if(typeof institutionSectorAward==='function')institutionSectorAward(row.buildings.at(-1));db.revision++;processSectorExpansionEffects();});
}
function sectorManagementApplyQuality(st,id,row,levels){
    const defs=SECTOR_MANAGEMENT_DEFS[id],sec=st.stateSectors.find(s=>s.id===id),oldAverage=sectorManagementRawAverage(st,id);row.effectiveLevels={...levels};
    const target=2*(sectorManagementRawAverage(st,id)-SECTOR_BASE_LEVEL),before=sec.score;sec.score=fiscalRound(clamp(sec.score+target-row.qualityBonus,0,100));row.qualityBonus=target===0?0:clamp(fiscalRound(row.qualityBonus+sec.score-before),Math.min(0,target),Math.max(0,target));
    const change=sectorManagementRawAverage(st,id)-oldAverage;if(change)adjustPublicSupport(change*.3,{source:'sector-quality:'+id,sectorId:id,implemented:true},st);
}
function processSectorQualityFunding(turn){
    const result={paidB:0,unpaidB:0,grantB:0},db=state.sectorManagement;if(!db)return result;if(turn===db.lastFundingTurn)return result;if(turn!==state.turnCount||turn!==db.lastFundingTurn+1)throw Error('Ora e financimit sektorial nuk përputhet.');
    for(const id of Object.keys(SECTOR_MANAGEMENT_DEFS)){
        const row=db.sectors[id];if(!row)continue;const costs=sectorQualityCosts(id,row.levels,sectorEffectiveGrants(state,row.grantRates));
        const funded=!costs.publicB||state.budgetTotalB+1e-9>=costs.publicB;let ledgerId=null;
        if(funded&&costs.publicB){fiscalSetBalance(state,'budgetTotalB',fiscalRound(Math.max(0,state.budgetTotalB-costs.publicB)),'Cilësia sektoriale: '+id,'EXPENSE');ledgerId=state.publicFinance.ledger.at(-1).id;result.paidB=fiscalRound(result.paidB+costs.publicB);result.grantB=fiscalRound(result.grantB+costs.grantB);}
        if(!funded)result.unpaidB=fiscalRound(result.unpaidB+costs.publicB);
        const effective={};SECTOR_MANAGEMENT_DEFS[id].forEach(c=>{effective[c.id]=funded?row.levels[c.id]:Math.min(SECTOR_BASE_LEVEL,row.levels[c.id]);});sectorManagementApplyQuality(state,id,row,effective);
        row.status=funded?(costs.publicB?'FUNDED':'BASELINE'):'UNFUNDED';row.lastFundingReason=funded?'':'Arka nuk ka mjete të mjaftueshme për këtë javë.';if(funded)row.lastFundedTurn=turn;
        if(row.policies.length){row.payments.push({turn,grantSuspended:productionEUSuspended(state),policyId:row.policies.at(-1).id,publicB:costs.publicB,grantB:funded?costs.grantB:0,paidB:funded?costs.publicB:0,unpaidB:funded?0:costs.publicB,ledgerId,funded});row.payments=row.payments.slice(-48);}
    }db.lastFundingTurn=turn;processSectorExpansionEffects();return result;
}
function processSectorConstructionWeek(turn){
    const db=state.sectorManagement;if(!db)return false;if(turn===db.lastConstructionTurn)return false;if(turn!==state.turnCount||turn!==db.lastConstructionTurn+1)throw Error('Ora e ndërtimeve sektoriale nuk përputhet.');
    Object.values(db.sectors).forEach(row=>row.buildings.filter(p=>p.status==='ACTIVE').forEach(p=>{
        if(!state.governmentFormed||state.governmentStatus!=='IN_OFFICE'){p.delayReason='Punimet presin qeveri me mandat të plotë.';return;}
        if(p.municipalityId&&municipalAusterity(state)){p.delayReason='FMN: ngrirje kapitale komunale';return;}
        if(typeof localProjectBlocked==='function'&&localProjectBlocked('BUILD|'+p.id,p.title,p.municipalityId)){p.delayReason='Punimet janë bllokuar nga pushteti lokal.';return;}
        if(streetSectorBlocked(p.sectorId,turn,state)){p.delayReason='Punimet janë pezulluar nga bllokimi sektorial.';return;}
        p.delayReason='';const ordinary=rogueProjectStep('BUILD|'+p.id,'BUILD',p.weeks-p.elapsed);p.elapsed=Math.min(p.weeks,p.elapsed+(typeof ministerConstructionStep==='function'?ministerConstructionStep(p,ordinary):ordinary));p.progress=Math.round(p.elapsed/p.weeks*100);if(p.elapsed===p.weeks){p.status='COMPLETED';p.completedTurn=turn;addMediaNews('Zhvillimi','Përfundon '+p.title,'POSITIVE','Kapaciteti i nënkategorisë rritet sipas projektit të përfunduar. Cilësia më e lartë kërkon zgjedhje dhe financim javor më vete.');}
    }));db.lastConstructionTurn=turn;processSectorExpansionEffects();validateSectorManagement(state);return true;
}
function validateSectorManagement(st){
    const db=st.sectorManagement;if(db===undefined)return;const fail=()=>{throw Error('Menaxhimi i sektorëve është i pavlefshëm.');},integer=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-8;
    if(!db||db.version!==1||!integer(db.revision,0,Number.MAX_SAFE_INTEGER)||!integer(db.counter,0,Number.MAX_SAFE_INTEGER)||!integer(db.lastFundingTurn,0,st.turnCount)||!integer(db.lastConstructionTurn,0,st.turnCount)||!db.sectors||typeof db.sectors!=='object'||Array.isArray(db.sectors))fail();
    const ids=new Set(),sequences=new Set(),ledgerIds=new Set();let actions=0;
    function unique(id,prefix){const sequence=Number(String(id).split(':')[1]);if(typeof id!=='string'||!new RegExp('^'+prefix+':[1-9][0-9]*$').test(id)||sequence>db.counter||ids.has(id)||sequences.has(sequence))fail();ids.add(id);sequences.add(sequence);}
    function payment(id,cost,kind,turn,source){const p=st.publicFinance.ledger.find(p=>p.id===id);if(!p||ledgerIds.has(id)||p.type!==kind||p.account!=='budgetTotalB'||p.turn!==turn||p.source!==source||!near(p.amountB,-cost))fail();ledgerIds.add(id);}
    for(const [id,row] of Object.entries(db.sectors)){
        const defs=SECTOR_MANAGEMENT_DEFS[id];if(!defs||!st.stateSectors.some(s=>s.id===id)||!row||!Array.isArray(row.policies)||!Array.isArray(row.payments)||row.payments.length>48||!Array.isArray(row.buildings)||!Number.isFinite(row.qualityBonus)||Math.abs(row.qualityBonus)>14.000001||!['BASELINE','PENDING','FUNDED','UNFUNDED'].includes(row.status)||typeof row.lastFundingReason!=='string'||row.lastFundedTurn!==null&&!integer(row.lastFundedTurn,0,st.turnCount))fail();
        function levelsValid(levels,grants){if(!levels||!grants||Object.keys(levels).length!==defs.length||Object.keys(grants).length!==defs.length)fail();defs.forEach(c=>{if(!integer(levels[c.id],1,10)||![0,c.share].includes(grants[c.id]))fail();});}
        levelsValid(row.levels,row.grantRates);if(!row.effectiveLevels||Object.keys(row.effectiveLevels).length!==defs.length||defs.some(c=>!integer(row.effectiveLevels[c.id],1,10)||row.levels[c.id]>(typeof commissioningPlannedCap==='function'?commissioningPlannedCap(st,id,c.id):sectorManagementCap(st,id,c.id))||row.effectiveLevels[c.id]>sectorManagementCap(st,id,c.id)))fail();
        row.policies.forEach(p=>{if(!p||!integer(p.turn,0,st.turnCount))fail();unique(p.id,'sector-policy');levelsValid(p.levels,p.grantRates);actions++;});
        const latest=row.policies.at(-1);if(latest){if(defs.some(c=>latest.levels[c.id]!==row.levels[c.id]||latest.grantRates[c.id]!==row.grantRates[c.id]))fail();}else if(defs.some(c=>row.levels[c.id]!==SECTOR_BASE_LEVEL||row.grantRates[c.id]!==0))fail();
        const turns=new Set();row.payments.forEach(p=>{const policy=row.policies.find(x=>x.id===p.policyId);if(!policy||!integer(p.turn,policy.turn+1,db.lastFundingTurn)||turns.has(p.turn)||typeof p.funded!=='boolean')fail();turns.add(p.turn);if(p.grantSuspended!==undefined&&typeof p.grantSuspended!=='boolean')fail();const expected=sectorQualityCosts(id,policy.levels,p.grantSuspended?Object.fromEntries(Object.keys(policy.grantRates).map(k=>[k,0])):policy.grantRates);if(!near(p.publicB,expected.publicB)||!near(p.grantB,p.funded?expected.grantB:0)||!near(p.paidB,p.funded?expected.publicB:0)||!near(p.unpaidB,p.funded?0:expected.publicB))fail();if(p.paidB)payment(p.ledgerId,p.paidB,'EXPENSE',p.turn,'Cilësia sektoriale: '+id);else if(p.ledgerId!==null)fail();});
        row.buildings.forEach(p=>{const c=defs.find(c=>c.id===p.categoryId),offer=sectorBid(c,p.bid??'STANDARD');if(!offer||p.bid&&p.contractor!==offer.company||p.sectorId!==id||p.costB!==offer.costB||p.weeks!==offer.weeks||!integer(p.startTurn,0,st.turnCount)||!integer(p.elapsed,0,offer.weeks)||p.elapsed>db.lastConstructionTurn-p.startTurn+(rogueExtraWork(st,'BUILD|'+p.id,'BUILD')+(typeof ministerConstructionBonus==='function'?ministerConstructionBonus(st,'BUILD|'+p.id):0))||p.progress!==Math.round(p.elapsed/offer.weeks*100)||!['ACTIVE','COMPLETED'].includes(p.status)||typeof p.delayReason!=='string')fail();unique(p.id,'sector-building');payment(p.paymentId,offer.costB,'CAPITAL_PAYMENT',p.startTurn,'Ndërtim sektorial: '+id+' / '+c.id);if(p.status==='COMPLETED'){if(p.elapsed!==offer.weeks||!integer(p.completedTurn,p.startTurn+offer.weeks-(rogueExtraWork(st,'BUILD|'+p.id,'BUILD')+(typeof ministerConstructionBonus==='function'?ministerConstructionBonus(st,'BUILD|'+p.id):0)),db.lastConstructionTurn))fail();}else if(p.elapsed===offer.weeks||p.completedTurn!==null)fail();actions++;});
        defs.forEach(c=>{if(row.buildings.filter(p=>p.categoryId===c.id).length>(c.maxBuild||10-SECTOR_BASE_CAP)||row.buildings.filter(p=>p.categoryId===c.id&&p.status==='ACTIVE').length>1)fail();});
    }if(db.counter!==actions||db.revision!==actions)fail();
}

function sectorManagementMoney(n){return '€'+(n*1000).toFixed(2)+'M';}
function sectorManagementSummaryMarkup(id){if(!SECTOR_MANAGEMENT_DEFS[id])return '';const row=sectorManagementRow(state,id);return '<p class="sector-management-summary">Cilësia: <strong>'+sectorManagementAverage(state,id).toFixed(1)+' / 10 ⭐</strong> · Angazhim shtesë: '+sectorManagementMoney(sectorQualityCosts(id,row?.levels||{},sectorEffectiveGrants(state,row?.grantRates||{})).publicB)+'/javë</p><button class="action-btn btn-gold" data-sector-management="'+id+'" onclick="openSectorManagement(\''+id+'\')">Menaxho cilësinë dhe ndërtimet</button>';}
function openSectorManagement(id){
    if(!SECTOR_MANAGEMENT_DEFS[id]||!state.stateSectors.some(s=>s.id===id))return false;
    sectorManagementView={sectorId:id,stateRef:state,revision:state.sectorManagement?.revision||0,draft:{},building:null,quote:null,returnFocus:document.activeElement};renderSectorManagement();toggleModal('sectorManagementModal',true);document.getElementById('sectorManagementClose')?.focus?.();return true;
}
function closeSectorManagement(){const id=sectorManagementView.sectorId;toggleModal('sectorManagementModal',false);sectorManagementView.sectorId=null;const target=sectorManagementView.returnFocus?.isConnected?sectorManagementView.returnFocus:document.querySelector('[data-sector-management="'+id+'"]');target?.focus?.({preventScroll:true});}
function selectSectorQuality(key,level){sectorManagementView.draft[key]=level;sectorManagementView.building=null;renderSectorManagement();document.querySelector('[data-sector-category="'+key+'"][data-star-level="'+level+'"]')?.focus?.({preventScroll:true});}
function previewSectorConstruction(key){sectorManagementView.bid='STANDARD';sectorManagementView.building=key;renderSectorManagement();document.getElementById('sectorManagementPreview')?.scrollIntoView?.({block:'nearest',behavior:'instant'});}
function confirmSectorManagement(){const q=sectorManagementView.quote;if(!q)return false;const saved=q.kind==='QUALITY'?applySectorQuality(q):applySectorConstruction(q);if(saved){sectorManagementView.draft={};sectorManagementView.building=null;sectorManagementView.revision=state.sectorManagement.revision;renderSectorManagement();showToast(q.kind==='QUALITY'?'Cilësia u planifikua. Financimi dhe zbatimi nisin javën pasuese.':'Ndërtimi u financua dhe punimet filluan.');}return saved;}
function sectorPlanPreview(q){
    const id=q.sectorId,db=state.sectorManagement;
    const row={...(sectorManagementRow(state,id)||sectorManagementDefault()),effectiveLevels:q.levels};
    const preview={...state,sectorManagement:{...db,sectors:{...db?.sectors,[id]:row}}};
    const delta=fiscalRound(4*(q.costs.publicB-q.old.publicB));
    return `<div class="sector-control-kpis"><span>Cilësia pas financimit <strong>${sectorManagementAverage(state,id).toFixed(2)} → ${sectorManagementAverage(preview,id).toFixed(2)} ★</strong></span>
    <span>Kostoja publike / muaj <strong>${sectorManagementMoney(q.costs.publicB*4)}</strong></span>
    <span>Ndryshimi / muaj <strong>${delta>0?'+':delta<0?'−':''}${sectorManagementMoney(Math.abs(delta))}</strong></span></div>`;
}
function resetSectorPlan(){
    sectorManagementView.draft={};
    sectorManagementView.building=null;
    renderSectorManagement();
}
function sectorBudgetPanel(id,q){
    const ministry=MINISTRY_SECTORS[id],db=ministryEnvelopeDB(),allocation=ministryAllocations().find(a=>a.id===ministry);
    if(!db||!allocation)return '<p class="sector-cost-reason">Nuk ka ndarje për këtë vit. Kontrollo buxhetin vjetor te Financat.</p>';
    const name=state.ministries.find(m=>m.id===ministry).name;
    const spent=ministrySpent(ministry),remaining=ministryRemaining(ministry),money=sectorManagementMoney;
    const sectorPayments=state.publicFinance.ledger.filter(r=>r.year===state.year&&r.amountB<0);
    const projects=sectorPayments.reduce((sum,r)=>sum-(r.source?.startsWith('Ndërtim sektorial: '+id+' / ')?r.amountB:0),0);
    const stars=sectorPayments.reduce((sum,r)=>sum-(r.source==='Cilësia sektoriale: '+id?r.amountB:0),0);
    const quality=!!q?.shortfallB,construction=q?.kind==='CONSTRUCTION';
    const gap=quality?q.shortfallB:construction?Math.max(0,q.costB-remaining,ministryCapitalShortfall(q.costB)):0;
    const last=db.moves?.findLast(r=>r.year===state.year&&(r.from===ministry||r.to===ministry||r.sector===id));
    const sources=state.ministries.filter(m=>m.id!==ministry&&ministryFundLimit(m.id)>=1);
    const central=Math.floor(ministryFundLimit(null));
    const sourceOptions=sources.map(m=>`<option value="${m.id}">${catalogEscape(m.name)} · €${Math.floor(ministryFundLimit(m.id))}M</option>`).join('');
    const metrics=[['Ndarja vjetore',allocation.budgetM/1000],['Shpenzuar',spent],['Në dispozicion',remaining]];
    return `<section class="sector-funds" aria-label="Buxheti i ministrisë">
    <strong>${catalogEscape(name)} · ${state.year}</strong>
    <div class="sector-fund-totals">${metrics.map(([label,n])=>`<div>${label}<strong>${money(n)}</strong></div>`).join('')}</div>
    <progress aria-label="Pjesa e shpenzuar" value="${Math.min(spent,allocation.budgetM/1000)}" max="${allocation.budgetM/1000||1}"></progress>
    <p>Arka e shtetit · <b>${money(state.budgetTotalB)}</b>. Në këtë sektor janë paguar <b>${money(projects)}</b> për ndërtime dhe <b>${money(stars)}</b> për yje. Yjet paguhen veçmas nga arka çdo javë.</p>
    ${last?`<p>Rishpërndarja e fundit · Java ${last.turn} · ${last.from===ministry?'−':last.to===ministry?'+':'Për yje '}€${last.amountM}M</p>`:''}
    ${gap>0?`<p class="sector-cost-reason">${quality?'Mbi planin vjetor':'Jashtë ndarjes për ndërtim'} <strong>${money(gap)}</strong></p>`:''}
    <details id="sectorFunds"><summary>${quality?'Rishpërndaj fondet nëse dëshiron':'Rrit buxhetin e ministrisë'}</summary>
    <p>Fondi i pandarë nga arka dhe të hyrat është ${money(ministryCentralAvailable())}. Suficiti i bartur ende i lirë është ${money(fiscalRolloverAvailable())} dhe përfshihet në kufirin vjetor.</p>
    <p>${quality?'Yjet e përdorin automatikisht hapësirën e lirë të planit vjetor. Mund të vazhdosh me paratë e arkës ose të ulësh ndarjen e një ministrie.':'Nëse arka ka para, mund ta konfirmosh pagesën drejtpërdrejt kur zgjedh ofertën. Rishpërndarja është opsionale.'}</p>
    <div class="sector-fund-form">
    <label>Burimi dhe kufiri<select id="sectorFundSource" onchange="previewSectorFunds()"><option value="">Zgjidh burimin</option>
    ${quality?'':`<option value="central" ${central?'':'disabled'}>Fondi i pandarë · €${central}M</option>`}${sourceOptions}</select></label>
    <label>Shuma në milionë €<input id="sectorFundAmount" type="number" min="1" step="1" value="${gap>0?Math.ceil(fiscalRound(gap*1000)):1}" oninput="previewSectorFunds()"></label>
    </div><p id="sectorFundImpact" role="status">Zgjidh burimin për të parë shumën pas ndryshimit.</p>
    <button type="button" class="action-btn btn-gold" id="sectorFundConfirm" disabled onclick="confirmSectorFunds(${db.moves?.length||0})">Konfirmo rishpërndarjen</button>
    </details></section>`;
}
function previewSectorFunds(){
    const view=sectorManagementView,source=document.getElementById('sectorFundSource').value;
    const amount=Number(document.getElementById('sectorFundAmount').value),from=source==='central'?null:source;
    const target=MINISTRY_SECTORS[view.sectorId],quality=!!view.quote?.shortfallB;
    const limit=Math.min(Math.floor(ministryFundLimit(from)),quality?Math.ceil(view.quote.shortfallB*1000):Infinity);
    const valid=!!source&&Number.isInteger(amount)&&amount>=1&&amount<=limit&&agendaExecutive();
    const money=sectorManagementMoney;
    const donor=state.ministries.find(m=>m.id===from);
    const result=quality?'Për yjet mbeten për t’u liruar '+money(Math.max(0,view.quote.shortfallB-amount/1000)):'Pas transferimit ministria ka '+money(ministryRemaining(target)+amount/1000)+' në dispozicion';
    document.getElementById('sectorFundImpact').textContent=!source?'Zgjidh burimin.':!valid?'Vendos një numër të plotë nga 1 deri në '+limit+' milionë €.':
        (donor?'Plani vjetor i ministrisë dhënëse ulet nga €'+donor.budget+'M në €'+(donor.budget-amount)+'M. Kjo mund të ndikojë te shërbimet e saj. ':'Fondi i pandarë mbetet '+money(ministryCentralAvailable()-amount/1000)+'. ')+result+'. Investimi konfirmohet veçmas.';
    document.getElementById('sectorFundConfirm').disabled=!valid;
    return valid?{from,amount,quality}:null;
}
function confirmSectorFunds(revision){
    const p=previewSectorFunds(),view=sectorManagementView;
    if(!p||view.stateRef!==state)return false;
    return moveSectorFunds(view.sectorId,p.from,p.amount,p.quality,revision);
}
function renderSectorManagement(){
    const view=sectorManagementView,id=view.sectorId,host=document.getElementById('sectorManagementContent');if(!id||!host)return;
    if(view.stateRef!==state){closeSectorManagement();return;}if(view.revision!==(state.sectorManagement?.revision||0)){view.draft={};view.building=null;view.revision=state.sectorManagement?.revision||0;}
    const sec=state.stateSectors.find(s=>s.id===id),defs=SECTOR_MANAGEMENT_DEFS[id],row=sectorManagementRow(state,id),e=catalogEscape;
    if(!sec)return;const q=view.building?sectorConstructionQuote(state,id,view.building,view.bid):sectorQualityQuote(state,id,view.draft);view.quote=q;
    let html='<div class="sector-control-header"><div><span class="sector-control-eyebrow">PANELI QEVERITAR · '+e(sec.ministry)+'</span><h2 id="sectorManagementTitle">'+e(sec.name.replace(/^\d+\.\s*/,''))+'</h2></div><button type="button" class="btn-top" id="sectorManagementClose" onclick="closeSectorManagement()">Mbyll ✕</button></div><div class="sector-control-kpis"><span>Cilësia e zbatuar: <strong>'+sectorManagementAverage(state,id).toFixed(1)+' / 10 ⭐</strong></span><span>Indeksi i përgjithshëm: <strong>'+sec.score.toFixed(1)+' / 100</strong></span></div>';
    if(typeof ministryEnvelopeDB==='function')html+=sectorBudgetPanel(id,q);
    const openings=(state.governmentCatalog?.commissioning?.records||[]).filter(r=>r.kind==='BUILD'&&r.sector===id&&['READY','PREPARING','FAILED','EARLY'].includes(r.status));
    if(openings.length)html+='<h3>Vënia në shërbim e objekteve</h3>'+openings.map(r=>commissioningCard(state,r)).join('');
    html+=sectorExpansionSummary(id);
    html+='<details><summary>Pagat e sektorit</summary>'+salaryControlMarkup(id,'sector-modal')+'</details>';
    if(id==='sec_social')html+='<section class="card"><h3>Politikat familjare</h3><p>Shtesat për fëmijë, pushimi prindëror dhe banimi social kërkojnë ligj, zbatim dhe financim javor.</p><button class="action-btn" onclick="closeSectorManagement();switchMainTab(\'tab-development\');document.getElementById(\'livingStatePanel\').scrollIntoView({block:\'start\'})">Hap politikat e familjes dhe demografinë</button></section>';
    if(id==='sec_health')html+='<p class="sector-finance-note">Yjet ndikojnë në sindikata vetëm kur financohen. Financimi efektiv: <strong>'+unionFundedStars(state,id).toFixed(2)+' yje</strong>. Mbi pragun e kërkuar ndërpritet grumbullimi i javëve me financim të ulët; grevat aktive kërkojnë përmbushjen e kërkesës konkrete.</p>';
    if(id==='sec_edu')html+='<p class="sector-finance-note">Arsimi i financuar mbi 3 yje nis efektin ekonomik pas 8 javësh rresht. Bonus i grumbulluar në rritje: <strong>+'+(state.sectorManagement?.humanCapital?.growthBonus||0).toFixed(2)+' pikë</strong>. Mirëmbajtja paguhet çdo javë; ndërprerja e financimit e zbeh bonusin.</p>';
    html+='<div class="sector-management-layout"><section class="sector-quality-column" aria-labelledby="sectorQualityTitle"><h3 id="sectorQualityTitle">Cilësia · Politikat me yje</h3><p>Klikoni nivelin e dëshiruar për parapamjen. Yjet mbulojnë stafin, programet dhe mirëmbajtjen. Nivelet 1–3 mbulohen nga plani bazë; ulja e tyre nuk krijon rimbursim.</p>';
    html+=defs.map(c=>{const target=view.draft[c.id]??sectorManagementLevel(row,c.id),current=sectorManagementLevel(row,c.id),effective=sectorManagementLevel(row,c.id,true),cap=sectorManagementCap(state,id,c.id);return '<article class="sector-quality-card"><div class="sector-quality-heading"><h4>'+e(c.label)+'</h4><span>'+effective+' / 10 të zbatuara</span></div>'+sectorExpansionDescription(c,false)+'<div class="sector-star-row" role="group" aria-label="'+e(c.label)+'">'+Array.from({length:10},(_,i)=>{const n=i+1;return '<button type="button" class="sector-star '+(n<=target?'is-selected ':'')+(n>cap?'is-locked':'')+'" data-sector-category="'+c.id+'" data-star-level="'+n+'" aria-label="'+e(c.label)+': '+n+' yje'+(n>cap?' · kërkon ndërtim':'')+'" aria-pressed="'+(n===target)+'" onclick="selectSectorQuality(\''+c.id+'\','+n+')"><span aria-hidden="true">⭐</span><small>'+n+'</small></button>';}).join('')+'</div><p>Plani: '+current+' yje · Kufiri fizik: '+cap+' yje'+(target!==current?' · Përzgjedhur: '+target:'')+'</p>'+(target>cap?'<button class="btn-top" onclick="previewSectorConstruction(\''+c.id+'\')">Shiko ndërtimin për këtë nivel · '+e(c.building)+'</button>':'')+(c.share?'<small class="sector-grant-note">'+e(c.sponsor==='EU'?'BE':c.sponsor)+' mund të bashkëfinancojë '+Math.round(c.share*100)+'% të shtesës javore. Marrëdhëniet duhet të jenë >60/100 për BE-në (pa sanksione) në konfirmim.</small>':'')+'</article>';}).join('');
    html+='</section><aside class="sector-operations-column"><section class="sector-cost-preview" id="sectorManagementPreview" aria-live="polite"><h3>'+(q?.kind==='CONSTRUCTION'?'Kostoja e Ndërtimit':'Kostoja e Përmirësimit')+'</h3>';
    if(q?.kind==='QUALITY'){
        html+=sectorPlanPreview(q);
        if(q.changes.length)html+='<button type="button" class="btn-top" onclick="resetSectorPlan()">Anulo përzgjedhjen</button>';
        html+=q.changes.map(key=>{const c=defs.find(c=>c.id===key),gross=sectorQualityPrice(c,q.levels[key]),rate=sectorEffectiveGrants(state,q.grants)[key];return '<p><strong>'+e(c.label)+'</strong> · '+sectorManagementLevel(row,key)+' → '+q.levels[key]+' yje<br>Kostoja totale: '+sectorManagementMoney(gross)+'/javë | '+e(c.sponsor==='EU'?'BE':c.sponsor||'Partnerët')+' bashkëfinancon: '+Math.round(rate*100)+'% | Kostoja juaj: '+sectorManagementMoney(gross*(1-rate))+'/javë</p>';}).join('');
        html+='<dl class="sector-cost-totals"><div><dt>Totali i sektorit / javë</dt><dd>'+sectorManagementMoney(q.costs.grossB)+'</dd></div><div><dt>Partnerët / javë</dt><dd>'+sectorManagementMoney(q.costs.grantB)+'</dd></div><div><dt>Pjesa juaj / javë</dt><dd>'+sectorManagementMoney(q.costs.publicB)+'</dd></div><div><dt>Ndryshimi nga plani aktual</dt><dd>'+(q.costs.publicB-q.old.publicB>=0?'+':'')+sectorManagementMoney(q.costs.publicB-q.old.publicB)+'/javë</dd></div></dl><p>Pagesa nis javën pas konfirmimit dhe përsëritet çdo javë. Partnerët paguajnë pjesën e tyre drejtpërdrejt për shërbimin.</p>';
    }else if(q){const c=defs.find(c=>c.id===q.categoryId);html+='<h4>'+e(c.building)+'</h4>'+sectorOfferButtons(c,q)+'<dl class="sector-cost-totals"><div><dt>Pagesë e vetme nga arka</dt><dd>'+sectorManagementMoney(q.costB)+'</dd></div><div><dt>Kohëzgjatja</dt><dd>'+q.weeks+' javë</dd></div><div><dt>Kufiri pas hapjes</dt><dd>'+q.cap+' → '+Math.min(10,q.cap+(c.capacityBoost||1))+' yje</dd></div></dl><p>Pas punimeve, hap objektin për shërbim këtu që të rritet kufiri i yjeve. Pagesa nuk përsëritet gjatë ndërtimit.</p>';}
    if(typeof ministryEnvelopeDB==='function'&&ministryAllocations().length&&(q?.shortfallB||q?.kind==='CONSTRUCTION'&&typeof ministryRemaining==='function'&&(q.costB>ministryRemaining(MINISTRY_SECTORS[id])||ministryCapitalShortfall(q.costB)>0))){
        html+='<button type="button" class="btn-top" onclick="document.getElementById(\'sectorFunds\').open=true;document.getElementById(\'sectorFunds\').scrollIntoView({block:\'center\'})">Shiko burimet e financimit ↑</button>';
    }
    if(q?.warning)html+='<p class="sector-cost-reason">'+e(q.warning)+'</p>';
    const reason=q?.reason||(!q?'Parapamja nuk është e vlefshme.':'');html+=(reason?'<p class="sector-cost-reason">'+e(reason)+'</p>':'')+'<button type="button" class="action-btn btn-gold" id="sectorManagementConfirm" '+(!q||reason||!agendaExecutive()?'disabled':'')+' onclick="confirmSectorManagement()">'+(q?.kind==='CONSTRUCTION'?'Konfirmo ndërtimin':'Konfirmo / Zbato')+'</button>'+(!agendaExecutive()?'<p>Kërkohet kompetencë ekzekutive për zbatimin.</p>':'')+'</section>';
    if(row?.status==='UNFUNDED')html+='<p class="sector-funding-warning">Cilësia shtesë nuk u financua: '+e(row.lastFundingReason)+' Detyrimi publik mbetet i regjistruar.</p>';
    html+='<section class="sector-construction-section" aria-labelledby="sectorConstructionTitle"><h3 id="sectorConstructionTitle">Infrastruktura fizike · Ndërtimet</h3><p>Objektet bazë shtojnë +1 kapacitet; projektet strategjike zhbllokojnë deri në 10 yje vetëm për nënkategorinë e tyre. Ndërtesat nuk blejnë automatikisht cilësi.</p>'+defs.map(c=>{const cap=sectorManagementCap(state,id,c.id),active=row?.buildings.find(p=>p.categoryId===c.id&&p.status==='ACTIVE'),count=(row?.buildings||[]).filter(p=>p.categoryId===c.id&&p.status==='COMPLETED').length;return '<article class="sector-building-option"><h4>'+e(c.building)+'</h4>'+sectorExpansionDescription(c,true)+'<p>'+sectorManagementMoney(c.costB)+' një herë · '+c.weeks+' javë<br>Objekte të reja të përfunduara: '+count+' · Kufiri: '+cap+' / 10</p>'+(active?'<progress value="'+active.elapsed+'" max="'+active.weeks+'" aria-label="Progresi i '+e(c.building)+'"></progress><p>'+active.elapsed+' / '+active.weeks+' javë · '+(active.weeks-active.elapsed)+' javë punime të mbetura</p><small>'+e(active.delayReason||'Punimet janë në zhvillim.')+'</small>'+works3DButton(active.id):'<button type="button" class="btn-top" '+(cap>=10?'disabled':'')+' onclick="previewSectorConstruction(\''+c.id+'\')">Shqyrto ndërtimin</button>')+'</article>';}).join('')+'</section></aside></div>';
    if(q&&(q.kind==='CONSTRUCTION'||q.changes.length))html+='<div class="sector-mobile-costbar"><strong>'+(q.kind==='CONSTRUCTION'?sectorManagementMoney(q.costB)+' · një herë':sectorManagementMoney(q.costs.publicB*4)+'/muaj')+'</strong><button type="button" class="btn-top" onclick="document.getElementById(\'sectorManagementPreview\').scrollIntoView({block:\'start\',behavior:\'instant\'})">Shqyrto koston</button></div>';
    for(const p of row?.buildings||[])if(p.contractor)html+='<p>'+e(p.title)+' · '+e(p.contractor)+' · '+sectorManagementMoney(p.costB)+' · '+p.progress+'%</p>';
    host.innerHTML=html;
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('keydown',function(event){
    const modal=document.getElementById('sectorManagementModal');if(!modal?.classList.contains('show'))return;if(event.key==='Escape'){event.preventDefault();closeSectorManagement();return;}
    if(event.key==='Tab'){const items=Array.from(modal.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')).filter(el=>el.getClientRects().length);if(!items.length)return;const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
});
