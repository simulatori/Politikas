// Private meetings use the agenda and a single frozen exchange, independent of press questions.
function meetingConversation(m,d){
 // Match the agenda item before broad sector keywords such as "budget" or "schools".
 const issues=[
  [/sindikat|sindikal/i,'Cilën kërkesë të sindikatave ta diskutojmë së pari?', 'Të nisim me kërkesën që prek më shumë punonjës.', 'koston mujore të kërkesave', 'kërkesat e sindikatave me koston për secilën'],
  [/këshillin e evropës|misionet diplomatike/i,'Ku t’i përqendrojmë përpjekjet diplomatike?', 'Le të flasim me partnerët që ende kanë rezerva.', 'qëndrimet e partnerëve', 'përmbledhjen e takimeve diplomatike'],
  [/patrullim|shtesat e rrezik/i,'A t’i shqyrtojmë shtesat për patrullat në terren?', 'Të nisemi nga vlerësimi i rrezikut për secilën detyrë.', 'numrin e policëve që preken', 'kriteret për shtesa dhe koston mujore'],
  [/armatim/i,'Si t’i renditim nevojat për pajisje?', 'Të fillojmë me pajisjet që mungojnë për detyrat aktuale.', 'koston e mirëmbajtjes', 'vlerësimin e nevojave dhe të kostos'],
  [/veting|kodi civil/i,'Cilin hap të reformës ta trajtojmë së pari?', 'Të ndajmë çështjet që kërkojnë ndryshim ligjor.', 'nenet ku ende ka mospajtime', 'krahasimin e propozimeve ligjore'],
  [/barnave|barna esencial/i,'Si ta rishikojmë listën e barnave?', 'Të nisim me barnat që pacientët detyrohen t’i blejnë vetë.', 'shpenzimet e pacientëve', 'listën e barnave dhe koston e mbulimit'],
  [/tekste(t)? shkollor/i,'Si t’i planifikojmë tekstet për vitin shkollor?', 'Të kontrollojmë me shkollat sa tekste u mungojnë.', 'numrin e nxënësve pa tekste', 'nevojat për tekste sipas klasave'],
  [/remont|ankandi solar/i,'A ta shqyrtojmë planin e remontit?', 'Të shohim si do të sigurohet rryma gjatë punimeve.', 'nevojën për importe gjatë remontit', 'orarin e punimeve dhe planin e furnizimit'],
  [/shpronësim/i,'Si të veprojmë me vonesat në shpronësim?', 'Të veçojmë rastet që po bllokojnë punimet.', 'arsyet e vonesave', 'listën e rasteve të pazgjidhura sipas segmentit'],
  [/grurin|ujitjes/i,'Ku duhet ta përqendrojmë mbështetjen për bujqit?', 'Të krahasojmë nevojat për ujitje me ato për subvencione.', 'sipërfaqet që mbeten pa ujitje', 'nevojat e bujqve sipas komunave'],
  [/naftës/i,'A t’i shqyrtojmë çmimet e karburanteve?', 'T’i krahasojmë çmimet e importit me ato në pompa.', 'sasinë e naftës në rezervë', 'ecurinë e çmimeve dhe gjendjen e rezervave'],
  [/stadium/i,'Cilat punime në stadiume kanë përparësi?', 'Të fillojmë me sigurinë e tifozëve dhe të sportistëve.', 'gjendjen e objekteve', 'preventivin e punimeve për secilin stadium'],
  [/performancës komunale/i,'Si t’i shqyrtojmë kriteret për grantin komunal?', 'Të shohim si zbatohen të njëjtat kritere në çdo komunë.', 'mënyrën e vlerësimit', 'kriteret dhe rezultatet sipas komunave'],
  [/strehim/i,'Si t’i renditim kërkesat për strehim?', 'Të fillojmë me familjet që nuk kanë ku të banojnë.', 'numrin e familjeve në pritje', 'kriteret e përzgjedhjes dhe kapacitetet e banimit'],
  [/zonat ekonomike|zona industriale/i,'A t’i shqyrtojmë kushtet për zonën ekonomike?', 'Të shohim cilat shërbime u mungojnë bizneseve.', 'interesimin e investitorëve', 'planin e infrastrukturës dhe koston për komunat']
 ];
 const issue=issues.find(([pattern])=>pattern.test(m.topic));
 const topic=meetingTopicKind(m);
 const subjects={
  LOCAL_EDUCATION:['A t’i shqyrtojmë bashkë nevojat e shkollave dhe të infrastrukturës?', 'T’i ndajmë në dy kërkesa. Cila prek më shumë banorë?', 'nxënësit dhe familjet që përfitojnë', 'listën e shkollave dhe punimeve sipas urgjencës'],
  EDUCATION:['Çka duhet të trajtojmë së pari në arsim?', 'Të fillojmë me shkollat ku mësimi po pengohet.', 'numrin e nxënësve që preken', 'listën e shkollave dhe nevojat e secilës'],
  LOCAL:['Si t’i renditim punimet në komunë?', 'Të nisemi nga lagjet ku mungojnë shërbimet bazë.', 'banorët që do të përfitojnë', 'planin e punimeve dhe koston për secilën lagje'],
  HEALTH:['Ku duhet ta përqendrojmë ndihmën për pacientët?', 'Së pari të shohim ku presin më gjatë pacientët.', 'kohën e pritjes dhe mungesat në staf', 'vlerësimin e kapacitetit të trajtimit'],
  ECONOMY:['Cilin kusht duhet të plotësojë propozimi ynë?', 'Ta krahasojmë përfitimin me koston për buxhetin.', 'koston dhe burimin e financimit', 'llogaritjen e kostos dhe të përfitimit'],
  SECURITY:['Si ta trajtojmë këtë çështje të sigurisë?', 'Ta shqyrtojmë bashkë me institucionet përgjegjëse.', 'rrezikun për qytetarët', 'vlerësimin e rrezikut'],
  DIPLOMACY:['Ku mund të bashkëpunojmë?', 'Të gjejmë një pikë ku pajtohen të dyja palët.', 'kushtet e secilës palë', 'propozimin me shkrim'],
  SERVICE:['A jeni të gatshëm ta shqyrtoni këtë kërkesë?', 'Po, ta shohim bashkë çka mund të zgjidhim.', 'personat e prekur dhe ndihmën që kërkojnë', 'kërkesën me shkrim']
 };
 const [question,start,check,document]=d.lawId
  ?['A do ta mbështesni këtë projektligj?', 'T’i shqyrtojmë bashkë nenet ku kemi dallime.', 'ndikimin e ndryshimeve të propozuara', 'tekstin e amendamenteve']
  :issue?.slice(1)||subjects[topic]||subjects.SERVICE;
 const option=(code,label,text)=>({code,label,text});
 function path(question,review,request,decline){
  return {question,options:[option('WORKSPACE','Shqyrtoje',review),option('DOCUMENTS','Kërko hollësi',request),option('DECLINE','Refuzo',decline)]};
 }
 return {question,opening:[
  option('COORDINATE','Bashkëpuno',start),
  option('VERIFY','Kërko sqarim','Para se të vendos, dua të di më shumë për '+check+'.'),
  option('PRIORITY','Vendos kufi','Mund të shqyrtojmë vetëm pjesën më urgjente.')
 ],paths:{
  COORDINATE:path('Dakord. A ta hapim tani dosjen?', 'Po, ta shqyrtojmë bashkë.', 'Së pari më dërgoni '+document+'.', 'Jo, nuk e mbështes propozimin në këtë formë.'),
  VERIFY:path('A t’i shohim të dhënat që kemi apo doni një raport të veçantë?', 'Le të shohim çfarë kemi në dosje.', 'Më duhet një raport që përfshin '+document+'.', 'Pa të dhëna të mjaftueshme, përgjigjja ime është jo.'),
  PRIORITY:path('Si ta përcaktojmë përparësinë?', 'Ta hapim dosjen dhe t’i krahasojmë nevojat.', 'Më sillni '+document+' dhe shënoni çka nuk mund të presë.', 'Nuk shoh arsye për trajtim me përparësi.')
 }};
}
