(()=>{
 let cases=0,ob={},worst=19;
 for(let [n,v]of Ridge.runs.entries())for(let d=0;d<v.len;d+=.126)
 for(let k of [-1.55,-1.31,-.66,0,.66,1.31,1.55]){
   let p=Tracks.iso(v,d,k);
   let r=Cladding.body(p.x,p.z,p.y+.116,3.055);
   let head=Cladding.headroom(p.x,p.z,p.y+.011,1.9)-p.y;
   if(head<worst)worst=head;
   if(r){
      let idx=Math.floor(d/4),key=n+' '+idx;
      let entry=ob[key]||{count:0,at:[p.x,p.y,p.z].map(x=>+x.toFixed(2)),lo:Cladding.headroom(p.x,p.z,-116,0),hi:Cladding.top(p.x,p.z)};
      entry.count++;ob[key]=entry
   }
   cases++
 }
 return JSON.stringify({cases,bad:Object.values(ob),worst})
})()
