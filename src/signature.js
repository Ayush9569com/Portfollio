// The paths follow the center lines of the Allison lettering at 200 SVG units.
// Reveal the actual type through an ink mask so its thick and thin lines stay intact.
function setupSignature(name, motion) {
  const host = document.getElementById('signature');
  host.textContent = name;
  if (name !== 'Ayush Jaiswal' || !window.IntersectionObserver || !document.fonts) return;

  const strokes = [
    'M83 145 C101 130 119 83 91 89 C51 93 7 158 8 189 C8 220 55 209 99 168 Q148 119 193 63',
    'M205 56 C195 80 151 155 153 179 Q154 199 179 177',
    'M104 139 Q132 132 192 129',
    'M201 130 Q175 207 234 131 Q210 209 188 217 Q174 222 176 200',
    'M259 137 C236 164 226 207 282 142 Q257 199 287 175',
    'M327 147 C339 112 289 142 304 164 Q323 187 282 186 L324 177',
    'M347 144 C402 101 379 61 352 130 Q308 231 359 157 C376 144 372 201 396 175',
    'M509 121 C415 189 482 59 534 58 C570 58 484 215 439 225 C405 222 511 135 534 135',
    'M565 140 C542 115 495 221 551 160 L560 141 Q535 203 568 174',
    'M594 147 Q558 210 602 175',
    'M599 135 L613 120',
    'M634 147 C648 111 596 143 610 164 Q629 187 589 186 L630 177',
    'M657 147 C629 200 663 162 675 159 C681 158 659 221 715 147',
    'M762 140 C741 115 690 221 747 159 L756 140 Q731 203 765 174',
    'M779 172 Q840 68 818 96 C787 134 743 228 795 179'
  ];
  const replay = document.getElementById('replaySignature');
  const ns='http://www.w3.org/2000/svg';
  const make=(parent,tag,props={})=>{
    const element=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(props))element.setAttribute(key,value);
    parent.append(element);
    return element;
  };
  const svg=make(host,'svg',{viewBox:'-14 0 874 276','aria-hidden':'true',class:'handwriting'});
  const mask=make(make(svg,'defs'),'mask',{id:'inkTrail',maskUnits:'userSpaceOnUse',x:0,y:0,width:844,height:236});
  const ink=make(mask,'g',{stroke:'white','stroke-width':19,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});
  const trace=strokes.map(d=>{
    const path=make(ink,'path',{d});
    const length=path.getTotalLength();
    path.setAttribute('stroke-dasharray',length+' '+(length+1));
    return {path,length,duration:Math.max(70,length*.88)};
  });
  const text=make(svg,'text',{x:20,y:180,fill:'currentColor','font-family':'Allison','font-size':200});
  text.textContent=name;
  const flourish=make(svg,'path',{d:'M823 220 C687 201 375 234 126 267 Q371 243 616 237',fill:'none',stroke:'var(--accent)','stroke-width':3.4,'stroke-linecap':'round'});
  const swash=flourish.getTotalLength();
  flourish.setAttribute('stroke-dasharray',swash+' '+(swash+1));
  trace.push({path:flourish,length:swash,duration:570});
  const nib=make(svg,'g',{class:'pen-tip',opacity:0});
  // Pen origin is the point contacting the paper.
  nib.innerHTML='<g transform="rotate(40)"><path fill="#322018" stroke="#ffc484" stroke-width="2" d="M-10 -38V-88Q0 -100 10 -88V-38Z"/><path fill="#ff9655" d="M-6 -82L-6 -45H-3V-82Z"/><path fill="#ffb255" stroke="#8d480e" stroke-width="1" d="M-8 -34H8L11 -18L0 0L-11 -18Z"/><path fill="#ffe7ad" d="M-8 -32L-9 -19L-2 -5L-4 -31Z"/><path d="M0 -16V0" stroke="#532812" stroke-width="2"/><circle cy="-17" r="3" fill="#532812"/><rect x="-12" y="-40" width="24" height="7" rx="2" fill="#ffb562"/></g>';

  host.firstChild.remove();
  host.setAttribute('role','img');
  host.setAttribute('aria-label',name);
  host.classList.add('has-ink');
  let frame=0, started=false;
  function finish(){
    cancelAnimationFrame(frame);
    text.removeAttribute('mask');
    flourish.setAttribute('stroke-dashoffset',0);
    nib.setAttribute('opacity',0);
  }
  function play(){
    if(started || motion.matches)return;
    started=true;
    cancelAnimationFrame(frame);
    for(const {path,length} of trace)path.setAttribute('stroke-dashoffset',length+0.5);
    text.setAttribute('mask','url(#inkTrail)');
    nib.setAttribute('opacity',1);
    let index=0, start=performance.now(), lift=0, previous;
    function step(now){
      const {path,length,duration}=trace[index];
      const elapsed=Math.max(0,now-start);
      if(elapsed<lift){
        const p=elapsed/lift, next=path.getPointAtLength(0);
        const x=previous.x+(next.x-previous.x)*p;
        const y=previous.y+(next.y-previous.y)*p-20*Math.sin(Math.PI*p);
        nib.setAttribute('transform','translate('+x+' '+y+')');
      }else{
        const t=Math.min(1,(elapsed-lift)/duration);
        const distance=length*(t-.045*Math.sin(2*Math.PI*t));
        path.setAttribute('stroke-dashoffset',length-distance);
        const pos=path.getPointAtLength(distance);
        nib.setAttribute('transform','translate('+pos.x+' '+pos.y+')');
        if(t===1){
          if(++index===trace.length){finish();return}
          if(index===trace.length-1)text.removeAttribute('mask');
          previous=pos;
          const next=trace[index].path.getPointAtLength(0);
          lift=Math.min(110,20+Math.hypot(next.x-pos.x,next.y-pos.y)*.43);
          start=now;
        }
      }
      frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  motion.addEventListener?.('change',()=>{
    finish();
    replay.hidden=motion.matches;
  });
  replay.addEventListener('click',()=>{
    started=false;
    play();
  });
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){
      finish();
      started=false;
      if(!motion.matches){
        text.setAttribute('mask','url(#inkTrail)');
        for(const {path,length} of trace)path.setAttribute('stroke-dashoffset',length+0.5);
      }
    }else if(entry.intersectionRatio>=.55)play();
  },{threshold:[0,.55]});
  document.fonts.load('200px Allison',name).then(fonts=>{
    if(fonts.length){
      replay.hidden=motion.matches;
      observer.observe(host);
    }
  }).catch(finish);
}

