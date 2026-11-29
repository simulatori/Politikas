/* Optional presentation-only mode; simulation and save data are unchanged. */
function applyPerformancePreference(){const root=document.documentElement;if(!root)return;let pref=null;try{pref=localStorage.getItem('republika-performance-mode');}catch{}if(['light','full'].includes(pref))root.setAttribute('data-performance',pref);syncPerformancePreference();}
function syncPerformancePreference(){const input=document.getElementById('lightPerformanceMode');if(!input||!document.documentElement)return;const pref=document.documentElement.getAttribute('data-performance');input.checked=pref==='light'||pref!=='full'&&!!window.matchMedia?.('(max-width: 640px)')?.matches;}
function setPerformancePreference(light){const value=light?'light':'full';document.documentElement.setAttribute('data-performance',value);try{localStorage.setItem('republika-performance-mode',value);}catch{}syncPerformancePreference();}
const performanceSaveSlots=renderSaveSlots;renderSaveSlots=function(...args){syncPerformancePreference();return performanceSaveSlots(...args);};
document.addEventListener('DOMContentLoaded',applyPerformancePreference);
