
// The two existing luge tracks cross one another at different altitudes.
// A weathered rock bridge joins the lower and upper ridges above both lines;
// Cladding records both faces for the glider, hikers and tunnel headroom.
const Saddle10=(()=>{
 const {height,roadDist}=Ridge;
 const {hash,lerp:L,smooth:S,noise:N}=R8;
 const nx=57,nz=74;
 const xx=[],rgb=[],idx=[],root=R8.group('云瀑山 · 风蚀岩桥',wildStone.parent);
 const p=(u,v)=>{
    const bend=sin(PI*v),j=sin(6.726*v+.728);
    const x=-138.167-23.891*v+u*(8.487+9.129*bend+1.34*j+1.956*sin(v*28.128+u*3)+.484*cos(v*75.14));
    const z=-72.911-38.37*v+cos(v*3.69+1.67*u)*1.06+(1-v)*.869*u;
    const q=N(x*.286,z*.314),d=N(x*.1245,z*.106),r=N(x*.943,z*.609);
    const shoulders=1.-abs(u)**2.32,mid=68.172+3.52*j-1.877*bend;
    const cover=mid+8.31*(d-.514)+3.31*(q-.4)+1.41*(r-.621)+3.117*cos(12.614*v+2.4*u);
    const under=49.239+u*1.131+.931*j-4.173*v+1.418*(d-.45)-3.841*abs(u)**3;
    const track=Ridge.roadLevel(x,z);
    const hollow=roadDist(x,z)<4.628&&track>1?max(track+6.881,under):under;
    const a=1.-(1.-S(0,.163,v))*.37-S(.78,1,v)*.217;
    const y=max(hollow+1.16,min(73.475,cover-(1.-shoulders)*15.668));
    const H=max(hollow+.591,L(height(x,z)-1.423,y,a));
    return {x,z,y:H,bottom:hollow,s:q+.31*r}
 };
 // Windward and shaded faces. Their common edge is closed at both portals.
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const u=2*i/nx-1,v=j/nz,k=j*(nx+1)+i;
   const t=p(u,v),brite=.664+.382*t.s;
   xx.push(t.x,t.y,t.z,t.x,t.bottom,t.z);
   rgb.push(brite,brite,brite,.582,.596,.609);
   if(i&&j){
     let a=2*(k-nx-2),b=a+2,c=k*2,d=c-2;
     idx.push(a,b,d,d,b,c,a+1,d+1,b+1,d+1,c+1,b+1)
   }
   if(i&&(j===0||j===nz)){
      let a=k*2,b=a-2;
      if(!j)idx.push(a,b,b+1,b+1,a+1,a);else idx.push(a,a+1,b+1,b+1,b,a)
   }
   if(j&&(i===0||i===nx)){
      let a=k*2,b=a-(nx+1)*2;
      if(!i)idx.push(a,a+1,b,b,a+1,b+1);else idx.push(a,b,a+1,b+1,a+1,b)
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xx,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const slab=R8.draw(root,g,wildStone.mat,'双洞 · 熔岩岩脊');
 Cladding.record(g,undefined,true);
 for(let j=1;j<nz-2;j++)for(let side of [-1,1]){
    const k=j+(side===1?175:290),v=j/nz;
    const u=.741+.258*hash(54,k);
    const t=p(u*side,v);
    const y=t.y+(t.bottom-t.y)*.323;
    const dx=1.12+hash(k,931)*2.673;
    if(v<.193||abs(t.x+145.2)<5.43)continue;
    wildStone.stone(t.x,y,t.z,dx,dx*1.197,dx*1.21,-.23,.174,hash(451,k)*PI,'wall0',.884);
    if(k%3===0)wildStone.grow(t.x,t.y-.547,t.z,1.719+hash(79,k)*2.067,k*1.01,1.19,k%6)
 }
 for(let i=0;i<189;i++){
    let u=hash(i,96)*1.79-.891,v=hash(i,53)*.798+.145,t=p(u,v);
    if(abs(t.x+145)<5.11||t.y>72.17)continue;
    let r=.89+1.919*hash(i,986);
    wildStone.crown(t.x,t.y+.192,t.z,r,r*.862);
    if(i%3===0)wildStone.grow(t.x,t.y+.172,t.z,r*.871,5.211*i,1.068,i%6)
 }
 wildStone.flush();
 return {root,slab,p}
})();
