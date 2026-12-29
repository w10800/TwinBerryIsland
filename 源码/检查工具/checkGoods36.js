(()=>{
 // Synchronous districts.cjs expression. No purchase, move, or save.
 const failed=[],summary={subjects:0,products:0,labels:0,triangles:{},heights:{}};
 const test=(ok,...args)=>{if(!ok&&failed.length<16)failed.push(args)};
 const S=Shopfront10;
 const dims={kit:[.40174716711,.254,34,1],soap:[.29294946790,.271,55,2]};
 const at=(id,key)=>{
   const table=S.tables.get(id);
   test(!!table,'counter',id);
   if(!table)return null;
   const v=S.materialize(table).find(t=>t.key===key);
   test(v?.label&&v.tagW>.089&&v.tagW<=.10,'tag',id,key);
   if(v)summary.labels++;
   return v
 };
 for(const [key,[height,radius,price,parts]]of Object.entries(dims)){
    const item=S.product(key);
    const group=key==='kit'?'tideShop_2_2_counter':'tideShop_1_3_counter';
    const sale=at(group,key),mast=at('arcShopsail10F1Gear',key);
    if(sale)test(Math.abs(sale.y-sale.table.y-1.046)<.00001,'till',key);
    if(mast)test(Math.abs(mast.y-mast.table.y-.661)<.00001,'mast',key);
    test(civicSpec.items[key].price===price,'price',key);
    test(Math.abs(item.height-height)<.000001&&item.detail.length===parts,'model',key);
    let tris=0,foot=3,hi=0,r=0,tangent=0;
    for(const {g,m} of item.detail){
       const a=g.attributes,p=a.position;
       const t=a.tangent,n=a.normal,uv=a.uv;
       test(uv?.count===p.count&&t?.count===p.count&&t.itemSize===4,'UV / tangent',key);
       test(n?.count===p.count&&a.color?.count===p.count,'normal / self-shade',key);
       if(!n||!uv||!t)continue;
       if(!m.transparent)test(m.isMeshStandardMaterial&&m.map?.colorSpace===T.SRGBColorSpace&&
          m.normalMap?.colorSpace===T.NoColorSpace&&m.roughnessMap?.colorSpace===T.NoColorSpace&&
          m.metalnessMap===m.roughnessMap,'PBR maps',key);
       else test(key==='soap'&&m.side===T.FrontSide&&!m.depthWrite,'glass');
       tris+=g.index.count/3;
       test(g.index.array.every(i=>i<p.count),'indices',key);
       for(let i=0;i<p.count;i++){
          foot=Math.min(foot,p.getY(i));hi=Math.max(hi,p.getY(i));r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)));
          tangent=Math.max(tangent,Math.abs(n.getX(i)*t.getX(i)+n.getY(i)*t.getY(i)+n.getZ(i)*t.getZ(i)));
          test(Math.abs(t.getW(i))===1&&uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1,'UV / sign',key,i)
       }
    }
    test(tangent<.023&&foot>=-1e-6&&foot<1e-6&&Math.abs(hi-height)<1e-6&&r<=radius,'size or tangent',key,hi,r,tangent);
    test(tris>600&&tris<=3000,'triangle budget',key,tris);
    summary.triangles[key]=tris;summary.heights[key]=hi;summary.subjects++
 }
 summary.products=Object.keys(civicSpec.items).length;
 test(summary.products===32,'stock',summary.products);
 return {summary,failed}
})()
