/* Acknowledgement belongs to the browser, not a campaign/save or cache version. */
(function(){
 'use strict';
 const release='2026-12-22-v195',key='republika:release-notes:'+release;
 const groups=[
  {title:'Lëvizja në hartë në telefon',intro:'Në hartën e zmadhuar tërhiqe komunën ose rrugën me gisht.',items:['Harta e ndjek gishtin gjatë gjithë lëvizjes. Në kantierin 3D, hollësitë e plota rikthehen kur e lëshon hartën.']},
  {title:'Udhëto përgjatë punimeve',intro:'Hap kantierin nga harta dhe ndiq trasenë në terren.',items:['Përdor Udhëto, Tërë traseja ose Te punimet për të ndryshuar këndvështrimin. Relievi vjen nga Mapzen, ndërsa rrugët dhe konturet e ndërtesave nga OpenStreetMap. Lartësitë e ndërtesave janë ilustruese.']},
  {title:'Nga ligji te shërbimi',intro:'Te Qeveria hap Zbatimin e Ligjeve për të parë pagesat, të hyrat dhe punën që pret.',items:['Sigurimi mbledh kontribute dhe mbulon trajtime sipas kapacitetit të klinikave. Normat dhe kompanitë janë pjesë e simulimit.','Nga oferta e investitorit mund të financosh shërbimet që mungojnë. Për ndërtime krahaso çmimin dhe afatin e tri kompanive.','Kur arka ka para, mund të konfirmosh pagesën jashtë ndarjes. Kontrollo sa mbetet për detyrimet e tjera.']},
  {title:'Hyrja e re',intro:'Vazhdo lojën lokale nga ekrani kryesor ose hap llogarinë për ruajtjet në Cloud.',items:['Për një lojë të re mund të zgjedhësh Google ose të luash si mysafir. Përditësimet hapen këtu kur dëshiron.']},
  {
    title:'Harta, stacionet dhe transporti',
    intro:'Kërko vendbanimin ose zmadho hartën dhe prek një emër. Rrjeti ekzistues shfaqet nga 6×.',
    items:['Prek një rrugë ekzistuese për punime. Për trase të reja zgjidh vizatimin dhe prek vendbanimet me radhë.','Për trenat kontrollo linjat në shërbim dhe financimin e mirëmbajtjes. Operatorët dhe tranzicioni i aeroportit gjenden te Transporti dhe Flotat.']
  },
  {
    title:'Asfaltimi ndërkomunal dhe inkasimi javor',
    intro:'Te Zhvillimi zgjidh 2–5 vendbanime në 1–3 komuna. Relievi ndikon në përzgjedhjen e trasesë, kosto dhe afat. Një grant përmirëson lidhshmërinë e të gjitha komunave pjesëmarrëse.',
    items:['Prano kërkesën për shqyrtim, refuzoje ose shtyje. Pas një jave mund ta miratosh grantin. Vetëm ndarja e fondeve e ngarkon buxhetin.','Te Shërbimet ose Zhvillimi aktivizo inkasimin javor. Programi ndihmon ATK-në të mbledhë një pjesë të tatimeve të humbura nga informaliteti. Shuma ndryshon me ekonominë dhe cilësinë e shërbimeve.']
  },
  {
    title:'Rrugë, ura dhe tunele në 1 469 vendbanime',
    intro:'Te Zhvillimi zgjidh “Vendbanimet · Planifiko rrugë”. Zgjidh llojin e projektit dhe shto nga 2 deri në 8 pika.',
    items:['Për rrugë lokale zgjidh vendbanime të së njëjtës komunë. Për rrugë rajonale dhe autostrada nisja dhe destinacioni duhet të jenë në komuna të ndryshme.','Autostradat kalojnë në tender. Rrugët e tjera, urat dhe tunelet përdorin formularin e zhvillimit. Cakto koston e javët, pastaj ruaj draftin ose financo punimet. Kliko trasenë për të hapur draftin ose kantierin 3D.']
  },
  {
    title:'Projektet që kërkojnë vëmendje',
    intro:'Te Zhvillimi, njoftimi mbi hartë të çon te projektet e vonuara, të bllokuara ose në pritje të hapjes.',
    items:['Për autostradat dhe hekurudhat kontrollo arsyen, afatin fillestar, kontraktorin dhe pagesën e kontratës. Kliko emrin e projektit për të hapur dosjen dhe veprimet e lejuara.','Kur ndërtesa arrin 100%, zgjidh “Kontrollo kushtet e hapjes” për të parë a ka personel, energji dhe financim të mjaftueshëm për shërbim.']
  },
  {
    title:'Punimet në 3D',
    intro:'Te Zhvillimi hap Hartën 3D të punimeve. Zgjidh komunën dhe gjendjen e punimeve për të parë sa projekte po ndërtohen, sa janë bllokuar dhe sa kanë përfunduar.',
    items:['Tërhiq hartën për ta zhvendosur ose zgjidh Rrotullo për ta parë nga një kënd tjetër. Zmadho me dy gishta ose me rrotën e mausit. Butoni Rikthe e qendërzon hartën.','Prek një pikë me numër për t’i parë të gjitha projektet e komunës. Kur kthehesh nga kantieri, harta ruan pozicionin, këndin dhe zmadhimin. Traseja mes komunave është skematike.']
  },
  {
    title:'Java ime',
    intro:'Takimet, vizitat, kontratat dhe konferencat nuk kanë më një kufi të përbashkët javor.',
    items:['Te Shteti i gjallë → Jeta politike → Java ime gjen kalendarin, agjendën dhe veprimet e javës. Afatet dhe kostot financiare vazhdojnë të vlejnë.']
  },
  {
    title:'Shteti i gjallë',
    intro:'Tani 17 rubrikat janë ndarë në pesë grupe me ngjyra dhe ikona të dallueshme.',
    items:['Kur kthehesh te një grup gjatë lojës, hapet rubrika që pe të fundit.']
  },
  {
    title:'Konferenca LIVE',
    intro:'Gazetarët marrin fjalën në sallë dhe mund të kërkojnë sqarime kur shmang pyetjen.',
    items:['Përgjigju me fjalët e tua ose zgjidh një qëndrim. Në fund mund të shohësh reagimet, zotimet dhe pyetjet e hapura.']
  },
  {
    title:'Konferencat për media dhe debatet televizive',
    intro:'Pyetjet lidhen me vendimin që ke marrë dhe me shifrat e regjistruara në atë moment.',
    items:['Në studio, moderatorja vazhdon me pyetje për zbatimin, koston dhe përgjegjësinë.']
  },
  {
    title:'Negociatat politike dhe diplomatike',
    intro:'Liderët diskutojnë për mbështetjen në Kuvend. Me delegacionet mund të koordinoni qëndrimet dhe të sqaroni afatet.',
    items:['Kur e mbyll vizitën pa marrëveshje, nuk merr përsipër dorëzimin e dosjes.']
  },
  {
    title:'Takimet në agjendë',
    intro:'Në takimet e reja, pyetja e dytë varet nga përgjigjja jote e parë.',
    items:['Në negociata e sheh koston e kompromisit dhe reagimin e palës tjetër para propozimit të radhës.']
  },
  {
    title:'Pagat dhe standardi i jetesës',
    intro:'Te Familjet mund të krahasosh pagën e paguar në prodhim, papunësinë, inflacionin dhe ndryshimin e shportës për pesë familjet e simuluara.',
    items:['Grafiku tregon sa familje nuk i mbulojnë shpenzimet çdo javë. Deficiti i zgjatur mund të ndikojë në përkrahjen politike, emigrimin dhe protestat ekonomike.']
  },
  {
    title:'Kur rrezikohet një fabrikë',
    intro:'Kontrollo filtrin “Për vëmendje” te Qendra e investimeve. Hap raportin e kompanisë për të parë shkakun, punësimin dhe afatin e reagimit.',
    items:['Në simulim, tatimi në fitim prej 20% e lart, mungesa e energjisë ose paqëndrueshmëria politike mund të ulin prodhimin dhe tatimet e ardhshme.','Negocio tri javë shtesë. Pas dy javësh pa probleme kompania mund të rikthejë punëtorët. Një rival me ofertë më të mirë mund ta tërheqë fabrikën pas një krize të gjatë.']
  },
  {
    title:'Gara rajonale për investime',
    intro:'Krahaso ofertën e Kosovës me dy tregje fiktive. Çdo sektor i vlerëson ndryshe tatimet, energjinë, rrugët, fuqinë punëtore dhe stabilitetin.',
    items:['Te Nata e vendimit shih si ndryshon vlerësimi me secilën zgjedhje, para se të dorëzosh paketën.','Për zgjerimet, investitori e shqyrton kundërofertën javën tjetër.']
  },
  {
    title:'Parqet industriale',
    intro:'Zgjidh komunën në Qendrën e investimeve, shqyrto parcelën dhe financo ndërtimin e parkut.',
    items:['Parku i përfunduar hyn në listën e komunave për negociatat e reja. Dy vendet shtesë kërkojnë energji të lirë në rrjet.']
  },
  {
    title:'Qendra e investimeve',
    intro:'Te investimet e huaja, zgjidh një komunë në hartë për të parë kompanitë, vendet e punës dhe tatimet e arkëtuara.',
    items:['Filtro punimet dhe rastet që kërkojnë vëmendje. Nga lista mund të hapësh raportin e kompanisë për të negociuar zgjerimin.']
  },
  {
    title:'Zgjerimi i kompanive në punë',
    intro:'Hap raportin e kompanisë te investimet e huaja. Mund të nënshkruash menjëherë ose të negociosh një kosto më të ulët publike.',
    items:['Pas kundërofertës, përgjigjja vjen javën tjetër. Nëse skadon afati, zgjerimi kalon në tregun fqinj.','Punësimi rritet në përfundim të punimeve. Tatimi shtesë fillon javën pasuese.']
  },
  {
    title:'Investitorët · tatimet sipas kompanisë',
    intro:'Krahaso tatimet e pritshme kur zgjedh komunën. Pas përfundimit të punimeve, hap kompaninë për të parë arkëtimet mujore.',
    items:[
      'Raporti tregon komunën, punësimin, fondet në pritje dhe dëftesat e arkës. Pagesat e vjetra pa të dhëna sipas kompanisë mbeten të veçuara.',
      'Tatimi mujor i kontratës tani tregon katër javë pune. Shuma reale varet nga kushtet gjatë muajit.'
    ]
  },
  {
    title:'Mbledhjet e Qeverisë · nga propozimi te punimet',
    intro:'Zgjidh pikën e rendit të ditës dhe krahaso variantet me fondet e ministrisë.',
    items:[
      'Propozo një ndërtim sektorial gjatë mbledhjes. Shiko çmimin, javët e punës dhe kushtet para se ta financosh.',
      'Te Qeveria gjen procesverbalet, pagesat e ndërtimit dhe ecurinë e punimeve.'
    ]
  },
  {
    title:'Qendra e Kryeministrit',
    intro:'Te Qendra e Situatës hap dosjet për vendim, raportet e ministrave, projektet në pritje dhe fondet e ministrive.',
    items:[
      'Hap një pengesë për të parë projektin ose procedurën përkatëse. Raportet nën 60 pikë dhe ministrat në provë shfaqen të parët.',
      'Te fondet shiko ndarjen, shpenzimet dhe sa ka mbetur për secilën ministri. Zgjidh një ministri për të hapur profilin.'
    ]
  },
  {
    title:'Kabineti · fondet dhe projektet në një vend',
    intro:'Te Qeveria → Ministrat kërko sipas emrit, ministrisë ose partisë.',
    items:[
      'Lista tregon fondet e disponueshme pas shpenzimeve. Hap profilin për ndarjen buxhetore, planin dhe raportin e ministrit.',
      'Filtro ministritë me projekte aktive, pa fonde të lira ose me çështje për shqyrtim. Nga profili hap sektorët dhe dosjet e transportit.'
    ]
  },
  {
    title:'Kuvendi · 120 ulëse interaktive',
    intro:'Te skema e ulëseve zgjidh një deputet për profilin ose zmadho sallën për ta parë nga afër.',
    items:[
      'Ndiq votat për projektligjet, Qeverinë dhe mocionet e mosbesimit. Kthehu te votimi i fundit publik për të parë si votoi secili.',
      'Votimi i fshehtë i Presidentit shfaq vetëm totalet. Skema është paraqitje e simuluar e sallës.'
    ]
  },
  {
    title:'Gjykimi i tenderëve të transportit',
    intro:'Dosja e projektit tregon aktakuzën, seancën, provat dhe vendimin e simuluar.',
    items:[
      'Në rast dënimi kompania përjashtohet nga tenderët e rinj të autostradave dhe hekurudhave për 12 javë. Punimet aktive vazhdojnë.',
      'Kur provohet pagesa e fshehtë për partinë, buxheti merr vetëm fondet e konfiskuara realisht në lojë.'
    ]
  },
  {
    title:'Mbikëqyrja e tenderëve të transportit',
    intro:'Hap dosjen nga harta ose nga Mbikëqyrja e Tenderëve te Qeveria.',
    items:[
      'Kërko auditim pa ndalur punimet. Favorizimi i një kompanie sjell ankesë dhe bllokim për katër javë nga nënshkrimi.',
      'Në simulim prokuroria heton referimet. Dosja tregon ecurinë dhe pasojat politike. Dërgimi në gjykatë nuk përcakton fajësi.'
    ]
  },
  {
    title:'Kontraktorët e rrugëve dhe hekurudhave',
    intro:'Krahaso çmimin, afatin, reputacionin dhe ngarkesën e kompanive të simuluara.',
    items:[
      'Të dy sektorët ndajnë kapacitetet e kontraktorëve. Punimet e përfunduara e rrisin reputacionin, ndërsa vonesat e ulin.',
      'Në dosje shihen penalitetet e arkëtuara. Në rast falimentimi, garantuesi vazhdon punimet pa një pagesë të dytë.'
    ]
  },
  {
    title:'Autostradat dhe hekurudhat · para punimeve',
    intro:'Hap dosjen nga harta për të parë kur përfundon konsultimi me komunat dhe kur pritet leja.',
    items:[
      'Kontratat e reja përfshijnë 2 ose 4 javë përgatitje në simulim. Kontratat e ruajtura vazhdojnë sipas afatit të mëparshëm.',
      'Nga dosja mund të hapësh rast shpronësimi. Krahaso koston, afatin dhe rrezikun gjyqësor para vendimit.'
    ]
  },
  {
    title:'Hekurudhat · nga propozimi te shërbimi',
    intro:'Te Transporti dhe Flotat ose te harta e zhvillimit propozo një linjë dhe zgjidh stacionet.',
    items:[
      ['Alternativat','Nis nga një prej dy referencave të Linjës 10 ose vendos komunat, buxhetin dhe afatin e skenarit tënd.'],
      ['Operimi','Shpall tenderin, krahaso ofertat pas një jave dhe vendos për hapjen pas punimeve. Shërbimi lidhet me trenat dhe mirëmbajtjen e financuar.']
    ]
  },
  {
    title:'Autostradat në hartë',
    intro:'Te Zhvillimi zgjidh një komunë dhe nis tenderin ose hap një lidhje ekzistuese.',
    items:[
      ['Dy komuna, një kontratë','Lidhja skematike shfaq progresin e punimeve. Projekti figuron në të dyja komunat dhe numërohet një herë në vend.'],
      ['Hapja për qarkullim','Kontrollo pagesat, kushtet e hapjes dhe riparimet në dosjen e autostradës.']
    ]
  },
  {
    title:'Profili i komunës',
    intro:'Hape profilin nga harta politike ose te Zhvillimi.',
    items:[
      ['Buxheti dhe investimet','Shiko grantet e paguara, financimin nga marrëveshjet dhe shpenzimet e kontratave qeveritare.'],
      ['Vetëqeverisja','Shiko kompetencat lokale dhe numrin e ulëseve të kuvendit komunal për vitin 2025.']
    ]
  },
  {
    title:'Harta e Kosovës · 38 komuna',
    intro:'Te Komunat dhe Zhvillimi mund të shqyrtosh të njëjtin territor nga dy këndvështrime.',
    items:[
      ['Pushteti lokal','Ngjyrat tregojnë partinë e kryetarit. Legjenda numëron komunat që udhëheq secila parti në lojë.'],
      ['Punimet dhe investitorët','Te Zhvillimi mund t’i shfaqësh veçmas emrat, punimet publike dhe investimet e huaja. Shenjat tregojnë komunën ku zhvillohet projekti.'],
      ['Lëvizja','Zgjidh komunën dhe shtyp + për ta zmadhuar. Tërhiq hartën për të lëvizur. Butoni me shtëpi të kthen te harta e plotë.']
    ]
  },
  {
    "title": "Rrjeti Social sipas situatës",
    "intro": "Postime të përgatitura me kuptim dhe identitet vizual më të qartë.",
    "items": [
      [
        "Tri zgjedhje konkrete",
        "Zgjidh një status sipas krizës aktive, zhvillimit të fundit publik, debatit, fjalimit ose programit të partisë."
      ],
      [
        "Stili dhe rreziku",
        "Çdo zgjedhje tregon tekstin e plotë, qasjen dhe ndjesinë e rrezikut para publikimit."
      ],
      [
        "Rifresko opsionet",
        "Shiko formulime alternative për të njëjtin kontekst. Rifreskimi nuk shpenzon para apo kuotën e postimeve."
      ],
      [
        "Reagime të lidhura me postimin",
        "Komentet flasin konkretisht për zgjedhjen tënde. Boost-et dhe kufijtë javorë vazhdojnë të zbatohen."
      ],
      [
        "Ikona dhe shpërndarje",
        "Dallo qytetarët, analistët, përkrahësit dhe postimet zyrtare me ikona SVG; shpërndaje tekstin nga butoni i postimit."
      ]
    ]
  },
  {
    "title": "Mocioni dhe zotimet parlamentare",
    "intro": "Lobimi lidhet me veprimin e opozitës dhe votimin e AI-së.",
    "items": [
      [
        "Zotimet nxisin shqyrtimin",
        "Opozita AI merr parasysh zotimet aktive nga koalicioni gjatë javës pasuese, edhe kur Qeveria ka mbështetje të lartë publike."
      ],
      [
        "Votimi vazhdon pa ty",
        "Mocionet e AI-së që kanë arritur afatin mund të votohen edhe kur lëvizja jote është jashtë Kuvendit."
      ],
      [
        "Nisja dhe miratimi dallohen",
        "Për nismën tënde parlamentare duhen 40 zotime; miratimi kërkon 61 vota pro. Katër kalime nga një koalicion me 64 vota japin 60 pro mocionit."
      ],
      [
        "Vlerësim i dukshëm",
        "Paneli i kontakteve tregon votat e pritshme dhe sa mungojnë për 61. Zotimet e skaduara dhe deputetët e bllokuar nuk numërohen."
      ]
    ]
  }
];
 let acknowledged=false,previousFocus=null,dialog=null;
 function seen(){if(acknowledged)return true;for(const name of ['localStorage','sessionStorage'])try{if(window[name].getItem(key)==='seen')return true;}catch{}return false;}
 function remember(){document.getElementById('landingNews')?.classList.remove('unread');acknowledged=true;for(const name of ['localStorage','sessionStorage'])try{window[name].setItem(key,'seen');}catch{}}
 function closed(){remember();document.body.classList.remove('release-notes-open');const target=previousFocus?.isConnected&&previousFocus!==document.body?previousFocus:document.querySelector('#startScreen .start-btn:not([hidden])');target?.focus({preventScroll:true});}
 function dismiss(){remember();if(dialog?.open)dialog.close();}
 function node(tag,text,className){const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;}
 function open(){
  if(!document.getElementById("landingNews"))return false;
  dialog=document.getElementById('releaseNotesDialog');if(!dialog||typeof dialog.showModal!=='function'||dialog.open)return false;
  const host=document.getElementById('releaseNotesGroups');
  host.replaceChildren();
  for(const group of groups){const details=node('details',null,'release-notes-group'),summary=node('summary');summary.append(node('span',group.title,'release-notes-group-title'),node('span',group.intro,'release-notes-group-intro'));const list=node('ul');for(const entry of group.items){const item=node('li');if(typeof entry==='string')item.append(node('p',entry));else item.append(node('strong',entry[0]),node('p',entry[1]));list.append(item);}details.append(summary,list);host.append(details);}
  previousFocus=document.activeElement;
  dialog.oncancel=event=>{event.preventDefault();dismiss();};
  dialog.addEventListener('close',closed,{once:true});
  for(const button of dialog.querySelectorAll('[data-release-notes-dismiss]'))button.addEventListener('click',dismiss);
  document.body.classList.add('release-notes-open');
  dialog.showModal();document.getElementById('releaseNotesContinue').focus({preventScroll:true});
  return true;
 }
 window.addEventListener('storage',event=>{if(event.key===key&&event.newValue==='seen'&&dialog?.open)dialog.close();});
 function bindNews(){const button=document.getElementById('landingNews');if(!button)return;button.onclick=open;if(!seen())button.classList.add('unread');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindNews,{once:true});else bindNews();
})();
