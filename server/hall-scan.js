'use strict';
const {makeAnchor}=require('./clearance');
const RANGE=6000,ANGLES=[0,8,4,12,2,10,6,14,1,9,5,13,3,11,7,15];
const angle=i=>i*Math.PI/8;
function scanKey(p){return JSON.stringify([p.map,p.world,Math.floor(p.x/1200),Math.floor(p.y/1200),Math.floor(p.z/250)]);}
function acceptAnchors(q,a){
 if(!Array.isArray(a?.anchors)||a.anchors.length>3)return [];
 const result=[];
 for(const row of a.anchors){
  if(!row||!Number.isFinite(row.distance)||row.distance<0||row.distance>RANGE-350)continue;
  if(q.direction===null&&row.distance!==0||q.direction!==null&&row.distance<400)continue;
  const t=q.direction===null?0:angle(q.direction),p={...q.point,x:q.point.x+Math.cos(t)*row.distance,y:q.point.y+Math.sin(t)*row.distance};
  const anchor=makeAnchor(p,row.horizontal,row.vertical);if(anchor)result.push(anchor);
 }
 return result;
}
class HallScan{
 constructor(){this.jobs=new Map();}
 next(p,now,needsLocal,needsWide){
  const key=scanKey(p);let job=this.jobs.get(key);
  if(!job){if(!needsLocal&&!needsWide)return null;if(this.jobs.size>=64)this.jobs.delete(this.jobs.keys().next().value);job={local:!needsLocal,index:0,wide:needsWide,at:now};this.jobs.set(key,job);}
  if(!job.local){job.local=true;return {key,direction:null,index:0};}
  if(job.wide&&job.index<ANGLES.length){const direction=ANGLES[job.index++];return {key,direction,index:job.index};}
  if(now-job.at>=60000&&(needsLocal||needsWide)){this.jobs.delete(key);return this.next(p,now,needsLocal,needsWide);}
  return null;
 }
}
module.exports={HallScan,acceptAnchors,ANGLES,RANGE};
