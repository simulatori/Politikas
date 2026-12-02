/* Local SVG icons: no framework, font, remote asset or animation dependency. */
const SOCIAL_ICON_PATHS=Object.freeze({
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 newspaper:'<path d="M5 4h15v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9h2M5 4v15M9 8h7M9 12h7M9 16h4"/>',
 flame:'<path d="M12 3c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 4-7 0 3 1 4 2 4 2-2 1-5 0-9Z"/>',
 shield:'<path d="m12 3 8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
 reply:'<path d="m9 10-5 5 5 5M4 15h10a6 6 0 0 0 6-6V4"/>',
 repeat:'<path d="m16 3 4 4-4 4M4 11V9a2 2 0 0 1 2-2h14M8 21l-4-4 4-4M20 13v2a2 2 0 0 1-2 2H4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 up:'<path d="M6 18 18 6M6 6h12v12"/>',
 down:'<path d="m6 6 12 12M6 18h12V6"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5M5.5 7a7 7 0 0 1 11.6-2L20 8M4 16l2.9 3a7 7 0 0 0 11.6-2"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 send:'<path d="m22 2-7 20-4-9-9-4L22 2ZM22 2 11 13"/>',
 message:'<path d="M21 11a8 8 0 0 1-8 8H7l-5 3 1.5-6A8 8 0 1 1 21 11Z"/>'
});
function socialIcon(name){return '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(SOCIAL_ICON_PATHS[name]||SOCIAL_ICON_PATHS.message)+'</svg>';}
function socialAuthorType(person){const role=normalizePersonName(person.role||'');if(person.kind==='Status'||person.name===state.parties[state.playerParty].leader||/postim zyrtar|prezantim zyrtar|pergjigjja jote/.test(role))return 'player';if(/analist|gazetar|media|redaksi/.test(role))return 'press';if(/perkrah|vullnetar|aktivist/.test(role))return 'supporter';return 'citizen';}
function socialAuthorMarkup(person,when){const e=catalogEscape,type=socialAuthorType(person),icon={player:'shield',press:'newspaper',supporter:'flame',citizen:'user'}[type];return '<div class="social-avatar social-avatar-'+type+'">'+socialIcon(icon)+'</div><div class="social-author-copy"><strong>'+e(person.name)+'</strong><small>'+e(person.role)+' <span class="social-time">'+socialIcon('clock')+e(when)+'</span></small></div>';}
async function shareSocialPost(id){const p=citizenSocialDB()?.feed.find(p=>p.id===id);if(!p)return false;const text='REPUBLIKA · '+p.name+'\n'+p.text;try{if(typeof navigator!=='undefined'&&typeof navigator.share==='function'){await navigator.share({title:'Republika · Rrjeti Social',text});return true;}if(typeof navigator!=='undefined'&&navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);showToast('Teksti i postimit u kopjua.');return true;}}catch(error){if(error.name==='AbortError')return false;}showToast('Shpërndarja nuk është e disponueshme në këtë shfletues.');return false;}
