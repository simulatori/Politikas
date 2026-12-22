// Municipal projections for the development workspace. Selection is local to this view.
const ATLAS_LAYERS={development:'Zhvillimi',employment:'Punësimi',projects:'Punimet',investors:'Investitorët'};
const ATLAS_COLORS=['#253f60','#225f77','#19857e','#33ae87'];
const ATLAS_SOURCE=`<small class="atlas-source">Kufijtë e thjeshtuar, 2017 · <a href="https://www.geoboundaries.org/api/current/gbOpen/XKX/ADM2/" target="_blank" rel="noopener">geoBoundaries</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, Wambacher · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener">CC BY-SA 2.0</a></small>`;
let atlasSession=null;

// Camera and layer preferences live only for the current game, outside the save.
const atlasCameras=new WeakMap();
function atlasCamera(key){
    if(!atlasCameras.has(state))atlasCameras.set(state,{});
    const views=atlasCameras.get(state);
    return views[key]??={z:1,x:279.5,y:300,labels:true,works:true,investors:true,roads:true,rail:true};
}
function atlasBounds(c){
    const w=559/c.z,h=600/c.z;
    c.x=Math.max(w/2,Math.min(559-w/2,c.x));
    c.y=Math.max(h/2,Math.min(600-h/2,c.y));
    return [c.x-w/2,c.y-h/2,w,h].join(' ');
}
function atlasArea(m,fill,selected,text,extra=''){
    const e=catalogEscape;
    return `<path data-area="${m.id}" d="${MUNICIPALITY_SHAPES[m.id].path}" fill="${e(fill)}" class="${extra} ${selected?'chosen selected':''}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${e(text)}"><title>${e(text)}</title></path>`;
}
function atlasCanvas(key,caption,paths,marks,links=''){
    const c=atlasCamera(key);
    return `<div class="atlas-plot" data-map="${key}">
        <div class="atlas-controls">
            <button type="button" class="atlas-zoom" data-step="1" aria-label="Zmadho">+</button>
            <button type="button" class="atlas-zoom" data-step="-1" aria-label="Zvogëlo">−</button>
            <button type="button" class="atlas-zoom" data-step="0" aria-label="Shfaq gjithë Kosovën" title="Shfaq gjithë Kosovën">⌂</button>
        </div>
        <svg viewBox="${atlasBounds(c)}" role="group" aria-label="${catalogEscape(caption)}">
        <g fill-rule="evenodd">${paths.join('')}</g>${links}<g class="atlas-labels" aria-hidden="true">${marks.join('')}</g></svg>
        <output class="atlas-tip" hidden></output></div>`;
}
function atlasBind(host,selected,select){
    const plot=host.querySelector?.('.atlas-plot');
    if(!plot)return;
    const key=plot.dataset.map,c=atlasCamera(key),svg=plot.querySelector('svg'),tip=plot.querySelector('output');
    const maxZoom=key==="development"?64:6;
    const controls=plot.querySelectorAll('[data-step]');
    let drag=null,frame=0,skipClick=false;
    function paint(){
        frame=0;
        if(!svg.isConnected)return;
        svg.setAttribute('viewBox',atlasBounds(c));
        svg.style.touchAction=c.z>1?'none':'pan-y';
        svg.style.setProperty('--atlas-size',1/Math.sqrt(c.z));
        for(const b of controls)b.disabled=Number(b.dataset.step)>0?c.z>=maxZoom:c.z<=1;
        if(key==='development'){atlasView().zoom=c.z>1;paintAtlasSites(svg,c,host);}
    }
    function zoom(step,point){
        const old=c.z;
        c.z=step?Math.min(maxZoom,Math.max(1,c.z*(step>0?1.5:1/1.5))):1;
        const center=MUNICIPALITY_SHAPES[selected];
        if(!point&&old===1){c.x=center.x;c.y=center.y;}
        if(point){c.x+=(point.x-c.x)*(1-old/c.z);c.y+=(point.y-c.y)*(1-old/c.z);}
        paint();
    }
    for(const b of controls)b.onclick=()=>zoom(Number(b.dataset.step));
    function hint(event){
        const p=event.target.closest('[data-area],[data-road],[data-rail],[data-plan],[data-place],[data-way],[data-site]');
        tip.hidden=!p||!!drag;
        if(!tip.hidden)tip.textContent=p.getAttribute('aria-label');
    }
    svg.onpointerover=svg.onfocusin=hint;
    svg.onpointerleave=svg.onfocusout=()=>{tip.hidden=true;};
    svg.onwheel=event=>{
        if(!event.ctrlKey&&c.z===1)return;
        event.preventDefault();
        zoom(event.deltaY<0?1:-1,new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse()));
    };
    svg.onpointerdown=event=>{
        if(!event.isPrimary||event.button!==0)return;
        skipClick=false;
        if(c.z===1)return;
        drag={id:event.pointerId,x:event.clientX,y:event.clientY,cx:c.x,cy:c.y,scale:svg.getScreenCTM().a};
    };
    svg.onpointermove=event=>{
        if(!drag||event.pointerId!==drag.id)return;
        const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
        if(!skipClick&&Math.hypot(dx,dy)<5)return;
        if(!skipClick){
            svg.setPointerCapture(event.pointerId);
            svg.classList.add('atlas-moving');
        }
        skipClick=true;tip.hidden=true;
        c.x=drag.cx-dx/drag.scale;c.y=drag.cy-dy/drag.scale;
        // Only move the viewport. OSM paths and labels are settled on release.
        if(!frame)frame=requestAnimationFrame(()=>{
            frame=0;
            if(svg.isConnected)svg.setAttribute('viewBox',atlasBounds(c));
        });
    };
    svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=event=>{
        if(drag?.id!==event.pointerId)return;
        // Touch starts with implicit capture on a child path or label. Its
        // lostpointercapture bubbles when the parent SVG takes ownership.
        if(event.type==='lostpointercapture'&&event.target!==svg)return;
        drag=null;
        if(!skipClick)return;
        svg.classList.remove('atlas-moving');
        if(frame)cancelAnimationFrame(frame);
        paint();
    };
    svg.onkeydown=event=>{
        const p=event.target.closest('[data-area],[data-road],[data-rail],[data-plan],[data-place],[data-way],[data-site]');
        if(!p)return;
        if(['Enter',' '].includes(event.key)){
            event.preventDefault();
            if(p.dataset.place||p.dataset.way||p.dataset.site)return inspectAtlasSite(p,host,event);
            if(p.dataset.plan)return openMappedRoad(p.dataset.plan);
            if(p.dataset.rail)return openRailDossier(p.dataset.rail);
            if(p.dataset.road)return openRoadDossier(p.dataset.road);
            select(p.dataset.area);
            host.querySelector('[data-area="'+p.dataset.area+'"]')?.focus({preventScroll:true});
        }else if(['+','-','Home'].includes(event.key)){
            event.preventDefault();zoom(event.key==='Home'?0:event.key==='+'?1:-1);
        }
    };
    svg.onclick=event=>{
        const p=event.target.closest('[data-area],[data-road],[data-rail],[data-plan],[data-place],[data-way],[data-site]');
        if(p&&!skipClick){
            if(p.dataset.place||p.dataset.way||p.dataset.site)return inspectAtlasSite(p,host,event);
            if(p.dataset.plan)return openMappedRoad(p.dataset.plan);
            if(p.dataset.rail)openRailDossier(p.dataset.rail);
            else if(p.dataset.road)openRoadDossier(p.dataset.road);
            else select(p.dataset.area);
        }
        skipClick=false;
    };
    paint();
}

function municipalAtlasData(st){
    const rows=new Map(st.municipalities.map(m=>[m.id,{m,profile:st.municipalityProfiles?.[m.id],projects:[],investors:[],ideas:[],pending:[]}]));
    const unplaced={projects:[],investors:[]},roads=[],rail=[];
    for(const record of stateDevelopmentRecords(st)){
        const group=stateDevelopmentGroup(record.project);
        if(record.source==='highway'||record.source==='rail'){
            if(group==='CANCELLED')continue;
            const link={...record,group};
            (record.source==='rail'?rail:roads).push(link);
            for(const id of record.endpoints){
                const row=rows.get(id);
                if(!row)continue;
                if(group==='OTHER')(row.proposals??=[]).push(link);
                else row.projects.push(link);
            }
            continue;
        }
        if(group==='ACTIVE'||group==='COMPLETED'){
            for(const id of record.endpoints||[record.municipalityId])
                (rows.get(id)||unplaced).projects.push({...record,group});
        }
    }
    for(const p of municipal14Records(st)){
        const row=rows.get(p.municipalityId);
        if(!row)continue;
        if(p.status==='AVAILABLE')row.ideas.push(p);
        if(['PROPOSED','REVIEW','APPROVED','DEFERRED','FUNDED'].includes(p.status)||p.status==='DELAYED'&&stateDevelopmentGroup(p)!=='ACTIVE')row.pending.push(p);
    }
    for(const b of st.foreignInvestments?.bidders||[]){
        if(!['NEGOTIATING','SIGNED','COMPLETED'].includes(b.status)||socioAnchorClosed(st,b.id))continue;
        const id=socioSite(b.id,st)||b.municipalityId;
        (rows.get(id)||unplaced).investors.push(b);
    }
    for(const o of st.foreignInvestments?.offers||[]){
        if(['ACTIVE','COMPLETED'].includes(o.status))(rows.get(o.municipalityId)||unplaced).investors.push({...o,legacy:true});
    }
    for(const row of rows.values()){
        row.works=row.projects.filter(p=>p.group==='ACTIVE').length;
        row.jobs=row.investors.reduce((n,b)=>n+(b.status==='COMPLETED'?(b.legacy?FDI_TYPES[b.type]?.jobs||0:factoryJobs(b)):0),0);
    }
    return {rows,unplaced,roads,rail};
}

function atlasView(){
    if(atlasSession?.state!==state)atlasSession={state,selected:'m_prishtina',layer:'development',zoom:false};
    return atlasSession;
}

function atlasLayerValue(row,layer){
    if(layer==='projects')return row.works;
    if(layer==='investors')return row.investors.length;
    return municipalMetricValid(row.profile,layer)?row.profile[layer]:null;
}

function atlasSelect(id,layer,zoom){
    const view=atlasView();
    if(id&&state.municipalities.some(m=>m.id===id))view.selected=id;
    if(layer&&Object.hasOwn(ATLAS_LAYERS,layer))view.layer=layer;
    const c=atlasCamera('development');
    if(typeof zoom==='boolean'){view.zoom=zoom;c.z=zoom?3:1;}
    if(id||zoom){const center=MUNICIPALITY_SHAPES[view.selected];c.x=center.x;c.y=center.y;}
    renderMunicipalAtlas();
}

function atlasOpenProjects(id){
    if(!state.municipalities.some(m=>m.id===id))return;
    const city=document.getElementById('developmentCityFilter'),filter=document.getElementById('developmentStatusFilter');
    if(!city||!filter)return;
    city.value=id;filter.value='';stateDevelopmentProjectList();
    revealWorkspaceTarget(city.closest('.candidate-filters'));
}

function atlasInvestorMarkup(b){
    const terms=b.legacy?FDI_TYPES[b.type]:fdiBidderTerms(b);
    const signed=b.status==='SIGNED'||b.status==='ACTIVE';
    const title=b.legacy?terms.title:fdiBidderTitle(b);
    const status=signed?'Në ndërtim':b.status==='NEGOTIATING'?'Në negociata':'I realizuar';
    const elapsed=b.legacy?b.elapsed:b.executionElapsed,duration=b.legacy?terms.weeks:terms.executionWeeks;
    return `<div class="atlas-item"><b>${catalogEscape(title)}</b><small>${status}${signed?` · ${elapsed}/${duration} javë`:''}${b.status==='COMPLETED'&&terms.jobs?` · ${(b.legacy?terms.jobs:factoryJobs(b)).toLocaleString('sq-AL')} vende pune`:''}</small>${signed?`<progress aria-label="Ecuria e investimit" value="${elapsed}" max="${duration}"></progress>`:''}${b.status!=='NEGOTIATING'?works3DButton('invest:'+b.id):''}</div>`;
}

function municipalDossier(index){
    const id=state.municipalities[index].id,d=municipalProfileData(state,id),e=catalogEscape;
    const {m,profile:p}=d,row=municipalAtlasData(state).rows.get(id);
    const party=m.mayorIndependent?'I pavarur':state.parties[m.mayorParty]?.short||m.mayorParty;
    const number=n=>Number.isFinite(n)?n.toLocaleString('sq-AL',{maximumFractionDigits:2}):'—';
    const euros=n=>Number.isFinite(n)?'€'+number(Math.round(n*1e6)):'—';
    const cash=b=>euros(b*1000);
    const cell=(title,value)=>`<div><small>${title}</small><strong>${value}</strong></div>`;
    const line=(title,value)=>`<div class="mun-line"><span>${title}</span><b>${value}</b></div>`;
    const indicators={infrastructure:'Infrastrukturë',services:'Shërbime',employment:'Punësim',development:'Zhvillim',education:'Arsim',water:'Ujë',health:'Shëndetësi',connectivity:'Lidhshmëri'};
    const links=(url,title)=>`<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`;
    const grantNotice=d.pendingGrant?.fundingReason||(d.pendingGrant?.status==='REVIEW'?'Granti është në shqyrtim gjyqësor.':d.pendingGrant?'Granti i këtij viti ende nuk është paguar.':'');
    const spend=d.committedB>0?Math.min(100,d.spentB/d.committedB*100):0;
    const projects=d.projects.map(project=>`<button class="atlas-action" onclick="openMunicipalProject14('${e(project.id)}')">
        <span>${e(project.title)}<small>${e(MUNICIPAL_14_STATUS[project.status])}${project.fundingCommitted?' · '+number(project.progress)+'%':''}</small></span><b>${cash(project.costB)}</b></button>`).join('');
    const other=row.projects.filter(r=>!r.project.municipal14).map(r=>r.source==='rail'?railButton(r.view):r.source==='highway'?highwayListButton(r.view):
        line(e(r.project.title||r.project.name||'Projekt publik'),e(stateDevelopmentStatus(r.project)))).join('');
    const mayor=e(m.mayorName||'Pa të dhëna');
    const needs=(p.needs||[]).filter(v=>!String(m.issue||'').toLocaleLowerCase('sq').includes(String(v).toLocaleLowerCase('sq')));
    return `<section class="mun-dossier">
        <header><div><small>Komuna · ${e(m.region)} · ${state.year}</small><h2>${e(m.name)}</h2></div>
        <button class="btn-top" onclick="toggleModal('interactiveActionModal',false)">Mbyll ×</button></header>
        <div class="mun-mayor"><b>${mayor} · ${e(party||'—')}</b><span>Raporti me Qeverinë ${number(m.relationWithGov)}/100</span></div>
        <div class="mun-grid">
            ${cell('Banorë të modeluar',number(d.population))}${cell('Votues në skenar',number(m.voters))}
            ${cell('Buxheti komunal',euros(m.budgetM))}${cell('Përkrahja lokale',number(m.localSupportPlayer)+'%')}
        </div>
        <p class="mun-note">Popullsia dhe votuesit vijnë nga modele të ndryshme të lojës. Nuk përdoren për llogaritjen e pjesëmarrjes këtu.</p>
        <div class="mun-priority"><small>Prioriteti lokal</small><b>${e(m.issue||'—')}</b>
        ${needs.length?'<span>'+needs.map(v=>e(v)).join(' · ')+'</span>':''}</div>
        <details open><summary>Financat komunale · ${state.year}</summary>
            ${line('Buxheti bazë',euros(d.baseM))}${line('Grante kapitale të paguara',euros(d.grantM))}
            ${line('Financim nga marrëveshjet',euros(d.agreementsM))}${line('Buxheti gjithsej',euros(m.budgetM))}
            ${grantNotice?'<p class="mun-note">'+e(grantNotice)+'</p>':''}
            <p class="mun-note">Loja ende nuk regjistron veçmas të hyrat vetanake dhe shpenzimet e përgjithshme të kësaj komune.</p>
        </details>
        <details><summary>Financimi qeveritar · ${d.contracts.length} kontrata</summary>
            ${line('Zotuar',cash(d.committedB))}${line('Shpenzuar',cash(d.spentB))}${line('Mbeten të zotuara',cash(d.remainingB))}
            ${d.committedB>0?`<progress max="100" value="${spend}" aria-label="Shpenzimet e kontratave"></progress><small>${number(spend)}% e fondeve të zotuara janë shpenzuar.</small>`:''}
            <p class="mun-note">Përfshin të gjitha vitet e katalogut komunal. Qeveria i financon këto kontrata veçmas nga buxheti komunal.</p>
        </details>
        <details><summary>Kuvendi komunal · ${d.seats??'—'} ulëse në 2025</summary>
            <p>Kryetari propozon dhe zbaton buxhetin. Kuvendi komunal e miraton. Përbërja partiake nuk është regjistruar në këtë lojë.</p>
            <p class="mun-note">Numri i ulëseve është referencë historike për zgjedhjet lokale të vitit 2025. ${links('https://mamushe.rks-gov.net/wp-content/uploads/2025/09/DERGI-SAYI-17-finish.pdf#page=5','Tabela e komunave')}</p>
        </details>
        <details><summary>Autonomia dhe kompetencat</summary>
            <p><b>Vetanake</b> · Zhvillimi lokal, planifikimi urban, rrugët lokale dhe shëndetësia parësore.</p>
            <p><b>Të deleguara</b> · Për shembull, regjistrimi civil dhe kadastri. Delegimi kërkon financim përkatës.</p>
            <p><b>Të zgjeruara</b> · ${d.extended.length?d.extended.join(' dhe ')+'. ':''}Ligji njeh edhe kompetenca për kulturën dhe pjesëmarrjen në zgjedhjen e komandantit lokal në komunat me shumicë serbe.</p>
            <p>Qeveria mund të vendosë për financimin qendror. Për kompetencat vetanake, rishikimi administrativ qendror kufizohet në ligjshmëri. Partia e kryetarit nuk i ndryshon kompetencat.</p>
            <small>${links('https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=3702','Kushtetuta, neni 124')} · ${links('https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=2530','Ligji 03/L-040, nenet 16–23, 40 dhe 58')}</small>
        </details>
        <details><summary>Treguesit e zhvillimit</summary>
            ${line('Kënaqësia e qytetarëve',number(p.citizenSatisfaction)+'/100')}
            <div class="mun-indicators">${Object.entries(indicators).map(([key,label])=>`<div>${label}: ${displayLocalIndicator(p,key)}${municipalMetricValid(p,key)?`<progress max="10" value="${p[key]}" aria-label="${label}"></progress>`:''}</div>`).join('')}</div>
        </details>
        <details><summary>Projektet publike · ${row.works} aktive · ${row.projects.filter(r=>r.group==='COMPLETED').length} të përfunduara</summary>
            ${projects}${other}${(state.developmentProjects||[]).filter(r=>r.municipalityId===id&&!row.projects.some(x=>x.project===r)).map(r=>line(e(r.name||r.title||'Projekt'),e(stateDevelopmentStatus(r)))).join('')}
        </details>
        <details><summary>Investimet e huaja · ${row.investors.length}</summary>
            ${row.investors.map(atlasInvestorMarkup).join('')}${line('Vende pune nga investimet e realizuara',number(row.jobs))}
        </details>
        ${municipal14RequestsHtml(id)}
        <footer><button class="action-btn btn-gold" onclick="openMuniProjectModal(${index})">${agendaExecutive()?'Propozo projekt':'Shiko projektet'}</button>
        ${agendaExecutive()?`<button class="action-btn btn-outline" onclick="openMuniNeedsRequest(${index})">Shqyrto nevojat</button>`:''}</footer>
    </section>`;
}

function atlasMunicipalityPanel(row){
    const {m,profile:p,projects,ideas,investors,pending}=row,e=catalogEscape;
    const metrics=[['development','Zhvillimi'],['employment','Punësimi'],['infrastructure','Infrastruktura'],['services','Shërbimet']];
    const publicRows=projects.slice().sort((a,b)=>Number(a.group!=='ACTIVE')-Number(b.group!=='ACTIVE')).map(({project:r,group,view,source,key})=>source==='rail'?railButton(view):view?highwayListButton(view):`<div class="atlas-item"><b>${e(r.title||r.name||'Projekt publik')}</b><small>${group==='ACTIVE'?'Në zbatim':'Përfunduar'}${Number.isFinite(r.progress)?' · '+Math.round(r.progress)+'%':''}</small>${works3DButton(key)}</div>`).join('');
    return `<h3>${e(m.name)}</h3>
      <button class="atlas-action" onclick="openMuniProfile(${state.municipalities.indexOf(m)})"><span>${e(m.mayorName||'—')}<small>Buxheti komunal · ${municipal14Money(m.budgetM/1000)}</small></span><b>Profili ›</b></button>
      <div class="atlas-metrics">${metrics.map(([key,label])=>`<div>${label}<strong>${municipalMetricValid(p,key)?p[key].toFixed(1)+'/10':'—'}</strong></div>`).join('')}</div>
      <p class="atlas-issue">${e(m.issue||p?.needs?.[0]||'')}</p>
      ${agendaExecutive()?'<button class="atlas-action" onclick="atlasRoadTender(\''+m.id+'\')">+ Autostrad\u00eb nga '+e(m.name)+'</button>':''}
      ${agendaExecutive()?'<button class="atlas-action" onclick="openRailPlanner(\''+m.id+'\')">+ Linj\u00eb hekurudhore</button>':''}
      ${(row.proposals||[]).map(v=>railButton(v.view)).join('')}
      <h4>Investime të huaja · ${investors.length}</h4>
      ${investors.map(atlasInvestorMarkup).join('')||'<small>Asnjë investim i huaj i regjistruar në këtë komunë.</small>'}
      ${row.jobs?`<p>${row.jobs.toLocaleString('sq-AL')} vende pune nga investimet e realizuara</p>`:''}
      ${agendaExecutive()?'<button class="atlas-action" onclick="openEconomyInvestments()">Hap investitorët ›</button>':''}
      <h4>Projekte publike · ${row.works} aktive · ${projects.length-row.works} të përfunduara</h4>
      ${publicRows?`<div class="atlas-list">${publicRows}</div><button class="atlas-action" onclick="atlasOpenProjects('${m.id}')">Shiko projektet e komunës ›</button>`:''}
      ${pending.map(p=>`<button class="atlas-action" onclick="openMunicipalProject14('${e(p.id)}')"><span>${e(p.title)}<small>${e(stateDevelopmentStatus(p))}</small></span><b>Hap ›</b></button>`).join('')}
      ${agendaExecutive()&&ideas.length?`<h4>Mundësi investimi · ${ideas.length}</h4>${ideas.map(p=>`<button class="atlas-action" onclick="openMunicipalProject14('${e(p.id)}')"><span>${e(p.title)}</span><b>${municipal14Money(p.costB)}</b></button>`).join('')}`:''}
      <button class="btn-top" onclick="openMunicipalDevelopment('${m.id}')">Hap dosjen komunale</button>`;
}

function works3DButton(key='',label='Shiko në 3D'){
    return `<button type="button" class="btn-top" data-worksite="${catalogEscape(String(key))}" onclick="openWorks3D(this.dataset.worksite)">${label}</button>`;
}
let worksLoader;
async function openWorks3D(key=''){
    if(!worksLoader)worksLoader=Promise.all(['works-terrain','works-3d'].map(file=>new Promise((resolve,reject)=>{
        if(file==='works-terrain'?typeof workTerrainViewer==='function':typeof showWorks3D==='function'){resolve();return;}
        const script=document.createElement('script');
        script.src=file+'.js';
        script.onload=resolve;
        script.onerror=reject;
        document.head.appendChild(script);
    })));
    try{await worksLoader;showWorks3D(key);}
    catch(error){worksLoader=null;console.error(error);showToast('Pamja 3D nuk u hap. Provo përsëri.');}
}
function renderMunicipalAtlas(){
    const host=document.getElementById('municipalAtlas');
    if(!host||!state?.municipalities?.length)return;
    const {rows,unplaced,roads,rail}=municipalAtlasData(state),view=atlasView(),e=catalogEscape;
    const selected=rows.get(view.selected)||rows.values().next().value;
    const focus=document.activeElement?.dataset?.atlasFocus;
    const counts=['projects','investors'].includes(view.layer);
    const names=[...rows.values()].sort((a,b)=>a.m.name.localeCompare(b.m.name,'sq'));
    const target=MUNICIPALITY_SHAPES[selected.m.id];
    const score=atlasLayerValue(selected,view.layer);
    const detail=score===null?'—':counts?score:score.toFixed(1)+'/10';
    const camera=atlasCamera('development');
    const labels=new Set(['m_prishtina','m_prizreni','m_gjakova','m_peja','m_ferizaj','m_gjilani','m_mitrovica_j','m_podujeva','m_leposaviqi']);
    const paths=[],marks=[];
    for(const row of rows.values()){
        const {m}=row,shape=MUNICIPALITY_SHAPES[m.id];if(!shape)continue;
        const value=atlasLayerValue(row,view.layer);
        const fill=value===null?'#3e4655':ATLAS_COLORS[counts?Math.min(3,value):value<4?0:value<6?1:value<8?2:3];
        const text=m.name+' · '+ATLAS_LAYERS[view.layer]+' '+(value===null?'—':counts?value:value.toFixed(1)+'/10');
        const path=atlasArea(m,fill,m.id===selected.m.id,text+' / '+row.works+' punime / '+row.investors.length+' investime');
        if(row===selected)paths.push(path);else paths.unshift(path);
        const works=camera.works&&row.projects.some(r=>!r.endpoints&&r.group==='ACTIVE');
        const road=camera.roads&&row.projects.some(r=>r.source==='highway');
        const investors=camera.investors&&row.investors.length;
        const marker=investors||works||road||(camera.rail&&rail.some(r=>r.endpoints.includes(m.id)));
        const realized=investors&&row.investors.some(b=>b.status==='COMPLETED');
        const label=m.id===selected.m.id||labels.has(m.id)&&(view.zoom||Math.abs(target.x-shape.x)>80||Math.abs(target.y-shape.y)>24);
        const name=m.id==='m_mitrovica_j'?'Mitrovicë':m.name;
        const seat=KOSOVO_SETTLEMENTS[m.id]?.find(([id])=>ATLAS_ACCESS[id]?.[0]===id);
        const anchor=seat?settlementPoints().get(seat[0]):shape;
        
        marks.push(`<g transform="translate(${anchor.x} ${anchor.y})">
          ${label&&camera.labels?`<text data-place="${anchor.id}" role="button" style="pointer-events:auto;cursor:pointer" aria-label="${e(name)}" y="${marker?23:4}">${e(name)}</text>`:''}
          ${works?`<rect x="${investors?-14:-6}" y="-6" width="12" height="12" rx="2" fill="#ffd077"/>`:''}
          ${realized?`<g transform="translate(${works?9:0} 0)"><circle r="11" fill="#ff8c79"/><polygon fill="#17253c" points="-7,6 -7,-2 -2,-5 -2,-2 2,-5 2,-2 4,-2 4,-7 7,-7 7,6"/></g>`:investors?`<circle cx="${works?8:0}" cy="0" r="7" fill="#ff8c79"/>`:''}
        </g>`);
    }
    const legend=counts?['0','1','2','3+']:['1–3.9','4–5.9','6–7.9','8–10'];
    host.innerHTML=`<div class="atlas-title" style="flex-wrap:wrap;gap:8px"><h2>Harta e zhvillimit</h2>${atlasSiteTools()}<span>${rows.size} komuna · ${MONTHS_SQ[state.monthIndex]} ${state.year}</span>${works3DButton('','Harta 3D e punimeve')}</div>
        <div class="atlas-tools"><div>${Object.entries(ATLAS_LAYERS).map(([key,label])=>`<button data-atlas-focus="${key}" aria-pressed="${key===view.layer}" onclick="atlasSelect(null,'${key}')">${label}</button>`).join('')}</div>
        <select aria-label="Zgjidh komunën" data-atlas-focus="city" onchange="atlasSelect(this.value)">${names.map(({m})=>`<option value="${m.id}" ${m.id===selected.m.id?'selected':''}>${e(m.name)}</option>`).join('')}</select></div>
        <div class="atlas-layout"><div class="atlas-canvas">
          <div class="atlas-legend"><strong>${ATLAS_LAYERS[view.layer]}</strong>${legend.map((label,i)=>`<span><i style="background:${ATLAS_COLORS[i]}"></i>${label}</span>`).join('')}</div>
          <button class="atlas-selected" onclick="revealWorkspaceTarget(document.getElementById('atlasProfile'))"><b>${e(selected.m.name)}</b><span>${ATLAS_LAYERS[view.layer]} · ${detail} ↓</span></button>
          ${atlasCanvas('development',ATLAS_LAYERS[view.layer],paths,marks,(camera.roads?highwayLinks(roads)+settlementRoadLinks(state):'')+(camera.rail?railLinks(rail):''))}
          <small>Rrjeti ekzistues nga zmadhimi 6× · <a href="settlement-sources.html#osm" target="_blank" rel="noopener">&copy; OpenStreetMap · ODbL</a></small><div class="atlas-switches">${[['labels','Emrat'],['roads','Rrugët'],['rail','Hekurudha'],['works','Punime publike'],['investors','Investitor\u00eb t\u00eb huaj']].map(([id,title])=>`<label><input type="checkbox" data-overlay="${id}" ${camera[id]?'checked':''}>${title}</label>`).join('')}</div>
          <small>Shenjat tregojnë komunën e projektit. Treguesit vijnë nga loja.</small>
          ${rail.length?`<details><summary>Hekurudha \u00b7 ${rail.length} linja</summary>${rail.map(r=>railButton(r.view)).join('')}</details>`:''}
          ${(roads.length&&camera.roads||rail.length&&camera.rail)?`<div class="road-key"><span>Punime</span><span>Pranim</span><span>Në shërbim</span><span>Pengesë</span></div><small>Vijat lidhin komunat skematikisht. Përqindja tregon punimet fizike.</small>`:''}
          ${roads.length?`<details><summary>Autostradat në vend · ${roads.length}</summary>${roads.map(r=>highwayListButton(r.view)).join('')}</details>`:''}
        </div><aside id="atlasProfile" aria-live="polite">${atlasMunicipalityPanel(selected)}</aside></div>
        ${unplaced.projects.length||unplaced.investors.length?`<details><summary>Pa komunë të caktuar · ${unplaced.projects.length} projekte publike · ${unplaced.investors.length} investime të huaja</summary>${unplaced.investors.map(atlasInvestorMarkup).join('')}${unplaced.projects.map(({project:p})=>`<p>${e(p.title||p.name||'Projekt publik')} · ${e(stateDevelopmentStatus(p))}</p>`).join('')}</details>`:''}
        ${ATLAS_SOURCE}`;
    atlasBind(host,selected.m.id,atlasSelect);
    bindAtlasSiteTools(host);
    for(const input of host.querySelectorAll?.('[data-overlay]')||[])input.onchange=()=>{
        camera[input.dataset.overlay]=input.checked;renderMunicipalAtlas();
        host.querySelector('[data-overlay="'+input.dataset.overlay+'"]').focus({preventScroll:true});
    };
    if(focus==='city'||focus==='zoom'||Object.hasOwn(ATLAS_LAYERS,focus))host.querySelector(`[data-atlas-focus="${focus}"]`)?.focus({preventScroll:true});
}

