// The outer islands keep their own coastlines. Local +Z looks back to
// the incoming boat. The pier datum and heading match Islets10.
const Outlying10=(()=>{
 'use strict';
 const {group,model,visibility,phong,hash,lerp:L,plain,oak,ipe,wool,brushed,shadedGlass,travertine:stone}=R8;
 const saved=frame.clone(),root=group('三岛 · 松、潮、牧'),sites=[],byIndex={},S=[-1,1];
 const light=phong('三岛 · 纸灯',0xffffff,42,0xb69a73,{vertexColors:true,emissive:0xffce84});
 const cream=0xf2eada,bone=0xd9d1bd,ash=0x83938d,coal=0x314141,sage=0x587770,spruce=0x2d5651,
       copper=0xbe9362,walnut=0x815e42,tan=0xb99a73,clay=0xb35e45,flax=0xd9bd81,indigo=0x23576c,foam=0x94c3c0;
 const foliage=landscapeGroup('离岛乔灌木'),beacons=[],pads=[];
 const moving=[];
 // One local metre in the timbers, floor joint, ray sheet and reveal must
 // stay one metre after the 180 degree change of shore.
 const hardwood=0x71503d,teak=0x997659,sap=0xc3a684,gun=0x374247,linen=0xf7f2e8,
       limestone=0xe0d6bf,lagoon=0x497884,latte=0xc8b18b,hemp=0x9d855f;
 function glassAt(s,x,z,rx,rz,h){
    const p=s.pt(x,z);
    return typeof Veranda10==='undefined'?shadedGlass:Veranda10.glass(shadedGlass,
        {x:p.x,z:p.z,rx,rz,angle:s.angle*rad,low:s.H,high:s.H+h})
 }
 function roofSheet(s,depth){
    const sign=s.angle===180?-1:1,add=Skins10.create(s.hub.x,0,s.hub.z,depth);
    const turn=([x,y,z])=>[x*sign,y,z*sign];
    return (a,b,c,d)=>add(turn(a),turn(b),turn(c),d&&turn(d))
 }
 function timber(g,p,q,width,height,col=hardwood,mat=oak){
    const x=q[0]-p[0],z=q[2]-p[2],h=q[1]-p[1];
    g.panel((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,hypot(x,h,z),height,width,col,mat,0,
      [0,-Math.atan2(z,x),Math.atan2(h,hypot(x,z))])
 }
 const lower=([x,y,z],by)=>[x,y-by,z];
 function bearing(s,x,z,h,r=.227){
    const {H,far,m,b}=s;
    far.disc(x,H+h*.5,z,r,h,hardwood,oak,12);
    bodyAt(x,z,r*2.13,r*2.13,H,H+h,'post');
    m.panel(x,H+.107,z,r*2.49,.214,r*2.49,limestone,stone);
    m.disc(x,H+.323,z,r+.026,.231,gun,brushed,14);
    m.panel(x,H+h-.087,z,r*2.594,.234,r*2.594,teak,oak);
    for(let v of [.421,h-.35]){
       b.disc(x,H+v,z,r+.039,.066,copper,brushed,16);
       for(let a of S)b.pole([x,H+v,z+r*a],[x,H+v,z+(r+.069)*a],.032,gun,brushed,6)
    }
 }
 function pendant(s,x,z,ceiling,drop=.81,r=.316){
    const {H,b,m}=s,y=H+ceiling-drop;
    m.panel(x,y+drop*.5,z,.021,drop,.021,gun,brushed);
    m.disc(x,y+.094,z,r*.608,.276,0xffe8b4,light,12);
    for(let k=0;k<16;k++){
       const a=k*TAU/16,p=(d,v)=>[x+cos(a)*r*d,y+v,z+sin(a)*r*d];
       timber(b,p(1,-.093),p(.842,.22),.024,.023,teak);
       timber(b,p(.842,.22),p(.233,.36),.024,.023,teak)
    }
    for(let k of [0,1,2])b.hoop(x,y-.092+.14*k,z,r*(1-k*.077),.013,teak,oak,'y',17);
    s.glow(x,y+.06,z,.402)
 }
 function trimRug(s,x,z,w,d,base){
    const {b,H}=s;
    b.panel(x,H+.006,z,w,.006,d,base,wool);
    for(let a of S){
       for(let k=0;k<3;k++){
          b.panel(x,H+.01,z+a*(d*.5-.083-k*.041),w-.131,.002,.023,k===1?lagoon:linen,wool);
          b.panel(x+a*(w*.5-.083-k*.041),H+.01,z,.024,.002,d-.161,k===1?lagoon:linen,wool)
       }
       for(let j=-27;j<=27;j++){
          const u=x+w*j/56,v=z+a*d*.5,p=v+a*(.043+.048*hash(j,12));
          b.face([u,H+.008,v],[u+.026,H+.008,v],[u+.029,H+.004,p],[u+.004,H+.004,p],bone,wool)
       }
    }
 }
 function teaSet(s,x,z,h){
    const {b,H}=s;
    b.panel(x,H+h+.027,z,.745,.053,.413,hardwood,oak,0,[0,.124,0]);
    for(let a of S){
       const u=x+a*.159,v=z-a*.047;
       b.disc(u,H+h+.063,v,.104,.016,linen,plain,16);
       b.disc(u,H+h+.114,v,.071,.098,a<0?lagoon:linen,plain,16);
       b.disc(u,H+h+.164,v,.059,.004,0x865237,plain,16);
       b.hoop(u+a*.074,H+h+.119,v,.032,.009,copper,brushed,'z',12)
    }
 }
 // 90 mm outer reveal, inset sliding leaves, low sill and protected head.
 function screen(s,x,z,w,lo,h,r,mat,panes=2,wood=false){
    const {H,m,b}=s,mid=H+lo+h*.5;
    const u=(q,v)=>[x+q*cos(r)+v*sin(r),z-q*sin(r)+v*cos(r)];
    const part=(g,q,y,v,W,Y,D,c,M)=>{
       const [a,l]=u(q,v);g.panel(a,y,l,W,Y,D,c,M,0,[0,r,0])
    };
    const frame=wood?oak:brushed,tone=wood?teak:0x52616b;
    bodyAt(x,z,w,.136,H+lo,H+lo+h,'glass',r/rad);
    for(let a of S){
       part(m,a*(w-.095)/2,mid,0,.095,h,.216,tone,frame);
       part(m,0,mid+a*(h-.092)*.5,0,w,.092,.223,tone,frame);
       part(b,0,mid+a*(h-.116)*.5,.121,w-.102,.034,.026,ash,brushed)
    }
    const pitch=(w-.167)/panes;
    for(let j=0;j<panes;j++){
       const offset=(j-(panes-1)/2)*pitch,v=j%2?.048:-.039;
       part(m,offset,mid,v,pitch-.058,h-.201,.024,0x91b9d1,mat);
       for(let a of S){
          part(b,offset+a*(pitch-.044)*.5,mid,v,.049,h-.141,.073,0x69767c,brushed);
          part(b,offset,mid+a*(h-.23)*.5,v,pitch-.077,.056,.071,0x69767c,brushed)
       }
       if(j>0)part(m,offset-pitch*.5,mid,0,.044,h-.185,.12,tone,frame)
    }
 }
 // Two offset roof planes form a high light slot running across the
 // bedroom. The lagoon edge alone has a replaceable reed sun visor.
 function coastRoof(s,X,Z,outer){
    const {H,m,b,far}=s,sky=0xd5dfe5,shell=0xf0eee6,alum=0x94a2a6,slat=0xab9275;
    const joint=-1.38;
    function p(x,z,k,drop=0){
       const h=k>0?5.328-(z-joint)*.217:4.317+(z-joint)*.161;
       return [X+x,H+h+.017*x+.0039*x*x-drop,Z+z]
    }
    // Pitch and thickness, not the bounding box, also define the jet
    // landing surface. A separate sheet per side preserves the step.
    for(let k of S){
       const end=k>0?6.092:-7.678,D=.326,add=roofSheet(s,D),n=20;
       for(let j=0;j<n;j++){
          const x=-8.193+16.386*j/n,w=x+16.386/n;
          const a=p(x,joint,k),q=p(w,joint,k),r=p(w,end,k),t=p(x,end,k);
          add(a,q,r,t);
          far.face(a,q,r,t,shell,stone);
          far.face(lower(t,D),lower(r,D),lower(q,D),lower(a,D),slat,oak);
          far.face(a,q,lower(q,D),lower(a,D),alum,brushed);
          far.face(t,r,lower(r,D),lower(t,D),shell,plain);
          timber(m,lower(t,.246),lower(r,.246),.077,.164,alum,brushed);
          if(j%2===0)timber(m,lower(a,-.016),lower(t,-.016),.039,.047,0xd3d6d3,brushed);
          // Exposed rafters are let into the roof tray and rest on
          // girders at the glazing line, clear of the open through bay.
          const toe=k>0?7.662:end;
          timber(m,lower(a,.389),p(x,toe,k,.389),.114,.164,slat,oak);
          if(j===n-1)timber(m,lower(q,.389),p(w,toe,k,.389),.114,.164,slat,oak);
          for(let v of [k*5.57,joint]){
             const A=p(x,v,k,.615),B=p(w,v,k,.615);
             timber(m,A,B,.296,.315,teak);
             timber(b,lower(A,.113),lower(B,.113),.309,.035,0xb9976c,brushed)
          }
          const c=p(x,joint,-1),e=p(w,joint,-1);
          if(k>0){
             const u=lower(a,.331),v=lower(q,.331);
             m.face(c,e,v,u,sky,outer);
             if(j%2===0)m.panel(c[0],(c[1]+u[1])/2,c[2],.064,u[1]-c[1],.154,alum,brushed);
             for(let h of [.088,.193,.298])timber(b,lower(c,-h),lower(e,-h),.226,.047,teak);
             railBody([c[0],c[2]],[e[0],e[2]],.157,min(c[1],e[1])-.186,max(u[1],v[1])+.059,'glass')
          }
       }
       for(let j of S){
          const a=p(j*8.193,joint,k),c=p(j*8.193,end,k);
          far.face(a,c,lower(c,D),lower(a,D),shell,plain);
          timber(far,lower(a,.206),lower(c,.206),.146,.246,shell,brushed);
          timber(b,lower(a,.34),lower(c,.34),.153,.042,alum,brushed);
          // A deeper longitudinal timber bears the rafters at each flank.
          timber(m,p(j*6.08,k*5.57,k,.594),p(j*6.08,joint,k,.594),.327,.341,teak)
       }
    }
    // The sun screen occupies less than eleven percent of the roof plan.
    // Its UVs and the folded tips follow the outgoing fall, not world axes.
    const pos=[],uv=[],rgb=[],ix=[],native=typeof mill!=='undefined'&&mill.reed;
    function strand(x,z,y,t){
       const q=p(x,z,1,y);pos.push(...q);uv.push(x*.934,-z*.728);
       if(native)rgb.push(t*2.317,t*2.04,t*1.87);else rgb.push(.447*t,.327*t,.214*t)
    }
    const add=roofSheet(s,.26);
    for(let j=0;j<20;j++){
       const x=-8.193+16.386*j/20,w=x+16.386/20;
       const a=p(x,6.092,1),q=p(w,6.092,1),r=p(w,7.706,1),t=p(x,7.706,1);
       add(a,q,r,t);
       far.face(lower(a,.254),lower(t,.254),lower(r,.254),lower(q,.254),latte,oak);
       far.face(t,r,lower(r,.265),lower(t,.265),hemp,ipe);
       timber(m,lower(t,.357),lower(r,.357),.156,.211,slat);
       timber(b,lower(t,.403),lower(r,.403),.158,.024,0xffe9c6,light)
    }
    for(let k=0;k<5;k++)for(let j=0;j<=116;j++){
       const x=16.356*(j/116-.5),v=6.086+k*.322,dr=.019*hash(j,87+k);
       strand(x,v,-.015-dr,.776+hash(j,41+k)*.158);
       strand(x,v+.377,-.069-dr,.864+hash(j,31+k)*.29);
       if(j){const n=pos.length/3;ix.push(n-4,n-3,n-2,n-2,n-3,n-1)}
    }
    for(let j=0;j<258;j++){
       const x=(j+.51)*16.29/258-8.145,t=.114+.133*hash(j,13)+.024*sin(j*.38),v=7.771+.106*hash(j,17);
       for(let a=0;a<3;a++){
          const n=a-1;
          strand(x+n*.049,7.633,-.078-.016*(1-abs(n)),.953);
          strand(x+n*.037,v,t-.031*abs(n),.601+.311*hash(j,71));
          if(a){const h=pos.length/3;ix.push(h-4,h-3,h-2,h-2,h-3,h-1)}
       }
       b.face(p(x,7.647,1,-.091),p(x+.021,7.641,1,-.092),p(x+.003,v+.024,1,t+.083),p(x-.007,v,1,t),j%3?hemp:latte,wool)
    }
    for(let a of S)timber(m,p(a*8.173,6.081,1,.128),p(a*8.173,7.782,1,.128),.121,.326,shell,brushed);
    const geo=new T.BufferGeometry();
    for(let [name,A,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(A,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mat=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:6,specular:0x181612,vertexColors:true,
       map:native||null,normalMap:native&&mill.reedN||null});
    mat.name='蓝湾 · 苇帘檐';R8.draw(m.parent,geo,mat,mat.name,true);
    // A distant, solid closure for the sun visor only.
    const proxy=visibility(group('远檐',s.zone),s.hub.x,6,s.hub.z,954,221),lo=model(proxy,false);
    for(let j=0;j<10;j++){
       const a=-8.19+1.638*j,q=a+1.638;
       lo.face(p(a,6.09,1),p(a,7.71,1),p(q,7.71,1),p(q,6.09,1),latte,plain)
    }
    lo.end();
    return p
 }
 function waterRoom(s,cx,cz){
    const {m,b,far,H,solid,leg,slab,shade}=s;
    const outer=glassAt(s,cx,cz,6.25,5.72,5.54),p=coastRoof(s,cx,cz,outer);
    const block=(x,z,w,d,y,h,c,M=oak,kind='wall',r=0,g=m)=>solid(cx+x,cz+z,w,d,H+y,h,c,M,kind,r,g);
    const panel=(x,y,z,w,h,d,c,M=oak,r=0,rot=null)=>b.panel(cx+x,H+y,cz+z,w,h,d,c,M,r,rot);
    const stoneEdge=0xd5cfbe,ashWood=0xb59572;
    slab(cx,cz,16.56,20.228,H,ipe,0xb9a083);
    // Pile centre lines line up with the roof bents. Open approach from
    // the west jetty at z=9.059, clear doorway through to the tidal steps.
    for(let a of S){
       for(let v of [-8.81,-5.57,-1.38,5.57,8.81])leg(cx+6.08*a,cz+v,H-.191,.376);
       for(let v of [-5.57,5.57])leg(cx+2.21*a,cz+v,H-.198,.346);
       far.panel(cx+6.08*a,H-.353,cz,.405,.343,19.913,hardwood,ipe);
       m.panel(cx+a*8.287,H-.146,cz,.093,.244,20.167,limestone,stone);
       m.panel(cx+a*8.243,H-.267,cz,.134,.066,20.117,gun,brushed);
       m.panel(cx,H-.159,cz+a*10.105,16.523,.237,.103,teak,ipe);
       for(let x of [a*2.21,a*6.08])for(let sign of S){
          const z=sign*5.57,top=p(x,z,sign,.722)[1]-H;
          bearing(s,cx+x,cz+z,top,.209);
          for(let k of S){
             if(k*a===1&&abs(x)>5)continue;
             const reach=x+1.094*k;
             timber(m,[cx+x,H+top-.718,cz+z],p(reach,z,sign,.722),.143,.174,teak);
             panel(x+.182*k,top-.519,z+sign*.106,.086,.115,.031,gun,brushed)
          }
       }
       const x=6.08*a,atJoint=-1.38;
       bearing(s,cx+x,cz+atJoint,p(x,atJoint,1,.698)[1]-H,.229);
       for(let k of S){
          const corner=k*5.57;
          const cross=p(x,corner,k,.729);
          timber(m,lower(cross,.684),p(x,corner-k*1.27,k,.721),.164,.164,teak);
          timber(m,p(x,atJoint,-1,1.357),p(x,atJoint+k*1.217,k,.688),.169,.162,teak)
       }
    }
    for(let v of [-8.798,-5.57,-1.38,5.57,8.861])far.panel(cx,H-.369,cz+v,16.294,.292,.269,hardwood,ipe);
    // Recessed bays; hide the bathing niche and the bed from the dock.
    // Glazed corners retain the sea outlook when seated on either side.
    for(let a of S){
       block(a*4.141,-5.57,3.879,.367,0,2.582,limestone,stone);
       screen(s,cx+a*4.137,cz+5.57,3.835,.034,2.684,0,outer);
       const x=6.08*a;
       block(x,-3.469,.379,4.189,0,2.733,stoneEdge,stone);
       block(x,1.496,.368,5.849,0,.384,limestone,stone);
       screen(s,cx+x,cz+1.496,5.849,.382,2.313,a*PI/2,outer,3);
       block(x,5.003,.378,1.144,0,2.727,limestone,stone);
       for(let j=0;j<6;j++)panel(x+a*.286,1.511,-3.642+.329*j,.149,2.611,.065,ashWood,oak);
       panel(x-a*.196,.063,-3.473,.047,.103,3.872,teak);
       panel(x-a*.196,.413,1.528,.117,.057,5.681,teak);
       panel(a*4.152,.071,-5.379,3.702,.11,.045,teak);
       // Perimeter high-level transoms close the space up to the sloping
       // beams. No false rectangular collider across an open doorway.
       for(let k of S){
          const v=5.57*k;
          for(let j=0;j<4;j++){
             const u=a*6.077*j/4,w=a*6.077*(j+1)/4;
             const lo=H+(k<0?2.571:2.692);
             const q=p(u,v,k,.714),r=p(w,v,k,.714);
             m.face([q[0],lo,q[2]],[r[0],lo,r[2]],r,q,ashWood,oak);
             railBody([q[0],q[2]],[r[0],r[2]],.135,lo,max(q[1],r[1]),'wall')
          }
          for(let j=0;j<2;j++){
             const u=L(-1.38,v,j*.5),w=L(-1.38,v,(j+1)*.5);
             const q=p(x,u,k,.695),r=p(x,w,k,.695);
             m.face([q[0],H+2.68,q[2]],[r[0],H+2.68,r[2]],r,q,k<0?ashWood:0x719cb3,k<0?oak:outer);
             timber(b,[q[0],H+2.68,q[2]],q,.083,.096,teak);
             railBody([q[0],q[2]],[r[0],r[2]],.156,H+2.676,max(q[1],r[1]),'wall')
          }
          if(a>0)m.panel(cx,H+(k<0?2.562:2.683),cz+v,12.231,.159,.223,hardwood,oak)
       }
       // Sliding doors stack on the reveals. The centre 3.85 m is open.
       for(let k of S){
          panel(a*2.226,1.326,5.57+k*.151,.078,2.613,.051,gun,brushed);
          panel(a*2.608,1.167,5.57+k*.147,.034,.478,.045,copper,brushed);
          if(a>0)panel(0,.009,k*5.57,4.389,.017,.157,ash,brushed)
       }
       for(let j=0;j<14;j++){
          const u=a*(4.921+.064*j),v=5.171+.067*(j%2);
          b.face([cx+u,H+.064,cz+v],[cx+u+a*.064,H+.096,cz+5.238-.067*(j%2)],
            [cx+u+a*.064,H+2.698,cz+5.238-.067*(j%2)],[cx+u,H+2.698,cz+v],j%2?linen:bone,wool)
       }
       panel(a*4.14,2.727,5.124,3.675,.121,.181,ashWood);
       panel(a*4.14,2.675,5.026,3.412,.021,.024,linen,light)
    }
    // High vent between two independent glued-laminated beams.
    for(let x of [-4.1,-2.13,0,2.13,4.1]){
       timber(m,p(x,-1.38,-1,.582),p(x,-1.38,1,.49),.146,.132,teak)
    }
    // The bathroom opens sideways behind a full-height headboard. Mirror,
    // stone bowl, folded towels, reeded glass, undercut light shelf.
    block(3.906,-2.584,4.153,.259,0,2.386,ashWood,oak);
    block(4.152,-4.973,3.319,.735,.238,.594,teak,oak,'seat');
    panel(4.152,.866,-4.973,3.388,.096,.836,linen,stone,.036);
    panel(4.198,1.71,-5.328,2.766,1.376,.091,gun,brushed);
    panel(4.198,1.71,-5.272,2.654,1.244,.044,0xb0c4c9,brushed);
    panel(4.198,2.448,-5.229,2.849,.074,.235,teak);
    panel(4.198,2.399,-5.134,2.605,.033,.041,linen,light);
    for(let k of S){
       let x=cx+4.148+k*.677;
       b.disc(x,H+.983,cz-4.943,.248,.159,linen,stone,30);
       b.disc(x,H+1.065,cz-4.943,.212,.011,bone,plain,28);
       b.hoop(x,H+1.069,cz-4.943,.23,.022,linen,plain,'y',25);
       b.pipe([[x,H+.901,cz-5.222],[x,H+1.327,cz-5.222],[x,H+1.342,cz-4.97],[x,H+1.284,cz-4.97]],.023,ash,brushed,7,13);
       for(let j=0;j<3;j++)panel(4.156+k*1.287,.964+.083*j,-4.91,.521,.082,.415,j===2?lagoon:linen,wool,.031)
    }
    block(2.029,-5.034,.102,.798,0,2.266,0x95baba,R8.softGlass,'glass');
    for(let j=0;j<5;j++)panel(2.029,1.141,-5.329+.142*j,.138,2.25,.035,teak);
    // Cyan washed linen, dimmed cove, tapered tables, and a reading light.
    s.bed(cx+3.231,cz-.943);s.bench(cx-3.494,cz-.431,'水屋露台');
    s.pot(cx-3.108,cz+4.447);
    trimRug(s,cx+3.304,cz-.373,4.376,4.223,0xb9c8c4);
    trimRug(s,cx-3.453,cz+.673,4.04,3.535,0x8ba4aa);
    panel(3.483,1.113,-2.371,3.348,1.163,.209,0xd5c9ad,wool,.097);
    panel(3.79,1.856,-2.332,3.814,.081,.223,teak);
    panel(3.739,1.797,-2.309,3.553,.028,.078,linen,light);
    for(let j=0;j<19;j++)panel(5.111+j*.039,1.224,-2.381,.023,2.213,.166,teak);
    panel(2.759,.97,-1.617,.623,.373,.235,lagoon,wool,.093,[-.267,.198,-.082]);
    panel(3.543,.973,-1.671,.694,.334,.237,limestone,wool,.094,[-.193,-.088,.114]);
    for(let a of S){
       const x=3.397+1.381*a;
       block(x,-1.846,.597,.636,0,.41,teak,oak,'seat');
       panel(x,.447,-1.848,.649,.08,.666,linen,stone,.031);
       const hook=p(x,-1.38,-1,.684);
       b.pole(hook,[cx+x,hook[1],cz-1.832],.027,copper,brushed,8);
       pendant(s,cx+x,cz-1.832,hook[1]-H,hook[1]-H-1.317,.212)
    }
    const tx=cx-3.774,tz=cz+1.784;
    m.disc(tx,H+.196,tz,.362,.392,hardwood,oak,20);
    m.disc(tx,H+.439,tz,.589,.093,linen,stone,28);
    bodyAt(tx,tz,1.059,1.059,H,H+.483,'seat');teaSet(s,tx,tz,.487);
    panel(-4.297,.784,-.437,.422,.422,.209,0xbf8561,wool,.084,[-.191,.179,.126]);
    block(-4.118,-4.981,3.316,.758,.141,.688,teak,oak,'desk');
    panel(-4.118,.859,-4.981,3.482,.093,.821,linen,stone,.036);
    for(let j=0;j<3;j++)panel(-4.841+j*.051,.962+.106*j,-4.873,.711,.103,.462,j===1?lagoon:bone,wool,.041);
    panel(-4.082,1.797,-5.357,2.79,1.316,.074,hardwood);
    panel(-4.082,1.797,-5.306,2.674,1.187,.035,0xe2d9c1,wool);
    for(let j=0;j<36;j++){
       const q=j=>[cx-5.361+j*.071,H+1.764+.169*sin(j*.307)-.094*sin(j*.476),cz-5.273];
       const a=q(j),r=q(j+1);
       b.face(a,r,[r[0],H+1.329,r[2]],[a[0],H+1.329,a[2]],j%6?lagoon:0x53707a,wool)
    }
    // A low reading chaise kept off the route to the stairs.
    block(-4.757,7.742,1.412,2.614,.028,.246,teak,ipe,'seat');
    panel(-4.757,.357,7.741,1.414,.173,2.621,linen,wool,.081);
    panel(-4.757,.554,6.912,1.41,.133,.932,linen,wool,.065,[.373,0,0]);
    panel(-4.757,.714,6.831,.877,.21,.398,lagoon,wool,.087,[.342,0,0]);
    panel(-4.757,.452,8.416,1.424,.043,.566,0xa9beb9,wool,.012);
    shade(cx-4.757,cz+7.742,2.21,3.162);
    s.pot(cx+5.751,cz+7.364,H,.449);
    panel(4.152,.151,-4.973,3.038,.239,.554,gun,brushed);
    panel(-4.118,.082,-4.981,2.971,.149,.528,gun,brushed);
    panel(-4.118,.594,-4.598,3.311,.016,.017,gun,brushed);
    for(let a of S){
       panel(-4.118+.741*a,.557,-4.565,.268,.034,.054,copper,brushed);
       panel(3.397+1.381*a,.229,-1.523,.297,.023,.042,gun,brushed)
    }
    // A split stringer and handrail follow each actual tread height.
    for(let a of S){
       const x=cx+a*1.731;
       timber(m,[x,H-.205,cz+9.711],[x,H-1.997,cz+12.644],.184,.213,hardwood,ipe);
       const start=[x,H+.993,27.875],end=[x,H-.711,30.489];
       m.pole(start,end,.052,ash,brushed,14);
       railBody([x,27.833],[x,30.627],.105,H-1.932,H+.989,'rail');
       for(let j of [0,3,6]){
          const v=28.329+j*.336,t=(v-27.875)/2.614;
          m.pole([x,H-.237-j*.245,v],[x,L(start[1],end[1],t),v],.041,ash,brushed,12)
       }
       for(let j=0;j<7;j++){
          const v=28.329+j*.336,y=H-(j+1)*.245;
          b.panel(cx+1.083*a,y+.007,v+.137,.874,.013,.043,limestone,plain)
       }
    }
 }
 function make(n,name,story,X,landingZ,dir,L0,y,tint){
   const angle=dir===1?180:0,A=angle*rad,c=-dir,Z=landingZ+dir*L0;
   setFrame(X,Z,angle);
   const zone=group(name,root,X,0,Z,A);
   const mid=visibility(group('外廊与陈设',zone),X,6,Z,221);
   const near=visibility(group('工艺和软装',zone),X,5,Z,92);
   const far=model(zone),m=model(mid),b=model(near,false);
   const pt=(x,z,h=y)=>({x:X+c*x,y:h,z:Z+c*z});
   const eye=(x,h,z)=>new V(X+c*x,h,Z+c*z);
   const s={n,id:'islet'+n,name,story,angle,yaw:-A,L:L0,zone,actions:[],walk:[],trees:0,hue:tint,
    hub:pt(0,0),entry:pt(0,10.496),landing:pt(0,L0,.62),berth:pt(0,L0+7,0),approach:pt(0,L0+29,0)};
   sites.push(s);byIndex[n]=s;
   const ground=(x,z)=>groundY(X+c*x,Z+c*z);
   function slab(x,z,w,d,top=y,mat=ipe,col=tan,depth=.284){
     bodyAt(x,z,w,d,top-depth,top,'slab');
     far.panel(x,top-depth*.5,z,w,depth,d,col,mat)
   }
   function solid(x,z,w,d,lo,h,col,mat=oak,type='wall',r=0,use=m){
     bodyAt(x,z,w,d,lo,lo+h,type);
     use.panel(x,lo+h/2,z,w,h,d,col,mat,r)
   }
   function glow(x,h,z,brightness=.58){
      const p=pt(x,z,h);
      Skyline9.lamp(p.x,h,p.z,brightness,.246,.944);recorded.accents.push([p.x,h,p.z,4.016,brightness]);beacons.push(new V(p.x,h,p.z))
   }
   function shade(x,z,w,d,h=y){
      const p=pt(x,z,h);
      pads.push(new T.Matrix4().makeScale(w,1,d).setPosition(p.x,h+.016,p.z))
   }
   function label(x,h,z,title,en,width,a=0,col='#234942'){
     return R8.plaque(mid,x,h,z,title,en,width,a,{bg:col,ink:'#fff6e9',rim:'#dec396'})
   }
   function use(x,z,label,fn,r=1.979,h=y){
      const p=pt(x,z,h);
      const q=R8.action(p.x,h,p.z,r,label,fn,()=>abs(P.y-h)<.588,.751);s.actions.push(q);return q
   }
   function lamp(x,z,h=y,size=1.042){
      const a=h+size;
      solid(x,z,.137,.137,h,size,coal,brushed,'post');
      m.panel(x,a-.119,z,.269,.359,.269,cream,light);
      b.panel(x,a+.091,z,.399,.066,.399,spruce,brushed);
      b.panel(x,a-.318,z,.363,.062,.363,copper,brushed);
      glow(x,a-.132,z,.425)
   }
   function leg(x,z,top=y,d=.239){
      const foot=min(ground(x,z)-.157,top-.26);
      solid(x,z,d,d,foot,top-foot,walnut,ipe,'post',0,far)
   }
   function fence(x,z,u,v,h=y){
      railBody([x,z],[u,v],.079,h,h+1.067);
      const n=Math.ceil(hypot(x-u,z-v)/2.92);
      for(let i=0;i<=n;i++){
        const X=L(x,u,i/n),Z=L(z,v,i/n);
        m.panel(X,h+.55,Z,.098,1.101,.098,walnut,ipe)
      }
      m.pole([x,h+1.065,z],[u,h+1.065,v],.056,tan,oak,7);
      for(let t of [.33,.57,.822])b.pole([x,h+t,z],[u,h+t,v],.012,ash,brushed,4)
   }
   function track(x,z,u,v,w=2.991,mat=stone,col=0xd6d2ba){
      const d=hypot(x-u,z-v),a=Math.atan2(u-x,v-z);
      const h=y-.013;
      far.panel((x+u)*.5,h-.104,(z+v)*.5,w,.208,d+.31,col,mat,0,[0,a,0]);
      bodyAt((x+u)*.5,(z+v)*.5,w,d+.3,h-.208,h,'slab',a/rad);
      s.walk.push([pt(x,z,h),pt(u,v,h)])
   }
   function tentRest(x,z,label,ax=0,bed=false,h=y){
      const dest=pt(x,z,h),angle=PI-A+ax;
      return ()=>{
        let photo=false;
        const seat=pt(x+(state.seat?.402:-.402),z,h+.062);
        const s0={kind:'isleSeat10',title:'休息',pad:true,buttons:[
          ['KeyE','起身',()=>Trips.leave(true)],['KeyC','换视角',()=>{photo=!photo;optics.reset()}],
          ['KeyR','补水',()=>Life9.service('refill')],['Space','拍照',()=>Trips.snapshot(label),'main']]};
        s0.tick=(dt,j)=>{
          const o=s0.origin,t=R8.smooth(0,.46,s0.t);
          s0.pan=clamp(s0.pan+dt*j.h,-PI,PI);s0.tilt=clamp(s0.tilt+dt*j.v,-.744,.854);
          P.x=L(o.x,seat.x,t);P.z=L(o.z,seat.z,t);P.y=L(o.y,seat.y,t);
          P.yaw=o.yaw+shortAngle(angle-o.yaw)*t+s0.pan;P.pitch=-.077+s0.tilt;
          Trips.status(label,'拖动环顾　·　C 换视角　·　空格拍照')
        };
        s0.lens=()=>photo?Trips.gaze(eye(x+1.863,h+1.916,z+2.172),eye(x,h+1,z),57):
          Trips.camera(P.x,P.y+1.237,P.z,P.yaw,P.pitch,67);
        s0.cast=t=>{
           if(!photo)return;
           const avatar=partnerModels[state.seat];
           avatar.root.visible=true;avatar.root.position.set(P.x,P.y,P.z);avatar.root.rotation.y=A-ax;avatar.pose(t,0,false,'休息')
        };
        s0.free=()=>{partnerModels[state.seat].root.visible=false};
        Trips.begin(s0)
      }
   }
   function bench(x,z,title,h=y){
      solid(x,z,2.717,.876,h+.112,.326,teak,oak,'seat');
      b.panel(x,h+.066,z,2.428,.132,.669,gun,brushed);
      for(let k of S)b.panel(x+k*1.313,h+.582,z,.093,.249,.837,teak,oak);
      m.panel(x,h+.742,z-.369,2.725,.62,.108,tan,oak);
      for(let i of [-1,0,1]){
        b.panel(x+i*.881,h+.501,z+.04,.862,.142,.719,cream,wool,.066);
        b.panel(x+i*.881,h+.793,z-.221,.848,.548,.196,i===0?bone:n===10?lagoon:tint,wool,.081,[-.18,.037*i,.052*i])
      }
      shade(x,z,3.904,1.92,h);
      use(x,z+1.049,title,tentRest(x,z+.08,title,0,false,h),1.386,h)
   }
   function bed(x,z,h=y){
     solid(x,z,2.384,2.673,h+.076,.337,teak,oak,'seat');
     b.panel(x,h+.06,z,2.096,.12,2.444,gun,brushed);
     b.panel(x,h+.134,z+1.336,2.236,.032,.022,linen,light);
     m.panel(x,h+.529,z,2.386,.309,2.635,bone,wool,.11);
     m.panel(x,h+.687,z+.281,2.436,.127,2.151,cream,wool,.062);
     b.panel(x,h+.776,z+.771,2.479,.114,.704,tint,wool,.051);
     for(let q of S)b.panel(x+q*.562,h+.797,z-.916,1.044,.338,.667,cream,wool,.145,[-.178,0,.037*q]);
     if(n===9){
        m.panel(x,h+1.002,z-1.392,2.742,1.484,.158,teak,oak);
        for(let a of S){
           solid(x+a*1.611,z-.973,.508,.581,h,.421,teak,oak,'seat');
           b.panel(x+a*1.611,h+.461,z-.973,.539,.097,.601,limestone,stone,.038);
           b.disc(x+a*1.611,h+.627,z-.973,.107,.241,linen,light,12);
           b.disc(x+a*1.611,h+.773,z-.973,.158,.046,copper,brushed,12);
           const u=x+a*2.853;
           m.panel(u,h+.644,z-1.214,.058,1.193,2.586,bone,wool);
           bodyAt(u,z-1.214,.081,2.586,h,h+1.245,'wall')
        }
     }
     shade(x,z,3.41,3.838,h);
     use(x,z+1.911,'坐在床沿看海',tentRest(x,z+.99,'海风小憩',0,true,h),1.444,h)
   }
   function pot(x,z,h=y,r=.483){
      nursery.pot(x,h,z,r,x>0?'palm':'fig');
      bodyAt(x,z,r*1.86,r*1.86,h,h+1.822*r,'planter');shade(x,z,4*r,4*r,h)
   }
   function tree(x,z,k){
      const u=X+c*x,v=Z+c*z,h=groundY(u,v);
      if(h<1.179)return;
      const scale=5.536+5.134*hash(k,271+n),r=scale*(.314+.109*hash(k,32));
      Canopy10.plant(foliage.add,Canopy10.frame,u,h-.119,v,scale,r,.84+.217*hash(k,73),k*2.443,
        color(n===11?0xc8dd8c:n===9?0x9cb997:0xe1e9bd,.846),color(0xdbccb5,.792),k%4,25,102,574);
      bodyAt(x,z,.061*scale,.057*scale,h-.12,h+.673*scale,'trunk');
      canopyAt(u,v,r*1.05,h+scale*.44,h+scale*1.079);
      shade(x,z,r*2.247,r*2.098,h);
      for(let j=0;j<3;j++){
         const q=k+j*TAU/3,u0=u+cos(q)*.72,v0=v+sin(q)*.728;
         const a=new T.Matrix4().makeRotationY(q).scale(new V(.84,.846,.88)).setPosition(u0,groundY(u0,v0)-.026,v0);
         foliage.add(archipelagoPlants.shrubs[(k+j)%6],archipelagoPlants.shrub,a,0xf2ecc4,0,58,false)
      }
      s.trees++
   }
   function shop(x,z,title,subtitle,id,keys,service,w=3.628){
      solid(x,z,w,.827,y,.981,tint,oak,'cabinet');
      m.panel(x,y+1.04,z,w+.09,.119,.943,bone,stone);
      label(x,y+.641,z+.424,title,subtitle,w*.583);
      const pitch=(w-.135)/keys.length;
      const goods=keys.map((key,i)=>({key,x:(i-(keys.length-1)/2)*pitch,y:1.04+.119/2,z:-.043,scale:.932,tagZ:.356}));
      // The narrow stock shelves carry smaller repeats of the tagged goods.
      for(let j=0;j<3;j++){
        const h=.857+j*.741;
        m.panel(x,y+h,z-1.337,w,.061,.419,tan,oak);
        b.panel(x,y+h-.037,z-1.154,w-.114,.018,.039,cream,light);
        for(let i=0;i<3;i++)goods.push({key:keys[(i+j)%keys.length],x:(i-1)*pitch*1.5,
           y:h+.061/2,z:-1.337,scale:.61,label:false})
      }
      bodyAt(x,z-1.337,w,.511,y,y+2.784,'cabinet');
      for(let a of S)m.panel(x+a*(w-.054)*.5,y+1.387,z-1.354,.075,2.775,.459,teak,oak);
      m.panel(x,y+1.387,z-1.594,w,2.773,.086,0x8f8068,oak);
      m.panel(x,y+2.812,z-1.351,w+.09,.119,.536,teak,oak);
      b.panel(x,y+2.747,z-1.124,w-.176,.027,.046,linen,light);
      partial9.shopfront?.register({id,name:title,...pt(x,z),a:A,goods});
      const browse=use(x,z+1.336,title+' · 选购',()=>{
         const offset=c*(P.x-X)-x;
         const nearest=clamp(Math.round(offset/pitch+(keys.length-1)/2),0,keys.length-1);
         return partial9.shopfront?.browse(id,keys[nearest])
      },w*.5+.474);
      browse.when=()=>abs(P.y-y)<.588&&c*(P.z-Z)>z+.421&&c*(P.z-Z)<z+2.649;
      if(service){
         const [text,code]=service;
         const side=use(x+w*.5+.432,z+.663,text,()=>Life9.open('service',code),1.066);
         side.when=()=>abs(P.y-y)<.588&&c*(P.x-X)>x+w*.5-.072&&c*(P.z-Z)>z+.19
      }
   }
   function dock(){
      const f=L0;
      slab(0,f-1.989,8.373,6.526,.62,ipe,0xae8a61);
      for(let k of S){
         for(let j=0;j<3;j++)slab(k*(4.381+j*.531),f-1.467,.55,2.729,.478-j*.17,ipe,tan,.151);
         for(let q of [.514,-4.537]){
            leg(k*3.662,f+q,1.041,.211);
            b.disc(k*3.662,1.086,f+q,.145,.117,cream,light,9);
            glow(k*3.662,1.121,f+q)
         }
      }
      for(let j=0;j<7;j++){
        const h=L(.62,y,(j+1)/7);
        slab(0,f-5.53-.637*j,4.93,.666,h,ipe,j%2?tan:0xb6936e);
        b.panel(0,h+.011,f-5.241-.637*j,4.84,.019,.058,flax,brushed)
      }
      const start=f-9.686,end=8.474,d=start-end;
      // Butt the boards against one another. Keep the joint within
      // the exact original slab union instead of double drawing it.
      const pier=11.4265,apron=n===9?7.185:n===10?7.835:7.3065;
      slab(0,(start+.0415+pier)*.5,5.339,start+.0415-pier);
      for(let side of S){
         far.panel(side*2.264,y-.332,(start+pier)*.5,.266,.256,start-pier,hardwood,ipe);
         for(let j=pier+.861;j<start;j+=4.68){
            leg(2.202*side,j,y-.244,.276);
            if(side>0)m.panel(0,y-.449,j,4.945,.216,.239,hardwood,ipe)
         }
      }
      for(let k of S){
         if(d>5)fence(k*2.573,n===10?end+1.609:19.347,k*2.573,start-.102);
         for(let i=end+3.572;i<start;i+=8.99){
            lamp(k*2.383,i,y,.927);leg(k*2.384,i,y)
         }
      }
      slab(0,(apron+pier)*.5,17.71,pier-apron);
      for(let x of [-7.928,-3.822,3.822,7.928]){
         leg(x,10.782,y-.187,.279)
      }
      m.panel(0,y-.349,10.782,17.282,.26,.288,teak,ipe);
      for(let k of S)lamp(k*6.273,10.441);
      label(0,y+3.262,7.557,name,story,2.868,0,n===10?'#344b5a':'#324743');
      for(let j of S){
         solid(j*2.239,7.411,.209,.237,y,3.737,teak,oak,'post');
         b.panel(j*2.239,y+.221,7.411,.242,.442,.268,gun,brushed);
         b.panel(j*2.239,y+3.539,7.411,.24,.073,.251,copper,brushed)
      }
      m.panel(0,y+3.731,7.416,4.998,.209,.337,teak,oak);
      m.panel(0,y+3.258,7.42,2.991,.807,.201,gun,brushed);
      b.panel(0,y+3.685,7.586,4.673,.023,.032,linen,light)
   }
   dock();
   return Object.assign(s,{pt,eye,m,b,far,H:y,n,glow,shade,solid,leg,slab,use,lamp,label,track,
     bench,bed,pot,tree,fence,ground,shop,end(){far.end();m.end();b.end()}})
 }
 function menu(s){
    return ()=>Trips.pick(s.name+' · '+s.story,s.note,[
      ['开始体验',s.play,()=>s.start(),true],
      ['前往主馆','到门前自由参观。',()=>warpTo(s.id)],
      ['去码头','回到登船栈桥边。',()=>{
         const a=s.landing,p=safeSite(a.x,a.z,a.y,false,1.721,state.peer);
         if(p){place(p.x,p.z,s.yaw,0,p.y);optics.reset()}
      }]
    ])
 }
 // Matching switch distance with the wall batch. Only large opaque masses
 // and backed panes survive in the distant silhouette; doors stay cut out.
 function horizonShell(s){
    const {H,hub,zone,n}=s;
    const o=visibility(group('远景围护',zone),hub.x,6,hub.z,946,221),lo=model(o,false);
    function skin(x,z,w,d,h,front,tone){
       const top=H+h;
       for(let k of S){
          const a=x+w*k,q=x+front*k;
          lo.face([a,H,z-d],[a,top,z-d],[a,top,z+d],[a,H,z+d],tone);
          lo.face([a,H,z+d],[a,top,z+d],[q,top,z+d],[q,H,z+d],0x6d899c);
          lo.face([a,H,z-d],[a,top,z-d],[q,top,z-d],[q,H,z-d],limestone)
       }
    }
    if(n===10){
       skin(25.46,18.064,6.073,5.57,3.113,2.11,0x7790a1);
       lo.panel(0,H+1.74,-6.633,20.707,3.48,.269,limestone);
       for(let k of S)lo.panel(10.369*k,H+1.65,0,.146,3.309,13.334,0x6d8c97)
    }else{
       const W=n===9?8.778:10.82,D=n===9?6.826:6.61,h=n===9?2.977:4.764;
       skin(0,0,W,D,h,2.16,n===9?0x687d83:limestone);
       for(let k of S){
          const a=[-W,H+h,D*k],q=[W,H+h,D*k],v=[0,H+(n===9?10.937:8.379),D*k];
          lo.face(a,q,v,v,k<0?teak:n===9?0x517182:0x5e7369)
       }
    }
    lo.end()
 }
 function register(s){
   const p=s.entry;
   Trips.point(s.id,s.name+' · '+s.story,p.x,p.y,p.z,s.yaw,-.027,s.note,4.61);
   Trips.shortcuts[s.id]=menu(s);
   s.use(0,10.33,'查看'+s.name+'导览',menu(s),2.381);
   horizonShell(s);s.end()
 }

 // An open timber nave with a stone hearth. The prow extends into a
 // separate canvas terrace; neither of the sleeping tents shares its shell.
 function camp(){
    const s=make(9,'雾松屿','松火营地',-450,566,1,82,1.793,0x4c6c5a);
    const {far,m,b,H,solid,slab,label,lamp,glow,bench,tree,track,pot,zone,eye}=s;
    slab(0,0,18.869,14.37,H,ipe,0xb49371);
    const outer=glassAt(s,0,0,8.91,6.872,11.35);
    const rib=(k,r,z)=>[k*(10.279-9.975*r),H+1.381+9.917*r,z];
    for(let k of S){
       const p=rib(k,0,-8.571),q=rib(k,1,-8.571),r=rib(k,1,8.449),t=rib(k,0,8.449);
       roofSheet(s,.243)(p,q,r,t);
       far.face(p,q,r,t,0x54605f,brushed);
       far.face(lower(t,.243),lower(r,.243),lower(q,.243),lower(p,.243),0xa2866b,oak);
       for(let [a,d] of [[p,q],[r,t],[p,t]])timber(far,lower(a,.128),lower(d,.128),.196,.256,0x849393,brushed);
       for(let j=0;j<25;j++){
          const v=-8.399+j*.691;
          timber(m,lower(rib(k,0,v),-.027),lower(rib(k,1,v),-.027),.044,.038,0x7e8882,brushed);
          timber(m,lower(rib(k,0,v),.308),lower(rib(k,1,v),.308),.129,.147,teak)
       }
       for(let j=0;j<6;j++){
          const z=-6.815+j*2.721;
          const base=[k*8.756,H,z],apex=rib(k,1,z);
          timber(m,base,lower(apex,.442),.299,.328,hardwood,ipe);
          m.panel(base[0],H+.332,z,.473,.661,.464,gun,brushed);
          b.panel(base[0],H+.624,z,.482,.061,.477,copper,brushed);
          timber(m,[k*7.528,H+1.506,z],[k*7.528,H+3.697,z],.184,.213,hardwood,oak);
          timber(m,[k*7.526,H+2.531,z],[k*6.114,H+4.991,z],.128,.138,teak);
          if(k>0){
             m.panel(0,H+5.194,z,11.866,.266,.266,teak,oak);
             m.panel(0,H+7.934,z,.18,5.342,.18,hardwood,oak)
          }
       }
       screen(s,k*8.884,0,13.746,.666,1.884,k*PI/2,outer,7,true);
       solid(k*8.87,0,.27,13.774,H,.683,ash,stone);
       screen(s,k*5.512,6.772,6.62,0,3.02,0,outer,4,true);
       solid(k*5.588,-6.898,6.846,.391,H,3.163,walnut,oak);
       for(let face of [6.853,-6.937]){
         const c=face>0?0x8eb6b3:0x8b7256;
         m.face([0,H+3.036,face],[k*8.67,H+3.036,face],[k*.294,H+10.922,face],[0,H+10.922,face],c,face>0?outer:oak);
         m.panel(k*4.171,H+3.061,face,8.448,.249,.257,walnut,oak);
         bodyAt(k*4.114,face,8.231,.188,H+3.027,H+10.662,'glass');
         for(let j=1;j<5;j++){
           const h=7.9-j*1.496;
           m.panel(k*j*1.617,H+3.061+h*.5,face,.149,h,.187,tan,oak)
         }
       }
    }
    far.panel(0,H+11.277,0,.688,.289,17.442,copper,brushed);
    bodyAt(0,0,.688,17.442,H+11.121,H+11.422,'roof');
    solid(0,-6.739,4.367,1.913,H,13.037,0x807b74,stone,'chimney',0,far);
    for(let i=0;i<17;i++)for(let j=0;j<4;j++){
       const dx=1.029*(j-1.5)+(i%2?.084:-.084);
       b.panel(dx,H+.541+i*.587,-5.792,1.006,.519,.183,i%3?0x938e85:0x736e68,stone)
    }
    solid(0,-4.928,3.652,1.491,H,.433,0x76756e,stone,'stove');
    m.panel(0,H+1.357,-5.714,2.941,1.971,.231,coal);
    for(let j of S)m.pole([j*1.039,H+.498,-5.124],[j*.752,H+.51,-4.427],.211,walnut,ipe);
    const flame=group('松火',zone,0,H+.546,-4.861),f=model(flame,false);
    for(let j=0;j<18;j++){
      const p=(j%6-2.5)*.248,h=.531+.539*hash(j,27),z=.23*sin(2.474*j);
      f.face([p-.149,.124,z],[p+.079,.017,z],[p+.153,.376,z],[p+.143*sin(j),h,z-.08],j%2?0xed9534:0xd55b29,light)
    }
    f.end();glow(0,H+1.376,-4.813,1.135);
    const skillet=group('营火烤架',zone,0,H+1.63,-4.632),pan=model(skillet,false);
    pan.disc(0,0,0,.693,.094,coal,brushed,21);
    pan.pole([.38,.021,0],[1.152,.23,0],.073,walnut,ipe,7);
    for(let j=0;j<5;j++)pan.bulb(.356*cos(j*2.479),.111,.351*sin(j*2.479),.173,.14,.158,flax,wool);
    pan.end();
    for(let k of S){
      m.pole([k*.826,H+.396,-4.734],[k*.826,H+1.678,-4.734],.037,coal,brushed,6);
      m.pole([k*.826,H+1.627,-5.188],[k*.826,H+1.627,-4.081],.037,coal,brushed,6);
      pot(k*7.418,5.27,H,.597)
    }
    trimRug(s,0,1.364,6.335,5.433,0xb49078);
    solid(-5.267,3.094,1.536,.757,H,.382,teak,ipe,'seat');
    teaSet(s,-5.267,3.094,.382);
    bench(-5.269,.874,'炉边休息');s.shop(5.331,-3.697,'营地小食','CAMP KITCHEN','outerCamp',
      ['bread','milk','meal','coffee','berry'],['营地厨房 · 海鲜套餐','restaurant']);
    let heat=.474;
    moving.push([s,t=>{flame.scale.y=(.46+.99*heat)*(1+.187*sin(t*11)+.071*cos(15*t));skillet.rotation.x=.025*sin(t*1.93)}]);
    s.play='添柴或调小风门，保持烤架温度。';s.note='松木火塘前试一炉烤饼。营帐在左右两条木径尽头。';
    s.start=()=>{
      heat=.375;
      let baked=0,lid=false;
      const q={kind:'isleOven10',title:'雾松屿 · 松火烤饼'};
      q.buttons=[['Space','添柴',()=>{if(baked<5)heat=min(1,heat+.19)},'main'],
        ['KeyR',()=>lid?'开风门':'关风门',()=>{lid=!lid}],['KeyE','离开',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(baked<5){
          heat=max(.028,heat-dt*(lid?.328:.092));
          if(heat>=.434&&heat<=.761)baked=min(5,baked+dt);
          if(baked>=5)chime()
        }
        Trips.status(baked>=5?'烤饼出炉':Math.round(heat*200+60)+' ℃　'+baked.toFixed(1)+' / 5 秒',
          baked>=5?'已熟 · E 回营地':'炉温维持在 147 至 212 ℃。过热时关风门。',baked/5)
      };
      q.lens=()=>Trips.gaze(eye(1.355,H+3.036,-1.773),eye(0,H+1.25,-4.721),54);
      q.free=()=>{heat=.474};Trips.begin(q)
    };
    s.desk=s.use(0,-2.702,'添柴 · 松火烤饼',s.start);s.station=s.pt(0,-2.702);
    for(let [x,z,k] of [[-25,9,1],[24,9,2],[-31,-15,3],[27,-15,0]]){
       const deck=H+.07;
       slab(x,z,11.54,10.557,deck);track(x,z+4.2,x,z+7.91,2.75);
       if(z>0)track(0,z+7.91,x,z+7.91,2.75);
       else lamp(x+1.945,z+6.174);
       for(let side of S){
          let skin=k%2?0xd6c49b:0xaab9a5;
          const p=(u,h,v)=>[x+side*u,deck+h,z+v];
          far.face(p(.031,4.679,-4),p(.031,4.679,3.46),p(4.612,.205,3.46),p(4.612,.205,-4),skin,wool);
          for(let j=0;j<5;j++)m.pole(p(0,4.682,-3.94+j*1.86),p(4.67,.116,-3.94+j*1.86),.039,walnut,oak);
          roofSheet(s,.119)(p(.0,4.679,-4),p(.0,4.679,3.46),p(4.612,.205,3.46),p(4.612,.205,-4));
          timber(m,p(.012,4.651,3.46),p(4.612,.155,3.46),.142,.14,sap,oak);
          for(let v of [-3.973,-1.51,.954,3.431])timber(b,p(.02,4.688,v),p(4.64,.22,v),.052,.031,linen,wool);
          far.face(p(0,4.721,-3.941),p(4.618,.081,-3.941),p(.01,.016,-3.941),p(.01,.016,-3.941),skin,wool);
          lamp(x+side*3.963,z+4.15,deck,.749)
       }
       bodyAt(x,z-3.94,9.06,.11,deck,deck+4.619,'wall');
       for(let side of S){
          m.panel(x+side*4.617,deck+.146,z-.27,.117,.294,7.536,gun,brushed);
          m.panel(x+side*4.341,deck+.028,z+3.42,.555,.056,.733,teak,oak)
       }
       b.panel(x,deck+.014,z+1.835,3.66,.006,1.807,k%2?0x9ea799:0xb8b199,wool);
       s.bed(x,z-1.319,deck);s.use(x,z+3.218,'营地 · 选择天色',()=>IslandClock.menu(),1.049,deck);
       m.pole([x,deck+4.672,z-4.279],[x,deck+4.672,z+4.022],.096,walnut,oak);
       m.panel(x,deck+4.116,z+3.241,.022,1.177,.022,gun,brushed);
       b.disc(x,deck+3.363,z+3.241,.204,.336,cream,light,9);glow(x,deck+3.31,z+3.23)
    }
    for(let k of S){
       track(k*17.221,16.93,k*17.221,-20.731);
       track(k*17.221,-7.09,k*(k<0?31:27),-7.09);
       lamp(k*14.917,16.066);lamp(k*16.084,-6.3);
       tree(k*13,-11,13+k);tree(k*12,3,26+k);tree(k*19.61,-17,29+k)
    }
    track(-17.229,-20.731,17.229,-20.731);
    register(s)
 }

 // Day hall, rescue sail and an overwater suite across the timber quay.
 function reef(){
    const s=make(10,'鲸沙屿','蓝湾水屋',530,568,1,26,1.918,indigo);
    const {m,b,far,H,zone,slab,solid,glow,leg,lamp,fence,track,eye}=s;
    // A shallow aluminium shell for the board hall, a smaller, twisted
    // canvas wing over the rescue school. Actual bearing lines stay inside
    // the old deck, with an unobstructed 4.1 m central boat approach.
    function sail(x,z,w,d,h,main){
       const W=w+(main?1.894:1.174),D=d+(main?1.693:1.084);
       const t=main?.269:.124,steps=main?32:16,count=main?4:6;
       const surface=(u,v,drop=0)=>{
          const crown=main?1.559*cos(u*PI*.486)+.414*sin(u*PI)-.122*v+.198*v*v:
                           .377*(u*u+v*v)-.806*u*v;
          return [x+W*u,H+h+crown-drop,z+D*v]
       };
       const sheet=roofSheet(s,t),alum=0x9daeb6,paper=0xf1efe8;
       for(let j=0;j<steps;j++){
          const u=2*j/steps-1,r=u+2/steps,sky=main&&(j===6||j===7||j===23||j===24);
          for(let n=0;n<count;n++){
             const v=n*2/count-1,l=v+2/count,p=surface(u,v),q=surface(r,v),a=surface(r,l),e=surface(u,l);
             const clear=sky&&n>0&&n<count-1;
             far.face(p,q,a,e,clear?0x94c1d0:paper,clear?shadedGlass:main?stone:wool);
             if(!clear)far.face(lower(e,t),lower(a,t),lower(q,t),lower(p,t),main?0xba9c78:0xddd5c5,main?oak:wool);
             sheet(p,q,a,e);
             if(main||!(j%2))timber(m,lower(p,t+.058),lower(e,t+.058),main?.105:.079,main?.161:.097,main?teak:alum,main?oak:brushed);
             if(main&&j%2===0)timber(b,lower(p,-.022),lower(e,-.022),.034,.049,alum,brushed);
             if(j===0||j===steps-1){
                const P=j===0?p:q,Q=j===0?e:a;
                far.face(P,Q,lower(Q,t),lower(P,t),paper,brushed);
                timber(m,lower(P,t*.81),lower(Q,t*.81),.149,.161,gun,brushed)
             }
          }
          for(let k of S){
             const p=surface(u,k),q=surface(r,k);
             far.face(p,q,lower(q,t),lower(p,t),paper,brushed);
             timber(m,lower(p,t*.8),lower(q,t*.8),.113,.103,alum,brushed);
             timber(b,lower(p,t+.044),lower(q,t+.044),.081,.031,linen,light)
          }
          for(let v of [-d/D,0,d/D]){
             timber(m,surface(u,v,t+.293),surface(r,v,t+.293),main?.308:.178,main?.351:.239,main?teak:gun,main?oak:brushed)
          }
       }
       for(let k of S){
          for(let n=0;n<8;n++){
             const a=surface(w*k/W,n/4-1,t+.273),q=surface(w*k/W,(n+1)/4-1,t+.273);
             timber(m,a,q,.289,.302,main?teak:gun,main?oak:brushed)
          }
          for(let v of S){
             const u=k*w/W,r=v*d/D,p=surface(u,r,t+.431);
             bearing(s,p[0],p[2],p[1]-H+.046,main?.245:.179);
             leg(p[0],p[2],H-.17,.424);
             const foot=lower(p,min(1.032,p[1]-H-2.251));
             timber(m,foot,surface(u-k*1.183/W,r,t+.291),.159,.169,teak);
             timber(m,foot,surface(u,r-v*1.241/D,t+.277),.169,.165,teak);
             glow(p[0],p[1]-.14,p[2],.57)
          }
          if(main){
             const p=surface(k*w/W,0,t+.416);
             bearing(s,p[0],p[2],p[1]-H,.223);
             leg(p[0],p[2],H-.16,.408);
             // Slim steel hangers, seated above the broad entry bay.
             const x0=k*2.295;
             for(let a of S){
                const q=surface(x0/W,a*d/D,t+.416);
                bearing(s,x0,q[2],q[1]-H,.186);
                timber(m,lower(q,.846),surface((x0+k*1.181)/W,a*d/D,t+.294),.144,.163,teak);
                leg(x0,q[2],H-.176,.377)
             }
             const pivot=surface(k*5.98/W,0,t+.353);
             pendant(s,pivot[0],pivot[2],pivot[1]-H,1.567,.459)
          }
       }
       if(!main){
          for(let a of S)for(let j=0;j<4;j++){
             const u=a*(.37+j*.085);
             const p=surface(u,-.501,t+.07),q=surface(u,.501,t+.07);
             timber(b,p,q,.036,.038,copper,brushed)
          }
          s.pot(x+3.159,z-2.326,H,.481)
       }
    }
    slab(0,0,22.941,15.67,H,ipe,0xbdab91);
    sail(0,0,10.369,6.674,4.153,true);
    const frontGlass=glassAt(s,0,0,10.52,6.797,4.01);
    for(let k of S){
       track(k*6.642,9.059,k*26,9.059,3.246,ipe,0xb29271);
       for(let j=0;j<5;j++)for(let d of S)leg(k*(10.57+j*3.32),9.059+1.336*d);
       fence(k*9.415,10.547,k*22.146,10.547);
       lamp(k*17.389,7.702,H,1.104);
       screen(s,k*10.369,-3.27,6.526,.026,3.271,PI*k*.5,frontGlass,3);
       screen(s,k*10.369,3.29,6.555,.026,3.271,PI*k*.5,frontGlass,3);
       for(let j=0;j<=7;j++)m.panel(k*10.636,H+1.711,-6.268+j*.317,.221,3.286,.066,0xb59977,oak,0,[0,k*.27,0]);
       m.panel(k*10.369,H+3.324,0,.273,.176,13.531,hardwood,oak);
       for(let j=0;j<=3;j++){
          const x=k*(1.375+j*2.946);
          far.panel(x,H-.387,0,.316,.246,15.417,hardwood,ipe);
          for(let v of S)leg(x,v*5.906,H-.246,.363)
       }
       for(let j=0;j<3;j++)far.panel(k*11.465,H-.071-j*.072,0,.102,.066,15.733,j===1?gun:teak,ipe)
    }
    solid(0,-6.633,20.63,.329,H,3.517,0xdbd3c2,stone);
    b.panel(0,H+.067,-6.441,20.41,.118,.083,hardwood,ipe);
    b.panel(0,H+3.426,-6.389,20.57,.184,.219,teak,oak);
    b.panel(0,H+3.328,-6.353,20.37,.026,.107,linen,light);
    for(let j=0;j<9;j++)b.panel(-9.624+j*2.423,H+1.746,-6.464,.019,3.247,.014,ash,brushed);
    s.shop(-5.433,-4.672,'海岸装备','OCEAN KIT','outerReef',
      ['socks','sun','goggles','sunscreen','kit']);
    s.bench(5.986,-3.86,'候潮休息');
    s.pot(8.239,-3.967);s.pot(-8.672,-3.967);
    trimRug(s,5.222,-2.147,5.58,4.529,0x98acae);
    solid(4.798,-1.543,1.702,.76,H,.345,teak,oak,'seat');
    b.panel(4.798,H+.381,-1.543,1.763,.082,.826,linen,stone,.033);
    teaSet(s,4.741,-1.529,.427);
    // A fitted daybed turns the end of the seating run towards the water.
    solid(8.126,-1.427,1.121,3.137,H,.302,teak,oak,'seat');
    b.panel(8.126,H+.399,-1.427,1.147,.222,3.163,linen,wool,.098);
    b.panel(8.411,H+.604,-2.622,.443,.462,.436,lagoon,wool,.088,[0,.294,.19]);
    b.panel(8.125,H+.536,-.423,1.163,.066,.531,0x98adae,wool,.028);
    // Thin, convex board profiles and fins set into a recessed rack.
    for(let j=0;j<4;j++){
       const x=2.46+j*1.12,c=[lagoon,bone,0x9d8f7c,0x6a8c9f][j];
       const P=(t,u)=>[x+.412*u*pow(sin(PI*t),.552),H+.129+t*3.172,-6.181-.077*cos(PI*.85*t)-.093*(1-u*u)];
       for(let k=0;k<18;k++)for(let side of S){
          const p=k/18,q=(k+1)/18;
          m.face(P(p,0),P(p,side),P(q,side),P(q,0),k===5||k===6?linen:c,plain);
          timber(b,P(p,0),P(q,0),.023,.02,sap)
       }
       b.face([x,H+.417,-6.139],[x,H+.543,-5.878],[x,H+.735,-6.113],[x,H+.581,-6.204],gun,brushed);
       bodyAt(x,-6.219,.817,.417,H,H+3.338,'cabinet')
    }
    m.panel(4.171,H+.148,-6.211,4.699,.284,.481,teak,oak);
    const cx=25.46,cz=18.064;
    waterRoom(s,cx,cz);
    for(let k of S){
       fence(cx+7.911*k,k<0?11.661:8.661,cx+7.911*k,27.737);
       fence(cx+7.871*k,27.94,cx+1.879*k,27.94);
       lamp(cx+6.891*k,26.717);
       for(let j=0;j<7;j++){
          const v=28.329+j*.336;
          if(k===1)slab(cx,v,3.408,.343,H-(j+1)*.245,ipe,tan,.134);
          b.panel(cx+k*1.733,H-.319-j*.242,v,.132,.734,.111,ash,brushed)
       }
    }
    s.use(cx,26.04,'从水屋下海',()=>Trips.pick('浅滩阶梯','沿正前方木梯可下海游泳。',[
       ['面向海湾','按前进键沿木梯下水。',()=>{P.yaw=PI-s.angle*rad;P.pitch=-.181}],
       ['回到主馆','前往蓝湾屋门口',()=>warpTo(s.id)]
    ]));
    // Throw from the lifeguard school to a practice float outside the
    // ferry channel. Only the ring moves; the player's own position stays.
    const office=-25.82;
    slab(office,10.313,10.528,15.842);
    for(let k of S)for(let q of S)leg(office+4.721*k,10.456+7.036*q);
    sail(office,6.836,4.473,3.461,3.746,false);
    s.bench(office,5.25,'救生亭休息');
    const p=group('海上练习浮标',zone,-40.867,0,13.127),d=model(p,false);
    d.disc(0,.128,0,.729,.302,clay,plain,14);
    d.disc(0,.393,0,.336,.379,cream,plain,12);
    d.disc(0,1.626,0,.061,2.526,indigo,brushed,8);
    d.face([0,2.771,0],[1.158,2.477,0],[.019,2.217,0],[0,2.217,0],clay,wool);d.end();
    glow(-40.86,2.894,13.128);
    const ring=group('海上救生圈',zone),tr=model(ring,false);
    tr.hoop(0,0,0,.764,.128,clay,plain,'y',31);
    for(let k=0;k<4;k++)tr.panel(.768*cos(k*PI*.5),0,.768*sin(k*PI*.5),.231,.271,.234,cream,plain);
    tr.end();
    const reset=()=>{ring.position.set(-29.848,H+1.136,13.127);ring.rotation.z=-1.54};
    reset();
    m.panel(-29.876,H+.874,13.127,.145,1.736,.153,indigo,brushed);
    bodyAt(-29.876,13.127,.253,1.773,H,H+1.956,'post');
    moving.push([s,t=>{p.position.y=.083*sin(t*2.263);p.rotation.z=.056*cos(t*1.614)}]);
    s.play='调整方向和投掷力量，让救生圈套上浮标。';s.note='东侧海上救生亭开放练习。西边水屋可以下海游泳。';
    s.start=()=>{
      let aim=.226,power=46,dx=0,dz=0,start=0,inAir=false,won=false,distance=null;
      function set(a,f=0){
        if(inAir||won)return;
        aim=clamp(aim+a,-.64,.64);power=clamp(power+f,20,98);
        ring.position.set(-29.741,H+1.299,13.127+sin(aim)*3);
        ring.rotation.z=.05
      }
      const q={kind:'isleThrow10',title:'蓝湾救生亭'};
      q.buttons=[['KeyA','向左',()=>set(-.054)],['KeyD','向右',()=>set(.054)],
        ['KeyQ','减力',()=>set(0,-4)],['KeyR','加力',()=>set(0,4)],['Space','投圈',()=>{
          if(inAir||won)return;
          start=q.t;inAir=true;dx=-power*.162*cos(aim);dz=power*.162*sin(aim);distance=null
        },'main'],['KeyE','结束',()=>Trips.leave(true)]];
      q.tick=dt=>{
        if(!inAir&&!won)set(0);
        if(inAir){
          const u=clamp((q.t-start)/1.377,0,1);
          ring.position.set(-29.741+dx*u,L(H+1.299,.299,u)+9.81*1.377**2*u*(1-u)*.5,13.127+dz*u);
          ring.rotation.y=u*6.77;
          if(u===1){
            inAir=false;distance=hypot(ring.position.x+40.867,ring.position.z-13.127);
            if(distance<1.056){won=true;chime()}
          }
        }
        Trips.status(won?'成功套住浮标':'方向 '+Math.round(aim/rad)+'°　力度 '+power+'%',
          won?'救生练习完成　·　E 离开':distance!==null?'落点偏离 '+distance.toFixed(1)+' 米，调整后再来。':'调到 0° 对准浮标，改变力量控制距离。',power*.01)
      };
      q.lens=()=>Trips.gaze(eye(-27.5,8.38,19.134),eye(-35.341,2.244,13.127),65);
      q.free=reset;Trips.begin(q);set(0)
    };
    s.station=s.pt(-28.31,13.127);s.desk=s.use(-28.31,13.127,'投掷救生圈',s.start);
    s.tree(-16.538,-14.33,103);s.tree(17.216,-13.61,104);register(s)
 }

 // North inlet: a limewash windmill, a raised gabled workshop and its
 // fenced grazing meadow. Sails turn above head height even at the low tip.
 function farm(){
   const s=make(11,'青牧屿','风车与织造坊',-42,-2261,-1,53,1.786,spruce);
   const {H,far,m,b,solid,slab,track,eye,use,label,glow,lamp,tree,fence,zone}=s;
   const outer=glassAt(s,0,0,10.883,6.737,4.63);
   slab(0,0,23.706,14.613,H,oak,0xb09a73);
   for(let j of S){
      solid(j*10.851,0,.344,13.619,H,4.507,0xd2c7a8,stone);
      screen(s,j*6.515,6.607,8.417,.783,3.138,0,outer,5,true);
      solid(j*6.559,6.694,8.382,.177,H,.842,0x899396,stone);
      // Folded standing seam with a recessed cedar soffit. The same
      // pitched halves register the landing sheets including overhangs.
      const roof=(x,z)=>[j*x,H+8.623-x*(3.946/12.382),z];
      const p=roof(12.382,-8.178),q=roof(12.382,8.178),r=roof(0,8.178),t=roof(0,-8.178);
      far.face(p,q,r,t,0x857c73,brushed);
      far.face(lower(t,.269),lower(r,.269),lower(q,.269),lower(p,.269),sap,oak);
      roofSheet(s,.269)(p,q,r,t);
      for(let e of [[p,q],[q,r],[t,p]])timber(far,lower(e[0],.132),lower(e[1],.132),.212,.267,0xd3d0bf,brushed);
      for(let k=1;k<19;k++){
         const x=k*.654;
         timber(m,lower(roof(x,-8.17),-.026),lower(roof(x,8.17),-.026),.044,.051,0x68625a,brushed)
      }
      for(let z of S){
         for(let k=0;k<6;k++){
            const u=1.8*k,v=u+1.801,edge=x=>[j*x,H+4.439,z*6.637];
            const A=lower(roof(u,z*6.637),.207),B=lower(roof(v,z*6.637),.207);
            m.face(A,B,edge(v),edge(u),z<0?0xc7b395:0x657a72,z<0?oak:ipe);
            railBody([A[0],A[2]],[B[0],B[2]],.188,H+4.442,A[1],'wall')
         }
      }
      m.panel(j*10.791,H+4.718,0,.424,.547,13.587,hardwood,ipe);
      for(let k=-2;k<=2;k++){
         const z=k*3.089;
         bearing(s,j*10.591,z,4.411,.187);
         timber(m,[j*10.459,H+3.317,z],[j*9.286,H+4.386,z],.169,.213,teak);
         b.panel(j*10.584,H+4.23,z,.539,.072,.493,gun,brushed)
      }
      m.panel(j*5.399,H+4.172,6.607,10.799,.616,.253,0x657a72,ipe);
      for(let t=0;t<15;t++){
         const x=j*(.251+t*.762),h=8.231-.27*t;
         m.panel(x,H+(h+3.712)/2,6.736,.064,h-3.712,.186,cream,oak);
      }
      for(let k=-12;k<=12;k++)timber(m,lower(roof(12.282,k*.662),.329),lower(roof(0,k*.662),.329),.119,.141,teak,oak);
      for(let k=-2;k<=2;k++){
         const z=k*3.089;
         m.pole([j*10.898,H+4.199,z],[0,H+8.173,z],.187,walnut,ipe,7);
         if(j<0)m.panel(0,H+4.382,z,21.821,.264,.188,tan,oak)
      }
      for(let k=0;k<6;k++){
         const x=j*(2.382+1.612*k);
         solid(x,6.722,.154,.252,H,4.32,walnut,oak,'post')
      }
      s.pot(j*9.343,4.96,H,.641)
   }
   solid(0,-6.523,21.448,.191,H,4.56,0xbda279,oak);
   solid(0,6.647,4.522,.207,H+3.806,.591,spruce,ipe);
   m.panel(0,H+8.613,0,.31,.143,16.47,ash,brushed);
   m.panel(0,H+4.286,0,.192,.214,13.673,teak,oak);
   trimRug(s,-6.311,-.368,4.381,4.479,0xbabab1);
   solid(-6.356,.658,1.743,.806,H,.384,teak,oak,'seat');
   teaSet(s,-6.356,.658,.384);
   for(let k=-2;k<=2;k++){
      m.disc(3.946*k,H+3.71,-.351,.029,1.267,coal,brushed,6);
      b.disc(3.946*k,H+3.191,-.351,.336,.329,copper,brushed,11);
      b.disc(3.946*k,H+3.002,-.351,.31,.06,cream,light,11);
      glow(3.946*k,H+2.915,-.35)
   }
   s.shop(6.584,-4.396,'牧场鲜市','MILK   /   FARM','outerFarm',
     ['berry','bread','milk','jam','flowers'],['牧场 · 食材篮','farmers'],4.007);
   s.bench(-6.519,-1.776,'织工休息椅');
   // Wooden handloom. The selected shuttle inserts one strip at a time.
   const yarn=[0xc46042,0x518879,0xf0cb74,0x2a5775],names=['陶红','草绿','麦黄','靛蓝'];
   const pattern=[1,2,0,3,2,1],strips=[];
   solid(0,-2.916,4.579,1.614,H,.911,walnut,ipe,'cabinet');
   for(let w of S){
      solid(2.066*w,-3.165,.223,.241,H,3.219,tan,oak,'post');
      m.panel(0,H+1.98+w*1.041,-3.213,4.182,.162,.213,tan,oak);
      m.pole([2.041*w,H+.062,-2.079],[2.047*w,H+1.818,-3.164],.081,walnut,oak)
   }
   m.panel(0,H+2.048,-3.288,3.926,2.216,.081,bone,wool);
   for(let k=0;k<58;k++)b.panel((k-28.5)*.066,H+2.02,-3.234,.016,2.013,.022,cream,wool);
   for(let i=0;i<6;i++){
     const p=group('纬线 '+(i+1),zone,0,H+1.23+i*.286,-3.185),q=model(p,false);
     q.panel(0,0,0,3.77,.276,.05,yarn[pattern[i]],wool);
     for(let j=-5;j<=5;j++)q.panel(j*.337,0,.03,.107,.102,.014,cream,wool,0,[0,0,PI*.25]);
     q.end();strips.push(p)
   }
   for(let k=0;k<4;k++){
      const x=k*.482-.71;
      b.disc(x,H+1.061,-2.412,.166,.299,yarn[k],wool,12);
      b.disc(x,H+1.222,-2.413,.184,.039,tan,oak,10)
   }
   const shuttle=group('木梭',zone,0,H+1.584,-2.681),q=model(shuttle,false);
   q.bulb(0,0,0,.457,.087,.127,copper,oak);q.end();
   s.note='谷仓里可以织一幅海岛挂毯，西边是风车，东边有牧场。';
   s.play='按图案上的颜色换线，送梭穿过经线。';
   s.start=()=>{
      let completed=0,chosen=0,last=-1,wrong=false;
      const a={kind:'isleWeave10',title:'青牧屿 · 手摇织机'};
      const set=()=>strips.forEach((g,i)=>g.visible=i<completed);
      a.buttons=[['KeyA','上一色',()=>chosen=(chosen+3)%4],['KeyD','下一色',()=>chosen=(chosen+1)%4],
       ['Space','送梭',()=>{
         if(completed===pattern.length)return;
         last=a.t;wrong=chosen!==pattern[completed];
         if(!wrong){completed++;set();chime()}
       },'main'],['KeyE','离开',()=>Trips.leave(true)]];
      a.tick=()=>{
         const done=completed===pattern.length,k=completed%2?1:-1;
         shuttle.position.x=1.273*k*(2*R8.smooth(last,last+.374,a.t)-1);
         shuttle.position.y=H+1.255+.267*completed;
         Trips.status(done?'挂毯完成':('第 '+(completed+1)+' 行 · 需要'+names[pattern[completed]]),
           done?'完成六行织纹　·　E 返回谷仓':(wrong&&a.t-last<1.2?'试试另一色　':'')+'当前线色　'+names[chosen],completed/6)
      };
      a.lens=()=>Trips.gaze(eye(.032,H+2.216,1.351),eye(0,H+1.977,-3.211),51);
      a.free=()=>{strips.forEach(g=>g.visible=true);shuttle.position.set(0,H+1.584,-2.681)};
      set();Trips.begin(a)
   };
   s.desk=use(0,-1.33,'操作织机',s.start);s.station=s.pt(0,-1.33);
   const x=-26,z=-4;
   // Change shaft diameter in four sloping stages, with timber reef battens.
   const stations=[[0,5.619],[2.1,5.469],[9.9,4.26],[14.2,3.931],[16.04,2.78],[18.063,.186]];
   for(let i=1;i<stations.length;i++){
     const [lo,u]=stations[i-1],[hi,v]=stations[i];
     for(let j=0;j<24;j++){
        const p=(k,r,h)=>[x+r*cos(TAU*k/24),H+h,z+r*sin(TAU*k/24)];
        far.face(p(j,u,lo),p(j,v,hi),p(j+1,v,hi),p(j+1,u,lo),i>=4?walnut:i===1?ash:cream,i>=4?ipe:stone)
     }
     bodyAt(x,z,u*1.834,u*1.834,H+lo,H+hi,'windmill')
   }
   const sails=group('磨坊 · 风翼',zone,x,H+10.618,z+6.052),a=model(sails);
   for(let j=0;j<4;j++){
      const angle=j*PI*.5;
      const p=(r,d,w)=>[cos(angle)*r-d*sin(angle),sin(angle)*r+d*cos(angle),w];
      a.pole(p(.182,0,0),p(8.667,0,0),.108,tan,oak);
      for(let v of [.453,1.172])a.pole(p(1.877,v,0),p(8.612,v,0),.057,walnut,oak);
      for(let k=0;k<12;k++)a.pole(p(2+.603*k,-.064,.037),p(2+.603*k,1.283,.037),.032,walnut,oak,5);
      a.face(p(1.962,0,-.033),p(8.601,0,-.033),p(8.601,1.164,-.033),p(1.962,1.164,-.033),j%2?flax:cream,wool)
   }
   a.bulb(0,0,0,.503,.49,.496,copper,brushed);
   a.end();m.pole([x,H+10.618,z],[x,H+10.618,z+5.966],.264,walnut,oak);
   let scale=.193;moving.push([s,(t,dt)=>sails.rotation.z+=dt*scale]);
   use(x,5.692,'风车 · 改变转速',()=>{scale=scale>.21?.117:.332;toast(scale>.21?'风车加速了。':'风车放慢了。')});
   track(0,15.317,x,15.317);
   track(x,15.317,x,5.477);
   track(0,15.317,13.957,15.317);track(13.957,15.317,13.957,-15.513);
   for(let k of S)fence(16.68,k*15.028,38.997,k*15.028);
   fence(38.997,-15.028,38.997,15.028);fence(16.68,-15.028,16.68,15.028);
   const lamb=[];
   for(let i=0;i<9;i++){
      const u=20.014+(i%3)*6.763+1.441*sin(i*2.77),v=-9.536+Math.floor(i/3)*9.67+.993*cos(i*1.97);
      const g=group('青牧绵羊',s.m.parent,u,1.622,v,2.565*i),r=model(g,false);
      const fleece=i%4===0?0xd2bb88:0xe7e1d0;
      r.bulb(0,.63,0,.384,.358,.607,fleece,wool);
      r.bulb(0,.622,-.519,.129,.168,.154,cream,wool);
      for(let j of S)for(let k of S){
         r.pole([.168*j,.095,.321*k],[.161*j,.567,.331*k],.053,coal,plain,6);
         r.bulb(.165*j,.472,.313*k,.121,.173,.162,fleece,wool);
         r.bulb(.168*j,.073,.327*k,.069,.069,.094,coal)
      }
      r.end();
      const head=group('低头吃草',g,0,.741,.399),e=model(head,false);
      e.bulb(0,.054,.211,.198,.234,.279,coal);
      e.bulb(0,.217,.184,.221,.152,.223,fleece,wool);
      e.bulb(0,-.084,.416,.124,.106,.098,0x695347);
      for(let k of S){
        e.bulb(.172*k,.081,.289,.037,.041,.039,0x252428);
        e.bulb(.228*k,.131,.194,.138,.044,.054,0x67584c,wool,[0,.3*k,-.314*k])
      }
      e.end();lamb.push(head);
      bodyAt(u,v,.79,1.296,1.613,2.723,'animal',i*2.565/rad)
   }
   moving.push([s,t=>{for(let [i,o] of lamb.entries())o.rotation.x=.371+.54*sin(t*1.211+i*1.781)}]);
   // West-facing dairy hatch against the pasture fence, clear of the path.
   const dairyX=16.038,dairyId='outerMilk';
   solid(dairyX,0,.682,2.456,H,.864,spruce,oak,'cabinet',.042);
   m.panel(dairyX,H+.913,0,.852,.109,2.538,cream,stone,.035);
   b.panel(dairyX-.352,H+.782,0,.034,.023,2.341,copper,brushed);
   for(let i=-6;i<=6;i++)b.panel(dairyX-.349,H+.437,.166*i,.022,.647,.043,tan,oak);
   partial9.shopfront?.register({id:dairyId,name:'青牧屿 · 鲜奶站',...s.pt(dairyX,0),a:-PI/2,
     goods:[-1,0,1].map(i=>({key:'milk',x:i*.716,y:.913+.109/2,z:-.044,scale:1.026,label:i===0,tagZ:.346}))});
   const dairy=use(14.863,0,'牧场 · 购买鲜牛奶',()=>partial9.shopfront?.browse(dairyId,'milk'),1.561);
   dairy.when=()=>abs(P.y-H)<.588&&P.x<s.hub.x+dairyX-.42;
   label(16.489,2.629,0,'牧 场','MEADOW',2.437,-PI/2);
   for(let j=0;j<5;j++){
      tree(41.163,-19.336+j*8.984,77+j);tree(-37.336,-18.612+j*9.181,69+j)
   }
   lamp(12.799,-7.92);lamp(x+1.061,8.866);register(s)
 }

 camp();reef();farm();
 for(const s of sites){
    const shape=data.districts.small[s.n],xs=shape.map(p=>p[0]),zs=shape.map(p=>p[1]);
    const sign=s.angle===180?-1:1;
    setFrame(s.hub.x,s.hub.z,s.angle);
    for(let j=0;j<448;j++){
       const x=L(min(...xs),max(...xs),hash(j+214,s.n+21)),z=L(min(...zs),max(...zs),hash(s.n*107,j+66));
       const u=(x-s.hub.x)*sign,v=(z-s.hub.z)*sign;
       if(abs(u)<55&&v> -36&&v<s.L+8||coast(x,z)>-6||R8.noise(x*.018,z*.019)<.406)continue;
       s.tree(u,v,j+73*s.n)
    }
    for(let j=0;j<6;j++)for(let k of S){
       const v=s.n===10?-16-j*4.85:s.n===11?-23-j*4.417:-33-j*7.458;
       s.tree(k*(5.034+j*4.433),v,j+(k>0?345:287))
    }
    visibility(s.zone,s.hub.x,6,s.hub.z,946)
 }
 foliage.finish();nursery.finish();frame.copy(saved);
 const g=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
 const shadow=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.59}),pads.length);
 pads.forEach((v,i)=>shadow.setMatrixAt(i,v));shadow.computeBoundingSphere();root.add(shadow);
 const bloom=R8.canvasTexture(32,32,p=>{
    const g=p.createRadialGradient(16,16,0,16,16,16);
    for(let [t,a] of [[0,.89],[.286,.32],[.828,.044],[1,0]])g.addColorStop(t,'rgba(255,209,132,'+a+')');
    p.fillStyle=g;p.fillRect(0,0,32,32)
 },'离岛 · 暖灯');
 const glimmer=new T.Points(new T.BufferGeometry().setFromPoints(beacons),new T.PointsMaterial({size:1.417,
    map:bloom,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));root.add(glimmer);
 detailCallbacks.push(camera=>{
    const p=camera.position;
    light.emissiveIntensity=.226+1.644*nightMix.value;
    glimmer.visible=nightMix.value>.062;glimmer.material.opacity=nightMix.value;
    root.visible=sites.some(s=>abs(p.x-s.hub.x)<986&&abs(p.z-s.hub.z)<985)
 });
 game.tick((t,dt)=>{
   if(!root.visible)return;
   for(const [s,fn] of moving)if(s.zone.visible)fn(t,dt)
 });
 return {root,sites,byIndex}
})();
