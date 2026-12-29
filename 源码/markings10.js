// A shared station list keeps the route planner and the paint in register.
// Build once after MeadowParks10. Nothing is spawned when the map opens.
function meadowMarkings10(){
 'use strict';
 const survey=meadowVerge10();
 if(!survey)return null;
 if(survey.markings)return survey.markings;
 const {abs,min,max,cos,sin,hypot,atan2,PI}=Math;
 const {model,group,visibility,plain,brushed:metal,luminous:lit}=R8;
 const root=group('林野公园 · 过街导向',scene),sites=[],posts=[];
 const coastBlue=0x145478,white=0xf6f3dc,cream=0xedeccb,navy=0x273e4b,gold=0xf3bc5f;
 const paint=R8.phong('林野公园 · 热熔路标',0xffffff,23,0x222629,
   {vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 paint.userData.islandLight=true;
 paint.customProgramCacheKey=()=>'meadow-crossing-10';
 paint.onBeforeCompile=s=>{
    s.uniforms.meadowDusk=nightMix;
    s.fragmentShader='uniform float meadowDusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
       'outgoingLight+=diffuseColor.rgb*meadowDusk*.225;\n#include <opaque_fragment>')
 };
 // A bend has nonparallel ends. Clip in the survey's distance/width plane
 // to the SAME diagonal as roads100, then map each vertex barycentrically.
 // One slanted board, even with four correctly seated corners, would clip.
 function clip(poly,f){
    if(!poly.length)return [];
    let a=poly.at(-1),u=f(a);const out=[];
    for(const b of poly){
       const v=f(b);
       if((u>=0)!==(v>=0)){
          const k=u/(u-v);
          out.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])])
       }
       if(v>=0)out.push(b);
       a=b;u=v
    }
    return out
 }
 function build(link){
    const {road,d}=link,mid=road.at(d,0);
    const title=link.l.code+' · '+link.u.place.title+'与'+link.v.place.title;
    const g=visibility(group(title,root),mid.x,mid.y,mid.z,396);
    const m=model(g,false);
    const segments=road.row.filter(p=>p.next&&p.next.d>d-17&&p.d<d+17);
    const site={link,g,stripes:[],yield:[],posts:[],triangles:0};
    sites.push(site);
    function polygon(points,col,lift=.022){
       for(let a of segments){
          const b=a.next,len=b.d-a.d;
          let part=clip(points,p=>p[0]-a.d);
          part=clip(part,p=>b.d-p[0]);
          if(part.length<3)continue;
          const profile=Arteries10.section;
          for(let i=1;i<profile.length;i++){
           const l=profile[i-1],r=profile[i];
           const lane=clip(clip(part,p=>p[1]-l),p=>r-p[1]);
           if(lane.length<3)continue;
           for(let e of [-1,1]){
             const seq=clip(lane,p=>e*((p[1]-l)*len-(r-l)*(p[0]-a.d)));
             if(seq.length<3)continue;
             const toWorld=([t,w])=>{
                const u=(t-a.d)/len;
                const s=e<0?l*(1-u):w-r*u,k=w-s;
                const x=a.x+(b.x-a.x)*u+s*a.nx+k*b.nx;
                const z=a.z+(b.z-a.z)*u+s*a.nz+k*b.nz;
                return [x,a.y+(b.y-a.y)*u+lift,z]
             };
             const p=seq.map(toWorld);
             for(let j=2;j<p.length;j++){
                const A=p[0],B=p[j-1],C=p[j];
                const face=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
                if(abs(face)<.000032)continue;
                if(face>0)m.face(A,B,C,A,col,paint);else m.face(A,C,B,A,col,paint);
                site.triangles++
             }
           }
          }
       }
    }
    function field(u,w,l,s,col,lift=.022){
       const x=d+u,h=l*.5,r=s*.5;
       polygon([[x-h,w-r],[x+h,w-r],[x+h,w+r],[x-h,w+r]],col,lift)
    }
    // Black out only the inherited broken lines and yellow median beneath
    // the crossing. Both cycle strips retain their original clear widths.
    field(0,0,5.087,2*Arteries10.curb,0x535e64,.009);
    for(let k=-25;k<=25;k++){
       const w=k*.785;
       field(0,w,4.356,.419,white);
       site.stripes.push(road.at(d,w))
    }
    for(let e of [-1,1]){
       const w=-e*10.75;
       field(-e*3.669,w,.293,18.919,white);
       field(-e*6.718,w,.116,18.919,cream);
       for(let j=0;j<20;j++){
          const v=-e*(1.49+.971*j);
          polygon([[d-e*4.442,v-.318],[d-e*4.442,v+.318],[d-e*5.586,v]],white);
          site.yield.push(road.at(d-e*4.951,v))
       }
       for(let n=0;n<6;n++){
          const k=1+(n+.5)*road.laneWidth;
          const u=d-e*11.746,w=-e*k;
          const a=[u+e*1.516,w],b=[u-e*1.516,w-.783],c=[u-e*1.516,w+.783];
          const tr=([x,z])=>[u+.769*(x-u),w+.695*(z-w)];
          polygon([a,b,tr(b),tr(a)],gold);
          polygon([a,c,tr(c),tr(a)],gold);
          field(-e*13.254,w,.169,1.576,gold)
       }
       // Amber tactile fields and flush reflectors stop at the cycle line.
       field(0,20.978*e,4.183,.424,0xe6ae53,.017);
       for(let j=-8;j<=8;j++)field(j*.238,20.978*e,.049,.311,0x976737,.027);
       for(let k of [-1,1])field(k*2.492,e*21.34,.133,1.322,white);
       // Diagram signs stay beyond the 22.15 m walk line. Skip an occupied
       // site rather than placing a post in a bridge rail or a park path.
       for(let back of [11.82,15.91,19.66,23.28]){
          const u=d-e*back,seg=road.row.find(a=>a.next&&a.d<=u&&u<=a.next.d);
          if(!seg||seg.mask||u<93||u>road.length-93)continue;
          const p=road.at(u,-e*23.41),x=p.x,z=p.z,y=Arteries10.surface(x,z,Infinity);
          if(!Number.isFinite(y)||Arteries10.lamps.some(l=>hypot(x-l.x,z-l.z)<2.51)||survey.places.some(p=>hypot(x-p.lot.landing.x,z-p.lot.landing.z)<6.87))continue;
          if(posts.some(p=>hypot(x-p.x,z-p.z)<6.21))continue;
          const a=atan2(-e*seg.tx,-e*seg.tz),c=cos(a),s=sin(a),turn=[0,a,0];
          const pos=(U,h,V)=>[x+c*U+s*V,y+h,z+c*V-s*U];
          const panel=(U,h,V,W,H,D,color,mat)=>m.panel(...pos(U,h,V),W,H,D,color,mat,0,turn);
          m.disc(x,y+1.457,z,.057,2.946,navy,metal,7);
          m.disc(x,y+.103,z,.11,.226,0x8a9292,metal,8);
          for(const v of [.712,.891])m.disc(x,y+v,z,.061,.071,gold,lit,7);
          panel(0,2.742,0,.837,.837,.092,white,metal);
          panel(0,2.742,.049,.779,.779,.01,coastBlue,plain);
          const sign=[[0,3.057],[-.349,2.485],[.349,2.485]].map(([u,h])=>pos(u,h,.061));
          m.face(...sign,sign[0],white,plain);
          m.pole(pos(.017,2.882,.071),pos(.017,2.882,.095),.042,navy,plain,8);
          for(let [u,k,r,h]of [[.024,2.825,-.023,2.687],[.017,2.797,.126,2.728],
             [.011,2.797,-.116,2.76],[-.023,2.697,-.142,2.566],[-.023,2.697,.075,2.562]]){
             m.pole(pos(u,k,.074),pos(r,h,.074),.021,navy,plain,5)
          }
          for(let k=-2;k<=2;k++)panel(k*.094,2.541,.071,.061,.026,.011,navy,plain);
          panel(0,3.163,0,.914,.055,.164,navy,metal);
          panel(0,3.131,.072,.786,.029,.021,gold,lit);
          block(x,z,.168,.168,0,y-.042,y+3.062,'post');
          block(x,z,.889,.158,a/rad,y+2.307,y+3.195,'sign');
          const info={x,y,z,a,e,u};site.posts.push(info);posts.push(info);break
       }
    }
    m.end()
 }
 Arteries10.furnish(survey.crossings);
 for(let q of survey.crossings)build(q);
 return survey.markings={root,sites,posts,paint}
}
