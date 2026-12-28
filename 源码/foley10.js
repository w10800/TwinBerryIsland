// Local contact, airflow and mechanical sound. No recording permission,
// network requests or streaming sources. Metres and velocities come from
// the same player/vehicle and water surveys that drive the visible world.
const IslandEar10=(()=>{
 'use strict';
 const {min,max,abs,exp,sin,cos,floor,round,sqrt,hypot}=Math,TAU=2*PI;
 const blend=R8.smooth,near=(d,inner,outer)=>1-blend(inner,outer,d);
 const mod=(x,b)=>x-b*floor(x/b);
 const keys=['sand','wood','stone','grass','water'];
 // Materials have different grains, bridge resonance, heel/toe delays,
 // decay and high-frequency loss. A short splash can have a second crest.
 function stepWave(rate,material,seed,heavy=false){
   let key=seed|0;
   function noise(){key=Math.imul(key,1664525)+1013904223|0;return key/2147483648}
   const t0=.062+.012*noise(),tone=1+.089*noise();
   const wood=material==='wood',water=material==='water',rock=material==='stone',leaf=material==='grass';
   const length=water?.482:leaf?.326:wood?.316:rock?.274:.361;
   const n=round(length*rate),data=new Float32Array(n),burst=new Float32Array(n);
   const grains=water?79:wood?10:leaf?123:rock?9:216;
   for(let i=0;i<grains;i++){
      const dice=.5+.5*noise();
      const start=round((.003+dice*dice*length*.712+(i%4===0?.041:0))*rate);
      const life=water?.018+.013*noise():leaf?.008+.006*noise():.002+.00148*noise();
      const pitch=(water?1223+821*noise():leaf?3107+1762*noise():2262+1345*noise());
      const mag=(.16+.155*noise())*(1-.62*dice);
      const limit=min(n-start,Math.ceil(rate*life*4.2));
      const w=TAU*pitch/rate;
      let phase=0;
      for(let j=0;j<limit;j++){
         const age=j/rate/life;
         phase+=w*(water?1+.244*age:1+.03*noise());
         burst[start+j]+=mag*exp(-age)*(water?sin(phase)*.82+noise()*.55:noise()*.69+sin(phase)*.31)
      }
   }
   let lp=0,mid=0,chest=0,hf=0,peak=0;
   const fall=heavy?1.34:1;
   for(let j=0;j<n;j++){
      const t=j/rate,k=t/fall;
      const a=noise();
      lp+=.083*(a-lp);mid+=.395*(a-mid);chest+=.032*(lp-chest);hf+=.81*(a-hf);
      const grit=hf-mid,soft=mid-lp;
      const strike=(1-exp(-t*1261))*exp(-k*(rock?79:wood?54:leaf?33:26));
      const toe=max(0,t-t0),flick=(1-exp(-toe*366))*exp(-toe*(rock?67:wood?52:28));
      const impact=strike+.68*flick;
      const rustle=(1-exp(-k*35))*exp(-k*(rock?28:wood?24:11));
      const kick=.338*strike+.238*flick;
      let x=kick*(2.5*lp+1.76*chest);
      if(rock||wood){
         const f=TAU*tone*t;
         x+=impact*(.518*soft+(rock?.476:.236)*grit);
         if(wood){
            x+=strike*(.147*sin(f*178)+.114*sin(f*281)+.106*sin(f*476));
            x+=exp(-k*29)*(1-exp(-880*t))*(.176*sin(f*128.2)+.078*sin(f*344.75));
            x+=.058*burst[j]
         }else{
            x+=.257*strike*sin(f*295)+.227*strike*sin(f*512)+
              .133*exp(-k*53)*(1-exp(-t*929))*(sin(f*1447)+.53*sin(f*2414));
            x+=.19*burst[j]+.087*rustle*grit
         }
      }else if(water){
         x=.548*x+.268*impact*(lp*2+soft)+.395*rustle*soft+.861*burst[j]
      }else if(leaf){
         x=.663*x+rustle*(.446*soft+.831*grit)+.683*burst[j]
      }else{
         x=.74*x+.633*rustle*(.891*soft+.264*grit)+.459*burst[j]
      }
      data[j]=x*min(1,t*499,(length-t)*84);peak=max(peak,abs(data[j]))
   }
   const f=(heavy?.92:.79)/max(peak,.27);
   for(let i=0;i<n;i++)data[i]*=f;
   return data
 }
 // Species correspond to Songbird10. The contours describe pitch sweeps,
 // not notes. Warble, airflow, chirp spacing and duration vary per call.
 const calls=[
  [3800,760,.076,4,.031,1,17], [2600,-1370,.184,2,.091,.77,32],
  [3180,1330,.142,3,.036,.89,67],[2560,2110,.298,1,.066,.51,23],
  [2310,1020,.126,3,.069,1,22], [4440,-1490,.073,4,.027,.36,14],
  [3030,1470,.113,5,.041,.72,39]
 ];
 function voice(rate,kind,seed){
   const insect=kind===7;
   const [freq,bend,len,cnt,rest,crest,speed]=insect?[4640,281,.046,5,.014,.24,91]:calls[kind];
   const snd=new Float32Array(Math.ceil(rate*(cnt*(len+rest)*1.17+.1)));
   let t0=.003;
   for(let n=0;n<cnt;n++){
      const offset=round(t0*rate),period=len*(.833+.278*R8.hash(n,seed));
      let phase=0,breath=0;
      const tempo=freq*(.945+.112*R8.hash(120+seed,n));
      for(let j=0,m=round(period*rate);j<m;j++){
         const u=j/m,t=j/rate;
         const shape=sin(PI*u),vibrato=sin(TAU*speed*t+sin(TAU*4*t)*.514);
         const pitch=tempo+bend*(u-.46+shape*.307*(n&1?-1:1))+crest*113*vibrato;
         phase+=pitch*TAU/rate;
         const wave=sin(phase)+.15*sin(2.011*phase+.615*sin(TAU*37*t));
         const air=R8.hash(j+236,n+seed)*2-1;
         breath+=.38*(air-breath);
         const signal=insect?.42*sin(phase)+.38*sin(1.198*phase)+.188*(air-breath):.706*wave+.058*breath;
         snd[offset+j]+=signal*shape*(.861+.081*vibrato)*(1-.353*n/cnt)
      }
      t0+=period+rest*(.77+.41*R8.hash(n,seed+3))
   }
   return snd
 }
 const pan=(x,z)=>{
   const r=max(1.6,hypot(x,z)),m=cam.matrixWorld.elements;
   return clamp((x*m[0]+z*m[2])/r,-.92,.92)
 };
 let gait=0,heel=0,oldWarp=-1,mixer=null,lastStep=-10;
 function foot(distance,speed,land=false){
    if(!sound.enabled||!sound.ctx||!mixer||state.travel||state.boat||state.ride||Trips.active||state.airborne)return;
    if(oldWarp!==state.warp){gait=0;oldWarp=state.warp}
    gait+=min(.737,max(0,distance));
    const length=clamp(.452+speed*.087,.52,1.58);
    if(!land&&gait<length)return;
    gait=land?0:mod(gait,length);
    const time=sound.ctx.currentTime;
    if(time-lastStep<(land?.094:.161))return;
    lastStep=time;
    const material=Shelter10.footing(),motion=clamp(.521+speed*.061,.51,1.047);
    mixer.foot(material,motion,land,heel++&1)
 }
 function engine(ac,out){
    const gain=ac.createGain(),body=ac.createBiquadFilter();
    gain.gain.value=0;body.type='lowpass';body.frequency.value=930;
    const model=ac.createOscillator(),a=new Float32Array(19),b=new Float32Array(19);
    b.set([0,.022,.421,.115,.234,.305,.123,.163,.205,.11,.074,.077,.083,.074,.029,.047,.03,.021,.026]);
    model.setPeriodicWave(ac.createPeriodicWave(a,b));
    model.connect(body).connect(gain).connect(out);model.start();
    return {model,body,gain}
 }
 // Nearby traffic is already culled by the transport controllers. Reuse
 // their observations, including vehicles behind the listener.
 const airframe=(s)=>s?.kind==='airTour10'?s:null;
 const vehicular=s=>s?.coastRide||s?.riverRide||s?.passRoad||s?.liner;
 function carAt(x,y,z){
    let best=null;
    const consider=(o,p,weight)=>{
       if(!p||!Number.isFinite(p.x+p.y+p.z))return;
       const d=(p.x-x)**2+(p.z-z)**2+1.7*(p.y-y)**2;
       if(d>101**2)return;
       const v=(1/(1+d*.0046))*weight;
       if(v>.065&&(!best||v>best.power)){
          best={power:v,source:o,point:p,d:sqrt(d),speed:abs(o.vel??p.speed??o.speed??0),
            heavy:weight>1,brake:!!(o.brake||p.braking)}
       }
    };
    if(y<195){
       if(Traffic10.nearby){
          for(const c of Traffic10.nearby)consider(c,c,c.spec.bus?1.86:.865)
       }else{
          for(const city of Traffic10.cities){
            if(abs(city.q.x-x)>city.q.w+65||abs(city.q.z-z)>city.q.d+65)continue;
            for(const c of city.visibleCars)consider(c,c,c.spec.bus?1.86:.865)
          }
       }
       for(const road of [partial9.coastRide,partial9.riverRide,partial9.passRoad]){
          for(const b of road?.buses||blank)consider(b,b.p,2.43)
       }
       for(let b of partial9.greenway?.cars||blank)consider(b,b.p,1.63);
       for(let b of Transit9.fleet)if(b.active)consider(b,b.p,1.71);
       for(let a of Liner100.lines)for(let b of a.cars||blank)consider(b,b.p,1.48)
    }
    return best
 }
 const waves=()=>{
   const out=[];
   // Each step of the falls has an impact, a falling column and a lip.
   for(const f of Ridge.stages)out.push({x:f.x+f.dx,z:f.z+f.l,y:f.lo,hi:f.hi,scale:56});
   for(const [s,y,hi,d]of [[156,196.7,364,172],[185,100.28,196.72,135]]){
      const c=Massif.spot(s,Massif.streamCentre(s));
      out.push({x:c.x,z:c.z,y,hi,scale:d})
   }
   return out
 };
 const falls=waves();
 function hearing(x=P.x,y=P.y,z=P.z,minute=IslandClock.visual,session=Trips.active){
   const cabin=airframe(session),boat=session?.kind==='pearlCruise10',cave=session?.kind==='karst10'&&session.mode===1;
   const road=vehicular(session),riding=road&&road.phase===2||session?.kind==='bus9'||session?.kind==='greenBus';
   const plane=cabin?.p,jet=cabin||state.travel==='wing';
   const deck=plane&&cabin.age>AirTour10.boardEnd&&cabin.view!==0;
   const room=cave?'cave':deck?'plane':riding?'transport':Shelter10.room(x,y,z);
   const h=clamp(y-groundY(x,z),0,700),day=blend(286,404,minute)*(1-blend(1080,1212,minute));
   const shore=coast(x,z),lake=hypot((x+4780)/720,(z+3310)/740)<1.33||hypot((x-4120)/1300,(z+3405)/1395)<1.33;
   const channel=partial9.tide10?.flow(x,z,minute),calm=lake||!!channel;
   const sea=near(abs(shore)+max(0,y-1.7)*1.7,1.9,99)*(calm?.398:1);
   let surf=sea*.422,shorePan=0;
   if(sea>.01){
      const nx=coast(x+4,z)-coast(x-4,z),nz=coast(x,z+4)-coast(x,z-4);
      const sign=shore>0?-1:1;
      shorePan=.535*pan(nx*sign,nz*sign);
      surf=sea*(.691+.309*near(h,3,35))
   }
   let flood=0,stamp=null,fp=0,foam=0;
   for(const f of falls){
     if(abs(f.x-x)>f.scale*1.48||abs(f.z-z)>f.scale*1.48)continue;
     const d=hypot(f.x-x,f.z-z),dist=hypot(d,y-clamp(y,f.y,f.hi));
     const amount=near(dist,2.66,f.scale*1.4)*(.52+.48*near(hypot(d,y-f.y),6,f.scale*.68));
     if(flood<amount){flood=amount;stamp=f;fp=pan(f.x-x,f.z-z);foam=amount*near(abs(y-f.y),4,f.scale*.44)}
   }
   if(cave){
      const distance=session.d||0;
      flood=.15+.487*Math.pow(.5+.5*cos(distance*.028),4);foam=flood*.56;
      fp=.62*sin(distance*.028)
   }
   const park=WoodlandGardens10.parks;
   let wildlife=null,birdWeight=0;
   for(const p of park){
       const u=p.entry;
       if(abs(x-u.x)>103||abs(z-u.z)>103)continue;
       const weight=near(hypot(x-u.x,z-u.z,y-u.y),7,95);
       if(weight>birdWeight){birdWeight=weight;wildlife=p}
   }
   const gravel=abs(shore)>11&&shore<0,city=Boroughs10.districtAt(x,z);
   const quiet=gravel&&h<37&&!city&&!(x>1530&&x<4920&&z> -655&&z<178);
   const grove=max(birdWeight,quiet?near(h,3,39)*(.397+.45*R8.noise(x*.0098,z*.0098)):lake?.46:0);
   const clock=minute/60;
   const evening=blend(15.8,19.145,clock)*(1-blend(22.9,23.97,clock)),marketHours=blend(6.65,10.4,clock)*(1-blend(23.15,24,clock));
   const marketDist=hypot(max(0,abs(x-990)-65),max(0,abs(z+500)-9),y-1.71);
   const market=near(marketDist,3,86)*marketHours*(.52+.48*evening);
   const traffic=jet||boat||cave?null:carAt(x,y,z);
   const speedV=plane?plane.speed:riding?(road?.bus||road?.vehicle)?.p?.speed??0:boat||cave?session.p?.speed??session.speed??0:state.speed;
   const planeSpeed=plane?clamp(speedV/187,0,1):0;
   const driving=state.travel==='foil'||state.travel==='scooter'||state.boat||riding||boat||cave;
   const engine=plane?'plane':state.travel==='wing'?'pack':riding?'bus':boat||cave?'ship':state.travel||null;
   return {room,surf,shorePan,flood,foam,fp,grove,day,wildlife,birdWeight,market,evening,riding:!!riding,
      elapsed:cabin?.age||0,wind:clamp(.104+.013*sqrt(h)+(jet&&!plane?min(.73,state.speed*.006):0)+(driving?min(.417,speedV*.021):0),0,1),
      depth:max(0,y),traffic,planeSpeed,engine,speed:max(0,speedV||0),calm,stamp}
 }
 // Only the ambient path is muffled by walls. A player still hears a
 // footfall and the tray in front of them at their normal levels.
 function mix(ac,master){
    const sr=min(24000,ac.sampleRate),cache=new Map(),voices=new Set();
    let serial=712349,random=()=>{serial=(Math.imul(serial,1664525)+1013904223)>>>0;return serial/4294967296};
    const gain=(target,v=0)=>{let g=ac.createGain();g.gain.value=v;g.connect(target);return g};
    const filter=(target,type,hz,q=.7)=>{
       let f=ac.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(target);return f
    };
    const panTo=(target,x=0)=>{
       if(!ac.createStereoPanner)return target;
       let p=ac.createStereoPanner();p.pan.value=x;p.connect(target);return p
    };
    const wall=gain(master,1),sky=filter(wall,'lowpass',14600,.55),hall=gain(master,.6);
    // A short, damped early reflection belongs to the space, not the footwear.
    const early=gain(master),delay=ac.createDelay(.22);
    const bounce=filter(early,'lowpass',3950);
    delay.delayTime.value=.053;delay.connect(bounce);
    const heelBus=gain(master,1);heelBus.connect(delay);
    const val=(parameter,v,t,d=.094)=>{
       if(parameter&&Number.isFinite(v))parameter.setTargetAtTime(v,t,d)
    };
    const buffer=(name,gen)=>{
       let r=cache.get(name);if(r)return r;
       const array=gen();
       const b=ac.createBuffer(1,array.length,sr);b.getChannelData(0).set(array);
       if(cache.size>=76)cache.delete(cache.keys().next().value);
       cache.set(name,b);
       return b
    };
    function fire(b,vol,stereo,rate=1,target=heelBus,offset=0){
       if(voices.size>27||vol<=.0003)return;
       const at=ac.currentTime+offset,source=ac.createBufferSource(),p=panTo(target,stereo);
       source.buffer=b;source.playbackRate.value=rate;
       const a=gain(p,vol);source.connect(a);
       source.onended=()=>{source.disconnect();a.disconnect();if(p!==target)p.disconnect();voices.delete(source)};
       voices.add(source);source.start(at);return source
    }
    function foot(material,force,land,side){
       const i=floor(random()*4);
       const b=buffer('step/'+material+'/'+i+'/'+land,
        ()=>stepWave(sr,material,14487+853*i+32*keys.indexOf(material),land));
       fire(b,(land?.667:.41)*force,(side?1:-1)*.155,.91+.167*random())
    }
    function cue(freq,duration,volume,offset){
       // A damped ceramic click and short, non-harmonic upper partials.
       const hz=clamp(round(freq),78,6200),life=clamp(duration,.036,1.71);
       const note=buffer('cue/'+hz+'/'+life,()=>{
          const a=new Float32Array(Math.ceil(sr*life));
          for(let j=0;j<a.length;j++){
             const t=j/sr,u=j/a.length,f=t*hz*TAU,w=1-exp(-t*577);
             a[j]=(.62*sin(f)*exp(-u*5.27)+.264*sin(f*1.972)*exp(-u*8.71)+
               .174*sin(f*2.83)*exp(-u*14.3)+.14*(random()-.5)*exp(-170*t))*w*(1-u)
          }
          return a
       });
       fire(note,clamp(volume*1.31,.002,.31),0,1,master,offset)
    }
    // Uncorrelated excitation for the resonant filters. A carrier never
    // reaches the destination by itself. It is shared between inactive
    // voices, which disconnect after the release tail.
    function carrier(k){
       return buffer('exciter/'+k,()=>{
          const d=new Float32Array(round((4.673+k*.719)*sr));
          for(let n=0;n<d.length;n++)d[n]=2*random()-1;
          return d
       })
    }
    const lines=new Map();
    function line(key,amp,hz,q=1,az=0,mode='bandpass',target=sky,ratio=1){
       let v=lines.get(key);
       const t=ac.currentTime;
       const silent=amp<.00035;
       if(!v&&silent)return;
       if(!v){
          const p=panTo(target),g=gain(p),f=filter(g,mode,hz,q);
          const o=ac.createBufferSource(),b=carrier(lines.size%3);
          o.buffer=b;o.loop=true;o.playbackRate.value=ratio;
          o.connect(f);o.start(t,t%b.duration);
          lines.set(key,v={g,f,p,o,off:0})
       }
       if(silent){
          if(!v.off){val(v.g.gain,0,t,.094);v.off=t+.63}
          if(v.off<=t){v.o.stop();v.o.disconnect();v.f.disconnect();v.g.disconnect();if(v.p!==target)v.p.disconnect();lines.delete(key)}
          return
       }
       v.off=0;
       val(v.g.gain,amp,t,.077);
       val(v.f.frequency,hz,t,.065);
       val(v.p.pan,az,t);
       val(v.o.playbackRate,ratio,t,.072)
    }
    const trafficPan=panTo(sky),motor=engine(ac,trafficPan),drive=engine(ac,hall);
    const spool=engine(ac,hall);
    const spin=(e,f,v,h,t)=>{
       val(e.model.frequency,f,t,.093);val(e.gain.gain,v,t,.085);
       val(e.body.frequency,h,t)
    };
    // A passing wheel has its own envelope. Engine pitch follows load and
    // radial speed. Do not mistake a teleport for supersonic motion.
    let prev=null,braking=false,brakesAt=0,jetAge=-1;
    function machines(p,t){
       const c=p.traffic;
       let rpm=42,hz=349,a=0,x=0,tyre=0;
       if(c){
          const point=c.point,dx=point.x-P.x,dz=point.z-P.z;
          const dc=prev?.source===c.source&&t>prev.time+.009?clamp((prev.d-c.d)/(t-prev.time),-32,32):0;
          prev={d:c.d,source:c.source,time:t};
          x=pan(dx,dz);
          const speed=min(35,c.speed),weight=clamp(sqrt(c.power)*.705,0,1)*(p.riding?.36:1);
          const moving=blend(0,8,speed);
          a=weight*(.052+.078*moving);
          rpm=(c.heavy?24:33)*(1+speed*.059)*(1+dc/340);
          hz=352+speed*24;
          tyre=weight*(.063+.315*moving);
          if(c.heavy&&c.brake&&!braking&&speed<4.1&&weight>.18&&t-brakesAt>1.34){
             fire(buffer('airbrake',()=>stepWave(sr,'sand',91032,true)),weight*.25,x,.63,sky);
             brakesAt=t
          }
          braking=c.brake
       }else{prev=null;braking=false}
       val(trafficPan.pan,x,t,.051);
       spin(motor,rpm,a,hz,t);
       line('tyres',tyre,640+hz*.69,.91,x);
       const v=p.speed,flight=p.engine==='plane',water=p.engine==='ship'||p.engine==='foil';
       let base=0,power=0,blades=0,core=0,jet=0;
       if(flight){
          const u=p.elapsed;
          const thrust=blend(AirTour10.taxiEnd-1.2,AirTour10.taxiEnd+3.4,u)*
             (1-.62*blend(AirTour10.wheelsOff+11,AirTour10.wheelsOff+28,u))*
             (1.-blend(AirTour10.touch+3,AirTour10.touch+9,u));
          const spoolUp=blend(3.33,11,u);
          const inside=p.room==='plane';
          base=36+34*thrust+23*p.planeSpeed;power=(.045+.124*thrust)*spoolUp;
          jet=(.117+.471*thrust+.288*p.planeSpeed)*(inside?.63:1)*spoolUp;
          blades=234+thrust*151+54*p.planeSpeed;core=(.018+thrust*.032)*spoolUp*(inside?.45:1);
          if(jetAge>0&&jetAge<AirTour10.touch&&u>=AirTour10.touch&&u-jetAge<.69){
             foot('wood',.844,true,0);
             fire(buffer('landing',()=>stepWave(sr,'wood',635804,true)),.743,.12,.42,hall,.123)
          }
          jetAge=u
       }else{
          jetAge=-1;
          if(p.engine==='pack'){
             const raise=clamp((abs(throttle10().liftSpeed||0)+v*.48)/49,0,1);
             base=67+39*raise;power=.062+.061*raise;
             jet=.128+.247*raise;blades=311+125*raise;core=.025
          }else if(p.engine==='bus'){
             base=21+1.81*min(24,v);power=.103;blades=78+.98*v;core=.018
          }else if(water||p.engine==='scooter'){
             base=water?27+v*1.72:94+v*3.1;
             power=water?.061+.082*blend(0,13,v):.035*blend(.2,5,v)
          }
       }
       spin(drive,base||25,power,flight?1260:728,t);
       spin(spool,blades||125,core,2796,t);
       line('turbine',jet,flight?794+blades:1567+blades,.75,-.394,'bandpass',hall);
       line('intake',jet*.78,flight?271:413,.91,.471,'lowpass',hall,.915);
       line('chine',water||state.boat?.43*blend(.5,18,v):0,1680+8*v,.79,.275,'bandpass',hall)
    }
    let birdAt=0,callSite=null,insectAt=0,glassAt=0,splashAt=0,stepAt=0;
    function biology(p,t){
       const current=p.wildlife,bird=current?current.bird:floor(7*R8.hash(floor(P.x/57),floor(P.z/57)));
       if(current!==callSite){callSite=current;birdAt=t+.145}
       if(p.grove>.1&&t>=birdAt&&p.day>.09){
          let az=random()*1.5-.75,ready=true;
          if(current){
             const o=WoodlandGardens10.pose(current,state.joined?Trips.clock():state.time);
             az=pan(o.x-P.x,o.z-P.z);ready=o.steady
          }
          if(ready){
             const variant=floor(random()*2);
             const b=buffer('call/'+bird+'/'+variant,()=>voice(sr,bird,109873+17*bird+variant));
             fire(b,p.grove*p.day*(current?.157:.119),az,.936+random()*.104,sky);
             if(random()<.29)fire(b,p.grove*p.day*.042,-az*.65,.89+.143*random(),sky,.591+random()*.641);
             birdAt=t+(current?1.64:3.7)+random()*(current?4:8.47)
          }else birdAt=t+.317
       }
       if(p.grove>.087&&p.day<.92&&t>=insectAt){
          const b=buffer('cricket',()=>voice(sr,7,29331));
          const az=random()*1.87-.935;
          fire(b,p.grove*(1-p.day)*.096,az,.863+.181*random(),sky);
          if(random()<.72)fire(b,p.grove*(1-p.day)*.054,-.72*az,1.067,sky,.332+.28*random());
          insectAt=t+.687+random()*1.913
       }
       // Night stalls: a ceramic tray or a pan, heard from the row of
       // open counters. No dialogue, radio track or globally playing bed.
       if(p.market>.12&&t>=glassAt){
          const x=938+32*floor(3*random()),z=-500+(random()>.5?14:-14);
          const dist=hypot(P.x-x,P.z-z);
          const b=buffer('tray',()=>stepWave(sr,'stone',17856));
          const vol=p.market*.184*near(dist,3,68),az=pan(x-P.x,z-P.z);
          fire(b,vol,az,1.41+random()*.39,sky);
          fire(b,.573*vol,az,1.17+random()*.56,sky,.084+random()*.198);
          glassAt=t+.458+random()*2.831
       }
       if(p.surf>.27&&t>=splashAt){
          const b=buffer('backwash',()=>stepWave(sr,'water',56912,true));
          fire(b,p.surf*.203,p.shorePan+(random()-.5)*.789,.681+.625*random(),sky);
          splashAt=t+1.602+random()*3.17
       }
    }
    let before=0,lastWarp=-1;
    function update(force=false,profile=null){
       const t=ac.currentTime;
       if(!force&&t-before<.074&&lastWarp===state.warp)return;
       before=t;lastWarp=state.warp;
       const p=profile||hearing();
       const depth=p.room==='cave'||p.room==='undersea'?.973:p.room==='plane'?.948:
         p.room==='transport'?.63:p.room?max(.26,Shelter10.exposure):min(.51,Shelter10.exposure);
       const covered=!!p.room;
       val(wall.gain,1-depth*.819,t,.12);val(sky.frequency,15910*pow(.061,depth),t,.137);
       val(hall.gain,.76,t);val(early.gain,covered?p.room==='mall'||p.room==='terminal'?.235:.153:.026,t);
       val(delay.delayTime,covered?p.room==='mall'||p.room==='terminal'?.073:.033:.018,t,.163);
       const gust=.635+.134*sin(.741*t)+.168*cos(1.37*t)+.064*sin(.227*t);
       line('air',p.wind*(.57+.28*gust),184+582*gust,.644,.39*sin(.317*t),'lowpass',sky);
       const swell=max(0,.425+.352*sin(.786*t+.56*sin(.238*t))+.219*cos(.476*t));
       const small=p.calm?.636:1;
       line('swell',p.surf*(.291+.43*swell),241+167*swell,.69,p.shorePan-.247,'lowpass');
       line('surge',p.surf*(.133+.371*swell*swell),782+1323*swell,.661,p.shorePan+.19,'bandpass',sky,1.121);
       line('foam',p.surf*small*(.033+.227*pow(max(0,swell-.206),1.48)),4540+834*gust,1.14,p.shorePan*.55);
       line('torrent',p.flood*(.624+.133*gust),264+46*gust,.67,.793*p.fp,'lowpass');
       line('mist',(p.flood*.267+p.foam*.232)*(.761+.31*gust),1813+671*gust,.841,.872*p.fp+.084);
       line('cave',p.room==='cave'?.218:0,770,.499,.13,'bandpass',hall);
       line('leaves',p.grove*(.019+.072*gust),2935+1123*gust,.963,sin(.887*t)*.46);
       const talk=p.market*(.171+.065*gust+.039*sin(7.325*t));
       line('crowd',talk,518+118*gust,1.162,-.424);
       line('terrace',talk*.549,1101+145*sin(2.625*t),1.46,.487,'bandpass',sky,.894);
       line('kitchen',.13*p.market*near(hypot(P.x-970,P.z+514),3,26),3539,1.43,pan(970-P.x,-514-P.z));
       line('room',covered&&p.room!=='cave'?.096:0,p.room==='aquarium'?346:196,.742,0,'lowpass',hall);
       machines(p,t);biology(p,t);
       if(state.swim&&p.speed>.81&&stepAt<t){
          fire(buffer('swim',()=>stepWave(sr,'water',61123)),.308,sin(t*3.41)*.48,.736+random()*.47,heelBus);
          stepAt=t+.475+random()*.196
       }
    }
    return {update,foot,cue,get memory(){let size=0;for(let a of cache.values())size+=4*a.length;return size},
      get count(){return lines.size},get playing(){return voices.size}}
 }
 function attach(ac,g){if(!mixer)mixer=mix(ac,g);return mixer}
 return {attach,hearing,stepWave,voice,mix,foot,
     cue:(...args)=>mixer?.cue(...args),update:()=>{if(sound.enabled&&mixer&&sound.ctx.state==='running')mixer.update()},
     get metrics(){return mixer&&{bytes:mixer.memory,lines:mixer.count,voices:mixer.playing}}}
})();
partial9.foley=IslandEar10;
