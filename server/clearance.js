'use strict';

const RANGE=1400,MARGIN=200,HEIGHT=300,VERTICAL=100,MIN=75,MAX=240;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const valid=p=>p&&[p.x,p.y,p.z].every(Number.isFinite)&&typeof p.map==='string'&&Number.isInteger(p.world);
const same=(a,b)=>a.map===b.map&&a.world===b.world&&Math.abs(a.z-b.z)<250;
function makeAnchor(p,horizontal,vertical){
 if(!valid(p)||!Number.isFinite(horizontal)||horizontal<0||horizontal>RANGE||!Number.isFinite(vertical)||vertical<0||vertical>VERTICAL)return null;

 const clearance=Math.floor(Math.max(0,horizontal*.90-MARGIN));
 if(clearance<MIN)return null;
 return {...p,z:p.z+HEIGHT,clearance,vertical:Math.floor(vertical)};
}
class Clearance{
 constructor(rows=[]){const outside=Array.isArray(rows?.outside)?rows.outside:[];rows=Array.isArray(rows)?rows:rows?.anchors;this.rows=[];this.outside=outside.filter(valid).slice(-600);this.revision=0;for(const p of Array.isArray(rows)?rows:[])if(valid(p)&&Number.isFinite(p.clearance)&&p.clearance>=MIN&&p.clearance<=RANGE&&Number.isFinite(p.vertical)&&p.vertical>=0&&p.vertical<=VERTICAL&&this.rows.length<MAX)this.rows.push(p);}
 add(p){if(!p||this.rows.length>=MAX||this.rows.some(q=>same(q,p)&&dist(q,p)<300))return false;this.rows.push(p);this.revision++;return true;}
 observeOutside(p){if(!valid(p)||this.outside.some(q=>same(q,p)&&dist(q,p)<150))return;if(this.outside.length>=600)this.outside.shift();this.outside.push(p);this.revision++;}
 needs(p){return this.rows.length<MAX&&!this.rows.some(q=>q.map===p.map&&q.world===p.world&&Math.abs(q.z-p.z-HEIGHT)<250&&dist(q,p)<300);}
 points(world){const cell=800,buckets=new Map(),key=(map,x,y)=>JSON.stringify([map,x,y]);for(const q of this.outside){if(q.world!==world)continue;const k=key(q.map,Math.floor(q.x/cell),Math.floor(q.y/cell));if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(q);}const candidates=this.rows.filter(p=>p.world===world).map(p=>{let clearance=p.clearance;const r=clearance+MARGIN;for(let x=Math.floor((p.x-r)/cell);x<=Math.floor((p.x+r)/cell);x++)for(let y=Math.floor((p.y-r)/cell);y<=Math.floor((p.y+r)/cell);y++)for(const q of buckets.get(key(p.map,x,y))||[])if(Math.abs(q.z+HEIGHT-p.z)<250)clearance=Math.min(clearance,Math.max(0,dist(p,q)-MARGIN));return {...p,clearance:Math.floor(clearance)};}).filter(p=>p.clearance>=MIN);const chosen=[],distances=candidates.map(p=>p.clearance);while(chosen.length<24&&candidates.length){let best=-1,score=-1;for(let i=0;i<candidates.length;i++){const p=candidates[i],d=distances[i];if(chosen.length&&d<350)continue;const v=d+Math.min(p.clearance,1000)*.15;if(v>score){best=i;score=v;}}if(best<0)break;const p=candidates.splice(best,1)[0];distances.splice(best,1);const first=chosen.length===0;chosen.push(p);for(let i=0;i<candidates.length;i++){const d=same(candidates[i],p)?dist(candidates[i],p):100000;distances[i]=first?d:Math.min(distances[i],d);}}return chosen;}

}

function confine(p,m,requestedRadius){const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy),limit=Math.max(0,Math.min(700,p.clearance*.55,p.clearance-100)),scale=d>limit?limit/d:1;const x=p.x+dx*scale,y=p.y+dy*scale,z=p.z+Math.max(-p.vertical,Math.min(p.vertical,m.z-p.z));return {move:{...m,x,y,z},radius:Math.max(1,Math.floor(Math.min(requestedRadius,Math.max(650,Math.min(1600,p.clearance+MARGIN+450)))))};}
function orderAlongHall(points){if(points.length<2)return points.slice();const x=points.reduce((s,p)=>s+p.x,0)/points.length,y=points.reduce((s,p)=>s+p.y,0)/points.length;let xx=0,yy=0,xy=0;for(const p of points){xx+=(p.x-x)**2;yy+=(p.y-y)**2;xy+=(p.x-x)*(p.y-y);}const a=.5*Math.atan2(2*xy,xx-yy),dx=Math.cos(a),dy=Math.sin(a);return points.slice().sort((p,q)=>(p.x-q.x)*dx+(p.y-q.y)*dy||p.x-q.x||p.y-q.y);}
module.exports={orderAlongHall,RANGE,MARGIN,HEIGHT,VERTICAL,makeAnchor,Clearance,confine};
