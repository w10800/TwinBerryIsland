// Footbridges on the outside of the six-lane carriageways.
// Install after CitySquares10 and before Ecology10 and physics. Coordinates
// are metres in the town frame, x east, z south, y above the street grade.
const Footbridge10=(()=>{
 'use strict';
 const H=6.84,B=1.78,C=23.77,W=2.02,stairRun=39*.315+2*1.56,beltRun=36*.36;
 const banks=[-1,1],bridges=[],byTown=new Map(),held=[],areas=[];
 const programme=[
   ['step','云帆',0],['bay','会展廊',1],['river','星链',4],
   ['aero','凌波',3],['arts','白羽',5],['pier','汐影',0],
   ['falls','剧场花径',2],['sail','浮标',4],['south','梧桐',5],
   ['work','铁杉',3],['jade','温泉花径',2],['fruit','花房',1],
   ['lake','鹭羽',5],['garden','丹霞',3],['grove','青枝',2],
   ['reef','贝湾',0],['east','潮音',1]
 ];
 // 16:02 interchange survey. Keep the entire footprint, not just
 // the centre of the span, clear of the slip-road reservation.
 const highways={bay:3178,river:6378,pier:3382,arts:4422,south:2593};
 function easement(q,l,u){
   const axis=highways[q.key];
   if(axis&&l<axis+38.15&&u>axis-38.15)return true;
   const court=q.eastCourt;
   return !!court&&l<court.x+court.rx+3.6&&u>court.x-court.rx-3.6
 }
 const offset=(p,a,b)=>max(a-p,0,p-b);
 const near=(r,x,z,p=0)=>x>=r.l-p&&x<=r.u+p&&z>=r.a-p&&z<=r.b+p;
 function reserved(x,z,pad=0){
   for(const r of areas)if(near(r,x,z,pad))return true;
   return false
 }
 function overlaps(x,z,rx,rz,t){
   return offset(x,t.l,t.u)<rx&&offset(z,t.a,t.b)<rz
 }
 function footprint(x,z,hand,bank,len){
   const a=x+hand*(B+len+1.87);
   return {l:min(a,x-B-.36),u:max(a,x+B+.36),a:z+bank*C-1.104,b:z+bank*C+1.104}
 }
 // A post, subway sign or ground-floor wall already in a physics cell is
 // authoritative. Existing road slabs are the sole allowed support.
 function obstacles(q,r){
   const seen=new Set(),items=[];
   if(typeof walls==='undefined')return items;
   for(let x=r.a-3;x<r.b+5;x+=5)for(let z=q.z-28;z<q.z+31;z+=5){
     for(let b of walls.get(locKey(x,z))||[]){
       if(seen.has(b))continue;
       seen.add(b);
       if(b.top<q.G+.069||b.bottom>q.G+14.9)continue;
       let rx=abs(b.c)*b.w+abs(b.s)*b.d,rz=abs(b.c)*b.d+abs(b.s)*b.w;
       if(abs(b.z-q.z)<rz+25.32)items.push([b.x,b.z,rx+.22,rz+.22])
     }
   }
   return items
 }
 function site(q,kind){
   const r=q.streets.find(r=>r.orientation&&r.j===0&&abs(r.width-48)<.01);
   if(!r||abs(r.cross-q.z)>.01)return null;
   const auto=kind===1||kind===4,len=auto?beltRun:stairRun;
   const z=r.cross,cross=q.streets.filter(e=>!e.orientation&&e.a<z+12&&e.b>z-12);
   const excluded=obstacles(q,r);
   for(const [x,v] of q.lights)excluded.push([x,v,1.05,1.21]);
   for(const b of q.buildings){
     const {aw,seat,entry}=b;
     excluded.push([b.x,b.z,b.rx+1.04,b.rz+1.04]);
     if(aw)excluded.push([aw.x,aw.z,aw.rx+.72,aw.rz+.72]);
     if(entry)excluded.push([entry.x,entry.z,2.52,2.52]);
     if(seat)excluded.push([seat.x,seat.z,2.33,2.33]);
     if(b.street===r)excluded.push([b.x,q.z+b.c*-9.27,4.23,1.91])
   }
   for(let p of q.parks)excluded.push([p.x,p.z,8.81,8.81]);
   for(let p of q.civicSites){
     excluded.push([p.x,p.z,30.26,25.35],[p.x,q.z,5.22,10.1]);
     for(let a of [...(p.actions||[]),...(p.counters||[])])excluded.push([a.x,a.z,2.89,2.89])
   }
   const rav=q.ravine;
   if(rav)excluded.push([rav.x,rav.z,rav.rx+5,rav.rz+5]);
   for(const [x,v,h] of Boroughs10.parkTrunks||[])if(abs(v-z)<18)excluded.push([x,v,2+h*.29,2+h*.29]);
   for(let e of q.ways10?.ends||[])if(Number.isFinite(e.x)&&Number.isFinite(e.z))excluded.push([e.x,e.z,15.8,15.8]);
   for(const p of [...(typeof spots==='undefined'?[]:spots),...(typeof acts==='undefined'?[]:acts)]){
     if(abs(p.z-z)<29&&p.x>r.a&&p.x<r.b)excluded.push([p.x,p.z,3.41,3.41])
   }
   const frontage=q.buildings.filter(b=>abs(b.z-z)<68);
   const trees=q.trees.filter(p=>abs(p[1]-z)<31);
   let best=null;
   function clear(rect){
      const mx=.5*(rect.l+rect.u),mz=.5*(rect.a+rect.b);
      if(q.mall&&GalleriaPlan10.reserved(q,mx,mz,rect.u-mx,rect.b-mz,2.47))return false;
      // Approach treads need headroom under the extended civic canopies,
      // including the folded skins that are absent from the box index.
      for(let u=rect.l;u<=rect.u+.1;u+=1.26)for(let v=rect.a;v<=rect.b+.1;v+=1.26)
         if(Skins10.overlaps(u,v,q.G+.371,q.G+11.65,.81))return false;
      for(let u=rect.l;u<=rect.u+1;u+=1)if(SlowStreets10.half(q,r,u)<23.99)return false;
      if(easement(q,rect.l,rect.u)||rect.l<r.a+26||rect.u>r.b-26||offset(q.x,rect.l,rect.u)<102)return false;
      for(const e of cross)if(offset(e.cross,rect.l,rect.u)<e.width*.5+7.83)return false;
      for(const t of excluded)if(overlaps(t[0],t[1],t[2],t[3],rect))return false;
      return true
   }
   for(let n=Math.ceil(r.a+26);n<r.b-26;n+=1){
     const x=n+.25;
     if(abs(x-q.x)<105||cross.some(e=>abs(e.cross-x)<e.width/2+9.5))continue;
     const span={l:x-B-.48,u:x+B+.48,a:z-24.94,b:z+24.94};
     if(!clear(span))continue;
     const A=banks.map(bank=>banks.map(hand=>{
       const rect=footprint(x,z,hand,bank,len);
       return clear(rect)?{rect,hand}:null
     }).filter(Boolean));
     if(!A[0].length||!A[1].length)continue;
     for(let left of A[0])for(let right of A[1]){
       const rects=[span,left.rect,right.rect];
       const conflict=trees.filter(([u,v,h])=>rects.some(t=>near(t,u,v,1.38+h*.281)));
       const doors=frontage.reduce((s,b)=>s+(b.street===r?2:1)*max(0,1-abs(b.x-x)/69),0);
       const park=q.parks.some(p=>hypot(p.x-x,p.z-z)<64);
       const opposite=left.hand!==right.hand;
       let score=doors*1.63+Number(park)*1.37-conflict.length*1.82-abs(x-q.x)*.007;
       if(opposite===(kind%2===0))score+=1.035;
       if(best&&best.score>=score)continue;
       let bad=false;
       for(let t of rects.slice(1))for(let u=t.l;u<=t.u+.0001;u+=3.15){
         const v=(t.a+t.b)*.5;
         if(abs(r.grade(u)-q.G)>.013||abs(r.bend(u))>.006||coast(u,v)>-13||
             typeof TownWays10==='function'&&TownWays10.reserved(u,v,1.71)||
             partial9.flyover?.reserved?.(u,v,2.18)){bad=true;break}
       }
       if(!bad)best={q,x,z,y:q.G,kind,score,rects,auto,len,conflict,arms:[left.hand,right.hand]}
     }
   }
   return best
 }
 const planning=programme.map(([id,name,kind])=>{
    const q=Boroughs10.towns.find(v=>v.key===id);
    const b=q&&site(q,kind);
    if(!b)return null;
    b.id='walkBridge'+id;b.name=q.name+' · '+name+'天桥';
    b.path=[];
    for(let [i,s] of banks.entries()){
      const hand=b.arms[i],X=u=>b.x+u*hand;
      const p=[[X(B+b.len+1.261),b.z+C*s,b.y],[b.x,b.z+C*s,b.y+H]];
      b.path.push(...(i?p.reverse():p))
    }
    return b
 }).filter(Boolean).slice(0,14);
 // Ecology reads q.trees only after the civic quarter has been fitted out.
 // Slide a displaced tree to a free verge on the same side of its street when possible.
 function reserveVerge(b){
   const {q,z,conflict}=b;
   const moved=new Set(conflict);
   const keep=q.trees.filter(t=>!moved.has(t));
   const r=q.streets.find(p=>p.orientation&&!p.j);
   for(const tree of conflict){
     const [x,v,h]=tree;
     let next=null;
     if(abs(abs(v-z)-22.959)<.09)for(let i=2;i<=174&&!next;i+=1){
       for(let hand of banks){
         let a=x+i*hand;
         if(SlowStreets10.half(q,r,a)<23.99||easement(q,a-5,a+5)||(a-q.x)*(x-q.x)<0||a<r.a+23||a>r.b-23||abs(a-q.x)<103||abs(r.grade(a)-q.G)>.018||
          reserved(a,v,1.48+h*.291)||coast(a,v)>-15)continue;
         if(q.streets.some(s=>!s.orientation&&s.a<z+11&&s.b>z-11&&abs(a-s.cross)<s.width*.5+6.5)||
          keep.some(t=>hypot(t[0]-a,t[1]-v)<6.62)||
          q.lights.some(t=>hypot(t[0]-a,t[1]-v)<4.05)||
          q.buildings.some(t=>abs(a-t.x)<t.rx+1.46&&abs(v-t.z)<t.rz+3.2||
           t.aw&&abs(a-t.aw.x)<t.aw.rx+2.31&&abs(v-t.aw.z)<t.aw.rz+2.31)||
          q.parks.some(t=>hypot(a-t.x,v-t.z)<12)||
          q.civicSites.some(t=>abs(a-t.x)<31)||
          q.ravine&&abs(a-q.ravine.x)<q.ravine.rx+5&&abs(v-q.ravine.z)<q.ravine.rz+5||
          typeof TownWays10==='function'&&TownWays10.reserved(a,v,2.05))continue;
         if(typeof walls!=='undefined'&&(walls.get(locKey(a,v))||[]).some(o=>o.top>q.G+.09&&hit(o,a,v,1.54)))continue;
         next=[a,v,...tree.slice(2)];break
       }
     }
     if(next)keep.push(next);
     held.push({key:q.key,from:tree,to:next})
   }
   if(moved.size){
     if(Boroughs10.counts)Boroughs10.counts.trees+=keep.length-q.trees.length;
     q.trees=keep
   }
 }
 const {group,model,plain,luminous:lit,brushed,hash}=R8;
 const root=group('双莓岛 · 人行天桥',scene),templates=new Map(),motors=[];
 const ink=0x1e3446,steel=0x8295a1,white=0xe4e7df,soffit=0xa6b9bf,bronze=0xb88652,
   oak=0xb07c49,navy=0x26465a,amber=0xf3ba4d,linen=0xebe5d5,warm=0xffe3a4,ice=0x9adaeb;
 const themes=[0x35718c,0x21677a,0x337964,0xb64d30,0x32649a,0x81604d];
 const glass=R8.phong('步廊 · 蓝绿夹胶玻璃',0x72bac7,91,0xc1dce6,{transparent:true,opacity:.34,depthWrite:false});
 glass.forceSinglePass=true;
 const attr=()=>new T.Quaternion();
 const dry={};for(const k of ['panel','pole','disc','bulb','primitive','face'])dry[k]=()=>{};
 function segment(m,p,q,w,d,col,mat=plain){
   const v=new V(...q).sub(new V(...p)),len=v.length(),mid=new V(...p).addScaledVector(v,.5);
   if(len>.00001)m.primitive(boxG,mid.x,mid.y,mid.z,w,len,d,col,mat,attr().setFromUnitVectors(Y,v.normalize()))
 }
 function girder(m,p,q,size,thick,col,mat=plain){
   const [x,y,z]=p,[u,v,r]=q,len=hypot(x-u,y-v,z-r);
   if(abs(r-z)<.00001)m.panel((x+u)/2,(v+y)/2,z,len,size,thick,col,mat,0,[0,0,Math.atan2(v-y,u-x)]);
   else if(abs(x-u)<.00001)m.panel(x,(v+y)/2,(r+z)/2,thick,size,len,col,mat,0,[-Math.atan2(v-y,r-z),0,0]);
   else segment(m,p,q,size,thick,col,mat)
 }
 function box(b,u,v,w,d,lo,hi,kind='bridge'){
   const r=block(b.x+u,b.z+v,w,d,0,b.y+lo,b.y+hi,kind);
   b.boxes.push(r);return r
 }
 function rail(b,m,f,p,q,metal,screen=true){
   const [x,z]=p,[u,v]=q,len=hypot(x-u,z-v),n=Math.ceil(len/1.53);
   const at=(t,y)=>[x+(u-x)*t,H+y,z+(v-z)*t];
   if(screen)m.face(at(0,.155),at(1,.155),at(1,1.126),at(0,1.126),white,glass);
   for(let i=0;i<=n;i++)m.panel(...at(i/n,.626),.056,1.25,.056,metal);
   for(let [h,w,c] of [[.081,.121,metal],[1.231,.094,ink]])girder(m,at(0,h),at(1,h),w,w,c);
   girder(f,at(0,1.168),at(1,1.168),.028,.028,warm,lit);
   if(!screen)for(let t=1;t<5;t++)girder(m,at(0,.229*t),at(1,.229*t),.033,.033,steel);
   box(b,(x+u)/2,(z+v)/2,abs(x-u)+.102,abs(z-v)+.102,H-.073,H+1.289,'rail')
 }
 function deck(b,m,f,l){
   const c=b.col;
   box(b,0,0,2*B,49.56,H-.718,H,'slab');
   m.panel(0,H-.252,0,B*2,.496,49.56,soffit);
   m.panel(0,H-.062,0,2*B-.07,.124,49.56,linen,R8.travertine);
   l.panel(0,H-.283,0,B*2,.557,49.56,white);
   for(let side of banks){
     m.panel(side*1.499,H-.413,0,.372,.608,49.561,c);
     m.panel(side*1.499,H-.664,0,.438,.108,49.5617,ink);
     m.panel(side*1.742,H-.274,0,.114,.194,49.5626,c);
     m.panel(side*1.805,H-.393,0,.028,.038,49.5626,ice,lit);
     m.panel(side*1.191,H+.004,0,.085,.008,49.502,c);
     m.panel(side*1.105,H+.004,0,.034,.008,49.502,bronze);
     rail(b,m,f,[side*1.717,-22.808],[side*1.717,22.808],c);
     l.panel(side*1.721,H+.614,0,.103,1.226,45.721,c);
     for(let k=-14;k<=14;k++)f.panel(side*.935,H-.496,k*1.47,.068,.018,.749,warm,lit)
   }
   for(let j=-14;j<=14;j++)m.panel(0,H-.588,j*1.642,2.693,.167,.173,steel);
   for(let i=-39;i<=39;i++)f.panel(0,H+.005,i*.629,3.374,.011,.018,steel);
   for(let j=-28;j<=28;j++)f.panel(0,H+.012,j*.811,.031,.011,.522,amber);
   for(let [i,bank] of banks.entries()){
     const hand=b.arms[i],z=C*bank;
     // Widen the outer walk locally. Both full stair runs sit outside
     // the continuous 22.15 m through line, including the plinths.
     const w=b.len+B*2+4,x=hand*(b.len*.5+.91);
     m.panel(x,-.139,z,w,.278,2.94,soffit,R8.travertine);
     l.panel(x,-.142,z,w,.284,2.94,soffit);
     box(b,x,z,w,2.94,-.278,0,'slab');
     // A transverse frame at the head of the stair is wholly behind the
     // clear pedestrian route, even at the base plate and on the flare.
     m.panel(0,.152,z,1.653,.304,1.356,steel);
     m.panel(0,2.417,z,.789,4.612,.792,soffit);
     m.panel(0,5.896,z,3.352,.524,1.279,c);
     l.panel(0,3.149,z,.936,6.298,1.121,steel);
     for(let s of banks){
       girder(m,[0,4.314,z],[s*1.314,5.778,z],.34,.701,white);
       m.panel(s*.41,2.591,z,.053,4.578,.394,c);
       f.panel(s*.44,2.497,z,.018,4.089,.046,warm,lit);
       m.panel(s*1.212,6.212,z,.5,.138,.518,ink)
     }
     box(b,0,z,.879,.791,0,4.558,'column');
     box(b,0,z,1.653,1.356,0,.32,'column');
     box(b,0,z,3.352,1.274,4.424,H-.52,'column');
     rail(b,m,f,[-1.717,24.716*bank],[1.717,24.716*bank],c,false);
     rail(b,m,f,[-1.717*hand,bank*22.806],[-1.717*hand,bank*24.716],c);
     // The deck turns into a flight only through the unguarded opening.
     for(let j=0;j<4;j++){
       f.panel(hand*(1.219+j*.113),H+.013,z,.069,.017,1.583,amber);
       for(let t=-6;t<=6;t++)f.panel(hand*(1.219+j*.113),H+.027,z+t*.113,.04,.016,.043,bronze)
     }
   }
 }
 const beltHeight=(b,u)=>H*clamp((b.len-.396-u)/(b.len-.792),0,1);
 function flight(b,i,m,f,l){
   const s=b.arms[i],bank=banks[i],v=bank*C,c=b.col,d=b.len;
   const p=(u,y,k=0)=>[s*(B+u),y,v+k];
   const stroke=(mesh,a,y,t,h,k,size,width,col,mat)=>girder(mesh,p(a,y,k),p(t,h,k),size,width,col,mat);
   // Solid risers are shallow independent volumes. Two rest landings break
   // the run; an opening beneath the high end remains walkable.
   function span(u,y,t,h,level){
     const len=t-u;
     stroke(m,u,y-.307,t,h-.307,0,.274,W-.098,steel);
     stroke(l,u,y-.235,t,h-.235,0,.458,W,c);
     for(const k of banks){
       const shift=k*.948;
       stroke(m,u,y-.254,t,h-.254,shift,.569,.134,c);
       stroke(m,u,y+1.061,t,h+1.061,shift,.088,.116,ink);
       stroke(l,u,y+1.034,t,h+1.034,shift,.098,.104,white);
       stroke(f,u,y+.942,t,h+.942,shift,.026,.132,warm,lit);
       const count=Math.ceil(len/1.161);
       for(let j=0;j<count;j++){
         let left=u+len*j/count,right=u+len*(j+1)/count;
         let top=y+(h-y)*j/count,end=y+(h-y)*(j+1)/count;
         const t0=p(left,top+.065,shift),t1=p(right,end+.065,shift);
         f.face(t0,t1,p(right,end+.994,shift),p(left,top+.994,shift),white,glass);
         m.panel(...p(left,top+.512,shift),.047,1.067,.076,steel);
         box(b,s*(B+(left+right)/2),v+shift,right-left+.014,.126,max(0,end-.63),top+1.115,'rail')
       }
       if(!b.auto)stroke(f,u,y+.71,t,h+.71,shift,.047,.051,soffit,brushed)
     }
     if(level){
       m.panel(...p(u+len/2,y-.135),len,.27,W-.146,white);
       box(b,s*(B+u+len/2),v,len,W-.146,y-.542,y,'slab');
       m.panel(...p(u+len/2,(y-.42)/2),.371,y-.42,.797,soffit);
       m.panel(...p(u+len/2,y-.596),.646,.307,1.845,ink);
       box(b,s*(B+u+len/2),v,.388,.833,0,y-.436,'column')
     }
   }
   if(b.auto){
     span(0,H,.396,H,false);
     span(.396,H,d-.396,0,false);
     span(d-.396,0,d,0,false);
     const sheet=Skins10.create(b.x,b.y,b.z,.543);
     for(let [left,right] of [[0,.396],[.396,d-.396],[d-.396,d]]){
       let A=beltHeight(b,left),D=beltHeight(b,right);
       sheet(p(left,A,-.921),p(right,D,-.921),p(right,D,.921),p(left,A,.921))
     }
     {
       const u=d*.52;
       m.panel(...p(u,1.245),.463,2.49,.975,steel);
       m.panel(...p(u,2.431),.619,.273,W-.22,c)
     }
     box(b,s*(B+d*.52),v,.619,1.8,0,2.568,'column');
     for(let u of [0,d]){
       let t=u?0:H;
       m.panel(...p(u+(u?.264:-.264),t+.024),.528,.031,1.788,steel);
       f.panel(...p(u+(u?.136:-.136),t+.044),.156,.014,1.79,amber);
       for(let j=-19;j<=19;j++)f.panel(...p(u+(u?.264:-.264),t+.052,j*.044),.511,.008,.012,ink)
     }
   }else{
     const rise=H/39,g=.315;
     for(let n=0;n<3;n++){
       let a=n*(g*13+1.56),y=H-n*13*rise,end=a+13*g;
       span(a,y,end,y-13*rise,false);
       if(n<2)span(end,y-13*rise,end+1.56,y-13*rise,true);
       for(let j=0;j<13;j++){
         const u=a+(j+.5)*g,h=y-j*rise;
         m.panel(...p(u,h-.182),g+.002,.364,1.834,steel);
         m.panel(...p(u,h-.026),g+.007,.052,1.841,white);
         f.panel(...p(u+.113,h+.003),.047,.008,1.776,j===12||j===0?amber:ink);
         f.panel(...p(u+.162,h-.073),.014,.031,1.714,j%3?c:warm,j%3?plain:lit);
         box(b,s*(B+u),v,g+.001,1.84,max(-.02,h-.595),h,'stair')
       }
     }
   }
   // A grille closes only the low headroom wedge. Keep the outer sidewalk
   // and the two open approaches to the high bay unobstructed.
   const start=b.auto?d*.566:d-5.61;
   const steps=11;
   for(let j=0;j<steps;j++){
     let a=start+(d-start)*j/steps,r=start+(d-start)*(j+1)/steps,top=H*(1-(a+r)/2/d)-.22;
     if(!b.auto)top=H/3*min(1,(d-(a+r)/2)/(13*.315))-.24;
     if(b.auto)top=beltHeight(b,r)-.32;
     if(top<.07)continue;
     m.panel(...p((a+r)/2,top*.5),r-a+.009,top,1.811,c);
     for(let k of banks)f.panel(...p(a+.025,top*.5,k*.912),.067,top,.039,steel);
     box(b,s*(B+(a+r)/2),v,r-a,1.836,0,max(.011,min(top,H*(1-r/d)-.264)),'skirt')
   }
   for(let k of banks){
     m.panel(...p(d,.597,.946*k),.125,1.186,.139,ink);
     m.panel(...p(d,1.156,.946*k),.158,.13,.173,warm,lit);
     box(b,s*(B+d),v+.946*k,.131,.147,0,1.222,'rail')
   }
   for(let j=0;j<4;j++)f.panel(...p(d+.741+.114*j,.061),.057,.016,1.728,amber);
 }
 // Six primary structures. Chords, ribs, glass panels and soffits use
 // the same joint coordinates at the two detail distances.
 function crown(b,m,f,l){
   const c=b.col,kind=b.kind;
   const beam=(a,d,r,k,col=c)=>girder(m,a,d,r,k,col);
   const chord=(a,d,r,k,col)=>{beam(a,d,r,k,col);girder(l,a,d,r,k,col)};
   const edge=(a,d)=>girder(f,a,d,.029,.037,warm,lit);
   function post(x,z,top,paint){
     beam([x,H,z],[x,top,z],.126,.136,paint);
     box(b,x,z,.139,.137,H,top,'stanchion')
   }
   // A pair of side trusses extends each central lantern to the new
   // landings. The chords stay clear of the entrance openings.
   for(let bank of banks)for(let side of banks){
      const p=(u,h)=>[side*1.861,H+h,bank*(7.62+u*14.97)];
      chord(p(0,1.61),p(1,1.61),.216,.197,c);
      chord(p(0,-.242),p(1,-.242),.295,.197,c);
      for(let j=0;j<8;j++){
         const a=p(j/8,j%2?1.61:-.242),d=p((j+1)/8,j%2?-.242:1.61);
         beam(a,d,.131,.131,j%2?white:c);
         box(b,a[0],(a[2]+d[2])*.5,.185,1.764,H-.252,H+1.708,'rail')
      }
      edge(p(0,1.452),p(1,1.452))
   }
   // Two skins share a folded sheet collision, including the translucent
   // portion. No false, horizontal ceiling in the middle of an arch.
   const leaf=Skins10.create(b.x,b.y,b.z,.145);
   function tile(a,d,e,g,tint,glazed=false){
     m.face(a,d,e,g,tint,glazed?glass:plain);
     l.face(a,d,e,g,glazed?steel:tint);
     leaf(a,d,e,g)
   }
   if(kind===0){
     for(let s of banks){
       const curve=t=>[s*(1.921+.336*(1-t*t)),H+.268+3.731*(1-t*t),7.621*t];
       chord([1.852*s,H-.271,-7.713],[1.852*s,H-.271,7.713],.608,.359,c);
       for(let i=-8;i<8;i++){
         const a=curve(i/8),d=curve((i+1)/8);
         chord(a,d,.257,.26,white);edge([a[0]+.147*s,a[1],a[2]],[d[0]+.147*s,d[1],d[2]]);
         if(i!==-8)beam([s*1.83,H-.172,a[2]],a,.061,.059,c);
         if(i%4===0&&abs(i)<5&&s>0)beam(a,[-a[0],a[1],a[2]],.152,.109,steel);
         box(b,a[0],(a[2]+d[2])/2,.28,1.03,H-.021,max(a[1],d[1])+.131,'arch')
       }
     }
   }else if(kind===1){
     // A gull wing with a glazed ridge and an upturned lip.
     const p=(x,z)=>[x,H+2.954+.182*abs(x)+.394*sin(z*.464+.71),z];
     for(let j=-6;j<6;j++){
       const z=1.562*j,v=z+1.562;
       for(let [i,[x,u]] of [[-2.093,-.54],[-.54,.54],[.54,2.093]].entries()){
         tile(p(x,z),p(u,z),p(u,v),p(x,v),i===1?0x8dc2cf:white,i===1);
         beam(p(x,z),p(u,z),.114,.106,c)
       }
       for(let s of banks){
         chord(p(2.09*s,z),p(2.09*s,v),.221,.136,c);
         edge(p(1.908*s,z),p(1.908*s,v));
         if(j%2===0&&abs(j)<=4)post(s*1.69,z,p(s*1.695,z)[1],white)
       }
     }
   }else if(kind===2){
     // Copper trellis with alternating open and textile shaded bays.
     const y=H+2.903;
     for(let s of banks){
       chord([s*1.711,y,-8.896],[s*1.711,y,8.896],.25,.211,c);
       for(let j=-2;j<=2;j++)post(s*1.689,j*3.827,y,bronze)
     }
     for(let j=-16;j<=16;j++){
       const z=j*.543;
       beam([-2.013,y+.16,z],[2.013,y+.16,z],.176,.18,oak);
       box(b,0,z,4.046,.185,y+.074,y+.253,'pergola');
       if(j%4===0)edge([-1.591,y+.061,z],[1.591,y+.061,z])
     }
     for(let j of [-2,0,1]){
       const z=j*3.821;
       tile([-1.722,y+.256,z],[1.722,y+.256,z],[1.722,y+.256,z+3.766],[-1.722,y+.256,z+3.766],linen)
     }
   }else if(kind===3){
     for(let s of banks){
       const x=s*1.849,Y=H+2.626;
       chord([x,Y,-7.721],[x,Y,7.721],.231,.243,c);
       for(let k=-4;k<4;k++){
         let z=k*1.921,p=[x,k%2?Y:H-.119,z],q=[x,k%2?H-.119:Y,z+1.921];
         chord(p,q,.221,.179,c);
         f.pole([x-.131*s,p[1],z],[x+.13*s,p[1],z],.148,ink,plain,9);
         if(k%2!==0&&s>0){
           beam(p,[-x,Y,z],.179,.135,steel);
           edge([1.653,Y-.109,z],[-1.653,Y-.109,z]);
           box(b,0,z,3.683,.139,Y-.111,Y+.116,'truss')
         }
       }
       box(b,x,0,.222,15.416,H,Y+.136,'truss')
     }
   }else if(kind===4){
     // Raked pylons are tied over the road, with split stays on both fascias.
     for(let s of banks){
       const peak=[s*2.188,H+5.942,-1.53];
       chord([s*1.799,H-.49,1.121],peak,.34,.319,white);
       chord([s*1.799,H-.49,-3.702],peak,.32,.317,c);
       for(let j=0;j<6;j++){
         let z=j<3?-7.661+j*1.373:3.441+(j-3)*2.073;
         const t=[s*2.143,H+5.819-.19*(j%3),-1.534];
         chord(t,[s*1.819,H-.066,z],.054,.054,steel);
         f.disc(s*1.841,H+.037,z,.093,.26,bronze,brushed,8)
       }
       box(b,s*1.977,-1.312,.529,4.993,H,H+6.034,'pylon');
       m.disc(peak[0],peak[1]+.134,peak[2],.131,.243,warm,lit,8)
     }
     chord([-2.194,H+5.702,-1.53],[2.194,H+5.702,-1.53],.239,.249,c);
     box(b,0,-1.53,4.37,.249,H+5.562,H+5.836,'truss')
   }else{
     // Barrel vault with laminated ribs and staggered ceramic sun screens.
     const p=(i,z)=>[1.986*i/5,H+2.692+.942*(1-(i/5)**2),z];
     for(let i=-5;i<5;i++){
       const clear=i>=-2&&i<=1;
       tile(p(i,-8.901),p(i+1,-8.901),p(i+1,8.901),p(i,8.901),clear?0x87afbc:white,clear);
       for(let j=-3;j<=3;j++){
         let u=j*2.891;beam(p(i,u),p(i+1,u),.129,.13,c)
       }
     }
     for(let s of banks){
        for(let k=-2;k<=2;k++)post(s*1.702,k*2.891,H+2.961,c);
        chord(p(s*5,-8.998),p(s*5,8.998),.215,.147,bronze);
        edge([s*1.688,H+2.633,-8.77],[s*1.688,H+2.633,8.77]);
        for(let j=-12;j<=12;j++){
          let z=j*.607;
          girder(m,[s*1.831,H+1.829,z],[s*1.831,H+2.781,z+.367],.121,.076,oak)
        }
     }
   }
   if(kind===2||kind===5||kind===0){
     const zones=kind===2?[-5,0,5]:[-4.15,4.15];
     for(let s of banks)for(let z of zones){
       const x=1.443*s;
       m.panel(x,H+.298,z,.416,.574,1.713,c);
       m.panel(x,H+.597,z,.439,.054,1.728,bronze);
       m.panel(x,H+.63,z,.37,.02,1.692,ink);
       box(b,x,z,.49,1.741,H,H+.936,'planter');
       for(let i=0;i<35;i++){
         const a=i*2.397+s,r=.146+hash(i,61)*.127;
         const u=x+.072*sin(i),v=z+(.5-hash(i,37))*1.388,t=H+.631;
         const leaf=[u+r*sin(a),t+.138+.228*hash(i,24),v+r*cos(a)];
         const h=[u+r*.55*sin(a),leaf[1]-.041,v+r*.63*cos(a)];
         const k=i%4?i%2?0x488157:0x72913b:0x255647;
         f.face([u,t,v],[h[0]+.061*cos(a),h[1],h[2]-.061*sin(a)],leaf,h,k);
         f.face([u,t,v],h,leaf,[h[0]-.061*cos(a),h[1],h[2]+.061*sin(a)],i%7?k:0xe6aa48)
       }
     }
   }
 }
 // One indexed tread with anodised riser, rubber strips and comb. Each motor
 // updates a single instance buffer, and only while its landing is visible.
 let tread=null;
 const mat=new T.Matrix4();
 function motor(b,i,parent){
   if(!tread){
     const g=new T.Group(),m=model(g,false);
     m.panel(0,-.109,0,.36,.216,1.831,steel);
     m.panel(0,-.018,0,.358,.036,1.833,ink);
     for(let s of banks){
       m.panel(0,.004,s*.84,.36,.01,.057,amber);
       m.panel(s*.16,.006,0,.032,.01,1.74,amber)
     }
     for(let j=-11;j<=11;j++){
       const z=j*.071;
       m.face([-.147,.006,z+.011],[.147,.006,z+.011],[.147,.006,z-.011],[-.147,.006,z-.011],steel)
     }
     m.end();tread=g.children[0].geometry
   }
   const arm=b.arms[i],v=banks[i]*C,rate=i===0?-.894:.894;
   const t=new T.InstancedMesh(tread,plain,37);
   t.instanceMatrix.setUsage(T.DynamicDrawUsage);t.receiveShadow=true;
   t.boundingSphere=new T.Sphere(new V(arm*(B+b.len/2),H/2,v),8.44);
   t.name='环形梯级 · '+(i?'下行':'上行');parent.add(t);
   const update=time=>{
     const phase=time*rate/.36-Math.floor(time*rate/.36);
     for(let j=0;j<37;j++){
       let d=(j-.5+phase)*.36,y=beltHeight(b,d);
       t.setMatrixAt(j,mat.makeTranslation(arm*(B+d),y,v))
     }
     t.instanceMatrix.needsUpdate=true
   };
   update(0);
   motors.push({b,i,v,arm,rate,update});
 }
 // Put the level alternative on the approach the player is actually
 // facing. A shuttle/escalator exit must not point people up the down run.
 function access104(b,i){
    const hand=b.arms[i],bank=banks[i],x=b.x+hand*(B+b.len+1.261),z=b.z+C*bank;
    let level=null;
    for(const s of b.q.slow10.segments){
       if(!s.broad||!s.road.orientation||s.road.cross!==b.z)continue;
       for(const d of s.zebras){
          const gap=abs(x-d);
          if(!level||gap<level.gap)level={x:d,y:s.road.grade(d),z:b.z+bank*Boulevard10.section.walk,yaw:bank<0?PI:0,gap}
       }
    }
    const exit=b.auto&&i===1,mode=b.auto?(exit?'下行出口':'上行入口'):'步行入口';
    const target=exit?'南侧':i?'往北侧':'往南侧';
    return {x,y:b.y,z,hand,bank,level,mode,target,exit,heading:-hand*PI/2,yaw:-hand*PI/2,
       route:level?'平层过街  '+(level.x<x?'西':'东')+'行 '+Math.round(level.gap)+' 米':'沿人行道至斑马线'}
 }
 function portal104(b,i,g,m){
    const u=b.access104[i],x=u.hand*(B+b.len),z=u.bank*C;
    const a=u.hand*PI/2,colour=u.exit?0xb95d3f:b.col;
    // Brace the two existing end caps. No new foot-level columns.
    for(const k of banks){
       m.panel(x,1.975,z+k*.946,.084,1.532,.088,steel,brushed);
       m.panel(x+.049*u.hand,1.831,z+k*.946,.018,1.017,.045,u.exit?amber:ice,lit);
       m.panel(x,2.818,z+k*.956,.232,.204,.117,colour)
    }
    m.panel(x,2.621,z,.173,.557,2.147,colour);
    m.panel(x,2.928,z,.348,.083,2.242,ink);
    m.panel(x,2.323,z,.19,.037,2.058,warm,lit);
    const short=b.name.split(' · ').pop();
    R8.plaque(g,x+.092*u.hand,2.621,z,u.mode+'  '+u.target,u.route,2.021,a,
       {bg:u.exit?'#753e31':'#103f49',ink:'#fffbea',rim:'#ffda93'});
    R8.plaque(g,x-.092*u.hand,2.621,z,(i?'南侧':'北侧')+'  出口',short,2.021,a+PI,
       {bg:'#233e52',ink:'#fffbea',rim:'#9ce0cf'});
    // Additional same-side face reads from the sidewalk, outside the
    // reflection in the two glass balustrades. Never mirror the text.
    const X=x-u.hand*1.26,Z=z-1.036*u.bank;
    m.panel(X,1.15,Z,1.796,.489,.035,ink);
    R8.plaque(g,X,1.15,Z-.022*u.bank,short,u.route,1.737,i?PI:0,
       {bg:'#173f47',rim:'#fcce89',ink:'#fff5dd'})
 }
 function build(b){
   b.boxes=[];b.col=themes[b.kind];
   const g=group(b.name,root,b.x,b.y,b.z),key=b.kind+':'+b.arms[0]*b.arms[1];
   const cached=templates.get(key),parts=cached?cached.parts.clone():group('桥体',g);
   if(cached){parts.scale.x=b.arms[0]*cached.hand;g.add(parts)}
   const [medium,close,far]=cached?parts.children:['结构','梯级与行道灯','轮廓'].map(n=>group(n,parts));
   const m=cached?dry:model(medium),f=cached?dry:model(close,false),l=cached?dry:model(far,false);
   // Geometry may be shared. Collisions, occupancy and motors may not.
   deck(b,m,f,l);crown(b,m,f,l);
   for(let i=0;i<2;i++){
     flight(b,i,m,f,l);
     const z=banks[i]*C,x=b.arms[i]*(B+b.len);
     for(let side of banks)Skyline9.lamp(b.x+x,b.y+1.216,b.z+z+side*.946,.626,.396,1.192);
     if(b.auto)motor(b,i,g)
   }
   if(!cached){m.end();f.end();l.end();templates.set(key,{parts,hand:b.arms[0]})}
   const detail=group('步行标识',g),gates=model(detail,false);
   b.access104=[access104(b,0),access104(b,1)];
   for(let i=0;i<2;i++){
     portal104(b,i,detail,gates);
     const z=banks[i]*C,hand=b.arms[i];
     const cap=b.auto?(i?'下行':'上行'):'步行';
     const x=hand*(B+b.len-1.26);
     R8.plaque(detail,x,1.15,z+.994*banks[i],cap+'  /  '+b.name.split(' · ')[1],
               b.auto?(i?'DOWN   /   EXIT':'UP   /   ENTRY'):'WALK   /   CROSSING',1.75,i?0:PI,
               {bg:'#203d4c',rim:'#d8bb76',ink:'#fff5d7'});
     for(let k=-3;k<=3;k++)Skyline9.lamp(b.x+1.856*banks[i],b.y+H-.361,b.z+k*2.217,.337,.703,.82)
   }
   gates.end();
   b.root=g;b.medium=medium;b.close=close;b.far=far;b.detail=detail;
   g.visible=false
 }
 for(let b of planning){areas.push(...b.rects);bridges.push(b);byTown.set(b.q.key,b)}
 for(let b of bridges){reserveVerge(b);build(b)}
 const eye=new V(1e6,1e6,0);let previous=-1;
 function update(camera,q,always){
   const p=camera.position;
   if(!always&&previous===q&&eye.distanceToSquared(p)<.84)return;
   eye.copy(p);previous=q;
   for(let b of bridges){
     const r=(p.x-b.x)**2+(p.y-b.y-5)**2+(p.z-b.z)**2;
     b.root.visible=r<(q===0?448:728)**2;
     if(!b.root.visible)continue;
     b.close.visible=r<(q===0?65:103)**2;
     b.medium.visible=r<(q===0?152:246)**2;
     b.far.visible=!b.medium.visible;
     b.detail.visible=b.close.visible;
     for(let o of b.root.children)if(o.isInstancedMesh)o.visible=b.medium.visible
   }
 }
 function move(t,dt){
   for(const {b,v,rate,arm,update} of motors){
     if(b.root.visible&&b.close.visible)update(t);
     // The slope remains physical without power and in either direction.
     // Carry only a grounded pedestrian inside the two guide rails.
     if(abs(P.z-b.z-v)>.845||!grounded||state.travel||state.boat||state.ride||
        state.modal||Trips.active||state.airborne||dt<=0)continue;
     const d=(P.x-b.x)*arm-B;
     if(d<-.045||d>b.len+.045||abs(P.y-b.y-beltHeight(b,d))>.24)continue;
     const old=P.y;
     if(traverseGround(P.x+arm*rate*min(dt,.089),P.z))viewY+=P.y-old
   }
 }
 function map(q,rect,path){
   const b=byTown.get(q.key);if(!b)return;
   const line=b.path.map(([x,z])=>[x,z]);
   path(line,3.14,'#27556d');path(line,1.656,'#ffd983');
   for(let i of [0,3])rect(line[i][0],line[i][1],2.58,2.33,'#e99747')
 }
 function guide(q){
   const b=byTown.get(q.key);if(!b)return [];
   const u=b.access104[P.z<b.z?0:1];
   const pin=(name,p,desc)=>{
      customSpot={id:'pin',name,x:p.x,z:p.z,level:p.y,yaw:p.yaw,r:2.11,desc};navigateTo('pin')
   };
   // At the south landing of a powered bridge the treads come towards
   // the pedestrian. The first destination must be a usable crossing.
   const level=['平层过街',u.route,()=>pin('平层过街',u.level,'留意来车，按过街指示分段通过')];
   if(u.exit){
      if(u.level)return [[b.name+' · 平层过街','此侧为下行出口，'+u.route,level[2]]];
      const entry=b.access104.find(a=>!a.exit);
      return [[b.name+' · 北侧入口','此侧仅供下行，请循斑马线至北侧',()=>pin(b.name,entry,'从北侧上行入口乘梯')]]
   }
   const rows=[[b.name,u.mode+' · '+u.target,()=>pin(b.name,u,'沿扶手步行过街')]];
   if(u.level)rows.push(level);
   return rows
 }
 detailCallbacks.push(update);game.tick(move);
 return {bridges,byTown,root,areas,held,reserved,map,guide,update,move,height:H,landingOffset:C}
})();
partial9.footbridge=Footbridge10;
Boulevard10.finish(Footbridge10);
