// Read only facts frozen at invitation time. The same decision can be discussed on TV or at a press conference.
function mediaAction(source){
 const event=source.contextEvent?.event||source;
 const {kind,title='',facts='',phase=''}=event;
 const tax=facts.match(/(TVSH|tatimi në të ardhura|tatimi në fitim|dogana) ([\d.]+)% → ([\d.]+)%/);
 const money=facts.match(/€\s*[\d.,]+[MBK]?/i)?.[0]?.replace(/\.$/,'');
 const bill='“'+title+'”';
 // Opening question, direct answer, alternative, evidence to demand, interview track.
 function lead(question,direct,alternative,evidence,track){return {question,direct,alternative,evidence,track};}
 if(kind==='TAX'&&tax){
  const name={'TVSH':'TVSH-në','tatimi në të ardhura':'tatimin në të ardhura','tatimi në fitim':'tatimin në fitim','dogana':'tarifën doganore'}[tax[1]];
  return +tax[3]>+tax[2]
   ?lead('Pse vendosët ta rritni '+name+' nga '+tax[2]+'% në '+tax[3]+'% në vend që të shkurtoni shpenzimet?', 'Dua të ruaj financimin e shërbimeve publike. Do të krahasoj të hyrat shtesë me koston për qytetarët.', 'Do të propozoj lehtësim për ata që e përballojnë më vështirë rritjen.', 'llogaritjen e barrës shtesë për tatimpaguesit','tax')
   :lead('Vendosët ta ulni '+name+' nga '+tax[2]+'% në '+tax[3]+'%. Nëse bien të hyrat, si do ta mbuloni diferencën?', 'Do të rishikoj shpenzimet që mund të shtyhen para se të kërkoj borxh.', 'Dua të lehtësoj barrën e tatimpaguesve pa prekur shërbimet bazë.', 'krahasimin e të hyrave para dhe pas uljes','tax');
 }
 if(kind==='FISCAL'||kind==='PAYMENT'){
  const amount=money?' prej '+money:'';
  if(/huamarrje/.test(facts))return lead('Autorizuat huamarrje'+amount+'. Nga do t’i merrni paratë për ta shlyer?', 'Do të ndaj këstet në planin buxhetor sipas afateve të borxhit.', 'Do të propozoj kursime administrative përpara se të prek ndihmat për familjet.', 'planin e shlyerjes me interesat dhe afatet','finance');
  if(/shlyerje/.test(facts))return lead('Pse i dhatë përparësi shlyerjes'+amount+' pikërisht tani?', 'Dua të shmang koston e vonesave. Do të publikoj renditjen e detyrimeve sipas afatit.', 'Do të kërkoj që pagesat urgjente për qytetarët të mos shtyhen.', 'listën e detyrimeve që mbeten pa u shlyer','finance');
  return lead(kind==='PAYMENT'?'Pas pagesës'+amount+', çfarë pune mund të verifikojnë qytetarët në terren?':'Si e arsyetoni koston'+amount+' të këtij vendimi?', 'Do të krahasoj çdo pagesë me punën e dokumentuar.', 'Do të kërkoj që qytetarët të mund ta raportojnë drejtpërdrejt çdo mangësi.', 'faturat dhe provat e punës së kryer','finance');
 }
 if(kind==='ECONOMY'||kind==='INFLATION'){
  const change=event.change;
  if(change?.field==='arrearsB')return lead('Detyrimet e papaguara u rritën nga '+enterpriseMoney(change.before)+' në '+enterpriseMoney(change.after)+'. Pse po grumbullohen faturat dhe cilat do t’i paguani të parat?', 'Do të publikoj afatet dhe do të nis me faturat më të vjetra.', 'Do t’u jap përparësi furnitorëve që mbajnë hapur shërbimet bazë.', 'listën e faturave të papaguara','finance');
  if(change?.field==='cashB')return lead('Në arkë kishit '+enterpriseMoney(change.before)+'. Tani keni '+enterpriseMoney(change.after)+'. Cilat pagesa e shpjegojnë rënien dhe a keni mjaft për pagat?', 'Do të paraqes pagesat më të mëdha dhe shumën që nevojitet për pagat.', 'Do të kërkoj shtyrjen e blerjeve që mund të presin.', 'pasqyrën e hyrjeve dhe daljeve të thesarit','finance');
  if(change?.field==='inflation'&&change.after<change.before)return lead('Inflacioni ra nga '+change.before.toFixed(1)+'% në '+change.after.toFixed(1)+'%. A po paguajnë familjet më pak apo çmimet po rriten më ngadalë?', 'Do të krahasoj koston në euro të së njëjtës shportë për të dyja periudhat.', 'Për familjet ka rëndësi sa u mbetet nga paga pasi blejnë ushqimet.', 'faturat për të njëjtat produkte','tax');
  const inflation=facts.match(/Inflacioni ([\d.]+%)/i)?.[1]||source.contextEvent?.bindings?.inflation;
  return lead((inflation!=null?'Inflacioni është '+String(inflation).replace(/%$/,'')+'%. ':'')+'Cilin shpenzim të familjeve do të lehtësoni të parin?', 'Do të nis me ushqimet bazë dhe do të krahasoj koston e shportës me pagat.', 'Përparësi kanë familjet që nuk i mbulojnë dot ushqimet dhe rrymën.', 'çmimet e shportës krahasuar me të ardhurat','tax');
 }
 if(kind==='LAW'){
  const failed=/^(FAILED|ANNULLED)/.test(phase)||/refuzuar|kthyer për plotësim/.test(facts);
  const passed=/^PASSED/.test(phase);
  if(/buxhet/i.test(title)){
   if(failed)return lead('Buxheti nuk kaloi në këtë formë. Cilin shpenzim jeni gati ta ndryshoni në draftin tjetër?', 'Do të rishikoj projektet që ende nuk kanë plan zbatimi.', 'Do të mbroj fondet për shëndetësi dhe arsim gjatë negociatave.', 'amendamentet dhe koston e tyre','finance');
   return lead(passed?'Buxheti u miratua. Cilin investim do ta nisni të parin dhe kur mund ta verifikojmë në terren?':'Për ta financuar këtë projektbuxhet, ku do të kurseni dhe cilin shërbim nuk do ta prekni?',passed?'Do të propozoj të nisim me riparimet urgjente të shkollave dhe të publikojmë afatet e punimeve.':'Do të rishikoj blerjet administrative para se të prek fondet për shëndetësi.',passed?'Përparësi do t’u jap ujësjellësve në vendbanimet pa furnizim të rregullt.':'Do të mbroj ndihmat për familjet që nuk mbulojnë shpenzimet bazë.', 'ndarjen e fondeve sipas projekteve','finance');
  }
  if(!failed&&!passed&&source.lawPrompt){
   const law=BROADCAST_LAW_LANGUAGE[source.lawPrompt],profile=BROADCAST_ALL_PROFILES[law?.profile];
   if(profile)return {...lead(law.question,profile.answers.TECHNOCRATIC,profile.answers.POPULIST,'tekstin e amendamenteve','law'),answers:profile.answers};
  }
  return lead(failed?bill+' nuk kaloi në këtë formë. Cilin nen do të ndryshonit në draftin tjetër?':passed?'Pas miratimit të ligjit '+bill+', kur do ta vërejnë qytetarët ndryshimin?':'Për projektligjin '+bill+', cilin ndryshim konkret do ta ndiejnë qytetarët'+(money&&/[1-9]/.test(money)?' dhe si e arsyetoni koston prej '+money:'')+'?',
   failed?'Do të nis me nenet e kundërshtuara dhe do të publikoj ndryshimet një për një.':'Do të paraqes afatet për secilën masë dhe institucionin që përgjigjet për të.', 'Do t’u jap përparësi kërkesave të njerëzve që preken drejtpërdrejt nga ligji.', 'krahasimin e tekstit të ligjit me rregullat e tanishme','law');
 }
 if(kind==='COALITION')return lead('Në marrëveshjen me '+title+' parashihen '+facts.split(/[:.]/)[0]+'. Çfarë fituan qytetarët nga kjo ndarje?', 'Do të publikoj objektivat e secilës ministri dhe afatet e zbatimit.', 'Do të kërkoj që partnerët të përgjigjen para qytetarëve për secilin emërim.', 'kriteret për ndarjen e përgjegjësive në kabinet','law');
 if(kind==='PARTY'||kind==='COMMUNITY'){
  const actions={
   VOLUNTEERS:['Pas takimit me banorët, si do ta zgjidhni cilën ankesë ta ndiqni të parën?', 'Do t’i rendisim ankesat sipas urgjencës dhe numrit të banorëve që preken.', 'listën e kërkesave që dolën nga takimi'],
   BRANCH:['Pse i duhej partisë një degë e re dhe çfarë do të bëjë ajo mes zgjedhjeve?', 'Dega do të mbajë takime të hapura dhe do të ndjekë kërkesat e lagjes.', 'orarin e takimeve me banorët'],
   LEAFLETS:['Pas shpërndarjes së fletushkave, si do ta kuptoni nëse mesazhi juaj i bindi njerëzit?', 'Do të mbledhim reagimet e banorëve dhe do t’i krahasojmë me propozimet tona.', 'reagimet e qytetarëve ndaj fushatës'],
   RESEARCH:['Si do ta dallojmë hulumtimin tuaj nga propaganda e partisë?', 'Do të publikojmë metodën, burimet dhe kufizimet e hulumtimit.', 'të dhënat mbi të cilat mbështeten përfundimet'],
   POLICY:['Cilën pjesë të propozimit tuaj mund ta zbatoni pa hyrë në qeveri?', 'Mund të përgatisim tekstin dhe ta hapim për konsultim publik.', 'planin e zbatimit dhe burimin e financimit']
  };
  const [q,answer,proof]=actions[event.party_action_kind]||[bill+' është nismë e partisë suaj. Çfarë mund të bëni vetë dhe ku ju duhet mbështetja e institucioneve?', 'Partia mund të organizojë punën në terren. Për vendimet publike do t’i drejtohemi institucionit përgjegjës.', 'planin e punës dhe afatet'];
  return lead(q,answer,'Do t’u japim fjalën edhe atyre që nuk janë anëtarë të partisë.',proof,'party');
 }
 if(kind==='STRIKE'||kind==='STRIKE_DECISION'){
  const ask=/bllokimi/.test(facts)?'Si do ta riktheni dialogun pasi vendosët t’i bllokoni pagat?':/U pranua/.test(facts)?'Pranuat paketën e pagave. Si do ta financoni vitin tjetër?':/U premtua/.test(facts)?'Premtuat procedurën për Ligjin e Pagave. Kur do ta shohin sindikatat tekstin?':'Sindikatat po kërkojnë rritje pagash. Cila është oferta që mund ta përballojë buxheti?';
  return lead(ask,'Do të paraqes në tryezë një kalendar negociatash me koston e çdo propozimi.', 'Prioritet janë punonjësit me pagat më të ulëta.', 'koston vjetore të paketës së pagave','finance');
 }
 if(kind==='PROTEST'&&event.active)return lead('Protestuesit po kërkojnë përgjigje. Çfarë oferte do t’u bëni në takimin e parë?', 'Do t’i ndaj kërkesat që mund të zgjidhen menjëherë nga ato që kërkojnë buxhet.', 'Do të kërkoj takim të hapur me përfaqësuesit e protestës.', 'listën e kërkesave dhe afatet për përgjigje','public');
 if(kind==='EMERGENCY'&&event.active)return lead(bill+'. Cilat shërbime duhet të mbrohen të parat?', 'Do të kërkoj një vlerësim urgjent të zonave më të prekura.', 'Përparësi kanë familjet në rrezik dhe shërbimet shëndetësore.', 'raportin e ekipeve në terren','public');
 if(kind==='SCANDAL')return lead('Çfarë do të bëni me ministrin ndërsa verifikohen dyshimet?', 'Do të kërkoj verifikim të pavarur dhe ruajtjen e dokumenteve.', 'Do të kërkoj që qytetarët të informohen sapo të ketë gjetje të verifikuara.', 'dokumentet e vendimit të kontestuar','public');
 if(kind==='COMMUNICATION')return lead(phase==='COMPLETED'?'Pas këtij kontakti diplomatik, a morët ndonjë zotim konkret nga pala tjetër?':'Pse nuk u realizua ky kontakt diplomatik dhe a do ta kërkoni përsëri?', 'Do të bëj publike vetëm pikat që të dyja palët mund t’i konfirmojnë.', 'Qytetarëve do t’u tregoj çfarë mbetet ende për t’u negociuar.', 'qëndrimin e konfirmuar të partnerit');
 if(kind==='PROJECT'&&!['FAILED','OPERATIONAL'].includes(phase)){
  const school=/shkoll/i.test(title),hospital=/spital|ambulanc|mjekës/i.test(title);
  const proof=source.projectProof||'';
  if(/Personeli[^;]*: mungon/.test(proof))return lead(school?'Shkollës i mungon personeli. Kur do të nisë rekrutimi që nxënësit të mos presin edhe pas ndërtimit?':hospital?'Kush do t’i trajtojë pacientët nëse objekti hapet pa staf të mjaftueshëm?':'Nuk ka personel të mjaftueshëm. Si do ta vini objektin në punë?', 'Do të kërkoj planin e rekrutimit dhe fondin e pagave para hapjes.', 'Do t’u tregoj banorëve sa vende pune mbeten të paplotësuara.', 'planin e personelit dhe koston e pagave');
  if(/Financimi operativ[^;]*: mungon/.test(proof))return lead(school?'Financimi për funksionimin e shkollës ende nuk mjafton. Si do t’i mbuloni pagat dhe ngrohjen kur të nisë mësimi?':hospital?'Financimi për funksionimin e objektit ende nuk mjafton. Si do të paguhen stafi dhe furnizimet mjekësore?':'Si do të hapet objekti kur ende mungojnë fondet e nevojshme për funksionim?', 'Do të kërkoj që ministria të paraqesë koston mujore dhe shumën që mungon.', 'Do të propozoj që funksionimi i këtij objekti të ketë përparësi ndaj ndërtimeve të reja.', 'planin e financimit pas hapjes');
  if(/Energjia[^;]*: mungon/.test(proof))return lead('Si do të hapet objekti nëse nuk sigurohet furnizimi me rrymë?', 'Do të kërkoj nga operatori afatin e lidhjes në rrjet.', 'Nuk do të shpall datë hapjeje pa u provuar furnizimi.', 'konfirmimin e lidhjes në rrjet');
 }
 if(kind==='BIDDER')return lead(phase==='FAILED'?'Pse dështoi investimi dhe sa i kushtoi shtetit?':'Sa nga vendet e premtuara të punës mund të verifikohen sot?', 'Do të krahasoj kontratën me punësimet e regjistruara dhe pagesat e kryera.', 'Do të kërkoj që punëtorët të mund të raportojnë shkeljet e kontratave.', 'listën e punësimeve të verifikuara');
 if(kind==='PROJECT')return lead(phase==='FAILED'?'Ku dështoi projekti dhe sa mund të rikuperohet?':phase==='OPERATIONAL'?'Objekti u hap. Sa qytetarë po e përdorin shërbimin?':'Çfarë pune mbetet para se objekti të hapet për qytetarët?', 'Do të publikoj një raport për punën e kryer dhe shërbimet që ofrohen.', 'Do të kërkoj që banorët të verifikojnë vetë çfarë ka ndryshuar.', 'raportin e zbatimit të projektit');
 return null;
}

// Follow-up rounds stay on the same decision. Each row supplies the question,
// a concrete answer, a second approach and the evidence a critic could demand.
const MEDIA_ROUNDS={
 tax:[
  ['Cilat familje rrezikojnë të mbeten me më pak para në fund të muajit?', 'Do të krahasoj shpenzimet e familjeve sipas të ardhurave.', 'Do të nis me familjet që jetojnë me një pagë.', 'llogaritjet për secilin grup të të ardhurave'],
  ['Si do ta dalloni efektin e masave tuaja nga lëvizjet e çmimeve në treg?', 'Do të krahasoj çmimet e importit me ato në dyqane.', 'Do të ndjek faturat e familjeve për produktet bazë.', 'krahasimin e çmimeve para dhe pas masës'],
  ['Nëse masat nuk japin rezultat, ku do të gjeni para për lehtësime?', 'Do të rishikoj shpenzimet administrative.', 'Do të mbroj ndihmën për familjet me të ardhura të ulëta.', 'koston e çdo lehtësimi'],
  ['Cili rezultat do t’ju bindte ta ndryshonit kursin?', 'Nëse bie fuqia blerëse, do të kërkoj rishikim të masave.', 'Nuk do të pres deri në fund të vitit po u rëndua shporta familjare.', 'ecurinë e pagave reale']
 ],
 finance:[
  ['Cili shërbim mund të mbetet pa financim pas këtij vendimi?', 'Do të kontrolloj fondet e lira për secilin shërbim.', 'Do të mbroj shpenzimet për shkolla dhe spitale.', 'gjendjen e fondeve të mbetura'],
  ['Si do të shmangni vonesat në pagesat e tjera?', 'Do t’i rendis pagesat sipas afatit të faturave.', 'Përparësi do të kenë detyrimet që prekin drejtpërdrejt familjet.', 'kalendarin e pagesave'],
  ['Kush do ta kontrollojë përdorimin e këtyre parave?', 'Do të kërkoj auditim të shpenzimeve.', 'Do t’i hap të dhënat për kontroll publik.', 'dokumentet e pagesave'],
  ['Nëse kostoja del më e lartë, a do të kërkoni para të tjera?', 'Vetëm pasi të shqyrtohen kursimet e mundshme.', 'Do të kundërshtoj shkurtime të ndihmës sociale.', 'arsyetimin e çdo tejkalimi']
 ],
 law:[
  ['Cilën vërejtje të opozitës do të ishit gati ta pranonit?', 'Do të pranoja një mekanizëm më të fortë të mbikëqyrjes parlamentare.', 'Do të mbështesja dëgjime të hapura për qytetarët.', 'propozimet konkrete të grupeve parlamentare'],
  ['Kush mban përgjegjësi nëse zbatimi ngec?', 'Do të kërkoj nga secila ministri një afat dhe një përgjegjës.', 'Qytetarët duhet ta dinë kujt t’i drejtojnë ankesat.', 'ndarjen e përgjegjësive mes institucioneve'],
  ['A ka buxhet për zbatimin e këtyre zotimeve?', 'Do të krahasoj koston vjetore me fondet e miratuara.', 'Nuk mbështes premtime që ua kalojnë faturën familjeve.', 'vlerësimin e kostos buxhetore'],
  ['Kur duhet të raportoni përsëri para Kuvendit?', 'Do të kërkoj raportim pas tremujorit të parë të zbatimit.', 'Do të paraqes edhe ankesat e qytetarëve në raport.', 'raportin e zbatimit']
 ],
 party:[
  ['Si do t’i përfshini njerëzit që nuk ju votojnë?', 'Do t’i hapim takimet edhe për kritikët tanë.', 'Do t’i ftojmë banorët të zgjedhin vetë përfaqësuesit e tyre.', 'rregullat e pjesëmarrjes'],
  ['Kush po e mbulon koston e kësaj pune?', 'Do të publikojmë shpenzimet që i takojnë partisë.', 'Nuk do t’u kërkojmë banorëve pagesë për pjesëmarrje.', 'llogaritë e partisë'],
  ['Nëse nuk merrni përkrahje nga institucionet, çfarë do të bëni vetë?', 'Do të dokumentojmë kërkesat dhe do të ndjekim përgjigjet me shkrim.', 'Do të vazhdojmë punën me vullnetarë.', 'planin e punës së ekipit'],
  ['Si do ta kuptojnë banorët nëse ia vlejti të angazhohen me ju?', 'Do të publikojmë cilat kërkesa morën përgjigje dhe cilat mbetën hapur.', 'Do të kthehemi te banorët për t’i dëgjuar kritikat.', 'rezultatet e punës në terren']
 ],
 public:[
  ['Cilin informacion mund ta bëni publik që sot?', 'Do të publikoj faktet që janë verifikuar.', 'Qytetarët duhet të njoftohen edhe për atë që ende nuk dihet.', 'burimet e informacionit'],
  ['Si do t’i dëgjoni ata që janë prekur drejtpërdrejt?', 'Do të kërkoj takim me përfaqësuesit e tyre.', 'Do t’u jap hapësirë të tregojnë vetë çfarë ka ndodhur.', 'dëshmitë e të prekurve'],
  ['Kush do ta verifikojë versionin e qeverisë?', 'Do të kërkoj verifikim të pavarur të dokumenteve.', 'Do t’u përgjigjem publikisht pyetjeve të qytetarëve.', 'gjetjet e verifikuara'],
  ['Çfarë do të bëni nëse reagimi i parë dështon?', 'Do të kërkoj rishikim të vendimit dhe një plan tjetër.', 'Do t’u jap përparësi atyre që kanë mbetur pa ndihmë.', 'rezultatet e reagimit të parë']
 ]
};
function mediaRound(source,step){
 const lead=mediaAction(source);
 if(!lead)return null;
 const row=step?MEDIA_ROUNDS[lead.track]?.[step-1]:null;
 if(step&&!row)return null;
 const [question,direct,alternative,proof]=row||[lead.question,lead.direct,lead.alternative,lead.evidence];
 const answers=!step&&lead.answers||{
  TECHNOCRATIC:direct,POPULIST:alternative,
  DIPLOMATIC:'Propozoj të shqyrtojmë bashkë '+proof+' para hapit tjetër.',
  AGGRESSIVE:'Kush e kundërshton këtë qëndrim, le të paraqesë '+proof+'.'
 };
 const studio={pragmatik:direct,emocional:alternative,sulmues:answers.AGGRESSIVE,
  autokritik:'Duhej ta kishim shpjeguar më mirë. '+direct,
  shmanges:'Do të kthehem te kjo pasi të shohim '+proof+'.',
  sarkastik:'Sa lehtë jepen verdiktet pa parë '+proof+'!'};
 return {question,answers,studio};
}
