/* Individually authored coverage of the existing world and societal case registries. */
const BROADCAST_SCENARIO_PROFILES={
 'CASE:FOOD':broadcastProfile('Ushqimi i kontaminuar','Kur dyshohet një ushqim i rrezikshëm, si do t’i mbroni konsumatorët?',[
 'Do të kërkoj njoftim të konsumatorëve dhe zëvendësim të ushqimit për familjet e prekura.',
 'Do të mbështes tërheqjen me prodhuesin dhe dyqanet, pa ndalur mallin që është verifikuar si i sigurt.',
 'Mbrojtja e emrit të kompanisë nuk mund të vendoset përpara shëndetit të konsumatorit.',
 'Do të kërkoj gjurmim të lotit, analiza të pavarura dhe tërheqje të produkteve të rrezikshme.']),
 'CASE:LIVESTOCK':broadcastProfile('Sëmundja e bagëtive','Si do ta ndalni përhapjen pa e lënë fermerin pa të ardhura?',[
 'Do të propozoj mbështetje për fermerët që humbin prodhimin gjatë kufizimeve veterinare.',
 'Do të kërkoj që veterinerët dhe fermerët të kenë udhëzime të njëjta për lëvizjen e kafshëve.',
 'Fshehja e sëmundjes për të ruajtur shitjen e sotme rrezikon të gjithë prodhimin nesër.',
 'Do të kërkoj testim, karantinë sipas rrezikut dhe vaksinim kur rekomandohet nga veterinerët.']),
 'CASE:SPECTRUM':broadcastProfile('Frekuencat dhe mbulimi','A do ta gjykoni ankandin vetëm nga paratë që sjell, apo edhe nga mbulimi që mungon?',[
 'Do të kërkoj që fshatrat pa lidhje të përfitojnë nga detyrimet e operatorit fitues.',
 'Do të mbështes kushte të diskutueshme publikisht me operatorët dhe përdoruesit para ankandit.',
 'Një çmim i lartë nuk është sukses nëse qytetari mbetet pa sinjal.',
 'Do të kërkoj detyrime mbulimi, afate ndërtimi dhe penalitete për mospërmbushjen e licencës.']),
 'CASE:ARCHIVES':broadcastProfile('Hapja e arkivave','Si do ta hapni arkivin pa e kthyer në mjet për shantazh politik?',[
 'Do të mbroj qasjen e qytetarëve në dokumentet që ndihmojnë zbardhjen e padrejtësive.',
 'Do të kërkoj shqyrtim të pavarur për mbrojtjen e viktimave dhe të dhënave personale.',
 'Publikimi selektiv për të goditur kundërshtarin nuk është transparencë.',
 'Do të kërkoj inventar të dokumenteve dhe rregulla të njëjta për deklasifikimin e tyre.']),
 'CASE:ARCHAEOLOGY':broadcastProfile('Zbulimi gjatë punimeve','Do ta ndalni rrugën për një zbulim arkeologjik apo do ta vazhdoni ndërtimin?',[
 'Do të kërkoj ruajtjen e zbulimit dhe zgjidhje të përkohshme për banorët që presin rrugën.',
 'Do të mbështes shqyrtimin e një traseje alternative me arkeologët dhe projektuesit.',
 'Nxitimi për inaugurim nuk e justifikon shkatërrimin e trashëgimisë.',
 'Do të kërkoj vlerësim arkeologjik me afat dhe përllogaritje të alternativave për projektin.']),
 'CASE:LAND_POOL':broadcastProfile('Bashkimi i parcelave','Si do t’i bashkoni parcelat pa i detyruar pronarët të heqin dorë nga toka?',[
 'Do të propozoj mbështetje për fermerët e vegjël që hyjnë vullnetarisht në bashkëpunim.',
 'Do të kërkoj ndërmjetësim për shkëmbime parcelash ose kooperativa me kushte të qarta.',
 'Prodhimi më i madh nuk është arsyetim për ta shtyrë pronarin në një marrëveshje të padrejtë.',
 'Do të kërkoj vlerësim të pavarur të parcelave dhe pëlqim të dokumentuar të pronarëve.']),
 'CASE:SUBSIDENCE':broadcastProfile('Fundosja pranë minierës','Kush ka përparësi kur nxjerrja në minierë rrezikon shtëpitë pranë saj?',[
 'Do të kërkoj strehim të sigurt për familjet që rrezikohen nga çarjet.',
 'Do të mbështes plan me banorët dhe operatorin për përforcim ose zhvendosje të drejtë.',
 'Fitimi i minierës nuk mund të vijë përpara sigurisë së lagjes.',
 'Do të kërkoj kontroll gjeologjik dhe ndalim të veprimtarisë aty ku rreziku nuk kontrollohet.']),
 'CASE:DATACENTER':broadcastProfile('Qendra e të dhënave','Si do ta pranoni një qendër të dhënash pa e rënduar furnizimin e banorëve me ujë dhe energji?',[
 'Do të kërkoj që banorët të mos paguajnë mungesat që krijon ngarkesa e re industriale.',
 'Do të propozoj investim të përbashkët në kapacitetet e nevojshme para zgjerimit.',
 'Etiketa digjitale nuk e përjashton kompaninë nga detyrimet ndaj mjedisit dhe komunitetit.',
 'Do të kërkoj kufij konsumi dhe kapacitet të verifikuar të furnizimit para lejes.']),
 'CASE:WASTE_IMPORT':broadcastProfile('Mbeturinat e rrezikshme të importuara','Pse duhet ta pranojë komuniteti një ngarkesë që rezulton e rrezikshme?',[
 'Do të kërkoj mbrojtje të banorëve dhe informim për rrezikun e ngarkesës.',
 'Do të mbështes kthimin te dërguesi ose trajtim nga operatorë të licencuar sipas ligjit.',
 'Asnjë marrëveshje tregtare nuk duhet ta kthejë vendin në deponi të fshehtë.',
 'Do të kërkoj izolim të ngarkesës, analiza dhe përcaktim të përgjegjësisë për shpenzimet.']),
 'CASE:UNIVERSITY':broadcastProfile('Universiteti pa akreditim','Si do t’i mbroni studentët nëse universiteti nuk i plotëson standardet?',[
 'Do të kërkoj rrugë transferimi që studentët të mos humbin studimet e kryera.',
 'Do të mbështes një afat korrigjimi të mbikëqyrur kur mangësitë mund të zgjidhen.',
 'Lidhjet e pronarit nuk duhet ta zëvendësojnë cilësinë që u është premtuar studentëve.',
 'Do të kërkoj vlerësim të pavarur të programeve dhe ndalim regjistrimesh kur standardet nuk përmbushen.']),
 'CASE:DEEPFAKE':broadcastProfile('Videoja e falsifikuar','Si do ta kundërshtoni një video të falsifikuar pa ushtruar presion ndaj medias?',[
 'Do të kërkoj që qytetarët të kenë qasje te materiali i plotë dhe shpjegimi i verifikueshëm.',
 'Do të mbështes verifikim nga ekspertë të pavarur dhe korrigjim nga redaksitë që e kanë shpërndarë.',
 'Falsifikimi duhet hetuar, por ai nuk më jep të drejtë t’i quaj armiq të gjithë gazetarët.',
 'Do të kërkoj analizë teknike të materialit, ruajtje të origjinalit dhe ndjekje të burimit.']),
 'CASE:SUBSIDY_FRAUD':broadcastProfile('Përfituesit e rremë të subvencioneve','Si do ta ndalni mashtrimin pa ua ndërprerë ndihmën bizneseve të ndershme?',[
 'Do të kërkoj ruajtjen e mbështetjes për punëtorët realë që varen nga programi.',
 'Do të propozoj kontroll të synuar dhe mundësi korrigjimi për gabimet që nuk janë mashtrim.',
 'Financuesi politik nuk duhet të shpëtojë nga verifikimi i përfitimit.',
 'Do të kërkoj krahasim të pagesave me punësimin e deklaruar dhe kthim të fondeve të përfituara padrejtësisht.']),
 'CASE:SUCCESSION':broadcastProfile('Biznesi pa pasues','Çfarë duhet bërë që largimi i pronarit të mos e mbyllë një kompani që funksionon?',[
 'Do të mbështes mundësinë që punëtorët ta marrin biznesin në kushte të përballueshme dhe transparente.',
 'Do të kërkoj ndërmjetësim për shitje ose bashkim që e ruan veprimtarinë.',
 'Mbështetja nuk duhet të shkojë për shpëtimin e pronarit duke harruar punëtorët.',
 'Do të kërkoj vlerësim të qëndrueshmërisë dhe plan kalimi të pronësisë pa garanci të pakufizuara publike.']),
 'CASE:LANDFILL':broadcastProfile('Deponia e përbashkët','Si do të kompensohet komuna që e mban barrën e mbeturinave të rajonit?',[
 'Do të kërkoj mbrojtje të shëndetit dhe kushteve të jetesës për banorët pranë deponisë.',
 'Do të propozoj marrëveshje mes komunave për tarifa dhe kompensim të drejtë.',
 'Komuna pritëse nuk mund të trajtohet si vend ku të tjerët e lënë problemin e tyre.',
 'Do të kërkoj matje të ndikimit mjedisor dhe ndarje të kostove sipas përdorimit real.']),
 'CASE:RETAIL_PAY':broadcastProfile('Pagesat e vonuara ndaj fermerëve','Si do ta mbroni fermerin që e ka dorëzuar prodhimin por nuk po paguhet?',[
 'Do të kërkoj përparësi shlyerjeje për prodhuesit e vegjël që varen nga ajo pagesë.',
 'Do të mbështes ndërmjetësim për plan pagese mes shitësit dhe fermerëve.',
 'Supermarketi nuk duhet ta financojë zgjerimin e vet duke mbajtur peng pagesën e fermerit.',
 'Do të kërkoj afate kontraktuale të zbatueshme dhe trajtim të ankesave për pagesat e vonuara.']),
 'CASE:SEASONAL':broadcastProfile('Ekonomia jashtë sezonit','Si do të jetojnë punëtorët kur sezoni turistik përfundon?',[
 'Do të propozoj mundësi trajnimi dhe pune për punëtorët që mbeten pa të ardhura jashtë sezonit.',
 'Do të kërkoj aktivitete gjatë vitit dhe lidhje transporti me qendrat e punësimit.',
 'Suksesi i turizmit nuk mund të matet vetëm nga fundjavat e mbushura.',
 'Do të kërkoj plan ekonomik që shpërndan kërkesën dhe mbështet veprimtari alternative.']),
 'CASE:HEAT':broadcastProfile('Ngrohja nga fabrika','A mund të ngrohet lagjja nga fabrika pa u bërë e varur nga një operator i vetëm?',[
 'Do të kërkoj çmim të përballueshëm dhe mbrojtje për familjet që lidhen me ngrohjen.',
 'Do të mbështes marrëveshje me operatorin dhe banorët për vazhdimësi të furnizimit.',
 'Një burim i lirë sot nuk duhet të bëhet monopol që e mban lagjen peng nesër.',
 'Do të kërkoj kontroll teknik, burim rezervë dhe përgjegjësi të qarta për mirëmbajtjen e rrjetit.']),
 'CASE:BROWNFIELD':broadcastProfile('Toka industriale e ndotur','Kush duhet ta paguajë pastrimin e një toke të ndotur para përdorimit të ri?',[
 'Do të kërkoj që shëndeti i banorëve të mbrohet përpara çdo shitjeje ose ndërtimi.',
 'Do të mbështes marrëveshje për ndarjen e kostos sipas përgjegjësisë dhe përfitimit.',
 'Ndotësi nuk duhet ta shesë problemin dhe t’ia lërë faturën qytetarit.',
 'Do të kërkoj analiza të pavarura dhe pastrim të verifikuar para ndryshimit të përdorimit.']),
 'CASE:DEPOSIT':broadcastProfile('Kthimi i ambalazheve','Si do të funksionojë kthimi i shisheve edhe për njerëzit që jetojnë larg pikave të mëdha tregtare?',[
 'Do të kërkoj pika kthimi të qasshme dhe rimbursim të kuptueshëm për konsumatorët.',
 'Do të propozoj marrëveshje me dyqanet për grumbullim pa e rënduar biznesin e vogël.',
 'Skema nuk duhet të kthehet në tarifë që qytetari e paguan por nuk arrin ta marrë mbrapsht.',
 'Do të kërkoj gjurmim të depozitave dhe kontroll të ambalazheve që hyjnë në skemë.']),
 'CASE:IDENTITY':broadcastProfile('Identitetet e komprometuara','Çfarë mbrojtjeje merr qytetari kur dikush përdor identitetin e tij digjital?',[
 'Do të kërkoj ndihmë të menjëhershme për viktimat që duhet të bllokojnë kërkesat e rreme.',
 'Do të mbështes shërbim të përkohshëm jashtë sistemit për rastet që nuk mund të presin.',
 'Qytetari nuk duhet të dëshmojë pafund pafajësinë për një dobësi të sistemit shtetëror.',
 'Do të kërkoj bllokim të kredencialeve të prekura dhe verifikim të sigurt përpara riaktivizimit.']),
 'CASE:EVACUATION':broadcastProfile('Qytetarët e bllokuar jashtë','Si do t’i ktheni qytetarët e bllokuar pa i ekspozuar ndaj një rreziku tjetër?',[
 'Do të kërkoj ndihmë për strehim dhe kontakt me familjet për qytetarët e prekur.',
 'Do të mbështes bashkëpunim konsullor dhe rrugë kthimi me vendet partnere.',
 'Ndihma konsullore nuk mund të ndahet sipas njohjeve politike.',
 'Do të kërkoj regjistrim të shtetasve dhe plan kthimi sipas rrezikut e mundësive të sigurta.']),
 'CASE:INVASIVE':broadcastProfile('Dëmtuesi i të korrave','Si do të kufizohet dëmi pa e rënduar fermerin me masa të pakontrolluara?',[
 'Do të propozoj mbështetje për fermerët që humbin prodhimin nga kufizimet e nevojshme.',
 'Do të kërkoj udhëzime të përbashkëta nga agronomët dhe përfaqësuesit e fermerëve.',
 'Fshehja e dëmtuesit për të ruajtur shitjen rrezikon të korrat e të gjithë rajonit.',
 'Do të kërkoj kontroll në terren dhe trajtim të synuar sipas përhapjes së verifikuar.']),
 'CASE:FX':broadcastProfile('Furnizimi dhe kursi valutor','Kush e përballon ndryshimin e kursit kur furnizimi kontraktohet në monedhë tjetër?',[
 'Do të kërkoj që mallrat bazë të mos mungojnë për shkak të një rreziku të lënë pa menaxhuar.',
 'Do të mbështes rinegocim të kushteve dhe ndarje të rrezikut me furnizuesin.',
 'Humbja nga një kontratë e dobët nuk duhet t’i dorëzohet automatikisht publikut.',
 'Do të kërkoj krahasim të ofertave dhe kufizim të ekspozimit valutor para porosive të reja.']),
 'CASE:EXPORT_COVER':broadcastProfile('Rreziku i mospagesës së eksportit','Si do t’i mbështesni eksportuesit pa garantuar çdo humbje të një marrëveshjeje private?',[
 'Do të propozoj qasje në sigurim për prodhuesit e vegjël që nuk e përballojnë vetëm rrezikun.',
 'Do të kërkoj verifikim të blerësit me bankat dhe partnerët tregtarë.',
 'Pronari nuk mund ta marrë fitimin privat dhe ta quajë çdo humbje detyrim të shtetit.',
 'Do të kërkoj mbulim të kufizuar sipas rrezikut dhe pjesëmarrje të eksportuesit në humbje.']),
 'CASE:PRODUCT_RECALL':broadcastProfile('Pajisjet e rrezikshme','Çfarë bëni nëse një pajisje e shitur rezulton e pasigurt?',[
 'Do të kërkoj njoftim të blerësve dhe zëvendësim ose kthim të produktit të rrezikshëm.',
 'Do të mbështes tërheqje të organizuar me dyqanet dhe prodhuesin.',
 'Mbrojtja e markës nuk mund të vijë përpara sigurisë së përdoruesit.',
 'Do të kërkoj testim të pavarur dhe gjurmim të serive që duhet të hiqen nga tregu.']),
 'CASE:WEATHER':broadcastProfile('Paralajmërimi i stuhive','Çfarë vlere ka një alarm nëse njerëzit nuk dinë si të reagojnë?',[
 'Do të kërkoj paralajmërime të kuptueshme dhe ndihmë për banorët që nuk mund të largohen vetë.',
 'Do të mbështes ushtrime me komunat dhe shërbimet e emergjencës përpara stuhive.',
 'Blerja e sensorëve nuk është gatishmëri nëse askush nuk e ndjek sinjalin.',
 'Do të kërkoj mirëmbajtje të stacioneve dhe përgjegjës për çdo hap të reagimit.']),
 'CASE:DIASPORA_MATCH':broadcastProfile('Bashkëfinancimi nga mërgata','Si do t’i bindni donatorët se kontributi i tyre nuk humbet në një projekt të vonuar?',[
 'Do të kërkoj që banorët dhe donatorët ta shohin punën për të cilën kanë kontribuar.',
 'Do të mbështes marrëveshje me donatorët mbi fazat e punës dhe mënyrën e kontrollit.',
 'Mirënjohja për mërgatën nuk e zëvendëson llogarinë për përdorimin e parave.',
 'Do të kërkoj verifikim të progresit përpara çdo kësti të bashkëfinancimit.']),
 'CASE:BATTERY':broadcastProfile('Ruajtja e energjisë','Si do ta përdorni baterinë pa e paraqitur ruajtjen si prodhim të ri energjie?',[
 'Do të kërkoj që rezerva të ndihmojë shërbimet jetike gjatë ndërprerjeve.',
 'Do të propozoj rregulla përdorimi mes operatorit të rrjetit dhe furnizuesve.',
 'Një bateri nuk e zëvendëson mungesën e prodhimit vetëm sepse tingëllon si investim modern.',
 'Do të kërkoj plan karikimi dhe shkarkimi sipas rezervës reale dhe humbjeve të ruajtjes.']),
 'CASE:WAITING_LIST':broadcastProfile('Radha e operacioneve','Si do të shkurtohet pritja pa e kaluar përpara pacientin me lidhje?',[
 'Do të kërkoj përparësi për rastet që rrezikojnë përkeqësim gjatë pritjes.',
 'Do të mbështes përdorim të përbashkët të kapaciteteve kirurgjike mes spitaleve.',
 'Numri i telefonit të një politikani nuk duhet të jetë kriter për operacion.',
 'Do të kërkoj renditje sipas nevojës mjekësore dhe gjurmim të ndryshimeve në listë.']),
 'CASE:SCHOOL_REBALANCE':broadcastProfile('Shpërndarja e nxënësve','Si do ta ulni mbingarkesën pa i dërguar fëmijët në udhëtime të pasigurta?',[
 'Do të kërkoj transport të sigurt dhe mbështetje për familjet që preken nga zhvendosja.',
 'Do të propozoj konsultim me prindërit dhe shkollat për ndarjen e kapaciteteve.',
 'Nuk mund të mbrohet një objekt bosh duke i lënë fëmijët e lagjes tjetër në klasa të mbushura.',
 'Do të kërkoj riorganizim sipas regjistrimeve reale dhe kohës së udhëtimit.']),
 'CASE:OPEN_DATA':broadcastProfile('Hapja e të dhënave','Si do të hapen të dhënat për bizneset pa cenuar privatësinë e qytetarëve?',[
 'Do të kërkoj që të dhënat publike të hapin mundësi të barabarta edhe për ndërmarrjet e vogla.',
 'Do të mbështes konsultim me përdoruesit dhe mbrojtësit e privatësisë para publikimit.',
 'Transparenca nuk është arsyetim për t’i ekspozuar të dhënat personale.',
 'Do të kërkoj anonimizim dhe kontroll të rrezikut të identifikimit para hapjes së të dhënave.']),
 'CASE:SYMBIOSIS':broadcastProfile('Mbetja si lëndë e parë','Si do të siguroheni që bashkëpunimi mes fabrikave të jetë i qëndrueshëm dhe i sigurt?',[
 'Do të kërkoj që përfitimi ekonomik të mos vijë me ndotje të re për banorët.',
 'Do të mbështes marrëveshje furnizimi që përcakton cilësinë dhe përgjegjësinë e të dy operatorëve.',
 'Emri i ekonomisë qarkore nuk e bën të sigurt një mbetje të pakontrolluar.',
 'Do të kërkoj testim të materialit dhe plan alternativ kur njëra fabrikë ndalon punën.']),
 'CASE:ORIGIN':broadcastProfile('Prejardhja e produktit','Si do ta mbroni emrin e produktit vendor pa e kthyer në privilegj për pak prodhues?',[
 'Do të kërkoj qasje në skemë edhe për prodhuesit e vegjël që i plotësojnë kushtet.',
 'Do të mbështes marrëveshje mes prodhuesve mbi standardin dhe përdorimin e emrit.',
 'Simboli vendor nuk duhet të shitet si garanci cilësie pa kontroll.',
 'Do të kërkoj gjurmim të prejardhjes dhe verifikim të standardit para përdorimit të etiketës.']),
 'CASE:FIRST_BUY':broadcastProfile('Shteti si klient i parë','Si do ta provoni një zgjidhje vendore pa e kthyer blerjen publike në favor për një kompani?',[
 'Do të kërkoj që prova të zgjidhë një nevojë reale të qytetarëve.',
 'Do të mbështes provë të kufizuar me vlerësim të pavarur para zgjerimit.',
 'Mbështetja e prodhimit vendor nuk e justifikon blerjen e një zgjidhjeje që nuk punon.',
 'Do të kërkoj kritere rezultati dhe mundësi ndalimi të kontratës nëse prova dështon.']),
 'CASE:PARTICIPATORY':broadcastProfile('Buxheti i votuar nga banorët','A do ta respektoni zgjedhjen e lagjeve edhe nëse nuk është projekti juaj i preferuar?',[
 'Do të mbroj pjesëmarrjen e lagjeve që zakonisht mbeten pa ndikim në investime.',
 'Do të kërkoj diskutim publik të propozimeve përpara votimit të banorëve.',
 'Konsultimi është mashtrim nëse rezultati hidhet poshtë sapo nuk i pëlqen drejtuesit.',
 'Do të kërkoj kontroll të realizueshmërisë para votimit dhe ndjekje të zbatimit pas tij.']),
 'CASE:JOINT_BRIDGE':broadcastProfile('Lidhja mes komunave','Si do të ndahet përgjegjësia për një lidhje që u shërben dy komunave?',[
 'Do të kërkoj që qasja e banorëve të mos bllokohet nga mosmarrëveshja politike mes komunave.',
 'Do të mbështes marrëveshje për kontributet dhe mirëmbajtjen sipas përdorimit të lidhjes.',
 'Asnjë kryetar nuk duhet ta mbajë projektin peng për të marrë i vetëm meritat.',
 'Do të kërkoj kontroll të projektit dhe një përgjegjës të qartë për secilën fazë të punës.']),
 'CASE:INTERNET_BACKUP':broadcastProfile('Ndërprerja e internetit','Si do të vazhdojnë shërbimet kur lidhja kryesore nuk punon?',[
 'Do të kërkoj kanal të përkohshëm për qytetarët që kanë kërkesa urgjente.',
 'Do të mbështes lidhje rezervë me operatorë të ndryshëm dhe plan kalimi të shërbimit.',
 'Mungesa e internetit nuk duhet të shërbejë si arsyetim për t’i humbur kërkesat e qytetarëve.',
 'Do të kërkoj aktivizim të rrugës rezervë dhe testim të vazhdimësisë për shërbimet kritike.']),
 'CASE:PATENT_DISPUTE':broadcastProfile('Patenta që bllokon prodhimin','Si do ta ruani prodhimin pa e shkelur të drejtën mbi patentën?',[
 'Do të kërkoj mbrojtje për punëtorët që rrezikojnë të mbeten pa punë gjatë mosmarrëveshjes.',
 'Do të mbështes negociata për licencim ose zgjidhje teknike që shmang cenimin e patentës.',
 'Nuk duhet të premtohet mbrojtje politike për një shkelje që mund ta bllokojë të gjithë eksportin.',
 'Do të kërkoj vlerësim juridik dhe krahasim të kostos së licencimit me ridizajnimin.']),
 'CASE:SHORT_LETS':broadcastProfile('Qiratë turistike','Si do të mbrohen banorët kur shtëpitë e lagjes kthehen në qira të shkurtra turistike?',[
 'Do të propozoj mbështetje për familjet që po humbin mundësinë e banimit afatgjatë.',
 'Do të kërkoj rregulla të diskutuara me banorët dhe operatorët turistikë.',
 'Suksesi i turizmit nuk duhet ta zbrazë qytetin nga njerëzit që jetojnë aty.',
 'Do të kërkoj regjistrim të veprimtarisë dhe kufizime të arsyetuara në zonat me presion banimi.']),
 'CASE:PENSION_INVEST':broadcastProfile('Investimi i kursimeve pensionale','Kush e mbron kursimtarin kur fondi pensional investon në kompani vendore?',[
 'Do të kërkoj që interesi i pensionistit të vijë përpara dëshirës për të promovuar një kompani.',
 'Do të mbështes vendimmarrje profesionale me mbikëqyrje të pavarur nga politika.',
 'Kursimet pensionale nuk janë fond për shpëtimin e bizneseve me lidhje politike.',
 'Do të kërkoj shpërndarje të rrezikut dhe vlerësim të investimit sipas interesit të kursimtarëve.']),
 'CASE:BLOOD':broadcastProfile('Rezervat e gjakut','Si do të sigurohet gjaku për pacientët që nuk mund të presin?',[
 'Do të kërkoj fushatë dhurimi të sigurt dhe informim të qartë për nevojat urgjente.',
 'Do të mbështes ndarjen e rezervave mes spitaleve sipas nevojës mjekësore.',
 'Mungesa e rezervës nuk duhet të mbulohet duke ua kaluar familjeve gjithë barrën e sigurimit të gjakut.',
 'Do të kërkoj kontroll të grupeve dhe skadencës, me shpërndarje që shmang humbjen e njësive.']),
 'CASE:WORKING_CAPITAL':broadcastProfile('Financimi i porosisë','Si do të ndihmohet kompania që ka porosi por nuk arrin ta financojë prodhimin?',[
 'Do të kërkoj ruajtjen e punësimit në kompanitë që kanë kërkesë të verifikueshme.',
 'Do të mbështes ndërmjetësim me bankat për financim që përshtatet me afatin e porosisë.',
 'Një porosi në letër nuk duhet të përdoret si arsyetim për garanci publike pa kontroll.',
 'Do të kërkoj verifikim të blerësit dhe plan shlyerjeje përpara çdo mbështetjeje të kredisë.']),
 'CASE:ON_DEMAND':broadcastProfile('Transporti sipas kërkesës','Si do të marrin transport edhe banorët që nuk përdorin aplikacione?',[
 'Do të kërkoj rezervim telefonik dhe shërbim për banorët e moshuar ose me kufizime lëvizjeje.',
 'Do të mbështes marrëveshje me komunën për orare minimale që plotësohen sipas nevojës.',
 'Modernizimi nuk duhet ta lërë jashtë banorin që nuk ka telefon të mençur.',
 'Do të kërkoj provë të kufizuar me flotën ekzistuese dhe matje të kërkesës reale.']),
 'CASE:CRISIS_DRILL':broadcastProfile('Ushtrimi i emergjencës','Çfarë do të ndryshojë pas ushtrimit dhe jo vetëm në fotografinë e përbashkët?',[
 'Do të kërkoj që udhëzimet të arrijnë edhe te banorët që kanë nevojë për ndihmë në evakuim.',
 'Do të mbështes provë të përbashkët mes shërbimeve që duhet të punojnë bashkë gjatë krizës.',
 'Një ushtrim pa korrigjimin e gabimeve është ceremoni, jo gatishmëri.',
 'Do të kërkoj detyra korrigjimi me përgjegjës dhe provë të re për mangësitë e gjetura.']),
 'CASE:FILM':broadcastProfile('Prodhimi filmik','Si do të përfitojnë profesionistët vendas nga mbështetja e prodhimeve filmike?',[
 'Do të propozoj mundësi pune dhe trajnimi për të rinjtë që hyjnë në prodhim filmik.',
 'Do të mbështes partneritete që lidhin ekipet vendore me prodhues ndërkombëtarë.',
 'Mbështetja kulturore nuk duhet të ndahet sipas afërsisë me pushtetin.',
 'Do të kërkoj kritere të hapura financimi dhe verifikim të punës së realizuar këtu.']),
 'CASE:SEEDBANK':broadcastProfile('Ruajtja e farërave vendore','Pse duhet të ruajmë farërat vendore edhe kur përfitimi nuk duket menjëherë?',[
 'Do të kërkoj qasje për fermerët e vegjël te varietetet që u përshtaten kushteve të tyre.',
 'Do të mbështes bashkëpunimin mes fermerëve dhe instituteve për ruajtjen e farërave.',
 'Varësia nga një furnizues i vetëm nuk duhet të shitet si zgjidhje pa rrezik.',
 'Do të kërkoj testim të cilësisë dhe kushte ruajtjeje që e mbajnë farën të përdorshme.']),
 'CASE:QUALIFICATIONS':broadcastProfile('Njohja e kualifikimeve','Si do t’i njihni aftësitë profesionale pa ulur standardin e shërbimit?',[
 'Do të kërkoj rrugë të qartë për profesionistët që presin njohjen e përvojës së tyre.',
 'Do të mbështes vlerësim me shoqatat profesionale dhe mundësi plotësimi të mangësive.',
 'Një diplomë nuk duhet të mbetet peng i zyrës vetëm sepse është marrë jashtë vendit.',
 'Do të kërkoj verifikim të kualifikimit dhe provë profesionale kur ka dallime të rëndësishme.']),
 'CASE:AIRCARGO':broadcastProfile('Eksporti që kërkon ftohje','Si do të mbrohet cilësia e produktit deri te blerësi i huaj?',[
 'Do të kërkoj qasje në shërbim edhe për prodhuesit e vegjël që nuk mbushin vetë një ngarkesë.',
 'Do të mbështes lidhjen e prodhuesve me operatorët e magazinimit dhe transportit ajror.',
 'Një reklamë për eksport nuk e shpëton mallin që prishet para mbërritjes.',
 'Do të kërkoj kontroll të temperaturës dhe gjurmim të ngarkesës në çdo pikë të transportit.']),
 'CASE:JOINT_MEDICINE':broadcastProfile('Blerja e përbashkët e barnave','A do ta ulë blerja e përbashkët çmimin pa shtuar rrezikun e mungesave?',[
 'Do të kërkoj përparësi për barnat që pacientët po detyrohen t’i blejnë vetë.',
 'Do të mbështes marrëveshje mes spitaleve për nevoja dhe rezerva të përbashkëta.',
 'Kursimi nuk është sukses nëse furnizuesi i vetëm dështon dhe pacienti mbetet pa trajtim.',
 'Do të kërkoj parashikim të konsumit dhe furnizues alternativë për barnat thelbësore.']),
 'CASE:HEATWAVE':broadcastProfile('Mbrojtja gjatë vapës','Si do t’i mbroni njerëzit që nuk mund ta përballojnë vapën në shtëpi?',[
 'Do të kërkoj qendra të qasshme freskimi dhe ndihmë për të moshuarit që jetojnë vetëm.',
 'Do të mbështes bashkëpunim me komunat dhe shërbimet shëndetësore për kontrolle në terren.',
 'Një këshillë për të qëndruar brenda nuk i ndihmon atij që banon në kushte të papërshtatshme.',
 'Do të kërkoj përcaktim të zonave me rrezik dhe hapje të qendrave sipas paralajmërimit të motit.']),
 'CASE:POSTAL':broadcastProfile('Shërbimi postar rural','Si do ta mbani shërbimin në fshat kur ai nuk sjell fitim si në qytet?',[
 'Do të kërkoj që banorët të kenë qasje të rregullt për dërgesat dhe dokumentet e nevojshme.',
 'Do të mbështes pika të përbashkëta shërbimi me komunat dhe operatorët lokalë.',
 'Adresa në fshat nuk duhet të nënkuptojë se qytetari meriton më pak shërbim.',
 'Do të kërkoj orar minimal të garantuar dhe ndjekje të dërgesave në zonat rurale.']),
 'CASE:MATERIAL_PASSPORT':broadcastProfile('Materialet e ndërtesave','Si do ta dimë çfarë materialesh kemi përdorur kur ndërtesa ka nevojë për riparim?',[
 'Do të kërkoj që siguria e banorëve të mos varet nga dokumentet që vetëm ndërtuesi i mban.',
 'Do të mbështes marrëveshje me projektuesit për dokumentim të kuptueshëm të materialeve.',
 'Dokumentacioni i bukur nuk e zëvendëson kontrollin në kantier.',
 'Do të kërkoj regjistër të materialeve dhe verifikim të tyre në pranimin teknik.']),
 'CASE:ARTEFACT_RETURN':broadcastProfile('Kthimi i trashëgimisë','Si do t’i ktheni artefaktet dhe si do t’i ruani pasi të mbërrijnë?',[
 'Do të kërkoj që trashëgimia e kthyer të bëhet e qasshme për qytetarët dhe nxënësit.',
 'Do të mbështes bashkëpunim diplomatik dhe muzeor për provat e prejardhjes.',
 'Kthimi nuk duhet të shndërrohet vetëm në ceremoni politike pa kujdes për ruajtjen.',
 'Do të kërkoj dokumentim të pronësisë dhe kushte konservimi para transportit.']),
 'CASE:ARBITRATION_HUB':broadcastProfile('Arbitrazhi ndërkombëtar','Pse duhet t’i besojnë palët një qendre arbitrazhi të ngritur këtu?',[
 'Do të kërkoj qasje të kuptueshme për bizneset vendore që nuk përballojnë procese të gjata.',
 'Do të mbështes profesionistë të pavarur dhe bashkëpunim me institucione të njohura arbitrazhi.',
 'Qendra nuk mund të shërbejë si rrugë për t’i mbrojtur kontratat e miqve të pushtetit.',
 'Do të kërkoj rregulla të hapura, deklarim të konfliktit të interesit dhe zbatim të vendimeve sipas ligjit.']),
 'CASE:FUTURE_GENERATIONS':broadcastProfile('Brezi që ende nuk voton','Kush e përfaqëson interesin e brezit që do t’i paguajë vendimet e sotme?',[
 'Do të kërkoj që arsimi dhe mjedisi i fëmijëve të mbrohen nga kursimet afatshkurtra.',
 'Do të mbështes dëgjim të të rinjve dhe vlerësim të pavarur të ndikimit afatgjatë.',
 'Fitimi i zgjedhjeve të ardhshme nuk e justifikon një barrë të fshehur për brezin tjetër.',
 'Do të kërkoj publikim të detyrimeve dhe kostove të mirëmbajtjes për vendimet afatgjata.']),
 'CASE:DISTRIBUTED_SOLAR':broadcastProfile('Panelet mbi kulme','Si do t’i lidhni panelet e familjeve pa e mbingarkuar rrjetin?',[
 'Do të propozoj qasje edhe për familjet që nuk e përballojnë të vetme investimin fillestar.',
 'Do të kërkoj rregulla të qarta lidhjeje mes familjeve, operatorit dhe furnizuesve.',
 'Premtimi për energji të pastër nuk e justifikon shitjen e pajisjeve që rrjeti nuk i pranon.',
 'Do të kërkoj vlerësim të kapacitetit lokal dhe përforcim të rrjetit para lidhjeve të reja.']),
 'CASE:RIGHT_REPAIR':broadcastProfile('E drejta për riparim','Si do ta mbroni konsumatorin që detyrohet të blejë pajisje të re për një defekt të vogël?',[
 'Do të kërkoj qasje të përballueshme në pjesë këmbimi dhe informacion për riparimin.',
 'Do të mbështes standarde me prodhuesit dhe serviset për riparim të sigurt.',
 'Një model biznesi nuk duhet ta detyrojë qytetarin të hedhë një pajisje që mund të rregullohet.',
 'Do të kërkoj afate furnizimi për pjesët dhe udhëzime teknike për riparuesit e kualifikuar.']),
 'CASE:COOP_HOUSING':broadcastProfile('Banimi përmes kooperativës','Si do t’i mbroni anëtarët e kooperativës nga kostot dhe premtimet e fshehura?',[
 'Do të kërkoj kushte që e bëjnë banimin të arritshëm për familjet pa pronë.',
 'Do të mbështes marrëveshje ku anëtarët kontrollojnë vendimet dhe detyrimet e kooperativës.',
 'Emri bashkëpunues nuk duhet të përdoret për t’ua kaluar anëtarëve rrezikun e një ndërtuesi.',
 'Do të kërkoj transparencë të kostos dhe verifikim të pronës e lejeve para kontributeve.']),
 'CASE:FOOD_RESCUE':broadcastProfile('Ushqimi i pashitur','Si do të mbërrijë ushqimi i pashitur te familjet pa rrezikuar sigurinë e tyre?',[
 'Do të kërkoj shpërndarje me dinjitet për familjet që kanë nevojë për ushqim.',
 'Do të mbështes marrëveshje mes dyqaneve dhe organizatave që kanë kapacitet shpërndarjeje.',
 'Ndihma nuk mund të përdoret si rrugë për të hequr qafe ushqimin e pasigurt.',
 'Do të kërkoj kontroll të skadencës dhe ruajtje të temperaturës gjatë grumbullimit e shpërndarjes.']),
 'CASE:ALGORITHM':broadcastProfile('Vendimi nga algoritmi','Kujt i ankohet qytetari kur një algoritëm shtetëror merr një vendim të gabuar?',[
 'Do të kërkoj mundësi rishikimi njerëzor për qytetarin që përjashtohet nga një shërbim.',
 'Do të mbështes dëgjim të grupeve të prekura përpara përdorimit të algoritmit.',
 'Institucioni nuk mund ta fshehë përgjegjësinë pas fjalisë se kështu vendosi sistemi.',
 'Do të kërkoj testim për diskriminim dhe gjurmë të kontrollueshme të vendimeve automatike.']),
 'CASE:LIBRARY_TOOLS':broadcastProfile('Pajisjet që huazohen','Si do të funksionojë huazimi i pajisjeve publike pa humbje dhe favorizim?',[
 'Do të kërkoj qasje për banorët që nuk e përballojnë blerjen e pajisjeve që u duhen rrallë.',
 'Do të mbështes orare të qarta dhe bashkëpunim me komunitetin për përdorimin e hapësirës.',
 'Pajisja publike nuk duhet të përfundojë si pronë e përhershme e një miku të institucionit.',
 'Do të kërkoj regjistër huazimi, mirëmbajtje dhe përgjegjësi të përcaktuara për dëmtimet.']),
 'CASE:GEOTHERMAL':broadcastProfile('Eksplorimi gjeotermal','Si do ta provoni burimin pa premtuar ngrohje që ende nuk është gjetur?',[
 'Do të kërkoj që nevojat e familjeve për ngrohje të mbeten prioritet edhe gjatë kërkimit.',
 'Do të mbështes bashkëpunim me ekspertë dhe informim të banorëve për punimet.',
 'Një mundësi nën tokë nuk duhet të shitet si sukses i përfunduar në sipërfaqe.',
 'Do të kërkoj kërkim me faza dhe vendim për vazhdim vetëm pas rezultateve të verifikuara.']),
 'CASE:DEBT_SWAP':broadcastProfile('Borxhi dhe mbrojtja e natyrës','Çfarë kushtesh do të pranoni që një marrëveshje borxhi ta mbrojë realisht natyrën?',[
 'Do të kërkoj që komunitetet pranë zonave të mbrojtura të përfitojnë nga programi.',
 'Do të mbështes marrëveshje të hapur me kreditorët dhe përfaqësuesit e mjedisit.',
 'Emri i gjelbër nuk duhet të mbulojë një detyrim më të shtrenjtë ose më pak transparent.',
 'Do të kërkoj krahasim të kostos së borxhit dhe verifikim të detyrimeve mjedisore.']),
 'CASE:DISCONNECT':broadcastProfile('Puna pas orarit','Si do të mbrohet punëtori që nuk guxon ta fikë telefonin pas punës?',[
 'Do të kërkoj të drejtë për pushim pa ndëshkim në pagë apo në vendin e punës.',
 'Do të mbështes marrëveshje me punëdhënësit për përjashtimet reale të shërbimeve urgjente.',
 'Fleksibiliteti nuk mund të jetë emër tjetër për punë të papaguar pa fund.',
 'Do të kërkoj rregulla për kontaktin jashtë orarit dhe trajtim të ankesave pa hakmarrje ndaj punëtorit.']),
 'SOCIETY:HORIZON':broadcastProfile('Rezultatet që kërkojnë kohë','Si do ta bindni publikun për një politikë që nuk jep rezultat menjëherë?',[
 'Do të kërkoj mbështetje për njerëzit që presin përfitimin dhe nuk mund ta përballojnë vetëm pritjen.',
 'Do të mbështes hapa të ndërmjetëm që qytetarët mund t’i ndjekin gjatë zbatimit.',
 'Rezultati i vonuar nuk duhet të përdoret si arsyetim për të mos dhënë kurrë llogari.',
 'Do të kërkoj tregues të ndërmjetëm dhe vlerësim nëse programi duhet vazhduar apo korrigjuar.']),
 'SOCIETY:ANCHOR':broadcastProfile('Punëdhënësi dominues','Nëse një qytet varet nga një kompani, sa larg duhet të shkojë shteti për ta mbajtur hapur?',[
 'Do të kërkoj mbrojtje për punëtorët dhe familjet që rrezikojnë humbjen e të ardhurave.',
 'Do të mbështes plan kalimi me kompaninë dhe komunën për të ruajtur veprimtarinë e qëndrueshme.',
 'Varësia e qytetit nuk duhet t’i japë pronarit të drejtë të kërkojë shpëtim pa kushte.',
 'Do të kërkoj vlerësim të kompanisë dhe të alternativave të punësimit para mbështetjes publike.']),
 'SOCIETY:REPUTATION':broadcastProfile('Rekomandimet dhe besimi','Si do ta përdorni një rekomandim pa e kthyer njohjen personale në favor?',[
 'Do të kërkoj mundësi të barabarta për njerëzit që nuk kanë dikë të njohur në institucion.',
 'Do të mbështes deklarimin e lidhjeve dhe shqyrtim nga persona që nuk janë të përfshirë.',
 'Një rekomandim nuk duhet ta zëvendësojë provën e aftësisë apo kontrollin e interesit.',
 'Do të kërkoj verifikim të informacionit dhe kritere të njëjta për të gjithë kandidatët.']),
 'SOCIETY:URBAN':broadcastProfile('Qyteti që rritet shpejt','Si do ta përballojë qyteti rritjen pa ua shtrenjtuar banorëve jetën dhe lëvizjen?',[
 'Do të propozoj banim të përballueshëm dhe mbrojtje për familjet që rrezikojnë largimin.',
 'Do të kërkoj plan të përbashkët për transportin, banimin dhe shërbimet e lagjeve.',
 'Suksesi nuk mund të matet vetëm nga ndërtesat e reja dhe çmimet më të larta.',
 'Do të kërkoj kapacitet shërbimesh dhe transporti përpara zgjerimit të mëtejshëm urban.']),
 'SOCIETY:TURNOUT':broadcastProfile('Mbështetja dhe pjesëmarrja','Si do t’i bindni përkrahësit të marrin pjesë pa e kthyer votën në detyrim partiak?',[
 'Do t’u kërkoj qytetarëve të marrin pjesë sepse vendimi ndikon në jetën e tyre, jo për t’i shërbyer një lideri.',
 'Do të mbështes komunikim të hapur edhe me njerëzit që janë zhgënjyer nga partia.',
 'Askush nuk na ka borxh votën vetëm sepse e ka shprehur mbështetjen dikur.',
 'Do të kërkoj informim të qartë për procesin dhe organizim që respekton lirinë e zgjedhjes.']),
 'SOCIETY:TALENT':broadcastProfile('Universiteti dhe industria','Si do ta zhvilloni talentin pa e zbrazur universitetin ose industrinë nga njerëzit e aftë?',[
 'Do të propozoj mundësi pune dhe zhvillimi për profesionistët që duan ta ndërtojnë karrierën këtu.',
 'Do të mbështes angazhime të përbashkëta mes universiteteve dhe kompanive.',
 'Nuk duhet t’i quajmë të rinjtë prioritet dhe pastaj t’u ofrojmë vetëm vende me lidhje.',
 'Do të kërkoj marrëveshje për praktikë dhe kërkim me përgjegjësi të qarta për secilin institucion.']),
 'SOCIETY:BUDGET':broadcastProfile('Vota qytetare për fondet','Çfarë ndodh nëse qytetarët zgjedhin një projekt që partia juaj nuk e pëlqen?',[
 'Do të kërkoj që lagjet me më pak ndikim të kenë mundësi të barabartë pjesëmarrjeje.',
 'Do të mbështes shqyrtim të realizueshmërisë përpara votës, jo ndryshim të rregullave pas saj.',
 'Votimi nuk duhet të shërbejë si dekor për një vendim të marrë paraprakisht.',
 'Do të kërkoj respektim të zgjedhjes së ligjshme dhe raportim për zbatimin e projektit fitues.']),
 'SOCIETY:LEAK':broadcastProfile('Propozimi që rrjedh','Nëse propozimi del publik para vendimit, do ta sqaroni apo do të kërkoni fajtorin që foli?',[
 'Do të kërkoj që qytetarët të kuptojnë çfarë po propozohet dhe si mund të preken prej tij.',
 'Do të mbështes konsultim të hapur pa e trajtuar një draft si marrëveshje të përfunduar.',
 'Gjuetia ndaj atij që foli nuk e zëvendëson përgjigjen për përmbajtjen e propozimit.',
 'Do të kërkoj sqarim të pjesëve të sakta dhe rishikim të propozimit pas vërejtjeve.']),
 'SOCIETY:CYBER':broadcastProfile('Vazhdimësia digjitale','Si do të vazhdojnë kërkesat e qytetarëve kur shërbimi digjital ndalet?',[
 'Do të kërkoj ndihmë në sportel për rastet që nuk mund të presin rikthimin e sistemit.',
 'Do të mbështes kalim të përkohshëm te kanalet rezervë me ruajtjen e të dhënave.',
 'Qytetari nuk duhet ta paguajë me afat të humbur dështimin e sistemit.',
 'Do të kërkoj kopje të sigurta dhe provë të rikthimit para rihapjes së plotë.']),
 'SOCIETY:WATER':broadcastProfile('Ndarja e ujit','Si do ta ndani ujin kur familjet, fermerët dhe industria e kërkojnë njëkohësisht?',[
 'Do të kërkoj mbrojtje të ujit të pijshëm dhe ndihmë për familjet që preken nga kufizimi.',
 'Do të mbështes orare të dakorduara me përdoruesit për të ulur humbjen dhe konfliktin.',
 'Përparësia nuk duhet t’i jepet atij që ka lidhjen më të fortë politike.',
 'Do të kërkoj ndarje sipas rezervës reale dhe riparim të rrjedhjeve që e rëndojnë mungesën.']),
 'SOCIETY:TIED_AID':broadcastProfile('Granti me kusht','A ia vlen një grant nëse e lidh shërbimin për shumë vite me një furnizues të vetëm?',[
 'Do të kërkoj që ndihma ta përmirësojë shërbimin pa ua rritur më vonë barrën qytetarëve.',
 'Do të mbështes negociim për qasje te mirëmbajtja dhe mundësi ndërrimi të furnizuesit.',
 'Fjala grant nuk e bën të favorshme një marrëveshje me kosto të fshehura.',
 'Do të kërkoj krahasim të kostos së plotë dhe të alternativave përpara pranimit.']),
 'SOCIETY:ADMIN':broadcastProfile('Kapaciteti i administratës','Çfarë vlere kanë ligjet e reja nëse administrata nuk arrin t’i zbatojë?',[
 'Do të kërkoj që qytetari të mos mbetet pa shërbim gjatë kalimit te rregullat e reja.',
 'Do të mbështes trajnim dhe ndarje të punës me zyrat që kanë më shumë përvojë.',
 'Miratimi i një ligji nuk duhet të shitet si përfundim pune kur askush nuk di si ta zbatojë.',
 'Do të kërkoj zbatim me faza sipas personelit dhe aftësive që ekzistojnë realisht.']),
 'SOCIETY:SITES':broadcastProfile('Vendndodhja e investimit','Si do ta zgjidhni komunën pritëse pa e shpërblyer thjesht besnikërinë politike?',[
 'Do të kërkoj që mundësitë e punësimit të arrijnë edhe te zonat që janë lënë prapa.',
 'Do të mbështes vlerësim të përbashkët të lidhjeve mes komunave dhe investimit.',
 'Vendi i fabrikës nuk duhet të jetë shpërblim për rezultatin e partisë në zgjedhje.',
 'Do të kërkoj kritere publike për infrastrukturën, fuqinë punëtore dhe ndikimin ekonomik.']),
 'SOCIETY:BUBBLE':broadcastProfile('Rritja me rrezik flluske','Si do ta dalloni zhvillimin e qëndrueshëm nga një rritje që mund të shembet?',[
 'Do të kërkoj mbrojtje për familjet që rrezikojnë borxhe që nuk mund t’i shlyejnë.',
 'Do të mbështes bashkëpunim me rregullatorët për paralajmërim të rrezikut pa panik publik.',
 'Rritja e çmimeve të aseteve nuk duhet të shpallet automatikisht si mirëqenie e qytetarëve.',
 'Do të kërkoj vlerësim të huamarrjes dhe rezerva mbrojtëse përpara zgjerimit të ekspozimit.']),
 'SOCIETY:RESIGN':broadcastProfile('Dorëheqja për parim','A do ta dëgjoni kundërshtimin që çon një zyrtar drejt dorëheqjes?',[
 'Do të kërkoj që shqetësimi i ngritur të trajtohet për dobinë e qytetarëve, jo vetëm si humbje politike.',
 'Do të mbështes bisedë mbi parimin e kundërshtuar dhe garanci të shpjeguara publikisht.',
 'Askush nuk duhet të shpallet tradhtar vetëm sepse refuzon të mbrojë një vendim.',
 'Do të kërkoj sqarim të arsyes dhe kalim të rregullt të detyrës nëse dorëheqja mbetet.']),
 'SOCIETY:POWERS':broadcastProfile('Kompetencat e emergjencës','Kur kalon rreziku, a jeni gati t’i ktheni kompetencat e jashtëzakonshme?',[
 'Do të kërkoj që siguria e qytetarëve të mos përdoret për t’ua kufizuar të drejtat pa fund.',
 'Do të mbështes vlerësim publik të nevojës për çdo vazhdim të masave.',
 'Emergjenca nuk duhet të bëhet rrugë e përhershme për të shmangur kontrollin demokratik.',
 'Do të kërkoj afat skadimi dhe kthim te procedurat normale sapo kushtet e lejojnë.']),
 'INSTITUTION:CORRIDOR':broadcastProfile('Korridori dhe ekonomia vendore','Si do të përfitojnë bizneset vendore nga një korridor i ri transporti?',[
 'Do të kërkoj lidhje me zonat e punësimit dhe shërbim për komunitetet pranë itinerarit.',
 'Do të mbështes marrëveshje mes operatorëve dhe komunave për hyrjet e lidhjet e nevojshme.',
 'Kalimi i mallrave përmes vendit nuk është zhvillim nëse biznesi vendas mbetet jashtë lidhjeve.',
 'Do të kërkoj plan logjistik dhe vlerësim të përfitimit vendor para angazhimeve të tjera.'])
};
Object.values(BROADCAST_SCENARIO_PROFILES).forEach(p=>{Object.freeze(p.answers);Object.freeze(p);});Object.freeze(BROADCAST_SCENARIO_PROFILES);
const BROADCAST_ALL_PROFILES=Object.freeze({...BROADCAST_PROFILES,...BROADCAST_SCENARIO_PROFILES});
