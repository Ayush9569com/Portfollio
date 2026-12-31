document.title=user.name+' | '+user.role;
for(const key of ['name','headline','role','bio'])$(key).textContent=user[key];
const skillRows=user.skills.filter(x=>x[1]).map(([label,value])=>`<div class="skill"><strong>${esc(label)}</strong><span>${esc(value)}</span></div>`).join('');
const logoData=ICON_DATA;
const logoNames={html:'html5',css:'css3',js:'javascript',visualstudiocode:'vscode',expressjs:'express',reactjs:'react',node:'nodejs'};
const stackRoles={mongodb:'Backend database',express:'Backend framework',react:'Frontend library',nodejs:'Backend runtime'};
const symbols={
 database:'M4 5c0-4 16-4 16 0s-16 4-16 0v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0',
 network:'M9 2h6v5H9zM2 17h6v5H2zM16 17h6v5h-6zM12 7v5H5v5m7-5h7v5',
 cube:'M12 2 2.5 7.5V17l9.5 5 9.5-5V7.5ZM2.5 7.5 12 13l9.5-5.5M12 13v9',
 code:icons.code, pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c6 6 6 14 0 20M12 2c-6 6-6 14 0 20'
};
function symbol(key){
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[key]+'"/></svg>'
}
function techTile(name,withRole=false){
 const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
 const id=Object.hasOwn(logoNames,key)?logoNames[key]:key;
 const logo=Object.hasOwn(logoData,id)?'<img class="logo-'+id+'" width="46" height="46" alt="" src="data:image/svg+xml;base64,'+logoData[id]+'">':symbol(key==='sql'?'database':'code');
 const role=withRole&&Object.hasOwn(stackRoles,id)?'<small>'+stackRoles[id]+'</small>':'';
 return '<li>'+logo+'<span>'+esc(name)+'</span>'+role+'</li>';
}
const tech=[],concepts=[],mern=[];
for(const [group,raw] of user.skills){
 if(group==='Languages'){
  if(raw.trim())$('languages').innerHTML=symbol('globe')+esc(raw);
  continue;
 }
 const list=group==='Fundamentals'?concepts:group==='MERN stack'?mern:tech;
 list.push(...raw.split(',').map(x=>x.trim()).filter(Boolean));
}
$('skillRows').innerHTML=(mern.length?'<h3>MERN stack · Backend &amp; frontend</h3><ul class="tech-list mern">'+[...new Set(mern)].map(name=>techTile(name,true)).join('')+'</ul>':'')+
 (tech.length?'<h3>Languages, databases &amp; tools</h3><ul class="tech-list">'+[...new Set(tech)].map(name=>techTile(name)).join('')+'</ul>':'')+
 (concepts.length?'<h3>Computer science fundamentals</h3><ul class="tech-list fundamentals">'+concepts.map(x=>'<li>'+symbol(/database|dbms/i.test(x)?'database':/object/i.test(x)?'cube':'network')+'<span>'+esc(x)+'</span></li>').join('')+'</ul>':'');
// Each new entry starts one complete series, even if the pointer leaves early.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
reducedMotion.addEventListener?.('change',e=>{
 if(e.matches)document.querySelectorAll('#skillRows li > :is(img,svg)').forEach(el=>el.getAnimations?.().forEach(a=>a.cancel()));
});
for(const tile of document.querySelectorAll('#skillRows .tech-list li')){
 const mark=tile.querySelector('img,svg');
 let jumping;
 tile.addEventListener('pointerenter',()=>{
  jumping?.cancel();
  if(reducedMotion.matches || !mark.animate)return;
  jumping=mark.animate([
   {transform:'translateY(0) scale(1.06,.92)',easing:'ease-out'},
   {transform:'translateY(-13px) scale(.98,1.03)',offset:.44,easing:'ease-in'},
   {transform:'translateY(0) scale(1.06,.92)',offset:.88},
   {transform:'translateY(0) scale(1)'}
  ],{duration:355,iterations:3});
 });
}
setupSignature(user.name,reducedMotion);
$('signatureRole').textContent=user.role;
const highlights=[...new Set([...mern,...tech])].slice(0,6);
$('signatureSkills').innerHTML=highlights.map(name=>'<li>'+esc(name)+'</li>').join('');
$('location').innerHTML=symbol('pin')+esc(user.location);

$('credit').textContent='© '+new Date().getFullYear()+' '+user.name;

const link=(url,label)=>web(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`:'';
const profileURL=web(user.github)?new URL(user.github):null;
const handle=profileURL?.pathname.split('/').filter(Boolean)[0];
const validGit=profileURL && /^(www\.)?github\.com$/i.test(profileURL.hostname) && /^[A-Za-z0-9-]+$/.test(handle||'');
const gitURL=validGit?'https://github.com/'+handle:'';
if(validGit){
 $('gitName').textContent='@'+handle;
 $('gitProfile').href=$('gitName').href=gitURL;
 $('repos').href=gitURL+'?tab=repositories';
}else{
 $('gitNav').remove();$('github').remove();
}
$('social').innerHTML=link(gitURL,'GitHub')+link(user.linkedin,'LinkedIn');
const resumeSocial=link(gitURL,'github.com/'+handle)+link(user.linkedin,'LinkedIn');
$('invite').textContent='I’m based in '+user.location+'. Feel free to reach out about internships, projects, or developer roles.';
$('email').textContent=user.email;
$('email').href='mailto:'+user.email;
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(user.email);$('message').textContent='Email copied.'}
 catch{const r=document.createRange();r.selectNodeContents($('email'));getSelection().removeAllRanges();getSelection().addRange(r);$('message').textContent='Email selected. Use Copy to save it.'}
 setTimeout(()=>$('message').textContent='',3000)
};
$('history').innerHTML=user.history.map(([label,title,org,description])=>
 '<article><span class="entryType">'+esc(label)+'</span><div><h3>'+esc(title)+'</h3><strong>'+esc(org)+'</strong><p>'+esc(description)+'</p></div></article>'
).join('');
$('resume').onclick=()=>{
 const block=([kind,title,org,body])=>'<section class="cv-entry"><h4>'+esc(title)+'</h4><div class="cv-org">'+esc(org)+' · '+esc(kind)+'</div><p>'+esc(body)+'</p></section>';
 const timeline=user.history.filter(row=>row[0]!=='Certifications');
 const credentials=user.history.filter(row=>row[0]==='Certifications');
 const experience=timeline.filter(row=>row[0]!=='Education');
 const education=timeline.filter(row=>row[0]==='Education');
 dialog.classList.add('resume-open');
 show(`<div class="cv-bar">
   <span>Résumé</span>
   <button type="button" class="btn" id="resumeZoom" aria-pressed="false">Zoom in</button>
   <button type="button" class="btn solid" id="print">Print or save PDF</button>
  </div>
  <div id="paperView" tabindex="0" aria-label="Résumé page" role="region">
   <article id="cv">
    <div class="cv-top">
     <div><h2 id="dialog-title">${esc(user.name)}</h2><strong>${esc(user.role)}</strong></div>
     <div class="cv-contact">${esc(user.location)}<br><a href="mailto:${esc(user.email)}">${esc(user.email)}</a><div>${resumeSocial}</div></div>
    </div>
    <div class="cv-columns">
     <div class="cv-summary">
      <h3>Profile</h3><p>${esc(user.headline)}</p>
      <h3>Technical skills</h3>${skillRows}
      <h3>Projects</h3>${user.projects.map(p=>'<section class="cv-project"><h4>'+esc(p.title)+'</h4><p>'+esc(p.category)+'</p></section>').join('')}
      ${credentials.length?'<h3>Certifications</h3>'+credentials.map(row=>'<p><strong>'+esc(row[2])+'</strong> · '+esc(row[3])+'</p>').join(''):''}
     </div>
     <div class="cv-career">
      <h3>Experience &amp; training</h3>${experience.map(block).join('')}
      <h3>Education</h3>${education.map(block).join('')}
     </div>
    </div>
   </article>
  </div>`);
 const sheet=$('cv'), area=$('paperView'),zoom=$('resumeZoom');
 let enlarged=false;
 function arrange(){
  if(!dialog.open)return;
  sheet.style.zoom=1;
  sheet.classList.toggle('compact',area.clientWidth<760 || area.clientWidth<area.clientHeight*.95);
  sheet.classList.toggle('reading',enlarged);
  if(!enlarged){
   sheet.style.zoom=Math.min(1.25,(area.clientWidth-2)/sheet.offsetWidth,(area.clientHeight-2)/sheet.offsetHeight);
  }
  area.scrollTop=0;
  area.scrollLeft=0;
 }
 zoom.onclick=()=>{
  enlarged=!enlarged;
  zoom.setAttribute('aria-pressed',String(enlarged));
  zoom.textContent=enlarged?'Fit page':'Zoom in';
  arrange();
 };
 $('print').onclick=()=>window.print();
 arrange();
 const observer=new ResizeObserver(arrange);
 observer.observe(area);
 dialog.addEventListener('close',()=>{
  observer.disconnect();
  dialog.classList.remove('resume-open');
 },{once:true});
};

function cover(p){
 if(p.art==='chart')return `<span class="chart"><span class="chartpanel"><span class="chartline">Student performance</span><span class="bars">${[46,70,58,83,68,92,82].map((n,i)=>`<i style="height:${n}%;opacity:${i===5?1:.65}"></i>`).join('')}</span></span></span>`;
 if(p.art==='cart')return `<span class="shopping"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 27H82L89 91H11Z" fill="#fff5e5"/><path d="M34 36V22A16 16 0 0 1 66 22V36" fill="none" stroke="#fff5e5" stroke-width="6"/><path d="M65 50a18 18 0 1 0 0 23" fill="none" stroke="#c24923" stroke-width="8"/></svg>Cartzone</span>`;
 return `<span class="custom">${esc(initials(p.title))}</span>`;
}
// Project artwork is local. The only screenshot is from the EduPulse demo.
const dashboardShot='data:image/png;base64,DASHBOARD_PNG';
function setupShowcase(){
 const chooser=$('projectChoices'), button=$('previewProject'), panel=$('projectVisual');
 if(!user.projects.length){$('showcase').hidden=true;return}
 const choices=user.projects.map((project,i)=>{
  const choice=document.createElement('button');
  choice.type='button';
  choice.setAttribute('aria-controls','previewProject');
  const shortTitle=project.title==='Student Performance Dashboard'?'Dashboard':project.title;
  choice.innerHTML='<span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>'+esc(shortTitle);
  choice.onclick=()=>select(i);
  chooser.append(choice);
  return choice;
 });
 let current=-1;
 function select(i){
  if(current===i)return;
  const first=current<0;
  current=i;
  const project=user.projects[i];
  const actual=project.art==='chart'&&project.title==='Student Performance Dashboard';
  const label=actual?'EduPulse demo screenshot':'Project illustration';
  const artwork=actual?'<img width="1440" height="736" src="'+dashboardShot+'" alt="EduPulse summary with a grade distribution chart and a comparison of subject performance.">':
    project.art==='cart'&&project.title==='Cartzone'?cover(project):'<span class="custom">'+esc(initials(project.title))+'</span>';
  choices.forEach((el,n)=>el.setAttribute('aria-pressed',n===i?'true':'false'));
  panel.innerHTML=artwork;
  $('previewTitle').textContent=project.title;
  $('previewType').textContent=label;
  button.setAttribute('aria-label',project.title+' · '+label+' · View project details');
  button.onclick=()=>{
   const toggle=actual?'<button type="button" id="zoomShot" aria-controls="projectShot">View full size</button>':'';
   openProject(project,'<figure class="large-preview"><div id="projectShot"><span class="cover">'+artwork+'</span></div><figcaption>'+label+toggle+'</figcaption></figure>');
   if(actual)$('zoomShot').onclick=()=>{
    const viewport=$('projectShot');
    const full=viewport.classList.toggle('full-size');
    $('zoomShot').textContent=full?'Fit to window':'View full size';
    if(full){
     viewport.tabIndex=0;
     viewport.setAttribute('role','region');
     viewport.setAttribute('aria-label','Dashboard screenshot. Scroll to explore. Press Tab for the size control.');
     viewport.focus();
    }else{
     viewport.removeAttribute('tabindex');
     viewport.removeAttribute('role');
     viewport.removeAttribute('aria-label');
    }
   };
  };
  // A brief light passes across the frame on selection. No automatic cycling.
  if(!first && !reducedMotion.matches && panel.animate){
    panel.animate([{filter:'brightness(.68)'},{filter:'brightness(1.1)',offset:.68},{filter:'brightness(1)'}],{duration:290,easing:'ease-out'});
  }
 }
 chooser.addEventListener('keydown',event=>{
  const target={ArrowLeft:(current+choices.length-1)%choices.length,ArrowRight:(current+1)%choices.length,Home:0,End:choices.length-1}[event.key];
  if(!Number.isInteger(target))return;
  event.preventDefault();
  choices[target].focus();
  select(target);
 });
 select(0);
}
setupShowcase();

function openProject(p,visual=""){
 show(`<div class="meta">${esc(p.category)}</div><h2 id="dialog-title">${esc(p.title)}</h2>${visual}<p>${esc(p.description)}</p>
 ${p.detail?`<h3>My contribution</h3><p>${esc(p.detail)}</p>`:''}
 <div class="tags">${p.stack.split(',').filter(s=>s.trim()).map(s=>'<span>'+esc(s.trim())+'</span>').join('')}</div>
 <div class="links">${link(p.repo,'Source code')}${link(p.live,'Live project')}<a href="mailto:${esc(user.email)}?subject=${encodeURIComponent(p.title)}">Ask about this project</a></div>`);
}
user.projects.forEach(p=>{
 const card=document.createElement('article');card.className='card';
 card.innerHTML=`<span class="cover" aria-hidden="true">${cover(p)}</span><span><span class="row"><h3 class="cardname"><button aria-haspopup="dialog">${esc(p.title)}</button></h3>${icon('plus')}</span><span class="line2">${esc(p.category)}</span><span class="blurb">${esc(p.description)}</span></span>`;
 card.querySelector("button").onclick=()=>openProject(p);$('cards').append(card)
});
for(const mode of ['grid','list'])$(mode).onclick=()=>{
 $('cards').classList.toggle('list',mode==='list');
 for(const key of ['grid','list'])$(key).setAttribute('aria-pressed',mode===key);
};

$('brand').textContent=user.name.trim().split(/\s+/)[0].toLowerCase();
if(web(user.linkedin))$('in').href=user.linkedin;else $('in').remove();
const edu=user.history.find(([type])=>type==='Education');
if(edu){
 $('studyTitle').textContent=edu[1].replace(' in Computer Science & Engineering',' · Computer Science');
 $('studyText').textContent=edu[2].replace('Raj Kumar Goel Institute of Technology and Management','RKGITM');
}else document.querySelector('.study').remove();
const sections=[...document.querySelectorAll('#frame > section')];
const header=document.querySelector('header');
const navLinks=[...document.querySelectorAll('#nav a')];
function updateNavigation(){
 const threshold=header.offsetHeight+Math.min(140,innerHeight*.2);
 const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
 const active=atBottom?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=threshold).at(-1)||sections[0];
 header.classList.toggle('pinned',scrollY>15);
 const toTop=$('toTop');
 const maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 toTop.hidden=scrollY<Math.min(270,innerHeight*.4);
 toTop.style.setProperty('--read',Math.min(100,Math.max(0,scrollY/maxScroll*100)).toFixed(2)+'%');
 for(const a of navLinks){
  if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
window.addEventListener('scroll',updateNavigation,{passive:true});
window.addEventListener('resize',updateNavigation);
window.addEventListener('load',updateNavigation);
$('nav').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
updateNavigation();
$('compose').onsubmit=e=>{
 e.preventDefault();
 const val=k=>$(k).value.trim();
 if(!val('sender')||!val('note')){$('mailState').textContent='Please enter your name and a message.';return}
 const body=val('note')+'\n\n'+val('sender')+'\n'+val('reply');
 const subject='Portfolio enquiry from '+val('sender');
 $('mailState').textContent='Send the draft in your email app. If it doesn’t open, use the address above.';
 location.href='mailto:'+user.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
};
// A saved calendar keeps the single-file portfolio usable offline.
const embedded=ACTIVITY_JSON;
function parseCalendar(rows){
 if(!Array.isArray(rows)||rows.length<360||rows.length>371)throw Error('Missing year');
 const days=rows.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 let previous;
 for(const d of days){
  const ms=Date.parse(d.date+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==d.date||
     (previous!==undefined&&ms-previous!==86400000)||!Number.isSafeInteger(d.count)||d.count<0||
     !Number.isInteger(d.level)||d.level<0||d.level>4)throw Error('Invalid calendar day');
  previous=ms;
 }
 return days;
}
function startCalendar(){
 const interval=30*60*1000;
 const key='public-contributions-v1:'+handle.toLowerCase();
 const matches=embedded.account.toLowerCase()===handle.toLowerCase();
 const url='https://github-contributions-api.jogruber.de/v4/'+encodeURIComponent(handle)+'?y=last';
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
 const label=date=>fmt.format(new Date(date+'T00:00:00Z'));
 const box=$('calendar');
 box.innerHTML='<div class="calendar-bar"><strong id="total">GitHub contributions</strong><button id="refresh" type="button" aria-label="Refresh GitHub contributions" title="Refresh contributions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5v6h-6M3 19v-6h6M20 10a8.5 8.5 0 0 0-15-3M4 14a8.5 8.5 0 0 0 15 3"/></svg>Refresh</button></div><div id="range" class="dates"></div><div id="activity"></div><small id="sync" role="status"></small>';
 let days=[],lastCheck=0,pending=false,resize;
 function draw(next){
  if(days.length===next.length&&days.every((d,i)=>d.count===next[i].count&&d.date===next[i].date&&d.level===next[i].level))return;
  days=next;
  const sum=days.reduce((t,d)=>t+d.count,0);
  const first=days[0].date,end=days[days.length-1].date;
  $('total').textContent=sum.toLocaleString('en-US')+(sum===1?' contribution':' contributions');
  $('range').textContent=label(first)+' – '+label(end);
  $('activity').innerHTML='<div class="calendar-scroll" tabindex="0" role="region" aria-label="Contribution calendar, scroll horizontally for earlier dates"><div class="calendar-year"><div class="months" aria-hidden="true"></div><div class="squares"></div></div></div><div class="calendar-foot"><output id="day"></output><div class="key"><span>Less</span>'+[0,1,2,3,4].map(n=>'<i class="g'+n+'"></i>').join('')+'<span>More</span></div></div>';
  const grid=box.querySelector('.squares');
  const offset=new Date(first+'T00:00:00Z').getUTCDay();
  resize?.disconnect();
  const scroller=box.querySelector('.calendar-scroll');
  const months=box.querySelector('.months');
  const columns=Math.ceil((offset+days.length)/7);
  const year=box.querySelector('.calendar-year');
  year.style.setProperty('--weeks',columns);
  year.style.minWidth=(columns*19-3)+'px';
  const month=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short'});
  for(let col=0;col<columns-1;col++){
   const date=new Date(Date.parse(first)+(col*7-offset)*86400000);
   if(date.getUTCDate()>7)continue;
   const label=document.createElement('span');
   label.style.gridColumn=(col+1)+' / span 2';
   label.textContent=month.format(date);
   months.append(label);
  }
  for(let i=0;i<offset;i++)grid.append(document.createElement('i'));
  const active=days.filter(d=>d.count>0).length;
  const reset=()=>$('day').textContent=active+(active===1?' active day':' active days');
  reset();
  for(const {date,count,level} of days){
   const sq=document.createElement(count?'button':'i');
   const desc=label(date)+' · '+count+(count===1?' contribution':' contributions');
   sq.className='g'+level;sq.title=desc;
   if(count)sq.setAttribute('aria-label',desc);
   sq.onmouseenter=sq.onfocus=sq.onclick=()=>$('day').textContent=desc;
   grid.append(sq);
  }
  grid.onmouseleave=reset;
  function fadeEdge(){
    scroller.classList.toggle('earlier',scroller.scrollLeft>1);
    scroller.classList.toggle('later',scroller.scrollLeft+scroller.clientWidth<scroller.scrollWidth-1);
  }
  scroller.addEventListener('scroll',fadeEdge,{passive:true});
  scroller.scrollLeft=scroller.scrollWidth;
  fadeEdge();
  let previousWidth=scroller.clientWidth;
  if(typeof ResizeObserver!=='undefined'){
    resize=new ResizeObserver(()=>{
      const wasAtEnd=scroller.scrollLeft+previousWidth>=scroller.scrollWidth-2;
      if(wasAtEnd||previousWidth>=year.offsetWidth)scroller.scrollLeft=scroller.scrollWidth;
      previousWidth=scroller.clientWidth;
      fadeEdge();
    });
    resize.observe(scroller);
  }
 }
 if(matches)draw(parseCalendar(embedded.counts.map((count,i)=>({
  date:new Date(Date.parse(embedded.first)+i*86400000).toISOString().slice(0,10),count,level:Number(embedded.levels[i])
 }))));
 try{
  const saved=parseCalendar(JSON.parse(localStorage.getItem(key)));
  if(!days.length||saved.at(-1).date>=days.at(-1).date)draw(saved);
 }catch{}
 function fallback(){
  $('sync').textContent=days.length?'Saved data · Refresh unavailable':'Activity unavailable. View the profile on GitHub.';
 }
 async function refresh(force=false){
  if(pending||(!force&&(document.hidden||Date.now()-lastCheck<interval)))return;
  pending=true;
  $('sync').textContent='Checking GitHub activity…';
  $('refresh').disabled=true;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
   const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
   if(!response.ok)throw Error('Feed unavailable');
   const fresh=parseCalendar((await response.json()).contributions);
   if(days.length&&fresh.at(-1).date<days.at(-1).date)throw Error('Older calendar');
   draw(fresh);
   try{localStorage.setItem(key,JSON.stringify(fresh))}catch{}
   const checked=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
   $('sync').textContent='Checked at '+checked+' · Auto-refresh every 30 min';
   lastCheck=Date.now();
  }catch{fallback();lastCheck=Date.now()-interval+60000}
  finally{clearTimeout(timer);pending=false;$('refresh').disabled=false}
 }
 $('refresh').onclick=()=>refresh(true);
 window.addEventListener('online',()=>refresh(true));
 window.addEventListener('offline',fallback);
 document.addEventListener('visibilitychange',()=>refresh());
 $('gitNav').addEventListener('click',()=>refresh());
 setInterval(()=>refresh(),60000);
 refresh(true);
}
if(validGit)startCalendar();


