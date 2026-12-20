// The treasury still posts one receipt. This module allocates its actual euros, never a second payment.
function investorWeeklyBasis(st,b){
    if(internationalIsolation(st)||socioAnchorClosed(st,b.id))return 0;
    const factor=socioCase('SITES',b.id,st)?.taxFactor||1;
    return factoryLoad(b)*Math.max(0,fdiBidderTerms(b).weeklyTaxB*factor+strategicZoneAnnualAdjustment(st,b.id)/FISCAL_WEEKS);
}
function investorEuros(valueB){return Math.round(valueB*1e9);}
function attributeInvestorTax(st,weeklyB,previousB,receipt){
    const db=st.foreignInvestments;
    if(!weeklyB&&!previousB)return;
    const carry=db.pendingByCompany??(previousB?[{id:null,euros:investorEuros(previousB)}]:[]);
    const totals=new Map(carry.map(r=>[r.id,r.euros]));
    const rows=(db.bidders||[]).filter(b=>b.status==='COMPLETED').map(b=>({id:b.id,weight:investorWeeklyBasis(st,b)})).filter(r=>r.weight>0);
    const basis=rows.reduce((sum,r)=>sum+r.weight,0);
    // Cumulative rounding preserves the exact treasury total even for partial months.
    let weight=0,allocated=0;
    const amount=investorEuros(weeklyB);
    for(const r of rows){
        weight+=r.weight;
        const cumulative=Math.round(amount*weight/basis);
        totals.set(r.id,(totals.get(r.id)||0)+cumulative-allocated);
        allocated=cumulative;
    }
    if(allocated!==amount)totals.set(null,(totals.get(null)||0)+amount-allocated);
    const parts=Array.from(totals,([id,euros])=>({id,euros})).filter(r=>r.euros>0);
    if(receipt){
        receipt.companyTaxes=parts;
        receipt.investmentMonth=st.monthIndex;
        delete db.pendingByCompany;
    }else db.pendingByCompany=parts;
}
function validateInvestorAccounts(st){
    const db=st.foreignInvestments;
    const firms=new Map((db.bidders||[]).map(b=>[b.id,b]));
    function fail(){throw Error('Ndarja e tatimit të investitorëve nuk përputhet me arkën.');}
    function reconcile(parts,amount,turn){
        if(!Array.isArray(parts))fail();
        const seen=new Set();
        let total=0;
        for(const r of parts){
            if(!r||!Number.isSafeInteger(r.euros)||r.euros<=0||seen.has(r.id))fail();
            const b=firms.get(r.id);
            if(r.id!==null&&(!b||b.status!=='COMPLETED'||!b.revealed||b.completedTurn>=turn))fail();
            seen.add(r.id);total+=r.euros;
        }
        if(total!==investorEuros(amount))fail();
    }
    if(db.pendingByCompany!==undefined)reconcile(db.pendingByCompany,db.pendingTaxB,st.turnCount);
    for(const r of st.publicFinance.ledger){
        if(r.companyTaxes===undefined&&r.investmentMonth===undefined)continue;
        if(r.source!=='IHD: tatimet mujore'||r.type!=='REVENUE'||r.account!=='budgetTotalB'||
            !Number.isInteger(r.investmentMonth)||r.investmentMonth<0||r.investmentMonth>11)fail();
        reconcile(r.companyTaxes,r.amountB,r.turn);
    }
}
function investorCashReport(st){
    const db=st.foreignInvestments,companies=db.bidders?.filter(b=>b.status==='COMPLETED'&&b.revealed)||[];
    if(!companies.length)return '';
    const e=catalogEscape,money=n=>fdiExactMoney(n/1e9);
    const records=st.publicFinance.ledger.filter(r=>r.source==='IHD: tatimet mujore');
    const receipts=records.filter(r=>r.companyTaxes);
    const history=new Map(companies.map(b=>[b.id,[]]));
    let unknown=0;
    for(const receipt of receipts){
        for(const part of receipt.companyTaxes){
            if(part.id===null)unknown+=part.euros;
            else history.get(part.id)?.push({receipt,euros:part.euros});
        }
    }
    const last=receipts.at(-1);
    const period=r=>MONTHS_SQ[r.investmentMonth]+' '+r.year;
    const cards=companies.map(b=>{
        const i=fdiBidderTerms(b),cityId=socioSite(b.id,st)||b.municipalityId;
        const city=st.municipalities.find(m=>m.id===cityId)?.name||'Komuna e paregjistruar';
        const past=history.get(b.id),total=past.reduce((sum,r)=>sum+r.euros,0);
        const pending=db.pendingByCompany?.find(r=>r.id===b.id)?.euros||0;
        const received=last?.companyTaxes.find(r=>r.id===b.id)?.euros||0;
        const closed=socioAnchorClosed(st,b.id),isolated=internationalIsolation(st);
        const status=b.factoryCrisis?.moved?factoryNotice(b):closed?'Mbyllur':isolated?'Aktivitet i pezulluar':'Në punë';
        return `<details class="company-cash" data-account="${e(b.id)}"><summary><span><b>${e(i.company)}</b><small>${e(city)} · ${status}${!closed&&b.factoryCrisis?" / "+factoryLoad(b)*100+"% prodhim":""}${b.expansion?" / "+expansionLabel(b):""} · ${closed||isolated?0:factoryJobs(b).toLocaleString('sq-AL')} vende pune</small></span>
            <span>${money(total)}<small>Arkëtuar gjithsej</small></span></summary>
            <p>${e(i.project)} · Përfunduar më ${diplomaticDate(b.completedTurn)}</p>
            <div class="fdi-project-metrics">
              <div><span>${last?period(last):'Muaji i fundit'}</span><strong>${last&&last.turn>b.completedTurn?money(received):'—'}</strong></div>
              <div><span>Në pritje të arkëtimit</span><strong>${money(pending)}</strong></div>
              <div><span>Parashikimi për 4 javë</span><strong>${fdiExactMoney(investorWeeklyBasis(st,b)*4*fiscalCollectionFactor(st))}</strong></div>
            </div>
            <p>Kapital privat ${fdiMoney(i.capitalB)} · Bashkëfinancim publik ${fdiMoney(i.cofinanceB+(b.expansion?.paymentId?expansionTerms(b).cost:0))} · Lehtësim ${Math.round(i.relief*100)}%</p>
            ${cityId?'<button class="btn-top" onclick="investorOnMap(this)">Shiko komunën në hartë ↗</button>':''}
            ${factoryMarkup(st,b)}
            ${investorExpansionMarkup(b)}
            ${past.length?`<div class="company-receipts">${past.slice().reverse().map(({receipt:r,euros})=>`<div><span>${period(r)} · ${e(r.id)}</span><b>${money(euros)}</b></div>`).join('')}</div>`:'<p>Ende pa arkëtim të ndarë për këtë kompani.</p>'}
        </details>`;
    }).join('');
    const carry=db.pendingByCompany?.find(r=>r.id===null)?.euros??(!db.pendingByCompany?investorEuros(db.pendingTaxB||0):0);
    const old=records.filter(r=>!r.companyTaxes).reduce((sum,r)=>sum+investorEuros(r.amountB),0);
    return `<section class="card" id="companyCashReport"><h3>Tatimet sipas kompanisë</h3>
        <p>Hap kompaninë për të negociuar zgjerimin ose për të parë dëftesat. Totali përfshin vetëm arkëtimet mujore të ndara sipas kontratës.</p>
        ${old||unknown||carry?`<p class="fdi-warning">Pa ndarje sipas kompanisë · arkëtuar ${money(old+unknown)} · në pritje ${money(carry)}.</p>`:''}
        ${cards}</section>`;
}
function investorOnMap(button){
    const id=button.closest('[data-account]').dataset.account;
    const b=state.foreignInvestments?.bidders.find(x=>x.id===id&&x.revealed);
    const city=b&&(socioSite(id,state)||b.municipalityId);
    if(!city)return false;
    switchMainTab('tab-development');
    atlasSelect(city,'investors',true);
    revealWorkspaceTarget(document.getElementById('municipalAtlas'));
    return true;
}
function investorSteps(b){
    const stages=['HIDDEN','NEGOTIATING','SIGNED','COMPLETED'],step=stages.indexOf(b.status);
    if(step<0)return '';
    return '<ol class="investor-steps">'+['Oferta','Negociatat','Ndërtimi privat','Realizimi'].map((label,i)=>
        `<li ${i===step?'aria-current="step"':''}>${i<step?'✓ ':''}${label}</li>`).join('')+'</ol>';
}
function investorSiteComparison(b){
    const i=fdiBidderTerms(b),base=i.weeklyTaxB*4*fiscalCollectionFactor(state);
    const estimate=factor=>fdiExactMoney(base*factor);
    return `<p>Parashikimi i tatimit për 4 javë pune me nivelin e tanishëm të arkëtimit</p>
        <div class="fdi-project-metrics">
        <div><span>Kapaciteti më i mirë</span><strong>${estimate(1.08)}</strong></div>
        <div><span>Zgjedhja standarde</span><strong>${estimate(1)}</strong></div>
        <div><span>Komunë e partisë</span><strong>${estimate(.95)}</strong></div></div>`;
}
