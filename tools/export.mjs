// Render the Three.js trajectories into a script-free animation that a README can play.
// Usage: node tools/export.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { poster, boxes, inputs, agents, signals, accents, palette, duration, route } from '../docs/flow.mjs';

const file = name=>new URL('../docs/'+name,import.meta.url);
const png = readFileSync(file(poster));
if (png.readUInt32BE(16)!==4608 || png.readUInt32BE(20)!==6420) throw Error('Unexpected texture atlas dimensions');
const fixed = n=> +n.toFixed(2);
const pos = p=>fixed(p.x)+','+fixed(p.y);
const stamp = t=>fixed(100*t/duration)+'%';
const base = '<image id="master" width="2304" height="3210" href="data:image/png;base64,'+png.toString('base64')+'"/>';
function render(w,h,content,lights,wires) {
  let art='', css='';
  for (const [i,{box,start,end,tint}] of lights.entries()) {
    const [x,y,bw,bh]=box;
    const c=palette[tint];
    css+='@keyframes focus'+i+'{0%,'+stamp(start)+',100%{opacity:0}'+stamp(start+.32)+','+stamp(end-.32)+'{opacity:1}'+stamp(end)+'{opacity:0}}\n';
    art+='<g style="animation:focus'+i+' '+duration+'s ease-in-out infinite" opacity="0" stroke="'+c+'" fill="none">';
    for(const [size,opacity] of [[16,.08],[8,.18],[3.6,.94]]) art+='<rect x="'+x+'" y="'+y+'" rx="17" width="'+bw+'" height="'+bh+'" stroke-width="'+size+'" opacity="'+opacity+'"/>';
    art+='</g>';
  }
  for (const [i,{path,tint,start,end}] of wires.entries()) {
    const color=palette[tint];
    // Sample along the length in Three.js, so packet velocity is independent of segment length.
    const length=path.getLength();
    const samples=Math.ceil(length/5);
    const pathData='M'+Array.from({length:samples+1},(_,j)=>pos(path.getPoint(j/samples))).join(' L');
    const tail=Math.min(length*.48,85);
    css+='@keyframes travel'+i+'{0%,'+stamp(start)+'{stroke-dashoffset:0;opacity:0}'+stamp(start+.1)+'{opacity:1}'+stamp(end-.1)+'{opacity:1}'+stamp(end)+',100%{stroke-dashoffset:-'+fixed(length)+';opacity:0}}\n';
    for(const [size,opacity,span,c] of [[18,.19,tail,color],[7,.86,tail*.77,color],[24,.22,1,color],[13,.96,1,color],[6,1,1,'#fff']]) {
      art+='<path d="'+pathData+'" fill="none" stroke="'+c+'" stroke-width="'+size+'" stroke-linecap="round" stroke-dasharray="0 0.01 '+fixed(span)+' '+fixed(length+tail+10)+'" stroke-opacity="'+opacity+'" opacity="0" style="animation:travel'+i+' '+duration+'s linear infinite"/>';
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="heading note">
<title id="heading">TradeOps AI · Current System Design Architecture</title>
<desc id="note">A simulated £850,000 trade has different allocations at the bank and broker. Four read-only investigations converge at the evidence checkpoint. A human must verify the instruction before a correction.</desc>
<defs>${base}<style>${css}@media(prefers-reduced-motion:reduce){.motion{display:none}}</style></defs>
<rect width="100%" height="100%" fill="#0a101a"/>${content}<g class="motion">${art}</g></svg>\n`;
}

function mobile() {
  // Recompose the original artwork in two columns for narrow profile views.
  const blocks=[], paths=[];
  let body='';
  function label(x,y,t,size,c='#f3f7ff',weight=650) {
    body+='<text x="'+x+'" y="'+y+'" font-family="Segoe UI,Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+c+'">'+t+'</text>';
  }
  function crop(src,x,y,w,start,end,tint='blue') {
    const h=fixed(src[3]*w/src[2]);
    body+='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+src.join(' ')+'" overflow="hidden"><use href="#master"/></svg>';
    if(start!==null)blocks.push({box:[x,y,w,h],start,end,tint});
  }
  function wire(start,end,tint,...pts) {
    const path=route(pts,10);
    body+='<path d="M'+path.getPoints(6).map(pos).join(' L')+'" stroke="#577ba2" fill="none" stroke-width="3"/>';
    paths.push({start,end,path,tint});
  }
  crop([79,47,282,62],32,32,275,null);
  label(570,72,'IN DEVELOPMENT',23,palette.blue);
  label(30,151,'Current System Design Architecture',44);
  label(32,201,'UK equities  /  Simulated trade  BRK-10482',29,'#bacadf',450);
  label(32,280,'01    Collect the records',35,palette.blue);
  inputs.forEach((id,i)=>crop(boxes[id],32+(i%2)*410,316+Math.floor(i/2)*214,386,.12+i*.32,2.5+i*.22));
  for(const x of [225,635])wire(2.45,4.12,'blue',[x,720],[x,758],[430,758],[430,805]);
  crop(boxes.compare,166,805,528,3.96,5.96,'amber');
  wire(5.4,6.45,'amber',[430,996],[430,1048]);
  label(32,1090,'02    Investigate the fund mismatch',35,palette.violet);
  crop([96,1163,572,64],194,1120,472,null);
  for(const x of [225,635])wire(6.5,8,'violet',[430,1184],[430,1215],[x,1215],[x,1250]);
  agents.forEach((id,i)=>crop(boxes[id],32+(i%2)*410,1250+Math.floor(i/2)*319,386,7.8+i*.48,11.1+i*.31,'violet'));
  for(const x of [225,635])wire(11.2,12.7,'mint',[x,1864],[x,1904],[430,1904],[430,1958]);
  label(32,2003,'03    Request analyst review',35,palette.amber);
  label(32,2072,'The bank booked Fund A. The broker confirmed',32,'#d1dff1',400);
  label(32,2116,'Fund B. Who authorised the change?',32,'#d1dff1',400);
  crop(boxes.hold,142,2176,576,13.55,17.93,'amber');
  label(32,2460,'Open the complete architecture  ↗',32,palette.blue);
  return render(860,2516,body,blocks,paths);
}
const full=render(2304,3210,'<use href="#master"/>',accents.map(a=>({...a,box:boxes[a.name]})),signals);
for (const [name,svg] of [['architecture.svg',full],['architecture-mobile.svg',mobile()]]) {
  if(process.argv.includes('--check')) {
    if (readFileSync(file(name),'utf8')!==svg) throw Error('Rebuild '+name);
  } else writeFileSync(file(name),svg);
  console.log(name, Buffer.byteLength(svg));
}

