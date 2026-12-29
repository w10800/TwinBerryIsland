// The six source meshes share their rest frame with their clothing. Add
// expressions once to the shared mesh, then vary weights per living actor.
// Slot order matters for paddles, flight controls and the airport crew.
const Portrait103=(()=>{
 'use strict';
 const smooth=(lo,hi,x)=>{const u=clamp((x-lo)/(hi-lo),0,1);return u*u*(3-2*u)};
 const frac=x=>x-Math.floor(x);
 const choose=(a,u)=>a[Math.floor(frac(u)*a.length)];
 const heads={red:'heart',blue:'oval',guide:'round',ranger:'square',host:'oval',coach:'square'};
 const physiques={red:'regular',blue:'regular',guide:'slim',ranger:'regular',host:'soft',coach:'athletic'};
 // Hip width, shoulder width, chest depth and head width. Keep the legs,
 // pelvis height and neck pivot at the dimensions used by vehicle anchors.
 const frames={regular:[.929,.867,.916,1.002],slim:[.874,.802,.869,1],
    athletic:[.876,.896,.918,1.024],soft:[1.033,.977,1.061,1.022]};
 const irises={coffee:0x654039,hazel:0x93572e,moss:0x3c6250,slate:0x485777};
 const tones={neutral:[1,.96,.94],ivory:[1.123,1.11,1.108],honey:[.884,.749,.633],
      bronze:[.647,.465,.361],umber:[.383,.248,.193]};
 const locks={ponytail01:0x966b4e,bob02:0x6c4933,short01:0xcfaf94,short04:0xc2a38a,braid01:0xffe7ce};
 const dyes={ink:0x523f39,chestnut:0xbc784d,tea:0xffcc8e,ash:0xb5c1cc};
 const hairstyles={braid:'red',bob:'host',tail:'guide',crop:'blue'};
 const fits=new Map();
 // Reuse one fitted mesh per hairstyle and skull. The fringe tracks the
 // brow plane, the nape follows the actual neck rather than the eye depth.
 function hairMesh(type,from,hat){
   const raw=actorGeometry(casts[from].hairMesh);
   const covered=hat!=='bare';
   if(type===from&&!covered)return raw;
   const key=type+'/'+from+'/'+hat;
   if(fits.has(key))return fits.get(key);
   const g=raw.clone(),p=g.attributes.position;
   const [,ey,ez]=casts[type].eyes[0],[,sy,sz]=casts[from].eyes[0];
   const wide=type===from?1:type==='blue'?1.033:from==='blue'?1.025:1.004;
   const anchor=casts[type].joints[3][2]-(hat==='cap'?.003:.011);
   for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const front=smooth(-.07,.101,z);
      const lift=smooth(1.38,1.57,y);
      const crown=smooth(1.61,1.72,y);
      const h=type===from?y:y+lift*((ey-sy)*(1-crown)+crown*(from==='blue'?.009:type==='blue'?-.003:.001));
      const depth=type===from?z:z+(ez-sz)*front*lift-(1-front)*(from==='blue'?.023:.0025);
      // Comb the crown inside the cap's band, retaining the full volume
      // of the braid or ponytail below it and the original uncovered cut.
      let k=1;
      if(covered){
         const d=hypot(x*wide/.093,(depth-anchor)/.112);
         const brim=hat==='cap'?1.641:1.663;
         const q=smooth(brim-.032,brim+.006,h);
         const r=1-.276*smooth(1.682,1.738,h);
         k=1-q*max(0,1-r/max(.001,d))
      }
      p.setXYZ(i,x*wide*k,h,anchor+(depth-anchor)*k)
   }
   g.computeBoundingSphere();fits.set(key,g);return g
 }
 // Smoothly redirect the gaze between short fixations. Eyes acquire the
 // target first, followed by neck and head. Both eyes share one target.
 function fixation(t,seed){
   const time=t*(.493+.106*frac(seed*9.16))+seed*23.21;
   const turn=Math.floor(time),u=time-turn;
   const a=sin(turn*3.851+seed*4.38),b=sin((turn-1)*3.851+seed*4.38);
   const c=sin(turn*1.431+seed*9.4),d=sin((turn-1)*1.431+seed*9.4);
   const early=smooth(.047,.089,u),late=smooth(.081,.251,u);
   return {eye:b+early*(a-b),head:b+late*(a-b),rise:d+early*(c-d),tilt:d+late*(c-d)}
 }
 // A short downstroke, closed hold and longer release. Derive an uneven
 // sequence from time so that returning from a distant LOD never catches up.
 function blink(t,seed){
   const period=3.94+1.576*frac(seed*15.617);
   const q=t+seed*22.627,cycle=Math.floor(q/period);
   const x=q-period*cycle-.387-(period-1.26)*(.5+.49*sin(cycle*2.117+seed*11));
   const pulse=x=>smooth(0,.077,x)*(1-smooth(.112,.248,x));
   return pulse(x)+(cos(cycle*1.319+seed*27)>.874?.91*pulse(x-.334):0)
 }
 function fit({person,bones,eyes,expressions,type,asset,skin,hair,brow,root,iris,rouge,shade,player,phase}){
   const [hip,chest,neck,head]=bones,baseSkin=skin.color.clone();
   const byName=person.morphTargetDictionary;
   let seed=frac(phase*.317),restSmile=.218,frame=frames.regular,browRaise=0;
   const comb=Atelier103.locks(hair,asset,root,phase);
   let originalHair=asset.hair;
   let dressed=false;
   let headGoal=0,eyeGoal=0,lastAim=-1e6;
   const pupilPitch={red:-.023,blue:-.010,guide:-.015,host:-.018,ranger:.077,coach:.07}[type];
   function fitBody(){
     // Counter reach and the grill tongs were calibrated to the work
     // uniform. Return a recycled staff slot to its visitor dimensions
     // immediately on leaving the counter.
     dressed=!!root.userData.station103||root.userData.staffRole==='driver';
     const [hips,width,depth,size]=frame;
     hip.scale.x=dressed?1:hips;
     chest.scale.set(dressed?1:width/hips,1,dressed?1:depth);
     neck.scale.set(dressed?1:1/width,1,dressed?1:1/depth);
     head.scale.set(size*1.031,1.02,1.026)
   }
   function restArms(t,weight,stride,run,hand,attention){
     const free=dressed?0:weight;
     const girl=type==='red'||type==='guide'||type==='host';
     // A shallow bend relaxes the shoulder while keeping the wrist near
     // the trouser seam. Leave room for a skirt or a cross-body satchel.
     const hem=!!root.userData.skirt103||(girl&&!player);
     const room=clamp(frame[0]/frame[1]-1,-.057,.146);
     const air=sin(t*1.377+seed*18);
     for(let i=0;i<2;i++){
        const side=i?-1:1,j=4+6*i;
        const shoulder=bones[j],elbow=bones[j+1],wrist=bones[j+2];
        const live=free*(i?1-hand:1-attention);
        const rest=live*(1-stride);
        const bag=i&&(type==='ranger'||type==='guide')?.079:0;
        const opening=(girl?.274:.218)+room*.273+bag+(hem?.013:0);
        const swing=sin(t*.56+seed*24+i*.87);
        const twist=sin(t*.487+seed*15+i*1.82);
        shoulder.rotation.z+=(side*(opening+.008*swing)-shoulder.rotation.z)*rest;
        shoulder.rotation.x+=(.17+.025*swing+.019*side-.014*air-shoulder.rotation.x)*rest;
        elbow.rotation.z+=(-side*(.031+.01*twist)-elbow.rotation.z)*rest;
        elbow.rotation.x+=(-.352-.034*twist-.016*side-elbow.rotation.x)*rest;
        // A slight inward turn brings the thumb alongside the first
        // finger, with less wrist flexion when walking on the beach.
        wrist.rotation.y+=(side*(.185+.039*twist)-wrist.rotation.y)*live;
        wrist.rotation.z+=(-side*(.054+.016*swing)-wrist.rotation.z)*rest;
        wrist.rotation.x+=(-.041-.016*twist-wrist.rotation.x)*live;
     }
     // Release the fingers fully for the wave. Drivers, held items,
     // seated activities and vehicle IK keep their own contact shapes.
     const slot=byName.relaxHands;
     if(slot!==undefined){
        const resting=root.userData.staffRole==='visitor'?0:free*(1-hand);
        const morph=person.morphTargetInfluences;
        morph[slot]=resting*(.946+.021*air);
        morph[3]*=1-resting*(.912-.488*run)
     }
   }
   const change=(v={})=>{
     const face=v.face||heads[type];
     const [round,jaw,profile,raise]={
       round:[.433,.026,-.329,.001],oval:[-.109,-.127,.513,.0007],
       heart:[.138,-.508,-.111,.0017],square:[.041,.409,.34,0]
     }[face];
     browRaise=raise*.321;
     const w=person.morphTargetInfluences;
     w[byName.fullCheek]=round;w[byName.jawLine]=jaw*.8;w[byName.profile]=profile;
     frame=frames[v.body||physiques[type]];
     fitBody();
     const k=tones[v.tone||'neutral'];
     skin.color.copy(baseSkin);
     skin.color.r*=k[0];skin.color.g*=k[1];skin.color.b*=k[2];
     root.userData.yokeTone103?.copy(skin.color);
     rouge.value=v.detail==='sun'?1:v.detail==='rose'?2:0;
     iris.value.set(irises[v.eyes||(type==='blue'?'slate':'coffee')]);
     const advanced=player?(!v.hat||v.hat==='bare')&&comb.select(v.hair==='bob'?'hostGroom':v.hair,v.tint):comb.select(type+'Groom',v.tint);
     if(player){
       const from=hairstyles[v.hair]||type;
       const hat=v.hat&&v.hat!=='classic'?v.hat:type==='red'?'straw':'cap';
       if(!advanced){
         comb.select(null);
         hair.geometry=hairMesh(type,from,hat);
         originalHair=casts[from].hair;hair.material.map=makeup[originalHair]
       }
       shade.value=hat==='bare'?0:1;
       root.userData.style103?.(v)
     }
     if(advanced){brow.material.color.set(v.tint==='ash'?0x5a535b:0x311d24);return}
     const shadeHair=locks[originalHair];
     hair.material.color.set(shadeHair);
     if(v.tint&&v.tint!=='natural'){
       const paint=new T.Color(dyes[v.tint]);
       const low=originalHair==='braid01'?2.2:originalHair==='short04'?1.71:originalHair==='bob02'?.59:.981;
       hair.material.color.copy(paint).multiplyScalar(low*(v.tint==='ash'?1.66:1.16))
     }
     brow.material.color.set(v.tint==='ash'?0x5b4c50:v.tint==='ink'?0x281820:v.tint==='tea'?0x614135:0x40222b)
   };
   function identify(id){
     seed=frac((id+.137)*.61803399);
     headGoal=eyeGoal=0;lastAim=-1e6;
     const v=frac(seed*91.352);
     restSmile=.127+.139*frac(seed*5.17);
     change({face:choose(['oval','round','heart','square'],seed),body:choose(['regular','slim','soft','regular','athletic'],v),
       tone:choose(['neutral','honey','neutral','ivory'],seed*17.2),
       tint:choose(['ink','natural','natural','chestnut','tea'],seed*7.914),
       eyes:choose(['coffee','coffee','hazel','moss'],seed*4.621),detail:v>.841?'sun':'plain'});
     // Additional in-between shapes make repeat visitors recognisable.
     const w=person.morphTargetInfluences;
     w[byName.profile]+=.54*(frac(seed*72)-.5);
     w[byName.jawLine]+=.35*(frac(seed*23)-.5)
   }
   function animate(t,interest,attention,hand,voice,breath,step,stride,swim,aim){
     if(root.userData.staffRole==='counterPool'&&dressed!==!!root.userData.station103)fitBody();
     comb.animate(t,stride,step);
     const target=fixation(t,seed),closed=blink(t,seed);
     const free=(1-.86*attention)*(1-.64*stride);
     const elapsed=t-lastAim;
     lastAim=t;
     const dt=elapsed<0||elapsed>.34?.032:elapsed;
     const goal=clamp(aim,-.826,.826);
     eyeGoal+=(goal-eyeGoal)*(1-Math.exp(-24*dt));
     headGoal+=(eyeGoal*.831-headGoal)*(1-Math.exp(-8.8*dt));
     const yaw=target.head*.084*free+.011*breath+.017*step*stride+headGoal;
     const nod=.012*breath+target.tilt*.024*free+.018*voice+.016*sin(4*t)*attention;
     const lift=interest+nod-.014;
     neck.rotation.set(lift*.326,yaw*.39,.009*breath);
     head.rotation.set((swim?-.72:0)+lift*.674-.56*chest.rotation.x,yaw*.61-chest.rotation.y*.78,
                         .012*target.head-.048*hand-.45*chest.rotation.z);
     const smile=restSmile+(.18+.056*breath)*attention+.213*hand+.023*target.tilt;
     // Keep the upper lid in contact with the iris at rest. Looking
     // down brings the lid with it, while a blink ends at the same pose.
     const lid=.044+.009*target.rise*free+.041*smile;
     for(const o of expressions){
       const w=o.morphTargetInfluences;
       w[0]=lid+(.789-lid)*closed;w[1]=smile;w[2]=voice*.388
     }
     brow.position.y=-asset.joints[3][1]+browRaise+.00123*voice+.00105*hand-.0012*closed;
     const ex=(target.eye*.131-target.head*.087)*free-.011*step*stride+clamp(eyeGoal-headGoal,-.208,.208);
     const ey=(target.rise*.07-target.tilt*.024)*free+interest*.095+.008*breath;
     const converge=.005+.014*attention;
     for(let i=0;i<2;i++)eyes[i].rotation.set(ey+pupilPitch,ex+(i?converge:-converge),0)
   }
   change();
   return {change,identify,animate,restArms,get seed(){return seed},get clearance(){return frame[0]/frame[1]}}
 }
 return {fit,blink,fixation,frames,serial:0}
})();
