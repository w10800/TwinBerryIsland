(()=>{
  // Run in the game closure. Use the uploaded triangles and the A3's
  // sampled centreline, independent of draw distance and camera angle.
  const port=Forecourt10,ring=port.rotary,coach=CoastRide10;
  const {x:X,z:Z}=ring,bad=[],stats={routes:0,steps:0,chords:0,wheels:0,riding:0,walking:0,clearance:99,
     bodies:0,cycle:0,paint:0,parking:0,mesh:0,maxFoot:0,maxWheel:0,minTurn:99};
  const check=(b,...tag)=>{if(!b&&bad.length<25)bad.push(tag)};
  const player={...P},saved={...state},savedView=viewY,travel=partial9.coastRide;
  const grid=new Map(),bucket=(x,z)=>Math.floor(x/4)*1024+Math.floor(z/4);
  const sample=(x,z)=>{
     let top=-1e6,hex='',asphalt=-1e6;
     for(const q of grid.get(bucket(x,z))||[]){
        const u=x-q.x,v=z-q.z,a=(u*q.d-v*q.c)*q.inv,b=(v*q.a-u*q.b)*q.inv;
        if(a<-.00001||b<-.00001||a+b>1.00001)continue;
        const h=q.y+a*q.da+b*q.db;
        if(h>top){top=h;hex=q.color}
        if(q.tar)asphalt=max(asphalt,h)
     }
     stats.mesh++;return {top,hex,asphalt}
  };
  port.root.updateWorldMatrix(true,true);
  const rgb=new T.Color();
  port.root.traverse(o=>{
     if(!o.geometry||o.isInstancedMesh||!o.geometry.attributes.color)return;
     const {position:p,color}=o.geometry.attributes,ix=o.geometry.index.array;
     for(let j=0;j<ix.length;j+=3){
        const t=ix[j],i=ix[j+1],l=ix[j+2],x=p.getX(t),z=p.getZ(t),y=p.getY(t);
        if(z<18||z>184||y>1.873||y<1.58)continue;
        const a=p.getX(i)-x,b=p.getZ(i)-z,c=p.getX(l)-x,d=p.getZ(l)-z,det=a*d-b*c;
        if(abs(det)<1e-8)continue;
        const q={x,y,z,a,b,c,d,da:p.getY(i)-y,db:p.getY(l)-y,inv:1/det,
           color:rgb.fromBufferAttribute(color,t).getHexString(),tar:o.material===R8.asphalt};
        for(let m=Math.floor((x+min(0,a,c))/4);m<=Math.floor((x+max(0,a,c))/4);m++)
        for(let n=Math.floor((z+min(0,b,d))/4);n<=Math.floor((z+max(0,b,d))/4);n++){
           const k=m*1024+n;
           if(!grid.has(k))grid.set(k,[]);
           grid.get(k).push(q)
        }
     }
  });
  const route=(path,scooter=true)=>{
     const [x,z]=path[0];place(x,z,0,0,surfaceAt(x,z,1.72));
     state.travel=scooter?'scooter':'';
     for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[u,v]=path[i],d=hypot(u-x,v-z),n=Math.ceil(d/.089);
        P.yaw=Math.atan2(u-x,z-v);
        for(let j=1;j<=n;j++){
           const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
           if(!traverseGround(a,b)||hypot(P.x-a,P.z-b)>.04){check(false,'movement',a,b,P.y,scooter);return}
           stats.steps++;if(state.travel==='scooter')stats.riding++;else stats.walking++
        }
     }
     stats.routes++
  };
  const at=(i,u,v)=>[X+u*cos(i*PI/2)-v*sin(i*PI/2),Z+u*sin(i*PI/2)+v*cos(i*PI/2)];
  function car(f,t){
     const path=[];
     function ramp(i,k,reverse){
        const R=5.12,r=4.6,a=Math.asin((4+r)/(R+r)),d=(R+r)*cos(a),rows=[];
        for(let u=14.7;u>d;u-=.12)rows.push(at(i,u,k*4));
        for(let j=0;j<=28;j++){
           const u=(PI/2-a)*j/28;
           rows.push(at(i,d-r*sin(u),k*(4+r*(1-cos(u)))))
        }
        path.push(...(reverse?rows.reverse():rows));return a
     }
     const d=(f+4-t)%4||4;
     if(d===1){
        for(let u=14.7;u>9.5;u-=.12)path.push(at(f,u,-4));
        for(let j=0;j<=68;j++)path.push(at(f,9.5-5.5*sin(j*PI/136),-9.5+5.5*cos(j*PI/136)));
        for(let u=9.62;u<=14.7;u+=.12)path.push(at(t,u,4))
     }else{
        const a=ramp(f,-1,false),length=d*PI/2-2*a,n=Math.ceil(length/.022);
        for(let j=1;j<n;j++){
           const u=-a-length*j/n;path.push(at(f,5.12*cos(u),5.12*sin(u)))
        }
        ramp(t,1,true)
     }
     for(let j=1;j<path.length;j++){
        const [x,z]=path[j],[u,v]=path[j-1],l=hypot(x-u,z-v);
        if(l<.0001)continue;
        const a=(x-u)/l,b=(z-v)/l;
        for(let k of [-.982,.982])for(let m of [-2.31,0,2.31]){
           const px=x+a*m-b*k,pz=z+b*m+a*k,gap=hypot(px-X,pz-Z)-ring.apron;
           const {asphalt}=sample(px,pz);
           stats.minTurn=min(stats.minTurn,gap);
           check(gap>.115&&asphalt>1.69&&!solidAtFoot(px,pz,1.76,.052,1.92,false),'turn',f,t,j,px,pz,gap,asphalt);
           stats.bodies++
        }
     }
     route(path)
  }
  try{
     partial9.coastRide=null;state.peer=null;
     for(let i=0;i<4;i++){
        for(let j=0;j<4;j++)car(i,j);
        for(const k of [-1,1]){
           const arc=[];
           for(let j=0;j<=31;j++){
              const a=j*.024;
              const [x,z]=at(i,9.707-2.64*sin(a),k*(9.18-2.64*cos(a)));
              const p=sample(x,z);check(p.hex==='3e827d','corner cycle',i,j,p.hex);
              stats.cycle++;arc.push([x,z])
           }
           route(arc);route(arc.reverse())
        }
        for(const [u,ride]of [[11.45,true],[ring.crossing,false]]){
           const a=at(i,u,-7.12),b=at(i,u,7.12);
           route([a,b],ride);route([b,a],ride);
           const n=ride?10:15;
           for(let j=0;j<n;j++){
              // Count complete painted bars in a scan, including both
              // verge transitions but excluding the edge stripes.
              const [x,z]=at(i,u,-5.8+(j+.5)*11.6/n),p=sample(x,z);
              if(p.hex===(ride?'3e827d':'eaf1ef'))stats.paint++
           }
        }
     }
     for(let i=0;i<64;i++){
        const a=TAU*i/64;
        check(solidAtFoot(X+1.912*cos(a),Z+1.912*sin(a),1.742,.136,1.931,false)?.kind==='island','bed',i)
     }
     for(const k of [-1,1])for(const l of [4,6.57,8.091]){
        const path=[];
        for(let j=0;j<=116;j++){
           const x=X+k*l,z=118+j*.5,p=sample(x,z),h=surfaceAt(x,z,1.73);
           stats.maxFoot=max(stats.maxFoot,abs(h-p.top));
           if(l===6.57)check(p.hex==='3e827d','continuous cycle',x,z,p);
           check(abs(h-p.top)<.035,'approach',x,z,h,p);
           path.push([x,z])
        }
        route(path,l<7);route(path.reverse(),l<7)
     }
     for(const leg of [0,3]){
        const a=coach.routes[leg];
        for(let age=a.start;age<a.start+a.duration;age+=.009){
           const p=coach.sample(age);
           if(abs(p.z-Z)>14.81||abs(p.x-X)>8.03)continue;
           stats.chords++;
           for(const u of [-3.62,-2.019,0,2.019,3.62])for(const v of [-1.383,1.383]){
              const x=p.x+p.s*u+p.c*v,z=p.z-p.c*u+p.s*v;
              const {asphalt}=sample(x,z),floor=surfaceAt(x,z,p.y),gap=hypot(x-X,z-Z)-ring.apron;
              const hit=solidAtFoot(x,z,p.y+.154,.042,3.17,false);
              stats.clearance=min(stats.clearance,gap);stats.wheels++;
              check(!hit&&gap>.15&&asphalt>1.695,'coach corner',leg,x,z,gap,asphalt,hit?.kind);
              stats.maxWheel=max(stats.maxWheel,abs(asphalt-floor),abs(asphalt-p.y))
           }
        }
     }
     for(const [x,z] of [[2453,102.18],[2539.681,102.18],[2939.319,102.18],[3026,102.18],[3112.681,102.18]]){
        for(const k of [-1,1]){
           const r=[[x+k*2.168,85],[x+k*2.168,z]];
           route(r);route(r.reverse());
           for(let m=0;m<17;m++){
              const u=x+k*2.168,v=94.046+m*.486,q=sample(u,v);
              check(q.asphalt>1.681&&q.hex!=='ffc65d','lane closure',x,k,m,q);stats.parking++
           }
        }
     }
     for(const k of [-1,1]){
        for(const l of [6.88,7.96]){
           const z=102.18+k*l;
           route([[2860,z],[3172,z]],l<7);
           route([[3172,z],[2860,z]],l<7);
           const path=[];
           for(let i=0;i<=126;i++){
              const t=i*PI/126;
              path.push([3172+l*sin(t),102.18+k*l*cos(t)])
           }
           route(path,l<7);
           for(let i=0;i<1246;i++){
              const x=2861+.2495*i,p=sample(x,z);
              check(p.top>1.70,'P2 gap',x,z,p)
           }
        }
        const z=103.39+k*8.253;
        route([[2724.698,z],[2820,z]],false);
        route([[2820,z],[2724.698,z]],false)
     }
     route([[2558.76,89.87],[2568.73,72.131],[2576.17,62.57],[2583,65.55]]);
     stats.static=0;stats.parkedGap=0;
     const wheel=new T.Vector3(),matrix=new T.Matrix4();
     port.root.traverse(o=>{
        if(!o.isInstancedMesh||!/^(前景|停靠) · (bus|taxi|car)$/.test(o.name)||o.material!==R8.plain)return;
        const p=o.geometry.attributes.position;
        for(let j=0;j<o.count;j++){
           o.getMatrixAt(j,matrix);
           if(matrix.elements[14]<22)continue;
           for(let k=0;k<p.count;k++){
              if(p.getY(k)>.0001)continue;
              wheel.fromBufferAttribute(p,k).applyMatrix4(matrix);
              const {asphalt}=sample(wheel.x,wheel.z),gap=abs(asphalt-wheel.y);
              stats.static++;stats.parkedGap=max(stats.parkedGap,gap);
              check(gap<.001,'parked wheel',o.name,wheel.x,wheel.z,gap)
           }
        }
     });
     check(stats.static>=2240,'tyre sample count',stats.static);
     check(stats.routes===97&&stats.riding>18500&&stats.walking>15300&&stats.cycle===256&&stats.parking===170,'routes',stats);
     check(stats.maxWheel<.014&&stats.wheels>5800&&stats.chords>570&&stats.paint>=58&&stats.minTurn>.3,'coverage',stats)
  }finally{partial9.coastRide=travel;Object.assign(P,player);Object.assign(state,saved);viewY=savedView}
  return {ok:bad.length===0,failed:bad,stats}
})()
