// Both tidal passages are open to the sea. The static datum keeps the
// docks, the riverboat, the banks and the island survey in the same frame.
// The two mouths exchange water in both directions over an island day.
// Phase, streaks, paddle resistance and the gauges use the same clock.
const EstuaryFlow10=(()=>{
 const {abs,hypot,cos,sin,floor,min,max,round}=Math;
 const S=R8.smooth,size=2048;
 const bytes=new Uint8Array(size*2*4);
 const phase={value:new T.Vector4(0,0,0,0)};
 const rotation=hypot(349,473),ux=-349/rotation,uz=473/rotation;
 const charts=[
   {name:'澜江',x:16,z:-1380,ax:1,az:0,length:8656,path:Province.pearl10.axis,width:1.52},
   {name:'晴川',x:1165,z:-476,ax:ux,az:uz,length:rotation,path:Province.rings.canal10.axis,width:.181}
 ];
 // One texel stores the full centre offset in 16 bits, channel radius
 // normal to the tangent, and centreline heading. UVs stay continuous at
 // the island breaks. Water in a garden pond cannot follow the channel.
 for(const [k,c]of charts.entries()){
    const {x,z,ax,az,path,length}=c;
    const knots=path.map(p=>[(p.x-x)*ax+(p.z-z)*az,-(p.x-x)*az+(p.z-z)*ax,p.r||(p.s-p.n)*.5]);
    let i=1;
    for(let j=0;j<size;j++){
       const u=length*j/(size-1);
       while(i<knots.length-1&&knots[i][0]<u)i++;
       const [a,b,w]=knots[i-1],[e,f,g]=knots[i],l=max(.001,e-a);
       const t=clamp((u-a)/l,0,1),slope=(f-b)/l;
       const centre=clamp(round(32768+32*(b+(f-b)*t)),0,65535);
       const width=(w+t*(g-w))*(k?1:1/sqrt(1+slope*slope));
       const index=(size*k+j)*4;
       bytes[index]=centre>>8;bytes[index+1]=centre&255;
       bytes[index+2]=clamp(round(width/c.width),1,255);
       bytes[index+3]=clamp(round(128+Math.atan(slope)*80),0,255)
    }
 }
 const atlas=new T.DataTexture(bytes,size,2);
 atlas.minFilter=atlas.magFilter=T.LinearFilter;
 atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;atlas.needsUpdate=true;
 const uniforms={estuaryData10:{value:atlas},tidalMotion10:phase};
 const day=m=>m*TAU/720-.619;
 function flow(x,z,minutes=IslandClock.visual){
    const k=z>-548&&z<64&&x>767&&x<1225?1:z< -712&&z> -2133&&x>16&&x<8672?0:-1;
    if(k<0)return null;
    const c=charts[k],dx=x-c.x,dz=z-c.z,u=dx*c.ax+dz*c.az;
    if(u<0||u>c.length)return null;
    const s=u/c.length*(size-1),i=min(size-2,floor(s)),f=s-i,p=(i+k*size)*4;
    const val=j=>bytes[p+j]+f*(bytes[p+j+4]-bytes[p+j]);
    const across=dz*c.ax-dx*c.az,side=(val(0)*256+val(1)-32768)/32;
    const theta=(val(3)-128)/80,cs=cos(theta),sn=sin(theta);
    const offset=(across-side)*cs,radius=val(2)*c.width;
    if(abs(offset)>radius+(k?1.37:12))return null;
    const A=day(minutes)-(k?1.218:0),level=sin(A),t=cos(A);
    const envelope=min(1,min(u,c.length-u)/(k?24:154));
    const onAxis=1-.604*S(.4,1.01,abs(offset)/max(.1,radius));
    const main=clamp((k?18:113)/radius,.56,1.24);
    const velocity=t*main*onAxis*envelope*(k?.472:.791);
    const vx=(c.ax*cs-c.az*sn)*velocity,vz=(c.az*cs+c.ax*sn)*velocity;
    return {name:c.name,k,vx,vz,velocity,radius,offset,level,phase:t}
 }
 function gauge(k){
    const a=day(IslandClock.visual)-(k?1.218:0);
    const dir=cos(a),moving=abs(dir)>.086;
    const text=moving?(dir>0?'涨潮':'落潮'):(sin(a)>0?'满潮转流':'低潮转流');
    return (k?'晴川':'澜江')+' · '+text+(moving?'，潮流向'+(k?(dir>0?'南湾':'北湾'):(dir>0?'东口':'西口')):'，水流较缓')
 }
 let last=-1,pearl=0,canal=0;
 function update(clock){
    const dt=last<0?0:clamp(clock-last,0,.11);last=clock;
    const a=day(IslandClock.visual),p=cos(a),q=cos(a-1.218);
    pearl=(pearl+dt*.791*p+256)%256;canal=(canal+dt*.472*q+256)%256;
    phase.value.set(pearl,canal,p,q)
 }
 // Cross-basin translation is never applied to a moored boat or a board
 // under braking. Keep the published 44 m/s limit and swept collision.
 function load(x,z,dx,dz,speed,kayak){
    if(speed<.05||abs(dx)+abs(dz)<.002)return 1;
    const t=flow(x,z);if(!t||coast(x,z)<1.84)return 1;
    const dot=(dx*t.vx+dz*t.vz)/max(.001,hypot(dx,dz));
    return clamp(1+dot*(kayak?.84:.61)/max(4.4,speed),.847,min(1.13,44/speed))
 }
 const code=`
 uniform vec4 tidalMotion10;
 uniform sampler2D estuaryData10;
 // XY run along and across the swept watercourse. Z is local influence,
 // W is signed flow. Both fade well before the open sea.
 vec4 reach10(vec2 p){
    bool shortPass=p.y>-548.&&p.y<64.&&p.x>767.&&p.x<1225.;
    if(!shortPass&&(p.y>=-712.||p.y<=-2133.||p.x<=16.||p.x>=8672.))return vec4(0.);
    vec2 line=shortPass?vec2(-349.,473.):vec2(8656.,0.);
    float len=length(line);line/=len;
    vec2 rel=p-(shortPass?vec2(1165.,-476.):vec2(16.,-1380.));
    vec2 st=vec2(dot(rel,line),dot(rel,vec2(-line.y,line.x)));
    if(st.x<=0.||st.x>=len)return vec4(0.);
    vec4 q=texture2D(estuaryData10,vec2((.5+2047.*st.x/len)/2048.,shortPass?.75:.25))*255.;
    float lateral=(q.x*256.+q.y-32768.)/32.;
    float across=(st.y-lateral)*cos((q.a-128.)/80.);
    float r=q.b*(shortPass?.181:1.52);
    float side=1.-smoothstep(max(1.,r*.817),r+(shortPass?2.:18.),abs(across));
    float mixEdge=smoothstep(0.,shortPass?24.:154.,min(st.x,len-st.x));
    float speed=shortPass?tidalMotion10.w:tidalMotion10.z;
    float distanceMoved=shortPass?tidalMotion10.y:tidalMotion10.x;
    return vec4(st.x-distanceMoved,across,side*mixEdge,speed);
 }`;
 return {flow,gauge,load,update,code,uniforms}
})();
partial9.tide10=EstuaryFlow10;
