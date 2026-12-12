'use strict';
const {presets,clamp}=require('./logic');
const active=['pulse','wave','chase'];
function validatePreset(name,colors,custom,previous=null){
 if(typeof name!=='string')throw Error('Enter a preset name.');
 name=name.trim();
 if(!name||name.length>32||/[\u0000-\u001f\u007f]/.test(name)||['__proto__','constructor','prototype'].includes(name.toLowerCase()))throw Error('Choose a name of 1–32 characters.');
 if(Object.keys(presets).some(k=>k.toLowerCase()===name.toLowerCase())||Object.keys(custom).some(k=>k!==previous&&k.toLowerCase()===name.toLowerCase()))throw Error('Preset name already exists.');
 if(!Array.isArray(colors)||colors.length<2||colors.length>8||colors.some(c=>typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Choose 2–8 valid colours.');
 if(previous!==null&&!Object.hasOwn(custom,previous))throw Error('Custom preset no longer exists.');
 if(previous===null&&Object.keys(custom).length>=20)throw Error('Maximum 20 custom presets.');
 return {name,colors:colors.map(c=>c.toUpperCase())};
}
function cleanPresets(raw){const result=Object.create(null);if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;for(const [name,colors] of Object.entries(raw)){try{const p=validatePreset(name,colors,result);result[p.name]=p.colors;}catch{}}return result;}
function palette(custom){return {...presets,...custom};}
function selectShow(mode,previous,random=Math.random){if(mode==='cycle')return active[(active.indexOf(previous)+1)%active.length];if(mode==='random'){const choices=active.filter(s=>s!==previous);return choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];}return mode;}
class ShowRotation{
 constructor(random=Math.random){this.random=random;this.reset();}
 reset(){this.mode=null;this.current=null;this.previous=null;this.elapsed=0;this.fade=1;this.interval=null;}
 update(mode,seconds,dt,test=false){const auto=mode==='cycle'||mode==='random',interval=test?Math.min(4,seconds):clamp(seconds,5,60);if(mode!==this.mode||interval!==this.interval){this.mode=mode;this.interval=interval;this.current=selectShow(mode,null,this.random);this.previous=null;this.elapsed=0;this.fade=1;}else if(auto){this.elapsed+=Math.max(0,dt);this.fade=Math.min(1,this.fade+Math.max(0,dt)/1.2);if(this.elapsed>=interval){this.elapsed%=interval;this.previous=this.current;this.current=selectShow(mode,this.current,this.random);this.fade=0;}}return {current:this.current,previous:this.previous,fade:this.fade};}
}
module.exports={validatePreset,cleanPresets,palette,selectShow,ShowRotation};
