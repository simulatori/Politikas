/* Authored, single-sentence replies. Existing completed replies stay frozen. */
const SOCIAL_REPLY_BANK=Object.freeze({
 accession_leak:['Do ta sqarojmë publikisht natyrën e bashkëpunimit dhe përgjegjësinë e kësaj figure në ekip.','Duhej t’ju kishim informuar më herët; prezantimi do të shpjegojë çfarë është dakorduar.','Prapaskena nuk e zëvendëson programin; bashkëpunimi do të gjykohet nga përmbajtja e tij.'],
 accession:['Do ta prezantojmë ekspertizën e secilit anëtar dhe detyrën konkrete që merr në program.','Ekipi i ri duhet të dëgjojë qytetarët dhe ta kthejë përvojën e vet në propozime të dobishme.','Emrat tërheqin vëmendje, por ne do ta provojmë vlerën e ekipit me punë.'],
 economy:['Programi ynë ekonomik do të tregojë koston, burimin e financimit dhe përfitimin për punësimin.','E kuptoj sa rëndojnë çmimet; përparësi kanë të ardhurat e familjeve dhe vendet e punës.','Ekonomia nuk përmirësohet me slogane; le t’i krahasojmë propozimet dhe kostot e tyre.'],
 energy:['Për furnizimin me rrymë duhen afate të qarta për riparimet, importin dhe kapacitetet e reja.','Familjet meritojnë furnizim të qëndrueshëm dhe fatura që mund t’i përballojnë.','Deklaratat nuk e ndezin dritën; përgjegjësit duhet të tregojnë kur rikthehet furnizimi.'],
 education:['Propozimi ynë për arsimin do të lidhë kushtet në shkolla me aftësitë që kërkon tregu i punës.','Studentët dhe mësimdhënësit duhet të dëgjohen për kushtet, bursat dhe cilësinë e mësimit.','Diplomat nuk mjaftojnë nëse shkolla nuk jep aftësi; këtë duhet ta ndryshojë programi.'],
 health:['Për shëndetësinë kërkojmë afate për listat e pritjes, furnizimin me barna dhe personelin.','Askush nuk duhet të mbetet pa trajtim sepse nuk mund ta përballojë koston.','Pacientët presin trajtim, jo konferenca; le t’i masim shërbimet që marrin.'],
 water:['Për ujin duhen të dhëna të qarta për rrjedhjet në rrjet, riparimet dhe orarin e furnizimit.','E kuptoj sa e vështirë është dita pa ujë; kërkesat e lagjes duhen trajtuar me përparësi.','Premtimi nuk e mbush rezervuarin; kërkojmë plan riparimi dhe përgjegjësi të qartë.'],
 scandal:['Për këtë rast duhen dokumentet, hetim i pavarur dhe përgjegjësi për secilin që ka shkelur rregullat.','E kuptoj zhgënjimin tuaj; besimi kthehet vetëm me transparencë dhe llogaridhënie.','Asnjë emër partie nuk e zëvendëson provën; le të publikohen dokumentet e rastit.'],
 debate:['Në debat paraqitëm propozimin tonë; publiku mund ta gjykojë nga realizueshmëria dhe kostoja.','Kritikat nga studioja vlejnë kur na ndihmojnë t’u japim përgjigje shqetësimeve tuaja.','Duartrokitjet në studio kalojnë; propozimet mbeten për t’u kontrolluar.'],
 speech:['Fjalimi përcakton prioritetet tona; puna duhet të tregojë si ndiqet secili zotim.','E di se fjalët nuk mjaftojnë; shqetësimet tuaja duhet të mbeten në qendër të punës sonë.','Fjalimi mbaroi, por llogaridhënia sapo fillon.'],
 diplomacy:['Për marrëdhëniet ndërkombëtare duhen qëllime të qarta, koordinim dhe marrëveshje të zbatueshme.','Qytetarët meritojnë siguri dhe bashkëpunim që ua përmirëson jetën.','Fotografia nga takimi kalon; vlera shihet te marrëveshja dhe zbatimi i saj.'],
 community:['Propozimi për lagjen duhet të ketë përgjegjës, afat dhe kosto të publikuar.','Banorët e dinë më së miri çfarë mungon; kërkesat e tyre duhet ta udhëheqin propozimin.','Shiriti i përurimit nuk e zgjidh problemin; rëndësi ka nëse shërbimi funksionon.'],
 programme:['Do t’i sqarojmë hapat e programit dhe mënyrën si mund të kontrollohet secili propozim.','Po i dëgjojmë kërkesat tuaja që programi t’u përgjigjet problemeve të përditshme.','Mbështetja fitohet me propozime të dobishme, jo me premtime pa mbulesë.']
});
const SOCIAL_BOOST_PLANS=Object.freeze({NONE:{label:'Pa Boost · €0',costEUR:0,effect:1,reach:1,comments:3},MEDIUM:{label:'Boost i Mesëm · €500',costEUR:500,effect:1.25,reach:2,comments:4},LARGE:{label:'Kampanjë e Madhe · €1,500',costEUR:1500,effect:1.6,reach:4.5,comments:6}});
/* Historical public roles, not claims about current office or willingness to join. */
const FORMER_POLITICAL_PROFILES=[
 ['Ilir Deda','Ish-deputet · përvojë në politika publike',1.8,'Diplomaci','https://old.kuvendikosoves.org/?cid=3%2C158%2C1040&legid=6&secid=102'],
 ['Visar Ymeri','Ish-deputet · përvojë në përfaqësim politik',1.7,'Ekonomi','https://gjk-ks.org/wp-content/uploads/vendimet/gjkk_ko_47_16_srb.pdf'],
 ['Aida Dërguti','Ish-deputete · përvojë parlamentare',1.6,'Drejtësi','https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=13546'],
 ['Dukagjin Gorani','Ish-deputet · komunikim politik',1.5,'Media','https://www.assembly-kosova.org/eng/sessions/sessionvoting/?sessionActivityId=5'],
 ['Fisnik Ismaili','Ish-deputet · komunikim dhe mobilizim',1.4,'Media','https://www.assembly-kosova.org/eng/sessions/sessionvoting/?sessionActivityId=5'],
 ['Korab Sejdiu','Ish-deputet · përvojë juridike',1.5,'Drejtësi','https://www.assembly-kosova.org/shq/seancat/votimi/?sessionActivityId=4']
].map(r=>Object.freeze({id:'former:'+personIdentity(r[0]).replace(/ /g,'-'),name:r[0],role:r[1],group:'FORMER',support:r[2],specializimi:r[3],source:r[4],description:'Profil politik i dokumentuar historikisht; aderimi dhe ndikimi janë simulim.'}));
validateUniquePeople(FORMER_POLITICAL_PROFILES);
