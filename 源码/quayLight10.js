// Low-angle evening light on the riverside and the terraced town. Each
// island, waterfront and hillside has one batch for pools of warm light,
// one for lights seen at eye level and a narrow strip along the walk.
// No additional light, shadow camera or off-screen render.
const QuayLight10=(()=>{
 'use strict';
 const districts=[];
 function circuit(name){
    const points=[],pavement=[],dye=[],uv=[],indices=[],ribbons=[],shades=[];
    const pool=(x,y,z,r,s,intensity=.31,cool=false,a=0)=>{
       const b=pavement.length/3,c=cos(a),h=sin(a);
       const tint=cool?[.368,.723,1]:[1,.578,.218];
       for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          pavement.push(x+c*r*u+h*s*v,y,z+c*s*v-h*r*u);
          uv.push(u,v);for(const t of tint)dye.push(t*intensity)
       }
       indices.push(b,b+1,b+2,b,b+2,b+3)
    };
    const bead=(x,y,z)=>points.push(x,y,z);
    function line(p,q,cold,power){
       for(const u of [p,q]){
          ribbons.push(u[0],u[1],u[2]);
          if(cold)shades.push(.33*power,.721*power,power);
          else shades.push(power,.615*power,.216*power)
       }
    }
    function end(){
       const holder=R8.group(name,scene);
       function attr(g,key,v,stride=3){g.setAttribute(key,new T.Float32BufferAttribute(v,stride))}
       const pts=new T.BufferGeometry();attr(pts,'position',points);
       const lamps=new T.Points(pts,Boroughs10.lightMaterial);
       lamps.name='壁灯透镜';lamps.renderOrder=6;holder.add(lamps);
       const floor=new T.BufferGeometry();attr(floor,'position',pavement);attr(floor,'lightTone',dye);
       attr(floor,'uv',uv,2);floor.setIndex(indices);
       const glow=new T.Mesh(floor,TownLight10.lit);glow.renderOrder=4;holder.add(glow);
       const wire=new T.BufferGeometry();attr(wire,'position',ribbons);attr(wire,'color',shades);
       const strip=new T.LineSegments(wire,rim);strip.renderOrder=5;holder.add(strip);
       const box=wire.boundingSphere||((wire.computeBoundingSphere()),wire.boundingSphere);
       districts.push({holder,x:box.center.x,z:box.center.z,r:box.radius+2190})
    }
    return {pool,bead,line,end}
 }
 const rim=new T.ShaderMaterial({
    uniforms:{evening:nightMix,late:midnight9},transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
    vertexShader:`uniform float evening,late; varying vec3 tint;
       void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          float power=evening*(.267+.461*late);
          tint=color*power*(1.-smoothstep(865.,2350.,-eye.z));
          gl_Position=projectionMatrix*eye;
       }`,
    fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}`
 });
 const river=circuit('澜江 · 岸街'),jade=circuit('流晶 · 临湖山径'),isles=circuit('双洲 · 步桥');
 for(const p of ShoreVenues10.places){
    for(const g of [p.main,p.close,p.distant]){
       // Architectural display shaders and the glass tower already have
       // dusk profiles. Only decorate the static Phong finishes.
       g.traverse(o=>{
          if(o.material&&!o.material.userData?.islandLight&&!o.material.emissive?.getHex())
             TownLight10.glaze(o,0)
       })
    }
    const b=p.lot,d=b.d/2,circuit=b.id.startsWith('jw')?jade:b.bank?river:isles;
    const entry=b.at(0,.059,d-.39);
    circuit.pool(entry.x,entry.y,entry.z,5.894,4.16,.414,false,b.a);
    for(const k of [-1,1]){
       const edge=b.at(k*(b.w*.406),.728,d-1.06);
       Skyline9.lamp(edge.x,edge.y,edge.z,.559,b.bank==='N'?.605:.149,1.034)
    }
 }
 for(const p of [...PearlBanks10.lights,...EstuaryTown10.lights]){
    river.bead(p.x,p.y+p.h*.879,p.z);river.pool(p.x,p.y+.104,p.z,5.4,4.63,.337)
 }
 for(const p of EstuaryTown10.rooms){
    river.pool(p.x,p.y+.081,p.z,p.w*.849,2.366,.262,false,p.a)
 }
 for(const a of EstuaryTown10.ramps)for(let i=1;i<a.path.length;i++){
    const p=a.path[i-1],q=a.path[i];
    for(const e of [-1,1]){
       const edge=t=>[t.x,t.y+.074,t.z+e*(EstuaryTown10.U-.141)];
       river.line(edge(p),edge(q),e>0,.941)
    }
 }
 for(const bank of [...PearlBanks10.banks,EstuaryTown10.bank]){
    const side=bank.e;
    const toe=p=>[p.x,p.ly-.148,p.lz-side*(bank.LW+.081)];
    const top=p=>[p.x,p.uy+.048,p.uz-side*(bank.UW-.191)];
    const rows=bank.rows;
    for(let j=1;j<rows.length;j++){
       const p=rows[j-1],q=rows[j];
       river.line(toe(p),toe(q),side<0,1.086);
       river.line(top(p),top(q),false,.487)
    }
 }
 for(const [x,y,z] of JadeWest10.lamps)jade.bead(x,y,z);
 for(const r of JadeWest10.roads){
    for(let i=1;i<r.pts.length;i++){
       const a=r.pts[i-1],b=r.pts[i],edge=(p,k)=>[p.x+p.dz*k*(p.w-.41),p.y+.092,p.z-p.dx*k*(p.w-.41)];
       if(i%11===0)jade.pool(a.x,a.y+.107,a.z,4.43,5.76,.15);
       for(const k of [-1,1])jade.line(edge(a,k),edge(b,k),false,.365)
    }
 }
 for(const [x,y,z] of PearlParks10.lights)isles.bead(x,y,z);
 for(const w of PearlParks10.walks){
    const ps=w.points;
    const edge=(p,k)=>[p.x+p.nx*k*(w.width*.5-.152),p.y+.058,p.z+p.nz*k*(w.width*.5-.152)];
    for(let i=1;i<ps.length;i++){
       const p=ps[i-1],q=ps[i];
       if(i%9===1)isles.pool(p.x,p.y+.096,p.z,4.12,4.12,.236,w.bridge);
       isles.line(edge(p,1),edge(q,1),w.bridge,w.bridge?.972:.778);
       if(w.bridge)isles.line(edge(p,-1),edge(q,-1),false,.718)
    }
 }
 for(const d of [river,jade,isles])d.end();
 detailCallbacks.push(camera=>{
    const eye=camera.position;
    for(const p of districts)p.holder.visible=nightMix.value>.012&&(p.x-eye.x)**2+(p.z-eye.z)**2<p.r*p.r
 });
 return {districts}
})();
