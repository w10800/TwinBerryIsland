// Collision shapes are registered while building each object, before any distance culling.
// Offsets and angles use the current local frame just like the rendering primitives.
const architecture={solids:[],ramps:[],crowns:[],rocks:[],buildings:[]};
const levels={ground:2,house:7.86,lookout:13.42,sunset:7.61,slide:7.48};
function bodyAt(x,z,w,d,bottom,top,kind='structure',angle=0){
 const [xx,zz,yaw]=getPose(x,z,angle),sy=frame.elements[13];
 architecture.solids.push([xx,zz,w,d,yaw,bottom+sy,top+sy,kind])
}
function railBody(a,b,w,low,high,kind='rail'){
 const [x,z]=a,[u,v]=b;
 bodyAt((x+u)*.5,(z+v)*.5,w,hypot(x-u,z-v)+w*.37,low,high,kind,Math.atan2(u-x,v-z)/rad)
}
function recordSlope(p,q,width){
 let [x,y,z]=p,[u,h,v]=q;
 const start=new V(x,y,z).applyMatrix4(frame),end=new V(u,h,v).applyMatrix4(frame);
 const size=hypot(end.x-start.x,end.z-start.z),theta=Math.atan2(end.x-start.x,end.z-start.z);
 architecture.ramps.push({x:start.x,z:start.z,l:size,s:sin(theta),c:cos(theta),lo:start.y,hi:end.y,r:width*.5});
}
function ceilingAt(x,z,w,d,lo,hi,kind='roof'){
 bodyAt(x,z,w,d,lo,hi,kind)
}
function canopyAt(x,z,r,base,top){
 architecture.crowns.push([x,z,r,base,top])
}
// Rasterise the actual triangles at both pools, so a rounded stone can be
// stood on. Isolated clusters do not turn into one large blocking rectangle.
const rockBed=(()=>{
 const fields=[[-167,-70,47,45],[119,-55,27,23]].map(([x,z,w,d])=>{
  const W=w*10,H=d*10;
  return {x,z,W,H,data:new Int16Array(W*H).fill(-32768)}
 });
 function add(g,m){
  const area=fields[m.elements[12]>0?1:0];
  if(m.elements[13]+m.getMaxScaleOnAxis()<1.46)return;
  const {x,z,W,H,data}=area;
  const pos=g.attributes.position,idx=g.index.array,mat=m.elements;
  const p=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
   let a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);
   p[i*3]=(mat[0]*a+mat[4]*b+mat[8]*c+mat[12]-x)*10-.5;
   p[i*3+1]=(mat[2]*a+mat[6]*b+mat[10]*c+mat[14]-z)*10-.5;
   p[i*3+2]=(mat[1]*a+mat[5]*b+mat[9]*c+mat[13])*100
  }
  for(let k=0;k<idx.length;k+=3){
   const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3;
   const x0=p[a],z0=p[a+1],x1=p[b],z1=p[b+1],x2=p[c],z2=p[c+1];
   const xA=x1-x0,xB=x2-x0,zA=z1-z0,zB=z2-z0,det=xA*zB-xB*zA;
   if(abs(det)<.0000001)continue;
   const top=min(H-1,Math.floor(max(z0,z1,z2))),right=min(W-1,Math.floor(max(x0,x1,x2)));
   const left=max(0,Math.ceil(min(x0,x1,x2)));
   for(let j=max(0,Math.ceil(min(z0,z1,z2)));j<=top;j++){
    for(let i=left;i<=right;i++){
     let u=((i-x0)*zB-(j-z0)*xB)/det,v=((j-z0)*xA-(i-x0)*zA)/det;
     if(u<0||v<0||u+v>1)continue;
     const h=Math.round(p[a+2]+(p[b+2]-p[a+2])*u+(p[c+2]-p[a+2])*v);
     let at=i+j*W;if(h>data[at])data[at]=h
    }
   }
  }
 }
 function at(x,z,r=0){
  const area=fields[x>0?1:0],u=(x-area.x)*10-.5,v=(z-area.z)*10-.5;
  if(u< -4||u>area.W+4||v< -4||v>area.H+4)return -100;
  let top=-10000,s=r*10+.57;
  for(let j=max(0,Math.ceil(v-s));j<=min(area.H-1,v+s);j++)
  for(let i=max(0,Math.ceil(u-s));i<=min(area.W-1,u+s);i++)
   if((u-i)**2+(v-j)**2<=s*s)top=max(top,area.data[j*area.W+i]);
  return top*.01
 }
 return {add,at}
})();
