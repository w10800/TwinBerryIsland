function probe104(){
 const before=state.time;
 state.time=17;
 const K=Karst10,s=K.start(0);
 Object.assign(s,{mode:1,d:301,hold:1,pan:-.43,tilt:.18});s.tick(0);s.lens();s.cast(17);
 const gr=K.graphics;gr.render(true,301,1);
 const result=[];
 for(const [x,y] of [[671,288],[681,300],[682,263],[650,298],[690,298],[697,301],[674,310],[682,289]]){
    const ray=new T.Raycaster();ray.setFromCamera({x:x/448-1,y:1-y/252},cam);
    const hit=ray.intersectObjects(gr.panels.flatMap(p=>p.formation?[p.modelled,p.formation.obj,p.sheet]:[p.modelled,p.sheet]),false);
    result.push({x,y,hit:hit.slice(0,2).map(r=>[r.object.name,r.object.parent.visible,+r.distance.toFixed(2),r.point.toArray().map(x=>+x.toFixed(2))])})
 }
 Trips.leave();state.time=before;return result
}
