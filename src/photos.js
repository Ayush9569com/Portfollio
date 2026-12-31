// Keep the keyboard cycle inside the active viewer, including reverse Tab.
for(const modal of document.querySelectorAll('dialog')){
 modal.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const available=[...modal.querySelectorAll('button:enabled, a[href], [tabindex="0"]')].filter(el=>el.getClientRects().length);
  if(!available.length)return;
  const first=available[0], last=available.at(-1);
  if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus()}
 });
}
function setupPhotos(){
 const buttons=[...document.querySelectorAll('#summit .photo-open')];
 const dialog=$('photoViewer'),pane=$('photoPane');
 let index=0,origin=null;
 function magnify(full){
  pane.classList.toggle('original-size',full);
  $('photoZoom').textContent=full?'Fit':'Full size';
  pane.setAttribute('aria-label',full?'Original photograph. Scroll or use arrow keys to pan.':'Photograph');
  pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
  pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2;
 }
 function display(i){
  index=(i+buttons.length)%buttons.length;
  const button=buttons[index],photo=button.querySelector('img').cloneNode();
  photo.loading='eager';
  $('photoName').textContent=button.parentElement.querySelector('figcaption').textContent;
  $('photoNumber').textContent=(index+1)+' of '+buttons.length;
  pane.replaceChildren(photo);
  magnify(false);
 }
 buttons.forEach((button,i)=>{
   button.insertAdjacentHTML('beforeend','<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m-18 6v6h6m6 0h6v-6"/></svg></span>');
   button.onclick=()=>{origin=button;display(i);dialog.showModal()};
 });
 $('photoPrev').onclick=()=>display(index-1);
 $('photoNext').onclick=()=>display(index+1);
 $('photoClose').onclick=()=>dialog.close();
 $('photoZoom').onclick=()=>magnify(!pane.classList.contains('original-size'));
 dialog.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  if(event.target===pane && pane.classList.contains('original-size'))return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();display(index+(event.key==='ArrowLeft'?-1:1));
  }
 });
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{pane.replaceChildren();origin?.focus({preventScroll:true})});
}
setupPhotos();
