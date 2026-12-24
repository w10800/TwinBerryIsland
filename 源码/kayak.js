// Three draw calls: a molded hull, a double-bladed paddle and the foam at the bow.
function makeCanoe(hue){
  const T=THREE,V=T.Vector3,root=new T.Group(),shade=(h,k=1)=>new T.Color(h).multiplyScalar(k);
  const shell=shade(hue),rail=shade(hue,1.24),under=shade(hue,.69),white=shade('#fff5d9'),teal=shade('#145263'),rubber=shade('#20373e'),gray=shade('#526972'),cord=shade('#e6c392'),metal=shade('#e5efec');
  let pos=[],rgb=[];
  function triangle(a,b,c,col){pos.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(col.r,col.g,col.b)}
  function quad(a,b,c,d,col){triangle(a,b,c,col);triangle(c,d,a,col)}
  function ready(){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();pos=[];rgb=[];
    const obj=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x343737,shininess:54}));
    obj.receiveShadow=true;root.add(obj);return obj
  }
  function rod(a,b,r,c,n=7){
    const v=new V().fromArray(b).sub(new V().fromArray(a)).normalize(),u=new V().crossVectors(v,Math.abs(v.y)<.9?new V(0,1,0):new V(1,0,0)).normalize(),w=new V().crossVectors(u,v);
    const at=(p,i)=>new V(...p).addScaledVector(u,r*Math.cos(i*2*Math.PI/n)).addScaledVector(w,r*Math.sin(i*2*Math.PI/n)).toArray();
    for(let i=0;i<n;i++){quad(at(a,i),at(b,i),at(b,i+1),at(a,i+1),c);triangle(a,at(a,i+1),at(a,i),c);triangle(b,at(b,i),at(b,i+1),c)}
  }
  function pad(x,y,z,w,h,d,c){
    const p=i=>[x+((i&1)?w:-w)/2,y+((i&2)?h:-h)/2,z+((i&4)?d:-d)/2];
    for(let [a,b,k,j] of [[0,1,3,2],[4,6,7,5],[2,3,7,6],[1,5,7,3],[4,5,1,0],[0,2,6,4]])quad(p(a),p(b),p(k),p(j),c)
  }
  // Stations describe z, half beam, sheer height, deck height and cockpit width ratio.
  const stations=[[-1.72,.022,.286,.28,.54],[-1.56,.145,.258,.24,.54],[-1.29,.281,.245,.227,.62],[-.94,.382,.241,.218,.69],[-.68,.432,.246,.209,.73],[-.55,.449,.248,.14,.74],[-.34,.47,.254,.104,.77],[0,.47,.245,.088,.76],[.41,.446,.231,.08,.75],[.77,.385,.228,.083,.73],[.93,.357,.239,.105,.70],[1.05,.322,.261,.236,.70],[1.19,.285,.269,.259,.68],[1.43,.209,.296,.285,.69],[1.64,.105,.346,.336,.64],[1.83,.012,.391,.39,.43]];
  for(let side of [-1,1]){
    const cut=([z,w,h,f,s])=>{
      const v=k=>w*k*side;
      return [[0,-.127+.109*(1-w/.47),z],[v(.77),-.048,z],[v(.98),h-.13,z],[v(1),h-.093,z],[v(.998),h-.076,z],[v(.975),h-.053,z],[v(.925),h-.016,z],[v(.84),h,z],[v(s),h-.015,z],[v(s*.885),f,z],[0,f,z]]
    };
    for(let j=1;j<stations.length;j++){
      const a=cut(stations[j-1]),b=cut(stations[j]);
      const cs=[teal,under,shell,white,teal,shell,rail,shell,under,(j>=6&&j<=11)?gray:shell];
      for(let k=0;k<cs.length;k++)quad(a[k],a[k+1],b[k+1],b[k],cs[k]);
      if(j===1||j===stations.length-1){
        const e=j===1?a:b;for(let k=1;k<e.length-1;k++)triangle(e[0],e[k],e[k+1],shell);
      }
    }
    for(let [z,y,w] of [[1.12,.257,.222],[1.32,.283,.172],[1.52,.311,.123],[-1.30,.247,.21],[-.92,.248,.305]]){
      rod([side*w,y,z],[side*w,y+.018,z],.026,rubber);
    }
    rod([side*.222,.276,1.12],[-side*.172,.303,1.32],.009,rubber,5);
    rod([side*.172,.303,1.32],[-side*.123,.331,1.52],.009,rubber,5);
    rod([side*.21,.27,-1.30],[-side*.305,.267,-.92],.009,rubber,5);
    rod([side*.3,.177,-.24],[side*.352,.24,-.107],.017,rubber);
    rod([side*.35,.242,-.107],[side*.341,.227,.132],.021,teal);
    for(let j=0;j<5;j++)pad(side*(.215-.011*j),.11,.38+j*.113,.048,.059,.06,rubber)
  }
  rod([0,.243,1.254],[0,.27,1.254],.118,teal,20);
  rod([0,.271,1.254],[0,.275,1.254],.098,white,20);
  rod([0,.221,-1.083],[0,.246,-1.083],.184,rubber,20);
  rod([0,.248,-1.083],[0,.254,-1.083],.154,gray,20);
  for(let i of [-1,1]){
    rod([i*.064,.349,1.651],[i*.043,.396,1.687],.012,teal);
    rod([i*.043,.396,1.687],[0,.403,1.687],.013,teal)
  }
  pad(0,.126,-.065,.535,.071,.503,rubber);
  pad(0,.165,-.115,.44,.041,.338,teal);
  pad(0,.298,-.328,.494,.338,.083,rubber);
  pad(0,.331,-.277,.423,.222,.028,teal);
  for(let i=-3;i<=3;i++)pad(.053*i,.334,-.26,.018,.143,.013,gray);
  pad(0,.09,.536,.299,.024,.586,teal);
  for(let k=0;k<10;k++)pad(0,.106,.315+.046*k,.26,.012,.008,gray);
  pad(0,.26,1.009,.23,.038,.051,teal);
  const body=ready();
  rod([-.916,0,0],[.916,0,0],.021,rubber,10);
  for(let side of [-1,1]){
    rod([side*.31,0,0],[side*.515,0,0],.026,teal,10);
    rod([side*.603,0,0],[side*.631,0,0],.023,white);
    rod([side*.653,0,0],[side*.676,0,0],.023,metal);
    rod([side*.703,0,0],[side*.721,0,0],.044,rubber);
    const profile=[[.765,.012],[.82,.043],[.95,.095],[1.112,.108],[1.187,.083],[1.224,.04],[1.231,0]];
    for(let j=1;j<profile.length;j++){
      for(let edge of [-1,1]){
        const at=(idx,outer)=>{
          const [d,w]=profile[idx];return [d*side,outer?edge*w:0,(outer?.032:0)-.019*edge*side*(outer?1:0)]
        };
        quad(at(j-1,false),at(j-1,true),at(j,true),at(j,false),j===4?white:j>=5?teal:edge===1?rail:shell)
      }
    }
    rod([side*.809,0,.001],[side*1.01,0,.001],.009,cord)
  }
  const paddle=ready();
  const foamGeom=new T.BufferGeometry(),foamPositions=[],foamIndices=[];
  for(const s of [-1,1])for(let i=0;i<22;i++){
    const t=i/21,z=1.62-t*4.3,x=.124+.39*(1-Math.exp(-5*t))+.59*t*t;
    const j=foamPositions.length/3,w=.008+.113*Math.sin(t*Math.PI)*(.76+.21*Math.cos(i*2.3));
    foamPositions.push(s*x,.032,z,s*(x+w),.032,z);
    if(i)foamIndices.push(j-2,j,j+1,j-2,j+1,j-1)
  }
  foamGeom.setAttribute('position',new T.Float32BufferAttribute(foamPositions,3));foamGeom.setIndex(foamIndices);
  const foam=new T.Mesh(foamGeom,new T.MeshBasicMaterial({color:'#f5fffb',depthWrite:false,transparent:true,side:T.DoubleSide}));root.add(foam);
  let phase=0,last=-1,motion=0;
  function pose(t,speed,occupied){
    const dt=last<0?0:Math.max(0,Math.min(t-last,.1)),moving=occupied?Math.min(1,Math.abs(speed)/5):0;last=t;
    motion+=(moving-motion)*(1-Math.exp(-10*dt));phase+=dt*(.66+motion*3.5);
    body.position.y=.013*Math.sin(2.77*t);body.rotation.x=.012*Math.sin(t*1.84)-.009*motion;
    body.rotation.z=.014*Math.cos(2.31*t)+.024*motion*Math.sin(phase);
    if(occupied){
      const f=Math.sin(phase);
      paddle.position.set(.063*f*motion,.615+.027*Math.cos(phase*2)*motion+body.position.y,.435-.033*Math.sin(2*phase)*motion);
      paddle.rotation.set(.14*motion,.044+.391*Math.cos(phase)*motion,.038+.557*f*motion,'YXZ');
    }else{
      paddle.position.set(.321,.30+body.position.y,-.04);
      paddle.rotation.set(0,Math.PI*.5,Math.PI,'YXZ')
    }
    foam.visible=motion>.012;
    foam.scale.x=1+.028*motion*Math.sin(9*t);foam.material.opacity=motion*(.43+.086*Math.sin(11*t))
  }
  pose(0,0,false);last=-1;
  return{root,pose,paddle,body}
}
