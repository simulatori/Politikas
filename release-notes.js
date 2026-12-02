/* Acknowledgement belongs to the browser, not a campaign/save or cache version. */
(function(){
 'use strict';
 const release='2026-12-02-v145',key='republika:release-notes:'+release;
 const groups=[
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
 function remember(){acknowledged=true;for(const name of ['localStorage','sessionStorage'])try{window[name].setItem(key,'seen');}catch{}}
 function closed(){remember();document.body.classList.remove('release-notes-open');const target=previousFocus?.isConnected&&previousFocus!==document.body?previousFocus:document.querySelector('#startScreen .start-btn:not([hidden])');target?.focus({preventScroll:true});}
 function dismiss(){remember();if(dialog?.open)dialog.close();}
 function node(tag,text,className){const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;}
 function open(){
  if(seen())return false;
  dialog=document.getElementById('releaseNotesDialog');if(!dialog||typeof dialog.showModal!=='function'||dialog.open)return false;
  const host=document.getElementById('releaseNotesGroups');
  host.replaceChildren();
  for(const group of groups){const details=node('details',null,'release-notes-group'),summary=node('summary');summary.append(node('span',group.title,'release-notes-group-title'),node('span',group.intro,'release-notes-group-intro'));const list=node('ul');for(const [title,description] of group.items){const item=node('li');item.append(node('strong',title),node('p',description));list.append(item);}details.append(summary,list);host.append(details);}
  previousFocus=document.activeElement;
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  dialog.addEventListener('close',closed,{once:true});
  for(const button of dialog.querySelectorAll('[data-release-notes-dismiss]'))button.addEventListener('click',dismiss);
  document.body.classList.add('release-notes-open');
  dialog.showModal();document.getElementById('releaseNotesContinue').focus({preventScroll:true});
  return true;
 }
 window.addEventListener('storage',event=>{if(event.key===key&&event.newValue==='seen'&&dialog?.open)dialog.close();});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',open,{once:true});else open();
})();
