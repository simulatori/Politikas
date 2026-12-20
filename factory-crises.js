// Temporary operating effects never rewrite a company's original contract or paid receipts.
function factoryLoad(b){
    const weeks=b.factoryCrisis?.weeks||0;
    return b.factoryCrisis?.moved?0:weeks>=4 ? .5 : weeks>=2 ? .75 : 1;
}
function factoryJobs(b){
    const jobs=fdiBidderTerms(b).jobs;
    return b.factoryCrisis?.moved?0:jobs-(b.factoryCrisis?.weeks>=4?Math.floor(jobs/4):0);
}
function factoryDeadline(c){return c?.talkTurn!=null?11:8;}
function factoryPressure(st,b){
    const reasons=[],grid=resourceEnergy(st);
    if(grid.parkOutages?.has(b.id))reasons.push('Vendi në park nuk furnizohet me energji.');
    else if(grid.capacity<grid.demand*.9)reasons.push('Rrjeti mbulon më pak se 90% të kërkesës.');
    if(st.taxPolicy.corporateTax>=20)reasons.push('Tatimi në fitim ka arritur '+st.taxPolicy.corporateTax+'%.');
    if(!fdiPoliticallyStable(st))reasons.push('Stabiliteti qeveritar është cenuar.');
    return reasons;
}
function factoryTalkKey(b){return 'factory-talk:'+b.id;}
function negotiateFactoryStay(id,start){
    const b=state.foreignInvestments?.bidders?.find(r=>r.id===id),c=b?.factoryCrisis;
    if(!c||c.start!==start||c.talkTurn!=null||socioAnchorClosed(state,id)||internationalIsolation(state)||socioCase('ANCHOR',id,state)?.status==='ACTIVE')return false;
    return lifeCommit(()=>{
        lifeTime(factoryTalkKey(b),1);
        c.talkTurn=state.turnCount;
        addMediaNews('Investimet',fdiBidderTerms(b).company+' · Afat shtesë','NEUTRAL','Kompania pranoi të shtyjë shqyrtimin e largimit për tri javë. Shkaqet e krizës mbeten për t’u zgjidhur.');
    });
}
function processFactoryWeek(b,turn){
    if(b.status!=='COMPLETED'||b.completedTurn>=turn||socioAnchorClosed(state,b.id)||internationalIsolation(state))return;
    const anchor=socioCase('ANCHOR',b.id,state);
    if(anchor?.status==='ACTIVE'&&anchor.choice==='EXIT')return;
    const pressure=factoryPressure(state,b),before=factoryJobs(b),i=fdiBidderTerms(b);
    if(!pressure.length&&!b.factoryCrisis)return;
    const c=b.factoryCrisis??={start:turn,weeks:0,clear:0,talkTurn:null,moved:null};
    const report=(message,tone='CRITICAL')=>addMediaNews('Investimet',i.company+' · Veprimtaria',tone,message);
    if(pressure.length){
        c.clear=0;c.weeks++;
        if(c.weeks===1)report(pressure.join(' ')+' Pas dy javësh me probleme, prodhimi bie në 75%.');
        if(c.weeks===2)report('Prodhimi ra në 75%. Zgjidh problemet për të shmangur shkurtimin e vendeve të punës.');
        if(c.weeks===4)report('Prodhimi ra në 50%. U shkurtuan '+(before-factoryJobs(b))+' vende pune.');
        if(c.weeks>=factoryDeadline(c)&&anchor?.status!=='ACTIVE'){
            const offer=regionalOffer(state,b,'OPERATING');
            if(!offer.win){
                c.moved={turn,market:offer.best.name,local:offer.score,rival:offer.best.score};
                if(anchor?.status==='OPEN')Object.assign(anchor,{status:'DONE',completedTurn:turn});
                report('Kompania u zhvendos në '+offer.best.name+'. U humbën edhe '+before+' vende pune. Tatimet e arkëtuara ruhen.');
            }
        }
    }else{
        if(++c.clear<2)return;
        if(c.weeks>=4&&populationWorkerReason(i.jobs-before,state)){c.clear=2;return;}
        delete b.factoryCrisis;
        report('U rikthye prodhimi i plotë.'+(before<i.jobs?' U rikthyen '+(i.jobs-before)+' vende pune.':''),'POSITIVE');
    }
    const lost=before-factoryJobs(b);
    if(lost)state.unemployment=fiscalRound(clamp(state.unemployment+lost/Math.max(1,populationWorkforce(state))*100,0,100));
}
function validateFactoryCrisis(st,b){
    const c=b.factoryCrisis;
    if(c===undefined)return;
    const fail=()=>{throw Error('Historia e krizës së kompanisë nuk përputhet me kontratën.');};
    if(!c||b.status!=='COMPLETED'||!Number.isInteger(c.start)||c.start<=b.completedTurn||c.clear===2&&c.weeks<4||
        !Number.isInteger(c.weeks)||c.weeks<1||![0,1,2].includes(c.clear)||c.start+c.weeks+c.clear>st.turnCount+1)fail();
    if(c.talkTurn!==null&&(!Number.isInteger(c.talkTurn)||c.talkTurn<c.start||c.talkTurn>st.turnCount||
        !lifeDB(st)?.actions.some(a=>a.key===factoryTalkKey(b)&&a.turn===c.talkTurn&&a.time===1)))fail();
    const m=c.moved;
    if(m!==null&&(!m||c.clear||c.weeks<factoryDeadline(c)||!Number.isInteger(m.turn)||m.turn<c.start+c.weeks-1||
        m.turn>st.turnCount||m.turn<=c.talkTurn||!['Tregu A','Tregu B'].includes(m.market)||
        !Number.isInteger(m.local)||!Number.isInteger(m.rival)||m.local<0||m.rival>100||m.local>=m.rival))fail();
}
function factoryNotice(b){
    const c=b.factoryCrisis;
    if(!c)return '';
    if(c.moved)return 'U zhvendos · '+c.moved.market;
    return `Krizë · prodhimi ${factoryLoad(b)*100}% · ${factoryJobs(b).toLocaleString('sq-AL')} vende pune`;
}
function factoryMarkup(st,b){
    const c=b.factoryCrisis;
    if(!c)return '';
    if(c.moved)return `<p class="fdi-warning">Zhvendosje më ${diplomaticDate(c.moved.turn)} · ${c.moved.market} ${c.moved.rival} pikë, Kosova ${c.moved.local}. Kontrata mbetet në histori.</p>`;
    if(socioAnchorClosed(st,b.id))return '';
    const issues=factoryPressure(st,b),remaining=Math.max(0,factoryDeadline(c)-c.weeks);
    const offer=regionalOffer(st,b,'OPERATING'),anchor=socioCase('ANCHOR',b.id,st);
    const pending=anchor?.status==='ACTIVE',grid=resourceEnergy(st);
    return `<section class="factory-warning"><b>${factoryNotice(b)}</b>
        <p>${internationalIsolation(st)?'Shqyrtimi është pezulluar gjatë izolimit.':issues.length?catalogEscape(issues.join(' ')):c.clear===2?'Pritet fuqi punëtore për rikthim.':'Rikuperimi kërkon dy javë pa probleme · '+c.clear+'/2.'}</p>
        <p>${c.weeks} javë me probleme · Pas 2 javësh prodhimi bie në 75%. Pas 4 javësh përgjysmohet dhe shkurtohen 25% e vendeve të punës. Tatimet e ardhshme bien në përpjesëtim me prodhimin.</p>
        <p>${pending?'Në zbatim është vendimi për punëdhënësin dominues.':`Shqyrtimi i largimit pas ${remaining} javësh të tjera me probleme. Kosova ${offer.score} pikë · ${offer.best.name} ${offer.best.score}. Kompania largohet vetëm nëse rivali prin.`}</p>
        ${c.talkTurn!==null?'<small>Afati u zgjat me 3 javë.</small>':internationalIsolation(st)||pending?'':`<button class="btn-top" onclick="negotiateFactoryStay('${b.id}',${c.start})">Negocio 3 javë shtesë</button>`}
        ${st.taxPolicy.corporateTax>=20?'<button class="btn-top" onclick="openTaxPolicyModal()">Shqyrto tatimet</button>':''}
        ${grid.parkOutages?.has(b.id)||grid.capacity<grid.demand*.9?'<button class="btn-top" onclick="openProductionResources();focusProductionResource(\'energy\')">Menaxho energjinë</button>':''}
    </section>`;
}
