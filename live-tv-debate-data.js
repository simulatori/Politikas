/* Versioned studio vocabulary. National effects use the existing career ledger. */
const LIVE_TV_STYLES=Object.freeze(Object.fromEntries([
 ['sulmues','Ktheje sulmin','Qetësi.','kundërshton ashpër kritikët',-3,.08,-.15,-.08,-.1,.3],
 ['shmanges','Ndrysho këndvështrimin','Konkretisht?','e zhvendos debatin te prioritetet',-4,-.03,-.1,-.12,0,.03],
 ['sarkastik','Thumbim në studio','Seriozisht?','thumbon rivalët me ironi',1,.04,-.05,.05,-.05,.2],
 ['pragmatik','Plan i matshëm','Mirë.','paraqet një propozim konkret',4,.12,.2,.1,.05,-.06],
 ['autokritik','Prano përgjegjësinë','Vazhdojmë.','pranon nevojën për përmirësim',5,.07,.24,.08,.06,-.08],
 ['emocional','Pranë qytetarëve','Kuptoj.','vë në qendër hallet e qytetarëve',3,.14,.06,.04,.02,.1]
].map(([id,label,reply,headline,pulse,popularity,credibility,media_trust,government_stability,opposition_anger])=>[id,Object.freeze({id,label,reply,headline,pulse,stat_changes:Object.freeze({popularity,credibility,media_trust,government_stability,opposition_anger,budget:0,international_relations:0})})])));
const LIVE_TV_HESITATION=Object.freeze({code:'TV_HESITATE',styleId:'hezitim',label:'Hezitim në studio',text:'Nuk arrita të përgjigjem brenda kohës.',reply:'Përgjigjja?',headline:'heziton përballë pyetjes',pulse:-3,stat_changes:Object.freeze({popularity:-.03,credibility:-.12,media_trust:-.04,government_stability:0,opposition_anger:0,budget:0,international_relations:0})});
function liveTVSchedule(seed){
 const random=electionRandom(electionSeed(String(seed))),shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const pool=shuffle(Object.keys(LIVE_TV_STYLES)),rows=shuffle([0,1,2,3,4]),cols=shuffle([0,1,2]);
 // A Latin rectangle: a style never occupies the same position twice in five rounds.
 return rows.map(row=>cols.map(col=>pool[(row+col)%6]));
}
function liveTVOptions(plan,styles){
 const original=plan.options||[],pragmatic=original.find(o=>o.id==='PRAGMATIC')?.text||original[0]?.text,
 emotional=original.find(o=>o.id==='POPULIST')?.text||pragmatic,
 subject=(typeof CONCISE_PROOF!=='undefined'&&CONCISE_PROOF[plan.definitionId])||'këtë çështje';
 const texts={sulmues:'Kritikët le të paraqesin zgjidhjen e tyre për '+subject+', në vend të akuzave.',
 shmanges:'Për mua, rëndësi ka zgjidhja për qytetarët; për hollësitë do të përgjigjem veçmas.',
 sarkastik:'Për '+subject+' kemi dëgjuar shumë slogane; një zgjidhje do të ishte risi.',
 pragmatik:pragmatic,autokritik:'Duhet ta kisha sqaruar më mirë qëndrimin tim për '+subject+'; do ta paraqes planin më qartë.',emocional:emotional};
 return styles.map(styleId=>{const s=LIVE_TV_STYLES[styleId];return {code:'TV_'+styleId,styleId,label:s.label,text:texts[styleId],stat_changes:{...s.stat_changes}};});
}
