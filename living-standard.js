// Use the existing production payroll and the same five household budgets shown in Political Life.
function livingPay(st){
    const record=st.productionResources?.history?.at(-1);
    let paid=0,workers=0;
    for(const row of Object.values(record?.sectors||{})){
        if(row.privateOperation||!(row.wageB>0&&row.wage>0)||!Number.isFinite(row.wagePaidB))continue;
        workers+=row.wageB/row.wage;
        paid+=row.wagePaidB+(row.subsidyPaidB||0);
    }
    // wageB represents one quarter of a monthly wage. The same factor cancels in the ratio.
    const wage=workers?Math.round(paid/workers):null;
    const base=lifeDB(st)?.baseline?.employment;
    const employment=Number.isFinite(base)&&base>0?(100-st.unemployment)/base:1;
    const wageFactor=wage===null?(st.economicPilot?.wageIndex??100)/100:wage/1000;
    return {wage,employment,factor:wageFactor*employment};
}
function livingPressure(st,end=st.turnCount){
    const history=lifeDB(st)?.householdHistory||[];
    const samples=history.slice(-5).filter(h=>h.turn<=end).slice(-4);
    const complete=samples.length===4&&samples.every((h,j)=>h.turn===end-3+j);
    const affected=complete?LIFE_FAMILIES.filter(f=>samples.every(h=>{
        const row=h.rows.find(r=>r.id===f.id);
        return row&&row.balance<0&&-row.balance>=row.spending*.05;
    })):[];
    return {affected,complete,protest:affected.length>=3,young:affected.some(f=>f.id==='young')};
}
function recordLivingWeek(st,d,turn){
    if(d.householdHistory.at(-1)?.turn===turn)return;
    d.baseline.employment??=100-st.unemployment;
    const rows=lifeHouseholds(st),pay=livingPay(st);
    d.householdHistory.push({turn,rows,wage:pay.wage,unemployment:st.unemployment});
    if(st.week!==4||!st.governmentFormed)return;
    const {affected,protest}=livingPressure(st,turn);
    if(protest)d.householdHistory.at(-1).deficitParty=electoralGovernor(st);
    if(!affected.length)return;
    const deltas={};
    // Agriculture and small business share a constituency. Count that constituency only once.
    for(const f of affected)deltas[f.group]=-1;
    applyInterestDecision('household-balance:'+st.year+':'+st.monthIndex,deltas,st);
}
function livingStandardMarkup(st,rows){
    const history=lifeDB(st).householdHistory,prev=history.findLast(r=>r.turn===st.turnCount-4);
    const pay=livingPay(st),pressure=livingPressure(st),e=lifeUIEscape;
    const cash=n=>n==null?'—':'€'+n.toLocaleString('sq-AL',{maximumFractionDigits:1});
    const basket=data=>data.reduce((n,r)=>n+r.spending,0);
    const signed=n=>(n>0?'+':'')+n.toFixed(1);
    const wageChange=prev?.wage>0&&pay.wage!==null?signed((pay.wage/prev.wage-1)*100)+'% n\u00eb 4 jav\u00eb':'Mesatare nga pagesat e fundit';
    const jobChange=Number.isFinite(prev?.unemployment)?signed(st.unemployment-prev.unemployment)+' pik\u00eb p\u00ebrqindjeje n\u00eb 4 jav\u00eb':'Ndikon te t\u00eb ardhurat e \u00e7iftit t\u00eb ri';
    const count=rows.filter(r=>r.balance<0).length;
    const change=prev&&basket(prev.rows)>0?(basket(rows)/basket(prev.rows)-1)*100:null;
    const sample=history.slice(-12);
    const blocks=sample.map(h=>{
        const deficit=h.rows.filter(r=>r.balance<0).length;
        return `<span title="Java ${h.turn} · ${deficit} nga 5 në deficit"><strong>${deficit}</strong><i style="height:${4+deficit*8}px"></i></span>`;
    }).join('');
    return `<section class="living-standard">
       <h3>Standardi i jetesës</h3>
       <div class="living-metrics">
        <div>Paga mujore në prodhim<b>${cash(pay.wage)}</b><small>${wageChange}</small></div>
        <div>Papunësia<b>${st.unemployment.toFixed(1)}%</b><small>${jobChange}</small></div>
        <div>Inflacioni vjetor<b>${Number(st.inflation||0).toFixed(1)}%</b><small>Ndikon te kostoja e jetesës</small></div>
        <div>Shporta e familjeve<b>${change===null?'—':(change>0?'+':'')+change.toFixed(1)+'%'}</b><small>Ndryshimi në 4 javë</small></div>
       </div>
       <h4>${count} nga 5 familjet e simuluara shpenzojnë më shumë se fitojnë</h4>
       ${blocks?`<div class="living-trend" role="img" aria-label="Familje në deficit sipas javës, nga më e hershmja te e fundit. ${sample.map(h=>h.rows.filter(r=>r.balance<0).length).join(', ')}">${blocks}</div><small>Familje në deficit · javët ${sample[0].turn}–${sample.at(-1).turn}</small>`:'<small>Historiku fillon pas javës së parë.</small>'}
       <p>${!pressure.complete?'Duhen katër javë të regjistruara për të vlerësuar pasojat.':pressure.affected.length?'Deficit i vazhdueshëm · '+pressure.affected.map(f=>e(f.name)).join(', ')+'.':'Asnjë familje nuk ka pasur deficit prej së paku 5% të shportës për katër javë rresht.'}</p>
       ${pressure.protest?`<p class="life-negative">${!st.streetProtests?'Protestat janë të çaktivizuara.':activeStreetProtest(st)?'Ka një protestë aktive.':'Ka rrezik proteste ekonomike. Vlejnë afatet e protestave ekzistuese.'}</p>${lifeUIButton('openStreetProtests()','Reagimi i qytetarëve')}`:''}
       ${pressure.young?'<p class="life-negative">Deficiti i çiftit të ri rrit presionin për emigrim.</p>':''}
       <details><summary>Si ndikojnë pagat dhe shpenzimet?</summary>
       <p>Kur së paku tri familje mbyllin muajin me deficit të vazhdueshëm, kujtesa elektorale e regjistron një herë për atë periudhë krize. Ndikimi në mbështetjen e partisë qeverisëse zbehet me kohën.</p>
       <p>Çifti i ri ndikohet nga paga e paguar në prodhim kundrejt €1 000 në fillim të simulimit dhe nga ndryshimi i punësimit. Pa të dhëna pagash përdoret indeksi ekonomik kur është aktiv. Pagat publike, ndihmat dhe tatimet llogariten në buxhetin e familjes përkatëse.</p>
       <p>Pas katër javësh me mungesë prej së paku 5% të shportës, grupi i prekur humb një pikë kënaqësie në fund të muajit. Kjo ndikon në përkrahjen e qeverisë. Tri familje në këtë gjendje mund të nxisin protestë. Për emigrimin përdoret presioni më i madh mes deficitit të çiftit dhe faktorëve ekzistues.</p></details>
    </section>`;
}
