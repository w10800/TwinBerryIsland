// East inlet. The street at the hairpin is 65 m above the lake path.
// Two level-floor cars pass one another on straight, counterbalanced tracks.
// Local u is across the track, chainage d increases towards the lake.
const Incline10=(()=>{
 'use strict';
 const {group,model,lerp:L,smooth:S,plain,softGlass:glass,oak,ipe,travertine:stone,brushed:metal,luminous:lit}=R8;
 const {top:A,bottom:B,upper,lower}=JadeWest10.incline;
 const run=hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/run,dz=(B.z-A.z)/run;
 const ang=Math.atan2(dx,-dz),fall=(A.y-B.y)/run,pitch=Math.atan(fall);
 const length=hypot(run,A.y-B.y),duration=17.65,total=duration+6.63,lane=1.307,kind='jadeIncline10';
 const at=(u,h,d)=>new V(A.x+dx*d-dz*u,A.y+h,A.z+dz*d+dx*u);
 const inverse=(x,z)=>({u:dx*(z-A.z)-dz*(x-A.x),d:dx*(x-A.x)+dz*(z-A.z)});
 const axis=(u,d,h=0)=>at(u,h-d*fall,d);
 const plank=(u,h,d,w,t,l,style='wall')=>{
    const v=at(u,h,d);return block(v.x,v.z,w,l,-ang/rad,v.y-t*.5,v.y+t*.5,style)
 };
 const root=group('听岚 · 东湾斜行电梯',scene,A.x,A.y,A.z,-ang);
 const hull=group('斜轨与车站',root),detail=group('鞍座与轮组',root),far=group('林间双线',root);
 const m=model(hull,false),f=model(detail,false),low=model(far,false);
 const pearl=0xf1ece0,brass=0xb5915a,silver=0xb4c8cb,ink=0x20445a,slate=0x374957,tint=0x8ad1dc,
       lamp=0xffdf9a,apricot=0xf19964,pine=0x24796d,dark=0x132930;
 const sides=[-1,1],columns=[],gates=[],cars=[];
 const railDrop=.535,railEnd=1.563;
 // Horizontal car datum. The rail section is measured perpendicular to
 // the grade, so its crown and the rolling circle need a cosine correction.
 const floorY=.016,rim=.171,crown=-railDrop-.622+.038/cos(pitch);
 const wheelAxis=z=>crown+fall*z+rim/cos(pitch);
 const steelLength=length+2*railEnd/cos(pitch);
 const track=(s,h,w,t,c,mat)=>m.panel(s,h-railDrop-fall*run*.5,-run*.5,w,t,steelLength,c,mat,0,[-pitch,0,0]);
 const anchors=Skins10.create(0,0,0,crown+railDrop+1.056+.2395/cos(pitch));
 for(const s of sides){
    const u=s*lane;
    track(u,-1.056,2.245,.479,0x859798,metal);
    low.panel(u,-1.04-railDrop-fall*run*.5,-run*.5,2.263,.512,steelLength,0x889ea7,plain,0,[-pitch,0,0]);
    const point=(v,d)=>axis(v,d,crown).toArray();
    anchors(point(u-1.139,-railEnd),point(u-1.139,run+railEnd),point(u+1.139,run+railEnd),point(u+1.139,-railEnd));
    for(const k of sides){
       track(u+k*.707,-.791,.132,.288,slate,metal);
       track(u+k*.707,-.622,.174,.076,pearl,metal);
       track(u+k*.056,-.643,.031,.042,0x394552,metal);
       track(u+k*1.074,-.966,.091,.085,k===s?brass:slate,metal)
    }
 }
 const n=Math.ceil(run/1.467);
 for(let i=0;i<=n;i++){
    const d=i*run/n;
    for(let s of sides){
       f.panel(lane*s,-.817-railDrop-fall*d,-d,2.014,.083,.162,slate,metal,0,[-pitch,0,0]);
       if(i%5===0){
          f.disc(lane*s,-.716-railDrop-fall*d,-d,.131,.11,0x313e43,metal,8);
          m.panel(2.412*s,-.967-railDrop-d*fall,-d,.054,.089,.353,lamp,lit);
          const p=axis(s*2.416,d,-.922-railDrop);Skyline9.lamp(p.x,p.y,p.z,.517,.548,.761)
       }
    }
 }
 // Each footing follows the lowest corner of its own patch of terrain.
 // Piers are located only where the sloping girder is actually raised.
 for(let i=1;i<15;i++){
    const d=run*i/15,h=-d*fall-1.389-railDrop;
    let lo=Infinity,hi=-Infinity;
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
       const p=at(.522*j,0,d+.436*k),g=groundY(p.x,p.z)-A.y;
       lo=min(lo,g);hi=max(hi,g)
    }
    const top=min(h-.147,hi+.264);
    if(h-lo<.26)continue;
    const base=lo-.582,depth=top-base;
    m.panel(0,(top+base)*.5,-d,2.138,depth,1.793,0x918e7d,stone);
    plank(0,(top+base)*.5,d,2.138,depth,1.793);
    m.panel(0,h+.018,-d,4.913,.231,.712,slate,metal);
    plank(0,h+.018,d,4.914,.231,.712);
    low.panel(0,(h+base)*.5,-d,1.514,h-base,.788,0x8d948e,plain);
    for(let s of sides){
       const mid=(h+top)*.5,k=s*.721;
       m.panel(k,mid,-d,.344,h-top,.595,silver,metal);
       plank(k,mid,d,.345,h-top,.596);
       m.panel(k,top+.063,-d,.478,.139,.771,ink,metal);
       for(const t of sides){
          const L=[k,mid,-d+t*.242],T=[s*2.175,h,-d+t*.242];
          m.pole(L,T,.105,silver,metal,7)
       }
    }
    if(h-top>.733){
       const count=Math.ceil((h-top)/3.382);
       for(let j=0;j<count;j++)for(let s of sides){
          const p=L(top,h,j/count),t=L(top,h,(j+1)/count);
          m.pole([s*.704,p,-d],[-s*.704,t,-d],.078,ink,metal,6);
          f.disc(.725*s,t,-d,.275,.074,brass,metal,8)
       }
    }
    columns.push([d,h,top,lo,hi])
 }
 // All leaves within one frame share their channels and their geometry.
 // Only a moving doorway uploads matrices, with no per-frame allocations.
 function slides(parent,name,leaves,build){
    const parts=new T.Group(),kit=model(parts,false);
    build(kit);kit.end();
    const xform=new T.Matrix4(),meshes=parts.children.map(o=>{
       const inst=new T.InstancedMesh(o.geometry,o.material,leaves.length);
       inst.name=name+' · '+o.material.name;inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
       parent.add(inst);return inst
    });
    let before=-1;
    return open=>{
       if(open===before)return;
       for(let j=0;j<leaves.length;j++){
          const o=leaves[j],p=o.door.position;
          p.x=L(o.closed,o.open,open);xform.makeTranslation(p.x,p.y,p.z);
          for(const m of meshes)m.setMatrixAt(j,xform)
       }
       for(const m of meshes){
          m.instanceMatrix.needsUpdate=true;
          if(before<0){m.computeBoundingSphere();m.boundingSphere.radius+=.86}
       }
       before=open
    }
 }
 const stops=[upper,lower].map((a,i)=>{
    const end=i?run:0,init=inverse(a.x,a.z),e=i?1:-1,h=-end*fall;
    const deckStart=2.085,reach=abs(init.d-end),v=end+e*(reach+deckStart)*.5,side=3.326;
    const tag=i?'东湾水街':'云栈路',id=i?'inclineLake10':'inclineRidge10';
    const target=at(0,h,end+e*4.672),yaw=i?ang+PI:ang;
    const s={x:target.x,y:target.y,z:target.z,yaw,pitch:-.063,id,tag,i,end,e,h,reach};
    const deck=reach-deckStart+.052;
    m.panel(0,h-.173,-v,6.523,.346,deck,pearl,stone);
    plank(0,h-.173,v,6.52,.346,deck,'slab');
    // Opening side faces the surface street or the lake turning court.
    const k=end+e*4.137;
    low.panel(0,h+3.502,-k,7.035,.316,6.14,0xa9dbdb,plain);
    m.panel(0,h+3.547,-k,7.02,.237,6.14,ink,metal);
    m.panel(0,h+3.671,-k,7.042,.071,6.135,0xd4f1ed,metal);
    f.panel(0,h+3.406,-k,6.86,.067,6.04,0xbb9261,ipe);
    plank(0,h+3.532,k,7.042,.342,6.163,'slab');
    for(let t of sides){
       for(let j of [2.248,6.646]){
          const p=end+e*j;
          m.panel(t*3.092,h+1.72,-p,.167,3.482,.254,0x294458,metal);
          f.panel(t*2.998,h+1.719,-p,.023,3.105,.116,brass,metal);
          plank(t*3.092,h+1.72,p,.172,3.482,.251)
       }
       m.panel(t*3.075,h+1.393,-k,.046,2.669,4.704,tint,glass);
       plank(t*3.075,h+1.393,k,.065,2.668,4.706,'window');
       m.panel(t*3.075,h+.951,-k,.132,.078,4.768,silver,metal);
       m.panel(t*2.654,h+3.374,-k,.086,.046,5.824,lamp,lit);
       for(let j=0;j<13;j++)f.panel(t*1.959,h+.012,-(end+e*(2.45+j*.323)),.754,.018,.031,brass,metal);
       const p=end+e*2.222;
       // Fixed comb plate bridges the 69 mm air gap at a stopped car.
       const sill=end+2.027*e;
       m.panel(t*lane,h-.011,-sill,1.542,.054,.169,silver,metal);
       plank(t*lane,h-.011,sill,1.542,.054,.169,'slab');
       for(let tooth=-9;tooth<=9;tooth++)f.panel(t*lane+tooth*.073,h+.017,-sill,.011,.003,.144,slate,metal);
       for(let k of sides){
         const u=t*lane+k*.835;
         m.panel(u,h+1.226,-p,.084,2.455,.152,pearl,metal);
         m.panel(u,h+.234,-p,.137,.466,.19,slate,metal);
         m.panel(u,h+1.232,-p+.082*(-e),.027,1.371,.029,lamp,lit)
       }
       for(let [u,w] of [[.253,.427],[2.597,.923]]){
          m.panel(t*u,h+1.165,-p-.141*(-e),w,2.316,.048,tint,glass);
          m.panel(t*u,h+.234,-p-.141*(-e),w,.452,.087,ink,metal);
          m.panel(t*u,h+1.149,-p-.141*(-e),w,.047,.067,brass,metal)
       }
       // Boarding is handled exclusively by the physical door animation.
       plank(t*1.51,h+1.265,p,3.04,2.531,.067,'door');
       const leaves=sides.map(b=>{
          const door=new T.Object3D(),closed=t*lane+b*.397;
          door.position.set(closed,h,-p+.047*t);
          return {door,closed,open:closed+b*.76}
       });
       const move=slides(detail,'月台屏蔽门',leaves,panel=>{
          panel.panel(0,1.112,0,.791,2.203,.033,0x95bfd5,glass);
          for(let j of sides)panel.panel(.371*j,1.121,0,.041,2.237,.083,slate,metal);
          panel.panel(0,1.145,0,.741,.162,.048,t===1?pine:ink,metal);
          panel.panel(0,1.289,0,.741,.022,.053,lamp,lit)
       });
       gates.push({move,t,i});
       const way=-e;
       f.panel(t*1.337,h+2.781,-p,2.314,.462,.157,0x153142,metal);
       f.panel(t*1.337,h+2.493,-p,2.376,.032,.083,0xffe0a8,lit);
       f.panel(t*1.337,h+2.543,-p,2.411,.086,.132,brass,metal);
       for(const j of sides)f.panel(t*1.337+j*.846,h+3.194,-p,.045,.538,.065,ink,metal);
       for(const j of sides)f.panel(t*1.337+j*1.246,h+2.348,-p,.043,.353,.068,slate,metal);
       R8.plaque(detail,t*1.337,h+2.776,-p+way*.089,'往'+(i?'云栈路':'东湾水街'),t===1?'JADE    /    A':'JADE    /    B',1.886,i?PI:0,
           {bg:'#153142',ink:'#fff2d0',rim:'#e0b76b'})
    }
    for(let j=-9;j<=9;j++)f.panel(j*.326,h+3.317,-k,.062,.058,5.961,0x936947,oak);
    m.panel(0,h+3.136,-(end+e*6.821),4.02,.712,.18,0x183b4b,metal);
    R8.plaque(detail,0,h+3.13,-(end+e*6.93),'听岚斜梯 · '+tag,'EAST INLET    /    INCLINE',2.877,i?PI:0,{bg:'#183b4b',rim:'#e3b27b'});
    const body=at(0,h+3.134,end+e*6.973);
    Skyline9.lamp(body.x,body.y,body.z,.73,.314,1.17);
    return s
 });
 function cabin(index){
    const dir=index?-1:1,g=group('听岚 · '+(index?'B':'A')+'号车',root);
    const shell=model(g,false),tone=index?pine:ink,doors=[];
    const rubber=0x263037,alum=0x92a2ab,linen=index?0x96beb5:0x92b2c6;
    const wheels=[];

    shell.panel(0,-.108,0,2.192,.216,3.98,dark,metal,.077);
    shell.panel(0,.008,0,2.113,.016,3.88,index?0xc6b595:0xb1a394,ipe);
    // Low sills and clear transverse strips make the horizontal reference
    // readable against the much steeper background, even in profile.
    for(let k of sides){
       shell.panel(k*.509,.016,0,.019,.002,3.582,brass,metal);
       shell.panel(k*.986,.072,0,.058,.124,3.69,silver,metal)
    }
    shell.panel(0,2.749,0,2.255,.245,4.02,tone,metal,.091);
    shell.panel(0,2.894,0,2.13,.085,3.64,pearl,metal,.034);
    for(let k of sides){
       shell.panel(k*1.033,1.346,0,.032,2.577,3.974,0xb7dbea,glass);
       shell.panel(k*1.061,.314,0,.096,.612,3.958,tone,metal);
       shell.panel(k*1.103,.641,0,.025,.064,3.871,brass,metal);
       shell.panel(k*.896,2.585,0,.122,.062,3.939,lamp,lit);
       // Two inward-facing, wall-mounted seats; the centre aisle remains
       // free when standing or passing the passenger on the opposite side.
       shell.panel(k*.806,.344,0,.418,.073,.773,alum,metal,.028);
       shell.panel(k*.811,.408,0,.379,.082,.782,linen,R8.wool,.043);
       shell.panel(k*.973,.707,0,.056,.564,.749,linen,R8.wool,.042,[0,0,-k*.044]);
       shell.panel(k*.983,1.055,0,.052,.053,.786,silver,metal);
       for(let t of sides){
          shell.pole([k*.962,.093,t*.293],[k*.625,.339,t*.293],.035,slate,metal,10);
          shell.panel(k*.943,.187,t*.316,.122,.346,.083,tone,metal);
          shell.pole([k*.913,1.085,t*.519],[k*.913,1.085,t*1.702],.026,silver,metal,12);
          shell.pole([k*.913,.618,t*.519],[k*.913,2.343,t*.519],.024,silver,metal,10);
          shell.pole([k*.914,1.085,t*1.702],[k*1.019,1.085,t*1.702],.028,slate,metal,10);
          shell.panel(k*1.018,1.313,t*1.911,.14,2.626,.142,pearl,metal);
          shell.panel(k*.873,1.309,t*1.964,.297,2.605,.031,tint,glass);
          shell.panel(k*.889,.426,t*1.981,.33,.804,.04,tone,metal);
          // The leaves overlap in separate channels at full opening. No
          // blade projects through the body or into the opposite car.
          for(let j=0;j<2;j++){
             const door=new T.Object3D(),closed=k*(.18+j*.358);
             door.position.set(closed,0,t*(1.846+.063*j));
             doors.push({door,k,t,closed,open:k*(.876+j*.043)})
          }
       }
    }
    const move=sides.map(t=>slides(g,'双轨收纳门',doors.filter(o=>o.t===t),p=>{
       p.panel(0,1.568,0,.359,1.592,.022,0xb9dbe8,glass);
       for(let k of sides)p.panel(k*.169,1.198,0,.019,2.371,.048,rubber,metal);
       p.panel(0,.4,0,.354,.772,.046,tone,metal);
       p.panel(0,.794,0,.357,.042,.049,brass,metal);
       p.panel(0,1.297,0,.348,.023,.026,pearl,metal)
    }));
    // Brushed door runners, a rubber threshold, hand straps and small
    // status lamps keep the doors legible from street and cabin viewpoints.
    for(const side of sides){
       shell.panel(0,2.48,side*1.884,2.046,.214,.171,tone,metal);
       shell.panel(0,2.38,side*1.795,1.18,.025,.039,lamp,lit);
       shell.panel(0,.016,side*1.866,1.806,.002,.15,slate,metal);
       shell.panel(0,.017,side*1.795,1.579,.002,.043,0xe0ba69,metal);
       shell.panel(side*.849,1.211,1.768,.208,.46,.086,slate,metal,.02);
       for(let j=0;j<3;j++)shell.panel(side*.849,1.324-j*.106,1.721,.083,.043,.018,j===0?0x80f5da:silver,j?metal:lit);
       shell.pole([side*.784,2.239,-1.87],[side*.784,2.239,1.87],.03,brass,metal,9);
       for(let k=-1;k<=1;k++){
          const v=k*1.116,z=side*.784;
          shell.pole([z,2.243,v],[z,2.58,v],.019,silver,metal,8);
          shell.panel(z,2.087,v,.028,.27,.05,0x915f43,ipe);
          shell.hoop(z,1.891,v,.091,.016,brass,metal,'x',14)
       }
       shell.panel(side*1.064,2.461,0,.041,.069,3.785,brass,metal);
       for(let k of sides){
          shell.panel(side*1.105,.413,k*1.414,.023,.087,.157,k>0?0xff715a:0xffe6bc,lit);
          shell.panel(side*1.049,1.62,k*1.2,.034,1.792,.039,ink,metal)
       }
    }
    shell.panel(0,2.582,0,.773,.063,3.442,0xeaddbc,plain);
    for(let j=-4;j<=4;j++)shell.panel(j*.175,2.543,0,.068,.028,3.629,j%2?0xbc854e:0xd59a61,oak);
    for(const k of sides){
       shell.panel(k*1.109,.238,0,.027,.112,3.421,0x7ac3cc,metal);
       shell.panel(k*1.124,.172,0,.013,.016,3.687,brass,metal);
       shell.panel(k*1.107,.097,0,.028,.099,3.979,slate,metal);
       for(let side of sides){
          shell.panel(k*1.113,.355,side*1.086,.026,.118,.049,silver,metal);
          shell.panel(k*.681,-.203,side*.883,.416,.079,.402,alum,metal)
       }
    }
    // The cabin remains level. A deep tapered chassis follows both rail
    // crowns. Both axles share one instanced rolling assembly per car.
    const zWheel=1.165,offset=wheelAxis(0);
    for(const k of sides){
       const side=k*.846;
       const p=(z,u)=>[side+u,wheelAxis(z)+.036,z];
       for(let j of sides){
         const a=p(-1.328,j*.061),b=p(1.328,j*.061);
         shell.face(a,b,[b[0],-.153,b[2]],[a[0],-.153,a[2]],tone,metal);
         const z=j*zWheel;
         shell.panel(side,wheelAxis(z),z,.139,.211,.307,slate,metal,.026);
         shell.pole([k*.565,wheelAxis(z),z],[k*.968,wheelAxis(z),z],.059,silver,metal,16);
         shell.pole([k*.903,wheelAxis(z),z],[k*.967,wheelAxis(z),z],.105,alum,metal,16);
         shell.panel(k*.836,-.213,j*1.292,.229,.071,.49,rubber,metal)
       }
       for(const z of [-1.328,1.328]){
         const a=p(z,-.061),b=p(z,.061);
         shell.face(a,b,[b[0],-.15,z],[a[0],-.15,z],slate,metal)
       }
       shell.panel(side,offset+.041,0,.157,.107,2.78/cos(pitch),alum,metal,0,[-pitch,0,0]);
       shell.pole([side,-.245,-.563],[side,wheelAxis(-1.16),-1.16],.063,silver,metal,10);
       for(let j of [-1,0,1])shell.panel(k*.918,wheelAxis(-.87)+.224,j*.171-.922,.025,.091,.066,brass,metal)
    }
    // The wheels have moving hubs, treads and a retaining flange on the
    // gauge side. Their centres are one normal radius off the running face.
    const axle=group('轮轴',g),tool=model(axle,false);
    for(let k of sides){
       const roll=(a,b,r,c,n=32)=>tool.pole([k*a,0,0],[k*b,0,0],r,c,metal,n);
       roll(.633,.782,rim,rubber);roll(.593,.617,rim+.016,slate);
       roll(.783,.799,.134,alum,24);roll(.8,.813,.085,slate,18);
       for(let j=0;j<6;j++){
         const a=j*PI/3,y=.111*cos(a),z=.111*sin(a);
         tool.pole([k*.797,y,z],[k*.811,y,z],.014,brass,metal,7)
       }
    }
    tool.end();
    const other=axle.clone();g.add(other);
    for(let z of [-zWheel,zWheel]){
      const w=z<0?axle:other;w.position.set(0,wheelAxis(z),z);wheels.push(w)
    }
    shell.panel(0,offset+.141,0,1.658,.117,.286,slate,metal,0,[-pitch,0,0]);
    shell.panel(0,offset+.219,0,.433,.214,.818,alum,metal,0,[-pitch,0,0]);
    shell.end();return {index,dir,u:dir*lane,g,doors,wheels,move,d:0,h:0}
 }
 cars.push(cabin(0),cabin(1));m.end();f.end();low.end();
 let parked=0,active=null;
 let lastPose=null;
 function pose(u,left,right){
    if(lastPose===u&&!left&&!right)return;
    lastPose=left||right?null:u;
    for(const car of cars){
       const d=run*(car.index?1-u:u);
       car.h=-d*fall;car.d=d;car.g.position.set(car.u,car.h,-d);
       for(const w of car.wheels)w.rotation.x=-d/(rim*cos(pitch));
       car.move[0](d>run-.01?right:0);car.move[1](d<.01?left:0)
    }
    for(const g of gates){
       const car=cars[g.t>0?0:1];
       const present=abs(car.d-stops[g.i].end)<.01;
       g.move(present?(g.i?right:left):0)
    }
 }
 const gate=t=>S(0,.831,t)*(1-S(2.369,3.174,t));
 function travel(t){
    const f=clamp((t-3.174)/duration,0,1),b=.134;
    // A short constant-acceleration ramp at each end.
    return f<b?.5*f*f/(b*(1-b)):f>1-b?1-.5*(1-f)*(1-f)/(b*(1-b)):(f-b*.5)/(1-b)
 }
 function animate(from,id,t){
    const u=travel(t),first=gate(t),last=gate(total-t);
    const pos=from?1-u:u;
    pose(id?1-pos:pos,from?last:first,from?first:last)
 }
 function exit(index,seat){
    const p=stops[index],q=at(seat?.795:-.795,p.h,p.end+p.e*4.526);
    return {x:q.x,y:q.y,z:q.z,yaw:index?ang:ang+PI,pitch:-.123}
 }
 // Shoes, knees and eyes share the level floor frame. Keep the animation's
 // pant and jacket deformation, but plant the two soles at known heights.
 const thigh=new V(),target=new V(),knee=new V(),bend=new V(),rest=new V();
 const rotation=new T.Quaternion(),joint=new T.Quaternion();
 function passenger(i,p,yaw,sit,time,wave){
    positionRider(i,p.x,p.y,p.z,yaw,sit>.47?'休息':'',0,time,wave,true);
    const a=partnerModels[i],b=a.bones;
    const hip=b[0],root=a.root;
    // Both seated pelvis offsets include the clothing thickness over the
    // 449 mm cushion. Ankle offsets come from the two neutral skeletons.
    hip.position.y=L(i?.914:.893,i?.573:.624,sit);
    hip.position.x*=1-sit;
    hip.rotation.z*=1-sit;
    for(let j=0;j<2;j++){
       const k=7+6*j,s=j?-1:1,leg=b[k],shin=b[k+1],shoe=b[k+2];
       b[k-3].rotation.set(L(.098,-.471,sit),-.08*s,s*L(.141,.183,sit));
       b[k-2].rotation.set(L(-.297,-.863,sit),.043*s,-.061*s);
       const u=shin.position.length(),v=shoe.position.length();
       // All vectors below are in the pelvis parent's local space, prior
       // to the character's stature scale and the rail endpoint rotation.
       thigh.copy(leg.position).applyQuaternion(hip.quaternion).add(hip.position);
       target.set(s*L(.111,.146,sit), (i?.094645:.099783)-.005, L(-.013,.411,sit)).sub(thigh);
       const d=clamp(target.length(),abs(u-v)+.0002,u+v-.0001);
       target.normalize();
       const q=(u*u-v*v+d*d)/(2*d);
       bend.set(s*.034,0,1);
       bend.addScaledVector(target,-bend.dot(target)).normalize().multiplyScalar(Math.sqrt(max(0,u*u-q*q)));
       knee.copy(target).multiplyScalar(q).add(bend);
       target.multiplyScalar(d).sub(knee);
       rotation.setFromUnitVectors(rest.copy(shin.position).normalize(),knee.normalize());
       leg.quaternion.copy(hip.quaternion).invert().multiply(rotation);
       joint.setFromUnitVectors(rest.copy(shoe.position).normalize(),target.normalize());
       shin.quaternion.copy(rotation).invert().multiply(joint);
       shoe.quaternion.copy(joint).invert()
    }
    root.visible=true
 }
 function aboard(car,i,from,share,sit){
    const s=i?1:-1,dir=from?-1:1;
    const shift=S(.053,.832,sit);
    const p=at(car.u+s*L(share?.343:0,.707,shift),car.h+floorY,car.d);
    const yaw=ang+(from?PI:0)-s*dir*PI*.5*S(0,.696,sit);
    return {p,yaw}
 }
 function threshold(p,car,seat,share,start,age,link){
    // Finish the lateral change inside the platform, then walk through the
    // open side along a straight line. Reverse that order upon arrival.
    const k=share?(seat?.343:-.343):0;
    const shoulder=at(car.u+k,p.h,p.end+p.e*3.245);

    const t=S(.809,2.359,age);
    const progress=S(.032,.792,age);
    const h=S(0,1,(2.471-(1-t)*3.245)/.243);
    const origin=link?shoulder:start;
    const floor=age<.81?L(origin.y,shoulder.y,progress):shoulder.y+floorY*h;
    return new V(L(L(origin.x,shoulder.x,progress),A.x+dx*p.end-dz*(car.u+k),t),
        floor,L(L(origin.z,shoulder.z,progress),A.z+dz*p.end+dx*(car.u+k),t))
 }
 function ride(i,link){
    if(Trips.active||!stops[i])return false;
    const p=stops[i],q=stops[1-i],id=link?link.slot:parked^i;
    if(id!==0&&id!==1)return false;
    const car=cars[id],sign=i?-1:1;
    const original={x:P.x,y:P.y,z:P.z},seat=state.seat,share=state.joined||!!link;
    const target=exit(1-i,seat),title='听岚斜梯 · '+q.tag;
    const mode={kind,title,from:i,to:1-i,age:link?.age||0,token:link?.id,slot:id,view:0,seated:false,blend:0,
       endMessage:'已在较近的站台下车。',transferGoal:state.nav};
    let moving=false;
    mode.buttons=[
       ['KeyC',()=>['窗边','随车','车内'][mode.view],()=>{mode.pan=mode.tilt=0;mode.view=(mode.view+1)%3}],
       ['KeyQ',()=>mode.seated?'起身':'入座',()=>{
          if(mode.age<total-3.574)mode.seated=!mode.seated
       }],
       ['Space','拍照',()=>Trips.snapshot(title)],['KeyE','下一景',()=>{mode.pan=mode.tilt=0;mode.view=(mode.view+1)%3},'main']
    ];
    mode.net=()=>({from:i,to:1-i,slot:id,age:mode.age,time:Trips.clock(),mode:mode.view,seat:mode.blend});
    mode.exit=()=>exit(mode.age<total*.5?i:1-i,seat);
    mode.free=()=>{partnerModels[seat].root.visible=false;active=null;parked=(mode.age<total*.5?i:1-i)^id;pose(parked,0,0);state.speed=0};
    mode.tick=(dt,input)=>{
       const leader=link&&Trips.together(mode);
       if(leader&&Number.isFinite(leader.age)){
          const sync=leader.age+clamp(Trips.clock()-(leader.time||Trips.clock()),0,.226);
          mode.age=clamp(max(mode.age,sync),0,total)
       }else mode.age=min(total,mode.age+dt);
       const t=mode.age;animate(i,id,t);
       if(t>=total-.0001){Trips.leave(true,target);toast('到达'+q.tag,1.72);return}
       if(t>total-3.574)mode.seated=false;
       const want=mode.seated&&t>3.21;
       mode.blend=clamp(mode.blend+(want?1:-1)*dt/.716,0,1);
       const sit=S(0,1,mode.blend);
       const held=aboard(car,seat,i,share,sit);
       // A late join starts in the cabin, never across the mountain.
       let now=held.p;
       if(t<2.359)now=threshold(p,car,seat,share,original,t,link);
       if(total-t<2.359)now=threshold(q,car,seat,share,target,total-t,false);
       P.x=now.x;P.y=now.y;P.z=now.z;
       P.yaw=held.yaw;P.pitch=-.074;
       state.speed=0;
       if(input){mode.pan=clamp(mode.pan+input.h*dt*1.352,-PI,PI);mode.tilt=clamp(mode.tilt+input.v*dt,-1.145,1.091)}
       moving=t>3.174&&t<duration+3.174;
       Trips.status(t<3.174?'开门上车':moving?'往'+q.tag+' · 海拔 '+Math.round(P.y)+' m':'抵达'+q.tag,
          '拖动环顾 · Q 入座或起身 · C 换镜头 · 空格拍照',t/total)
    };
    mode.enter=()=>{active=mode;mode.tick(0)};
    mode.cast=time=>{
       if(state.localAvatar)passenger(seat,P,P.yaw,S(0,1,mode.blend),time,false)
    };
    mode.lens=()=>{
       state.localAvatar=false;
       if(mode.view===2&&moving){
          const u=at(car.u+7.42*car.dir,car.h+4.377,car.d-5.85*sign);
          if(cameraClear(u.x,u.y,u.z,.3)){
             Trips.gaze(u,at(car.u,car.h+1.36,car.d),54);state.localAvatar=true;return
          }
       }
       const sit=S(0,1,mode.blend);
       const v=mode.view===1?sign*L(1.27,.983,sit):0;
       const eye=partnerModels[seat].eyeHeight-L(0,seat?.341:.275,sit)*partnerModels[seat].scale;
       Trips.camera(P.x,P.y+eye,P.z,P.yaw+v+mode.pan,clamp(-.099+mode.tilt,-1.292,1.29),69)
    };
    return !!Trips.begin(mode)
 }
 for(const p of stops){
    Trips.point(p.id,'听岚斜梯 · '+p.tag+'站',p.x,p.y,p.z,p.yaw,p.pitch,'走进玻璃车厢，直达'+stops[1-p.i].tag+'。也可沿盘山路步行、骑车。',2.44);
    const call=()=>ride(p.i);
    Trips.shortcuts[p.id]=call;
    R8.action(p.x,p.y,p.z,2.374,'听岚斜梯 · 去'+stops[1-p.i].tag,call,
       ()=>abs(P.y-p.y)<.568&&!state.travel&&!state.boat,.803)
 }
 // The network sends a track position at a much lower rate than RAF.
 // Render the other passenger in the same moving frame as the car. A
 // smoothed world-space avatar alone would trail it by several metres.
 function castCompanion(time){
    const t=Trips.peer();
    if(!valid(t))return;
    if(active&&(!Trips.together(active)||active.slot!==t.slot))return;
    const i=1-state.seat,car=cars[t.slot];
    const age=active?active.age:t.age;
    if(age<.81||age>total-.81)return;
    const sit=age>3.174&&age<total-2.552?S(0,1,Number.isFinite(t.seat)?t.seat:0):0;
    const held=aboard(car,i,t.from,true,sit);
    let pos=held.p;
    if(age<2.359)pos=threshold(stops[t.from],car,i,true,stops[t.from],age,true);
    if(total-age<2.359)pos=threshold(stops[t.to],car,i,true,exit(t.to,i),total-age,false);
    passenger(i,pos,held.yaw,sit,time,false);
    friendGround.visible=false;peerTag.hidden=true
 }
 Trips.handlers.push(castCompanion);
 const valid=t=>t&&t.kind===kind&&(t.from===0||t.from===1)&&t.to===1-t.from&&
    (t.slot===0||t.slot===1)&&Number.isFinite(t.age)&&t.age>=0&&t.age<total;
 Trips.receivers[kind]=t=>valid(t)&&ride(t.from,t);
 pose(0,0,0);
 game.tick(()=>{
    if(active)return;
    const t=Trips.peer();
    if(valid(t)){animate(t.from,t.slot,t.age);parked=t.to^t.slot}
    else pose(parked,0,0)
 });
 detailCallbacks.push(camera=>{
    const p=camera.position;
    const q=(p.x-(A.x+B.x)*.5)**2+(p.z-(A.z+B.z)*.5)**2;
    root.visible=q<2380**2;
    if(!root.visible)return;
    far.visible=q>489**2;hull.visible=!far.visible;detail.visible=q<189**2;
    for(const car of cars)car.g.visible=q<724**2
 });
 function contact(x,z,y,r,h){
    if(x<5377||x>5401||z> -3214||z< -3382)return false;
    const p=inverse(x,z);
    return cars.some(c=>abs(p.u-c.u)<1.088+r&&abs(p.d-c.d)<2.011+r&&y<A.y+c.h+2.942&&
      y+h>A.y+c.h+(abs(p.d-c.d)>1.369+r?-.237:wheelAxis(clamp(c.d-p.d,-1.165,1.165))-.185))
 }
 function map(path,rect,inside){
    if(!inside(5390,-3300,118))return;
    path([[upper.x,upper.z],[lower.x,lower.z]],5.372,'#20465c');
    path([[upper.x,upper.z],[lower.x,lower.z]],1.283,'#f6ca7a');
    for(const p of stops)rect(p.x,p.z,7.46,6.77,'#b27c4a',-ang/rad)
 }
 return {stops,cars,root,columns,ride,at,inverse,run,length,duration,total,kind,map,contact,travel,castCompanion,floorY,crown,rim,fall,pitch,get active(){return active}}
})();
partial9.incline=Incline10;
