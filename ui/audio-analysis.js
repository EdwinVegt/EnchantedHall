(function(root){
 'use strict';
 const clamp=(v)=>Math.max(0,Math.min(1,v));
 class SpectrumAnalyzer{
  constructor(){this.previous=null;this.meanLevel=.15;this.meanFlux=.025;this.peakLevel=0;this.peakOnset=0;}
  sample(bytes,hz){
   if(!this.previous||this.previous.length!==bytes.length){this.previous=Float32Array.from(bytes,v=>v/255);return;}
   const sums=[0,0,0],counts=[0,0,0],flux=[0,0,0];
   for(let i=1;i<bytes.length&&i*hz<=6500;i++){
    const f=i*hz,v=bytes[i]/255,b=f<240?0:f<1800?1:2;
    sums[b]+=v;counts[b]++;flux[b]+=Math.max(0,v-this.previous[i]);this.previous[i]=v;
   }
   const avg=(arr,i)=>arr[i]/Math.max(1,counts[i]);
   const level=.55*avg(sums,0)+.30*avg(sums,1)+.15*avg(sums,2);
   const change=.55*avg(flux,0)+.30*avg(flux,1)+.15*avg(flux,2);

   const onset=clamp((change-Math.max(.008,this.meanFlux*1.35))/Math.max(.018,this.meanFlux*2));
   const value=level<.025?0:clamp(.52*level/Math.max(.15,this.meanLevel)+.48*onset);
   this.meanLevel+=.018*(level-this.meanLevel);this.meanFlux+=.025*(change-this.meanFlux);
   this.peakOnset=Math.max(this.peakOnset,onset);this.peakLevel=Math.max(this.peakLevel,value);
  }
  flush(){const result={value:this.peakLevel,onset:this.peakOnset};this.peakLevel=this.peakOnset=0;return result;}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={SpectrumAnalyzer};else root.MusicSpectrumAnalyzer=SpectrumAnalyzer;
})(typeof window!=='undefined'?window:null);
