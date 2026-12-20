/* A view over the existing agenda, meeting journals and commitments. No second clock or financial ledger. */
let executiveDeskFilter='DECISION';
function openExecutiveDeskUrgent(){const first=pendingGovernmentDecisions(state)[0];return first?openGovernmentDecision(first.key):openUrgentSituations();}
function executiveDeskDeadlines(st){
 const rows=weekControlDeadlines(st);
 for(const item of executiveDeskRows(st)){
    if(executiveDeskGroup(item)==='ARCHIVE'||(!Number.isInteger(item.r.dueTurn)&&!Number.isFinite(item.r.deadlineWeeks)))continue;
    const key=item.kind.toLowerCase()+':'+item.r.id;
    if(!rows.some(row=>row.key===key))rows.push({key,title:item.title,due:item.due,consequence:item.r.consequenceText||item.person});
 }
 for(const r of st.governance?.coalitionTrust?.records||[])if(r.status==='ACTIVE')for(const p of r.pledges||[])if(p.status==='OPEN')rows.push({key:p.id,title:'Zotimi ndaj '+(st.parties[r.party]?.short||r.party),due:p.dueTurn,consequence:'Financo '+(st.ministries.find(m=>m.id===p.ministryId)?.name||p.ministryId)+' me të paktën €'+p.targetM+'M/vit për 4 javë. Deri tani: '+p.funding.length+'/4 javë të financuara.'});return rows.sort((a,b)=>a.due-b.due);}
function executiveDeskRows(st){
 if(!agendaExecutive(st))return [];
 const rows=[],add=(kind,r,index)=>rows.push({kind,r,index,key:kind+':'+r.id,title:r.title||r.topic||r.targetName,person:r.senderName||r.targetName||'Kabineti',status:r.status,due:Number.isInteger(r.dueTurn)?r.dueTurn:st.turnCount+(r.deadlineWeeks||0)});
 (st.pmInboxRequests||[]).forEach((r,i)=>{if(politicalAgendaAuthorized(r))add('REQUEST',r,i);});
 (st.weeklyDossiers||[]).forEach((r,i)=>add('DOSSIER',r,i));
 (st.scheduledMeetings||[]).forEach((r,i)=>{if(!r.political9&&(!r.requiresExecutive||agendaExecutive(st)))add('MEETING',r,i);});
 return rows.sort((a,b)=>a.due-b.due||a.key.localeCompare(b.key));
}
function executiveDeskGroup(row){return ['COMPLETED','DECLINED','MISSED','CANCELLED','EXPIRED'].includes(row.status)?'ARCHIVE':['IN_PROGRESS','SCHEDULED'].includes(row.status)?'FOLLOW':'DECISION';}
function selectExecutiveDeskFilter(filter){if(!['DECISION','FOLLOW','ARCHIVE'].includes(filter))return false;executiveDeskFilter=filter;renderExecutiveDesk();return true;}
function executiveDeskOpen(kind,index){
 if(!agendaExecutive()||weeklyProcessing||weeklyVisualBusy||state.pendingVote)return false;
 const row=executiveDeskRows(state).find(x=>x.kind===kind&&x.index===index);if(!row)return false;
 if(executiveDeskGroup(row)==='ARCHIVE'){
  const scene=state.meetingScenes?.['visual:scheduled:'+row.r.id];
  document.getElementById('interactiveActionModalContent').innerHTML='<div class="ed-report"><button class="btn-top" onclick="toggleModal(\'interactiveActionModal\',false)">← Mbrapa</button><h2>'+catalogEscape(row.title)+'</h2><p>'+catalogEscape(row.r.outcomeMsg||row.r.outcome||AGENDA_STATUS_LABELS[row.status]||row.status)+'</p>'+(scene?.lines||[]).map(l=>'<p><strong>'+catalogEscape(l.who)+':</strong> '+catalogEscape(l.text)+'</p>').join('')+'</div>';toggleModal('interactiveActionModal',true);return true;
 }
 if(kind==='MEETING'&&row.status==='INVITED'){
  document.getElementById('interactiveActionModalContent').innerHTML='<div class="ed-report"><button class="btn-top" onclick="toggleModal(\'interactiveActionModal\',false)">← Mbrapa</button><h2>'+catalogEscape(row.title)+'</h2><p>'+catalogEscape(row.r.targetName)+' · '+catalogEscape(row.r.goal)+'</p><p>Takimi: '+catalogEscape(diplomaticDate(row.due))+'</p>'+[['ACCEPT','Prano takimin'],['DECLINE','Refuzo ftesën'],['RESCHEDULE','Propozo javën tjetër']].filter(([id])=>id!=='RESCHEDULE'||!row.r.rescheduled).map(([id,label])=>'<button class="action-btn" onclick="deskRespondInvitation('+index+',\''+id+'\')">'+label+'</button>').join('')+'</div>';toggleModal('interactiveActionModal',true);return true;
 }
 if(kind==='MEETING'&&row.due>state.turnCount){document.getElementById('interactiveActionModalContent').innerHTML='<div class="ed-report"><button class="btn-top" onclick="toggleModal(\'interactiveActionModal\',false)">← Mbrapa</button><h2>'+catalogEscape(row.title)+'</h2><p>'+catalogEscape(row.person)+'</p><p>'+catalogEscape(row.r.goal)+'</p><p>Takimi zhvillohet më '+catalogEscape(diplomaticDate(row.due))+'. Afati dhe ftesa ruhen në kalendar.</p></div>';toggleModal('interactiveActionModal',true);return true;}
 if(kind==='MEETING')return conductScheduledMeeting(index);
 if(kind==='DOSSIER')return openDeskDossierConversation(kind,index);
 if(kind==='REQUEST'&&!row.r.political9&&!row.r.municipal14&&!row.r.cabinetItemId&&(!row.r.agenda6||row.status==='WAIT_DECISION'))return openDeskDossierConversation(kind,index);
 return openPMRequestModal(index);
}
function openDeskDossierConversation(kind,index,selected){
 if(!agendaExecutive()||weeklyProcessing||weeklyVisualBusy||state.pendingVote)return false;
 const row=executiveDeskRows(state).find(x=>x.kind===kind&&x.index===index);
 if(!row||!['REQUEST','DOSSIER'].includes(kind)||!agendaActive(row.r)||row.r.agenda6&&row.status!=='WAIT_DECISION')return false;
 const e=catalogEscape,r=row.r,options=r.options||[],valid=Number.isInteger(selected)&&options[selected],opt=valid?options[selected]:null;
 const cost=opt?.costB||0,finance=opt?checkFinancialConstraint(cost,'dosjen'):null;
 document.getElementById('interactiveActionModalContent').innerHTML='<div class="ed-report"><button class="btn-top" onclick="toggleModal(\'interactiveActionModal\',false)">← Mbrapa në tavolinë</button><span class="ed-eyebrow">'+(valid?'2 · KONFIRMIMI':'1 · RAPORTI DHE ALTERNATIVAT')+'</span><h2>'+e(row.title)+'</h2><div class="ed-meeting-context"><strong>'+e(row.person)+'</strong><p>'+e(r.desc||'')+'</p><p><strong>Afati:</strong> '+e(diplomaticDate(row.due))+'</p></div>'+(valid?'<div class="scene-dialogue" role="log"><p><strong>Ju:</strong> '+e(opt.label)+'</p><p><strong>Raporti i zbatimit:</strong> '+e(opt.outcome||'Vendimi regjistrohet në agjendë.')+'</p></div><div class="ed-meeting-context"><p><strong>Kosto e menjëhershme:</strong> €'+(cost*1e9).toLocaleString('sq-AL')+'</p><p><strong>Reagimi i pritshëm:</strong> '+e(publicSupportReaction(opt.appDelta||0))+'</p><p>Paratë dhe pasojat aplikohen vetëm pasi e konfirmon vendimin.</p>'+(!finance.allowed?'<p role="alert">'+e(finance.message)+'</p>':'')+'</div><button class="action-btn" onclick="openDeskDossierConversation(\''+kind+'\','+index+')">Rishiko / Zgjidh kundërpropozimin</button><button class="action-btn btn-gold" '+(!finance.allowed?'disabled':'')+' onclick="confirmDeskDossier(\''+kind+'\','+index+','+selected+')">Konfirmo vendimin</button>':('<p><strong>Pasojat e mosveprimit:</strong> '+e(publicSupportConsequence(r.consequenceText||'Afati vazhdon gjatë shqyrtimit.'))+'</p>'+options.map((o,i)=>'<button class="choice-btn" onclick="openDeskDossierConversation(\''+kind+'\','+index+','+i+')">'+e(o.label)+'<span class="choice-impact">€'+((o.costB||0)*1e9).toLocaleString('sq-AL')+' · '+e(publicSupportReaction(o.appDelta||0))+'</span></button>').join('')) )+'</div>';
 toggleModal('interactiveActionModal',true);return true;
}
function confirmDeskDossier(kind,index,option){
 if(!agendaExecutive()||weeklyProcessing||weeklyVisualBusy||state.pendingVote)return false;
 if(kind==='DOSSIER')return resolveWeeklyDossier(index,option);
 if(kind==='REQUEST')return resolvePMRequest(index,option);
 return false;
}
function deskRespondInvitation(index,choice){const m=state.scheduledMeetings[index];if(!m||!agendaExecutive())return false;const ok=respondAgendaInvitation(m.id,choice);if(ok){toggleModal('interactiveActionModal',false);renderExecutiveDesk();}return ok;}
function deskMonthlyAccounts(st){
    return fiscalPeriodTotals(st,st.turnCount-st.week+1,st.turnCount,st.year);
}
function deskPriorities(st){
    const priority=pendingGovernmentDecisions(st).map(r=>({key:r.key,kind:'government',title:r.title,label:'Kërkon vendim'}));
    if(typeof regularCabinetDue==='function'&&regularCabinetDue(st))priority.push({kind:'cabinet',key:'regular',title:'Mbledhja e Qeverisë',label:'Këtë javë'});
    const queue=urgentSituationQueue().slice().sort((a,b)=>(a.dueTurn??st.turnCount)-(b.dueTurn??st.turnCount));
    for(const row of queue){
        if(priority.some(p=>p.key===row.key))continue;
        const left=Number.isInteger(row.dueTurn)?row.dueTurn-st.turnCount:null;
        priority.push({key:row.key,kind:'urgent',title:row.title,label:left===null?'Urgjente':left<0?'Afati kaloi':left===0?'Këtë javë':'Edhe '+left+' javë'});
    }
    return priority;
}
function openDeskPriority(button){
    if(!agendaExecutive())return false;
    const r=deskPriorities(state).find(p=>p.kind===button.dataset.kind&&p.key===button.dataset.key);
    if(!r){renderExecutiveDesk();return false;}
    if(r.kind==='government')return openGovernmentDecision(r.key);
    if(r.kind==='cabinet')return openRegularCabinet();
    return openUrgentSituations(r.key);
}
function openDeskProjects(){
    if(!agendaExecutive())return false;
    openStateDevelopment();
    const city=document.getElementById('developmentCityFilter'),status=document.getElementById('developmentStatusFilter');
    if(!city||!status)return false;
    city.value='';
    status.value='ALL_ACTIVE';
    stateDevelopmentProjectList();
    revealWorkspaceTarget(status.closest('.candidate-filters'));
    return true;
}
function deskInvestmentMarkup(st,money,accounts,records=stateDevelopmentRecords(st)){
    const db=st.foreignInvestments;
    const bidders=db?.bidders||[],legacy=db?.offers||[];
    const building=bidders.filter(b=>b.status==='SIGNED');
    const offers=bidders.filter(b=>['HIDDEN','NEGOTIATING'].includes(b.status));
    const completed=bidders.filter(b=>b.status==='COMPLETED').length+legacy.filter(o=>o.status==='COMPLETED').length;
    const publicProjects=records.filter(r=>stateDevelopmentGroup(r.project)==='ACTIVE');
    const active=publicProjects.length;
    const projectRows=publicProjects.slice(0,2).map(({project:p})=>`<div class="office-progress"><span>${catalogEscape(p.title||p.name||'Projekt publik')}</span>${Number.isFinite(p.progress)?`<b>${Math.round(p.progress)}%</b><progress max="100" value="${p.progress}" aria-label="Progresi i projektit"></progress>`:''}</div>`).join('');
    const negotiationCount=offers.length+legacy.filter(o=>o.status==='OFFERED').length;
    const underway=building.length+legacy.filter(o=>o.status==='ACTIVE').length;
    const pending=(db?.attractionCampaigns||[]).filter(c=>c.status==='ACTIVE').length;
    const progress=building.slice(0,2).map(b=>{
        const term=fdiBidderTerms(b);
        return `<div class="office-progress"><span>${catalogEscape(fdiBidderTitle(b))}</span><b>${b.executionElapsed}/${term.executionWeeks} javë</b><progress aria-label="Ndërtimi privat" value="${b.executionElapsed}" max="${term.executionWeeks}"></progress></div>`;
    }).join('');
    return `<section class="office-block"><h3>Investimet</h3>
        <button class="office-link" onclick="openDeskProjects()">Projekte publike aktive <b>${active} ›</b></button>${projectRows}
        <button class="office-link" onclick="openEconomyInvestments()"><span>Investitorët e huaj<small>${pending?pending+' fushata · ':''}${negotiationCount} oferta · ${underway} në ndërtim · ${completed} të realizuara</small></span><b>›</b></button>
        ${progress}<div class="office-line">Tatime të arkëtuara nga IHD <b>${accounts.investmentTax?fdiExactMoney(accounts.investmentTax):money(0)}</b></div>
        ${db?.pendingTaxB?`<small>Për arkëtim në javën e katërt · ${fdiExactMoney(db.pendingTaxB)}</small>`:''}
    </section>`;
}
function deskOverview(st,money,rows=executiveDeskRows(st)){
    const records=stateDevelopmentRecords(st);
    const accounts=deskMonthlyAccounts(st),priorities=deskPriorities(st),e=catalogEscape;
    const action=r=>`<button type="button" class="office-task" data-kind="${r.kind}" data-key="${e(r.key)}" onclick="openDeskPriority(this)"><span>${e(r.title)}</span><b>${e(r.label)} ›</b></button>`;
    return `<div class="office-title"><h2>Zyra e Kryeministrit</h2><span>${MONTHS_SQ[st.monthIndex]} ${st.year} · Java ${st.week}/4</span></div>
    ${pmSummaryMarkup(pmSummaryData(st,records,rows))}
    <div class="office-grid">
      <section class="office-block office-priorities">
        <h3>Prioritetet e javës <span>${priorities.length}</span></h3>
        ${priorities.slice(0,3).map(action).join('')||'<p>Nuk ka vendime urgjente. Shiko dosjet dhe afatet e javës.</p>'}
        ${priorities.length>3?`<details><summary>Edhe ${priorities.length-3} prioritete</summary>${priorities.slice(3).map(action).join('')}</details>`:''}
        <button class="office-link" onclick="switchSubTab('dash','inbox',document.getElementById('politicalAgendaLabel'))">Agjenda e plotë <b>›</b></button>
      </section>
      <section class="office-block"><h3>Financat · ${MONTHS_SQ[st.monthIndex]}</h3>
        <div class="office-line">Arka e shtetit <b>${money(st.budgetTotalB)}</b></div>
        <div class="office-line">Të hyra <b class="office-positive">${money(accounts.revenues)}</b></div>
        <div class="office-line">Shpenzime <b>${money(accounts.expenses)}</b></div>
        <div class="office-line">Bilanci <b class="${accounts.balance<0?'office-negative':'office-positive'}">${money(accounts.balance)}</b></div>
        <small>Shumat e regjistruara deri në javën ${st.week} të muajit.</small>
        <button class="office-link" onclick="openCashReport()">Raporti javor i arkës <b>›</b></button>
      </section>
      ${deskInvestmentMarkup(st,money,accounts,records)}
    </div>
    <div class="office-indicators">${[['Borxhi publik',Number(st.publicDebtPct).toFixed(1)+'%'],['Rritja e PBB-së',Number(st.gdpGrowth).toFixed(1)+'%'],['Shumica',getCoalitionSeats()+' / 120'],['Papunësia',Number(st.unemployment).toFixed(1)+'%'],['Inflacioni',Number(st.inflation).toFixed(1)+'%']].map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')}</div>
    <h3 class="office-dossiers">Dosjet e kabinetit</h3>`;
}
function renderExecutiveDesk(){
 const host=document.getElementById('executiveDesk');if(!host||!state)return;
 host.hidden=!agendaExecutive();document.getElementById('dash-overview')?.classList.toggle?.('has-executive-desk',!host.hidden);if(host.hidden){pmSummarySelection='';host.innerHTML='';return;}
 const e=catalogEscape,rows=executiveDeskRows(state),shown=rows.filter(r=>executiveDeskGroup(r)===executiveDeskFilter),deadlines=executiveDeskDeadlines(state),money=n=>n!==0&&Math.abs(n)<.00001?fdiExactMoney(n):'€'+(n*1000).toLocaleString('sq-AL',{maximumFractionDigits:2})+'M';
 const agreements=Object.values(state.meetingScenes||{}).map(s=>s.negotiationFlow).filter(f=>f?.status==='AGREED'&&f.cycle===deputyCycleId(state));
 host.innerHTML=deskOverview(state,money,rows)+'<div class="ed-layout"><div><nav class="ed-filters" aria-label="Filtrat e tavolinës">'+[['DECISION','Për vendim'],['FOLLOW','Në ndjekje'],['ARCHIVE','Arkiva']].map(([id,label])=>'<button aria-pressed="'+(executiveDeskFilter===id)+'" onclick="selectExecutiveDeskFilter(\''+id+'\')">'+label+' <span>'+rows.filter(r=>executiveDeskGroup(r)===id).length+'</span></button>').join('')+'</nav><div class="ed-folders">'+(shown.map((x,i)=>'<article class="ed-folder '+(i===0&&executiveDeskFilter==='DECISION'?'ed-priority':'')+'"><span class="ed-eyebrow">'+e(x.kind==='MEETING'?'TAKIM':x.r.category||'DOSJE QEVERITARE')+'</span><h3>'+e(x.title)+'</h3><p>'+e(x.person)+'</p><div class="ed-folder-meta"><span>'+e(AGENDA_STATUS_LABELS[x.status]||x.status)+'</span><span>'+(executiveDeskFilter==='ARCHIVE'?'E regjistruar':x.due<state.turnCount?'Afati ka kaluar':x.due===state.turnCount?'Këtë javë':'Edhe '+(x.due-state.turnCount)+' javë')+'</span></div><button class="action-btn" onclick="executiveDeskOpen(\''+x.kind+'\','+x.index+')">'+(executiveDeskFilter==='ARCHIVE'?'Lexo rezultatin':x.kind==='MEETING'?'Hap takimin':'Shqyrto dosjen')+' →</button></article>').join('')||'<div class="ed-empty">🗂️<h3>Tavolina është e qetë</h3><p>Nuk ka dosje për këtë filtër. Raportet mbërrijnë sipas zhvillimeve të javës.</p></div>')+'</div></div><aside class="ed-rail"><h3>Angazhimet dhe afatet</h3>'+(deadlines.slice(0,5).map(d=>'<div class="ed-commitment"><strong>'+e(d.title)+'</strong><span>'+e(diplomaticDate(d.due))+'</span><p>'+e(d.consequence)+'</p></div>').join('')||'<p>Pa afate të hapura.</p>')+'<h3>Marrëveshjet politike</h3><p>'+agreements.length+' marrëveshje të regjistruara në këtë mandat.</p>'+agreements.slice(-3).map(f=>'<div class="ed-commitment"><strong>'+e(state.parties[f.counterpart]?.short||f.counterpart||'Partneri')+'</strong><p>'+e(f.offer)+' · Java '+f.completedTurn+'</p><span>Kosto e regjistruar: '+money(f.costB||0)+'</span></div>').join('')+'<button class="action-btn" onclick="switchSubTab(\'dash\',\'calendar\',document.querySelector(\'#tab-dashboard > .sub-nav .sub-pill:nth-child(3)\'));renderStateCalendar()">Kalendari dhe takimet →</button></aside></div>';
}
const deskDashboardRender=renderDashboard;
renderDashboard=function(...args){const result=deskDashboardRender(...args);renderExecutiveDesk();return result;};
/* Existing negotiation effects remain authoritative; show their actual topic and journal, not a new generic encounter. */
const deskStrategyRender=renderStrategyMeeting;
renderStrategyMeeting=function(index){const result=deskStrategyRender(index),m=state.scheduledMeetings[index],host=document.getElementById('meetingSceneModalContent');if(!m||!host||typeof document.createElement!=='function')return result;const context=document.createElement('section');context.className='ed-meeting-context';const f=state.meetingScenes['visual:scheduled:'+m.id]?.negotiationFlow;context.innerHTML='<h2>'+catalogEscape(m.topic)+'</h2>'+(m.origin!=='INVITED'&&m.goal&&m.goal!==m.topic?'<p>'+catalogEscape(m.goal)+'</p>':'')+(f?.phase==='COMPLETE'?'<p>Kostoja e takimit · '+(f.partyCost?'€30 000 nga partia':enterpriseMoney(f.costB||0))+'</p>':'');host.querySelector('.scene-toolbar')?.after(context);host.classList.add('ed-meeting');return result;};
