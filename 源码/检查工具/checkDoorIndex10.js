(()=>{
 const result={towns:0,doors:0,mirrored:0,arrivals:0,openings:0,negativeTests:0,errors:[]};
 const fail=(...e)=>{if(result.errors.length<20)result.errors.push(e)};
 const snapshot={p:{...P},spot:customSpot,nav:state.nav,seat:state.seat,peer:state.peer};
 const entries=()=>Array.from(document.querySelectorAll('.outingRows button'));
 const gallery=[104,270,732,368,123,31,325];
 try{
    clearKeys();state.peer=null;
    for(const q of Boroughs10.areas){
       Boroughs10.guide(q);
       const locator=entries().find(b=>b.querySelector('b').textContent==='按门牌找店');
       if(!locator){fail(q.id,'没有沿街门牌');closeSheet();continue}
       locator.click();
       const rows=entries(),buildings=q.buildings.slice().sort((a,b)=>a.no-b.no);
       if(rows.length!==buildings.length+1)fail(q.id,'街坊数量',rows.length);
       const seen=new Set();result.towns++;
       for(const [j,b]of buildings.entries()){
          const street=String(b.no).padStart(2,'0')+' 号　'+b.name;
          if(seen.has(b.no)||rows[j].querySelector('b')?.textContent!==street)fail(q.id,street,'门牌');
          seen.add(b.no);result.doors++;if(b.hand<0)result.mirrored++;
          customSpot={id:'pin',x:b.entry.x,z:b.entry.z,level:b.entry.y,yaw:-b.a};
          for(const seat of [0,1]){
             const p=warpSite('pin',seat);
             if(!p||hypot(p.x-b.entry.x,p.z-b.entry.z)>1.84||abs(p.y-b.entry.y)>.142||
                blocked(p.x,p.z,p.y)||abs(p.yaw+b.a)>.001)fail(q.id,street,'入口偏移',seat,p);
             result.arrivals++
          }
       }
       rows[buildings.length]?.click();
       if(!entries().some(b=>b.querySelector('b').textContent==='按门牌找店'))fail(q.id,'不能返回');
       closeSheet();
       // Clearance can leave gaps. No retired number is silently reassigned.
       for(let i=1;i<Math.max(...seen);i++)if(!seen.has(i)&&Boroughs10.visitNumber(q.id,String(i)))fail(q.id,i,'旧门牌误入其他建筑');
       const first=buildings[0];
       Boroughs10.directory(q);
       entries()[0].click();
       if(state.modal||hypot(P.x-first.entry.x,P.z-first.entry.z)>1.84)fail(q.id,'菜单落点');
       for(const b of buildings.filter(b=>b===first||b===buildings.at(-1)||gallery.includes(b.index))){
          for(let n of [0,1]){
             state.seat=n;
             if(!Boroughs10.visitNumber(q.id,String(b.no))||abs(P.yaw+b.a)>.002||blocked(P.x,P.z,P.y)||
               abs(P.y-b.entry.y)>.142||hypot(P.x-b.entry.x,P.z-b.entry.z)>1.84)fail(q.id,b.no,'图鉴门牌',n);
             result.openings++
          }
       }
       const a={...P};
       for(const code of ['0','-1','1e2','1.2','001',' ','1&n=2',String(1+Math.max(...buildings.map(b=>b.no))),'9999']){
         if(Boroughs10.visitNumber(q.id,code)||P.x!==a.x||P.z!==a.z||P.y!==a.y)fail(q.id,code,'无效门牌');
         result.negativeTests++
       }
       if(Boroughs10.visitNumber('start','1'))fail('街区外分派')
    }
 }finally{
    if(state.modal)closeSheet();
    state.peer=snapshot.peer;state.seat=snapshot.seat;state.nav=snapshot.nav;
    customSpot=snapshot.spot;Object.assign(P,snapshot.p);optics.reset();clearKeys()
 }
 return result
})()
