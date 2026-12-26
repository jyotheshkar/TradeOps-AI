import {chapters, palette} from './flow.mjs';
import {makeScene} from './scene.mjs?v=0.2.1';

const $=id=>document.getElementById(id);
const still=matchMedia('(prefers-reduced-motion: reduce)');
const seconds=9, duration=seconds*chapters.length;
const bounds=[ [266,758],[770,1324],[1060,1938],[1940,2546],[2550,2892],[2900,3193] ];
const status=['Trade received','Allocation break','Authority unverified','Awaiting evidence','Audit trail','Expected outcome'];
let playing=!still.matches, depth=!still.matches, current=-1, clock=0, previous=0, refresh=0, frame=0;
let scene, resume=false;
const image=$('poster');
await image.decode();
$('tour').hidden=false;
$('diagram').hidden=true;
function crop(i) {
  const [start,end]=bounds[i];
  const x=48, width=i<4?1682:2208, height=end-start;
  const c=document.createElement('canvas');c.width=width*2;c.height=height*2;
  c.getContext('2d').drawImage(image,x*2,start*2,c.width,c.height,0,0,c.width,c.height);
  return c.toDataURL();
}
try{scene=makeScene($('stage'),image);}catch(e){console.warn('Using two-dimensional stage view',e);}
function useFallback(){
  scene=null;
  $('tilt').hidden=true;
  const preview=document.createElement('img');preview.className='fallback';preview.alt='Stage detail';
  preview.addEventListener('click',()=> $('zoom').click());
  $('stage').replaceChildren(preview);
  if(current>=0)preview.src=crop(current);
}
if(!scene)useFallback();
else $('stage').querySelector('canvas').addEventListener('webglcontextlost',useFallback);
const buttons=chapters.map(({tab,tint},i)=>{
  const b=document.createElement('button');
  b.innerText=tab;b.style.setProperty('--colour',palette[tint]);b.setAttribute('aria-label',(i+1)+' · '+tab);
  b.addEventListener('click',()=>go(i));
  $('chapters').append(b);return b;
});
const digits=n=>String(n).padStart(2,'0');
function ui(){
  $('toggle').setAttribute('aria-label',playing?'Pause replay':clock===duration?'Replay from start':'Play replay');
  $('toggle').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M6 5H10V19H6ZM14 5H18V19H14Z':'M7 4L20 12L7 20Z')+'"/></svg>';
  $('tilt').setAttribute('aria-pressed',String(depth));
}
function draw(){
  const i=Math.min(chapters.length-1,Math.floor(clock/seconds));
  if(i!==current){
    current=i;
    const c=chapters[i];
    document.documentElement.style.setProperty('--accent',palette[c.tint]);
    $('chapter').textContent=digits(i+1)+' / '+digits(chapters.length);
    $('title').textContent=c.title;$('summary').textContent=c.summary;
    $('status').textContent=status[i];$('note').textContent=c.note;
    $('stage').dataset.step=String(i+1);
    $('stage').setAttribute('aria-label',c.tab+'. '+c.summary);
    buttons.forEach((b,n)=>n===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    if(scene)scene.rebuild(i,clock);
    else $('stage').querySelector('.fallback').src=crop(i);
  }
  buttons.forEach((b,j)=>b.style.setProperty('--progress',(Math.max(0,Math.min(1,clock/seconds-j))*100)+'%'));
  $('clock').textContent='0:'+digits(Math.floor(clock))+' / 0:'+digits(duration);
  scene?.render(clock,depth,!playing);
}
function tick(now){
  frame=0;
  if(!playing||document.hidden||$('tour').hidden)return;
  if(previous)clock=Math.min(duration,clock+Math.min(.2,(now-previous)/1000));
  previous=now;
  if(clock>=duration){playing=false;ui();}
  if(now-refresh>1000/40||!playing){draw();refresh=now;}
  if(playing)frame=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(frame);previous=0;ui();draw();
  if(playing&&!document.hidden&&!$('tour').hidden)frame=requestAnimationFrame(tick);
}
function go(i){
  current=-1;
  clock=((i+chapters.length)%chapters.length)*seconds;
  schedule();
}
function changeView(chart){
  $('tour').hidden=chart;$('diagram').hidden=!chart;
  $('replay').setAttribute('aria-pressed',String(!chart));$('chart').setAttribute('aria-pressed',String(chart));
  if(!chart)scene?.resize(clock);
  window.scrollTo(0,0);schedule();
}
$('toggle').onclick=()=>{if(clock===duration)clock=0;playing=!playing;schedule();};
$('prev').onclick=()=>go(current-1);
$('next').onclick=()=>go(current+1);
$('tilt').onclick=()=>{depth=!depth;schedule();};
$('chart').onclick=()=>changeView(true);
$('replay').onclick=()=>changeView(false);
$('zoom').onclick=()=>{
  resume=playing;playing=false;schedule();
  $('detail-title').textContent=chapters[current].tab;
  $('slice').src=crop(current);$('slice').alt=chapters[current].summary;
  $('detail-note').textContent=chapters[current].note;
  $('detail').showModal();$('slice').parentElement.scrollLeft=0;
};
$('close').onclick=()=>$('detail').close();
$('detail').onclose=()=>{playing=resume;schedule();};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('detail').open||$('tour').hidden)return;
  if(e.key==='ArrowRight')go(current+1);
  if(e.key==='ArrowLeft')go(current-1);
  if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();$('toggle').click();}
});
still.addEventListener('change',()=>{if(still.matches){playing=depth=resume=false;schedule();}});
document.addEventListener('visibilitychange',schedule);
new ResizeObserver(()=>{if(!$('tour').hidden){scene?.resize(clock);draw();}}).observe($('stage'));
schedule();

