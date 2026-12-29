// 月牙湾 · 双莓约会。The room only exchanges a ticket, the two players'
// independent choices and a common clock. Each device keeps its own album.
const MoonDate103=(()=>{
 'use strict';
 const stations=new Map(),kind='moonDate103',names=['大草莓','大蓝莓'];
 const tickets=new Map();
 const key=id=>'dateBay'+id;
 const valid=(n,count)=>Number.isInteger(n)&&n>=0&&n<count;
 const present=()=>Trips.active?.kind===kind;
 const title=p=>stations.get(p?.route)?.title||'月牙湾约会';
 const invite=p=>!!p&&p.kind===kind&&Number.isSafeInteger(p.id)&&p.id>0&&
   stations.has(p.route)&&valid(p.host,2)&&valid(p.choice,stations.get(p.route).options.length)&&
   Number.isInteger(p.cycle)&&p.cycle>=0&&p.cycle<1e6&&!p.done;
 const journal=()=>Trips.book.moonDates||{};
 function souvenir(s){
   const old=journal(),spec=s.place,entry=old[spec.id];
   const row={pick:[...s.pick],count:Math.min(9999,(Number.isInteger(entry?.count)?entry.count:0)+1),duo:!s.solo||!!entry?.duo};
   Trips.book.moonDates={...old,[spec.id]:row};Trips.store();
   if(!entry){
      const n=[...stations.keys()].filter(k=>Trips.book.moonDates[k]).length;
      s.badge=n===stations.size?'四枚花印齐了，约会册里有封信。':'收好一枚花印　'+n+' / '+stations.size
   }
 }
 function register(spec){
   if(!Number.isInteger(spec.id)||stations.has(spec.id)||spec.options.length<2||spec.at.length!==3||
      spec.poses.length!==2||!spec.poses.every(p=>p.length===4&&p.every(Number.isFinite)))throw Error('约会场地标记有误');
   const [x,y,z]=spec.at,[a,b]=spec.poses;
   const yaw=Math.atan2((a[0]+b[0])/2-x,z-(a[2]+b[2])/2);
   spec.yaw=yaw;stations.set(spec.id,spec);
   const entry=Trips.point(key(spec.id),spec.title,x,y,z,yaw,-.084,spec.cue,1.8);
   const action=R8.action(x,y,z,spec.range||1.731,'双莓约会 · '+spec.title,
     ()=>open(spec.id),()=>Math.abs(P.y-y)<.758,1.024);
   action.reach10=()=>Math.abs(P.y-y)<.758&&Interaction10.clear(P.x,P.y+1.39,P.z,x,y+1.455,z,true);
   tickets.set(spec.id,{entry,action})
 }
 function returnPoint(p){
    const safe=safeSite(p.x,p.z,p.y,false,2.11,state.peer);
    return safe&&Math.abs(safe.y-p.y)<.36?{...p,x:safe.x,y:safe.y,z:safe.z}:p
 }
 function open(id,other=null){
    const spec=stations.get(id);if(!spec||state.full||state.ride||state.modal==='build9')return false;
    const nearby=Trips.peer();
    if(!other&&invite(nearby)&&nearby.route===id)other=nearby;
    if(other&&(!invite(other)||other.route!==id))return false;
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    const [x,y,z]=spec.at,seat=state.seat,peerSeat=1-seat;
    const atSite=Math.hypot(P.x-x,P.y-y,P.z-z)<(spec.range||1.73)&&!state.boat&&!state.travel&&!state.airborne;
    if(!atSite){
       const p=safeSite(x,z,y,false,2.09,state.peer);
       if(!p||Math.abs(p.y-y)>.362){toast('有人正站在入口，请稍等一下。');return false}
       place(p.x,p.z,spec.yaw,-.071,p.y)
    }
    const entry={...P},solo=!NET&&!other;
    const s={kind,title:spec.title,seat,solo,place:spec,
       token:other?.id??(Date.now()%400000000000)*2+seat+1,host:other?.host??seat,
       view:0,poseId:0,poseStamp:0,activeSeat:seat,round:other?.cycle??0,again:0,elapsed:-1,time:Trips.clock(),start:0,p:0,
       ready:[false,false],pick:[0,1],paired:solo||!!other,noted:false,accepting:true,
       exit:()=>returnPoint(entry)};
    const total=spec.options.length;
    const selected=()=>s.solo?s.activeSeat:seat;
    const label=i=>names[i]+'　'+spec.options[s.pick[i]]+(s.ready[i]?' ✓':'');
    const count=()=>s.ready.filter(Boolean).length;
    function reset(round){
       s.again=0;s.round=round;s.start=0;s.badge='';s.receipt='';s.elapsed=-1;s.p=0;s.noted=false;s.ready.fill(false);
       s.activeSeat=seat;s.view=0;s.poseId=0;s.poseStamp=0;s.pan=0;s.tilt=0;s.accepting=true
    }
    // Share the pose, keep framing and snapshots local. The seat resolves
    // simultaneous changes deterministically, a new round clears both.
    function nextPose(){
       s.poseId=(s.poseId+1)%3;
       s.poseStamp=2*(1+Math.floor(s.poseStamp/2))+seat
    }
    function choose(amount){
       const i=selected();
       if(!s.accepting||s.ready[i])return;
       s.pick[i]=(s.pick[i]+total+amount)%total
    }
    function ready(){
       if(s.p>=1){
          if(s.solo||seat===s.host)reset(s.round+1);
          else s.again=s.round+1;
          return
       }
       if(!s.accepting)return;
       const i=selected();
       if(s.ready[i]&&count()===2)return;
       s.ready[i]=!s.ready[i];
       if(s.solo&&s.ready[i]&&!s.ready[1-i])s.activeSeat=1-i
    }
    function receive(p){
       if(!p||p.kind!==kind||p.route!==id||!invite(p))return false;
       // If both press the entry button in the same network interval,
       // keep both choices and agree on the first seat's ticket.
       if(p.id!==s.token&&s.host===seat&&p.host===peerSeat&&seat===1&&s.accepting){
          s.host=p.host;s.token=p.id;s.round=p.cycle
       }
       if(p.id!==s.token||p.host!==s.host)return false;
       if(seat===s.host&&p.action>s.round&&p.action===s.round+1&&s.p>=1)reset(p.action);
       if(p.cycle>s.round&&seat!==s.host)reset(p.cycle);
       if(s.round!==p.cycle)return true;
       if(valid(p.gear,3)&&valid(p.revision,1e10)&&p.revision>s.poseStamp&&p.revision%2===peerSeat){
          s.poseId=p.gear;s.poseStamp=p.revision
       }
       if(s.accepting){
          s.pick[peerSeat]=p.choice;s.ready[peerSeat]=p.ready===1;
          if(seat!==s.host&&p.start>0&&p.start<s.time+3&&s.ready[seat]&&p.ready===1){
            s.start=p.start;s.accepting=false
          }
       }
       return true
    }
    if(other)receive(other);
    function titleStatus(){
       if(s.start){
          if(s.elapsed<0)return ['灯光就绪','一起数到三。'];
          if(s.p>=1)return [spec.reveal,s.again?'已请对方再来一次。':s.badge?s.badge+'　·　换个角度合影吧。':'可以换个角度合影，也可以重新选择。'];
          return [spec.options[s.pick[0]]+'　×　'+spec.options[s.pick[1]],'留意眼前的变化。换个角度也能看到彼此。']
       }
       if(s.solo){
          const i=selected();
          return [label(i),'单机双人摆拍　·　为两人各选一份，确认后轮到另一位。']
       }
       if(!s.paired)return [label(seat),'等'+names[peerSeat]+'加入。对方可以'+(touchMode?'打开旅行手记':'按 Y')+'赴约。'];
       const hint=s.ready[seat]?'等'+names[peerSeat]+'确认…':spec.cue;
       return [label(0)+'　/　'+label(1),hint]
    }
    const renderControls=()=>{
       const list=[];
       if(s.accepting){
          list.push(['KeyA','上一款',()=>choose(-1)],['KeyD','下一款',()=>choose(1)]);
          if(s.solo)list.push(['KeyQ',()=>s.activeSeat?'选草莓的':'选蓝莓的',()=>{s.activeSeat=1-s.activeSeat}]);
          list.push(['KeyR',()=>s.ready[selected()]?'重新选择':spec.verb,ready,'main'])
       }else if(s.p>=1){
          list.push(['KeyR',()=>s.again?'已邀请':'再来一次',ready])
       }
       if(s.paired)list.push(['KeyF',()=>['牵手对望','向镜头挥手','自然动作'][s.poseId],nextPose]);
       list.push(['KeyC',()=>`镜头 ${s.view+1}/${spec.views}`,()=>{
          s.view=(s.view+1)%spec.views;s.pan=s.tilt=0;optics.reset()
       }],['Space','合影',()=>Trips.snapshot(spec.title+' · 双莓纪念照'),s.accepting?'':'main'],['KeyE','离开',()=>Trips.leave(true)]);
       s.buttons=list
    };
    s.notice=text=>{s.receipt=text;s.receiptEnd=s.t+2.48};
    let phase='',lastStatus='',wasTogether=!!other,missingSince=-1;
    s.net=()=>({route:id,host:s.host,cycle:s.round,choice:s.pick[seat],ready:+s.ready[seat],start:s.start,
        action:s.again,gear:s.poseId,revision:s.poseStamp,done:+(s.start>0&&!s.accepting)});
    s.tick=dt=>{
       s.time=Trips.clock();
       if(s.solo)s.paired=true;
       else{
          let partner=Trips.peer();
          // The done flag closes the invitation, not the established pair.
          if(partner?.id===s.token&&partner.done)partner={...partner,done:0};
          const together=receive(partner);
          if(together){s.paired=wasTogether=true;missingSince=-1}
          else if(wasTogether){
             if(missingSince<0)missingSince=s.time;
             if(state.joined&&s.time-missingSince>1.5||s.time-missingSince>6){
                Trips.leave(true);toast('同伴离开了约会。再见面时可以重新开始。');return
             }
          }
       }
       if(s.paired&&s.accepting&&s.host===seat&&count()===2){
          s.start=s.time+(s.solo?.194:.674);s.accepting=false
       }
       s.elapsed=s.start?s.time-s.start:-1;
       s.p=clamp(s.elapsed/spec.duration,0,1);
       if(s.p>=1&&!s.noted){s.noted=true;souvenir(s)}
       spec.update(s,dt);
       const status=(s.accepting?'pick':s.p>=1?'again':'show')+'_'+s.round+'_'+s.paired;
       if(phase!==status){phase=status;renderControls();Trips.panel(s.buttons)}
       const [what,cue]=titleStatus(),how=s.receipt&&s.t<s.receiptEnd?s.receipt:cue;
       const tag=what+how+s.view+selected()+s.poseId;
       if(lastStatus!==tag||s.start&&s.p<1){
          lastStatus=tag;Trips.status(what,how,s.start&&s.p<1?s.p:undefined)
       }
    };
    s.spin=(u,v)=>{s.pan=clamp(s.pan+u,-.4,.4);s.tilt=clamp(s.tilt+v,-.288,.31)};
    const camPoint=new V(),eyes=new V();
    s.lens=()=>{
       const q=spec.shot(s);
       const fov=clamp(q.fov,22,81);
       eyes.fromArray(q.eye);camPoint.fromArray(q.look).sub(eyes);
       const angle=Math.atan2(camPoint.x,-camPoint.z);
       Trips.camera(eyes.x,eyes.y,eyes.z,angle+s.pan,Math.atan2(camPoint.y,Math.hypot(camPoint.x,camPoint.z))+s.tilt,fov)
    };
    s.cast=t=>{
       DatePose103.cast(s,t);
       for(const {root} of partnerModels){
          const fill=root.userData.dateLight103;
          if(!fill)continue;
          const a=root.rotation.y;
          fill.set(.86*Math.sin(a)-.264*Math.cos(a),.438,.86*Math.cos(a)+.264*Math.sin(a),
             root.visible?.39+1.04*state.night:0)
       }
    };
    s.free=()=>{
       DatePose103.free(s);
       for(const {root} of partnerModels){
          root.visible=false;
          if(root.userData.dateLight103)root.userData.dateLight103.w=0
       }
       spec.leave(s)
    };
    s.enter=()=>{spec.enter?.(s);s.tick(0)};
    renderControls();Trips.begin(s);return true
 }
 Trips.receivers[kind]=p=>open(p.route,p);
 const drawing=[
    '<path d="M3 53 Q40 43 77 53 L64 66 H16 Z M24 49 Q9 18 40 8 Q71 18 56 49 Z M40 9 Q24 28 37 49 M40 9 Q56 28 43 49 M11 74 Q24 70 39 74 T67 74"/><circle cx="40" cy="33" r="5"/>',
    '<circle cx="40" cy="38" r="29"/><ellipse cx="40" cy="38" rx="13" ry="31" transform="rotate(36 40 38)"/><path d="M9 53 L31 38 L44 47 L67 13 M17 60 L11 72 H68 L63 60"/><path d="M48 3 L51 12 L60 15 L51 18 L48 27 L45 18 L36 15 L45 12 Z"/>',
    '<path d="M38 74 Q47 43 20 26 C-2 19 14 4 24 15 C29 -2 43 7 37 18 C56 14 50 33 34 29 Q23 47 20 26 M38 74 Q48 48 58 35 C61 15 79 28 70 39 Q62 47 58 35 M40 59 Q31 41 11 45 Q17 59 40 59 M43 67 Q62 47 72 55 Q62 67 43 67"/>',
    '<path d="M4 49 H76 L69 56 H11 Z M10 49 A30 30 0 0 1 70 49 M30 19 Q40 -2 50 19 M21 39 Q24 29 32 28 M9 64 H71 M24 72 H56"/><circle cx="40" cy="12" r="5"/>'
 ];
 function icon(id){
    return '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25" aria-hidden="true">'+drawing[id-1]+'</svg>'
 }
 // A postcard belongs to the local album only. Re-render from the current
 // picks and the chosen photo at export, without consuming an album slot.
 const events103=[3,4,2,1];
 function itinerary(){
    const log=journal();
    return events103.map(id=>{
       const station=stations.get(id),p=log[id]?.pick||[];
       const pair=names.map((_,i)=>station.options[valid(p[i],station.options.length)?p[i]:i]);
       return {id,title:station.title,pair}
    })
 }
 function postcard(){
    if(!events103.every(id=>journal()[id]))return;
    const list=itinerary(),sources=[];
    for(const photo of Trips.book.photos){
       const match=list.find(v=>v.title+' · 双莓纪念照'===photo.name);
       if(match&&typeof photo.jpg==='string'&&photo.jpg.startsWith('data:image/jpeg;base64,')){
          sources.push({url:photo.jpg,title:match.title+'　·　'+photo.stamp})
       }
    }
    const engravings=['yellowpier','shoalbird','shellpool'];
    for(const key of engravings)sources.push({key,title:'《'+Art103.title(Art103.index(key))+'》　·　潮纹版画馆'});
    let index=0,ticket=0;
    const fmt=n=>String(n).padStart(2,'0');
    const canvas=document.createElement('canvas');
    const note=['今天的海风，吹过两件白衬衫。','等下一场潮水，我们再来这里。','两张去往海边的票，请替我留着。','我最喜欢的那段路，是一起走回去的路。'];
    const topic=journal()[3].pick?.[0]||0;
    function compose(img,source){
       const ratio=img.naturalWidth/img.naturalHeight,tall=ratio<.85,even=ratio>=.85&&ratio<1.35;
       const W=canvas.width=tall?1380:1900,H=canvas.height=tall?1420:even?1380:1140,axis=tall?708:1228;
       const g=canvas.getContext('2d'),ink='#1b443f',red='#a04435',cream='#fffaed',ochre='#96774b';
       const font='"Songti SC","Noto Serif CJK SC","STSong",serif',sans='"PingFang SC","Microsoft YaHei",sans-serif';
       const text=(str,x,y,s,c,f=font,w=548)=>{
          g.font='600 '+s+'px '+f;g.fillStyle=c;g.fillText(str,x,y,w)
       };
       function line(x,y,x1,y1,width,c){
          g.lineWidth=width;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
       }
       g.fillStyle=cream;g.fillRect(0,0,W,H);
       g.fillStyle=ink;g.fillRect(0,0,axis,H);
       const pad=55,wide=axis-2*pad,high=H-321;
       const side=Math.min(wide/img.naturalWidth,high/img.naturalHeight);
       const w=img.naturalWidth*side,h=img.naturalHeight*side,X=(axis-w)/2,Y=119+(high-h)/2;
       text('T W I N   B E R R Y     /     M O O N   B A Y',pad,72,24,'#f7d193','Georgia',wide-38);
       text('04',axis-96,72,27,'#f7d193','Georgia',58);
       g.fillStyle='#f3ead9';g.fillRect(X-10,Y-10,w+20,h+20);
       g.imageSmoothingQuality='high';g.drawImage(img,X,Y,w,h);
       text(source.title,pad,H-133,28,'#f5ddb0',sans,wide);
       text(note[topic]||note[0],pad,H-60,38,cream,font,wide);
       const x=axis+54;
       text('寄给下一次上岛的我们',x,95,44,ink,font,550);
       text('大草莓　与　大蓝莓',x,164,34,red);
       const bh=(H-433)/4;
       for(const [i,{id,title,pair}] of list.entries()){
          const y=222+i*bh;
          line(x,y,W-62,y,1.8,'#d8c5a8');
          text(fmt(i+1),x,y+bh*.43,32,ochre,'Georgia');
          text(title,x+68,y+bh*.43,35,ink,font,491);
          text(pair.join('　和　'),x+68,y+bh*.737,27,'#61442d',sans,489);
          g.fillStyle=['#286864','#356076','#b95d4e','#98653d'][id-1];g.fillRect(x+1,y+bh*.626,36,5)
       }
       line(x,H-211,W-62,H-211,1.8,'#d8c5a8');
       text('四处花印　·　月牙湾',x,H-111,31,ink);
       text('C O L L E C T I O N     0 4 / 0 4',x,H-62,19,ochre,'Georgia');
       g.save();g.translate(W-141,H-108);g.rotate(-.21);
       g.strokeStyle=red;g.lineWidth=3.5;
       for(const r of [52,66]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
       g.lineWidth=2.5;g.beginPath();g.moveTo(-29,13);
       g.quadraticCurveTo(-6,5,28,13);g.lineTo(15,25);g.lineTo(-18,25);g.closePath();g.stroke();
       g.beginPath();g.moveTo(-19,6);g.lineTo(-3,-28);g.lineTo(-3,3);g.closePath();g.moveTo(4,-22);g.lineTo(23,2);g.lineTo(4,2);g.closePath();g.stroke();g.restore()
    }
    async function turn(delta){
       const thisTurn=++ticket;
       index=(index+delta+sources.length)%sources.length;
       const item=sources[index],save=$('dateSaveCard'),preview=$('datePreview');
       save.disabled=true;
       $('datePrintInfo').textContent=(index+1)+' / '+sources.length+'　'+item.title;
       try{
          let img;
          if(item.key)img=await Art103.plate(item.key);
          else {img=new Image();img.src=item.url;await img.decode()}
          if(ticket!==thisTurn||preview!==$('datePreview'))return;
          compose(img,item);save.disabled=false
       }catch(e){
          if(ticket===thisTurn&&preview===$('datePreview'))$('datePrintInfo').textContent='这张图片暂时打不开，请换一张。'
       }
    }
    const save=()=>{
       const a=document.createElement('a');
       a.download='双莓岛_月牙湾明信片_'+fmt(index+1)+'.png';
       a.href=canvas.toDataURL('image/png');a.click()
    };
    Trips.menu('两个人的明信片','<div class="cardPrint103" id="datePreview"></div>'+
       '<div class="turnPrint103"><button id="datePrevCard" aria-label="上一张封面">‹</button><p id="datePrintInfo" aria-live="polite"></p><button id="dateNextCard" aria-label="下一张封面">›</button></div>'+
       '<p class="note103">可选本机约会照片或三幅馆藏版画。保存到设备，不占纪念册位置。</p>'+
       '<div class="row"><button id="dateReturnLetter">回到来信</button><button class="principal" id="dateSaveCard">保存明信片</button></div>',
       {datePrevCard:()=>turn(-1),dateNextCard:()=>turn(1),dateReturnLetter:keepsake,dateSaveCard:save});
    $('sheet').classList.add('postcard103');$('datePreview').appendChild(canvas);
    canvas.setAttribute('aria-label','双莓岛明信片与四处约会的选择');canvas.setAttribute('role','img');turn(0)
 }
 function keepsake(){
    const entries=journal();
    const done=Array.from(stations.values()).every(p=>entries[p.id]);
    if(!done)return;
    let list='';
    for(const {id,title,pair} of itinerary()){
       list+='<li>'+icon(id)+'<span><b>'+title+'</b><small>'+pair.join('　和　')+'</small></span></li>'
    }
    Trips.menu('寄给下一次上岛的我们','<article class="berryLetter"><small>MOON BAY　·　04 / 04</small>'+
      '<h3>大草莓和大蓝莓</h3><p>下次见面，还在海边吧。花开的时候，替我留一张靠窗的桌子。等星星都亮起来，我们就去看看那两盏灯漂到了哪里。</p>'+
      '<ol>'+list+'</ol><footer>月牙湾　·　两个人的旅行手记</footer></article>'+
      '<div class="row"><button id="dateBack">回约会册</button><button id="datePhotos">纪念册</button><button class="principal" id="dateCompose">做明信片</button></div>',
      {dateBack:browse,dateCompose:postcard,datePhotos:()=>Trips.album()})
 }
 function browse(){
   const log=journal(),cards=[],together=Trips.peer();
   let n=0;
   for(let k of [1,3,4,2]){
      const spec=stations.get(k);if(!spec)continue;
      const settled=!!log[k];if(settled)n++;
      cards.push('<section class="dateCard d'+k+'"><aside>'+icon(k)+'</aside><div><small>'+spec.place+'</small>'+
        '<h3>'+spec.title+(settled?'<em>已留念</em>':'')+'</h3><p>'+spec.cue+'</p></div>'+
        '<div class="dateLinks"><button data-datepath="'+k+'">指路</button><button data-datevisit="'+k+'">去看看</button>'+
        '<button class="principal" data-dateopen="'+k+'">'+(invite(together)&&together.route===k?'赴约':'开始约会')+'</button></div></section>')
   }
   const instruction=NET?'一人先开始，另一人'+(touchMode?'打开旅行手记':'按 Y')+'赴约。两位分别选好后，惊喜才会出现。':'单机也能合影。先给大草莓选，再给大蓝莓选。';
   const invitation=invite(together)?'<button class="principal" id="dateJoin">加入'+peerNow()+' · '+title(together)+'</button>':'';
   const stamp=n===4?'<button class="principal" id="dateLetter">拆开来信</button>':'<span>还有 '+(4-n)+' 处，解锁一封信</span>';
   Trips.menu('月牙湾 · 双莓约会','<div class="dateLead"><span>'+instruction+'</span>'+invitation+'</div><div class="dateCards">'+
     cards.join('')+'</div><div class="dateReturn"><button id="dateJournal">纪念册</button><b>'+n+' / 4</b>'+stamp+'</div>',
     {dateJoin:()=>Trips.join(),dateJournal:()=>Trips.album(),dateLetter:keepsake});
   $('sheet').classList.add('moonDates');
   const bind=(name,fn)=>{for(let el of $('content').querySelectorAll('[data-'+name+']'))el.onclick=()=>fn(+el.dataset[name])};
   bind('dateopen',id=>open(id));
   bind('datepath',id=>navigateTo(key(id)));
   bind('datevisit',id=>{closeSheet();warpTo(key(id))})
 }
 return {register,open,browse,invite,title,stations,tickets,keepsake,present}
})();
partial9.moonDates=MoonDate103;
