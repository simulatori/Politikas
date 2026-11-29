/* Version 1 is immutable: published speeches and saved drafts retain their wording. */
const SPEECHES_DATA={
 inaugurimi:{title:'Fjalim Inaugurimi',steps:[
 ['Hyrja',[
 ['Fitorja e qytetarëve','Të dashur qytetarë, sot nuk është fitorja ime, por fitorja e çdo familjeje që nuk e humbi shpresën për këtë vend.','populist'],
 ['Përgjegjësi shtetërore','Të nderuar deputetë, miq dhe qytetarë të Republikës, sot marr përsipër përgjegjësinë më të lartë shtetërore me përulësi dhe vendosmëri.','diplomatik'],
 ['Kapitull i ri historik','Sot nis një kapitull i ri në historinë e Republikës sonë, duke nderuar sakrificat e së kaluarës dhe duke parë drejt së ardhmes.','neutral']]],
 ['Prioriteti kryesor',[
 ['Rritje ekonomike','Fokusi ynë i parë do të jetë hapja e vendeve të reja të punës, ulja e taksave për bizneset vendore dhe rritja e mirëqenies.','ekonomik'],
 ['Luftë korrupsionit','Nuk do të ketë më të paprekshëm; ligji do të vlejë njësoj për të gjithë dhe korrupsioni do të çrrënjoset nga institucionet.','i_ashper'],
 ['Mbështetje sociale','Do të investojmë fuqishëm në arsim, shëndetësi dhe mbështetje sociale, sepse një shtet i fortë matet nga kujdesi për më të dobëtit.','populist']]],
 ['Qasja ndaj opozitës',[
 ['Dorë bashkëpunimi','U shtrij dorën e bashkëpunimit të gjitha partive politike, sepse interesi i shtetit qëndron mbi çdo interes partiak.','diplomatik'],
 ['Fund bllokadave','Koha e bllokadave dhe fjalëve boshe ka marrë fund; kushdo që tenton të pengojë reformat, do të përballet me vullnetin e qytetarëve.','i_ashper'],
 ['Vetëm rezultate','Kritikat konstruktive janë të mirëseardhura, por ne do të udhëhiqemi vetëm nga rezultatet konkrete dhe matja e punës sonë.','neutral']]],
 ['Mbyllja',[
 ['Mesazh shprese','Së bashku do ta bëjmë Republikën vendin ku të rinjtë zgjedhin të jetojnë. Zoti e bekoftë vendin tonë!','populist'],
 ['Puna fillon sot','Ju ftoj të na gjykoni nga veprat, jo nga fjalët. Puna fillon që sot. Faleminderit!','neutral'],
 ['Rroftë Republika','Me besim të plotë te forca e popullit tonë, ecim përpara drejt ditëve më të mira. Rroftë Republika!','populist']]]]},
 vendore:{title:'Fjalim Pjesëmarrje Vendore',steps:[
 ['Hyrja',[
 ['I afërt me njerëzit','Jam jashtëzakonisht i lumtur që sot gjendem mes jush, këtu ku puna dhe mikpritja janë traditë e kahershme.','populist'],
 ['Përshëndetje zyrtare','Është kënaqësi e veçantë të marr pjesë në këtë ngjarje të rëndësishme për zhvillimin lokal dhe komunitetin tuaj.','neutral'],
 ['Energji lokale','Sot nuk kemi ardhur vetëm për të prerë shirita, por për të parë nga afër energjinë e këtij qyteti që po rritet çdo ditë.','populist']]],
 ['Rëndësia e projektit',[
 ['Gjallërim ekonomik','Ky projekt është dëshmia më e mirë se kur investojmë drejt, ekonomia lokale gjallërohet dhe hapen mundësi të reja.','ekonomik'],
 ['Përfitim për qytetarin',"Më e rëndësishmja këtu nuk janë muret apo infrastruktura, por fakti se kjo do t'ua lehtësojë jetën e përditshme qytetarëve.",'populist'],
 ['Premtim i mbajtur','Shumëkush tha se kjo ishte e pamundur, por qeveria jonë po dëshmon se premtimet e dhëna kthehen në realitet.','populist']]],
 ['Zotimi për të ardhmen',[
 ['Fonde të reja','Kjo është vetëm fillimi; në buxhetin e vitit të ardhshëm kemi paraparë fonde shtesë posaçërisht për këtë rajon.','ekonomik'],
 ['Dyer të hapura','Dyert e institucioneve tona mbeten të hapura për çdo kërkesë tuajën, sepse zgjidhjet më të mira vijnë direkt nga terreni.','diplomatik'],
 ['Partneritet publik-privat','Me bashkëpunimin e ngushtë mes pushtetit qendror, komunës dhe sektorit privat, do të sjellim projekte edhe më ambicioze.','diplomatik']]],
 ['Mbyllja',[
 ['Urime të ngrohta','Gëzuar këtë arritje të përbashkët dhe ju uroj punë të mbarë të gjithëve!','populist'],
 ['Zhvillimi nis këtu','Vazhdoni me këtë ritëm, sepse zhvillimi i Republikës nis pikërisht nga këtu. Faleminderit!','ekonomik'],
 ['Mbyllje formale','Faleminderit për mikpritjen dhe urime për këtë sukses. Ju faleminderit!','neutral']]]]},
 nderkombetare:{title:'Fjalim Pjesëmarrje Ndërkombëtare',steps:[
 ['Hyrja',[
 ['Përshëndetje diplomatike','Të nderuar liderë, ekselenca dhe miq, është nder të përfaqësoj Republikën në këtë forum vendimtar për të ardhmen tonë të përbashkët.','diplomatik'],
 ['Sfida globale','Bota sot po përballet me sfida që nuk njohin kufij, prandaj prania jonë këtu nuk është thjesht protokollare, por e domosdoshme.','neutral'],
 ['Krenari kombëtare','Vij nga një vend i vogël në hartë, por me ambicie të mëdha dhe me një popull që beson fuqishëm në vlerat demokratike.','populist']]],
 ['Qëndrimi global',[
 ['Tregti dhe solidaritet','Ne besojmë se vetëm përmes multilateralizmit, tregtisë së lirë dhe solidaritetit mund të kapërcejmë krizat aktuale.','diplomatik'],
 ['Mbrojtje e sovranitetit','Ndërsa mbështesim bashkëpunimin global, çdo vend ka të drejtë të mbrojë interesat e veta strategjike dhe sigurinë e qytetarëve të tij.','i_ashper'],
 ['Energji e gjelbër','Kjo krizë është edhe mundësi; Republika jonë po fokusohet te energjia e gjelbër dhe digjitalizimi si ura drejt tregjeve globale.','ekonomik']]],
 ['Roli i Republikës',[
 ['Ftesë investitorëve','Sot, Republika është më e hapur se kurrë për investime të huaja, duke ofruar stabilitet ligjor dhe fuqi punëtore të kualifikuar.','ekonomik'],
 ['Faktor paqeje','Ne mbetemi një partner i besueshëm dhe faktor kyç i paqes dhe stabilitetit në rajonin tonë.','diplomatik'],
 ['Kërkesë për integrim','Presim që partnerët tanë ndërkombëtarë ta shpërblejnë progresin tonë me integrim më të shpejtë dhe qasje të barabartë.','diplomatik']]],
 ['Mbyllja',[
 ['Botë më e sigurt','Le të punojmë së bashku për një botë më të sigurt dhe më të begatë për brezat që vijnë. Faleminderit!','diplomatik'],
 ['Marrje përgjegjësie','Republika është e gatshme të marrë pjesën e saj të përgjegjësisë. Ju faleminderit për vëmendjen!','neutral'],
 ['Takime dypalëshe','Faleminderit organizatorëve për këtë mundësi dhe pres me kënaqësi bisedimet tona dypalëshe.','diplomatik']]]]},
 kuvendi:{title:'Raportim në Kuvend',steps:[
 ['Hyrja',[
 ['Transparencë e plotë','I nderuar Kryetar i Kuvendit, të nderuar deputetë, sot jam para jush për të dhënë llogari me transparencë të plotë mbi punën e ekzekutivit.','neutral'],
 ['Shifra konkrete','Të nderuar deputetë, shifrat flasin më qartë se çdo debat politik, dhe sot kemi ardhur me rezultate konkrete mbi tavolinë.','ekonomik'],
 ['Përballje me kritikat',"Pavarësisht zhurmës mediatike dhe kritikave të pabaza, jam këtu sot për t'ua paraqitur qytetarëve të vërtetën e plotë.",'i_ashper']]],
 ['Paraqitja e gjendjes',[
 ['Stabilitet buxhetor','Përmes disiplinës fiskale dhe reformave të guximshme, kemi arritur të stabilizojmë buxhetin dhe të rrisim performancën e institucioneve.','ekonomik'],
 ['Pranim i vështirësive','Nuk e mohojmë se muajt e fundit kanë qenë të vështirë; inflacioni dhe presionet e jashtme kanë testuar qëndrueshmërinë tonë.','neutral'],
 ['Faji te trashëgimia','Gjendja që trashëguam ishte e rëndë, por brenda një kohe rekord kemi ndalur keqpërdorimet dhe kemi vendosur themele të shëndosha.','i_ashper']]],
 ['Kërkesa ndaj Kuvendit',[
 ['Votoni reformat','Kërkoj nga ky Kuvend që të lëmë anash kalkulimet elektorale dhe ta votojmë paketën e re të reformave në të mirë të vendit.','populist'],
 ['Vazhdojmë të vetëm','Ne do të vazhdojmë me planin tonë qeverisës me ose pa mbështetjen e atyre që duan ta mbajnë vendin në vendnumëro.','i_ashper'],
 ['Hapur për kompromis','Jemi të hapur të përfshijmë amendamentet e arsyeshme të opozitës, me kusht që procesi të mos zvarritet më tej.','diplomatik']]],
 ['Mbyllja',[
 ['Gati për pyetje',"Jam i gatshëm t'u përgjigjem të gjitha pyetjeve tuaja. Faleminderit!",'neutral'],
 ['Gjykon historia','Qytetarët po na shohin dhe historia do të gjykojë se kush punoi dhe kush bllokoi. Faleminderit!','i_ashper'],
 ['Debat konstruktiv','Ju falënderoj për vëmendjen dhe ftoj deputetët në një debat konstruktiv.','diplomatik']]]]},
 diplomatik:{title:'Takim Diplomatik',steps:[
 ['Përshtypja nga takimi',[
 ['Takim i ngrohtë','Sapo përfunduam një takim jashtëzakonisht të ngrohtë dhe produktiv me mikun tonë të çmuar, duke rikonfirmuar lidhjen e fortë mes vendeve tona.','diplomatik'],
 ['Bisedë formale','Zhvilluam një bisedë të hapur dhe përmbajtësore mbi marrëdhëniet dypalëshe dhe zhvillimet e fundit gjeopolitike.','neutral'],
 ['Shkëmbim i ftohtë','Patëm një shkëmbim të sinqertë pikëpamjesh, ku secila palë paraqiti qartë pozicionet dhe shqetësimet e veta.','i_ashper']]],
 ['Pika e marrëveshjes',[
 ['Heqje barrierash','U dakorduam të heqim barrierat tregtare dhe të nxisim investimet e përbashkëta në sektorët strategjikë.','ekonomik'],
 ['Aleancë sigurie','Kemi vullnet të plotë për të thelluar bashkëpunimin në fushën e sigurisë, inteligjencës dhe mbrojtjes së ndërsjellë.','diplomatik'],
 ['Shkëmbim kulturor','Përveç politikës, fokusi ynë është afrimi i qytetarëve tanë përmes marrëveshjeve në arsim, turizëm dhe shkëmbime kulturore.','diplomatik']]],
 ['Çështjet e hapura',[
 ['Zgjidhje me dialog','Nuk kemi asnjë çështje të hapur që nuk mund të zgjidhet përmes dialogut dhe respektit të ndërsjellë.','diplomatik'],
 ['Vija të kuqe','Pavarësisht dallimeve në disa tema, ne mbetemi të vendosur në mbrojtjen e interesave tona kombëtare.','i_ashper'],
 ['Ekipet teknike','Ekipet tona teknike do të vazhdojnë takimet në javët në vijim për të gjetur zgjidhje të pranueshme për të dyja palët.','neutral']]],
 ['Mbyllja',[
 ['Ftesë për vazhdim','Faleminderit për vizitën dhe mikpritjen; mezi pres ta vazhdojmë këtë dialog në takimin tonë të radhës.','diplomatik'],
 ['Investim në paqe','Partneriteti ynë është investim në paqen dhe prosperitetin e të dy popujve tanë. Faleminderit!','diplomatik'],
 ['Hapur për mediat','Faleminderit mediave për praninë. Tani jemi të hapur për pyetjet tuaja.','neutral']]]]}
};
const SPEECH_BUILDER_EFFECTS={populist:{popularity:.2,economy:0,diplomacy:-.08,stability:0,opposition_anger:.3},diplomatik:{popularity:.05,economy:0,diplomacy:.12,stability:0,opposition_anger:-.2},ekonomik:{popularity:.12,economy:0,diplomacy:.08,stability:0,opposition_anger:-.12},i_ashper:{popularity:.08,economy:0,diplomacy:-.15,stability:0,opposition_anger:.45},neutral:{popularity:.12,economy:0,diplomacy:.08,stability:0,opposition_anger:-.12}};
for(const [type,definition] of Object.entries(SPEECHES_DATA))definition.steps=definition.steps.map(([title,rows],step)=>({id:type+'-step-'+step,title,options:rows.map(([label,fullText,tone],i)=>({id:type+'-'+step+'-'+i,label,fullText,tone,effects:{...SPEECH_BUILDER_EFFECTS[tone]}}))}));
function freezeSpeechData(value){if(value&&typeof value==='object'){Object.values(value).forEach(freezeSpeechData);Object.freeze(value);}return value;}
freezeSpeechData(SPEECHES_DATA);
