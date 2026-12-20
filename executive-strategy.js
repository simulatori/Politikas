/* Extends the existing highway, sector and meeting records. Amounts are billions. */
const ROUTE_BIDS={CHEAP:{name:'Ofertuesi i lirë · kompani e dyshimtë',price:.65,speed:1.5},STANDARD:{name:'Ofertuesi standard · kompani vendore',price:1,speed:1},PREMIUM:{name:'Ofertuesi premium · kompani ndërkombëtare',price:1.7,speed:.55}};
// A transparent game map in kilometres, not measured road itineraries.
const ROUTE_REGIONS={PRISHTINA:[65,45],PRIZRENI:[35,100],PEJA:[0,55],GJAKOVA:[5,85],MITROVICA:[45,10],GJILANI:[100,75],FERIZAJ:[70,90]};
function routePoint(st,id){const m=st.municipalities.find(m=>m.id===id);if(!m)throw Error('Komuna nuk ekziston.');const ids=st.municipalities.filter(x=>x.region===m.region).map(x=>x.id).sort(),i=ids.indexOf(id),p=ROUTE_REGIONS[m.region];return [p[0]+(i%3)*7,p[1]+Math.floor(i/3)*9];}
function routeQuote(st,from,to,bid='STANDARD',places){
    if(from===to||!ROUTE_BIDS[bid])throw Error('Zgjidh dy komuna të ndryshme dhe ofertuesin.');
    const a=routePoint(st,from),b=routePoint(st,to);
    const distance=places===undefined?Math.hypot(a[0]-b[0],a[1]-b[1]):settlementDistance(places,from,to);
    const km=Math.max(5,Math.round(distance*1.25)),baseB=fiscalRound(km*.003);
    return {from,to,bid,km,baseB,costB:fiscalRound(baseB*ROUTE_BIDS[bid].price),weeks:Math.max(6,Math.ceil(km*.35*ROUTE_BIDS[bid].speed)),...(places?{places:places.slice()}:{})};
}
function routeRows(st){return st.highwayProject?.routes||[];}
function strategyBoardControlMarkup(st,id){const b=st.stateEnterprises?.companies[id]?.politicalBoard;return b?'<p><strong>Mbikëqyrja e bordit:</strong> '+catalogEscape(st.parties[b.party].short)+' · marrëveshja e takimit</p>':'';}
function routeCommit(change){return governmentCrisisCommit(function(){if(governmentCrisisPending(state))throw Error('Zgjidh fillimisht situatën urgjente.');change();});}
function awardHighwayRoute(from,to,bid,favor=false,places){return routeCommit(function(){
    if(municipalCapitalBlocked(state)||municipalAusterity(state))throw Error('Investimet kapitale janë bllokuar.');
    const q=routeQuote(state,from,to,bid,places);migrateHighwayProject(state);if(!state.highwayProject.routes)state.highwayProject.routes=[];
    if(routeRows(state).some(r=>[r.from,r.to].includes(from)&&[r.from,r.to].includes(to)))throw Error('Kjo lidhje ekziston tashmë.');
    const builder=signBuilder(state,bid);
    const paymentId=enterprisePay(q.costB,'Autostradë: '+from+' / '+to,'CAPITAL_PAYMENT'),id='route:'+routeRows(state).length;
    routeRows(state).push({...q,id,builder,review:newProjectReview(state,q),owner:state.playerParty,startTurn:state.turnCount,lastTurn:state.turnCount,status:'BUILDING',elapsed:0,completedTurn:null,paymentId,qualityRoll:Math.random(),repairDueTurn:null,repairId:null,scandalTurn:null,progress:0});
    registerRogueTender('ROUTE|'+id,'sec_infra',paymentId);
    startTenderOversight(routeRows(state).at(-1),favor);
    if(bid==='PREMIUM')executiveRelation('EU',5);
    state.historyLog.unshift('Tenderi i autostradës u financua: '+q.km+' km të simuluara.');
});}
function repairHighwayRoute(id){return routeCommit(function(){const r=routeRows(state).find(r=>r.id===id);if(r?.status!=='REPAIR')throw Error('Nuk ka riparime në pritje.');r.repairId=enterprisePay(fiscalRound(r.costB*.25),'Riparime autostrade: '+id);r.status='COMPLETED';});}
function processHighwayRoutesWeek(turn){
    for(const r of routeRows(state)){
        if(turn<=r.lastTurn)continue;r.lastTurn=turn;
        if(r.status==='BUILDING'&&turn>r.startTurn&&!worksHold(state,r,turn-1)&&!municipalCapitalBlocked(state)&&!municipalAusterity(state)){
            const c=state.rogueMinisters?.cases.find(c=>c.key==='ROUTE|'+r.id);
            if(c?.status==='REPORT'||builderStopsWork(state,r,turn))continue;
            r.elapsed=Math.min(r.weeks,r.elapsed+rogueProjectStep('ROUTE|'+r.id,'BUILD',r.weeks-r.elapsed)+(typeof fieldStrength==='function'&&fieldStrength(state,'sec_roads','maintenance')>0&&turn%Math.max(2,6-Math.floor(fieldStrength(state,'sec_roads','maintenance')))===0?1:0));r.progress=Math.round(r.elapsed/r.weeks*100);
            if(r.elapsed===r.weeks){r.status='COMPLETED';r.completedTurn=turn;if(typeof commissionAutoOpen==='function')commissionAutoOpen('ROUTE|'+r.id);r.repairDueTurn=typeof routeRepairDue==='function'?routeRepairDue(state,r):(r.bid==='CHEAP'&&r.qualityRoll<.4?turn+12:null);
                if(agendaExecutive()&&r.owner===state.playerParty&&(typeof commissionAutoOpen!=='function'||commissionAutoOpen('ROUTE|'+r.id))){crisisApproval(12);mediaPollDelta(3);for(const m of state.municipalities.filter(m=>m.id===r.from||m.id===r.to))m.localSupportPlayer=clamp(m.localSupportPlayer+10,0,100);}
                addMediaNews('Infrastruktura','Përfunduan punimet e autostradës · '+r.km+' km të simuluara','POSITIVE');}
        }
        if(r.status==='COMPLETED'&&r.repairDueTurn!==null&&turn>=r.repairDueTurn&&!r.scandalTurn){r.status='REPAIR';r.scandalTurn=turn;if(agendaExecutive()&&r.owner===state.playerParty){crisisApproval(-10);recordLeakRisk('TENDER',r.id,'mint');recordCrisisPressEvent('TENDER',r.id,'Cilësi e dobët e autostradës','sec_infra');}addMediaNews('Infrastruktura','Autostrada kërkon riparime urgjente','CRITICAL');}
    }
}
function highwayRouteMarkup(){const e=catalogEscape;return '<h3>Krijo Autostradë të Re</h3><p>Distancat janë vlerësime nga harta e simulimit, jo itinerare reale. Kosto bazë: €3M/km; kontrata paguhet në fillim.</p><button class="action-btn" '+(!agendaExecutive()?'disabled':'')+' onclick="openHighwayRouteTender()">Zgjidh nisjen dhe destinacionin</button><div class="strategy-project-grid">'+routeRows(state).map(r=>'<article class="card"><strong>'+e(state.municipalities.find(m=>m.id===r.from).name)+' → '+e(state.municipalities.find(m=>m.id===r.to).name)+'</strong><p>'+r.km+' km · '+enterpriseMoney(r.costB)+' · '+e(ROUTE_BIDS[r.bid].name)+'</p><progress max="'+r.weeks+'" value="'+r.elapsed+'" aria-label="Ecuria e autostradës"></progress><p>'+r.elapsed+'/'+r.weeks+' javë · '+highwayView(state,r).label+'</p><button class="btn-top" onclick="openRoadDossier(\''+e(r.id)+'\')">Dosja e autostrad\u00ebs</button>'+(r.status==='REPAIR'&&agendaExecutive()?'<button class="action-btn" onclick="repairHighwayRoute(\''+r.id+'\')">Riparo · '+enterpriseMoney(r.costB*.25)+'</button>':'')+'</article>').join('')+'</div>';}
function renderHighwayRoutes(){const host=document.getElementById('highwayRoutesPanel')||document.getElementById('governmentHighwayRoutesPanel');if(host)host.innerHTML=highwayRouteMarkup();}
function openHighwayRouteTender(){if(!agendaExecutive())return false;const opts=state.municipalities.map(m=>'<option value="'+m.id+'">'+catalogEscape(m.name)+'</option>').join('');document.getElementById('interactiveActionModalContent').innerHTML='<h2>Krijo Autostradë të Re</h2><div class="strategy-select-grid"><label>Nisja<select id="routeFrom" onchange="previewHighwayRoute()">'+opts+'</select></label><label>Destinacioni<select id="routeTo" onchange="previewHighwayRoute()">'+opts+'</select></label></div><div id="routeTenderPreview" aria-live="polite"></div><button class="btn-top" onclick="toggleModal(\'interactiveActionModal\',false)">Mbyll</button>';document.getElementById('routeTo').selectedIndex=1;previewHighwayRoute();toggleModal('interactiveActionModal',true);}
function previewHighwayRoute(){const host=document.getElementById('routeTenderPreview'),from=document.getElementById('routeFrom').value,to=document.getElementById('routeTo').value;try{const places=plannedRouteIds(),q=routeQuote(state,from,to,'STANDARD',places);host.innerHTML='<h3>Shpallja e Tenderit</h3><p>Para punimeve shtohen '+(1+Math.max(...newProjectReview(state,q).map(s=>s.weeks)))+' javë për konsultim dhe leje.</p><p>'+q.km+' km · Bazë '+enterpriseMoney(q.baseB)+'</p>'+favorOption()+'<div class="strategy-project-grid">'+Object.entries(ROUTE_BIDS).map(([id,b])=>{const q=routeQuote(state,from,to,id,places);return '<article class="card"><strong>'+catalogEscape(b.name)+'</strong>'+builderOffer(id)+'<p>'+enterpriseMoney(q.costB)+' · '+q.weeks+' javë</p><p>'+(id==='CHEAP'?'40% rrezik defektesh, riparime pas 12 javësh nga inaugurimi.':id==='PREMIUM'?'Përfundim i shpejtë; marrëdhëniet me BE +5.':'Kosto dhe afat standard, pa rrezikun e ofertuesit të dyshimtë.')+'</p><button class="action-btn" '+(builderProfile(state,id).block?'disabled':'')+' onclick="confirmHighwayRoute(\''+from+'\',\''+to+'\',\''+id+'\')">Jep kontratën</button></article>';}).join('')+'</div>';}catch(error){host.textContent=error.message;}}
function confirmHighwayRoute(from,to,bid){const ok=awardHighwayRoute(from,to,bid,document.getElementById('favorBid')?.checked,plannedRouteIds());if(ok){toggleModal('interactiveActionModal',false);renderHighwayRoutes();}else{const host=document.getElementById('routeTenderPreview');let message=host.querySelector('[role=alert]');if(!message){message=document.createElement('p');message.setAttribute('role','alert');host.appendChild(message);}message.textContent=governmentActionError||'Tenderi nuk u financua.';}return ok;}
function processSectorHumanCapital(turn){const db=state.sectorManagement;if(!db||turn<=(db.humanCapital?.lastTurn??-1))return;const d=db.humanCapital||(db.humanCapital={lastTurn:turn-1,educationWeeks:0,growthBonus:0});d.lastTurn=turn;
    const row=sectorManagementRow(state,'sec_edu'),stars=sectorManagementAverage(state,'sec_edu');
    if(stars>3&&row?.status==='FUNDED'&&row.lastFundedTurn===turn&&!unionOnStrike(state,'sec_edu')){d.educationWeeks++;if(d.educationWeeks>=8){const gain=Math.min(.01*(stars-3),Math.max(0,1-d.growthBonus));d.growthBonus=+(d.growthBonus+gain).toFixed(4);state.gdpGrowth=+(state.gdpGrowth+gain).toFixed(4);}}
    else{d.educationWeeks=0;if(d.growthBonus>0){const loss=Math.min(.02,d.growthBonus);d.growthBonus=+(d.growthBonus-loss).toFixed(4);state.gdpGrowth=+(state.gdpGrowth-loss).toFixed(4);}}
}
const STRATEGY_TONES={FRIENDLY:'Diplomatike / Miqësore',BUSINESS:'Pragmatike / Biznesore',AGGRESSIVE:'Agresive / Ultimatum'};
function strategyMeetingSupported(m){if(!m)return false;const c=scheduledVisualContext(m),s=state.meetingScenes['visual:scheduled:'+m.id];return !!(c.partner||c.party&&c.party!==state.playerParty)&&(!s?.decisions.length||!!s?.negotiationFlow);}
function strategyFlow(m){const s=state.meetingScenes['visual:scheduled:'+m.id];return s.negotiationFlow||(s.negotiationFlow={version:1,owner:state.playerParty,cycle:deputyCycleId(state),phase:'TONE',tone:null,offer:null,offerRoll:null,status:'OPEN',costB:0,receiptId:null,completedTurn:null,dossierSeq:null});}
function strategyBrief(m,c=scheduledVisualContext(m)){
    const tone=state.meetingScenes['visual:scheduled:'+m.id]?.negotiationFlow?.tone;
    if(c.partner){
        const db=state.internationalDiplomacy,contact=db.communications.find(x=>x.id===m.communicationId);
        const pending=db.communications.find(x=>x.partnerId===c.partner&&x.promise?.status==='OPEN');
        const note=pending?' · Dosje e premtuar deri në javën '+pending.promise.dueTurn:'';
        const follow=contact?.goal==='FOLLOWUP';
        return {
            summary:'Marrëdhëniet '+internationalRelation(c.partner)+'/100'+note,
            question:follow?'A mund ta paraqitni dosjen brenda tri javësh?':contact?.goal==='INFO'?'Çfarë doni të sqarojmë për këtë temë?':'Si propozoni të bashkëpunojmë për këtë çështje?',
            FRIENDLY:'Mund të mbështesim një nismë të përbashkët.',
            BUSINESS:'Të sqarojmë hapat dhe afatet para çdo angazhimi.',
            AGGRESSIVE:'Kërkoj një qëndrim të qartë sot, përndryshe i ndërpresim bisedimet.',
            reply:tone==='AGGRESSIVE'?'Jemi gati të dëgjojmë propozimin, por nuk pranojmë kushte të njëanshme.':tone==='FRIENDLY'?'Cilin hap jeni gati ta mbështesni bashkë me ne?':follow?'Po ju dëgjoj. A e merrni përsipër afatin?':'Mund t’i koordinojmë hapat, por sot nuk nënshkruajmë marrëveshje.',
            offer:follow?'Ta koordinojmë punën. Do ta paraqesim dosjen brenda tri javësh.':agendaExecutive()?'Të bashkërendojmë qëndrimet për këtë temë.':'Të vazhdojmë kontaktet mes partisë dhe delegacionit.',
            refusal:'Nuk kemi gjetur gjuhë të përbashkët. A keni një propozim tjetër?'
        };
    }
    const seats=state.mps.filter(mp=>mp.party===c.party).length;
    const law=state.laws.find(l=>l.id===(m.lawId||m.billId||m.deepDialogue?.context.lawId));
    return {
        summary:state.parties[c.party].short+' · '+seats+' deputetë · '+(state.coalitionParties.includes(c.party)?'Në koalicion':'Jashtë koalicionit'),
        question:law?'Po kërkoni votat e grupit tonë për këtë projektligj?':'Për çfarë ju duhet mbështetja e grupit tonë?',
        FRIENDLY:law?'Po. Jam gati të diskutojmë një kompromis.':'Dua të gjejmë një kompromis mes partive tona.',
        BUSINESS:law?'Po. Le të flasim për kushtet e mbështetjes.':'Dua të diskutojmë një propozim konkret.',
        AGGRESSIVE:'Nëse nuk pajtohemi sot, i ndërpresim negociatat.',
        reply:tone==='AGGRESSIVE'?'Do ta dëgjojmë ofertën. Vendimin e merr grupi ynë.':tone==='FRIENDLY'?'Çfarë kompromisi i ofroni grupit tonë?':law?'Cilin propozim doni t’ia paraqes grupit?':'Çfarë propozoni konkretisht për grupin tonë?',
        refusal:'Grupi ynë nuk e pranon këtë ofertë. A do ta ndryshoni?'
    };
}
function strategyOffers(m){const c=scheduledVisualContext(m),offers=[];
    if(c.party)for(const l of state.laws.filter(l=>lawNegotiationEligible(l)&&lawNegotiationAuthority(l)))offers.push({id:'VOTES|'+l.id,label:'Kërkesë për vota · '+l.title});
    if(agendaExecutive()&&c.party){for(const min of state.ministries.filter(x=>x.party===state.playerParty))offers.push({id:'MINISTRY|'+min.id,label:'Ndarje pushteti · Ministria '+min.name});for(const id of Object.keys(STATE_ENTERPRISES).filter(id=>state.stateEnterprises?.companies[id]?.mode==='SUBSIDIZE'&&!state.stateEnterprises.companies[id].politicalBoard))offers.push({id:'BOARD|'+id,label:'Ndarje pushteti · Bordi '+STATE_ENTERPRISES[id].name});for(const r of routeRows(state).filter(r=>r.status==='BUILDING'&&!r.delegatedParty))offers.push({id:'TENDER|'+r.id,label:'Ndarje pushteti · Mbikëqyrja e tenderit '+r.km+' km'});}
    if(c.party&&(state.leakRisk>=30||state.governance?.pendingScandal||activeStreetProtest(state)||roguePendingReport(state)))offers.push({id:'SILENCE',label:'Pakt i heshtjes · 3 javë pa sulme politike'});
    if(c.partner)offers.push({id:'DIPLOMACY',label:agendaExecutive()?'Koordinim diplomatik · ulje presioni dhe marrëdhënie':'Kontakte politike me delegacionin · pa vendime shtetërore'});
    if(!offers.length)offers.push({id:'RELATIONS',label:'Bashkërendim politik · marrëdhëniet mes partive'});
    return offers;
}
function strategyDossier(m){const c=scheduledVisualContext(m);return (state.securityOps?.agency?.actions||[]).find(a=>a.kind==='DOSSIER'&&a.status==='RESOLVED'&&a.success&&a.target===c.party&&a.owner===state.playerParty&&a.governmentKey===crisisGovernmentKey(state)&&!dossierConsumed(state,a.seq));}
function strategyRelation(c,delta){if(c.party){const p=state.parties[state.playerParty];p.relations[c.party]=clamp((p.relations[c.party]??50)+delta,0,100);state.parties[c.party].relations[state.playerParty]=clamp((state.parties[c.party].relations[state.playerParty]??50)+delta,0,100);}else if(c.partner&&agendaExecutive()){internationalRelation(c.partner,delta);sealInternationalState(state.internationalDiplomacy);}}
function strategyBudgetCost(f,extra=false){return fiscalRound((extra?.01:.003)*(f.tone==='FRIENDLY'?1.5:f.tone==='AGGRESSIVE'?.5:1));}
function strategyMunicipalFunding(st,id){return Object.values(st.meetingScenes||{}).reduce((n,s)=>{const f=s.negotiationFlow;return n+(f?.status==='AGREED'&&f.grantYear===st.year&&f.grantCityIds?.includes(id)?f.costB*1000/f.grantCityIds.length:0);},0);}
function strategySilenceReduction(st){const parties=new Set();for(const s of Object.values(st.meetingScenes||{})){const f=s.negotiationFlow;if(f?.status==='AGREED'&&f.offer==='SILENCE'&&f.cycle===deputyCycleId(st)&&st.turnCount<=f.completedTurn+3&&st.parties[f.counterpart])parties.add(f.counterpart);}const seats=st.mps.filter(m=>parties.has(m.party)).length;return Math.min(.3,seats/120*.5);}
function applyStrategyAgreement(m,scene,f,extra,coerced){const c=scheduledVisualContext(m),[kind,id]=f.offer.split('|');let cost=0;
    if(extra){if(!agendaExecutive()||!c.party&&!c.partner)throw Error('Lëshimet buxhetore kërkojnë autoritet dhe partner politik.');cost=strategyBudgetCost(f,true);}
    else if(f.tone==='FRIENDLY'){if(agendaExecutive())cost=strategyBudgetCost(f);else{const party=state.parties[state.playerParty];if(party.partyFunds<30000)throw Error('Partia nuk ka fondet për lëshimin e kërkuar.');party.partyFunds-=30000;f.partyCost=30000;}}
    if(cost){f.receiptId=enterprisePay(cost,'Lëshim negociatash: '+m.id);f.costB=cost;const municipalities=state.municipalities.filter(x=>x.mayorParty===c.party&&!x.mayorIndependent);if(extra&&c.party&&!municipalities.length)throw Error('Kjo palë nuk udhëheq komuna për grantin.');f.grantCityIds=municipalities.map(x=>x.id);f.grantYear=state.year;for(const city of municipalities)city.relationWithGov=clamp(city.relationWithGov+5,0,100);}
    if(coerced&&!agendaExecutive())throw Error('Dosjet shteterore kerkojne autoritet ekzekutiv.');
    if(coerced){const d=strategyDossier(m),agency=state.securityOps?.agency;if(!d)throw Error('Nuk ka dosje të vlefshme.');if(agency.actions.some(x=>x.kind==='LEVERAGE'&&x.turn===state.turnCount))throw Error('Lejohet vetëm një shantazh me dosje në javë.');f.dossierSeq=d.seq;agency.actions.push({seq:++agency.counter,kind:'LEVERAGE',meetingId:m.id,dossierSeq:d.seq,turn:state.turnCount});agency.authoritarianism=clamp(agency.authoritarianism+15,0,100);recordLeakRisk('TENDER','meeting:'+m.id,'mpb');}
    if(kind==='VOTES'){
        const l=state.laws.find(x=>x.id===id);if(!l||!lawNegotiationAuthority(l)||!c.party)throw Error('Projektligji nuk mund të negociohet më.');migrateLawNegotiations(state);
        let n=lawNegotiationRecord(l,c.party);if(n?.conditions.some(x=>!lawConditionMet(l,x)))throw Error('Përmbush fillimisht kushtet ekzistuese të projektligjit.');
        if(!n){n={lawId:l.id,partyId:c.party,leader:state.parties[c.party].leader,initiator:state.playerParty,status:'OPEN',initialScore:65,score:65,dueTurn:state.turnCount+4,used:[],conditions:[],history:[]};state.lawNegotiations.records.push(n);}
        n.status='AGREED';n.dueTurn=state.turnCount+4;n.score=Math.max(65,n.score);n.history.push({turn:state.turnCount,text:'Mbështetja u sigurua në takimin me tri faza.'});state.lawNegotiations.deadlines[l.id]=n.dueTurn;l.negotiationDeadlineTurn=n.dueTurn;
    }else if(kind==='MINISTRY'){
        const min=state.ministries.find(x=>x.id===id&&x.party===state.playerParty);if(!agendaExecutive()||!min||!c.party)throw Error('Portofoli nuk është më i lirë.');min.party=c.party;min.minister='I/E paemëruar';min.ministerCandidateId=null;if(!state.coalitionParties.includes(c.party))state.coalitionParties.push(c.party);syncDeputyGovernment();
    }else if(kind==='BOARD'){
        const company=state.stateEnterprises?.companies[id];if(!agendaExecutive()||!company||!c.party)throw Error('Bordi nuk është i disponueshëm.');company.politicalBoard={party:c.party,meetingId:m.id,turn:state.turnCount};recordLeakRisk('TENDER','board:'+m.id,'mint');
    }else if(kind==='TENDER'){
        const r=routeRows(state).find(r=>r.id===id&&r.status==='BUILDING'&&!r.delegatedParty);if(!agendaExecutive()||!r||!c.party)throw Error('Tenderi nuk është i lirë.');r.delegatedParty=c.party;recordLeakRisk('TENDER','route-delegation:'+m.id,'mint');
    }else if(kind==='DIPLOMACY'&&agendaExecutive()){state.internationalPressure=Math.max(0,state.internationalPressure-5);}
    if(kind==='SILENCE'&&c.partner&&agendaExecutive())state.internationalPressure=Math.max(0,state.internationalPressure-3);
    if(c.partner&&!agendaExecutive())politicalPollEffect(state.playerParty,.1,'Kontakte me delegacionin');
    strategyRelation(c,coerced?-8:5);f.status='AGREED';scene.decisions.push({code:'PROPOSE',text:f.offer,turn:state.turnCount});finishStrategyMeeting(m,scene,f,kind==='DIPLOMACY'&&agendaExecutive()?'U koordinuan qëndrimet. Presioni ndërkombëtar tani është '+state.internationalPressure+'.':'Marrëveshja u arrit. '+(kind==='VOTES'?'Grupi e mbështet ligjin për 4 javë; mandatet nuk transferohen.':kind==='SILENCE'&&c.party?'Presioni opozitar zbutet për 3 javë.':c.partner&&!agendaExecutive()?'Kontakti politik i partisë u forcua, pa ndryshuar politikat ose fondet shtetërore.':'Detyrimi u regjistrua në sistemin përkatës.'));refreshMunicipalGrantBudgets(state);
}
function finishStrategyMeeting(m,scene,f,text){m.status='COMPLETED';scene.status='COMPLETED';f.phase='COMPLETE';f.completedTurn=state.turnCount;m.outcome=text;scene.lines.push({who:m.targetName,text,turn:state.turnCount});finishInternationalCommunicationMeeting(m);agendaMeetingFinished(m,scene);applyThematicMeetingOutcome(m,scene);}
function chooseStrategyMeeting(index,action,value){const m=state.scheduledMeetings[index],scene=m&&state.meetingScenes['visual:scheduled:'+m.id];if(!m||!scene||!assertPoliticalMeeting(m)||m.requiresExecutive&&!agendaExecutive()||m.status!=='SCHEDULED'||m.dueTurn>state.turnCount||state.pendingVote||weeklyProcessing||weeklyVisualBusy)return false;
    const before=JSON.stringify(state);try{const f=strategyFlow(m),c=scheduledVisualContext(m);if(f.owner!==state.playerParty||f.cycle!==deputyCycleId(state))throw Error('Mandati i këtij takimi ka përfunduar.');
        if(action==='TONE'&&f.phase==='TONE'&&STRATEGY_TONES[value]){f.tone=value;f.phase='OFFER';scene.lines.push({who:'Ju',text:strategyBrief(m,c)[value],turn:state.turnCount});f.openingRoll=Math.random();const weak=c.party&&state.mps.filter(x=>x.party===c.party).length<state.mps.filter(x=>x.party===state.playerParty).length/2;if(value==='AGGRESSIVE'&&!weak&&f.openingRoll<.45){f.status='FAILED';strategyRelation(c,-10);finishStrategyMeeting(m,scene,f,'Ultimatumi u refuzua; takimi u ndërpre menjëherë.');}else scene.lines.push({who:m.targetName,text:strategyBrief(m,c).reply,turn:state.turnCount});}
        else if(action==='OFFER'&&f.phase==='OFFER'&&strategyOffers(m).some(o=>o.id===value)){
            const conflict=Object.values(state.meetingScenes).some(s=>s!==scene&&s.negotiationFlow?.status==='AGREED'&&s.negotiationFlow.completedTurn===state.turnCount&&s.negotiationFlow.counterpart===(c.party||c.partner));if(conflict)throw Error('Kjo palë ka përfunduar një marrëveshje këtë javë.');
            f.offer=value;f.counterpart=c.party||c.partner;scene.lines.push({who:'Ju',text:strategyOffers(m).find(o=>o.id===value).label,turn:state.turnCount});f.offerRoll=Math.random();const rel=c.party?(state.parties[c.party].relations[state.playerParty]??50):internationalRelation(c.partner),chance=clamp((f.tone==='FRIENDLY'?.72:f.tone==='BUSINESS'?.52:c.party&&state.mps.filter(x=>x.party===c.party).length<state.mps.filter(x=>x.party===state.playerParty).length/2?.85:.3)+(rel-50)/200,.1,.95);
            if(f.offerRoll<chance)applyStrategyAgreement(m,scene,f,false,false);else{f.phase='LEVERAGE';scene.lines.push({who:m.targetName,text:strategyBrief(m,c).refusal,turn:state.turnCount});}}
        else if(action==='LEVERAGE'&&f.phase==='LEVERAGE'&&!(c.partner&&value==='DOSSIER')&&['BUDGET','DOSSIER','WALK'].includes(value)){scene.lines.push({who:'Ju',text:value==='BUDGET'&&c.partner?'Financoj bashkëpunimin dhe lobimin diplomatik.':value==='BUDGET'?'Ofroj lëshim buxhetor për komunat tuaja.':value==='DOSSIER'?'Përdor dosjen e inteligjencës · skenar fiktiv.':'Nuk pranoj kushte të tjera. Takimi përfundon pa marrëveshje.',turn:state.turnCount});if(value==='WALK'){f.status='FAILED';strategyRelation(c,-6);finishStrategyMeeting(m,scene,f,'Pa marrëveshje; tensionet u rritën. Buxheti u ruajt.');}else applyStrategyAgreement(m,scene,f,value==='BUDGET',value==='DOSSIER');}
        else throw Error('Ky hap nuk është më i vlefshëm.');
        scene.updatedTurn=state.turnCount;scene.decisions.push({code:action,text:value,turn:state.turnCount});validateLoadedState(state);if(!saveGameAuto())throw Error('Ruajtja dështoi.');
    }catch(error){state=JSON.parse(before);showToast(error.message);const box=document.getElementById('meetingStrategyError');if(box)box.textContent=error.message;return false;}
    refreshAllUI();renderStrategyMeeting(index);return true;
}
function renderStrategyMeeting(index){const m=state.scheduledMeetings[index],scene=state.meetingScenes['visual:scheduled:'+m.id],f=strategyFlow(m),e=catalogEscape,c=scheduledVisualContext(m);let controls='';
    if(f.phase==='TONE')controls=Object.entries(STRATEGY_TONES).map(([id,label])=>'<button class="choice-btn" onclick="chooseStrategyMeeting('+index+',\'TONE\',\''+id+'\')">'+e(label)+'</button>').join('');
    if(f.phase==='OFFER')controls='<label>Tema e negocimit<select id="strategyMeetingOffer">'+strategyOffers(m).map(o=>'<option value="'+e(o.id)+'">'+e(o.label)+'</option>').join('')+'</select></label><p>Qasja miqësore mund të kërkojë '+enterpriseMoney(strategyBudgetCost(f))+' lëshime nga shteti. Pa kompetenca ekzekutive nuk mund të premtoni fonde shteti.</p><button class="action-btn" onclick="chooseStrategyMeeting('+index+',\'OFFER\',document.getElementById(\'strategyMeetingOffer\').value)">Paraqit ofertën</button>';
    if(f.phase==='LEVERAGE'&&c.partner)controls=(agendaExecutive()?`<button class="choice-btn" onclick="chooseStrategyMeeting(${index},'LEVERAGE','BUDGET')">Financo bashkëpunimin diplomatik · ${enterpriseMoney(strategyBudgetCost(f,true))}</button>`:'')+`<button class="choice-btn" onclick="chooseStrategyMeeting(${index},'LEVERAGE','WALK')">Ta mbyllim pa marrëveshje.</button>`;
    else if(f.phase==='LEVERAGE')controls='<button class="choice-btn" '+(!agendaExecutive()||!c.party&&!c.partner?'disabled':'')+' onclick="chooseStrategyMeeting('+index+',\'LEVERAGE\',\'BUDGET\')">Lëshim buxhetor · '+enterpriseMoney(strategyBudgetCost(f,true))+'</button><button class="choice-btn" '+(!agendaExecutive()||!strategyDossier(m)?'disabled':'')+' onclick="chooseStrategyMeeting('+index+',\'LEVERAGE\',\'DOSSIER\')">Përdor dosjen e Inteligjencës · kërkon dosje të suksesshme për këtë palë</button><button class="choice-btn" onclick="chooseStrategyMeeting('+index+',\'LEVERAGE\',\'WALK\')">Kthehu mbrapsht · Pa marrëveshje</button>';
    document.getElementById('meetingSceneModalContent').innerHTML='<div class="scene-toolbar"><strong>'+({TONE:'1 · Qasja fillestare',OFFER:'2 · Oferta kryesore',LEVERAGE:'3 · Karta e fundit',COMPLETE:'Rezultati i takimit'})[f.phase]+'</strong><button class="btn-top" onclick="closePoliticalMeeting()">Mbyll</button></div>'+politicalSceneMarkup(c.kind,c)+'<div class="scene-dialogue" role="log" aria-live="polite">'+scene.lines.map(l=>'<p><strong>'+e(l.who)+':</strong> '+e(l.text)+'</p>').join('')+'</div><div class="scene-choices">'+controls+'</div><p id="meetingStrategyError" role="alert"></p>'+(f.phase==='COMPLETE'?'<p>'+e(m.outcome)+'</p><button class="action-btn" onclick="closePoliticalMeeting()">Vazhdo</button>':'');
}
function validateExecutiveStrategy(st){
    function bad(){throw Error('Regjistri i strategjisë ekzekutive është i pavlefshëm.');}
    const ids=new Set(),links=new Set();for(const r of routeRows(st)){
        validateProjectReview(st,r);
        if(!r||ids.has(r.id)||r.id!=='route:'+ids.size||!st.parties?.[r.owner]||!ROUTE_BIDS[r.bid]||!['BUILDING','COMPLETED','REPAIR'].includes(r.status))bad();ids.add(r.id);
        const base=routeQuoteV55(st,r.from,r.to,r.bid,r.places),factor=r.constructionFactor??1;if(!Number.isFinite(factor)||factor<1||factor>2)bad();const q={...base,costB:fiscalRound(base.costB*factor),weeks:Math.ceil(base.weeks*factor)},link=[r.from,r.to].sort().join('|');if(links.has(link))bad();links.add(link);
        for(const k of ['km','baseB','costB','weeks'])if(q[k]!==r[k])bad();
        const receipt=st.publicFinance?.ledger.find(p=>p.id===r.paymentId);if(!receipt||receipt.type!=='CAPITAL_PAYMENT'||receipt.amountB!==-r.costB||receipt.turn!==r.startTurn||receipt.source!=='Autostradë: '+r.from+' / '+r.to)bad();
        if(!Number.isInteger(r.startTurn)||r.startTurn>st.turnCount||!Number.isInteger(r.lastTurn)||r.lastTurn<r.startTurn||r.lastTurn>st.turnCount||!Number.isInteger(r.elapsed)||r.elapsed<0||r.elapsed>r.weeks||r.progress!==Math.round(r.elapsed/r.weeks*100)||!Number.isFinite(r.qualityRoll)||r.qualityRoll<0||r.qualityRoll>=1)bad();
        if(r.status==='BUILDING'){if(r.completedTurn!==null||r.repairDueTurn!==null||r.repairId!==null||r.scandalTurn!==null||r.elapsed>=r.weeks)bad();}
        else{if(r.elapsed!==r.weeks||!Number.isInteger(r.completedTurn)||r.completedTurn<=r.startTurn||r.completedTurn>st.turnCount||r.repairDueTurn!==(typeof routeRepairDue==='function'?routeRepairDue(st,r):(r.bid==='CHEAP'&&r.qualityRoll<.4?r.completedTurn+12:null)))bad();if(r.scandalTurn!==null&&(!Number.isInteger(r.scandalTurn)||r.repairDueTurn===null||r.scandalTurn<r.repairDueTurn||r.scandalTurn>st.turnCount))bad();if(r.status==='REPAIR'&&(r.scandalTurn===null||r.repairId!==null))bad();if(r.repairId!==null){const p=st.publicFinance.ledger.find(p=>p.id===r.repairId);if(!p||p.amountB!==-fiscalRound(r.costB*.25)||p.source!=='Riparime autostrade: '+r.id||p.turn<r.scandalTurn||r.status!=='COMPLETED')bad();}}
        if(r.delegatedParty&&(!st.parties[r.delegatedParty]||!Object.values(st.meetingScenes||{}).some(s=>s.negotiationFlow?.status==='AGREED'&&s.negotiationFlow.offer==='TENDER|'+r.id&&s.negotiationFlow.counterpart===r.delegatedParty)))bad();
    }
    const d=st.sectorManagement?.humanCapital;if(d&&(!Number.isInteger(d.lastTurn)||d.lastTurn<0||d.lastTurn>st.turnCount||!Number.isInteger(d.educationWeeks)||d.educationWeeks<0||!Number.isFinite(d.growthBonus)||d.growthBonus<0||d.growthBonus>1))bad();
    const dossiers=new Set();for(const [key,s] of Object.entries(st.meetingScenes||{})){
        const f=s.negotiationFlow;if(!f)continue;const m=st.scheduledMeetings.find(m=>key==='visual:scheduled:'+m.id);
        if(!m||f.version!==1||!st.parties[f.owner]||typeof f.cycle!=='string'||!['TONE','OFFER','LEVERAGE','COMPLETE'].includes(f.phase)||!['OPEN','AGREED','FAILED'].includes(f.status)||!Number.isFinite(f.costB)||f.costB<0||f.costB>.02)bad();
        if(f.phase!=='TONE'&&!STRATEGY_TONES[f.tone])bad();if(f.phase==='TONE'&&(f.tone!==null||f.offer!==null||f.offerRoll!==null))bad();
        if(f.offer!==null&&(typeof f.offer!=='string'||!['VOTES','MINISTRY','BOARD','TENDER','SILENCE','DIPLOMACY','RELATIONS'].includes(f.offer.split('|')[0])||!st.parties[f.counterpart]&&!st.internationalDiplomacy?.institutions[f.counterpart]))bad();
        if(f.status==='AGREED'&&f.offer===null||f.partyCost!==undefined&&f.partyCost!==30000)bad();
        if(f.offerRoll!==null&&(!Number.isFinite(f.offerRoll)||f.offerRoll<0||f.offerRoll>=1))bad();
        if(f.phase==='COMPLETE'){if(!Number.isInteger(f.completedTurn)||f.completedTurn<m.createdTurn||f.completedTurn>st.turnCount||m.status!=='COMPLETED'||s.status!=='COMPLETED'||f.status==='OPEN')bad();}else if(f.status!=='OPEN'||f.completedTurn!==null)bad();
        if(f.costB){const p=st.publicFinance.ledger.find(p=>p.id===f.receiptId);if(!p||p.amountB!==-f.costB||p.source!=='Lëshim negociatash: '+m.id||p.turn!==f.completedTurn||!Array.isArray(f.grantCityIds)||new Set(f.grantCityIds).size!==f.grantCityIds.length||f.grantCityIds.some(id=>!st.municipalities.some(m=>m.id===id))||!Number.isInteger(f.grantYear)||f.grantYear>st.year)bad();}else if(f.receiptId!==null)bad();
        if(f.dossierSeq!==null){const a=st.securityOps?.agency?.actions.find(a=>a.seq===f.dossierSeq&&a.kind==='DOSSIER'&&a.success&&a.status==='RESOLVED');if(!a||dossiers.has(f.dossierSeq)||f.status!=='AGREED')bad();dossiers.add(f.dossierSeq);}
    }
    for(const [id,company] of Object.entries(st.stateEnterprises?.companies||{})){const b=company.politicalBoard;if(!b)continue;const f=st.meetingScenes['visual:scheduled:'+b.meetingId]?.negotiationFlow;if(!st.parties[b.party]||!f||f.status!=='AGREED'||f.offer!=='BOARD|'+id||f.counterpart!==b.party||f.completedTurn!==b.turn)bad();}
}
