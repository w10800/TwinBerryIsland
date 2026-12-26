(()=>{
 const failed=[];let cases=0,steps=0,angle=0,light=0;
 function verify(pass,id,value){cases++;if(!pass&&failed.length<14)failed.push({id,value})}
 const c=IslandClock,old={minutes:c.minutes,rate:c.rate},previous={started:state.started,modal:state.modal};
 const samples={};
 try{
   state.started=true;state.modal='';
   verify(abs(Province.dry-100000000)<2000,'dry land area',Province.dry);
   verify(abs(Province.dry+Province.water-Province.area)<300,'shore calibration',[Province.dry,Province.water]);
   const t=state.time,delta=1/60;
   const prior=fx.dir.value.clone(),fog=scene.fog.color.clone();
   for(let i=0;i<=1440;i++){
     c.send({minutes:i%1440,rate:0},false,true);
     lighting(t,delta);
     const sum=duskMix.value.x+duskMix.value.y+duskMix.value.z;
     verify(abs(sum-1)<.00001&&abs(fx.dir.value.length()-1)<.00001,'normalised sky',i);
     verify(state.midnight>=0&&state.midnight<=1&&sun.intensity>0&&hemi.intensity>0,'sky bounds',i);
     if(i){
       const step=Math.acos(clamp(prior.dot(fx.dir.value),-1,1));
       const tone=abs(fog.r-scene.fog.color.r)+abs(fog.g-scene.fog.color.g)+abs(fog.b-scene.fog.color.b);
       angle=max(angle,step);light=max(light,tone);
       if(step>.123||tone>.12)verify(false,'light discontinuity',[i,step,tone])
     }
     if([0,350,540,720,1040,1080,1111,1290,1440].includes(i))
      samples[i]=[sun.intensity,state.midnight,state.night,...duskMix.value.toArray()].map(v=>+v.toFixed(5));
     fog.copy(scene.fog.color);prior.copy(fx.dir.value);steps++
   }
   verify(samples[0][1]===1&&samples[720][2]===0&&samples[720][0]>samples[0][0]*5,'distinct night and day');
   verify(samples[1040][5]>.94&&samples[1080][3]>.96&&samples[1111][4]>.96,'three sunsets');
   verify(JSON.stringify(samples[0])===JSON.stringify(samples[1440]),'midnight');
   c.send({minutes:1439,rate:30},false,true);
   let timer=100;const step=()=>{timer+=1000/60;c.tick(timer,1/60)};
   c.tick(timer,0);const date=c.total;
   for(let j=0;j<60;j++)step();
   verify(abs(c.total-date-30)<1e-6&&abs(c.minutes-29)<1e-6,'next day',[date,c.total,c.minutes]);
   c.send({minutes:1080,rate:0},false,false);
   const first=c.visual;step();verify(abs(c.visual-1080)>1&&c.visual!==first,'manual jump eases',[first,c.visual]);
   for(let j=0;j<360;j++)step();
   verify(c.minutes===1080&&abs(c.visual-1080)<.015,'frozen sunset',c.minutes);
   c.send({rate:.25},false);
   for(let j=0;j<120;j++)step();
   verify(abs(c.minutes-1080.5)<.0001,'quarter speed',c.minutes)
 }finally{
   c.send(old,false,true);Object.assign(state,previous);lighting(state.time,0)
 }
 return JSON.stringify({cases,steps,failed,angle,light,samples})
})()
