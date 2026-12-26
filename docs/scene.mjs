import * as T from './vendor/three.module.min.js';
import {boxes, palette, inputs, agents, services, metrics, route} from './flow.mjs';

// Each face is a crop of the original PNG. Coordinates and dimensions below refer
// to the poster at half its pixel resolution. Only the spacing changes on screen.
export function layout(stage, mobile) {
  const cards=[], paths=[];
  const add=(key,x,y,colour='blue',dim=false,src=boxes[key])=>{
    const [, ,w,h]=src;
    cards.push({key,x,y,w,h,src,colour,dim});
  };
  function link(colour,...points) { paths.push({colour,points}); }
  function grid(keys,stepX,stepY,tint) {
    keys.forEach((key,i)=>add(key,(i%2)*stepX,Math.floor(i/2)*stepY,tint));
  }
  if (stage===0 || stage===2) {
    const checks=stage===2, keys=checks?agents:inputs;
    const colour=checks?'violet':'blue', base=checks?295:190;
    if(mobile) {
      grid(keys,438,base+100,colour);
      for(const x of [193,631]){
        link(colour,[x,base],[x,base+100]);
        link(checks?'mint':'blue',[x,2*base+100],[x,2*base+149],[412,2*base+149],[412,2*base+193]);
      }
      if(checks) add('evidence',180,2*base+193,'amber',false,[96,1790,464,54]);
      else add('intake',186,2*base+193,'blue',false,[88,612,452,122]);
    } else {
      const bottom=base+182;
      keys.forEach((key,i)=>{
        const x=i*425;
        add(key,x,0,i===3&&!checks?'mint':colour);
        link(checks?'mint':'blue',[x+193,base],[x+193,base+88],[830.5,base+88],[830.5,bottom]);
      });
      add(checks?'evidence':'intake',22.5,bottom,checks?'mint':'blue');
    }
  } else if (stage===1) {
    if(mobile) {
      add('compare',0,0,'amber');
      add('funds',58,254,'amber');
      add('supervisor',0,370,'blue',false,[92,1167,528,66]);
      link('amber',[264,191],[264,254]); link('amber',[264,307],[264,370]);
    } else {
      add('compare',590,0,'amber');add('invalid',0,0,'red',true);add('match',1228,0,'mint',true);
      add('supervisor',46,400);
      link('muted',[590,95],[480,95]);link('muted',[1118,95],[1228,95]);link('amber',[854,191],[854,400]);
    }
  } else if (stage===3) {
    if(mobile) {
      ['draft','policy','review'].forEach((key,i)=>add(key,0,i*278,['violet','blue','amber'][i]));
      link('violet',[250,198],[250,278]);link('amber',[250,476],[250,556]);
    } else {
      ['draft','policy','review','escalate','reopen','verify'].forEach((key,i)=>
        add(key,i%3*620,i<3?0:390,['violet','blue','amber','amber','amber','mint'][i],i>2));
      link('violet',[500,99],[620,99]);link('amber',[1120,99],[1240,99]);
      link('muted',[870,198],[870,293],[250,293],[250,390]);
      link('muted',[1390,198],[1390,327],[870,327],[870,390]);link('muted',[1570,198],[1570,390]);
    }
  } else {
    const keys = stage===4 ? services : metrics, colour=stage===4?'blue':'mint';
    const h=boxes[keys[0]][3];
    if(mobile) keys.forEach((key,i)=>add(key,0,i*(h+28),colour));
    else grid(keys,620,h+87,colour);
  }
  return {cards,paths,width:Math.max(...cards.map(c=>c.x+c.w)),height:Math.max(...cards.map(c=>c.y+c.h))};
}

function spriteTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'), g=ctx.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff80');g.addColorStop(.57,'#ffffff24');g.addColorStop(1,'#fff0');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  return new T.CanvasTexture(canvas);
}

function faceTexture(image,[x,y,w,h]) {
  const surface=document.createElement('canvas');
  surface.width=w*2;surface.height=h*2;
  const ctx=surface.getContext('2d');
  ctx.beginPath();ctx.roundRect(0,0,w*2,h*2,32);ctx.clip();
  // The unboxed metrics and the allocation row need a gutter on a raised face.
  const gutter=(y>=3050||y===990)?20:0;
  if(gutter){
    ctx.fillStyle='#0a101a';ctx.fillRect(0,0,w*2,h*2);
  }
  const scale=(w-gutter*2)/w;
  ctx.drawImage(image,x*2,y*2,w*2,h*2,gutter*2,h*(1-scale),w*scale*2,h*scale*2);
  const map=new T.CanvasTexture(surface);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function makeScene(el,image) {
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.setClearColor(0,0);
  el.replaceChildren(canvas);
  const camera=new T.PerspectiveCamera(30,1,5,18000);
  const scene=new T.Scene(), root=new T.Group();
  scene.add(root);
  scene.add(new T.HemisphereLight(0xd4ecff,0x334577,1.8));
  const key=new T.DirectionalLight(0xc1ddff,2.1);key.position.set(-300,400,200);scene.add(key);
  const halo=spriteTexture(), pointer=new T.Vector2();
  let cards=[], packs=[], start=0, mobile, stage, dims, depth=1;
  canvas.addEventListener('pointermove',e=>{
    const b=canvas.getBoundingClientRect();
    pointer.set((e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5);
  });
  canvas.addEventListener('pointerleave',()=>pointer.set(0,0));
  function release(){
    const used=new Set();
    root.traverse(o=>{
      for(const a of [o.geometry,o.material,o.material?.map]) {
        if(a && a!==halo && !used.has(a)){a.dispose();used.add(a);}
      }
    });
    root.clear(); cards=[]; packs=[];
  }
  function rebuild(index,time) {
    release();stage=index;start=time;mobile=el.clientWidth<640;
    dims=layout(index,mobile);
    const point=([x,y])=>[x-dims.width/2,dims.height/2-y,0];
    for (const {src,x,y,w,h,colour,dim} of dims.cards) {
      const group=new T.Group(), c=palette[colour];
      const r=16;
      const shape=new T.Shape();
      shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
      shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
      shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
      shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
      const block=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:15,bevelThickness:2.5,bevelSize:2.5,bevelSegments:3}),
        new T.MeshStandardMaterial({color:0x193450,roughness:.42,metalness:.38,emissive:c}));
      block.position.z=-18;
      const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:faceTexture(image,src),alphaTest:.4,color:dim?0x97a2b0:0xffffff}));
      group.add(block,face);
      group.position.set(...point([x+w/2,y+h/2]));root.add(group);
      cards.push({group,block,dim});
    }
    for(const {points,colour} of dims.paths){
      const muted=colour==='muted', color=muted?0x3b4c60:palette[colour];
      const path=route(points.map(point),18);
      const rail=new T.Mesh(new T.TubeGeometry(path,80,muted?1.65:2.2,8,false),
        new T.MeshBasicMaterial({color,transparent:true,opacity:muted?.61:.56}));
      root.add(rail);
      if(muted) continue;
      const bead=new T.Mesh(new T.SphereGeometry(8,20,14),new T.MeshStandardMaterial({color:0xffffff,emissive:color,emissiveIntensity:1}));
      const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false}));
      glow.scale.set(94,94,1);bead.add(glow);root.add(bead);
      const tail=Array.from({length:16},(_,i)=>{
        const shard=new T.Mesh(new T.SphereGeometry(6*(1-i/17),8,6),new T.MeshBasicMaterial({color,transparent:true,opacity:1-i/16}));
        root.add(shard);return shard;
      });
      packs.push({path,bead,tail});
    }
    fit();
  }
  function fit(){
    const w=el.clientWidth, h=el.clientHeight;
    if(!w||!h||!dims)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    const span=Math.max(dims.height+34,(dims.width+44)/camera.aspect);
    camera.position.z=span/(2*Math.tan(Math.PI/12))+(mobile?84:102);
    camera.updateProjectionMatrix();
  }
  function render(t,tilt,still=false) {
    depth=tilt?1:0;
    const elapsed=t-start;
    const reach=still?1:T.MathUtils.clamp(elapsed/.75,0,1);
    root.rotation.x=depth*(.102+.025*Math.sin(t*.78)+pointer.y*.15);
    root.rotation.y=depth*(.035*Math.sin(t*.56)+pointer.x*.17);
    root.position.y=depth*4;
    root.scale.setScalar(.94+.06*(1-Math.pow(1-reach,3)));
    cards.forEach(({group,block,dim},i)=>{
      const f=still?1:T.MathUtils.smootherstep(elapsed-i*.065,0,.68);
      const pulse=still?.5:.5+.5*Math.cos(i*1.7-2.4*t);
      group.position.z=(dim?-12:6+11*pulse)*depth-80*(1-f);
      group.rotation.x=depth*(.14*(1-f));
      block.material.emissiveIntensity=(dim?.025:.12+.36*pulse)*f;
    });
    packs.forEach(({path,bead,tail},i)=>{
      const progress=((t*.48+i*.22)%1.28)/1.28;
      const place=(mesh,v)=>{
        mesh.visible=v>=0 && v<=1;
        if(mesh.visible){path.getPoint(v,mesh.position);mesh.position.z+=3+Math.sin(v*Math.PI)*18*depth;}
      };
      place(bead,progress);tail.forEach((dot,j)=>place(dot,progress-(j+1)*Math.min(.012,5/path.getLength())));
    });
    renderer.render(scene,camera);
  }
  return {rebuild,render,resize(time){if(mobile!==(el.clientWidth<640))rebuild(stage,time);else fit();}};
}

