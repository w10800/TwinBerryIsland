// 城际站候车。号码牌、排椅、发车倒计时和上车动作使用同一个车站对象。
// A chair can move along the curb to clear a doorway. The bus still berths at
// the timetable's surveyed stop. Never teleport a waiting passenger to it.
const Platform104=(()=>{
 'use strict';
 const places=[],sections=new Map(),lerp=R8.lerp;
 function sameStop(a,p){
    const rows=sections.get(a.index);
    return rows&&abs(p.y-a.y)<.46&&rows.some(r=>hypot(r.front.x-p.x,r.front.z-p.z)<1.345)
 }
 function seatFree(q){
    const peer=state.peer;
    return !peer||abs(peer.y-q.anchor.y)>.751||hypot(peer.x-q.anchor.x,peer.z-q.anchor.z)>.485
 }
 function standAt(q){
    const p=q.front;
    const here=safeSite(p.x,p.z,p.y,false,0,null);
    if(here)return {...p,...here};
    // A second passenger may already be in the aisle. Move parallel to
    // the coach, never behind the glass or into its running lane.
    for(const u of [.671,-.671,1.344,-1.344]){
       const d=q.s.a.at(q.d+u,Boulevard10.section.walk);
       const site=safeSite(d.x,d.z,d.y,false,0,null);
       if(site)return {...p,...site}
    }
    return {...p,...Liner100.landing(q.s.a)}
 }
 function enter(q){
    const {a,yaw:rotation}=q.s,seat=state.seat,sign=q.yaw;
    if(!seatFree(q)){toast('这个座位已有人，可以坐旁边的椅子。');return false}
    const title=a.line.code+' · '+a.q.name;
    const trip={title,kind:'curbSeat104',pad:true,rest104:true,exit:()=>standAt(q),chair:q};
    let outside=false;
    trip.buttons=[['KeyE','起身',()=>Trips.leave(true)],['KeyC','看站台',()=>{outside=!outside;optics.reset()}],
       ['Space','乘这班车',()=>{
          Trips.leave(true);
          if(!Liner100.board(a.index)&&!state.nav)toast('请从站牌处重新选择班次。')
       },'main']];
    trip.tick=(dt,stick)=>{
       if(seat===1&&trip.t>.55&&!seatFree(q)){Trips.leave(true);toast('同伴也选了这里，可在旁边落座。');return}
       const u=R8.smooth(0,.51,trip.t),v=R8.smooth(.16,.51,trip.t);
       const p=trip.origin,actor=partnerModels[seat],blue=actor.type==='blue';
       const height=blue?(actor.root.userData.skirt103?.055:.074):.087;
       P.x=lerp(p.x,q.anchor.x,u);P.z=lerp(p.z,q.anchor.z,u);P.y=lerp(p.y,q.anchor.y+height,v);
       P.yaw=p.yaw+shortAngle(sign-p.yaw)*u;P.pitch=lerp(p.pitch,-.061,u);
       trip.pan=clamp(trip.pan+stick.h*dt,-1.57,1.57);
       trip.tilt=clamp(trip.tilt+stick.v*dt,-.815,.73);
       const next=Liner100.next(a),delay=next.eta;
       const eta=!Number.isFinite(delay)?'查看站牌':delay<=.01?'车辆靠站':delay<1?'即将停靠':'下一班约 '+Math.ceil(delay)+' 秒';
       Trips.status('往 '+a.to.q.name+'　·　'+eta,'空格乘车　·　C 切换视角　·　E 起身')
    };
    trip.lens=()=>{
       if(outside&&trip.t>.525){
          const eye=a.at(q.d+(q.x>0?.62:-.62),21.197);
          Trips.gaze(new V(eye.x,a.y+1.427,eye.z),new V(P.x,a.y+.817,P.z),57)
       }else Trips.camera(P.x,P.y+lerp(1.629,1.203,R8.smooth(.119,.51,trip.t)),P.z,P.yaw+trip.pan,P.pitch+trip.tilt,64)
    };
    trip.cast=t=>{
       if(!outside||trip.t<=.525)return;
       const body=partnerModels[seat];body.root.visible=true;
       body.root.position.set(P.x,P.y,P.z);body.root.rotation.set(0,rotation,0);
       body.pose(t,0,false,'休息');
       settle(body)
    };
    trip.free=()=>{partnerModels[seat].root.visible=false};
    Trips.begin(trip);return true
 }
 function settle(body){
    // The forefoot, not the heel, rests under a high waiting seat.
    const add=body.type==='blue'?(body.root.userData.skirt103?0:.092):.161;
    for(const i of [9,15])body.bones[i].rotation.x+=add
 }
 for(const s of StreetShelters104.sites){
    const {a,d,yaw}=s,rows=[];
    sections.set(a.index,rows);
    for(const [i,x] of s.chairs.entries()){
       const anchor=a.at(d-x,23.363),front={...a.at(d-x,22.42),yaw:PI-yaw,pitch:-.061};
       const q={id:a.index+'-'+i,s,x,d:d-x,yaw:PI-yaw,anchor,front};
       const when=()=>!state.travel&&!state.boat&&abs(P.y-a.y)<.386&&seatFree(q)&&
         (P.x-front.x)*a.dz-(P.z-front.z)*a.dx>-.312&&cos(P.yaw-(PI-yaw))<-.27;
       const prompt=R8.action(front.x,a.y,front.z,.759,'坐下候车 · '+a.line.code+' 往'+a.to.q.name,()=>enter(q),when,.574);
       q.prompt=prompt;rows.push(q);places.push(q)
    }
 }
 return partial9.platform104={places,sameStop,seatFree,settle}
})();
