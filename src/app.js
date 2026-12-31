'use strict';
const $=id=>document.getElementById(id), user=JSON.parse($("profile").textContent);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const web=url=>/^https?:\/\//i.test(url||'');
const initials=name=>name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const icons={
 code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
 mail:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 6l10 7L22 6',
 menu:'M3 8h18M3 16h18',close:'M5 5l14 14M5 19L19 5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 moon:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 copy:'M9 9h12v12H9zM15 5V3H3v12h2',plus:'M4 12h16M12 4v16'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('theme').innerHTML=icon(dark?'sun':'moon');
 $('theme').setAttribute('aria-pressed',dark);
}
theme(document.documentElement.classList.contains('dark'));
$('theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'));
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open);$('menu').innerHTML=icon(open?'close':'menu')}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('menu'))&&$('nav').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});
const dialog=document.querySelector('dialog');
function show(html){$('detail').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
