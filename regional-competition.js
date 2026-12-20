// Dimensionless game scores. Rival profiles are fictional and repeatable across reloads.
const REGIONAL_WEIGHTS={
    MANUFACTURING:[15,30,25,20,10],TECH:[20,25,10,30,15],ENERGY:[15,20,25,10,30],
    LOGISTICS:[20,10,35,15,20],AGRIFOOD:[15,20,25,25,15],SERVICES:[25,10,10,35,20]
};
function regionalOffer(st,b,kind='FULL',night=null){
    const i=kind==='OPERATING'?fdiBidderTerms(b):fdiBaseTerms(b),weights=REGIONAL_WEIGHTS[i.family];
    const expansion=kind==='EXPAND',small=kind==='SMALL';
    const jobs=expansion?expansionTerms(b).jobs:Math.floor(i.jobs*(small ? .65 : 1));
    const grid=resourceEnergy(st),spare=grid.capacity-grid.demand;
    const workers=populationAvailableWorkers(st),sectors=fdiDevelopment(st);
    const stable=fdiStableWeeks(st),rate=st.taxPolicy.corporateTax;
    const roads=sectors.sec_roads,education=sectors.sec_edu;
    const points=v=>Math.round(Math.max(0,Math.min(100,v)));
    const expectedMW=assetMW({sector:i.family==='MANUFACTURING'?'heavy':'light',level:1})*(expansion ? .5 : small ? .65 : 1);
    const scores=[
        points(100-2.5*rate),
        points(50+40*spare/expectedMW),
        points(10*roads),
        points(50*Math.min(1,workers/Math.max(1,jobs))+5*education),
        fdiPoliticallyStable(st)?points(55+5*stable):0
    ];
    const labels=['Tatimi në fitim','Energjia','Rrugët','Fuqia punëtore','Stabiliteti'];
    const values=[rate+'%',(spare>0?'+':'')+(+spare.toFixed(1))+' MW',(+roads.toFixed(1))+' ★',
        workers.toLocaleString('sq-AL')+' të lirë · arsim '+(+education.toFixed(1))+' ★',stable+' javë'];
    const rival=(name,profile)=>({name,scores:profile.map((v,j)=>v+electionSeed([b.id,b.createdTurn,i.family,expansion,name,j].join('|'))%9-4)});
    const rivals=[rival('Tregu A',[72,48,56,55,53]),rival('Tregu B',[45,67,62,49,61])];
    const total=row=>row.reduce((sum,v,j)=>sum+v*weights[j],0)/100;
    for(const r of rivals)r.score=Math.round(total(r.scores));
    const best=rivals[0].score>=rivals[1].score?rivals[0]:rivals[1];
    const adjustments=[];
    if(small)adjustments.push(['Zbatim në shkallë më të vogël',5]);
    if(night){
        if(night.choices[0]?.code==='VERIFY')adjustments.push(['Verifikimi i ofertës',3]);
        if(night.siteMode==='RISK')adjustments.push(['Pronë e paverifikuar',-4]);
        if(night.press==='OPEN')adjustments.push(['Transparenca',2]);
        if(night.press==='ATTACK')adjustments.push(['Përplasja publike',-3]);
    }
    const city=night?.siteCity||(expansion||kind==='OPERATING'?socioSite(b.id,st):null);
    if(city&&parkReady(st,city))adjustments.push(['Park industrial',4]);
    const score=points(total(scores)+adjustments.reduce((n,a)=>n+a[1],0));
    const criteria=labels.map((label,j)=>({label,value:values[j],weight:weights[j],local:scores[j],a:rivals[0].scores[j],b:rivals[1].scores[j]}));
    return {score,best,rivals,criteria,adjustments,win:score>=best.score};
}
function regionalReason(result){
    return result.win?'':`${result.best.name} prin me ${result.best.score} pikë kundrejt ${result.score} të Kosovës.`;
}
function regionalMarkup(b,kind='FULL',night=null){
    const r=regionalOffer(state,b,kind,night),e=catalogEscape;
    const gap=r.score-r.best.score;
    const text=gap>0?'Kosova prin me '+gap+' pikë':gap===0?'Barazim · përparësi ka Kosova':regionalReason(r);
    const rivalKey=r.best===r.rivals[0]?'a':'b';
    const loss=c=>(c[rivalKey]-c.local)*c.weight;
    const weakest=r.criteria.reduce((a,c)=>loss(a)>loss(c)?a:c);
    const alternative=night&&kind==='FULL'?regionalOffer(state,b,'SMALL',night):null;
    return `<details class="regional-offer" ${night&&night.phase===4?'open':''}>
        <summary>Gara rajonale · ${r.score}/100 <span class="${r.win?'regional-lead':'regional-gap'}">${text}</span></summary>
        <p>Dy tregje fqinje fiktive. Pikët nga 0 deri në 100 janë vlerësime të simulimit. Sa më lart, aq më mirë për investitorin.</p>
        <table><thead><tr><th>Kriteri · pesha</th><th>Kosova</th><th>Tregu A</th><th>Tregu B</th></tr></thead>
        <tbody>${r.criteria.map(c=>`<tr><th>${c.label} · ${c.weight}%<small>${e(c.value)}</small></th><td>${c.local}</td><td>${c.a}</td><td>${c.b}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th>Rezultati</th><td>${r.score}</td><td>${r.rivals[0].score}</td><td>${r.rivals[1].score}</td></tr></tfoot></table>
        ${loss(weakest)>0?`<p>Hendeku kryesor me ${r.best.name} ? ${weakest.label.toLowerCase()} (${weakest.local} kundrejt ${weakest[rivalKey]}).</p>`:''}
        ${r.adjustments.map(([label,n])=>`<small>${label} · ${n>0?'+':''}${n} pikë</small>`).join('')}
        ${night?.package==='PRIVATE'?'<p class="regional-gap">Kompania kërkon bashkëfinancim edhe kur Kosova prin në pikë.</p>':''}
        ${alternative?`<p>Paketa 65% · ${alternative.score} pikë. Ulen kapitali, bashkëfinancimi, punësimi dhe tatimet e pritshme.</p>`:''}
        <p>${kind==='EXPAND'?'Krahasimi përsëritet javën e përgjigjes për uljen e kërkuar. Oferta fillestare mbetet e vlefshme deri në afat.':night?'Dorëzimi i një pakete që mbetet prapa mbyll garën pa bashkëfinancim.':'Për të hapur negociatën, arri rezultatin e rivalit më të fortë. Përmirëso kushtet ose negocio te Nata e vendimit kur është e disponueshme.'} Kriteret e kontratës mbeten në fuqi.</p>
    </details>`;
}
