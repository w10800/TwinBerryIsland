// Match preview.js exactly. Each point is generated in the host ctx.at
// frame after the GalleriaPlan10 reservation, never translated a second time.
{
 const all={},high={},anchors={},fail=[];
 for(const site of places)anchors[site.q.key]=site.at(0,0,0).toArray();
 for(const [label,sets] of [['',collections],['-detail',details]])for(const [region,rows] of Object.entries(sets)){
   const poses={};
   for(const [key,n,view,x1,z1,x2,z2,y1=1.61,y2=1.31] of rows){
      const r=A.index.get('city'+region+'_twin-'+key).levels[n-1];
      const kind={Office:'office',Device:'study',Lunch:'restaurant',Exhibit:'exhibit',Dining:'table'}[view];
      let x=x1,z=z1,X=x2,Z=z2;
      if(kind){
         const p=r.points.find(q=>q.kind===kind);
         x=p.x-r.x+(x1||0);z=p.z-r.z+(z1||0);X=p.tx??p.x-r.x;Z=p.tz??(p.z-r.z+1.11)
      }
      const id=region+key+n+view,eye=[r.x+x,r.y+y1,r.z+z];
      const pos=poses[id]=all[id]={camAt:eye,look:[r.x+X,r.y+y2,r.z+Z],angle:68,minute:865,pose:[eye[0],eye[2],0,-.1,r.y]};
      if(label===''){
         const name='high_'+id;
         high[name]={id:name,eye,look:poses[id].look,pose:poses[id].pose,fov:68,minute:865,quality:'high'}
      }
      if(!eye.concat(pos.look).every(Number.isFinite)||solidAtFoot(eye[0],eye[2],r.y,.302,1.82,false)||!cameraClear(...eye,.082)||abs(surfaceAt(eye[0],eye[2],r.y)-r.y)>.04)fail.push(id)
   }
   write(region+label+'-poses',poses)
 }
 write('poses',all);write('high38',high);
 write('centres104',{anchors,fail});console.log('corrected cameras',Object.keys(all).length,fail)
 if(fail.length)throw Error('camera coordinates failed')
}
