import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout} from '../docs/scene.mjs';
import {chapters,signals,accents,boxes,duration,poster} from '../docs/flow.mjs';

test('all cards and crops have valid bounds in each layout',()=>{
  for(const mobile of [false,true])for(const i of chapters.keys()) {
    const {cards,width,height}=layout(i,mobile);
    for(const a of cards) {
      const [x,y,w,h]=a.src;
      assert.ok(x>=0 && y>=0 && x+w<=2304 && y+h<=3210);
      assert.ok(a.x>=0 && a.y>=0 && a.x+w<=width && a.y+h<=height);
      for(const b of cards) if(a!==b)
        assert.ok(a.x+w<=b.x || b.x+b.w<=a.x || a.y+h<=b.y || b.y+b.h<=a.y);
    }
  }
});

test('a complete trace stops at review without an approval animation',()=>{
  for(const step of [...signals,...accents]) {
    assert.ok(step.start>=0 && step.end>step.start && step.end<=duration);
    if(step.name)assert.ok(boxes[step.name]);
    if(step.path)assert.ok(step.path.getPoints(50).every(p=>Number.isFinite(p.length())));
  }
  assert.ok(accents.some(s=>s.name==='hold'));
  assert.ok(!accents.some(s=>['match','verify'].includes(s.name)));
});

test('both embedded previews use the exact poster and no remote resources',()=>{
  const png=readFileSync(new URL('../docs/'+poster,import.meta.url)).toString('base64');
  for(const file of ['architecture.svg','architecture-mobile.svg']){
    const svg=readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
    assert.ok(svg.includes('base64,'+png+'"'));
    assert.ok(svg.includes('prefers-reduced-motion'));
    assert.doesNotMatch(svg,/<script|href="https?:/);
  }
});
