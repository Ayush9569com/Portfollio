// Images are the three original JPEGs. SVG viewports select the original pixels.
function setupCertificates(){
 const images=CERTIFICATE_IMAGES;
 const sources={
  eduskills:{name:'EduSkills',size:[800,560],period:'November 2026'},
  netcamp:{name:'Netcamp',size:[800,587],period:'Feb – Mar 2026'},
  ieee:{name:'IEEE',size:[800,1066],period:'October 2024'}
 };
 const records=[
  ['eduskills','SQL and Database Management Systems',[0,0,800,560],'EduSkills Academy awarded Ayush Jaiswal this certificate for completing an eight-week internship in SQL and database management systems.'],
  ['netcamp','Android with Core Java',[0,0,394,265],'Ayush Jaiswal completed the Android with Core Java training offered by Netcamp in association with RKGIT Ghaziabad.'],
  ['netcamp','Industrial Training',[394,0,406,266],'Netcamp certified Ayush Jaiswal’s industrial training in network management, web development and Android with Core Java.'],
  ['netcamp','Winter Internship',[0,265,391,322],'Netcamp Solutions Private Limited certified Ayush Jaiswal’s completion of its winter internship.'],
  ['netcamp','Network Management and Web Development',[391,266,409,321],'Netcamp certified Ayush Jaiswal’s training in network management and web development in association with RKGIT Ghaziabad.'],
  ['ieee','Certificate of Merit',[0,0,1066,800],'The IEEE Student Branch at RKGIT Ghaziabad awarded Ayush Jaiswal a certificate of merit for seventh place in October 2024.']
 ].map(([source,title,rect,description])=>({source,title,rect,description,...sources[source]}));
 const svgNS='http://www.w3.org/2000/svg';
 function photograph(record,rect,preview=false){
  const svg=document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox',rect.join(' '));
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.style.aspectRatio=rect[2]+' / '+rect[3];
  svg.setAttribute('focusable','false');
  if(preview)svg.setAttribute('aria-hidden','true');
  else{
   svg.setAttribute('role','img');
   svg.setAttribute('aria-label',rect===record.rect?record.name+' · '+record.title+' awarded to Ayush Jaiswal':'Original collage of four Netcamp certificates for Ayush Jaiswal');
  }
  const image=document.createElementNS(svgNS,'image');
  image.setAttribute('href',images[record.source]);
  image.setAttribute('width',record.size[0]);
  image.setAttribute('height',record.size[1]);
  if(record.source==='ieee')image.setAttribute('transform','translate(0 800) rotate(-90)');
  svg.append(image);
  return svg;
 }
 const viewer=$('certViewer'),viewport=$('certViewport'),canvas=$('certCanvas');
 let choices=records, index=0, collage=false, rect, scale=null, opener;
 const filters=['All',...new Set(records.map(c=>c.name))].map(name=>{
  const filter=document.createElement('button');
  filter.type='button';
  filter.textContent=name;
  filter.setAttribute('aria-controls','certGallery');
  filter.onclick=()=>filterBy(name);
  $('certFilters').append(filter);
  return filter;
 });
 function filterBy(name){
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f.textContent===name)));
  choices=records.filter(c=>name==='All'||c.name===name);
  $('certCount').textContent=choices.length+(choices.length===1?' certificate':' certificates');
  $('certGallery').replaceChildren();
  choices.forEach((record,i)=>{
   const item=document.createElement('li'),button=document.createElement('button');
   button.type='button';
   button.className='cert-card';
   button.setAttribute('aria-haspopup','dialog');
   button.innerHTML='<span class="cert-photo"></span><span class="cert-caption"><span class="cert-byline"><b>'+esc(record.name)+'</b><span>'+esc(record.period)+'</span></span><strong>'+esc(record.title)+'</strong><svg class="cert-expand" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/></svg></span>';
   button.firstChild.append(photograph(record,record.rect,true));
   button.onclick=()=>{
    opener=button;
    index=i;collage=false;
    viewer.showModal();
    render();
   };
   item.append(button);
   $('certGallery').append(item);
  });
 }
 function fit(){
  return Math.min(viewport.clientWidth/rect[2],viewport.clientHeight/rect[3]);
 }
 function size(next=null,center=false){
  if(!viewer.open || !rect)return;
  const x=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth;
  const y=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight;
  const base=fit();
  scale=next===null?null:Math.min(5,Math.max(Math.min(1,base),next));
  const zoom=scale??base;
  canvas.style.width=(rect[2]*zoom)+'px';
  canvas.style.height=(rect[3]*zoom)+'px';
  viewport.scrollLeft=center?0:viewport.scrollWidth*x-viewport.clientWidth/2;
  viewport.scrollTop=center?0:viewport.scrollHeight*y-viewport.clientHeight/2;
  $('certReset').textContent=scale===null?'Full size':'Fit';
  $('certReset').title=scale===null?'Show at original resolution':'Fit image to viewer';
  $('certPlus').disabled=zoom>=5;
  $('certMinus').disabled=zoom<=Math.min(base,1)+.001;
  const pan=zoom>base+.001;
  viewport.setAttribute('aria-label',pan?'Certificate image. Scroll or use arrow keys to pan.':'Certificate image. Use left and right arrow keys to change certificates.');
  $('zoomStatus').textContent=(scale===null?'Fit, ':'')+Math.round(zoom*100)+' percent';
 }
 function render(){
  const record=choices[index];
  rect=collage?[0,0,800,587]:record.rect;
  $('certName').textContent=collage?'Netcamp certificates':record.title;
  $('certPosition').textContent=record.name+' · '+record.period+' · '+(index+1)+' of '+choices.length;
  $('certDescription').textContent=collage?'Original photograph of the four Netcamp certificates for Android with Core Java, industrial training, the winter internship, and network management and web development.':record.description;
  $('showCollage').hidden=record.source!=='netcamp';
  $('showCollage').textContent=collage?'Single certificate':'Full collage';
  $('certPrev').parentElement.hidden=choices.length<2;
  canvas.replaceChildren(photograph(record,rect));
  size(null,true);
 }
 function change(step){
  if(choices.length<2)return;
  const restore=document.activeElement===$('showCollage');
  index=(index+step+choices.length)%choices.length;
  collage=false;render();
  if(restore && $('showCollage').hidden)$('certNext').focus();
 }
 $('certPrev').onclick=()=>change(-1);
 $('certNext').onclick=()=>change(1);
 $('showCollage').onclick=()=>{collage=!collage;render()};
 $('certReset').onclick=()=>size(scale===null?1:null,true);
 $('certPlus').onclick=()=>size((scale??fit())*1.4);
 $('certMinus').onclick=()=>size((scale??fit())/1.4);
 $('closeCertificate').onclick=()=>viewer.close();
 viewer.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.target===viewport && viewport.scrollWidth>viewport.clientWidth && ['ArrowLeft','ArrowRight'].includes(e.key))return;
  if(e.key==='ArrowLeft')change(-1);
  else if(e.key==='ArrowRight')change(1);
  else if(e.key==='+'||e.key==='=')$('certPlus').click();
  else if(e.key==='-')$('certMinus').click();
  else if(e.key==='0')size(null,true);
  else return;
  e.preventDefault();
 });
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('close',()=>{canvas.replaceChildren();opener?.focus({preventScroll:true})});
 if('ResizeObserver' in window)new ResizeObserver(()=>size(scale)).observe(viewport);
 else window.addEventListener('resize',()=>size(scale));
 filterBy('All');
}
setupCertificates();
