(()=>{
 // Check both faces of every strip, plus real surface samples in world
 // coordinates. A rendered fillet must have a floor where the feet land.
 const out={courts:0,addresses:0,sides:0,corners:0,panes:0,probes:0,aprons:0,lights:0,checks:0,errors:[]};
 const test=(ok,...msg)=>{out.checks++;if(!ok&&out.errors.length<18)out.errors.push(msg)};
 const cross=(a,b,c)=>(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
 const plans=CitySquares10.all.filter(s=>s.type!=='ravine');
 for(const site of plans){
    const {type,variant,at,id}=site;out.courts++;
    for(const offset of type==='twin'&&site.q.eastCourt?[0,84]:[0]){
       let count=0;
       const skin=()=>(a,b,c,d)=>{
          for(let [p,q,r]of [[a,b,c],[a,c,d]]){
             const dot=cross(p,q,r);
             test(dot>.00001,'地面折返',id,offset,p,q,r,dot);
             for(let point of [p,[(p[0]+q[0]+r[0])/3,0,(p[2]+q[2]+r[2])/3]]){
                const {x,y,z}=at(...point);
                const top=Skins10.support(x,z,y+.005,.001,-Infinity);
                test(abs(y-top)<.004,'地面缺角',id,point,top-y);
                out.corners++
             }
             count++
          }
       };
       // Share the actual shape without constructing an extra mesh or
       // touching the real broad-phase tables.
       const sink={panel(){}};
       plazaEdges10({type,variant,offset,skin,box(){},reuse:true,m:sink,far:sink});
       test(count>61,'缺失收边',id,count);
       out.sides+=count;
       const end=site.q.sz*.5-9.728;
       for(let k=0;k<=18;k++){
          const z=23.65+(end-23.65)*k/18;
          for(let side of [0,3.39,-3.39]){
             const p=at(offset+side,0,z);
             const ground=surfaceAt(p.x,p.z,p.y);
             test(abs(ground-p.y)<.055,'入口标高',id,offset,z,side,ground-p.y);
             out.aprons++
          }
       }
    }
 }
 const uniforms=globalField.uniforms,v=uniforms.fieldOrigin10.value,slot=uniforms.fieldSlot10.value;
 const select=(x,y,z)=>globalField.select({position:{x,y,z}});
 const anchor=new Set(),regions=new Set();
 try{
    select(0,6,0);
    const core=uniforms.irradianceCache.value;
    test(core.image?.width===fieldCache.width&&core.image?.height===fieldCache.height,'主光照页');
    for(const [id,x,y,z,u,w,east]of courtCache.anchors){
       const place=plans.find(s=>s.id===id);
       test(!!place&&place.x===x&&place.z===z&&abs(place.y-y)<.0001,'光照锚点',id);
       test(!anchor.has(id),'重复锚点',id);anchor.add(id);
       for(const d of east?[0,east]:[0]){
          select(x+d,y+2,z);
          test(v.w===1&&v.x===x&&v.z===z&&abs(v.y-y+1.61)<.0001,'近景光照',id);
          test(slot.x===u&&slot.y===w&&slot.z===east&&slot.w===courtCache.height,'局部映射',id);
          const tex=uniforms.irradianceCache.value;
          test(tex!==core&&tex.image?.height===courtCache.height&&tex.image?.width===courtCache.width,'城区光照页',id);
          const data=uniforms.thermalGrid.value.image.data;
          const j=4*((Math.floor((u+d)/8)+128)+(Math.floor(w/8)+128)*256);
          const layer=data[j]+256*data[j+1]-1;
          test(layer>=0&&layer+data[j+3]<=courtCache.width*courtCache.height/441&&data[j+3]>=20,'探针范围',id,layer);
          const key=u+'/'+w+'/'+d;
          test(!regions.has(key),'重复域',id);regions.add(key);
          out.lights++
       }
       select(x,y+7,z+310);test(v.w>0&&v.w<1,'远近过渡',id,v.w);
       select(x,y+7,z+398);test(v.w===0&&uniforms.irradianceCache.value===core,'远景复原',id,v.w);
       out.addresses++
    }
 }finally{globalField.select(cam)}
 const occupied=new Set();
 for(const b of Veranda10.courts){
    const tile=b.probe.value;
    test([b.x,b.z,b.low,b.high,tile.x,tile.y,tile.z,tile.w].every(Number.isFinite)&&tile.x>=0&&tile.y>=0&&tile.z>=23&&b.low<b.high,'外窗环境缺失',b.key);
    const id=tile.x+' '+tile.y;
    test(!occupied.has(id),'外窗环境重叠',b.key);occupied.add(id);out.probes++
 }
 scene.traverse(o=>{
   const m=o.material;
   if(!m?.userData?.glassCourt)return;
   test(m.transparent&&!m.depthWrite&&m.forceSinglePass&&m.side===T.DoubleSide,'外窗深度与双面',o.name);
   out.panes++
 });
 test(out.probes===105&&out.panes>90,'窗数',out.probes,out.panes);
 test(out.addresses===14&&out.lights===18,'城区外场',out.addresses,out.lights);
 return out
})()
