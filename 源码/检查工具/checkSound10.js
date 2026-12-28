(async()=>{
 // Offline Web Audio runs the same synth and envelopes as the live game.
 // No output reaches the speakers, microphone, profile or shared world.
 const total={checks:0,negative:0,rooms:0,homes:0,lots:0,footprints:0,plants:0,acoustics:0,
    failures:[],failed:[],samples:{},metrics:{},places:{}};
 const ok=(v,...msg)=>{total.checks++;if(!v&&total.failed.length<22)total.failed.push(msg)};
 const {room,footing}=Shelter10,old={...P};
 function checkInside(id,x,y,z,kind){
    const r=room(x,y,z),core=game.inside(x,y,z);
    ok(r===kind&&!!core===!!kind,'室内边界',id,r,kind,core);total.places[id]=r;
    if(!kind)total.negative++
 }
 const use=(id,expect)=>{const [x,z,y]=entries[id];checkInside(id,x,y,z,expect)};
 const measure=(w,sr)=>{
   let power=0,delta=0,peak=0,prev=0;
   for(let x of w){power+=x*x;delta+=abs(x-prev);prev=x;peak=max(abs(x),peak)}
   const r=sqrt(power/w.length);
   return {loudness:+(20*Math.log10(max(1e-9,r))).toFixed(2),peak:+peak.toFixed(4),grain:+(delta/max(.0001,w.length*r)).toFixed(3),ms:round(w.length/sr*1000)}
 };
 const f=IslandEar10,{round}=Math;
 try{
   for(const k of ['mall','cafe','tide','palm','laguna','crescent','A','D','suite','lodge','airportHall','airportLounge']){
      use(k,['mall','cafe'].includes(k)?'mall':k==='A'||k==='D'?'villa':k==='suite'?'undersea':k==='lodge'?k:k.startsWith('airport')?'terminal':'hotel')
   }
   checkInside('鲸翼长廊',4442.47,4.34,-1045.27,'aquarium');
   checkInside('馆顶',4442.47,20.755,-1045.27,null);
   checkInside('无遮挡观景区',2700,1.74,-392,null);
   for(const k of ['mallSky','mallGarden','start','paddle','crestTop','airportGate','wardstep'])use(k,null);
   for(const r of Resort9.hotelRooms){
      const p=r.arrival;ok(room(p.x,p.y,p.z)==='hotel','客房到达',r.id,r.code);total.rooms++;
   }
   for(const w of Quarters9.homes)for(const p of w.enclosures||[]){
      if(p.type==='historic'||p.type==='roof')continue;
      ok(room(p.x,p.y,p.z)==='house','住户楼层',w.id,p.type);total.homes++
   }
   for(const b of Boroughs10.lots){
      for(let l=0;l<b.n;l++){
        ok(!!room(b.x,b.level[l],b.z),'门店或楼上空间',b.index,l);total.lots++
      }
   }
   let n=0;
   for(const q of ['wood','stone','grass','sand','water']){
      const sample=f.stepWave(24000,q,2891448);
      const metrics=measure(sample,24000);total.samples[q]=metrics;
      ok(sample.every(Number.isFinite)&&metrics.peak>.28&&metrics.peak<1,'地表反馈',q,metrics);
      const alt=f.stepWave(24000,q,93865);ok(sample.some((v,i)=>v!==alt[i]),'迈步无变化',q);total.footprints++
   }
   ok(new Set(Object.values(total.samples).map(v=>v.grain)).size===5,'脚步动态差异');
   for(const p of WoodlandGardens10.parks){
      const a=p.entry,q=f.hearing(a.x,a.y,a.z,661,null);
      ok(q.wildlife?.bird===p.bird&&q.grove>.81,'林鸟关联',p.id,q.wildlife?.bird);
      const wave=f.voice(24000,p.bird,81258);
      ok(wave.every(Number.isFinite)&&measure(wave,24000).peak>.34,'林鸟声纹',p.bird);
      total.plants++
   }
   const p=WoodlandGardens10.parks[0].entry;
   const locations=[['shore',24,1,.4,605],['cascade',-143,2,-34,726],['mist',-475,124,-625,980],
     ['garden',p.x,p.y,p.z,780],['cricket',p.x,p.y,p.z,1331],['lights',965,1.8,-503,1200],
     ['still',965,1.8,-503,183],['aquarium',4430,4.34,-1044,780],['cabin',2700,4,-188,780,{kind:'airTour10',view:3,age:35,p:{speed:146}}],
     ['ferry',4290,1.89,-1202,753,{kind:'pearlCruise10',p:{speed:10}}]];
   const Audio=window.OfflineAudioContext||window.webkitOfflineAudioContext;
   if(!Audio)throw Error('缺少离线音频能力');
   for(let [name,x,y,z,m,s=null]of locations){
      Object.assign(P,{x,y,z});Shelter10.advance(.188);
      const q=f.hearing(x,y,z,m,s),sr=24000;
      if(name==='cascade'||name==='mist')ok(q.flood>.31,name,'瀑布声位置',q.flood);
      if(name==='lights'||name==='still')ok(name==='lights'?q.market>.5:!q.market,'夜市时段',name,q.market);
      if(name==='cabin')ok(q.engine==='plane'&&q.room==='plane','舷窗视角');
      const a=new Audio(2,sr*2,sr),bus=a.createGain();bus.gain.value=.443;bus.connect(a.destination);
      const controller=f.mix(a,bus);
      controller.update(true,q);
      const b=await a.startRendering(),data=b.getChannelData(0);
      let value=measure(data,sr);
      total.metrics[name]=value;
      ok(data.every(Number.isFinite)&&value.loudness>-68&&value.peak<=1,'离线声音',name,value);
      ok(controller.memory<3100000&&controller.count<18,'音频负载',name,controller.memory,controller.count);
      total.acoustics++;n++
   }
   ok(total.metrics.lights.loudness>total.metrics.still.loudness+1,'夜市与关市的声差');
   ok(total.rooms===72&&total.plants===21&&n===10,'房间与花园');
 }finally{Object.assign(P,old);Shelter10.advance(.2)}
 return total
})()
