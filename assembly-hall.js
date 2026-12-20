// Schematic seating. The engine's seatNumber, not the drawing order, identifies a mandate.
const HALL_VOTES={pro:['Për','#34d399'],kunder:['Kundër','#ff636e'],abstenim:['Abstenim','#facc45'],mungese:['Mungon','#94a3b8']};
const HALL_POINTS=[16,20,24,28,32].flatMap((count,row)=>{
    const r=184+row*48;
    return Array.from({length:count},(_,i)=>{
        const angle=((i+.5)/count-.5)*2.58+(i<count/2?-.035:.035);
        return {angle,x:50+Math.sin(angle)*r/8,y:(58+Math.cos(angle)*r)/4.65};
    });
}).sort((a,b)=>a.angle-b.angle);
function hallRoster(st){
    const ledger=deputyLedger(st);
    const seats=new Map(st.mps.map((mp,i)=>[mp.seatNumber,{mp,i}]));
    const baseline=new Map(ledger?.baseline.map(s=>[s.seatNumber,s.partyId]));
    const parties=Object.keys(st.parties);
    return Array.from({length:120},(_,i)=>{
        const n=i+1,active=seats.get(n),mp=active?.mp;
        const party=mp?.party||baseline.get(n);
        const committees=Array.isArray(mp?.committees)?mp.committees.filter(x=>typeof x==='string'):[];
        return {n,party,index:active?.i,name:mp?candidateDisplayName(mp):'Ulëse vakante',
            group:mp?.parliamentaryGroup||st.parties[party]?.short||'—',
            info:mp?`Mandat aktiv · ${mp.role||'Deputet'} · Komisionet: ${committees.join(', ')||'pa të dhëna'}`:'Në pritje të zëvendësimit'};
    }).sort((a,b)=>parties.indexOf(a.party)-parties.indexOf(b.party)||a.n-b.n);
}
function hallCapture(st,data){
    if(!Array.isArray(data.ballots)||!['LAW','GOVERNMENT','CONFIDENCE'].includes(data.governmentContext?.kind))return null;
    const ballots=new Map(data.ballots.map(b=>[b.seatNumber,b.vote]));
    const seats=hallRoster(st).map(s=>[s.n,s.party,s.name,s.index===undefined?'mungese':ballots.get(s.n),s.index===undefined]);
    if(!seats.every(s=>Object.hasOwn(HALL_VOTES,s[3]))||
        !Object.keys(HALL_VOTES).every(k=>seats.filter(s=>s[3]===k).length===data[k]))return null;
    return {cycle:deputyCycleId(st),title:data.governmentContext.title,seats};
}
function hallFloor(seats,live=false){
    const e=catalogEscape;
    const dots=seats.map((s,i)=>{
        const point=HALL_POINTS[i],vacant=s.vacant??(s.index===undefined);
        const color=live?'#273950':s.vote?HALL_VOTES[s.vote][1]:state.parties[s.party]?.color;
        const label=`#${s.n} · ${s.name} · ${s.group}`+(s.vote&&!live?' · '+HALL_VOTES[s.vote][0]:'');
        const tag=live?'span':'button';
        return `<${tag} class="hall-seat${vacant?' vacant':''}" data-seat="${s.n}" style="left:${point.x.toFixed(2)}%;top:${point.y.toFixed(2)}%;--ink:${e(color||'#718096')}"
            title="${e(label)}" aria-label="${e(label)}" ${live?'':`type="button" data-info="${e(s.info)}" ${s.index===undefined?'aria-disabled="true"':`onclick="openMpProfile(${s.index})"`}`}></${tag}>`;
    }).join('');
    return `<div class="hall-floor"><div class="hall-front"><span>Qeveria</span><b>Kryesia</b><span>Administrata</span></div>
        <div class="hall-podium">Foltorja</div>${dots}</div>`;
}
function hallInspect(event){
    const b=event.target.closest?.('.hall-seat');
    if(!b)return;
    const output=document.getElementById('hallInspect');
    output.textContent=b.getAttribute('aria-label')+' · '+b.dataset.info;
}
function renderAssemblyHall(mode){
    const host=document.getElementById('parliamentSeats'),legend=document.getElementById('parliamentLegend');
    if(!host)return;
    const e=catalogEscape,roster=hallRoster(state),last=state.lastAssemblyRoll;
    const record=last?.cycle===deputyCycleId(state)&&validHallRoll(last)?last:null;
    const show=mode==='vote'&&record;
    const seats=show?record.seats.map(([n,party,name,vote,vacant])=>{
        const current=roster.find(s=>s.n===n&&s.party===party&&s.name===name);
        return {n,party,name,vote,vacant,group:state.parties[party]?.short||party,index:vacant?undefined:current?.index,
            info:vacant?'Vakante në votim':current?.info||'Mandati ka përfunduar'};
    }):roster;
    host.innerHTML=`<div class="hall-tools"><button type="button" aria-pressed="${!show}" onclick="renderAssemblyHall()">Grupet</button>
        <button type="button" aria-pressed="${!!show}" ${record?'':'disabled'} onclick="renderAssemblyHall('vote')">Votimi i fundit publik</button>
        <button type="button" aria-pressed="false" onclick="const big=this.closest('.assembly-hall').classList.toggle('zoom');this.setAttribute('aria-pressed',big);this.textContent=big?'Zvogëlo':'Zmadho'">Zmadho</button></div>
        ${show?`<h4>${e(record.title)}</h4>`:''}
        <div class="hall-scroll">${hallFloor(seats)}</div>
        <div id="hallInspect" aria-live="polite">Zgjidh një ulëse për profilin · ${roster.filter(s=>s.index!==undefined).length} mandate aktive nga 120</div>`;
    host.classList?.remove('zoom');
    host.onmouseover=host.onfocusin=hallInspect;
    if(!legend)return;
    const entries=show?Object.entries(HALL_VOTES).map(([k,[label,color]])=>[label,color,seats.filter(s=>s.vote===k).length]):
        Object.entries(state.parties).map(([k,p])=>[p.short,p.color,seats.filter(s=>s.party===k&&s.index!==undefined).length]);
    const vacant=seats.filter(s=>s.index===undefined).length;
    if(vacant&&!show)entries.push(['Vakante','#64748b',vacant]);
    legend.innerHTML=entries.filter(x=>show||x[2]).map(([label,color,count])=>`<div class="legend-item"><div class="legend-color" style="background:${e(color)}"></div>${e(label)} <b>${count}</b></div>`).join('');
}
function validHallRoll(roll,data){
    if(!Array.isArray(roll?.seats)||roll.seats.length!==120)return false;
    const seen=new Set(),counts={pro:0,kunder:0,abstenim:0,mungese:0};
    for(const row of roll.seats){
        if(!Array.isArray(row))return false;
        const [n,party,name,key,vacant]=row;
        if(!Number.isInteger(n)||n<1||n>120||seen.has(n)||typeof name!=='string'||
            typeof vacant!=='boolean'||(vacant&&key!=='mungese')||!Object.hasOwn(counts,key))return false;
        seen.add(n);
        counts[key]++;
    }
    return !data||Object.keys(counts).every(k=>counts[k]===data[k]);
}
function startHallCount(pending,v){
    const host=document.getElementById('voteHall');
    if(!host)return;
    host.innerHTML='';
    if(!validHallRoll(pending.roll,pending.data))return;
    const seats=pending.roll.seats.map(([n,party,name,vote,vacant])=>({n,name,group:state.parties[party]?.short||party,vote,index:vacant?undefined:n}));
    host.innerHTML=hallFloor(seats,true);
    if(!host.querySelectorAll)return;
    const dots=host.querySelectorAll('.hall-seat');
    v.hall=Object.fromEntries(Object.keys(HALL_VOTES).map(key=>[key,[]]));
    dots.forEach((dot,i)=>v.hall[seats[i].vote].push(dot));
    updateHallCount(v);
}
function updateHallCount(v){
    if(!v.hall)return;
    for(const [key,dots] of Object.entries(v.hall)){
        const count=v['current'+key[0].toUpperCase()+key.slice(1)];
        while((dots.shown||0)<count&&dots.length){
            const dot=dots.shift();
            dot.style.setProperty('--ink',HALL_VOTES[key][1]);
            dot.title+=' · '+HALL_VOTES[key][0];
            dots.shown=(dots.shown||0)+1;
        }
    }
}
