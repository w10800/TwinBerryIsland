// A north-up relief atlas. The contour map and the walker read the same
// shoreline, height fields and public paths. All distances below are metres.
const Chart9=(()=>{
 const W=2080,H=1664,left=-1300,top=-1585,scale=.8,land=document.createElement('canvas');
 land.width=W;land.height=H;const c=land.getContext('2d');
 const departments=[
   ['whole','全岛',0,-545,2950],['peak','望海峰',-656,-661,1376],
   ['bay','月牙湾',-20,20,620],['port','中央港',0,-398,490],
   ['town','蓝莓岛',559,-528,993],['beach','贝帆海滩',598,-12,509],
   ['north','果丘与海峡',221,-1030,1530],['build','建造区',428,-682,1330],
   ['traffic','交通',124,-615,1700],['fair','汐光集',1001,-502,324]
 ];
 const lookup=Object.fromEntries(departments.map(row=>[row[0],row]));
 const view={x:0,z:-545,width:2950,zone:'whole',pins:[],search:'',pressed:null};
 const symbols=[
   ['peak',-681,-705,'望海主峰'],['port',-6,-393,'中央港'],['town',691,-538,'榕荫里'],
   ['bay',-106,33,'月牙湾'],['beach',582,22,'贝帆海滩'],['north',320,-1254,'风车果丘'],
   ['fair',996,-514,'汐光集'],['build',498,-968,'岛民工坊'],['north',-46,-945,'燕尾洲']
 ];
 const makeColor=[0x2f8794,0x3e9ea1,0x69bbc1,0x8ed2c7,0xb1e1cf,0xe8e5bd,0xf4e3b9,0xa2bf80,0x81ae75,0x659e70,0x538965,0x4e785c,0x66765c,0x8a885b,0xa8a07b,0xcebf97,0xe4d4aa].map(v=>[v>>16,v>>8&255,v&255]);
 function make(){
   // The regular grid is kept as a single canvas, then annotated at the
   // current zoom. No server, cached map image or tracking request is needed.
   const img=c.createImageData(W,H),b=img.data;
   const shadeLine=new Float32Array(W);
   for(let j=0;j<H;j++){
    const z=top+j/scale;
    let previous=0;
    for(let i=0;i<W;i++){
     const x=left+i/scale,d=coast(x,z),on=d<0,k=(j*W+i)*4;
     let h=0;
     if(on){
       h=Province.riseAt(x,z);
       if(x< -190&&z< -100)h=max(h,Massif.height(x,z));
       if(x< -77&&x> -227&&z< -11&&z> -171)h=max(h,Ridge.height(x,z));
       if(z< -1137&&x>149)h=max(h,Orchard9.height(x,z))
     }
     const ix=d>152?0:d>84?1:d>40?2:d>21?3:d>4?4:d>0?5:d> -10?6:h<3?7:h<14?8:h<46?9:h<91?10:h<138?11:h<212?12:h<274?13:h<334?14:h<376?15:16;
     const hill=h>2.3;
     const shade=clamp((h-shadeLine[i])*.118+(h-previous)*.169,-.256,.263);
     let mix=1+(R8.hash(i,j)-.5)*(on?.043:.021);
     if(hill){
       mix+=shade;
       if(Math.floor(h*.05)>Math.floor(min(previous,shadeLine[i])*.05))mix-=.116
     }
     if(!on&&!Province.bounds(x,z))mix*=.85;
     const palette=makeColor[ix];
     b[k]=palette[0]*mix;b[k+1]=palette[1]*mix;b[k+2]=palette[2]*mix;b[k+3]=255;
     shadeLine[i]=previous=h
    }
   }
   c.putImageData(img,0,0);
   c.save();c.scale(scale,scale);c.translate(-left,-top);
   for(let j=0;j<12100;j++){
    const x=R8.hash(j,28)*2270-1135,z=R8.hash(j,62)*1834-1440;
    if(coast(x,z)>-17||x< -294&&z< -95&&Massif.height(x,z)>41)continue;
    let d=R8.noise(x*.009,z*.009);
    if(d<.434)continue;
    c.fillStyle=j%4===0?'#eff1b02e':'#215d4526';
    c.beginPath();c.arc(x,z,d*(j%3+2.77),0,TAU);c.fill()
   }
   for(const [x,z,h] of Littoral9.forests){
     if(h<6.4)continue;
     c.fillStyle=h>10?'#1c674662':'#3281594d';
     c.beginPath();c.arc(x,z,h*.375,0,TAU);c.fill()
   }
   c.restore()
 }
 make();
 function category(k){
   if(/^lot/.test(k))return 'build';
   if(/^(bus|transfer)/.test(k))return 'traffic';
   if(/^(harbor|orchard)/.test(k))return 'north';
   if(/^night/.test(k))return 'fair';
   if(/^beach/.test(k))return 'beach';
   if(/^hood/.test(k)||['tide','rooftop','C1','C2'].includes(k))return 'town';
   if(Massif.points[k]||['palm','spa'].includes(k))return 'peak';
   if(Resort9.sites.some(a=>a.id===k))return 'port';
   return 'bay'
 }
 const recent=['crestGate','mistLake','crestTop','cliffWalk','beachClub','tide','palm','visitor','market','bank','hospital','mall','harborHub','harborCay','hoodSquare','hoodRoof','nightShow','orchardPick','lotA01','lotB01','lotC01','wheel','peak','start'];
 function listed(){
    if(view.search)return atlasOrder.filter(k=>{
      const p=bySpot(k);
      return (p.name+' '+p.desc+' '+k+' '+lookup[category(k)][1]).toLowerCase().includes(view.search)
    });
    if(view.zone==='whole')return [...new Set([selID,...recent,...atlasOrder])].filter(k=>entries[k]&&k!=='pin'&&k!=='peer');
    if(view.zone==='traffic')return atlasOrder.filter(k=>['shuttle','cable','crestGate','L'].includes(k)||/^(bus|harbor)/.test(k));
    return atlasOrder.filter(k=>category(k)===view.zone)
 }
 function fit(zone){
   const [,name,x,z,width]=lookup[zone]||departments[0];Object.assign(view,{zone,x,z,width,search:''})
 }
 function focus(x,z,width=null){
   view.x=clamp(x,-1190,1190);view.z=clamp(z,-1484,391);
   if(width!==null)view.width=clamp(width,120,3160)
 }
 function viewOf(k){
   const pt=k==='pin'?customSpot:bySpot(k);
   if(!pt)return;
   if(view.zone==='whole'||view.search||abs(view.x-pt.x)>.403*view.width||abs(view.z-pt.z)>.26*view.width){
     const kind=category(k);focus(pt.x,pt.z,kind==='build'?297:kind==='north'||kind==='peak'?660:kind==='town'?514:kind==='traffic'?361:309)
   }
 }
 function draw(canvas,big){
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
   const zoom=big?w/view.width:state.travel==='wing'?clamp(1.44/(1+P.y*.0093),.39,1.1):state.travel||state.boat?1.58:2.404;
   const X=big?view.x:P.x,Z=big?view.z:P.z;
   const px=x=>w/2+(x-X)*zoom,pz=z=>h/2+(z-Z)*zoom;
   const broad=big&&view.width>=1860&&!view.search;
   const isTiny=big&&canvas.clientWidth<453;
   const radius=big?isTiny?31:24:6;
   const inside=(x,z,slop=0)=>abs(x-X)<w/(2*zoom)+slop&&abs(z-Z)<h/(2*zoom)+slop;
   ctx.save();ctx.fillStyle='#287684';ctx.fillRect(0,0,w,h);
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(land,px(left),pz(top),W*zoom/scale,H*zoom/scale);
   ctx.lineJoin=ctx.lineCap='round';ctx.textAlign='center';ctx.textBaseline='middle';
   const stroke=(pts,width,tint,dashes=[])=>{
    ctx.lineWidth=width;ctx.strokeStyle=tint;ctx.beginPath();ctx.setLineDash(dashes);
    for(let i=0;i<pts.length;i++)ctx.lineTo(px(pts[i][0]),pz(pts[i][1]));ctx.stroke();ctx.setLineDash([])
   };
   const rect=(x,z,b,d,tint,angle=0)=>{
    if(!inside(x,z,max(b,d)))return;
    ctx.save();ctx.translate(px(x),pz(z));ctx.rotate(-angle*rad);ctx.fillStyle=tint;
    ctx.fillRect(-b*zoom/2,-d*zoom/2,b*zoom,d*zoom);ctx.restore()
   };
   function path(pts,width,co='#fff2d2'){
    stroke(pts,max(1.29,width*zoom+1),'#537e6577');stroke(pts,max(.916,width*zoom),co)
   }
   if(big){
     ctx.beginPath();ctx.ellipse(px(0),pz(Province.cz),Province.rx*zoom,Province.rz*zoom,0,0,TAU);ctx.strokeStyle='#c7ece592';ctx.setLineDash([9,8]);ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])
   }
   if(inside(3,0,325)){
    for(let r of data.routes)path(r.pts,r.width,r.kind==='roof'?'#bd8553':'#f2d7ac');
    for(let s of data.sites){
     rect(s.x,s.z,s.w+3.3,s.d+4.3,'#f7e1ac',s.rotation);
     rect(s.x,s.z,s.w,s.d,'#ac7953',s.rotation);
     for(let [i,[u,v]] of s.pools.entries()){
       const [x,z]=local(s,s.id==='A'?(i?16:-7):0,s.d/2+3);
       rect(x,z,u,v,'#33adbd',s.rotation)
     }
    }
    for(let r of Ridge.runs){
      const pts=[];for(let u=0;u<=r.len;u+=2.65){const p=r.at(u);pts.push([p.x,p.z])}stroke(pts,max(1.3,1.17*zoom),'#ffc693')
    }
    stroke(Ridge.guideNodes.flat().map(([x,y,z])=>[x,z]),max(1.25,zoom),'#213e37',[4,3]);
    for(let [x,y,z] of Ridge.cable)rect(x,z,6.57,5,'#ecb873');
    rect(-53,52,5.1,33,'#f7e4ca',-8);rect(36.92,35.5,11,8,'#f6dcb0');
    path([[-43,47],[-22,44],[-12,44],[-8,50],[-16,60],[-32,62]],3.6,'#e4984b');
    rect(12,50,10,7,'#e3a762');rect(24,71,16,13,'#d5a16e');
    for(let sp of Ridge.stages)path([[sp.x,sp.z-1.92],[sp.x+sp.dx,sp.z+sp.l+1.304]],6.24,'#a6edf2')
   }
   if(inside(-583,-664,661)){
     for(let r of [...Massif.paths,...Massif.rails]){
      if(!r.map9){r.map9=[];for(let d=0;d<=r.length;d+=4.6){const p=r.at(d);r.map9.push([p.x,p.z])}}
      const track=Massif.rails.includes(r);
      stroke(r.map9,max(2.12,(track?5:3.4)*zoom),track?'#324b49':'#efd7a5');
      if(track)stroke(r.map9,max(1.26,1.62*zoom),'#f6eac2',[4.87,3.37])
     }
     ctx.fillStyle='#6ed1c7';ctx.beginPath();ctx.ellipse(px(-472),pz(-619),54*zoom,26*zoom,.39,0,TAU);ctx.fill();
     path([[-549,-662],[-519,-649],[-501,-633],[-472,-619]],10,'#e1faf3')
   }
   if(inside(495,-572,836)){
    for(const r of typeof Roads9==='undefined'?[]:Roads9.routes)path(r.pts,r.width,'#ffefcb');
    path([[660,-790],[660,-232]],14);path([[480,-500],[857,-500]],14);
    path([[857,-500],[1055,-500],[1114,-500]],7.6);
    path([[556,-232],[556,-123]],5);
    for(const [x,z,b,d] of [[-61,-450,84,57],[84,-450,77,53],[-101,-316,45,33],[-46,-317,51,28],[75,-316,72,54],[355,-576,94,40],[-255,-306,74,32],[577,-632,53,68],[556,entries.beachClub[1]-6,46,24]]) {
       rect(x,z,b+6,d+6,'#edddba');rect(x,z,b,d,'#6c8c88');rect(x-.03*b,z-.06*d,b*.84,d*.76,'#99af9f')
    }
    for(let b of boundsPlan){
      if(b.hidden&&!big)continue;
      rect(b.x,b.z,b.w,b.d,b.tint,b.a)
    }
    // Keep the bus route legible at district scale. At street scale
    // draw the actual moving service vehicles with their orientation.
    if(!big||view.width<1080)for(let car of Transit9.fleet){
      if(car.p)rect(car.p.x,car.p.z,2.77,7.1,'#d58b32',-car.p.yaw/rad)
    }
    for(const q of Land9.slots){
     rect(q.x,q.z,29,29,'#e9d59f');rect(q.x,q.z,24,24,Land9.current(q.id)?'#b56b41':'#c4ce95')
    }
    for(const k of [...atlasOrder].filter(k=>/^(beach|harbor|orchard|night)/.test(k))){
     const [x,z]=entries[k];rect(x,z,11,9,'#e2a362')
    }
   }
   if(big&&entries.harborCay){
    for(const r of Harbor9.routes)stroke([entries[Harbor9.piers[r.a].id],...r.curve.getPoints(24).map(p=>[p.x,p.z]),entries[Harbor9.piers[r.b].id]],2.87,'#fcfbdd',[8,9])
   }
   const dot=(x,y,r,tint,txt='',border='#fffbea',angle=false)=>{
     ctx.fillStyle=tint;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
     ctx.lineWidth=big?2.6:3.67;ctx.strokeStyle=border;ctx.stroke();
     if(txt){ctx.fillStyle='#fffef4';ctx.font='650 '+Math.round(r*(txt.length>2?.858:1.02))+'px system-ui';ctx.fillText(txt,x,y+.73)}
   };
   if(big)view.pins=[];
   const goal=navTarget();
   if(goal&&inside(goal.x,goal.z,2000)&&!(state.nav==='pin'&&!customSpot)){
     stroke([[P.x,P.z],[goal.x,goal.z]],big?3.2:4,'#b16d26',[4,8])
   }
   if(broad){
     for(let [zone,x,z,title] of symbols){
       let u=px(x),v=pz(z),size=isTiny?37:28;
       if(!inside(x,z,33))continue;
       ctx.font='600 '+size+'px "PingFang SC",sans-serif';
       const length=ctx.measureText(title).width+33;
       ctx.fillStyle='#124d46e6';ctx.beginPath();ctx.roundRect(u-length/2,v-size*.82,length,size*1.62,size*.41);ctx.fill();
       ctx.lineWidth=1.9;ctx.strokeStyle='#f5eab7';ctx.stroke();ctx.fillStyle='#fff7d8';ctx.fillText(title,u,v);
       view.pins.push({u,v,zone,w:length*.52,h:size*.956,x,z})
     }
   }
   const chosen=selID==='pin'?customSpot:bySpot(selID),list=big?listed():atlasOrder;
   const positions=[];
   const drawPin=(id,i,selected=false)=>{
      const p=id==='pin'?customSpot:bySpot(id);if(!p||!inside(p.x,p.z,2.64))return;
      const u0=px(p.x),v0=pz(p.z);
      let u=u0,v=v0;
      if(!big){
        if(id==='lounge'||id==='suite'&&P.y>=0||id==='pin'&&state.nav!=='pin')return;
        if(goal?.id===id)dot(u,v,18,'#c47e24');
        dot(u,v,i<6?11:7.8,Land9.current(id.slice(3))?'#ce8645':i<6?'#c06047':'#1b625c');return
      }
      if(broad&&!selected)return;
      if(broad&&selected){dot(u,v,10.6,'#eb8f55','');return}
      const spacing=2.17*radius;
      for(let pt=0;pt<108;pt++){
       if(pt){const r=Math.ceil(pt/12)*spacing,a=.5236*(pt%12)+.31*Math.ceil(pt/12);u=u0+cos(a)*r;v=v0+sin(a)*r}
       if(u<radius||v<radius||u>w-radius||v>h-radius)continue;
       if(positions.every(k=>(k.u-u)**2+(k.v-v)**2>=spacing*spacing))break
      }
      if(hypot(u-u0,v-v0)>radius){
       ctx.beginPath();ctx.moveTo(u0,v0);ctx.lineTo(u,v);ctx.strokeStyle='#153d39b7';ctx.lineWidth=2.52;ctx.stroke()
      }
      if(selected){ctx.beginPath();ctx.arc(u,v,radius+7,0,TAU);ctx.lineWidth=6;ctx.strokeStyle='#ffdc78';ctx.stroke()}
      dot(u,v,radius,selected?'#ab4e31':village.includes(id)?'#b66937':state.seen.has(id)?'#347657':'#144f4b',id==='pin'?'★':String(i+1));
      positions.push({u,v});
      view.pins.push({u,v,id,w:radius*1.32,h:radius*1.32})
   };
   if(big&&chosen&&(list.includes(selID)||selID==='pin'))drawPin(selID,list.indexOf(selID),true);
   for(let i=0;i<list.length;i++)if(!big||list[i]!==selID)drawPin(list[i],i);
   if(!big&&customSpot&&state.nav==='pin')drawPin('pin',7);
   if(!big&&goal){
    const gx=px(goal.x)-w/2,gz=pz(goal.z)-h/2;
    if(hypot(gx,gz)>162){let a=Math.atan2(gz,gx);dot(190+160*cos(a),190+160*sin(a),12,'#eead33')}
   }
   if(state.peer)dot(px(state.peer.x),pz(state.peer.z),big?14:10,state.seat?'#f1585c':'#436eff');
   const x=px(P.x),y=pz(P.z);
   ctx.save();ctx.translate(x,y);ctx.rotate(P.yaw);ctx.lineWidth=4;ctx.fillStyle=state.seat?'#3f70e7':'#ef5056';ctx.strokeStyle='#fffee6';ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(14,17);ctx.lineTo(0,11);ctx.lineTo(-14,17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#124842';ctx.strokeStyle='#eaf5df';ctx.lineWidth=5;ctx.font='700 28px Georgia';
   ctx.strokeText('N',big?w-48:w/2,31);ctx.fillText('N',big?w-48:w/2,31);
   if(big){
     let dist=[10,20,50,100,200,500].find(v=>v*zoom>100)||500;
     ctx.save();ctx.translate(33,h-29);ctx.strokeStyle='#0f3f40';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(0,0);ctx.lineTo(dist*zoom,0);ctx.lineTo(dist*zoom,-9);ctx.stroke();
     ctx.font='600 22px system-ui';ctx.fillStyle='#fdf9ec';ctx.strokeStyle='#124842';ctx.strokeText(dist+' m',dist*zoom*.5,-20);ctx.fillText(dist+' m',dist*zoom*.5,-20);
     ctx.restore()
   }
   ctx.restore()
 }
 const boundsPlan=bounds.filter(b=>b.x>481&&b.x<860&&b.z< -236&&b.z> -779&&b.w>3&&b.d>3&&['roof','structure','pool','slab'].includes(b.kind)&&b.top>2.1)
   .map(b=>({x:b.x,z:b.z,w:2*b.w,d:2*b.d,a:Math.atan2(b.s,b.c)/rad,tint:b.kind==='pool'?'#44bbc1':b.top>10?'#658785':'#c28657'}));
 return {draw,listed,departments,fit,focus,viewOf,view,category}
})();
const plotMap=Chart9.draw;
