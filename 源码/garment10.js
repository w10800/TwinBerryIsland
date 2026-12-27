// Three shop samples, on hangers fixed to the brass counter rail. Use the
// same three fabric identities and price list as the player's wardrobe.
const Garment10=(()=>{
 const {wool,brushed,oak}=R8,dye=wool.clone();
 dye.name='岛上衣橱 · 印染成衣';
 dye.userData.islandLight=true;
 dye.customProgramCacheKey=()=>'counter/linen/1';
 dye.onBeforeCompile=(s,ren)=>{
   wool.onBeforeCompile(s,ren);
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
     vec3 tone10=diffuseColor.rgb;
     vec3 linen10=vec3(.916,.844,.713);
     vec2 cut10=millP.xy+vec2(sin(millP.x*27.+millP.y*4.)*.007,.011*cos(millP.x*18.));
     if(tone10.b>1.13*tone10.g){
       float r=abs(fract(18.7*cut10.y)-.5);
       diffuseColor.rgb=mix(linen10,vec3(.023,.159,.281),smoothstep(.26,.31,r));
     }else if(tone10.r>tone10.b*1.18){
       vec2 p=cut10*vec2(10.3,11.);
       p.x+=step(.5,fract(floor(p.y)*.5))*.5;
       vec2 f=fract(p)-.5;
       float a=atan(f.y,f.x),d=length(f);
       float petals=.21+.067*cos(a*5.+floor(p.y)*2.);
       vec3 floral=mix(vec3(.864,.287,.302),vec3(.965,.724,.287),1.-smoothstep(.064,.089,d));
       diffuseColor.rgb=mix(linen10,floral,1.-smoothstep(petals-.012,petals+.012,d));
     }else{
       vec2 t=abs(fract(cut10*26.)-.5);
       float q=(1.-smoothstep(.064,.134,min(t.x,t.y)));
       float broad=1.-smoothstep(.286,.326,min(t.x,t.y));
       diffuseColor.rgb=mix(vec3(.023,.158,.126),linen10,q*.515+broad*.184);
     }
     #include <normal_fragment_maps>`)
 };
 function make(q,key){
   const info=civicSpec.items[key];if(!info?.cloth)return 0;
   const c=[0,0x275379,0xe37672,0x247450][info.cloth],trim=0xf6edd5,bronze=0xc19356;
   q.disc(0,.017,0,.195,.034,bronze,brushed,24);
   q.pole([0,.027,-.182],[0,1.103,-.182],.014,bronze,brushed);
   q.pole([0,1.108,-.181],[0,1.108,.014],.013,bronze,brushed);
   q.pipe([[0,.933,0],[0,1.025,0],[.048,1.071,0],[.021,1.141,0],[-.03,1.137,0],[-.056,1.097,0]],.0073,bronze,brushed,6,12);
   function fabric(n,rows,f){
      let prev;
      for(let j=0;j<rows.length;j++){
        const band=Array.from({length:n},(_,i)=>f(TAU*i/n,...rows[j]));
        if(prev)for(let i=0;i<n;i++){
          const t=(i+1)%n;
          q.face(prev[i],prev[t],band[t],band[i],j===rows.length-1?trim:c,j===rows.length-1?wool:dye)
        }
        prev=band
      }
   }
   fabric(40,[[.965,.091,.072],[.927,.212,.079],[.863,.303,.102],[.759,.291,.123],[.481,.251,.108],[.244,.299,.117],[.166,.312,.141],[.148,.312,.143]],
     (a,y,w,h)=>[w*cos(a),y+.018*cos(4*a)*(1-y),sin(a)*(h+.009*cos(9*a))]);
   for(let sign of [-1,1]){
      q.pole([0,.963,0],[sign*.307,.835,0],.016,0x9f6641,oak);
      fabric(20,[[.181,.856,.056],[.243,.839,.105],[.322,.781,.111],[.392,.666,.111],[.407,.648,.115],[.425,.629,.115]],
        (a,u,y,r)=>[sign*(u+r*.733*cos(a)),y+r*.574*cos(a),r*sin(a)]);
      q.face([0,.857,.124],[.094*sign,.981,.036],[.177*sign,.901,.09],[.082*sign,.807,.147],trim,wool);
      q.panel(sign*.008,.514,.142,.018,.688,.009,trim,wool)
   }
   for(let j=0;j<6;j++)q.pole([0,.216+j*.117,.144],[0,.216+j*.117,.158],.01,bronze,brushed,9);
   q.panel(.141,.699,.124,.133,.114,.018,c,dye);
   q.panel(.141,.756,.132,.142,.011,.021,trim,wool);
   return 1.151
 }
 return {make}
})();
