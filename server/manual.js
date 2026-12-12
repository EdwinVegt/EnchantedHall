'use strict';
const {Clearance,orderAlongHall}=require('./clearance');
const MAX=24;
const key=p=>JSON.stringify([p.map,p.world,p.x,p.y,p.z]);
const close=(p,q)=>p.map===q.map&&p.world===q.world&&Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<350;
function cleanManual(rows){return new Clearance(Array.isArray(rows)?rows:[]).rows.slice(0,MAX).reduce((out,p)=>{if(!out.some(q=>close(p,q)))out.push({x:p.x,y:p.y,z:p.z,map:p.map,world:p.world,clearance:p.clearance,vertical:p.vertical});return out;},[]);}
function addManual(rows,p){if(rows.length>=MAX)throw Error('Maximum 24 manual lights.');const clean=cleanManual([p]);if(!clean.length)throw Error('No safe clearance at this position.');if(rows.some(q=>close(q,p)))throw Error('Move at least 3.5 metres away from existing manual lights.');return [...rows,clean[0]];}
function layout(mode,count,auto,manual,outside,world){const limit=Math.max(1,Math.min(MAX,count));const fixed=mode==='auto'?[]:new Clearance({anchors:manual,outside}).points(world).map(p=>({...p,key:key(p)})).slice(0,limit);const rest=mode==='manual'?[]:auto.filter(p=>!fixed.some(q=>close(p,q))).slice(0,limit-fixed.length);return orderAlongHall([...fixed,...rest]);}
module.exports={cleanManual,addManual,layout,key};
