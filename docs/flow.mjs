// Poster coordinates are expressed in design units. The PNG has two pixels per unit.
import { CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from './vendor/three.core.min.js';

export const poster = 'Current_System_Design_Architecture.png';
export const palette = { blue:'#68b9ff', amber:'#ffc36b', mint:'#54e4bf', violet:'#baa3ff', red:'#ff998f' };
export const boxes = {
  bank: [80,344,386,190], broker: [490,344,386,190], client: [900,344,386,190], market: [1310,344,386,190],
  intake: [80,600,1616,144], compare: [624,852,528,191], invalid: [80,852,480,191], match: [1216,852,480,191],
  supervisor: [80,1155,1616,164], history: [80,1400,386,295], retrieval: [490,1400,386,295],
  listing: [900,1400,386,295], risk: [1310,1400,386,295], evidence: [80,1775,1616,144],
  draft: [80,2050,500,198], policy: [638,2050,500,198], review: [1196,2050,500,198],
  escalate: [80,2342,500,185], reopen: [638,2342,500,185], verify: [1196,2342,500,185],
  model:[80,2645,518,229], db:[622,2645,518,229], audit:[1164,2645,518,229], runtime:[1706,2645,518,229],
  detection:[80,3050,518,117], citations:[622,3050,518,117], safety:[1164,3050,518,117], speed:[1706,3050,518,117],
  amount:[1782,520,412,158], funds:[1782,990,412,53], hold:[1782,2334,412,147],
};
export const inputs = ['bank','broker','client','market'];
export const agents = ['history','retrieval','listing','risk'];
export const services = ['model','db','audit','runtime'];
export const metrics = ['detection','citations','safety','speed'];
export const chapters = [
  {tab:'Ingestion', title:'Collect the trade records', tint:'blue',
    summary:'Bring the bank, broker and client records together. Keep the original values and check the price units against the listing.',
    note:'The bank books 100,000 shares at £8.50 each. The trade value is £850,000. The first check is whether the records agree.'},
  {tab:'Reconciliation', title:'Find the fund mismatch', tint:'amber',
    summary:'Compare the records with deterministic rules. Only a valid trade with a discrepancy needs an investigation.',
    note:'The shares and price agree. The bank booked Fund A while the broker confirmed Fund B. Matching the amount alone would miss the break.'},
  {tab:'Investigation', title:'Reconstruct the instruction', tint:'violet',
    summary:'The LangGraph supervisor coordinates four read-only checks. Each result must refer to the same trade and source versions.',
    note:'The later email asks for Fund A. The evidence does not establish whether the sender could authorise a change.'},
  {tab:'Review', title:'Hold the correction', tint:'amber',
    summary:'The proposed workflow checks a recommendation against the evidence. Only a verified, approved proposal can reach a simulated replay.',
    note:'Ask the analyst to verify the sender’s authority and request the latest broker allocation. The original booking stays unchanged.'},
  {tab:'Services', title:'Keep the evidence traceable', tint:'blue',
    summary:'The target design separates tool permissions, durable state, tracing and local replay. The interactive demo uses synthetic data.',
    note:'A reviewer needs to know which version of the instruction was used, which checks ran and who made the decision.'},
  {tab:'Evaluation', title:'Test the decision', tint:'mint',
    summary:'Compare rules, a single agent and the supervised workflow on identical unseen cases. These are proposed measures.',
    note:'For this case, a correct result flags the fund mismatch, cites the conflicting records and blocks any change until authority is verified.'},
];

export function route(points, radius=0) {
  const path = new CurvePath();
  const pts = points.map(([x,y,z=0]) => new Vector3(x,y,z));
  let from = pts[0];
  for (let i=1; i<pts.length; i++) {
    const p=pts[i], next=pts[i+1];
    if (radius && next) {
      const r=Math.min(radius, from.distanceTo(p)/2, p.distanceTo(next)/2);
      const a=p.clone().lerp(from, r/from.distanceTo(p));
      const b=p.clone().lerp(next, r/p.distanceTo(next));
      path.add(new LineCurve3(from,a));
      path.add(new QuadraticBezierCurve3(a,p,b));
      from=b;
    } else {
      path.add(new LineCurve3(from,p));
      from=p;
    }
  }
  return path;
}

// Intervals are seconds on the looping GitHub poster. All four checks join before review.
export const duration = 18;
export const signals = [];
export const accents = [];
function signal(start,end,tint,...points) { signals.push({start,end,tint,path:route(points)}); }
function accent(name,start,end,tint='blue') { accents.push({name,start,end,tint}); }
[273,683,1093,1503].forEach((x,i)=>{
  const t = (i%3)*0.16;
  accent(inputs[i],0.1+t,2.1+t,i===3?'mint':'blue');
  signal(0.55+t,2.35,'blue',[x,534],[x,565],[888,565],[888,600]);
  signal(6.4,8.1+t,'violet',[888,1319],[888,1358],[x,1358],[x,1400]);
  accent(agents[i],7.85+t,10+t,'violet');
  signal(9.45+t,11.1,'mint',[x,1695],[x,1735],[888,1735],[888,1775]);
  accent(services[i],15.4+i*.22,17.3+i*.19);
  accent(metrics[i],16.0+i*.18,17.45+i*.16,'mint');
});
accent('amount',0.16,3.7);
accent('intake',2.1,3.85);
signal(2.3,2.99,'blue',[547,673],[587,673]);
signal(2.99,3.68,'blue',[1112,673],[1152,673]);
signal(3.65,4.48,'blue',[888,744],[888,852]);
accent('compare',4.08,5.9,'amber');
accent('funds',4.27,6.48,'amber');
signal(5.02,6.03,'amber',[888,1043],[888,1155]);
accent('supervisor',5.85,7.88);
signal(7.5,10.73,'blue',[1794,1317],[1794,1659]);
accent('evidence',10.85,12.68,'amber');
signal(11.87,13.25,'amber',[888,1919],[888,2015],[330,2015],[330,2050]);
accent('draft',13.03,14.3,'violet');
signal(13.7,14.41,'violet',[580,2147],[638,2147]);
accent('policy',14.18,15.41);
signal(14.72,15.48,'amber',[1138,2147],[1196,2147]);
accent('review',15.12,17.2,'amber');
accent('hold',15.65,17.96,'amber');

