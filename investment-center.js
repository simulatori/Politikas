// Project the existing contracts without persisting map filters or duplicating payments.
function investmentConstructionHold(st,b,terms){
    if(b.status!=='SIGNED')return '';
    const breach=fdiBreachReason(b,st);
    if(breach)return breach;
    return parkOutage(st,b)||securityFDIBlocked(st)||courtInvestmentFrozen(b.taxLawId,st)||!fdiBidderSectorReady(terms,fdiDevelopment(st))?'Punime të pezulluara.':'';
}
function investmentPortfolio(st){
    const db=st.foreignInvestments,paid=new Map(),isolated=internationalIsolation(st);
    for(const row of st.publicFinance.ledger){
        if(row.source!=='IHD: tatimet mujore')continue;
        for(const part of row.companyTaxes||[])if(part.id)paid.set(part.id,(paid.get(part.id)||0)+part.euros);
    }
    const rows=[];
    for(const b of db.bidders||[]){
        if(!['SIGNED','COMPLETED'].includes(b.status)||!b.revealed)continue;
        const closed=socioAnchorClosed(st,b.id),running=b.status==='COMPLETED'&&!closed;
        const i=fdiBidderTerms(b),x=b.expansion,signed=b.status==='SIGNED',building=running&&x?.status==='BUILDING';
        const anchor=socioCase('ANCHOR',b.id,st);
        const exposure=running&&anchor?.status==='OPEN';
        const notice=[];
        if(running&&b.factoryCrisis)notice.push(factoryNotice(b));
        if(exposure)notice.push('Punëdhënës dominues · vendim i hapur për qëndrimin e kompanisë.');
        if(running&&anchor?.choice==='EXIT'&&anchor.status==='ACTIVE')notice.push('Largimi është pranuar. Vendet e punës llogariten deri në mbyllje.');
        if(signed){
            const hold=investmentConstructionHold(st,b,i);
            if(hold)notice.push(hold);
            if(b.executionDeadlineTurn-st.turnCount<=i.executionWeeks-b.executionElapsed)notice.push('Afati i ndërtimit nuk ka javë rezervë.');
        }
        if(running&&isolated)notice.push('Aktivitet i pezulluar nga izolimi.');
        if(building){
            const reason=expansionBlock(b,st);
            if(reason&&!isolated)notice.push(reason);
        }
        if(running&&x?.status==='OFFER')notice.push('Vetëm zgjerimi rrezikohet. Afati për nënshkrim · '+diplomaticDate(x.counter+3));
        rows.push({id:b.id,city:socioSite(b.id,st)||b.municipalityId,name:i.company,project:i.project,
            jobs:running&&!isolated?factoryJobs(b):0,paid:paid.get(b.id)||0,account:b.status==='COMPLETED',
            running:running&&!isolated,closed,notice,exposure,
            status:b.factoryCrisis?.moved?factoryNotice(b):closed?'Mbyllur':signed?'Në ndërtim':building?'Zgjerim në ndërtim':isolated?'Pezulluar':'Në punë',
            work:signed?[b.executionElapsed,i.executionWeeks,i.jobs]:building?[x.elapsed,expansionTerms(b).weeks,expansionTerms(b).jobs]:null});
    }
    for(const o of db.offers||[]){
        if(!['ACTIVE','COMPLETED'].includes(o.status))continue;
        const i=FDI_TYPES[o.type],done=o.status==='COMPLETED';
        rows.push({city:o.municipalityId,name:i.title,project:'Kontratë e mëparshme',paid:null,
            jobs:done&&!isolated?i.jobs||0:0,running:done&&!isolated,notice:[],
            status:done?(isolated?'Pezulluar':'Në punë'):'Në ndërtim',work:done?null:[o.elapsed,i.weeks,i.jobs||0]});
    }
    return rows;
}
function investmentAccount(button){
    const card=Array.from(document.querySelectorAll('#companyCashReport [data-account]')).find(el=>el.dataset.account===button.dataset.firm);
    if(card){card.open=true;revealWorkspaceTarget(card);}
}
function investmentCenterMarkup(){
    return `<details class="investment-center" ontoggle="if(this.open)renderInvestmentCenter(this)">
      <summary>Qendra e investimeve <small>Harta · Punësimi · Arkëtimet · Rreziqet</small></summary>
      <div class="portfolio-body"></div></details>`;
}
function renderInvestmentCenter(panel){
    if(!panel.open||!panel.isConnected)return;
    const view=atlasCamera('portfolio'),body=panel.querySelector('.portfolio-body'),e=catalogEscape;
    const all=investmentPortfolio(state),cities=new Map(state.municipalities.map(m=>[m.id,m]));
    const filters={all:['Të gjitha',()=>true],active:['Në punë',r=>r.running],build:['Në ndërtim',r=>!!r.work],risk:['Për vëmendje',r=>r.notice.length>0]};
    const mode=view.mode||'all',group=all.filter(filters[mode][1]),selected=view.city||'';
    const parks=industrialParkMarkup(state,selected);
    const signature=JSON.stringify([all,mode,selected,parks]);
    if(body.portfolioSignature===signature)return;
    const site=r=>cities.has(r.city)?r.city:'none';
    const list=group.filter(r=>!selected||site(r)===selected).sort((a,b)=>b.notice.length-a.notice.length||b.jobs-a.jobs);
    const paths=[],marks=[],number=n=>n.toLocaleString('sq-AL'),cash=n=>fdiExactMoney(n/1e9);
    const sum=(rows,k)=>rows.reduce((n,r)=>n+(r[k]||0),0);
    for(const m of cities.values()){
        const s=MUNICIPALITY_SHAPES[m.id],rows=group.filter(r=>r.city===m.id),n=rows.length;
        const color=!n?'#243954':rows.some(r=>r.notice.length)?'#bf5059':rows.some(r=>r.work)?'#ba712a':rows.some(r=>r.running)?'#157d72':'#526177';
        const industrial=parkReady(state,m.id);
        const path=atlasArea(m,color,m.id===selected,`${m.name} · ${n} investime · ${number(sum(rows,'jobs'))} vende pune${industrial?' · Park industrial':''}`);
        if(m.id===selected)paths.push(path);else paths.unshift(path);
        if(n||industrial)marks.push(`<g transform="translate(${s.x} ${s.y})">${industrial?'<rect x="-14" y="-14" width="28" height="28" rx="5" fill="#78dfff"/>':''}<circle r="11" fill="#101e34"/><text y="5">${n||'P'}</text></g>`);
    }
    const focus=document.activeElement?.dataset?.area;
    body.innerHTML=`<div class="portfolio-tabs">${Object.entries(filters).map(([id,[label,test]])=>`<button class="btn-top" data-mode="${id}" aria-pressed="${mode===id}">${label} · ${all.filter(test).length}</button>`).join('')}</div>
      <div class="portfolio-grid"><div class="atlas-canvas">
      ${atlasCanvas('portfolio','Investimet sipas komunës',paths,marks)}
      <div class="portfolio-key"><span>● Në punë</span><span>● Punime</span><span>● Për vëmendje</span><span>● Joaktive</span><span style="color:#78dfff">■ Park industrial</span></div>
      ${ATLAS_SOURCE}</div><div>
      <select aria-label="Filtro investimet sipas komunës"><option value="">Gjithë Kosova</option>${[...cities.values()].sort((a,b)=>a.name.localeCompare(b.name,'sq')).map(m=>`<option value="${m.id}">${e(m.name)}</option>`).join('')}<option value="none">Pa komunë · ${group.filter(r=>site(r)==='none').length}</option></select>
      <div class="portfolio-totals"><span>Vende pune<b>${number(sum(list,'jobs'))}</b></span><span>Tatime të arkëtuara<b>${cash(sum(list,'paid'))}</b></span></div>
      <small>Vetëm tatimet e lidhura me kompani. Shumat pa ndarje nuk përfshihen.</small>
      <section class="park-planner">${parks}</section>
      <div class="portfolio-list">${list.map(r=>`<article>
        <small>${e(cities.get(r.city)?.name||'Pa komunë')} · ${r.status}</small>
        <b>${e(r.name)}</b><small>${e(r.project)}</small>
        <div>${number(r.jobs)} vende pune · ${r.paid===null?'Pa ndarje tatimore':cash(r.paid)}</div>
        ${r.work?`<progress aria-label="Punimet" max="${r.work[1]}" value="${r.work[0]}"></progress><small>${r.work[0]} / ${r.work[1]} javë · ${number(r.work[2])} vende të planifikuara</small>`:''}
        ${r.notice.map(t=>`<p class="fdi-warning">${e(t)}</p>`).join('')}
        ${r.exposure?'<button class="btn-top" onclick="openSocietalDynamics();setSocietalGroup(\'Ekonomia\')">Shqyrto rastin</button>':''}
        ${r.account?`<button class="btn-top" data-firm="${e(r.id)}" onclick="investmentAccount(this)">Hap raportin ↗</button>`:''}
      </article>`).join('')||'<p>Nuk ka investime për këtë përzgjedhje.</p>'}</div></div></div>`;
    function select(city){view.city=city;renderInvestmentCenter(panel);}
    for(const button of body.querySelectorAll('[data-park]'))button.onclick=()=>select(button.dataset.park);
    const dropdown=body.querySelector('select');
    dropdown.value=selected;
    dropdown.onchange=()=>{select(dropdown.value);body.querySelector('select').focus({preventScroll:true});};
    for(const btn of body.querySelectorAll('[data-mode]'))btn.onclick=()=>{
        view.mode=btn.dataset.mode;select('');
        body.querySelector(`[data-mode="${view.mode}"]`).focus({preventScroll:true});
    };
    atlasBind(body,selected,select);
    body.portfolioSignature=signature;
    if(focus&&focus===selected)body.querySelector(`[data-area="${focus}"]`)?.focus({preventScroll:true});
}
