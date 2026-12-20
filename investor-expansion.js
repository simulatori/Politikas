// One optional extension to the original deal. All scales are gameplay rules.
function expansionTerms(b,discount=b.expansion?.response==='ACCEPT'){
    const i=fdiBaseTerms(b);
    return {capital:fiscalRound(i.capitalB/2),jobs:Math.floor(i.jobs/2),
        tax:fiscalRound(i.weeklyTaxB/2),weeks:Math.ceil(i.executionWeeks/2),
        cost:fiscalRound(i.cofinanceB/2*(discount ? .65 : 1))};
}
function fdiBidderTerms(b){
    const i=fdiBaseTerms(b);
    if(b.expansion?.status!=='COMPLETED')return i;
    const d=expansionTerms(b);
    return {...i,jobs:i.jobs+d.jobs,capitalB:fiscalRound(i.capitalB+d.capital),weeklyTaxB:fiscalRound(i.weeklyTaxB+d.tax)};
}
function expansionBlock(b,st=state){
    if(socioAnchorClosed(st,b.id))return 'Kompania është mbyllur.';
    if(b.factoryCrisis)return 'Zgjerimi pret rikuperimin e kompanis\u00eb.';
    if(internationalIsolation(st)||securityFDIBlocked(st))return 'Aktiviteti ndërkombëtar është pezulluar.';
    if(courtInvestmentFrozen(b.taxLawId,st))return 'Projekti është pezulluar nga gjykata.';
    if(!fdiBidderSectorReady(fdiBaseTerms(b),fdiDevelopment(st)))return 'Rikthe yjet e sektorëve të kontratës fillestare.';
    return populationWorkerReason(expansionTerms(b).jobs,st);
}
function expansionSource(b){return 'IHD: zgjerim '+b.id+' · '+fdiAnonymousTitle(b);}
function negotiateExpansion(id,expected,action){
    const b=state.foreignInvestments?.bidders.find(r=>r.id===id),x=b?.expansion;
    if(b?.status!=='COMPLETED'||(x?.status||'NEW')!==expected)return false;
    const now=state.turnCount,reason=expansionBlock(b);
    if(reason){showToast(reason);return false;}
    if(expected==='NEW'&&action==='COUNTER'){
        return fdiCommit(()=>{b.expansion={regionalVersion:1,status:'WAIT',counter:now,response:null,elapsed:0};});
    }
    if(action!=='SIGN'||!['NEW','OFFER'].includes(expected)||x&&now>x.counter+3)return false;
    const {cost}=expansionTerms(b),check=fiscalSpendingCheck(cost,true);
    if(!check.allowed||state.budgetTotalB<cost){showToast(check.message||'Arka nuk mbulon zgjerimin.');return false;}
    return fdiCommit(()=>{
        fiscalSetBalance(state,'budgetTotalB',fiscalRound(state.budgetTotalB-cost),expansionSource(b),'CAPITAL_PAYMENT');
        b.expansion={counter:null,response:null,...x,status:'BUILDING',signed:now,elapsed:0,paymentId:state.publicFinance.ledger.at(-1).id};
    });
}
function processInvestorExpansion(b,turn){
    const x=b.expansion;
    if(!x||!['WAIT','OFFER','BUILDING'].includes(x.status))return;
    const i=fdiBaseTerms(b),d=expansionTerms(b);
    const report=(message,tone='NEUTRAL')=>addMediaNews('Investimet',i.company+' · Zgjerimi',tone,message);
    if(socioAnchorClosed(state,b.id)){
        x.status='CANCELLED';x.ended=turn;
        return report('Kompania u mbyll. Punimet anulohen pa rimbursim.','CRITICAL');
    }
    if(x.status==='WAIT'){
        const rival=x.regionalVersion===1?regionalOffer(state,b,'EXPAND'):null;
        const win=(!rival||rival.win)&&!expansionBlock(b)&&fdiPoliticallyStable(state)&&fdiDevelopment(state)[FDI_FAMILIES[i.family].primary]>i.primary;
        x.response=win?'ACCEPT':'REFUSE';x.status='OFFER';
        return report((rival&&!rival.win?regionalReason(rival)+' ':'')+(win?'Kundëroferta u pranua.':'Kompania kërkon shumën fillestare.')+' Nënshkruaj deri më '+diplomaticDate(x.counter+3)+'.');
    }
    if(x.status==='OFFER'){
        if(turn>x.counter+3){x.status='LOST';x.ended=turn;report('Zgjerimi kaloi në një treg fqinj. Kontrata ekzistuese vazhdon.','CRITICAL');}
        return;
    }
    if(expansionBlock(b)||++x.elapsed<d.weeks)return;
    x.status='COMPLETED';x.ended=turn;
    state.unemployment=fiscalRound(Math.max(0,state.unemployment-d.jobs/Math.max(1,populationWorkforce(state))*100));
    if(!economicPilotActive(state))state.gdpGrowth=fiscalRound(state.gdpGrowth+d.capital/FISCAL_GDP_B*20);
    report('U shtuan '+d.jobs+' vende pune. Tatimi shtesë llogaritet nga java tjetër.','POSITIVE');
}
function validateInvestorExpansion(st,b){
    const x=b.expansion;
    if(x===undefined)return;
    const fail=()=>{throw Error('Zgjerimi i investimit nuk përputhet me kontratën.');};
    const date=(t,min)=>Number.isInteger(t)&&t>=min&&t<=st.turnCount;
    if(x?.regionalVersion!==undefined&&x.regionalVersion!==1)fail();
    if(!x||b.status!=='COMPLETED'||!['WAIT','OFFER','BUILDING','LOST','CANCELLED','COMPLETED'].includes(x.status))fail();
    const {status,counter,response,elapsed,signed,ended,paymentId}=x,d=expansionTerms(b);
    const paid=status==='BUILDING'||status==='COMPLETED'||status==='CANCELLED'&&signed!==undefined;
    const terminal=['LOST','CANCELLED','COMPLETED'].includes(status);
    if(terminal?!date(ended,b.completedTurn):ended!==undefined)fail();
    if(counter===null){if(!paid||response!==null)fail();}
    else{
        if(!date(counter,b.completedTurn))fail();
        const waiting=status==='WAIT'||status==='CANCELLED'&&ended===counter+1&&!paid;
        if(waiting?response!==null:!['ACCEPT','REFUSE'].includes(response))fail();
        if(status==='WAIT'&&counter!==st.turnCount||status==='LOST'&&ended!==counter+4)fail();
        const decision=paid?signed:ended??st.turnCount;
        if(!waiting&&(decision<counter+1||decision>counter+(terminal&&!paid?4:3)))fail();
    }
    if(!paid){if(signed!==undefined||paymentId!==undefined||elapsed!==0)fail();return;}
    const r=st.publicFinance.ledger.find(row=>row.id===paymentId);
    if(!date(signed,b.completedTurn)||!r||r.turn!==signed||r.account!=='budgetTotalB'||r.type!=='CAPITAL_PAYMENT'||r.source!==expansionSource(b)||Math.abs(r.amountB+d.cost)>1e-9)fail();
    if(!Number.isInteger(elapsed)||elapsed<0||elapsed>(ended??st.turnCount)-signed||elapsed>d.weeks||(elapsed===d.weeks)!==(status==='COMPLETED'))fail();
}
function expansionLabel(b){
    return {WAIT:'Në pritje të përgjigjes',OFFER:'Ofertë deri më '+diplomaticDate((b.expansion?.counter??0)+3),
        BUILDING:'Zgjerim në ndërtim',LOST:'Zgjerimi kaloi në rajon',CANCELLED:'Zgjerim i anuluar',COMPLETED:'Zgjerim i përfunduar'}[b.expansion?.status]||'Negocio zgjerimin';
}
function expansionClick(button,action){
    const id=button.closest('[data-account]').dataset.account;
    if(negotiateExpansion(id,button.dataset.stage,action)){
        const card=[...document.querySelectorAll('#companyCashReport [data-account]')].find(c=>c.dataset.account===id);
        if(card)card.open=true;
    }
}
function investorExpansionMarkup(b){
    const x=b.expansion,status=x?.status||'NEW',d=expansionTerms(b),i=fdiBaseTerms(b);
    if(!x&&socioAnchorClosed(state,b.id))return '';
    if(status==='LOST')return '<p>Afati kaloi. Zgjerimi shkoi në tregun fqinj. Kontrata fillestare mbetet në fuqi.</p>';
    const label=expansionLabel(b),money=fdiExactMoney;
    if(x?.ended!=null)return `<p>${label} · ${diplomaticDate(x.ended)}${x.paymentId?' · Paguar '+money(d.cost):''}${status==='COMPLETED'?' · +'+d.jobs+' vende pune':''}</p>`;
    const reason=expansionBlock(b),sign=status==='NEW'||status==='OFFER';
    const button=(action,text)=>`<button type="button" class="btn-top" data-stage="${status}" onclick="expansionClick(this,'${action}')" ${reason?'disabled':''}>${text}</button>`;
    const sector=FDI_FAMILIES[i.family],level=fdiDevelopment(state)[sector.primary];
    const ministry=ministryPaymentId(expansionSource(b)),remaining=ministryRemaining(ministry);
    return `<section class="expansion-box">
      <b>${label}</b>
      <p>+${money(d.capital)} kapital privat · +${d.jobs} vende pune · ${d.weeks} javë punime</p>
      <p>${x?.paymentId?'Paguar':'Kosto publike'} <strong>${money(d.cost)}</strong> · Tatim bazë shtesë ${money(d.tax*4)} për 4 javë pas hapjes, para korrigjimeve dhe përjashtimeve.</p>
      ${status==='NEW'?`<p>Një treg fqinj konkurron për zgjerimin. Kërko 35% ulje të kostos publike pa ndryshuar investimin. Përgjigjja vjen javën tjetër. Për pranim duhen stabilitet dhe mbi ${i.primary} yje në sektorin kryesor (${catalogEscape(sector.label)} · tani ${+level.toFixed(2)}).</p><p>Pas përgjigjes ke 3 javë për nënshkrim. Nëse afati kalon, humbet vetëm zgjerimin.</p>`:''}
      ${status==='NEW'||status==='WAIT'&&x.regionalVersion===1?regionalMarkup(b,'EXPAND'):''}
      ${status==='WAIT'?'<p>Propozimi yt · '+money(expansionTerms(b,true).cost)+' · Pa pagesë deri në nënshkrim.</p>':''}
      ${status==='OFFER'?`<p>${x.response==='ACCEPT'?'U pranua ulja prej 35%.':'U refuzua ulja. Vlen kërkesa fillestare.'} Edhe ${x.counter+4-state.turnCount} javë për të nënshkruar.</p>`:''}
      ${status==='BUILDING'?`<progress value="${x.elapsed}" max="${d.weeks}"></progress> ${x.elapsed} / ${d.weeks} javë`:''}
      ${sign?`<p>Ministria (${catalogEscape(ministry.toUpperCase())}) · ${money(remaining)} të lira${remaining<d.cost?' · Mungojnë '+money(d.cost-remaining):''}</p>`:''}
      ${reason?`<p class="fdi-warning">${catalogEscape(reason)}</p>`:''}
      ${sign?`<div>${button('SIGN','Nënshkruaj · '+money(d.cost))}${status==='NEW'?button('COUNTER','Kundërofertë · '+money(expansionTerms(b,true).cost)):''}</div>`:''}
    </section>`;
}
