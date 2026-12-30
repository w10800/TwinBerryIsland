const photos={};
function shot(id,b,j,eye,target,minute=865,fov=63,quality='high'){
 const p=M.sites.find(p=>p.ctx.lot.id===b),f=p.floors[j-1],at=p.ctx.at;
 const world=([x,h,z])=>at(x,h+f.h,z).toArray().map(k=>+k.toFixed(4));
 const [x,y,z]=world(eye),look=world(target),foot=f.dir.y;
 if(solidAtFoot(x,z,foot,.266,1.822,false))throw Error('bad pose '+id);
 const pose=[x,z,+Math.atan2(look[0]-x,z-look[2]).toFixed(4),+Math.atan2(look[1]-y,hypot(look[0]-x,look[2]-z)).toFixed(4),+foot.toFixed(4)];
 photos[id]={id,eye:[x,y,z],look,pose,fov,minute,quality}
}
function detail(id,b,j,role,side=0,dx=0,h=1.61,focus=1.16,minute=865,fov=60){
 const r=M.sites.find(p=>p.ctx.lot.id===b).floors[j-1].rooms.find(t=>t.role===role&&(!side||t.s===side));
 shot(id,b,j,[r.x+dx,h,r.arrival],[r.x,focus,r.z],minute,fov)
}
shot('pd_entry','pbE2',1,[0,1.63,10.91],[0,1.66,2.3]);
shot('pd_panel','pbE2',1,[1.34,1.63,.889],[.538,1.53,-3.32]);
shot('pd_turn','pbE2',3,[0,1.63,-1.76],[-4.47,1.37,-1.55]);
shot('pd_door','pbE2',3,[-4.771,1.63,-1.403],[-6.007,1.219,-5.348]);
detail('pd_tailor','pbE2',3,'tailor',0,.741,1.63,1.118);
detail('pd_cloth','pbE2',3,'clothes',0,1.041,1.55,1.159,865,71);
detail('pd_loom','pbE2',4,'weave',0,-.74,1.54,1.25);
detail('pd_oven','pbD2',3,'mix',0,-.916,1.427,1.116,865,44);
detail('pd_tea','pbE3',3,'tea',0,.219,1.44,.989,865,49);
detail('pd_evening','pbE3',3,'tea',0,.219,1.44,.989,1215,49);
detail('pd_bed','pbE6',4,'twin',0,.895,1.63,.948,865,74);
detail('pd_steam','pbE4',4,'bath',0,.729,1.58,.653);
detail('pd_orchid','pbE1',3,'bouquet',0,.513,1.518,1.25);
detail('pd_board','pbD4',3,'paddle',0,.54,1.43,1.08);
detail('pd_brunch','pbE5',3,'dine',0,-1.132,1.576,1.026);
detail('pd_coffee','pbD5',3,'brew',0,.44,1.37,1.205,865,43);
detail('pd_market','pbD3',3,'produce');
detail('pd_inn','pbD6',4,'twin',0,.641,1.544,.91,865,71);
shot('pd_walk','pbE4',5,[0,1.63,-1.76],[0,1.533,4.51]);
shot('pd_terrace','pbD1',3,[0,1.63,-1.71],[1.487,1.331,4.31]);
shot('pd_night','pbE6',11,[0,1.63,-1.71],[1.487,1.331,4.31],1240);
shot('pd_light','pbE6',11,[0,1.63,-1.71],[1.487,1.331,4.31],865);
if(typeof window.render==='function')window.render(photos,{T,M,cam,scene,nightMix,frameStep,place,R8,ren,S});
else fs.writeFileSync(path.join(out,'poses.json'),JSON.stringify(photos,null,1)+'\n');
