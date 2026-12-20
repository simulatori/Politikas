// Two local SVG camera angles. Animation is presentation-only and never advances the simulation.
function pressPerson(i,active=false){
 const hair=['#43261f','#272630','#1d1c28','#67554b','#6f3926','#151d2d','#30323d'][i];
 const jacket=['#913949','#3f5268','#196266','#504259','#ad7541','#34425c','#172941'][i];
 const long=i===0||i===2||i===4;
 return `<g>
 ${long?'<path d="M-30 15Q-44 -48 -34 -76Q-30 -102 2 -101Q37 -99 35 -59L43 15" fill="'+hair+'"/>':''}
 <path fill="${jacket}" d="M-70 94L-62 26Q-61 7 -45 1L-14 -10H14L45 1Q61 7 62 26L70 94Z"/>
 <path fill="url(#prSuit)" d="M-70 94L-62 26Q-61 7 -45 1L-14 -10H14L45 1Q61 7 62 26L70 94Z"/>
 <path fill="#dae3ec" d="M-23 -5L0 77L22 -6Z"/><path fill="url(#prSkin)" d="M-13 -40V-8L0 7L14 -8V-41"/>
 <path fill="#fff" d="M-15 -13L0 6L-12 20L-22 -4M15 -13L0 6L12 20L22 -4"/>
 ${!long?'<path fill="#345ca0" d="M-7 12L0 5L7 12L4 20L8 57L0 78L-8 57L-4 20Z"/>':''}
 <path fill="#03091e" opacity=".35" d="M-21 -6L0 78L-34 24L-25 18L-37 12ZM21 -6L0 78L34 24L25 18L37 12Z"/>
 <g transform="rotate(${i===6?0:i%2?4:-4} 0 -34)">
 <path fill="#bb7963" d="M-25 -59Q-37 -66 -27 -42L27 -42Q37 -66 25 -59Z"/>
 <path fill="url(#prSkin)" d="M-27 -61Q-30 -92 0 -92Q30 -92 27 -61L23 -37Q20 -26 6 -20Q0 -18 -6 -20Q-21 -27 -24 -39Z"/>
 <path fill="${hair}" d="${long?'M-29 -33Q-16 -58 -15 -83Q2 -62 24 -67L31 -39Q43 -100 0 -101Q-38 -101 -29 -33':'M-26 -53L-22 -77Q5 -71 18 -82L26 -54Q37 -86 20 -92Q9 -108 -28 -91L-24 -86Q-34 -76 -26 -53'}"/>
 <path fill="none" stroke="${hair}" stroke-width="3" stroke-linecap="round" d="M-20 -62L-14 -64L-6 -62M6 -62L14 -64L20 -62"/>
 <path fill="#f7e4d2" d="M-20 -56Q-13 -62 -6 -56Q-13 -52 -20 -56M6 -56Q13 -62 20 -56Q13 -52 6 -56"/>
 <g fill="#241d23"><circle cx="-13" cy="-57" r="2.8"/><circle cx="13" cy="-57" r="2.8"/></g>
 <path fill="#974f43" opacity=".65" d="M1 -56L5 -45L-3 -44L1 -46Z"/>
 ${i===1||i===5?'<path fill="'+hair+'" opacity=".7" d="M-25 -48L-15 -34Q0 -29 15 -34L25 -48L21 -31Q0 -5 -21 -31Z"/>':''}
 <path class="${active?'pr-mouth':''}" d="M-9 -36Q0 -38 9 -36Q0 -32 -9 -36" fill="#733c3b"/>
 ${i===3||i===0?'<g fill="#184a6438" stroke="#1d2737" stroke-width="2"><rect x="-24" y="-62" width="20" height="12" rx="5"/><rect x="4" y="-62" width="20" height="12" rx="5"/><path d="M-4 -58H4"/></g>':''}
 </g>
 ${active?`<g class="pr-hand"><path fill="${jacket}" d="M-39 45L-70 31L-76 -46L-98 -43L-96 42Q-93 99 -45 80Z"/><path fill="url(#prSkin)" d="M-95 -43L-101 -65L-100 -83Q-97 -88 -95 -80L-94 -69L-93 -92Q-90 -98 -88 -92L-87 -70L-85 -94Q-82 -97 -80 -92L-80 -70L-76 -87Q-71 -89 -72 -82L-74 -62L-65 -72Q-58 -74 -63 -64L-78 -44Z"/></g>
 <g class="pr-mic"><path fill="${jacket}" d="M63 38Q72 81 42 81L11 23L31 12Z"/>
 <g transform="translate(13 -14) rotate(-18)"><rect x="-6" width="12" height="61" rx="5" fill="#151925"/><rect x="-11" y="-14" width="22" height="26" rx="10" fill="url(#prMic)"/><rect x="-12" y="10" width="24" height="15" rx="2" fill="#f1f6fc"/><text y="21" fill="#1e4169" font-size="9" text-anchor="middle" font-weight="900">TV</text><rect x="-10" y="26" width="22" height="24" rx="8" fill="url(#prSkin)"/><path stroke="#ac6854" d="M-9 32H6M-9 38H7M-9 44H5"/></g></g>`:''}
 </g>`;
}
function pressStudio(p,gov){
 const map=Object.values(MUNICIPALITY_SHAPES).map(m=>m.path).join(' ');
 const flag=x=>`<g transform="translate(${x} 48)"><path stroke="#b89154" stroke-width="4" d="M0 0V242"/><circle r="5" fill="#ebc789"/><path fill="#174b9a" d="M2 4Q42 19 83 6L82 177L1 211Z"/>
 <g fill="#fff">${Array.from({length:6},(_,i)=>`<path transform="translate(${11+i*12} ${57+Math.pow(i-2.5,2)}) scale(.75)" d="M0 -6L1.5 -2L6 -2L2 1L4 6L0 3L-4 6L-2 1L-6 -2L-1.5 -2Z"/>`).join('')}</g>
 <use href="#prCountry" transform="translate(13 66) scale(.095)" fill="#ebbc59"/><path fill="url(#prCloth)" d="M2 4Q42 19 83 6L82 177L1 211Z"/></g>`;
 const seat=(i,x,y)=>`<g transform="translate(${x} ${y})"><rect x="-48" y="-16" width="96" height="74" rx="18" fill="#101929"/><ellipse cy="-34" rx="21" ry="27" fill="${['#4d302a','#171923','#241e25','#444043','#623425','#10131b'][i]}"/><path fill="#0a1323" d="M-48 31Q-50 -22 0 -18Q50 -22 48 31"/>${i===p.seat?'<g class="pr-wave"><path d="M27 2L52 -70" stroke="#25354a" stroke-width="20" stroke-linecap="round"/><path fill="#eeb394" d="M45 -69L40 -89L46 -83L50 -105L53 -98L57 -106L60 -96L66 -99L59 -66Z"/></g>':''}</g>`;
 const camera=x=>`<g transform="translate(${x} 241)"><path stroke="#080e19" stroke-width="7" d="M0 0L-26 91M0 0L26 91M0 0V94"/><rect x="-29" y="-42" width="58" height="44" rx="5" fill="#101724"/><path d="M-15 -43V-54H14V-43" stroke="#0a1120" stroke-width="6" fill="none"/><rect x="-22" y="-36" width="44" height="25" fill="#316297"/><path d="M-7 -13V-23Q0 -32 7 -23V-13Z" fill="#09152c"/><circle cy="-29" r="4" fill="#d79874"/><circle cx="22" cy="-46" r="3" fill="#ff4e55"/></g>`;
 return `<svg viewBox="0 0 600 336" role="img" aria-label="Salla e konferencës, podiumi dhe gazetarët" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <path id="prCountry" d="${map}"/>
 <linearGradient id="prSkin"><stop stop-color="#b47058"/><stop offset=".38" stop-color="#f5c4a2"/><stop offset=".72" stop-color="#e6a987"/><stop offset="1" stop-color="#9b5547"/></linearGradient>
 <linearGradient id="prSuit"><stop stop-color="#020916" stop-opacity=".78"/><stop offset=".42" stop-color="#d0deff" stop-opacity=".06"/><stop offset=".72" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#060c1a" stop-opacity=".8"/></linearGradient>
 <linearGradient id="prCloth"><stop stop-opacity=".6"/><stop offset=".21" stop-color="white" stop-opacity=".14"/><stop offset=".43" stop-opacity=".45"/><stop offset=".7" stop-color="white" stop-opacity=".09"/><stop offset="1" stop-opacity=".5"/></linearGradient>
 <radialGradient id="prMic"><stop stop-color="#494f5b"/><stop offset="1" stop-color="#0d121b"/></radialGradient>
 <radialGradient id="prWall" cy=".3"><stop stop-color="#356098"/><stop offset="1" stop-color="#0b2443"/></radialGradient>
 <pattern id="prOak" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="12" fill="#8c5b3f"/><rect width="3" height="12" fill="#492b23"/><rect x="3" width="1" height="12" fill="#c19b6a"/></pattern>
 </defs>
 <g class="pr-stage"><rect width="600" height="336" fill="url(#prOak)"/><rect x="70" width="460" height="278" fill="url(#prWall)"/><path stroke="#ebd5ae" stroke-width="3" d="M68 0V260M532 0V260"/>
 <path fill="#162335" d="M0 260L70 230H530L600 260V336H0Z"/>
 ${flag(102)}${flag(415)}
 <image href="assets/stema-kosoves.png" x="284" y="15" width="32" height="35"/>
 <text x="300" y="66" font-family="Georgia" font-size="15" fill="#fff" text-anchor="middle">${gov?'Qeveria e Republikës së Kosovës':'Konferencë për media'}</text>
 <path stroke="#e2bc76" d="M223 75H377"/>
 <g transform="translate(300 148) scale(.64)">${pressPerson(6)}</g>
 <path stroke="#111d2a" fill="none" stroke-width="3" d="M260 178L270 143L285 137M340 178L330 143L315 137"/>
 <path stroke="#10141c" stroke-linecap="round" stroke-width="6" d="M281 139L288 136M319 139L312 136"/>
 <path fill="#132f54" stroke="#b7a074" stroke-width="2" d="M240 175H360L349 274H251Z"/><rect x="236" y="172" width="128" height="8" fill="#a57e51"/><image href="assets/stema-kosoves.png" x="281" y="190" width="38" height="41"/>
 ${[0,1,2,3,4,5].map(i=>seat(i,48+101*i,285)).join('')}
 ${camera(93)}${camera(503)}
 <g transform="translate(568 245)"><circle cy="-39" r="22" fill="#171c27"/><path fill="#101a29" d="M-47 60L-62 -37L-48 -42L-26 -11Q25 -41 35 9V95H-35Z"/><rect x="-64" y="-58" width="53" height="29" rx="6" fill="#080f1a"/><circle cx="-49" cy="-44" r="15" fill="url(#prMic)"/><rect x="-45" y="-74" width="25" height="15" fill="#bbcad3"/></g>
 </g>
 <g class="pr-reverse"><rect width="600" height="336" fill="url(#prOak)"/><path d="M0 0H600V58H0Z" fill="#232a38"/><path d="M0 53H600" stroke="#ffe3b0" stroke-width="5"/>
 ${[0,1,2,3,4].map((n)=>`<g opacity=".85" transform="translate(${50+n*125} 154) scale(.75)">${pressPerson((p.seat+n+1)%6)}</g>`).join('')}
 <rect y="186" width="600" height="150" fill="#182432"/><rect width="600" height="336" fill="#07132c" opacity=".58"/>
 <rect x="175" y="111" rx="28" width="250" height="270" fill="#253c53"/><g transform="translate(300 191) scale(1.44)">${pressPerson(p.seat,true)}</g></g>
 </svg>`;
}
