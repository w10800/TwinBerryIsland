(()=>{
 const out={failed:[],sites:0,views:0,links:0,smallest:1e3};
 const fail=(...m)=>{if(out.failed.length<30)out.failed.push(m)};
 if(state.modal||Trips.active||state.joined)return {failed:['需在离线单机地图核验']};
 const old={...P},id=selID;
 try{
   showMap();
   const q=Chart9.view,atlas=$('atlas');
   const bounds=atlas.getBoundingClientRect();
   for(const [zone,n] of [['wild',29],['birds',21]]){
   document.querySelector('[data-zone='+zone+']').click();
     const labels=Chart9.listed();
     if(new Set(labels).size!==n)fail('活动总数',labels.length);
     for(let s of labels){
        selID=s;
        Chart9.fit(zone);Chart9.draw(atlas,true);out.views++;
        if(q.pins.length!==n)fail(s,'覆盖数',q.pins.length);
        for(const [i,a] of q.pins.entries()){
           if(!labels.includes(a.id)||!a.wild)fail(s,'活动归类',a.id);
           if(!(a.u>0&&a.v>0&&a.u<atlas.width&&a.v<atlas.height))fail(s,'地图范围',a.id);
           const x=bounds.left+a.u/atlas.width*bounds.width,y=bounds.top+a.v/atlas.height*bounds.height;
           if(document.elementFromPoint(x,y)!==atlas)fail(s,'遮盖',a.id,x,y);
           for(let j=0;j<i;j++){
              const b=q.pins[j],d=hypot(a.u-b.u,a.v-b.v);
              out.smallest=min(out.smallest,d);
              if(d<max(a.w,b.w)*1.91)fail(s,'重叠',a.id,b.id,d)
           }
           out.links++
        }
        const button=document.querySelector('[data-place="'+s+'"]');
        button.click();
        const p=bySpot(s);
        if(q.width>600||hypot(q.x-p.x,q.z-p.z)>.2||$('tryHere').hidden||$('goal').firstChild.textContent!==p.name)
           fail('入口',s,q.width,q.x,q.z,p.x,p.z);
        out.sites++
     }
   }
 }finally{closeSheet();selID=id;Object.assign(P,old)}
 out.smallest=+out.smallest.toFixed(2);return out
})()
