(()=>{
 // Additional circulation checks after the normal podium10 suite. Run in
 // an idle offline test scene. No wallet operations or navigation changes.
 if(state.joined||state.modal||state.travel||state.airborne||state.ride||state.boat||Trips.active)
   throw Error('请在空闲离线场景验收');
 const saved={...P},prev={seat:state.seat,warp:state.warp,nearest:state.nearest,peer:state.peer,third:state.third};
 const report={sites:[],walks:0,steps:0,metres:0,glass:0,flights:0,guards:0,soffits:0,errors:[]};
 let site;
 function expect(test,...msg){if(!test)throw Error(JSON.stringify(msg))}
 function test(name,fn){try{fn()}catch(e){report.errors.push([site.id,name,e.message])}finally{clearKeys()}}
 try{
   state.peer=null;state.third=false;
   for(site of CitySquares10.extensions.filter(p=>p.type==='podium')){
     const {info,at}=site;
     report.sites.push(site.id);
     const foot=(x,y,z)=>{const p=at(x,y,z);place(p.x,p.z,0,0,p.y)};
     function go(x,y,z){
        const p=at(x,y,z),d=()=>Math.hypot(P.x-p.x,P.z-p.z);
        const dist=d();P.yaw=Math.atan2(p.x-P.x,P.z-p.z);keys.add('KeyW');
        for(let i=0;i<dist*9+120&&d()>.438;i++){
          seek(1/60);report.steps++;
          expect(!state.airborne&&!solidAtFoot(P.x,P.z,P.y,.264,1.821,false),'air or obstacle',i,x,y,z)
        }
        clearKeys();for(let i=0;i<23;i++)seek(1/60);
        expect(d()<.223&&Math.abs(P.y-p.y)<.061,'walk',x,y,z,d(),P.y-p.y);
        report.walks++;report.metres+=dist
     }
     for(let s of [-1,1]){
       test('入口侧线 '+s,()=>{
        foot(s*4,0,23.113);go(s*4,0,12.318);go(s*7.031,0,12.318);
        go(s*7.031,0,16.778);go(s*7.031,0,12.318);go(s*4,0,12.318);go(s*4,0,23.113);
        go(s*15.79,0,23.113);go(s*15.79,0,20.657)
       });
       for(let i=1;i<info.podium;i++){
        const y=info.levels[i],z=17.49-.487*i;
        test('外廊 '+s+'/'+i,()=>{
          foot(7.046*s,y,12.466);
          go(7.046*s,y,z+1.401);go(14.31*s,y,z+1.401);
          go(-14.31*s,y,z+1.401);go(-7.046*s,y,z+1.401);go(-7.046*s,y,12.466)
        });
        test('露台侧门 '+s+'/'+i,()=>{
          for(let k=-8;k<=8;k++){
             const p=at(s*(7.04+k*.101),y+1.042,z);
             expect(Flight10.fit(p.x,p.y,p.z),'jet',k);report.flights++
          }
          for(let k=0;k<16;k++){
            const p=at((10.193+k*.446)*s,y,z);
            expect(solidAtFoot(p.x,p.z,p.y,.24,1.74,false),'missing shop glass',k);report.glass++;
            const q=at((10.692+k*.387)*s,y+3.095,z+.667);
            expect(!Flight10.fit(q.x,q.y,q.z),'shop awning',k);report.soffits++
          }
          for(let k=0;k<28;k++){
             const x=(.077+.545*k)*s;
             let a=z+1.2,b=z+6.6;
             for(let j=0;j<17;j++){
               const t=(a+b)*.5,p=at(x,y,t);
               if(Math.abs(Skins10.support(p.x,p.z,p.y+.021,0,-100)-p.y)<.021)a=t;
               else b=t
             }
             const p=at(x,y,a);
             expect(a>z+1.4&&solidAtFoot(p.x,p.z,p.y,.221,1.781,false),'guard',x,a);report.guards++
          }
        })
       }
     }
     test('连桥上下净空',()=>{
        const h=info.levels[info.bridge-1];
        for(let k=-26;k<=26;k++){
          const x=k*.25;
          for(let s of [-1,1]){
            const p=at(x,h+.12,info.bridgeZ+2.744*s);
            expect(solidAtFoot(p.x,p.z,p.y,.271,1.801,false),'bridge glass',x,s);report.glass++
          }
          for(const s of [-1,1]){
            // Sample the support itself and check it does not stick through
            // the edge after landing at each different bridge height.
            const a=at(x,h,info.bridgeZ+s*2.744),b=Skins10.support(a.x,a.z,a.y+7,0,-100);
            expect(b>a.y+3&&Flight10.fit(a.x,b+.034,a.z),'over eave',x,s,b-a.y);report.flights++
          }
          const p=at(x,h-4.661,info.bridgeZ);
          expect(Flight10.fit(p.x,p.y,p.z),'beneath',x);report.flights++
        }
     })
   }
 }finally{
   clearKeys();place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);Object.assign(state,prev)
 }
 report.metres=+report.metres.toFixed(2);
 return report
})()
