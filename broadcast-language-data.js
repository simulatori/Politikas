/* Version 1: spoken words, never templates filled with technical proof lists.
   A statement proposes a policy; its real authorization remains in the native UI. */
function broadcastProfile(title,question,answers){return {title,question,answers:Object.fromEntries(['POPULIST','DIPLOMATIC','AGGRESSIVE','TECHNOCRATIC'].map((tone,i)=>[tone,answers[i]]))};}
const BROADCAST_PROFILES={
 ENERGY_CRISIS:broadcastProfile('Furnizimi urgjent me energji','Kur qytetarët mbeten pa rrymë në të ftohtë, çfarë zgjidhjeje propozoni për dy ditët e ardhshme?',[
 'Do të kërkoj mbështetje të përkohshme për faturat e familjeve më të prekura, pa e paraqitur atë si zgjidhje të mungesës së rrymës.',
 'Do të propozoj kursim në ndërtesat publike, duke ruajtur furnizimin e spitaleve dhe shërbimeve të domosdoshme.',
 'Menaxhimi i furnizimit duhet të hetohet, por përgjegjësia për gabimet e kaluara nuk na e heq detyrën për të vepruar sot.',
 'Do të kërkoj import emergjent me kontrata të kontrollueshme dhe përparësi furnizimi për shërbimet jetike.']),
 ENERGY:broadcastProfile('Siguria energjetike','Si do ta ulni varësinë nga importi pa premtuar se kapacitetet e reja ndërtohen brenda natës?',[
 'Do të mbështes izolimin e banesave të familjeve në nevojë, që ngrohja të mos ua konsumojë të ardhurat.',
 'Do të propozoj investime në rrjet dhe lidhje me fqinjët, që burimet alternative të mund të përdoren kur nevojiten.',
 'Ata që kanë lënë rrjetin pa mirëmbajtje duhet të japin llogari, në vend që të premtojnë vetëm centrale në letër.',
 'Do të kërkoj vlerësim të rrjetit dhe projekte energjetike me afate ndërtimi, leje dhe financim të kontrolluar.']),
 STRIKE:broadcastProfile('Greva e shërbimeve publike','Punonjësit kërkojnë paga më të mira, ndërsa familjet presin mësim e trajtim; si del vendi nga kjo përplasje?',[
 'Do të propozoj rritje me faza për pagat më të ulëta, me burim financimi të paraqitur për shqyrtim.',
 'Do të kërkoj marrëveshje për shërbimet thelbësore gjatë bisedimeve, që pacientët dhe nxënësit të mos mbeten pa ndihmë.',
 'Qeveria dhe sindikatat duhet të tregojnë ofertat e tyre; fajësimi i njëra-tjetrës nuk e hap shkollën.',
 'Do të kërkoj ofertë të shkruar për pagat, vlerësim të kostos dhe një kalendar negociatash me sindikatat.']),
 BUDGET:broadcastProfile('Prioritetet e buxhetit','Nëse paratë nuk mjaftojnë për çdo premtim, cilat shërbime duhet të mbrohen të parat?',[
 'Do të mbroj përparësinë e barnave, mësimit dhe ndihmës për familjet, përpara projekteve që mund të shtyhen.',
 'Do të kërkoj dëgjim të ministrive dhe komunave para ndarjes përfundimtare, që nevojat të mos humbin në negociata partiake.',
 'Privilegjet politike dhe shpenzimet për reklamë duhet të presin para se t’u kërkohet qytetarëve të heqin dorë nga shërbimet.',
 'Do të kërkoj ndarje sipas ministrive, mbulim të detyrimeve ekzistuese dhe kontroll para çdo shpenzimi të ri.']),
 TAX:broadcastProfile('Barra tatimore','Pse duhet ta pranojë qytetari një ndryshim të taksave nëse shërbimi që merr mbetet i dobët?',[
 'Do të propozoj lehtësim të synuar për familjet dhe bizneset që po e përballojnë më vështirë barrën.',
 'Do të kërkoj dëgjim të bizneseve dhe punëtorëve para rishikimit, që masa të mos dëmtojë punësimin.',
 'Shteti duhet të tregojë ku shkojnë paratë, jo t’i kujtojë qytetarit vetëm afatin e pagesës.',
 'Do të kërkoj vlerësim të ndikimit të normave dhe lidhjen e çdo ndryshimi me shërbimin që financohet.']),
 INFLATION:broadcastProfile('Kostoja e jetesës','Kur familja duhet të zgjedhë mes ushqimit dhe faturës, çfarë ndihme konkrete propozoni?',[
 'Do të propozoj ndihmë të përkohshme për ushqimin dhe ngrohjen e familjeve me të ardhura të ulëta.',
 'Do të kërkoj marrëveshje për furnizim të qëndrueshëm të mallrave bazë dhe heqje të pengesave të panevojshme tregtare.',
 'Abuzimi me çmimet duhet të hetohet me prova, pa e kthyer çdo biznes në fajtor të paracaktuar.',
 'Do të kërkoj krahasim të çmimeve të mallrave bazë dhe ndihmë të synuar që nuk e rëndon më tej kërkesën.']),
 SCANDAL:broadcastProfile('Dyshimet për zyrtarët','A do ta mbështesni hetimin edhe nëse ai prek njerëzit tuaj?',[
 'Do të kërkoj që zyrtari i dyshuar të largohet nga vendimmarrja ku mund të ndikojë mbi provat.',
 'Do të mbështes dorëzimin e dokumenteve te organet kompetente dhe do të kundërshtoj presionin partiak mbi hetimin.',
 'Asnjë teserë partie nuk duhet të shërbejë si mburojë për keqpërdorime të provuara.',
 'Do të kërkoj ruajtjen e kontratave dhe pagesave, shqyrtim të pavarur dhe publikim të përfundimeve që ligji lejon.']),
 TENDER:broadcastProfile('Dyshimet për prokurimin','Kur një tender ngre dyshime, do ta mbroni zyrtarin apo do të hapni dokumentet?',[
 'Do të kërkoj ndalimin e pagesave të dyshimta deri në verifikim, duke ruajtur shërbimin që u duhet qytetarëve.',
 'Do të mbështes shqyrtim të pavarur të garës dhe përjashtimin nga vendimmarrja të kujtdo që ka konflikt interesi.',
 'Kush ka shkruar kushte për mikun e vet duhet të japë llogari, jo të sulmojë gazetarin.',
 'Do të kërkoj publikimin e kritereve, ofertave dhe arsyetimit të fituesit, me mbrojtjen ligjore të të dhënave.']),
 MEDIA:broadcastProfile('Financimi dhe liria e medias','A po kërkoni mbulim të favorshëm, apo jeni gati të përgjigjeni edhe kur pyetjet ju dëmtojnë?',[
 'Do të mbështes mbrojtjen e gazetarëve që hetojnë pushtetin dhe nuk do ta kushtëzoj qasjen në informacion me mbulimin pozitiv.',
 'Do të propozoj rregulla publike për qasjen e mediave dhe për shpërndarjen e reklamave institucionale.',
 'Kritika ndaj një raportimi nuk është leje për ta heshtur redaksinë që e ka publikuar.',
 'Do të kërkoj deklarimin e pagesave për reklama dhe ndarjen e qartë të financimit partiak nga fondet publike.']),
 SECURITY:broadcastProfile('Siguria dhe të drejtat','Si do të reagoni ndaj rrezikut pa i frikësuar qytetarët dhe pa cenuar të drejtat e tyre?',[
 'Do të kërkoj mbrojtje të menjëhershme për banorët dhe shërbim të qasshëm për ata që ndihen të kërcënuar.',
 'Do të mbështes bashkëpunimin me partnerët e sigurisë dhe informim të verifikuar për qytetarët.',
 'Siguria nuk duhet të përdoret si pretekst për ta shpallur të dyshimtë këdo që e kritikon politikën.',
 'Do të kërkoj masa të ligjshme sipas rrezikut të verifikuar, mbikëqyrje institucionale dhe mbrojtje të provave.']),
 DIALOGUE:broadcastProfile('Dialogu dhe marrëveshjet','Çfarë kompromisi mund të mbrohet para qytetarëve pa cenuar interesin e vendit?',[
 'Do të mbështes marrëveshje që ua lehtësojnë qytetarëve lëvizjen, punën dhe jetën e përditshme.',
 'Do të kërkoj detyrime të qarta për të dyja palët dhe garanci që zbatimi të ndiqet nga partnerët.',
 'Nuk do ta quaj sukses një fotografi nëse përmbajtja e marrëveshjes nuk mund t’u shpjegohet qytetarëve.',
 'Do të kërkoj shqyrtim juridik të tekstit, përgjegjës për zbatimin dhe raportim për detyrimet e secilës palë.']),
 EDUCATION:broadcastProfile('Mësimi dhe shkollat','Çfarë duhet të ndryshojë në klasë që prindi ta ndiejë përmirësimin pa lexuar një raport?',[
 'Do të propozoj mbështetje shtesë për nxënësit që mbeten prapa dhe për familjet që nuk mund të paguajnë mësim privat.',
 'Do të kërkoj përfshirjen e mësuesve dhe prindërve në vlerësimin e nevojave të shkollës.',
 'Ndërrimi i tabelës së shkollës nuk është reformë nëse fëmija vazhdon të mos marrë mësimin që i duhet.',
 'Do të kërkoj vlerësim të të nxënit, trajnim të mësuesve dhe ndjekje të mungesave në shkolla.']),
 HEALTH:broadcastProfile('Trajtimi dhe barnat','Çfarë i propozoni pacientit që pret trajtim dhe ende duhet t’i blejë vetë barnat?',[
 'Do të propozoj përparësi për barnat thelbësore dhe mbështetje për pacientët që nuk mund ta përballojnë trajtimin.',
 'Do të kërkoj që spitalet të ndajnë kapacitetet dhe t’i drejtojnë pacientët atje ku trajtimi mund të merret më shpejt.',
 'Askush nuk duhet ta justifikojë mungesën e barnave duke ia kaluar fajin pacientit që ankohet.',
 'Do të kërkoj kontroll të stokut, furnizim sipas nevojës mjekësore dhe menaxhim transparent të listave të pritjes.']),
 WATER:broadcastProfile('Furnizimi me ujë','Kur furnizimi me ujë kufizohet, si do të mbrohen familjet pa lënë pas dore bujqësinë?',[
 'Do të propozoj furnizim të përkohshëm për zonat pa ujë, me përparësi familjet e cenueshme dhe shërbimet shëndetësore.',
 'Do të kërkoj orar të qartë kufizimesh dhe ndarje të ujit për pije e ujitje sipas nevojës.',
 'Humbjet në rrjet nuk mund të mbulohen çdo verë me thirrjen që qytetari të kursejë më shumë.',
 'Do të kërkoj riparimin e rrjedhjeve më të mëdha dhe plan furnizimi sipas rezervave të verifikuara.']),
 FLOOD:broadcastProfile('Përmbytjet','Cila ndihmë duhet të mbërrijë e para te familjet që u është dëmtuar shtëpia?',[
 'Do të kërkoj strehim të përkohshëm, ushqim dhe ujë të pijshëm për familjet që janë detyruar të largohen.',
 'Do të mbështes bashkëpunimin e ekipeve të shpëtimit me komunat për evakuimin dhe qasjen në zonat e izoluara.',
 'Shkaqet e dëmit duhen hetuar, por fajësimi politik nuk duhet ta vonojë shpëtimin e njerëzve.',
 'Do të kërkoj kontroll të digave dhe rrugëve, evidentim të dëmeve dhe ndihmë sipas nevojës së verifikuar.']),
 EARTHQUAKE:broadcastProfile('Dëmet pas tërmetit','Si do të siguroheni që njerëzit të mos kthehen në ndërtesa të pasigurta?',[
 'Do të kërkoj strehim për familjet e prekura dhe ndihmë për ata që kanë humbur mundësinë të jetojnë në shtëpitë e tyre.',
 'Do të mbështes punën e ekipeve të shpëtimit dhe ndihmën nga komunat e partnerët që kanë pajisjet e nevojshme.',
 'Asnjë interes pronari apo ndërtuesi nuk duhet të vendoset përpara sigurisë së banorëve.',
 'Do të kërkoj vlerësim nga inxhinierë të licencuar dhe ndalim përdorimi për ndërtesat që paraqesin rrezik.']),
 PROTEST:broadcastProfile('Kërkesat e protestuesve','A do t’u përgjigjeni kërkesave të protestuesve, apo vetëm mënyrës si po protestojnë?',[
 'Do të kërkoj që kërkesat e arsyetuara të marrin përgjigje publike dhe të mos mbulohen me etiketime politike.',
 'Do të mbështes takim me përfaqësuesit e protestuesve dhe një përgjigje të shkruar për kërkesat e tyre.',
 'As pushteti nuk mund ta shpallë çdo protestues armik, as dhuna nuk mund të paraqitet si argument.',
 'Do të kërkoj ndarjen e kërkesave që mund të zgjidhen menjëherë nga ato që kanë nevojë për procedurë ligjore.']),
 VETERANS:broadcastProfile('Trajtimi i veteranëve','Si do t’i mbroni ata që kanë nevojë pa lejuar përfitime të padrejta?',[
 'Do të propozoj mbështetje sipas nevojës për familjet e veteranëve që nuk e përballojnë jetesën.',
 'Do të kërkoj shqyrtim të rasteve të diskutueshme me të drejtë ankimi dhe pa stigmatizim të përfituesve.',
 'Sakrifica e veteranëve nuk duhet të përdoret si mburojë për abuzime me listat e përfituesve.',
 'Do të kërkoj verifikim të listave, trajtim të barabartë dhe mbulim të qartë për çdo zgjerim të skemës.']),
 FINANCIAL:broadcastProfile('Detyrimet dhe pagesat','Nëse shteti vonon pagesat, cilët punëtorë dhe shërbime do t’i mbroni të parët?',[
 'Do të propozoj përparësi për pagat e shërbimeve bazë dhe detyrimet që rrezikojnë familjet me të ardhura të ulëta.',
 'Do të kërkoj plan shlyerjeje me kontraktorët, që vonesa e shtetit të mos kthehet në vonesë pagash.',
 'Nuk mund të kërkohen projekte të reja për fotografi ndërsa faturat e punës së kryer mbeten pa paguar.',
 'Do të kërkoj renditje të detyrimeve sipas dëmit nga vonesa dhe pezullim të angazhimeve pa mbulim.']),
 INVESTMENT:broadcastProfile('Investimet dhe puna','Si do ta dallojë qytetari një investim që po realizohet nga një premtim që përsëritet në lajme?',[
 'Do të kërkoj që mbështetja publike për investimin të lidhet me vende pune dhe trajnim të punëtorëve vendas.',
 'Do të propozoj zgjidhje të pengesave të lejeve dhe qasjes në infrastrukturë për investitorët që plotësojnë kushtet.',
 'Një memorandum i nënshkruar nuk duhet të shitet si fabrikë e hapur apo si pagë e fituar.',
 'Do të kërkoj verifikim të investimit, afate zbatimi dhe pagesa publike vetëm pas përmbushjes së kushteve.']),
 HOSTING:broadcastProfile('Organizimi ndërkombëtar','Çfarë duhet të mbetet për qytetarët pasi të largohen delegacionet dhe turistët?',[
 'Do të kërkoj që objektet dhe transporti i përmirësuar të mbeten në shërbim të banorëve pas aktivitetit.',
 'Do të mbështes përfshirjen e bizneseve vendore dhe marrëveshje që mund të vazhdojnë edhe pas mbylljes së ngjarjes.',
 'Prestigji nuk e justifikon një objekt që mbetet bosh dhe kërkon para për mirëmbajtje.',
 'Do të kërkoj kontroll të kontratave, plan sigurie dhe përdorim të përcaktuar për çdo objekt pas organizimit.']),
 PROJECT:broadcastProfile('Ndërtimi dhe shërbimi','Kur të përfundojnë punimet, a do të jetë shërbimi gati apo do të kemi vetëm një ndërtesë të re?',[
 'Do të kërkoj që qytetarët ta marrin shërbimin e premtuar dhe jo të presin edhe pas përfundimit të ndërtesës.',
 'Do të propozoj që komuna dhe operatori i shërbimit të përgatisin stafin e përdorimin përpara hapjes.',
 'Një shirit inaugurimi nuk e zëvendëson personelin, pajisjet dhe mirëmbajtjen që duhen më pas.',
 'Do të kërkoj kontroll të cilësisë, leje përdorimi dhe personel të gatshëm para pranimit të objektit.']),
 JUSTICE:broadcastProfile('Reforma në drejtësi','Si do ta përmirësoni drejtësinë pa u treguar gjykatësve çfarë vendimi duhet të marrin?',[
 'Do të mbështes qasje më të lehtë në drejtësi për njerëzit që nuk mund ta përballojnë koston e mbrojtjes.',
 'Do të kërkoj dëgjim të profesionistëve dhe rregulla që e mbrojnë hetimin nga presioni partiak.',
 'Lufta kundër korrupsionit nuk është leje që një parti të marrë në dorë prokurorinë.',
 'Do të kërkoj standarde të qarta për emërimet, afate të arsyeshme procedurale dhe kontroll të konfliktit të interesit.']),
 PARTY:broadcastProfile('Programi dhe përfaqësimi','Çfarë do të bëni ndryshe nga partitë që qytetarët tashmë i kanë dëgjuar?',[
 'Do t’i lidh angazhimet e partisë me kërkesat që na sjellin banorët, në vend që t’u kërkojmë vetëm votën.',
 'Do të propozoj takime të hapura ku anëtarët dhe qytetarët mund ta kundërshtojnë programin përpara se ai të mbyllet.',
 'Partitë që kërkojnë besim duhet të pranojnë pyetje edhe për financuesit dhe njerëzit e tyre.',
 'Do të kërkoj program me masa të shpjeguara, financim të deklaruar dhe përzgjedhje të kandidatëve sipas aftësisë.']),
 SERVICE:broadcastProfile('Shërbimet e përditshme','Cilin ndryshim do ta ndiejë qytetari në sportel dhe jo vetëm në njoftimin e institucionit?',[
 'Do të kërkoj që rastet urgjente dhe njerëzit që nuk mund të udhëtojnë vazhdimisht të marrin ndihmë të drejtpërdrejtë.',
 'Do të propozoj një pikë të qartë kontakti ku qytetari mund ta ndjekë kërkesën pa u dërguar nga një zyrë në tjetrën.',
 'Institucioni nuk mund ta fajësojë qytetarin për një procedurë që vetë e ka bërë të pakuptueshme.',
 'Do të kërkoj afate përgjigjeje, gjurmim të kërkesave dhe trajtim të ankesave kur shërbimi vonohet.']),
 HANDOVER:broadcastProfile('Dorëzimi i pushtetit','Si do të siguroheni që ndërrimi i qeverisë të mos i lërë shërbimet në pritje?',[
 'Do të kërkoj që ndihma për familjet dhe pagesat e domosdoshme të mos ndërpriten gjatë dorëzimit të detyrës.',
 'Do të mbështes dorëzim të rregullt mes ekipeve dhe vazhdim të shërbimeve pavarësisht përkatësisë politike.',
 'Dokumentet e shtetit nuk janë pronë e partisë që largohet dhe nuk mund të përdoren si peng politik.',
 'Do të kërkoj inventar të kontratave, detyrimeve dhe afateve, të dorëzuar me përgjegjës të identifikuar.']),
 EXPECTATIONS:broadcastProfile('Pritjet e qytetarëve','Pas një suksesi, a po premtoni më shumë sesa mund të mbani?',[
 'Do t’u jap përparësi nevojave që kanë mbetur pa zgjidhje, në vend që suksesin ta kthej vetëm në festë politike.',
 'Do të kërkoj dëgjim të grupeve që ende nuk e kanë ndier përmirësimin, para angazhimeve të reja.',
 'Një rezultat i mirë nuk na jep të drejtë ta quajmë të zgjidhur çdo problem tjetër.',
 'Do të propozoj hapa të përballueshëm dhe vlerësim të rezultateve përpara zgjerimit të programit.']),
 REFERENDUM:broadcastProfile('Vendimmarrja me referendum','Nëse qytetarët e refuzojnë propozimin tuaj, a do ta pranoni verdiktin?',[
 'Do ta mbroj të drejtën e qytetarëve për të vendosur dhe nuk do t’i fajësoj nëse nuk na mbështesin.',
 'Do të kërkoj debat të hapur ku të dyja palët mund t’i shpjegojnë argumentet e tyre pa frikësim.',
 'Referendumi nuk duhet të përdoret si provë besnikërie ndaj një lideri.',
 'Do të kërkoj pyetje të qartë, informim të barabartë dhe respektim të rezultatit sipas procedurës ligjore.']),
 CARE:broadcastProfile('Kujdesi për familjet','Kush do t’i ndihmojë familjet që punojnë dhe njëkohësisht kujdesen për fëmijë apo të moshuar?',[
 'Do të propozoj shërbime ditore dhe ndihmë në shtëpi për familjet me barrën më të madhe të kujdesit.',
 'Do të mbështes bashkëpunimin me komunat dhe ofruesit e licencuar për vende të përballueshme kujdesi.',
 'Puna e papaguar në familje nuk mund të trajtohet si burim i pakufishëm që shteti e merr falas.',
 'Do të kërkoj vlerësim të nevojave, personel të trajnuar dhe kontroll të cilësisë së shërbimeve të kujdesit.']),
 PILOT:broadcastProfile('Prova para zgjerimit','Çfarë do të bëni nëse një reformë e provuar në shkallë të vogël nuk funksionon?',[
 'Do të kërkoj mbrojtje për qytetarët që preken nga prova dhe ndihmë që të mos mbeten pa shërbim.',
 'Do t’i përfshij përdoruesit dhe profesionistët në rishikim përpara se masa të zgjerohet.',
 'Politika nuk duhet ta shpallë provën sukses vetëm sepse e ka propozuar vetë.',
 'Do të kërkoj kritere suksesi dhe ndalimi të përcaktuara paraprakisht, me vlerësim të pavarur të rezultatit.']),
 EXPORT:broadcastProfile('Cilësia e eksporteve','Si do t’i hapni tregjet pa lejuar certifikata që nuk mbështeten te cilësia reale?',[
 'Do të propozoj mbështetje për prodhuesit e vegjël që nuk e përballojnë vetë testimin dhe certifikimin.',
 'Do të kërkoj njohje të certifikatave përmes laboratorëve të besueshëm dhe bashkëpunimit me tregjet pritëse.',
 'Falsifikimi i certifikatës rrezikon emrin e të gjithë prodhuesve, jo vetëm mallin e një kompanie.',
 'Do të kërkoj testim të pavarur, gjurmim të prodhimit dhe kontroll para dërgimit të mallrave jashtë vendit.']),
 SUPPLIER:broadcastProfile('Falimentimi i furnizuesit','Nëse furnizuesi falimenton në mes të punës, si do ta ruani atë që është kryer?',[
 'Do të kërkoj furnizim të përkohshëm për shërbimet jetike, që dështimi i kompanisë të mos bjerë mbi familjet.',
 'Do të mbështes një kalim të kontrolluar te operatori zëvendësues, me dokumentimin e punës së mbetur.',
 'Shpëtimi i pronarit nuk duhet të ketë përparësi ndaj punëtorëve dhe shërbimit të kontraktuar.',
 'Do të kërkoj inventar të punës së pranuar, përdorim të garancive të kontratës dhe ritenderim të pjesës së mbetur.']),
 MAINTENANCE:broadcastProfile('Mirëmbajtja e pasurisë publike','Pse duhet të shpenzohet për riparime kur politikisht duket më bukur të ndërtohet diçka e re?',[
 'Do të mbroj riparimin e shkollave, urave dhe spitaleve që qytetarët i përdorin çdo ditë.',
 'Do të kërkoj që drejtuesit e objekteve dhe komunat t’i paraqesin nevojat e mirëmbajtjes para investimeve të reja.',
 'Mungesa e një ceremonie nuk e bën mirëmbajtjen më pak të rëndësishme për sigurinë e qytetarëve.',
 'Do të propozoj kontroll të gjendjes, riparime sipas rrezikut dhe plan mirëmbajtjeje për çdo objekt të ri.']),
 RETURN:broadcastProfile('Kthimi i ekspertëve','Çfarë arsyeje konkrete ka një profesionist i mërgatës të kthehet dhe të punojë këtu?',[
 'Do të propozoj mbështetje për kthimin e familjeve dhe qasje të qartë në shërbimet që u duhen.',
 'Do të kërkoj bashkëpunim me universitetet dhe bizneset për angazhime profesionale edhe para kthimit të përhershëm.',
 'Nuk mund t’i ftojmë profesionistët të kthehen dhe pastaj t’ua mbyllim rrugën me lidhje partiake.',
 'Do të kërkoj njohje të kualifikimeve dhe konkurse të hapura për vende ku mungojnë aftësitë profesionale.']),
 DELEGATE:broadcastProfile('Përgjegjësia gjatë mungesës','Nëse drejtuesi mungon, kush përgjigjet për vendimet që nuk mund të presin?',[
 'Do të kërkoj që shërbimet dhe kërkesat urgjente të qytetarëve të mos varen nga prania e një personi të vetëm.',
 'Do të mbështes ndarje të qartë detyrash mes ekipeve që vazhdojnë punën gjatë mungesës.',
 'Institucioni nuk mund të mbyllë përgjegjësinë bashkë me derën e zyrës së drejtuesit.',
 'Do të kërkoj delegim me shkrim, kufij vendimmarrjeje dhe raportim për vendimet e marra gjatë mungesës.']),
 INSURANCE:broadcastProfile('Mbrojtja nga katastrofat','Kush duhet ta përballojë humbjen kur një përmbytje apo zjarr shkatërron prodhimin?',[
 'Do të propozoj ndihmë për sigurimin e fermerëve të vegjël, që një katastrofë të mos ua mbyllë përgjithmonë punën.',
 'Do të kërkoj marrëveshje të kuptueshme me siguruesit dhe procedurë ankimi për dëmet e refuzuara.',
 'Nuk duhet të shpërblehet neglizhenca e kompanive të mëdha duke ia lënë faturën qytetarit.',
 'Do të propozoj sigurim të lidhur me rrezikun dhe masa parandaluese, me kontroll të pavarur të dëmit.']),
 CARTEL:broadcastProfile('Dyshimet për kartel','Nëse kompani të mëdha i rrisin çmimet së bashku, a jeni gati të prekni edhe financues politikë?',[
 'Do të kërkoj mbrojtje për konsumatorët dhe ndalim të marrëveshjeve të paligjshme që ua shtrenjtojnë jetën.',
 'Do të mbështes bashkëpunimin e autoritetit të konkurrencës me rregullatorët për mbledhjen e provave.',
 'Financimi i një partie nuk duhet ta blejë heshtjen e shtetit ndaj marrëveshjeve të fshehta të çmimeve.',
 'Do të kërkoj hetim të pavarur të tregut dhe masa korrigjuese vetëm kur mbështeten në prova.']),
 RESERVE:broadcastProfile('Rezervat strategjike','Kur duhet të përdoren rezervat e shtetit dhe kur duhen ruajtur për një krizë më të rëndë?',[
 'Do të kërkoj përdorim të synuar të rezervës kur familjet dhe shërbimet bazë përballen me mungesë reale.',
 'Do të propozoj shpërndarje me komunat dhe operatorët e furnizimit sipas nevojave të verifikuara.',
 'Rezerva nuk duhet të zbrazet për popullaritet para zgjedhjeve dhe ta lërë vendin të pambrojtur më pas.',
 'Do të kërkoj pragje përdorimi, kontroll të skadimit dhe plan rimbushjeje para lirimit të mallrave.']),
 EXPROPRIATION:broadcastProfile('Prona dhe projektet publike','Si do ta mbroni interesin publik pa ia marrë padrejtësisht pronën qytetarit?',[
 'Do të kërkoj kompensim të drejtë dhe ndihmë për familjet që duhet të zhvendosen nga prona e tyre.',
 'Do të mbështes shqyrtimin e alternativave të traseve dhe dëgjimin e pronarëve përpara vendimit.',
 'Nxitimi politik nuk e justifikon shkeljen e pronës dhe gjyqet që pastaj i paguan publiku.',
 'Do të kërkoj vlerësim të pavarur të pronës, njoftim të rregullt dhe të drejtë ankimi sipas ligjit.']),
 PATENT:broadcastProfile('Shpikjet dhe kërkimi','Si do të përfitojë vendi nga një shpikje pa i larguar studiuesit që e krijojnë?',[
 'Do të propozoj kushte më të qëndrueshme pune për studiuesit e rinj dhe mundësi për të zhvilluar idetë këtu.',
 'Do të mbështes marrëveshje mes universiteteve dhe industrisë që përcaktojnë të drejtat e secilës palë.',
 'Një fotografi me shpikësin nuk e mbron patentën dhe nuk ia ndal largimin nga vendi.',
 'Do të kërkoj mbrojtje të pronësisë intelektuale dhe rregulla për licencimin e ndarjen e të ardhurave.']),
 CAMPUS:broadcastProfile('Qyteti universitar','Nëse universiteti e zhvillon qytetin dhe i shtrenjton qiratë, kush do t’i mbrojë studentët e banorët?',[
 'Do të propozoj konvikte dhe banim të përballueshëm për studentët që rrezikojnë të mbeten jashtë studimeve.',
 'Do të kërkoj plan të përbashkët për transportin dhe shërbimet mes universitetit dhe komunës.',
 'Suksesi i një kampusi nuk mund të matet vetëm me qiratë më të larta që u kërkohen familjeve.',
 'Do të kërkoj plan urban, kapacitet banimi dhe ndjekje të ndikimit të kampusit në tregun e qirave.']),
 CORRIDOR:broadcastProfile('Rrugët tregtare','Çfarë bëni nëse një kalim i vetëm kufitar e bllokon furnizimin dhe eksportin?',[
 'Do të kërkoj përparësi për mallrat bazë dhe ndihmë për bizneset e vogla që rrezikojnë humbjen e tregut.',
 'Do të mbështes marrëveshje për kalime alternative dhe lehtësim të procedurave me vendet partnere.',
 'Varësia nga një rrugë e vetme nuk duhet të mbulohet me deklarata se gjithçka është nën kontroll.',
 'Do të kërkoj alternativa transporti, krahasim të kostove dhe plan furnizimi kur korridori kryesor mbyllet.']),
 INSPECTION:broadcastProfile('Zbatimi i rregullave','Si do ta dalloni biznesin që ka nevojë për korrigjim nga ai që po mashtron me vetëdije?',[
 'Do të kërkoj që gabimet e korrigjueshme të marrin afat përmirësimi, pa rrezikuar sigurinë e konsumatorit.',
 'Do të mbështes udhëzime të qarta për bizneset dhe trajtim të njëjtë nga inspektorët.',
 'As mbyllja për statistikë, as falja për mikun nuk mund të quhen zbatim i drejtë i ligjit.',
 'Do të kërkoj kontroll sipas rrezikut, dokumentim të shkeljes dhe ndëshkim proporcional kur ajo përsëritet.']),
 LEGACY:broadcastProfile('Detyrimet për qeverinë pasuese','Sa larg duhet të shkojë një qeveri për ta mbrojtur trashëgiminë pa ia lidhur duart pasueses?',[
 'Do të kërkoj mbrojtje për shërbimet që qytetarët i përdorin, jo për emrin e një partie mbi to.',
 'Do të mbështes marrëveshje të hapura që mund të vazhdojnë përtej ndërrimit të pushtetit.',
 'Institucioni i pavarur nuk duhet të jetë vend ku një parti e parkon ndikimin pasi largohet.',
 'Do të kërkoj publikim të detyrimeve afatgjata dhe mundësi rishikimi kur ndryshojnë kushtet e vendit.']),
 BANK:broadcastProfile('Rreziku bankar','Nëse një bankë ka probleme, si do t’i mbroni depozituesit pa shpëtuar gabimet e pronarëve?',[
 'Do të kërkoj që kursimet e qytetarëve të mbrohen sipas garancive ligjore dhe të jepet informacion i qartë.',
 'Do të mbështes punën e rregullatorit për vazhdim të pagesave dhe zgjidhje të kontrolluar të bankës.',
 'Pronari që ka marrë fitimin nuk mund t’ia dorëzojë publikut humbjen pa asnjë përgjegjësi.',
 'Do të kërkoj vlerësim të pavarur të bilancit dhe kushte për çdo ndërhyrje, pa ndërhyrë në pavarësinë e rregullatorit.']),
 CAPACITY:broadcastProfile('Aftësia për zbatim','Nëse paratë janë ndarë por institucioni nuk arrin ta zbatojë projektin, çfarë do të ndryshoni?',[
 'Do të kërkoj që shërbimet urgjente të mos presin pafund për një projekt që institucioni nuk arrin ta nisë.',
 'Do të mbështes ekipe të përbashkëta teknike mes institucioneve që kanë përvojë dhe atyre që kanë mungesa.',
 'Ndarja e parave nuk është rezultat nëse as projekti, as shërbimi nuk mbërrijnë te qytetari.',
 'Do të kërkoj përgatitje të projekteve, staf prokurimi dhe afate pune përpara shpalljes së investimeve të tjera.']),
 DEPOP:broadcastProfile('Komunat që humbin banorë','Çfarë do ta bindë një familje të qëndrojë në një komunë ku shkolla dhe bizneset po zbrazen?',[
 'Do të propozoj mbështetje për shërbimet bazë dhe kujdesin për fëmijët në zonat që po humbin banorë.',
 'Do të kërkoj lidhje më të mirë transporti dhe mundësi pune me komunat e qendrat e afërta.',
 'Një shesh i ri nuk e ndal largimin nëse familja nuk gjen shkollë, mjek dhe mundësi pune.',
 'Do të kërkoj plan shërbimesh sipas popullsisë reale dhe investime që lidhen me punësimin lokal.']),
 STATS:broadcastProfile('Të dhënat e pakëndshme','A do ta publikoni një raport edhe nëse ai e rrëzon mesazhin tuaj politik?',[
 'Do të kërkoj që qytetarët ta marrin informacionin e plotë, edhe kur ai nuk sjell lajm të mirë për ne.',
 'Do të mbështes shpjegim të metodës dhe vlerësim nga ekspertë të pavarur para debatit mbi përfundimet.',
 'Raporti nuk bëhet i gabuar vetëm sepse nuk përputhet me sloganin e qeverisë.',
 'Do të kërkoj publikim të të dhënave dhe korrigjim të politikës kur rezultati tregon se ajo nuk po funksionon.']),
 TECH:broadcastProfile('Varësia nga furnitori digjital','Çfarë ndodh me shërbimet nëse kompania që mban sistemin kërkon kushte që shteti nuk i pranon?',[
 'Do të kërkoj mënyrë alternative për qytetarët që duhet të marrin shërbim edhe kur sistemi nuk punon.',
 'Do të mbështes kalim të kontrolluar te zgjidhje të tjera, me ruajtjen e të dhënave dhe vazhdimin e shërbimit.',
 'Një kontratë nuk duhet ta bëjë qytetarin peng të një furnitori që ka në dorë të vetmen hyrje në sistem.',
 'Do të kërkoj standarde të hapura, kopje të sigurta dhe të drejtë transferimi të të dhënave para rinovimit të kontratës.']),
 TRANSITION:broadcastProfile('Kostoja e tranzicionit','Kush do t’i ndihmojë punëtorët dhe familjet që e paguajnë të parët ndryshimin e ekonomisë?',[
 'Do të propozoj rikualifikim dhe mbështetje të përkohshme për punëtorët që humbin të ardhurat gjatë tranzicionit.',
 'Do të kërkoj plan kalimi me punëtorët, komunat dhe kompanitë, përpara mbylljes së veprimtarive ekzistuese.',
 'Nuk mund të shpallet fitore e gjelbër duke i lënë punëtorët pa një rrugë për punësim të ri.',
 'Do të kërkoj vlerësim të vendeve të prekura të punës dhe financim të trajnimit sipas kërkesës së punëdhënësve.']),
 NO_BID:broadcastProfile('Gara pa ofertues','Çfarë do të ndryshoni nëse askush nuk merr pjesë në tender?',[
 'Do të kërkoj zgjidhje të përkohshme për shërbimin që nuk mund të presë derisa gara të rihapet.',
 'Do të mbështes konsultim të hapur me tregun për të kuptuar pengesat, pa premtuar kontratë paraprakisht.',
 'Mungesa e ofertave nuk duhet të shërbejë si justifikim për t’ia dorëzuar kontratën një miku.',
 'Do të kërkoj rishikim të kushteve dhe vlerës së pritshme, pastaj garë të re me dokumente të qarta.']),
 FOLLOWUP:broadcastProfile('Llogaria pas zotimit','Çfarë u realizua nga zotimi juaj dhe çfarë mbetet ende pa bërë?',[
 'Do të kërkoj që pjesa e pambajtur e angazhimit të trajtohet me përparësi, pa e fshehur pritjen e qytetarëve.',
 'Do të dëgjoj përdoruesit e shërbimit për të dalluar çfarë ka ndryshuar nga ajo që është vetëm në raport.',
 'Kritika ndaj kundërshtarit nuk e zëvendëson përgjigjen që ua kemi borxh qytetarëve për zotimin tonë.',
 'Do të paraqes punën e kryer, pengesat dhe një korrigjim të planit, pa e ndryshuar historinë e afatit të kaluar.']),
 SUNSET:broadcastProfile('Politikat me afat','Nëse një masë skadon, a do ta vazhdoni nga zakoni apo do të kërkoni provë se funksionoi?',[
 'Do të kërkoj mbrojtje kalimtare për familjet që rrezikojnë të mbeten pa mbështetje kur masa mbaron.',
 'Do të propozoj dëgjim të përfituesve dhe zbatuesve përpara vendimit për vazhdim.',
 'Një masë nuk duhet të bëhet e përhershme vetëm sepse është e përshtatshme për fushatën.',
 'Do të kërkoj vlerësim të rezultatit dhe miratim të ri për çdo vazhdim pas afatit.']),
 LAND:broadcastProfile('Toka strategjike publike','Si do të parandalohet që toka e rezervuar për të ardhmen të kthehet në favor për ndërtuesit?',[
 'Do të kërkoj ruajtje të hapësirës për shkolla, banim të përballueshëm dhe shërbime që u mungojnë banorëve.',
 'Do të mbështes dëgjim publik me pronarët dhe komunën përpara ndryshimit të përdorimit të tokës.',
 'Interesi publik nuk mund të përdoret si emër tjetër për rritjen e vlerës së pronës së një miku.',
 'Do të kërkoj regjistër publik të parcelave, vlerësim të pavarur dhe kufizime të qarta të përdorimit.']),
 CROSSPARTY:broadcastProfile('Reformat përtej mandatit','Pse duhet t’i besojë opozita një reforme që synoni ta mbani edhe pas zgjedhjeve?',[
 'Do të kërkoj që vazhdimësia të mbrojë shërbimin e qytetarëve dhe jo emërimet e partisë.',
 'Do të propozoj marrëveshje publike mbi qëllimet dhe mbikëqyrjen, ku opozita të ketë mundësi reale kontrolli.',
 'Pavarësia nuk mund të përdoret si mbulesë për ta fshehur ndikimin partiak jashtë mandatit.',
 'Do të kërkoj objektiva të verifikueshme, raportim periodik dhe rishikim kur reforma nuk jep rezultat.']),
 GENERATION:broadcastProfile('Përgjegjësia ndaj brezit të ri','Çfarë do t’i mbetet brezit të ri nga vendimet që merrni sot?',[
 'Do të propozoj përparësi për mësimin, shëndetin dhe mundësinë që të rinjtë ta ndërtojnë jetën këtu.',
 'Do të kërkoj pjesëmarrje të të rinjve në diskutimin e vendimeve që ua ndryshojnë të ardhmen.',
 'Nuk mund të kërkojmë duartrokitje sot duke ia lënë të gjithë faturën brezit që vjen.',
 'Do të kërkoj vlerësim afatgjatë të detyrimeve dhe mirëmbajtjes, jo vetëm të përfitimit të menjëhershëm.']),
 HANDOFF:broadcastProfile('Ekspertiza e administratës','Si do ta ruani përvojën e shtetit kur profesionistët largohen nga detyra?',[
 'Do të kërkoj që largimi i një punonjësi të mos e lërë qytetarin pa përgjigje për kërkesën e tij.',
 'Do të propozoj mentorim dhe dorëzim të rregullt mes punonjësve që largohen dhe atyre që marrin detyrën.',
 'Ndërrimi i pushtetit nuk duhet të përdoret për ta zbrazur administratën nga çdo njeri me përvojë.',
 'Do të kërkoj dokumentim të procedurave, ruajtje të arkivit dhe trajnim të zëvendësuesve përpara largimeve.']),
 TRUST:broadcastProfile('Besimi mes palëve','Nëse palët nuk i besojnë njëra-tjetrës, çfarë e pengon marrëveshjen të mbetet vetëm në letër?',[
 'Do të kërkoj që qytetarët të mos mbeten pa shërbim gjatë mosmarrëveshjeve mes palëve.',
 'Do të propozoj hapa të ndërsjellë që mund të kontrollohen përpara se secila palë të marrë detyrime të tjera.',
 'Fjala për bashkëpunim nuk vlen nëse njëra palë e përdor marrëveshjen vetëm për të fituar kohë.',
 'Do të kërkoj kushte zbatimi, mënyrë zgjidhjeje të mosmarrëveshjeve dhe prova para kalimit në fazën tjetër.']),
 LOCAL_EDUCATION:broadcastProfile('Shkollat në zonat që rriten','Si do t’i përballojë lagjja nxënësit e rinj pa mbetur pas me rrugë, ujë dhe transport?',[
 'Do të propozoj lehtësim të mbingarkesës në klasa dhe transport të sigurt për nxënësit që udhëtojnë larg.',
 'Do të kërkoj plan të përbashkët mes komunës, shkollave dhe operatorëve të shërbimeve për zonat që po rriten.',
 'Nuk mund të hapet një shkollë për fotografi nëse rruga është e pasigurt dhe ujësjellësi nuk funksionon.',
 'Do të kërkoj kapacitet sipas regjistrimeve të nxënësve dhe lidhje të përfunduara para hapjes së objektit.']),
 CYBER:broadcastProfile('Mbrojtja e sistemeve digjitale','Nëse shërbimet digjitale sulmohen, si do t’i mbroni të dhënat dhe qytetarët që presin shërbim?',[
 'Do të kërkoj kanal të përkohshëm shërbimi dhe njoftim të qartë për qytetarët që mund të jenë prekur.',
 'Do të mbështes ndihmë nga ekipet e specializuara dhe partnerët për izolimin e sulmit.',
 'Sulmi nuk duhet të përdoret si justifikim për t’i fshehur dobësitë që kanë mbetur pa u korrigjuar.',
 'Do të kërkoj izolim të sistemeve të prekura, ruajtje të provave dhe rikthim nga kopje të verifikuara.']),
 HOUSING:broadcastProfile('Banimi i përballueshëm','Çfarë propozoni për familjet që nuk e përballojnë më qiranë?',[
 'Do të propozoj mbështetje të synuar për familjet që rrezikojnë të mbeten pa strehim.',
 'Do të kërkoj marrëveshje me komunat për banim të përballueshëm pranë transportit dhe shërbimeve.',
 'Nuk mund të quhet zhvillim një qytet që i largon familjet e veta sepse ato nuk e përballojnë banimin.',
 'Do të kërkoj vlerësim të nevojës dhe kritere të hapura për banesat e mbështetura me para publike.']),
 PENSION:broadcastProfile('Pensionet dhe jetesa','Si do ta ndihmoni pensionistin pa i premtuar një rritje që pastaj nuk paguhet?',[
 'Do të propozoj mbështetje të synuar për pensionistët me të ardhurat më të ulëta dhe nevoja të larta për barna.',
 'Do të kërkoj shqyrtim të skemave me përfaqësuesit e pensionistëve dhe sqarim të kushteve të përfitimit.',
 'Pensionisti nuk duhet të trajtohet si votë që kujtohet vetëm kur afrohet fushata.',
 'Do të kërkoj vlerësim të kostos së jetesës dhe mbulim të qëndrueshëm para çdo ndryshimi të pagesës.']),
 LABOUR:broadcastProfile('Aftësitë dhe vendet e punës','Si do ta lidhni trajnimin me një vend pune dhe jo vetëm me një certifikatë?',[
 'Do të propozoj mbështetje për të papunët që hyjnë në trajnim për profesione me kërkesë reale.',
 'Do të kërkoj marrëveshje për praktikë me punëdhënësit dhe shkollat profesionale.',
 'Nuk mund të quhet sukses një kurs që askush nuk e ndjek deri te punësimi i pjesëmarrësit.',
 'Do të kërkoj trajnim sipas vendeve të lira dhe ndjekje të punësimit pas përfundimit të programit.']),
 FOOD:broadcastProfile('Ushqimi dhe prodhimi vendor','Nëse prodhimi bie, si do ta mbroni furnizimin pa i braktisur fermerët?',[
 'Do të propozoj ndihmë për familjet që nuk e përballojnë shtrenjtimin e ushqimit dhe për fermerët e vegjël të dëmtuar.',
 'Do të kërkoj furnizim alternativ për mallrat që mungojnë dhe marrëveshje për qasje në treg për prodhuesit vendas.',
 'Mungesa e ushqimit nuk duhet të kthehet në mundësi për monopol dhe favorizim të importuesve.',
 'Do të kërkoj vlerësim të rezervave dhe prodhimit, me ndërhyrje të synuar vetëm aty ku furnizimi është i rrezikuar.']),
 FIRE:broadcastProfile('Zjarret dhe ndihma emergjente','Si do të mbrohen banorët që rrezikohen nga zjarri?',[
 'Do të kërkoj evakuim të sigurt dhe strehim për familjet që nuk mund të qëndrojnë në shtëpitë e tyre.',
 'Do të mbështes ndihmën e komunave dhe ekipeve partnere për personel e pajisje shtesë.',
 'Siguria e banorëve nuk duhet të presë derisa institucionet të merren vesh se kujt i takon përgjegjësia.',
 'Do të kërkoj vlerësim të drejtimit të zjarrit dhe shpërndarje të ekipeve sipas rrezikut për banorët e infrastrukturën.']),
 CONSTITUTION:broadcastProfile('Ndryshimi kushtetues','Pse duhet të ndryshohen rregullat themelore dhe çfarë e pengon shumicën t’i përshtatë për veten?',[
 'Do të kërkoj që çdo ndryshim të shpjegojë çfarë të drejte apo shërbimi i përmirësohet qytetarit.',
 'Do të mbështes dëgjim të juristëve, opozitës dhe përfaqësuesve të komuniteteve përpara votimit.',
 'Kushtetuta nuk mund të përdoret si zgjidhje e shpejtë sa herë një parti has një kufizim të pakëndshëm.',
 'Do të kërkoj shqyrtim juridik, respektim të shumicave të kërkuara dhe mbrojtje të të drejtave themelore.']),
 ELECTION:broadcastProfile('Mandati dhe institucionet','Si do ta respektoni rezultatin zgjedhor nëse ai nuk ju jep pushtetin që kërkoni?',[
 'Do të mbroj të drejtën e çdo qytetari për votë të lirë dhe numërim të kontrollueshëm.',
 'Do të kërkoj marrëveshje institucionale sipas rezultatit dhe transparencë për kushtet e bashkëpunimit.',
 'Asnjë parti nuk ka të drejtë ta quajë veten pronare të votës apo ta mbajë peng konstituimin e institucioneve.',
 'Do të kërkoj verifikim të ankesave sipas procedurës dhe respektim të mandateve që dalin nga rezultati i certifikuar.']),
 PERSONAL:broadcastProfile('Interesi personal dhe detyra','Si do ta bindni publikun se një lidhje personale nuk po ndikon në vendimmarrje?',[
 'Do të kërkoj që asnjë qytetar të mos humbë të drejtën vetëm sepse dikush tjetër ka lidhje me politikën.',
 'Do të mbështes deklarimin e konfliktit të interesit dhe kalimin e vendimit te personat që nuk e kanë atë konflikt.',
 'Familja apo miqësia nuk mund të përdoren si rrugë e shkurtër për një vend pune ose një kontratë.',
 'Do të kërkoj gjurmë të vendimmarrjes, kritere të njëjta dhe përjashtim nga procedura kur ka konflikt interesi.'])
};
Object.values(BROADCAST_PROFILES).forEach(p=>{Object.freeze(p.answers);Object.freeze(p);});Object.freeze(BROADCAST_PROFILES);
