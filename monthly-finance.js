// Read-only reports. Amounts in the fiscal ledger are in billions of euros.

const monthViews=new WeakMap();

function fiscalPeriodTotals(st,first,last,year){
    const result={revenues:0,expenses:0,balance:0,investmentTax:0};
    for(const row of st.publicFinance.ledger){
        if(row.turn<first||row.turn>last||row.year!==year)continue;
        if(row.type==='REVENUE'){
            result.revenues+=row.amountB;
            if(isInvestmentTax(row))result.investmentTax+=row.amountB;
        }else if(['EXPENSE','CAPITAL_PAYMENT','RESERVE_EXPENSE','INTEREST'].includes(row.type))result.expenses-=row.amountB;
    }
    for(const k in result)result[k]=fiscalRound(result[k]);
    result.balance=fiscalRound(result.revenues-result.expenses);
    return result;
}

function isInvestmentTax(row){
    return row.type==='REVENUE'&&['IHD: tatimet mujore','IHD: tatimet javore'].includes(row.source);
}

function investmentCashFlow(st,first,last){
    const ids=new Set(),db=st.foreignInvestments;
    for(const group of [db?.campaigns,db?.offers,db?.attractionCampaigns,db?.bidders]){
        for(const record of group||[]){
            for(const id of [record.paymentId,record.ledgerId,record.receiptId])if(id)ids.add(id);
        }
    }
    for(const law of st.laws||[]){
        const zone=law.strategicFinance;
        if(zone?.kind==='ZONE'&&zone.bidderId&&zone.receiptId)ids.add(zone.receiptId);
    }
    if(typeof socioDB==='function')for(const site of socioDB(st)?.cases||[]){
        if(site.kind==='SITES'&&site.receiptId)ids.add(site.receiptId);
    }
    const totals={tax:0,fees:0,cost:0,net:0,cumulative:0,totalCost:0};
    for(const r of st.publicFinance.ledger){
        if(r.turn>last||(!ids.has(r.id)&&!isInvestmentTax(r)))continue;
        if(!['REVENUE','EXPENSE','CAPITAL_PAYMENT'].includes(r.type))continue;
        totals.cumulative+=r.amountB;
        if(r.type!=='REVENUE')totals.totalCost-=r.amountB;
        if(r.turn<first)continue;
        if(isInvestmentTax(r))totals.tax+=r.amountB;
        else if(r.type==='REVENUE')totals.fees+=r.amountB;
        else totals.cost-=r.amountB;
    }
    totals.net=totals.tax+totals.fees-totals.cost;
    for(const k in totals)totals[k]=fiscalRound(totals[k]);
    return totals;
}

function fiscalMonthData(st,offset){
    const serial=st.year*12+st.monthIndex-offset,year=Math.floor(serial/12),month=serial%12;
    const first=st.turnCount-st.week+1-offset*4;
    const weeks=offset?4:st.week,last=first+weeks-1;
    const name=MONTHS_SQ[month];
    const values=fiscalPeriodTotals(st,first,last,year);
    return {year,month,name,first,last,weeks,offset,...values};
}

function financeTimeline(st,offset=0){
    const firstEntry=st.publicFinance.ledger.reduce((min,r)=>Math.min(min,r.turn),st.turnCount);
    // In a fresh game the first automatic fiscal closing occurs on turn two.
    const start=firstEntry===2&&st.publicFinance.openingYear===st.publicFinance.ledger[0]?.year?1:firstEntry;
    const monthStart=st.turnCount-st.week+1;
    const oldest=Math.max(0,Math.ceil((monthStart-start)/4));
    offset=Math.min(oldest,Math.max(0,offset));
    const current=fiscalMonthData(st,offset);
    const prevYear=current.month===0?current.year-1:current.year;
    const previous=offset<oldest&&current.first-4>=start?
        fiscalPeriodTotals(st,current.first-4,current.last-4,prevYear):null;
    const left=Math.min(oldest,Math.max(5,offset+2));
    const months=Array.from({length:Math.min(6,left+1)},(_,i)=>fiscalMonthData(st,left-i));
    const weeks=Array.from({length:current.weeks},(_,i)=>({name:'J'+(i+1),...fiscalPeriodTotals(st,current.first+i,current.first+i,current.year)}));
    return {months,current,previous,oldest,weeks,investment:investmentCashFlow(st,current.first,current.last)};
}

function fiscalDisplay(n){
    if(n===0)return '€0';
    if(Math.abs(n)<.00001)return fdiExactMoney(n);
    const billions=Math.abs(n)>=1;
    return (n<0?'−':'')+'€'+(Math.abs(n)*(billions?1:1000)).toLocaleString('sq-AL',{maximumFractionDigits:billions?3:2})+(billions?' mld':'M');
}

function financeChart(data,weekly){
    const rows=weekly?data.weeks:data.months;
    const max=Math.max(.000000001,...rows.map(r=>Math.max(r.revenues,r.expenses)));
    const bar=(amount,kind)=>`<i class="${kind}" style="height:${amount?Math.max(1,amount/max*100):0}%"></i>`;
    return `<div class="finance-bars">${rows.map(r=>{
        const name=weekly?r.name:r.name+' '+r.year,tag=weekly?'div':'button';
        const caption=`${name} · Të hyra ${fiscalDisplay(r.revenues)} · Shpenzime ${fiscalDisplay(r.expenses)}`;
        return `<${tag} class="finance-bar" ${weekly?'role="img"':`type="button" aria-pressed="${r.offset===data.current.offset}" onclick="changeFinanceMonth(${r.offset})"`} title="${caption}" aria-label="${caption}">
            <span>${bar(r.revenues,'income')}${bar(r.expenses,'cost')}</span><small>${weekly?'Java '+r.name.slice(1):r.name.slice(0,3)+(r.weeks<4?'*':'')}</small></${tag}>`;
    }).join('')}</div>`;
}

function changeFinanceMonth(offset,weekly){
    const host=document.getElementById('monthlyFinance');
    if(!host||!agendaExecutive())return;
    const ui=monthViews.get(host);
    renderFinanceTimeline(offset,weekly??ui?.weekly);
}

function renderFinanceTimeline(offset,weekly){
    const host=document.getElementById('monthlyFinance');
    if(!host||!state?.publicFinance)return;
    const old=monthViews.get(host);
    const same=old?.state===state&&old?.turn===state.turnCount;
    const data=financeTimeline(state,offset??(same?old.offset:0)),{current:m,previous,investment:flow}=data;
    weekly=weekly??(same?old.weekly:data.months.length===1);
    monthViews.set(host,{state,turn:state.turnCount,offset:m.offset,weekly});
    const fmt=fiscalDisplay;
    const delta=k=>{
        if(!previous)return '';
        const n=fiscalRound(m[k]-previous[k]);
        const comparison=k==='balance'?(n>0?'Përmirësim me ':n<0?'Përkeqësim me ':''):'';
        if(!n)return '<small>Pa ndryshim nga muaji paraprak</small>';
        return `<small class="${n===0?'':(k==='expenses'?n<0:n>0)?'fin-good':'fin-low'}">${comparison?comparison+fmt(Math.abs(n)):(n>0?'+':'')+fmt(n)+' ndaj muajit paraprak'}</small>`;
    };
    const line=(label,n)=>`<div class="fin-line"><span>${label}</span><strong>${n?fdiExactMoney(n):'€0'}</strong></div>`;
    const recovery=flow.totalCost>0?Math.min(100,Math.max(0,100*(flow.cumulative+flow.totalCost)/flow.totalCost)):null;
    const cashWeek=cashReportWeeks(state).find(w=>w.turn>=m.first&&w.turn<=m.last&&w.year===m.year);
    const focused=host.contains?.(document.activeElement)?document.activeElement?.dataset?.focus:null;
    host.innerHTML=`<div class="finance-title"><h2>Financat e shtetit</h2>
        <div class="fin-picker"><button data-focus="prev" aria-label="Muaji paraprak" ${m.offset>=data.oldest?'disabled':''} onclick="changeFinanceMonth(${m.offset+1})">‹</button>
        <strong aria-live="polite">${m.name} ${m.year}</strong>
        <button data-focus="next" aria-label="Muaji pasues" ${!m.offset?'disabled':''} onclick="changeFinanceMonth(${m.offset-1})">›</button></div></div>
        <div class="finance-totals">${[['revenues','Të hyrat'],['expenses','Shpenzimet'],['balance',m.balance<0?'Deficiti':m.balance>0?'Suficiti':'Bilanci']].map(([key,label])=>`<div><span>${label}</span><strong class="${key==='balance'?(m.balance<0?'fin-low':'fin-good'):''}">${fmt(m[key])}</strong>${delta(key)}</div>`).join('')}</div>
        <p class="finance-caption">${m.weeks===4?'Muaji i plotë':'Deri në javën '+m.weeks+' nga 4'}. ${previous?'Krahasimi përfshin të njëjtat javë të muajit paraprak.':'Nuk ka të dhëna të mjaftueshme për krahasim.'}</p>
        <div class="finance-main"><section class="finance-chart">
            <div class="finance-title"><h3>${weekly?'Javët e muajit':'Ecuria mujore'}</h3><div class="fin-picker">${['Muaj','Javë'].map((v,i)=>`<button data-focus="view${i}" aria-pressed="${weekly===!!i}" onclick="changeFinanceMonth(${m.offset},${!!i})">${v}</button>`).join('')}</div></div>
            <div class="fin-legend"><span>Të hyrat</span><span>Shpenzimet</span></div>
             ${(weekly?data.weeks:data.months).some(r=>r.revenues||r.expenses)?financeChart(data,weekly):'<p class="finance-caption">Ende pa të hyra ose shpenzime të regjistruara. Grafiku plotësohet pas pagesës së parë.</p>'}
            <p class="finance-caption">${weekly?'Shumat sipas javëve të regjistruara.':'Zgjidh një muaj në grafik.'+(data.months.some(r=>r.weeks<4)?' * Muaj në vijim.':'')}</p>
            <details><summary>Shifrat e sakta në euro</summary>${(weekly?data.weeks:data.months).map(r=>`<p><b>${weekly?r.name:r.name+' '+r.year}</b> · Të hyra ${fdiExactMoney(r.revenues)} · Shpenzime ${fdiExactMoney(r.expenses)}</p>`).join('')}</details>
        </section><section class="finance-return"><h3>Investimet e huaja · ${m.name}</h3>
            ${line('Tatime të arkëtuara',flow.tax)}${line('Tarifa dhe licenca',flow.fees)}${line('Kosto publike',flow.cost)}
            ${line('Rezultati i muajit',flow.net)}${line('Bilanci deri në këtë muaj',flow.cumulative)}
            ${recovery===null?'':`<div class="finance-recovery"><label>Kosto e mbuluar · ${flow.cumulative>=0?'100':Math.min(99.9,recovery).toFixed(1)}%<progress max="100" value="${recovery}"></progress></label></div>`}
            ${!m.offset&&state.foreignInvestments?.pendingTaxB?`<p class="finance-caption">${fdiExactMoney(state.foreignInvestments.pendingTaxB)} presin arkëtimin në javën e katërt.</p>`:''}
            <details><summary>Si llogaritet bilanci?</summary><p>Nga tatimet, tarifat dhe licencat e arkëtuara zbriten pagesat e regjistruara për fushatat, infrastrukturën dhe zgjedhjen e komunës. Bilanci i përgjithshëm përfshin të gjithë regjistrin deri në fund të periudhës së zgjedhur. Kapitali privat dhe tatimet në pritje përjashtohen.</p></details>
            <button class="fin-action" onclick="openEconomyInvestments()">Hap investimet ›</button>
        </section></div>
        <div class="finance-links"><button ${cashWeek?'':'disabled'} onclick="openCashReport(${cashWeek?.turn??m.last},${m.year})">Regjistri javor</button><button onclick="revealWorkspaceTarget(document.getElementById('fiscalPanelContainer'))">Buxheti vjetor</button><button onclick="switchSubTab('gov','macro',document.querySelector('[data-gov-section=macro]'))">Makroekonomia</button></div>`;
    if(focused)host.querySelector('[data-focus="'+focused+'"]:not(:disabled)')?.focus({preventScroll:true});
}
