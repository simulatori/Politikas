/* One identity across current views; historical document rows retain their source IDs. */
// Pure string results only: no save/party references, bounded across long games.
const personNameNormalizationCache=new Map();
function normalizePersonName(value){const text=String(value||'');if(personNameNormalizationCache.has(text))return personNameNormalizationCache.get(text);const result=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\([^)]*\)/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');if(text.length<=256){if(personNameNormalizationCache.size>=4096)personNameNormalizationCache.delete(personNameNormalizationCache.keys().next().value);personNameNormalizationCache.set(text,result);}return result;}
const PERSON_NAME_ALIASES=Object.freeze({
 'hajrulla ceko':'Hajrulla Çeku','hajrullah ceko':'Hajrulla Çeku','hajrullah ceku':'Hajrulla Çeku','hajrulla ceku':'Hajrulla Çeku',
 'arbreshe kryeziu hyseni':'Arbëreshë Kryeziu Hyseni','arbereshe kryeziu hyseni':'Arbëreshë Kryeziu Hyseni','arbereshe kryeziu':'Arbëreshë Kryeziu Hyseni','arbreshe kryeziu':'Arbëreshë Kryeziu Hyseni',
 'donika gervalla schwarz':'Donika Gërvalla-Schwarz','mimoza kusari lila':'Mimoza Kusari-Lila',
 'artane rizvanolli':'Artane Rizvanolli-Berisha','artane rizvanolli berisha':'Artane Rizvanolli-Berisha',
 'gramos agusholli':'Gramoz Agusholli','gramoz agusholli':'Gramoz Agusholli'
});
function canonicalPersonName(name){const clean=String(name||'').trim().replace(/\s+/g,' ');return PERSON_NAME_ALIASES[normalizePersonName(clean)]||clean;}
function personIdentity(name){return normalizePersonName(canonicalPersonName(name));}
function uniquePeople(rows,nameOf=r=>r.name||r.emri){const seen=new Set();return rows.filter(r=>{const key=personIdentity(nameOf(r));if(!key||seen.has(key))return false;seen.add(key);return true;});}
function validateUniquePeople(rows,nameOf=r=>r.name||r.emri){const seen=new Set();for(const row of rows){const key=personIdentity(nameOf(row));if(!key||seen.has(key))throw Error('Personazh i dyfishuar: '+nameOf(row));seen.add(key);}return true;}
// One person can have several sourced candidacies/offices, never several profiles.
function buildPersonDirectory(st){const map=new Map();function add(name,ref){if(!name||!personIdentity(name))return;const key=personIdentity(name);let p=map.get(key);if(!p){p={id:'person:'+key.replace(/ /g,'-'),emri:canonicalPersonName(name),references:[]};map.set(key,p);}if(!p.references.includes(ref))p.references.push(ref);}
 for(const [party,rows] of Object.entries(FULL_ROSTER_NAMES))for(const name of rows)add(name,'roster:'+party);
 for(const [party,rows] of Object.entries(PROVIDED_CANDIDATE_LISTS))for(const r of rows)add(r.name,'provided:'+party+':'+r.id);
 for(const [party,subject] of Object.entries(BROCHURE_SUBJECTS))for(const r of subject.candidates)add(r.name,'brochure:'+party+':'+r.id);
 for(const r of PERSONNEL_PROFILES)add(r.emri,'personnel:'+r.id);
 for(const r of CAREER_STUDENTS)add(r.name,'student:'+r.id);
 for(const city of LOCAL_CANDIDATES_DATA.municipalities)for(const [party,rows] of Object.entries(city.parties))for(const r of rows)add(r.name,'local:'+party+':'+r.id);
 for(const r of Object.values(WORLD_LEADERS)){add(r.name,'world:'+r.id);add(r.headOfState,'head-of-state:'+r.id);add(r.headOfGovernment,'head-of-government:'+r.id);}
 for(const [party,p] of Object.entries(st?.parties||{})){add(p.leader,'leader:'+party);for(const r of (p.candidates||[]).concat(p.reserves||[]))add(r.name,'party:'+party+':'+r.id);}
 const rows=Array.from(map.values());validateUniquePeople(rows);return rows;}
