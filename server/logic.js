'use strict';
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const presets={Candlelight:['#FFD18B','#F5A85A'],Gryffindor:['#A51C30','#E8B94F'],Hufflepuff:['#F0CB45','#8E7234'],Ravenclaw:['#345FBA','#B88750'],Slytherin:['#287A50','#C1D0CD'],'Yule Ball':['#719BD8','#D6DDF4'],'Enchanted Celebration':['#A573DB','#E8B76C'],'Dark Magic':['#82354E','#5D358A'],'Four Houses':['#A51C30','#F0CB45','#345FBA','#287A50'],Random:['#DD678D','#65C9A6','#729EE8','#D4A86C','#AC87DE','#D2DDEB','#D98261','#80C5DC']};
function position(s,now=Date.now()){return s.current?Math.max(0,s.offset+(s.playing?(now-s.started)/1000:0)):0;}
module.exports={clamp,finite,presets,position};
