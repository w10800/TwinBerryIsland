// A single authoritative tabletop. Joining is explicit; two simultaneous
// solo visits to the same field remain independent. The room already ferries
// short numeric packets, never player-defined code, room data or pictures.
const PicnicLink10=(()=>{
 'use strict';
 const kind='meadowPicnic10',courts=[21,23,24,31,32],codes=['KeyA','KeyD','KeyW','Space','KeyQ'];
 const names=['分点心','演影戏','投藤环','连星','滚珠'];
 const whole=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 const pairKey=(p,i)=>!!p&&p.kind===kind&&p.route===courts[i]&&p.index===i&&whole(p.seat,0,1)&&
    whole(p.host,0,1)&&whole(p.id,1,1e12)&&whole(p.revision,1,1e12)&&whole(p.cycle,0,1e8)&&whole(p.mode,0,2);
 const open=(p,i)=>pairKey(p,i)&&!p.done&&p.mode===0&&p.host===1-state.seat&&p.seat===p.host;
 function share(i,s,offer,read,apply){
    if(offer&&!open(offer,i))return false;
    const seat=state.seat,other=1-seat,start=s.enter,step=s.tick;
    const keys=new Map(s.buttons.map(b=>[b[0],b[2]]));
    let host=offer?other:seat,link=offer?max(1,Math.floor(Trips.clock()*1000)*2+seat):0;
    let cycle=offer?.cycle||0,serial=0,received=0,seen=0,ack=0,next=0,active=false;
    let axis=0,otherAxis=0,depart=0,retry=false,otherRetry=false;
    const queue=[];
    const connected=()=>active||host!==seat;
    const role=(packet,which)=>{
       if(i===0)return packet.leg===1?(1-host):host;
       if(i===1)return which==='KeyW'||which==='Space'?1-host:host;
       if(i===2)return packet.leg%2?1-host:host;
       return -1
    };
    function status(){
       let note='';
       if(connected()){
          const d=read();
          if(retry)note='等待同伴确认重玩';
          else if(otherRetry)note='按 Q 同意重玩';
          else if(i===0||i===2)note=d.closed?'一起完成':role(d)===seat?'轮到你':'同伴操作';
          else if(i===1)note=host===seat?'你来移船':'你来调潮和打灯';
          else note=host===seat?'你管左右':'你管前后'
       }
       const heading=note?s.title+' · '+note:s.title;
       if($('sessionTitle').textContent!==heading)$('sessionTitle').textContent=heading
    }
    function resetPair(){
       if(!retry||!otherRetry)return;
       retry=otherRetry=false;cycle++;ack=next=0;otherAxis=0;
       keys.get('KeyQ')();status()
    }
    function act(which,who){
       if(!connected()){keys.get(which)?.();return}
       if(which==='KeyQ'){
          if(who===seat)retry=true;else otherRetry=true;
          resetPair();status();return
       }
       const driver=role(read(),which);
       if(driver>=0&&driver!==who)return;
       keys.get(which)?.()
    }
    for(const b of s.buttons){
       const code=codes.indexOf(b[0]);if(code<0)continue;
       b[2]=()=>{
          if(host===seat)act(b[0],seat);
          else if(b[0]==='KeyQ'){retry=true;status()}
          else if(active&&queue.length<12){
             const d=read(),who=role(d,b[0]);
             if(who<0||who===seat)queue.push({next:++next,action:code,leg:d.leg})
          }
       };
       if(b[0]==='KeyQ')b[1]=()=>retry?'已确认':otherRetry?'同意重玩':'重来'
    }
    s.kind=kind;s.token=offer?.id;
    s.enter=()=>{start?.();if(offer)apply(offer);status()};
    s.net=()=>{
       const common={route:courts[i],index:i,seat,host,revision:++serial,cycle,token:link,
         ready:+retry,mode:host===seat?(active?2:0):1,done:+connected(),time:Trips.clock()};
       if(host===seat)return {...common,last:ack,...read()};
       const q=queue[0];
       return {...common,vector:axis,next:q?.next||0,action:q?.action??-1,leg:q?.leg??-1}
    };
    function sync(p){
       if(!pairKey(p,i)||p.host!==host||p.seat!==other||p.revision<=received)return;
       if(host===seat){
          if(p.mode!==1||!whole(p.token,1,1e12)||link!==0&&link!==p.token)return;
          if(!link){link=p.token;active=true}
          seen=s.t;received=p.revision;
          if(cycle!==p.cycle){otherAxis=0;return}
          otherAxis=Number.isFinite(p.vector)?clamp(p.vector,-1,1):0;
          otherRetry=!!p.ready;
          // Repeat each discrete input until the host acknowledges it.
          // Ignore an old press if another player has already taken the turn.
          if(p.next===ack+1&&whole(p.action,0,3)){
             if(i===1||p.leg===read().leg)act(codes[p.action],other);
             ack=p.next
          }
          resetPair()
       }else{
          if(p.mode!==2||p.token!==link||p.cycle<cycle||!whole(p.last,0,1e8))return;
          if(!apply(p))return;
          active=true;received=p.revision;seen=s.t;
          if(cycle!==p.cycle){cycle=p.cycle;retry=false;next=0;queue.length=0}
          otherRetry=!!p.ready;
          while(queue.length&&queue[0].next<=p.last)queue.shift()
       }
    }
    function detach(){
       host=seat;link=0;active=false;seen=received=next=ack=0;
       retry=otherRetry=false;queue.length=0;otherAxis=0;
       s.token=max(s.token+2,Math.floor(Trips.clock()*1000)*2+seat+1);
       toast('同伴已离场，可以继续'+names[i]+'。',2.04);status()
    }
    s.tick=function(dt,axes){
       if(state.seat!==seat){Trips.leave(true);return}
       const p=Trips.together(s);
       if(p)sync(p);
       if(connected()){
          const absent=s.t-seen;
          if(absent>.3)otherAxis=0;
          depart=p?0:depart+dt;
          if(absent>3.35||active&&depart>.81)detach()
       }
       axis=axes.v;
       if(host===seat)step?.call(s,dt,active&&i>=3?{h:axes.h,v:otherAxis}:axes);
       else if(i<2)step?.call(s,dt,{h:0,v:0});
       status()
    };
    return !!Trips.begin(s)
 }
 Trips.receivers[kind]=p=>{
    if(!whole(p?.index,0,4)||!open(p,p.index)){toast('这场活动已结束，可以重新邀请。');return false}
    return Trips.play('meadowG'+courts[p.index],p)&&Trips.active?.token===p.id
 };
 return {kind,share}
})();
