(()=>{
 // Supplemental districts.cjs expression. Run on a disposable idle page.
 // Travel controls and clocks are those of the original launch.
 const r={failed:[],cases:0,frames:0,transfers:0,faces:0,projected:0,readings:[],brackets:0,digits:0,needleChecks:0,pinChecks:0};
 const test=(ok,...note)=>{r.cases++;if(!ok&&r.failed.length<16)r.failed.push(note)};
 if(state.joined||state.peer||state.ride||state.boat||state.travel||state.modal||Trips.active)return {...r,failed:['需要空闲离线页']};
 const last={...state},initial={...P},prev=cam.clone(false),audio=sound.enabled;
 const m=PearlCruise10,b=m.bridge45.audit(),hull=m.vessel,batch=b.ships[0];
 const near=new V(),ray=new T.Raycaster(),point=new V();
 const f=n=>+n.toFixed(5),uv=new T.Vector2();
 let shared=null,generation;
 function observed(s,push=false){
   Trips.lens(state.time,0);
   Trips.cast(state.time,0);
   b.update(cam,2,true);
   hull.updateWorldMatrix(true,true);
   const g=m.bridge45.audit(),mesh=batch.panel?.mesh,o=batch.data,p=s.p;
   test(mesh?.visible&&mesh.parent===batch.fine&&mesh.matrixWorld.equals(batch.fine.matrixWorld),'船体绑定');
   if(!mesh||!o)return;
   if(!shared){shared=g.atlas;generation=g.atlas.version}
   test(g.atlas===shared&&shared===mesh.material.map&&shared.version===generation,'图集重建');
   test(o.from===p.from&&o.to===p.to&&o.at===p.docked,'航段',o,p.from,p.to,p.docked);
   test(o.course===(Math.round(p.yaw*180/PI)+360)%360,'航向',o.course,p.yaw);
   test(abs(o.speed-3.6*p.speed)<1e-6&&o.left===Math.round(p.remaining),'速度或余程');
   test(abs(o.pitch+p.tilt*180/PI)<.00001&&abs(o.roll-p.roll*180/PI)<.00001,'船姿');
   test(abs(o.progress-p.d/m.legs[p.from].length)<.00001,'航段进度');
   test(o.state===(p.docked>=0?'靠泊':p.speed<.014?'停船':'航行'),'工作状态');
   const gp=mesh.geometry,position=gp.attributes.position,attr=gp.attributes.uv;
   test(gp.drawRange.count===batch.quads*6&&batch.quads>=24&&batch.quads<=46,'屏面数量',batch.quads);
   for(let j=0;j<5;j++){
      const v=g.project(j,-g.width/2,g.height/2,g.faceDepth);
      near.fromBufferAttribute(position,4*j);
      test(near.distanceTo(point.set(...v))<1e-6,'屏面左上定位',j);
      const tile=j===0?0:j===1?(o.at>=0?6+o.at:3+o.from):j===2?(o.at>=0?12:9+o.from):j===3?1:2;
      uv.fromBufferAttribute(attr,4*j);
      test(abs(uv.x*1024-(4.42+200*(tile%5)))<.002&&abs((1-uv.y)*512-(4.42+108*Math.floor(tile/5)))<.002,'图集错位',j,tile);
      const centre=point.set(...g.project(j,0,0,g.faceDepth)).applyMatrix4(mesh.matrixWorld);
      const ndc=near.copy(centre).project(cam);
      if(innerWidth/innerHeight>1.41){
        test(Math.abs(ndc.x)<.965&&Math.abs(ndc.y)<.96&&Math.abs(ndc.z)<1,'屏面出框',j,ndc.toArray());
        r.projected++
      }
      r.faces++
   }
   // Decode the actual texture coordinates and the orientation of the
   // final vertex quads. Checking the source pose alone would miss wrong
   // atlas indices, reversed text and mirrored arcs.
   const count=batch.quads,alphabet='0123456789.+−°';
   const slot=n=>[attr.getX(n*4)*1024-.42,(1-attr.getY(n*4))*512-.42];
   const letter=n=>{const [u,y]=slot(n);return Math.abs(y-329)<.01?alphabet[Math.round((u-6)/70)]||'':''};
   const signed=v=>(v<-.05?'−':'+')+(Math.round(Math.abs(v)*10)/10).toFixed(1)+'°';
   const glyph=(start,text)=>{
     let word='';for(let j=0;j<text.length;j++)word+=letter(start+j);
     test(word===text,'屏面数字',text,word);r.digits+=text.length
   };
   const dx=1/g.width,dy=1/g.height;
   const a0=g.project(0,0,0,0),h0=g.project(0,0,1,0),slope=h0[1]-a0[1],dz=h0[2]-a0[2];
   const xy=(n,j,screen)=>{
     const origin=g.project(screen,0,0,g.faceDepth);
     const i=4*n+j;
     return [96+192*dx*(origin[0]-position.getX(i)),50-100*dy*((position.getY(i)-origin[1])*slope+(position.getZ(i)-origin[2])*dz)]
   };
   const angle=(n,i,want)=>{
     const A=xy(n,0,i),B=xy(n,1,i);
     const d=Math.atan2(B[1]-A[1],B[0]-A[0])-want;
     test(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.00001,'仪表角度',n,i,d);r.needleChecks++
   };
   angle(5,0,p.yaw);
   glyph(6,String((Math.round(p.yaw*180/PI)+360)%360).padStart(3,'0')+'°');
   let index=10;
   if(p.docked<0){
     const text=String(Math.round(p.remaining));glyph(index,text);index+=text.length;
     const status=slot(index++);
     test(Math.abs(status[0]-(p.speed<.014?216:92))<.01&&Math.abs(status[1]-429)<.01,'状态字',status);
     if(p.d>0)index++;
     const left=xy(index,0,1),right=xy(index,2,1);
     test(Math.abs((left[0]+right[0])*.5-(11+170*p.d/m.legs[p.from].length))<.001,'进度标记');
     index++
   }
   const A=xy(index,0,2),B=xy(index,2,2),map=g.chart;
   test(Math.abs((A[0]+B[0])*.5-96-(p.x-map.cx)*map.scale)<.001&&Math.abs((A[1]+B[1])*.5-50-(p.z-map.cz)*map.scale)<.001,'船位');
   r.pinChecks++;angle(index++,2,p.yaw);
   angle(index++,3,(-124+248*Math.min(1,p.speed*3.6/80))*PI/180);
   const speed=(Math.round(p.speed*36)/10).toFixed(1);
   glyph(index,speed);index+=speed.length;
   angle(index,4,-p.roll);index+=2;
   const roll=signed(p.roll*180/PI),pitch=signed(-p.tilt*180/PI);
   glyph(index,roll);index+=roll.length;glyph(index,pitch);index+=pitch.length;
   test(count===index,'字形剩余',count,index);
   r.frames++;
   if(push)r.readings.push([s.from,s.to,s.age,state.seat,o.from,o.to,o.course,f(o.speed),o.left,o.state])
 }
 function seek(s,age,t,record=false){
   s.age=age;s.t=age;state.time=t;s.tick(0,{h:0,v:0});observed(s,record)
 }
 try{
   sound.enabled=false;state.started=true;state.third=false;state.peer=null;state.joined=false;
   test(b.brackets.length===12&&b.panels.length===5,'柱与屏面数量');
   for(const row of b.brackets){
     const z=row.socket[2];
     test(z-.032>=b.back&&z+.032<=b.front&&abs(row.bearing[0]-2.2005*row.k)<.0001,'灯带卡槽',row);
     test(abs(row.centre[1]-3.397)<.000001,'斜柱取点',row.index);r.brackets++;
   }
   for(let seat of [0,1]){
      state.seat=seat;state.time=2;
      const s=m.board(0,0);test(s===Trips.active,'登船');Trips.press('KeyC');
      s.pan=seat?.846:-.846;s.tilt=-.27;
      seek(s,25.698,13.993,true);
      const route=m.route(0,0);
      for(const [j,leg] of route.parts.entries()){
         for(let i=0;i<34;i++)seek(s,leg.t0+leg.path.duration*(i+.5)/34,64+j*154+i*.667);
         if(j<2){
           seek(s,leg.t1+.2,89+j*154,true);
           test(batch.data.at===leg.path.to&&batch.data.speed<.002,'中途泊位',j);
           seek(s,leg.t1+6.332,96+j*154,true);
           test(batch.data.at===-1&&batch.data.from===leg.path.to,'下一航段',j);r.transfers++
         }
      }
      s.age=18;Trips.press('KeyQ');
      for(let k=0;k<24;k++){state.time+=.1;Trips.tick(.1)}
      observed(s,true);const stopped=s.age;
      state.time+=.1;Trips.tick(.1);observed(s);test(s.age===stopped&&batch.data.state==='停船','停船读数');
      Trips.press('KeyQ');Trips.press('KeyF');
      for(let k=0;k<46;k++){state.time+=.1;Trips.tick(.1)}
      observed(s,true);test(s.rate>1.71&&batch.data.speed>70,'加速读数',batch.data.speed);
      Trips.leave(true);test(!m.active&&!m.vessel.visible,'退出')
   }
 }catch(error){test(false,String(error.stack||error))}
 finally{
   if(Trips.active)Trips.leave(true);
   place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);
   Object.assign(state,last);cam.copy(prev,false);sound.enabled=audio
 }
 return r
})()
