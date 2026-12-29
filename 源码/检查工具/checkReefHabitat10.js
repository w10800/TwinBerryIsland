(()=>{
 // Inspect the actual reef the player sees, including hidden roots.
 // Count a branch only when it shares an indexed vertex path to the
 // rock crown and that rock has a buried holdfast.
 const site=ShoreVenues10.byId.get('pearlAquarium10');
 const t=site.info.tanks,failed=[];
 const summary={checks:0,banks:0,high:0,low:0,colonies:0,rooted:0,wetFaces:0,coralFaces:0,
    closedEdges:0,minimumDepth:99,cavities:0,variants:[0,0,0,0],ledges:0,plateFaces:0,samples:0,
    mats:0,chips:0,sockets:0,leastBuried:7,digits:0,active:0,views:0};
 const {min,max,abs,hypot,sign}=Math;
 const check=(v,...why)=>{summary.checks++;if(!v&&failed.length<16)failed.push(why);return !!v};
 const record=()=>({summary,failed});
 const reefs=[...t.banks.map(b=>b.base),t.shelves];
 if(!check(reefs.length===5&&reefs.every(o=>o?.geometry?.attributes?.kindRT&&o.userData?.colonies),'礁体缺少着生数据'))return record();
 const point=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),normal=new T.Vector3();
 const sections=[0,0,0,0];
 for(const m of reefs){
    const g=m.geometry,p=g.attributes.position,kind=g.attributes.kindRT;
    const n=p.count,ix=g.index.array,edges=new Map(),root=new Uint32Array(n);
    const high=m===t.shelves;
    for(let j=0;j<n;j++)root[j]=j;
    const find=i=>{
       while(root[i]!==i){root[i]=root[root[i]];i=root[i]}
       return i
    };
    const unite=(i,j)=>{root[find(i)]=find(j)};
    const edge=(i,j)=>{
       const k=min(i,j)*n+max(i,j);
       edges.set(k,(edges.get(k)||0)+1)
    };
    for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],c=ix[i+2];
       const type=max(kind.getX(a),kind.getX(b),kind.getX(c));
       unite(a,b);unite(b,c);
       if(type>0&&type<4){
          edge(a,b);edge(b,c);edge(c,a);
          summary.coralFaces++;if(type===2)summary.plateFaces++
       }
       point.fromBufferAttribute(p,a);
       v.fromBufferAttribute(p,b).sub(point);w.fromBufferAttribute(p,c).sub(point);
       check(v.cross(w).lengthSq()>1e-17,'退化三角面',m.name,i);
       summary.wetFaces++
    }
    for(const [id,count] of edges){
       check(count===2,'珊瑚边界未闭合',m.name,id,count);summary.closedEdges++
    }
    for(let i=0;i<n;i++){
       point.fromBufferAttribute(p,i);normal.fromBufferAttribute(g.attributes.normal,i);
       const u=abs(point.x),z=abs(point.z),h=point.y;
       check(u>6.18&&u<31.87&&h>0&&z<11.91&&normal.length()>.96,'水槽边界',m.name,i,point.toArray());
       if(high){
          const lane=z>=11.06||u<7.63||u>30.37||(z>4.78&&z<5.17&&h<3.36);
          check(lane&&h<8.4,'洄游带与观鱼镜头',i,point.toArray());
          summary.high=max(summary.high,h);
          const j=+(point.x>0)+2*(point.z>0);sections[j]=max(sections[j],h);
       }else summary.low=max(summary.low,h);
       summary.samples++
    }
    for(const [tip,host,first,last,type] of m.userData.colonies){
       summary.colonies++;summary.variants[type]++;
       check(first<last&&last<=n&&tip<first&&host<tip&&kind.getX(host)===0&&kind.getX(tip)===0,'着生标注',m.name,first);
       let ok=p.getY(host)<.121&&p.getY(tip)>p.getY(host)+.24&&find(host)===find(tip);
       let minDepth=Infinity,maxDepth=-Infinity;
       for(let j=first;j<last;j++){
          const a=kind.getX(j);
          if(a<1||a>3||find(j)!==find(host))ok=false;
          minDepth=min(minDepth,p.getZ(j));
          maxDepth=max(maxDepth,p.getZ(j))
       }
       const d=maxDepth-minDepth;
       summary.minimumDepth=min(summary.minimumDepth,d);
       check(d>.061,'珊瑚薄片',m.name,tip,d);
       if(check(ok,'珊瑚悬空或断枝',m.name,host,first,last))summary.rooted++
    }
    // A shared index at a single point can still look detached. Project
    // rays from the whole first branch ring through the *host mineral*
    // component only. An odd crossing count puts that collar point inside.
    const support=new Uint32Array(n);
    for(let j=0;j<n;j++)support[j]=j;
    const rockRoot=j=>{while(support[j]!==j){support[j]=support[support[j]];j=support[j]}return j};
    const rockTriangles=new Map();
    for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],c=ix[i+2];
       if(kind.getX(a)||kind.getX(b)||kind.getX(c))continue;
       support[rockRoot(a)]=rockRoot(b);support[rockRoot(c)]=rockRoot(b)
    }
    for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],c=ix[i+2];
       if(kind.getX(a)||kind.getX(b)||kind.getX(c))continue;
       const key=rockRoot(b);
       if(!rockTriangles.has(key))rockTriangles.set(key,[]);
       rockTriangles.get(key).push(i)
    }
    const ray=new T.Ray(),hit=new T.Vector3(),vector=new T.Vector3(.167,.926,.337).normalize();
    const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3();
    for(const [tip,host,first,last,type] of m.userData.colonies){
       const faces=rockTriangles.get(rockRoot(host));
       if(!check(!!faces&&rockRoot(host)===rockRoot(tip),'根部不在矿岩上',host))continue;
       let buried=0;
       for(let k=0;k<(type===2?6:7);k++){
          ray.set(point.fromBufferAttribute(p,first+k),vector);
          let crossings=0;
          for(const i of faces){
             p0.fromBufferAttribute(p,ix[i]);p1.fromBufferAttribute(p,ix[i+1]);p2.fromBufferAttribute(p,ix[i+2]);
             if(ray.intersectTriangle(p0,p1,p2,false,hit))crossings++
          }
          buried+=crossings%2
       }
       if(check(buried>=2,'根圈未嵌入礁体',m.name,tip,buried))summary.sockets++;
       summary.leastBuried=min(summary.leastBuried,buried)
    }
    if(!high)summary.banks++
 }
 const eye=site.at(0,0,0);
 site.root.updateWorldMatrix(true,true);
 for(const c of t.caves){
    const dir=new T.Vector3(0,0,sign(c.z));
    const origin=new T.Vector3(c.x,.631,c.z-dir.z*1.495).add(eye);
    const hit=new T.Raycaster(origin,dir,.003,2.99).intersectObjects(reefs,false);
    check(!hit.length,'低位岩窗被堵',c.x,c.z,hit[0]?.distance);summary.cavities++
 }
 for(let h of sections)if(check(h>4.51,'缺少完整立礁',h))summary.ledges++;
 const bio=t.fingers;
 if(check(bio?.front?.isInstancedMesh&&bio.survey?.length>0,'近景侧芽批次')){
    const {front,survey,refresh}=bio;
    const matrix=new T.Matrix4(),bud=front.geometry.attributes.position;
    for(let i=0;i<survey.length;i+=19){
       matrix.fromArray(survey,i);
       for(let j=0;j<bud.count;j++){
          point.fromBufferAttribute(bud,j).applyMatrix4(matrix);
          const x=abs(point.x),z=abs(point.z),y=point.y;
          const safe=(y<=1.64&&z>4.9&&z<11.56)||(y<3.36&&z>4.78&&z<5.17)||
             z>=11.06||x<7.63||x>30.37;
          check(x>6.45&&x<31.55&&z<11.894&&y>.15&&y<3.36&&safe,'侧芽进入通道',i,j,x,y,z)
       }
       summary.digits++
    }
    try{
       for(const side of [-1,1])for(const z of [-4,-2,0,2,4,13])for(let i=0;i<=86;i++){
          refresh({position:site.at(side*(6+.3*i),1.61,z)},2,true);
          summary.active=max(summary.active,front.count);
          summary.views++
       }
       check(summary.digits>2800&&summary.active>110&&summary.active<front.instanceMatrix.count,'视野容量',summary.active);
       refresh({position:site.at(0,28,0)},2,true);
       check(!front.visible&&!front.count,'远景残留')
    }finally{refresh(cam,2,true)}
 }
 // QuayLight10 applies TownLight10.glaze to all three batches. Its
 // cloned material preserves the source hook, but not object identity.
 // Inspect the shader bound at each actual surface, including unloaded
 // Forms10 slots, whose geometry is empty until the camera approaches.
 const collection=ReefFinish10(),source=T.ShaderLib.phong;
 summary.bindings=0;summary.litBindings=0;
 for(const [key,slot,repeat,layers] of [
    ['floor',0,.87,[site.main,site.distant]],
    ['fascia',2,.537,[site.main,site.close]],
    ['counter',1,1.187,[site.main,site.close]]
 ]){
    let valid=0;
    for(const group of layers){
       const target=collection[key];
       const mesh=group.children.find(o=>o.isMesh&&o.name.endsWith(' · '+target.name));
       const m=mesh?.material;
       if(!check(m?.isMeshPhongMaterial&&m!==R8.travertine&&m.vertexColors&&
          m.customProgramCacheKey().includes('reef-satin-10'),'材料缺失',key,group.name,m?.name))continue;
       const sh={uniforms:{},vertexShader:source.vertexShader,fragmentShader:source.fragmentShader};
       m.onBeforeCompile(sh,ren);
       const detail=sh.uniforms.detailRT?.value;
       if(!check(sh.uniforms.chipFieldRT?.value===collection.sheet&&detail?.x===slot&&detail.y===repeat&&
          sh.vertexShader.includes('inlayRT=position')&&sh.fragmentShader.includes('texture2D(chipFieldRT')&&
          sh.fragmentShader.includes('diffuseColor.rgb=bodyRT;'),'材质着色器或纹理通道缺失',key,group.name))continue;
       if(m.customProgramCacheKey().includes('/townLit/')){
          if(!check(sh.uniforms.lanternMix10===nightMix&&
             sh.vertexShader.includes('shopPos10=position')&&sh.fragmentShader.includes('env10=lanternMix10'),
             '岸街灯光被覆盖',key,group.name))continue;
          summary.litBindings++
       }
       valid++;summary.bindings++
    }
    if(valid===layers.length)summary.mats++
 }
 const chip=collection.sheet.image;
 for(let j=3;j<chip.data.length;j+=4)if(chip.data[j]>.5*255)summary.chips++;
 check(summary.chips>1500&&summary.chips<24000&&chip.width===256,'贝砂分布',summary.chips);
 check(summary.cavities===8&&summary.colonies>150&&summary.variants.every(c=>c>14)&&summary.rooted===summary.colonies&&
    summary.low<=1.64&&summary.coralFaces>25000&&summary.plateFaces>5000&&summary.ledges===4,'展区规模',summary);
 return record()
})()
