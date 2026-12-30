const poseList={};
function cameraAt(id,eye,look,fov=63,minute=865,foot=eye){
 const pos=(a)=>[2440+a[0],A.SH+a[1],2054+a[2]].map(v=>+v.toFixed(4));
 const c=pos(eye),l=pos(look),p=pos(foot);
 const yaw=Math.atan2(l[0]-c[0],c[2]-l[2]),pitch=Math.atan2(l[1]-c[1],hypot(l[0]-c[0],l[2]-c[2]));
 poseList[id]={camAt:c,look:l,angle:fov,minute,pose:[p[0],p[2],+yaw.toFixed(5),+pitch.toFixed(5),+A.SH.toFixed(4)],quality:'ultra'};
}
cameraAt('approach',[-72.92,1.625,.36],[-51,1.826,0]);
cameraAt('arcade',[-59.71,1.625,-.58],[-43,2.233,.77]);
cameraAt('teaDoor',[-36.131,1.625,.361],[-33.45,1.492,-6.716]);
cameraAt('teaRoom',[-33.157,1.625,-6.875],[-40.56,1.198,-10.289]);
cameraAt('waterline',[-15.32,1.625,-.391],[1.236,1.373,.873]);
cameraAt('southDeck',[.774,1.625,3.352],[1.476,1.023,8.1]);
cameraAt('scope',[1.842,1.648,6.913],[2.641,1.372,7.825],56);
cameraAt('supperDoor',[32.891,1.625,-.84],[34.61,1.672,7.082]);
cameraAt('supperHall',[33.067,1.625,6.898],[39.344,1.11,10.677]);
cameraAt('eastLobby',[72.9,1.625,.621],[83.229,1.537,-.212]);
cameraAt('teaDish',[-34.083-7.13,1.501,-6.471],[-34.083-7.13,1.096,-5.716],44,865,[-41.213,0,-7.079]);
cameraAt('fishDish',[41.213,1.457,6.32],[41.213,1.085,5.716],41,865,[41.213,0,7.079]);
cameraAt('copper',[-22.753,1.625,1.238],[-24.62,1.378,3.167],52);
cameraAt('westFolio',[-78.987,1.625,5.284],[-77.034,1.4,6.478],58,865,[-78.987,0,5.284]);
cameraAt('eastGallery',[78.936,1.625,-5.489],[77.385,1.484,-6.831],58);
cameraAt('harbour',[12,15.179,51],[-1,-2,-1],68,865,[0,0,0]);
cameraAt('structure',[-36.127,-11.393,-19.681],[-33.68,-1,-4.194],61,865,[0,0,0]);
for(const id of ['arcade','teaRoom','scope','supperHall','harbour'])poseList[id+'Night']={...poseList[id],minute:1230};
for(const [key,{pose:[x,z,y,p,h]}]of Object.entries(poseList)){
 const obstacle=solidAtFoot(x,z,h);
 assert(!obstacle,key+': '+obstacle?.kind);
 assert(abs(surfaceAt(x,z,h)-h)<.014,key)
}
if(process.env.SAVE)fs.writeFileSync(home+'/poses.json',JSON.stringify(poseList,null,2)+'\n')
