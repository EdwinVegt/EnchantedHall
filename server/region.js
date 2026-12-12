'use strict';


const REGION='HOG_GreatHall', CELL=150, BUCKET=1000, MAX=12000;
const valid=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function isInside(loc,world,z){return !!loc&&loc.regionId===REGION&&world===z.world&&!!loc.areaId;}
class RegionSamples{
  constructor(rows=[]){this.cells=new Set();this.buckets=new Map();this.groups=new Set();this.revision=0;this.rows=[];this.dirty=false;for(const p of Array.isArray(rows)?rows:[])this.add(p);this.dirty=false;}
  add(p){if(!valid(p)||typeof p.map!=='string'||!p.map||!Number.isInteger(p.world)||this.rows.length>=MAX)return false;
    const k=JSON.stringify([p.map,p.world,Math.floor(p.x/CELL),Math.floor(p.y/CELL),Math.floor(p.z/CELL)]);if(this.cells.has(k))return false;
    this.cells.add(k);const q={map:p.map,world:p.world,x:p.x,y:p.y,z:p.z};this.rows.push(q);this.groups.add(JSON.stringify([p.map,p.world]));this.revision++;const b=this.key(p.map,p.world,Math.floor(p.x/BUCKET),Math.floor(p.y/BUCKET));if(!this.buckets.has(b))this.buckets.set(b,[]);this.buckets.get(b).push(q);this.dirty=true;return true;
  }
  key(map,world,x,y){return JSON.stringify([map,world,x,y]);}
  observe(loc,world,z){if(isInside(loc,world,z))this.add({x:loc.x,y:loc.y,z:loc.z,map:loc.areaId,world});}
  nearest(loc,world,r){if(!valid(loc)||!loc.areaId||!this.groups.has(JSON.stringify([loc.areaId,world])))return Infinity;let best=r*r;let hit=false;for(let x=Math.floor((loc.x-r)/BUCKET);x<=Math.floor((loc.x+r)/BUCKET);x++)for(let y=Math.floor((loc.y-r)/BUCKET);y<=Math.floor((loc.y+r)/BUCKET);y++){for(const p of this.buckets.get(this.key(loc.areaId,world,x,y))||[]){const dz=loc.z-p.z;if(Math.abs(dz)>250)continue;const d=(loc.x-p.x)**2+(loc.y-p.y)**2+dz**2;if(d<best){best=d;hit=true;}}}return hit?Math.sqrt(best):Infinity;}
}
function regionGain(loc,world,z,index,knownDistance){const silent={gain:0,outside:false};if(!z.enabled||!loc||!loc.regionId||!loc.areaId||world!==z.world)return silent;if(isInside(loc,world,z))return {gain:1,outside:false};const range=clamp(Number(z.width)||800,100,2000),leak=clamp(Number(z.leak)||0,0,.5);if(!leak)return silent;const d=knownDistance??index.nearest(loc,world,range);if(!Number.isFinite(d)||d>=range)return silent;const gain=leak*(1-d/range);return {gain,outside:gain>0};}

module.exports={REGION,RegionSamples,regionGain,isInside};
