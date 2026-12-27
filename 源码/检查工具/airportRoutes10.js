{
 const errors=[];let count=0,steps=0,metres=0;
 const check=(ok,...notes)=>{count++;if(!ok&&errors.length<18)errors.push(notes)};
 // The root of an external plant batch must be in airport world space.
 check(fernPositions.length>=40,'航站楼花坛数量');
 for(const [x,y,z] of fernPositions)check(abs(x-2700)<380&&abs(z)<380&&y>1.6,'机场绿化坐标',x,y,z);
 function route(name,pts,y=1.704){
   for(let side of [-1,1]){
     const list=side===1?pts:pts.slice().reverse();let [x,z]=list[0];
     place(2700+x,z,0,0,y);
     for(let [u,v] of list.slice(1)){
       let length=hypot(x-u,z-v),n=Math.ceil(length/.094);
       let failed=false;
       for(let i=0;i<=n;i++){
         const h=2700+x+(u-x)*i/n,d=z+(v-z)*i/n;
         steps++;
         if(!traverseGround(h,d)||abs(P.y-y)>.129){
           const o=solidAtFoot(h,d,supportAt(h,d,P.y));
           check(false,name,side,+h.toFixed(2),+d.toFixed(2),P.y,o?.kind||o);
           failed=true;break
         }
       }
       if(failed)break;
       metres+=length;x=u;z=v;check(true,name)
     }
   }
 }
 route('快线至客机',[[0,76],[0,0],[0,-142],[0,-174]]);
 route('塔台连接',[[0,-26.461],[180,-26.461],[180,-83.19]]);
 route('候机电梯',[[0,-71],[0,-93.727],[-8.116,-93.727]]);
 route('出发转机',[[-8.116,-93.727],[0,-93.727],[0,-48]],9.444);
 route('塔台观景',[[180,-83.19],[186,-83.19],[186,-94],[180,-96]],45.704);
 for(let s of [-1,1]){
   route('托运'+s,[[0,-16],[s*40.08,-16],[s*40.08,-28.37]]);
   route('到达提取'+s,[[0,-25.732],[s*23.38,-25.732],[s*23.38,-27.039]]);
   route('值机'+s,[[0,4.1],[s*24.381,4.1],[s*24.381,-5.347]]);
   route('电梯到桥'+s,[[s*40.08,-28.37],[s*35.39,-28.37],[s*35.39,-44],[0,-44],[0,-48]],9.444)
 }
 for(let k of [-1,1]){
   route('到达步行旅客',[[k*3.6,6],[k*3.6,-48]]);
   route('二层步行旅客',[[k*3,-52],[k*3,-107]],9.444);
   route('行李厅旅客',[[k*18,-24.75],[k*28,-24.75]]);
   for(let [u,z,y] of [[24.381,-8.75,1.713],[24.381,-13.14,1.713],[4.7,-79.3,1.713],[4.7,-110,1.713],[69.117,-46.68,9.444]]){
     check(!solidAtFoot(2700+u*k,z,y,.426,1.941,false),'职员',u*k,y,z)
   }
 }
 for(let k of [...a.actions,...a.marks,...a.doors,...a.lifts.flatMap(q=>q.stops)]){
    const y=surfaceAt(k.x,k.z,k.y);
    const r=solidAtFoot(k.x,k.z,y);
    check(!r&&abs(y-k.y)<.12,'入口',k.label||k.id||'门',k.x,k.z,k.y,y,r?.kind||r);
    check(safeSite(k.x,k.z,k.y,false,.881),'无安全位置',k.label,k.x,k.z)
 }
 for(let x=2020;x<=4680;x+=4)for(let z=-414;z<=-366;z+=8)check(surfaceAt(x,z,1.704)===1.704,'跑道',x,z);
 for(let x=2060;x<=4640;x+=4)for(let z=-275;z<=-251;z+=8)check(surfaceAt(x,z,1.704)===1.704,'滑行道',x,z);
 for(let k of [2638,2700,2762])for(let x=k-18;x<=k+18;x+=2)for(let z=-261;z<=-174;z+=2){
    check(!solidAtFoot(x,z,1.704,1.05,12,false)&&surfaceAt(x,z,1.704)===1.704,'机位',x,z)
 }
 check(!blocked(2700,-142,1.704,7),'1 号门净空');
 for(let i=0;i<a.belts.length;i++){
   const belt=a.belts[i],action=a.actions.find(t=>t.label.includes('行李提取')&&abs(t.x-2700-belt.x)<.01);
   action.fn();Trips.menu[1][2]();const game=Trips.active,claim=game.buttons.find(row=>row[0]==='Space')[2];
   for(const j of [0,1,3,0]){
     const time=(PI/2+TAU*3-i*1.716-j*TAU/8)/.417;
     belt.set(time);claim();game.tick();
     if(j===1)check(Trips.latest.startsWith('1 / 3'),'第一件蓝色行李',i);
   }
   check(Trips.latest==='三件行李已集齐','三件认领',i);Trips.leave()
 }
 let meshes=0,tri=0,bytes=0;
 a.root.traverse(o=>{const g=o.geometry;if(!g)return;meshes++;tri+=(g.index?.count||g.attributes.position.count)/3;
   for(const b of [...Object.values(g.attributes),g.index])if(b){bytes+=b.array.byteLength;check(b.array.every(Number.isFinite),o.name)}
 });
 console.log({count,errors,steps,metres:Math.round(metres),actions:a.actions.length,lifts:a.lifts.length,tri:Math.round(tri),meshes,KiB:Math.round(bytes/1024)});
 if(errors.length){console.log(JSON.stringify(errors));process.exitCode=1}
}
