let view=null,ready=false,opened=false,lastAudio=null,lastPanel=null;
let lightChoice=null,lightChoiceLoaded=false,lightNearby=false,promptOpen=false;
function syncLightPrompt(){if(!ready||view===null)return;const next=lightNearby&&lightChoiceLoaded&&lightChoice===null;if(next===promptOpen)return;promptOpen=next;send('music:lightPrompt',next);if(next){Web.showView(view);Web.focusView(view,true);}else if(!opened){Web.focusView(view,false);Web.hideView(view);}}
Events.on('enchantedhall:lightNearby',a=>{lightNearby=a?.active===true;if(lightNearby)ensure();syncLightPrompt();});
let playerView=null,playerReady=false,playerURL='',remoteActive=false,remoteStatus=null,prefs={personal:100,mode:'auto'},playerTimer=null;
function playerReport(message,debug=''){remoteStatus={message,debug};send('music:remoteStatus',remoteStatus);}
function destroyPlayer(){if(playerTimer!==null){clearTimeout(playerTimer);playerTimer=null;}const old=playerView;playerView=null;playerReady=false;playerURL='';if(old!==null)try{Web.destroyView(old);}catch{}}
function routeAudio(a){if(!a)return;const remote=!!(a.current?.url?.startsWith('upload/')&&(a.gain>0||a.warm));if(remote!==remoteActive){remoteActive=remote;send('music:remoteMode',remote);if(remote)send('music:audio',{...a,current:null,gain:0,warm:false});else remoteStatus=null;}if(!remote){destroyPlayer();send('music:audio',a);return;}if(!a.playerUrl){playerReport('Streaming service is not ready. Check server console.');return;}if(playerURL!==a.playerUrl){destroyPlayer();playerURL=a.playerUrl;playerReport('Connecting to audio streaming server…');try{const id=Web.createView(a.playerUrl,{visible:false,focus:false,zIndex:1});playerView=id;playerTimer=setTimeout(()=>{if(playerView===id&&!playerReady)playerReport('Audio view did not load within 10 seconds. Check streaming address and port.');},10000);Web.on(id,'music:ready',()=>{if(playerView!==id)return;playerReady=true;clearTimeout(playerTimer);playerTimer=null;Web.emit(id,'music:preferences',prefs);if(lastAudio)Web.emit(id,'music:audio',lastAudio);});Web.on(id,'music:remoteStatus',v=>{if(playerView===id&&v)playerReport(v.message,v.debug);});for(const key of ['started','energy'])Web.on(id,'music:'+key,v=>{if(playerView===id)Events.emitServer('enchantedhall:'+key,v);});}catch(e){playerReport('Could not create audio view: '+e.message);}}else if(playerReady)Web.emit(playerView,'music:audio',a);}
Events.on('browserLoadingFailed',e=>{if(e?.viewId===playerView&&e.isMainFrame)playerReport('Audio connection failed: '+e.description);});
Events.on('browserResourceBlocked',e=>{if(e?.viewId===playerView)playerReport('Audio browser blocked a request: '+e.reason);});
const url='fw://resources/EnchantedHall/ui/index.html';
function send(name,data){if(view!==null&&ready)Web.emit(view,name,data);}
function ensure(){if(view!==null)return;view=Web.createView(url,{visible:false,focus:false,zIndex:50});Web.on(view,'music:ready',()=>{ready=true;if(lastAudio){if(remoteActive){send('music:remoteMode',true);if(remoteStatus)send('music:remoteStatus',remoteStatus);}else routeAudio(lastAudio);}if(lastPanel)send('music:panel',lastPanel);send('music:open',opened);syncLightPrompt();Events.emitServer('enchantedhall:ready',{});});Web.on(view,'music:preferences',a=>{if(a&&Number.isFinite(a.personal)){prefs={personal:Math.max(0,Math.min(100,a.personal)),mode:a.mode==='direct'?'direct':'auto'};if(playerReady)Web.emit(playerView,'music:preferences',prefs);}});Web.on(view,'music:lightPreference',a=>{if(!a||!['on','static','off',null].includes(a.mode))return;lightChoiceLoaded=true;lightChoice=a.mode;Events.emitServer('enchantedhall:lightPreference',{mode:lightChoice??'off'});syncLightPrompt();});Web.on(view,'music:remoteRetry',()=>{if(!remoteActive)return;if(playerReady)Web.emit(playerView,'music:retry');else{destroyPlayer();routeAudio(lastAudio);}});Web.on(view,'music:action',a=>Events.emitServer('enchantedhall:action',a));for(const k of ['upload'])Web.on(view,'music:'+k,a=>Events.emitServer('enchantedhall:'+k,a));Web.on(view,'music:started',a=>Events.emitServer('enchantedhall:started',a));Web.on(view,'music:energy',a=>Events.emitServer('enchantedhall:energy',a));Web.on(view,'music:close',()=>{if(promptOpen)return;opened=false;send('music:open',false);Web.focusView(view,false);Web.hideView(view);Events.emitServer('enchantedhall:action',{type:'close'});});}
Events.on('enchantedhall:audio',a=>{lastAudio=a;if(a.gain>0||view!==null){ensure();routeAudio(a);}});
Events.on('enchantedhall:panel',a=>{lastPanel=a;send('music:panel',a);});
for(const k of ['uploadReply'])Events.on('enchantedhall:'+k,a=>send('music:'+k,a));
Events.on('enchantedhall:notice',a=>send('music:notice',a));
Events.on('enchantedhall:open',a=>{lastPanel=a;opened=true;ensure();Web.showView(view);Web.focusView(view,true);send('music:panel',a);send('music:open',true);});
Events.on('resourceStop',n=>{if(n==='EnchantedHall'){destroyPlayer();}if(n==='EnchantedHall'&&view!==null){Web.focusView(view,false);Web.destroyView(view);view=null;}});
Events.emitServer('enchantedhall:ready',{});

Events.on('enchantedhall:clearanceScan',a=>{
 try{
  if(!a||typeof World==='undefined'||typeof World.lineTrace!=='function')return;
  const here=LocalPlayer.getPosition(),p=a.point;if(!here||!p||Math.hypot(here.x-p.x,here.y-p.y,here.z-p.z)>200)return;
  const opts={channel:'camera',complex:true},trace=(from,to)=>World.lineTrace(from,to,opts),anchors=[];
  const scan=(distance,angle)=>{
   const origin={x:p.x+Math.cos(angle)*distance,y:p.y+Math.sin(angle)*distance,z:p.z+300};
   const floor=trace(origin,{...origin,z:origin.z-700});
   if(!floor||floor.startPenetrating||!Number.isFinite(floor.distance)||floor.distance<200||distance>0&&(floor.distance>425||floor.normal&&floor.normal.z<.7))return;
   const up=trace(origin,{...origin,z:origin.z+300});if(up?.startPenetrating)return;
   const vertical=Math.max(0,Math.min(100,floor.distance-200,up?up.distance-200:100));if(!Number.isFinite(vertical))return;
   let horizontal=1400;const rays=distance===0?16:8;
   for(const dz of [-vertical,0,vertical]){
    const from={...origin,z:origin.z+dz};
    for(let i=0;i<rays;i++){
     const t=i*Math.PI*2/rays,hit=trace(from,{x:from.x+Math.cos(t)*1400,y:from.y+Math.sin(t)*1400,z:from.z});
     if(hit?.startPenetrating)return;
     if(hit){if(!Number.isFinite(hit.distance)||hit.distance<0)return;horizontal=Math.min(horizontal,hit.distance);}
    }
   }
   if(horizontal*.9-200>=75)anchors.push({distance,horizontal,vertical});
  };
  if(a.direction===null||a.direction===undefined)scan(0,0);
  else if(Number.isInteger(a.direction)&&a.direction>=0&&a.direction<16){
   const t=a.direction*Math.PI/8,dx=Math.cos(t),dy=Math.sin(t);let reach=6000,valid=true;
   for(const height of [300,650]){
    const start={x:p.x,y:p.y,z:p.z+height},hit=trace(start,{x:start.x+dx*6000,y:start.y+dy*6000,z:start.z});
    if(hit?.startPenetrating||hit&&(!Number.isFinite(hit.distance)||hit.distance<0)){valid=false;break;}
    if(hit)reach=Math.min(reach,hit.distance);
    else if(height===650){valid=false;break;}
   }
   if(valid){const far=Math.floor((reach-350)/100)*100;const distances=[far,Math.floor(far*.5/100)*100];for(const d of distances)if(d>=400&&!anchors.some(r=>Math.abs(r.distance-d)<350))scan(d,t);}
  }
  Events.emitServer('enchantedhall:clearanceResult',{id:a.id,anchors});
 }catch(e){if(a?.id)Events.emitServer('enchantedhall:clearanceResult',{id:a.id,anchors:[],error:'Collision scan unavailable'});}
});
