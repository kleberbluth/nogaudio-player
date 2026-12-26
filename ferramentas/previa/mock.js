(function(){
  var names=['Nova Kane','Dusk Theory','Atlas Reef','Mira Vale','Hollow Pines','Rune & Co'];
  var words=['Eclipse','Afterglow','Parallax','Static Bloom','Low Tide','Neon Harbor','Ghost Signal','Paper Moon','Ember','Drift','Voltage','Slow Burn','Cascade','Mirage','Overpass','Halo'];
  var albums=['Night Signals','Glass Garden','Open Water','Afterimage','Northbound'];
  var tracks=[];
  for(var i=0;i<64;i++){
    var folder=i<44?'/storage/emulated/0/Music':(i<56?'/storage/emulated/0/Download':'/storage/emulated/0/Music/Remixes');
    var title=words[(i*5)%16]+(i>15?' '+(Math.floor(i/16)+1):'');
    tracks.push({id:i,uri:'mock://'+i,title:title,artist:(i%11===0?'Nova Kane, Mira Vale':(i%13===0?'Dusk Theory feat. Rune & Co':names[i%6])),album:(i%9===0)?'':albums[i%5],duration:(150+((i*37)%110))*1000,path:folder+'/'+title+' '+i+'.mp3',folder:folder,added:1700000000+i*1000});
  }
  function cover(uri){
    var i=+uri.split('//')[1], h=(i*47)%360;
    var svg='<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl('+h+',50%,40%)"/><stop offset="1" stop-color="hsl('+((h+50)%360)+',55%,20%)"/></linearGradient></defs><rect width="360" height="360" fill="url(#g)"/><circle cx="180" cy="180" r="'+(60+(i%4)*14)+'" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="6"/></svg>';
    return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
  }
  var queue=[],idx=0,playing=false,pos=0,dur=0,repeat=0,eot=false,sleepT=null,L={};
  function emit(ev,d){(L[ev]||[]).forEach(function(f){f(d);});}
  function st(){return {playing:playing,position:pos,duration:dur,index:idx};}
  function loadI(i,play,p){idx=i;pos=p||0;playing=!!play;dur=tracks[+queue[i].split('//')[1]].duration;emit('trackChanged',{index:idx});emit('state',st());}
  setInterval(function(){
    if(!playing)return; pos+=250;
    if(pos>=dur){
      if(eot){eot=false;playing=false;pos=0;if(idx+1<queue.length)loadI(idx+1,false,0);emit('sleep',{});return;}
      if(repeat===2){pos=0;}
      else if(idx+1<queue.length)loadI(idx+1,true,0);
      else if(repeat===1)loadI(0,true,0);
      else{playing=false;pos=dur;emit('state',st());}
    }
  },250);
  var own={};
  var H={
    customArt:function(o){own[o.uri]=o.data;return {};},
    ensurePermissions:function(){return {granted:true};},
    scan:function(){return {tracks:tracks};},
    cover:function(o){return {data:own[o.uri]||cover(o.uri)};},
    setQueue:function(o){queue=o.uris;loadI(o.index,o.play,o.position);return {};},
    updateQueue:function(o){queue=o.uris;idx=o.index;return {};},
    saveImage:function(){return {gallery:true};},
    saveFile:function(){return {};},
    customExport:function(){return {covers:own};},
    stop:function(){playing=false;queue=[];idx=0;pos=0;return {};},
    play:function(){playing=true;emit('state',st());return {};},
    pause:function(){playing=false;emit('state',st());return {};},
    toggle:function(){playing=!playing;emit('state',st());return {};},
    next:function(){if(idx+1<queue.length)loadI(idx+1,true,0);else if(repeat===1)loadI(0,true,0);return {};},
    prev:function(){if(pos>3000||idx===0){pos=0;emit('state',st());}else loadI(idx-1,playing,0);return {};},
    jump:function(o){loadI(o.index,true,0);return {};},
    seek:function(o){pos=o.position;emit('state',st());return {};},
    setRepeat:function(o){repeat=o.mode;return {};},
    getState:st,
    wipe:function(){localStorage.clear();indexedDB.deleteDatabase("mp-covers");location.reload();return {};},
    getInsets:function(){return {top:0,bottom:0,kb:0};},
    setSleep:function(o){clearTimeout(sleepT);eot=o.minutes<0;var end=0;if(o.minutes>0){end=Date.now()+o.minutes*60000;sleepT=setTimeout(function(){playing=false;emit('state',st());emit('sleep',{});},o.minutes*60000);}return {endAt:end};}
  };
  window.Capacitor={
    isNativePlatform:function(){return true;},
    nativePromise:function(n,m,o){var f=H[m];return Promise.resolve(f?f(o||{}):{});},
    nativeCallback:function(){return 'cb';},
    addListener:function(n,ev,cb){(L[ev]=L[ev]||[]).push(cb);return {remove:function(){}};}
  };
})();
