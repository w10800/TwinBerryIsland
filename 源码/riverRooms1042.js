// West Terraces and Feiting Bay. Install after ShoreVenues10, before physics.
// Partition survey, room models and walk-in stops all use the original lot basis.
const RiverRooms1042=(()=>{
 'use strict';
 const {abs,min,max,cos,sin,hypot,PI,atan2}=Math,pair=[-1,1],tau=2*PI;
 const {oak,plain,ipe,wool,brushed:steel,luminous:lit,travertine:stone,softGlass:glass,hash}=R8;
 const sand=0xe1c398,ivory=0xeee6d4,coal=0x253535,wood=0xaa7956,umber=0x674c38,gold=0xbb925d,
   grey=0xabbcb8,green=0x34594b,sage=0x7a9978,blue=0x3a6c80,ice=0xb0d4cf,light=0xffdda4,clay=0xb4644b;
 const pool=Forms10.pool(),rooms=[],byLot=new Map();
 function store(p,y,H,token,design){
   const o=R8.group(p.title+' · '+token,p.group,0,y,0),m=Forms10.model(o,false);
   const seed=p.lot.index*91+Math.round(y*100)+p.id.charCodeAt(2);
   const accent=[green,clay,blue,0x645473,0x865840,0x1c696b][seed%6];
   const room={id:p.id,y:p.y+y,h:H,label:token,group:o,added:[],doors:[],seed};
   const at=(x,h,z)=>p.at(x,y+h,z);
   function body(x,z,w,d,h,kind='wall',angle=0,bottom=0){
     const q=at(x,bottom,z);
     const item=block(q.x,q.z,w,d,(angle+p.a)/rad,q.y,q.y+h,kind);
     room.added.push({x,z,w,d,h,kind,angle,bottom});return item
   }
   function check(name,x,z,u,v){
     const a=at(x,0,z),b=at(u,0,v);
     room.doors.push({name,x:a.x,y:a.y,z:a.z,yaw:atan2(b.x-a.x,a.z-b.z),pitch:-.129});
   }
   const b=(x,h,z,w,t,d,c,M=plain,a=0)=>m.panel(x,h,z,w,t,d,c,M,0,a?[0,a,0]:null);
   const pin=(a,b,r,c=gold,M=steel,n=6)=>m.pole(a,b,r,c,M,n);
   const disc=(x,h,z,r,d,c,M=plain,n=12)=>m.disc(x,h,z,r,d,c,M,n);
   const quad=(a,b,c,d,C,M=plain)=>m.face(a,b,c,d,C,M);
   function run(x1,z1,x2,z2,lo,h,d,C,M=plain,kind=null){
     const w=hypot(x2-x1,z2-z1),theta=-atan2(z2-z1,x2-x1),x=(x1+x2)*.5,z=(z1+z2)*.5;
     b(x,lo+h*.5,z,w,h,d,C,M,theta);
     if(kind)body(x,z,w,d,h,kind,theta,lo)
   }
   // A stopped timber dado, mullions, deep returns and transom. The
   // opening has no transparent panel or collision between the jambs.
   function panel(x1,z1,x2,z2,h,mat=0){
     const l=hypot(x2-x1,z2-z1),depth=.126,dx=(x2-x1)/l,dz=(z2-z1)/l;
     const P=(t,v=0)=>[x1+dx*t-dz*v,z1+dz*t+dx*v];
     const r=(lo,t,d,c,M)=>run(x1,z1,x2,z2,lo,t,d,c,M);
     const n=Math.ceil(l/1.425);
     body((x1+x2)*.5,(z1+z2)*.5,l+.024,depth,h,'partition',-atan2(z2-z1,x2-x1));
     r(0,.122,.16,umber,oak);
     r(.122,.669,.091,mat===2?accent:wood,oak);
     r(.796,.053,.143,gold,steel);
     r(h-.193,.193,.161,umber,oak);
     r(h-.211,.021,.143,light,lit);
     if(mat===1){
       const a=.834,t=h-.225;
       for(let i=0;i<n*17;i++){
          const pos=(u,v)=>{const [x,z]=P((i+u)*l/(n*17),.041*cos((i+u)*PI+.27*v));return [x,a+v*(t-a),z]};
          quad(pos(0,0),pos(1,0),pos(1,1),pos(0,1),i%2?ivory:0xcec1a4,wool)
       }
     }else{
       r(.848,h-1.051,.041,mat===2?ice:ivory,mat===2?glass:wool);
       if(mat===2)r(1.386,.063,.052,0x6c918e,steel);
       else r(2.139,.034,.078,wood,oak)
     }
     for(let j=0;j<=n;j++){
       const [x,z]=P(l*j/n);b(x,h/2,z,.108,h,.108,wood,oak)
     }
     if(mat!==2)for(let i=0;i<n*4;i++){
       const t=l*(i+.5)/(n*4),a=P(t);
       b(a[0],(h+.637)*.5,a[1],.029,h-1.026,.134,i%4===0?gold:wood,i%4===0?steel:oak,-atan2(dz,dx))
     }
   }
   function portal(x1,z1,x2,z2,top,span=2.15,kind=2){
     const l=hypot(x2-x1,z2-z1),f=(l-span)/(2*l),a=[x1+(x2-x1)*f,z1+(z2-z1)*f],c=[x2-(x2-x1)*f,z2-(z2-z1)*f];
     panel(x1,z1,...a,top,kind);panel(...c,x2,z2,top,kind);
     run(...a,...c,2.493,top-2.493,.162,wood,oak,'partition');
     run(...a,...c,2.473,.022,.108,light,lit);
     run(...a,...c,.003,.011,.211,gold,steel);
     for(let q of [a,c]){
        b(q[0],1.238,q[1],.141,2.48,.141,umber,oak);
        b(q[0],1.176,q[1],.157,.308,.157,gold,steel)
     }
   }
   function roundTop(x,h,z,w,d,t,r,c,M){
      const p=(i,height)=>{
        const j=i%12,k=Math.floor(j/3),a=k*PI/2+j%3*PI/4;
        return [x+(k===0||k===3?1:-1)*(w*.5-r)+r*cos(a),height,z+(k<2?1:-1)*(d*.5-r)+r*sin(a)]
      };
      for(let i=0;i<12;i++)quad(p(i,h),p(i,h+t),p(i+1,h+t),p(i+1,h),c,M);
      for(let i=0;i<5;i++){
         quad(p(11-i,h+t),p(10-i,h+t),p(i+1,h+t),p(i,h+t),c,M);
         quad(p(i,h),p(i+1,h),p(10-i,h),p(11-i,h),c,M)
      }
   }
   function turn(x,h,z,s,rows,c,M=plain,n=12){
     const pt=(i,j)=>[x+rows[j][0]*s*cos(tau*i/n),h+s*rows[j][1],z+rows[j][0]*s*sin(tau*i/n)];
     for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)quad(pt(i,j-1),pt(i,j),pt(i+1,j),pt(i+1,j-1),c,M)
   }
   function low(x,z,w,d,h,tone=accent){
     body(x,z,w,d,h,'cabinet');
     b(x,.079,z,w-.153,.158,d-.126,coal,ipe);
     b(x,h*.5+.034,z,w-.062,h-.169,d-.061,umber,oak);
     const n=Math.ceil(w/.751);
     for(let j=0;j<n;j++){
       const u=x+((j+.5)/n-.5)*(w-.081);
       b(u,h*.5+.031,z+d*.5-.029,(w-.081)/n-.019,h-.211,.051,j%3?tone:wood,oak);
       b(u,h-.194,z+d*.5+.011,.167,.016,.034,gold,steel)
     }
     roundTop(x,h-.062,z,w,d,.062,.126,ivory,stone)
   }
   function mat(x,z,w,d,c){
      b(x,.009,z,w,.018,d,c,wool);
      for(let k of pair){
         b(x+k*(w*.5-.099),.021,z,.025,.008,d-.097,ivory,wool);
         b(x,.021,z+k*(d*.5-.099),w-.097,.008,.021,ivory,wool)
      }
   }
   function books(x,h,z,w,n){
      for(let j=0;j<n;j++){
        const u=x+(j+.5-n*.5)*w/n,H=.194+.15*hash(seed,j);
        b(u,h+H/2,z,w/n-.011,H,.187,[ivory,accent,wood,blue,clay][(j+seed)%5],wool);
        b(u,h+H*.707,z+.096,w/n*.65,.028,.01,gold,plain)
      }
   }
   function tea(x,h,z){
      roundTop(x,h,z,.821,.484,.036,.064,umber,ipe);
      turn(x,h+.036,z,1,[[.067,0],[.109,.037],[.109,.121],[.061,.164],[.013,.181]],accent,plain,14);
      disc(x,h+.235,z,.022,.047,gold,steel,9);
      m.pipe([[x+.089,h+.142,z],[x+.171,h+.16,z],[x+.174,h+.08,z],[x+.089,h+.069,z]],.013,wood,oak,5,7);
      m.pipe([[x-.074,h+.084,z],[x-.137,h+.106,z],[x-.172,h+.168,z],[x-.214,h+.173,z]],.018,accent,plain,6,7);
      for(let k of pair){
         const u=x+k*.261,v=z+.083;
         turn(u,h+.036,v,1,[[.037,0],[.069,.059],[.063,.067],[.051,.031]],ivory,plain,10);
         disc(u,h+.089,v,.059,.005,0xa16e32,plain,10)
      }
   }
   function spa(x,y,z){
      for(let j=0;j<3;j++){
        const u=x-.247+.222*j;
        disc(u,y+.088,z,.074,.176,j===0?0x674326:accent,plain,10);
        disc(u,y+.115,z,.075,.067,ivory,wool,10);
        disc(u,y+.194,z,.034,.044,gold,steel,10);
        b(u,y+.224,z+.023,.032,.016,.089,gold,steel)
      }
   }
   function towels(x,h,z){
      for(let i=0;i<3;i++){
        const y=h+.085+(i===2?.148:0),u=x+(i-.5)*.18*(i===2?0:1);
        pin([u,y,z-.176],[u,y,z+.176],.085,i===0?accent:ivory,wool,12);
        pin([u,y,z-.183],[u,y,z-.174],.051,i===0?ice:0xcdbda0,wool,10);
        pin([u,y,z+.039],[u,y,z+.08],.089,gold,wool,12)
      }
   }
   function plant(x,z,r=.424,h=1.55){
      body(x,z,1.88*r,1.88*r,h*.8,'pot');
      turn(x,0,z,r,[[.67,0],[.97,.389],[1,1.36],[.863,1.37],[.794,1.265]],accent,plain);
      disc(x,r*1.249,z,r*.85,.062,umber,ipe);
      for(let i=0;i<16;i++){
         const a=i*2.4,d=r*(.879+.957*hash(seed,i)),H=h*(.251+.507*hash(i,seed));
         const p=(u,k)=>[x+d*(cos(a)*u+sin(a)*k),r*1.276+u*H*(1.581-.671*u)-abs(k)*.722,z+d*(sin(a)*u-cos(a)*k)];
         for(let k of pair){
           quad(p(0,0),p(.28,.113*k),p(.612,.188*k),p(.53,0),k<0?green:sage,plain);
           quad(p(.53,0),p(.612,.188*k),p(1,0),p(.791,0),i%2?0x52795a:0x72925b,plain)
         }
      }
   }
   function basin(x,y,z){
      turn(x,y,z,1,[[.111,0],[.219,.03],[.286,.163],[.268,.168],[.209,.065],[.012,.038]],ivory,stone,14);
      disc(x,y+.046,z,.042,.018,grey,steel,9);
      m.pipe([[x-.225,y,z-.236],[x-.225,y+.328,z-.236],[x-.099,y+.402,z-.176],[x-.05,y+.316,z-.094]],.019,gold,steel,7,8)
   }
   function lamp(x,z,top,h,r=.224){
      pin([x,top,z],[x,h,z],.009,coal,steel,4);
      turn(x,h,z,r,[[.958,0],[1,.348],[.593,.878],[.126,1.007]],wood,oak,16);
      disc(x,h-.012,z,r*.933,.019,light,lit,16)
   }
   function leafArt(x,y,z,w,h,flip=1){
      b(x,y,z,w+.137,h+.14,.104,wood,oak);b(x,y,z+.064*flip,w,h,.027,ivory,wool);
      pin([x+w*.216,y+h*.196,z+.079*flip],[x+w*.216,y+h*.196,z+.096*flip],h*.131,clay,plain,18);
      for(let j=0;j<4;j++)for(let i=0;i<18;i++){
          const p=(k,f)=>[x+w*(k/18-.5),y+h*(f?-.484:.13-j*.13+.08*cos(k*.653+seed+j*.7)+.039*sin(k*1.45+seed)),z+(.101+j*.009)*flip];
          quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),[ice,sage,accent,coal][j],plain)
      }
   }
   design({p,H,at,check,body,b,pin,disc,quad,run,panel,portal,roundTop,turn,low,mat,books,tea,spa,towels,plant,basin,lamp,leafArt,accent,seed,m});
   m.end();rooms.push(room);
   const list=byLot.get(p.id)||[];list.push(room);byLot.set(p.id,list)
 }
 function mountain(p){
   const A=p.lot.group==='A',info=p.info,floors=info.floors;
   for(let j=0;j<floors.length;j++){
     const y=floors[j],upper=j===floors.length-1,h=upper?2.8:floors[j+1]-y-.293;
     const acts=info.actions.filter(a=>a.y===y);
     const focus=acts.find(a=>a.kind===(A?(j&&!upper?'bed':'bath'):(j?'seat':'work')));
     const s=Math.sign(focus.x);
     store(p,y,h,info.programs[j],({b,pin,disc,quad,check,body,panel,portal,run,turn,low,mat,books,tea,spa,towels,plant,basin,lamp,leafArt,accent})=>{
       if(!j){
          // Leave the full-width entry, sightline to the lift and both
          // cross-corridors to the original shop and wet room.
          const u=-s*6.17;
          portal(u-3.037,-1.284,u+3.037,-1.284,h,2.237,2);
          panel(-s*3.133,-1.284,-s*3.133,-2.85,h,0);
          panel(-s*3.133,-4.883,-s*3.133,-7.696,h,1);
          mat(u,-3.915,5.178,3.984,0x967a59);
          low(u,-6.796,4.826,.851,.947);
          tea(u,.947,-6.629);books(u-1.48,.948,-6.813,1.046,9);
          if(A)towels(u+1.41,.948,-6.78);else spa(u+1.39,.948,-6.773);
          leafArt(u,2.113,-7.256,4.214,1.571);
          b(u,1.454,-7.345,4.512,2.907,.161,umber,oak);body(u,-7.338,4.553,.172,2.916);
          if(A){
             panel(s*3.156,3.487,s*9.712,3.487,2.377,1);
             // Bathing guests see the internal screens from the window.
             panel(s*9.854,3.487,s*9.854,1.102,2.377,2);
             panel(s*3.112,-1.868,s*3.112,-.704,2.377,0);
             low(s*8.39,-3.945,1.676,.762,.844);towels(s*8.39,.846,-3.995)
          }else{
             panel(s*3.144,-6.353,s*3.144,-2.988,2.81,2);
             low(s*6.093,-4.832,3.36,.852,.868);
             for(let i=-2;i<=2;i++)turn(s*6.093+i*.567,.868,-4.852,.596+.083*(i+2),[[.093,0],[.137,.091],[.154,.177],[.069,.383],[.053,.391]],i%2?accent:ivory)
          }
          check('迎客茶间',-s*3.677,-3.819,u,-5.324);
          return
       }
       if(upper){
          // Remain low on the roof, to keep the existing roof trusses,
          // viewing platform, stargazing and pool photography unobstructed.
          for(let k of pair){
             const u=k*8.387;
             low(u,-4.668,1.721,.815,.768);
             if(k===s&&A){towels(u,.769,-4.669);spa(u-k*.528,.769,-4.627)}else tea(u,.769,-4.684);
             plant(k*8.86,-3.417,.317,1.096)
          }
          return
       }
       for(let k of pair){
          const wet=A&&s===k,anchor=acts.find(a=>a.kind===(wet?'bed':'seat')&&a.x*k>0),v=anchor.z;
          const left=2.958*k,edge=p.id==='jwA3'&&k<0&&j===5,right=(edge?8.819:9.194)*k;
          // Return at the lift side is interrupted exactly on the real
          // approach to the bed or sofa. Keep a clear 1.98 m passage.
          if(wet){
            // The existing curved head screen and a potted tree close
            // the washbasin off on the narrowest façade. Open the inner
            // return directly from the spine at the back of that screen.
            panel(left,-7.701,left,-7.089,h,1);
            run(left,-7.089,left,-5.493,2.363,h-2.363,.148,wood,oak,'partition');
            panel(left,-5.493,left,v-1.035,h,1)
          }else panel(left,-7.701,left,v-1.035,h,0);
          if(v+1.035<.284)panel(left,v+1.035,left,.653,h,wet?1:2);
          panel(left,.653,right,.653,h,wet?1:2);
          if(!edge)panel(right,.653,right,-4.694,h,wet?2:0);
          panel(right,-6.655,right,-7.72,h,2);
          b(k*6.08,h-.147,.818,6.382,.273,.268,umber,oak);
          b(k*6.08,h-.298,.908,6.281,.019,.047,light,lit);
          run(left,v-1.035,left,v+1.035,2.341,h-2.341,.167,wood,oak,'partition');
          run(left,v-1.035,left,v+1.035,2.302,.041,.119,gold,steel);
          run(left,v-1.035,left,v+1.035,.004,.018,.192,gold,steel);
          if(wet){
             low(6.047*k,-7.191,4.672,.804,.893);
             basin(k*6.222,.893,-7.108);spa(k*5.287,.894,-7.118);towels(k*7.663,.894,-7.195);
             for(let d of pair){
                const a=k*6.087+d*2.136;
                b(a,1.672,-7.381,.071,1.513,.138,wood,oak)
             }
             b(k*6.087,1.847,-7.381,4.223,1.053,.126,wood,oak);
             b(k*6.087,1.847,-7.292,4.103,.922,.06,grey,steel);
             b(k*6.087,2.421,-7.351,4.355,.072,.25,light,lit);
             body(k*6.087,-7.369,4.415,.242,1.514,'partition',0,.889);
             // The head recess remains clear for the original lying camera.
             for(let d of pair){
               const u=k*6.04+d*1.764;
               lamp(u,-4.813,h,2.116,.169)
             }
             mat(k*6.082,-.231,5.699,1.199,0x7d927e);
             check('盥洗台',k*6.278,-6.251,k*6.051,-7.099);
             check('理疗间',k*3.631,v,k*6.05,-2.979)
          }else{
             const z=anchor.z-1.124;
             mat(k*6.081,z+.65,5.334,3.617,(j+p.lot.index)%2?0x8d715a:0x6b8076);
             if(!A&&k===s){
                low(k*6.082,-6.832,4.494,.799,.88);
                if(p.lot.index===0||p.lot.index===2)tea(k*6.082,.881,-6.832);
                else books(k*6.082,.881,-6.832,2.86,21)
             }
             // The changing display faces the interior, away from the glass.
             if(j%3===1||!A){
                for(let i=0;i<6;i++){
                  const x=k*6.075+(i-2.5)*.542,H=.498+.229*sin(i*1.137+j);
                  b(x,1.456,.534,.491,H+.29,.087,[ivory,accent,gold][i%3],wool);
                  b(x,1.456+.5*(H+.28),.518,.499,.037,.098,wood,oak)
                }
             }else leafArt(k*6.087,1.666,.518,3.792,1.221,-1);
             check('临窗休息间',k*3.631,v,k*6.08,z)
          }
          if(!wet)lamp(k*4.733,-1.101,h,2.318,.254)
       }
     })
   }
 }
 // A separate salon, demonstration studio and dressing bay for every
 // intermediate floor. The common river promenade remains outside these rooms.
 function hotel(p){
   const H=p.info.levels;
   for(let j=1;j<=9;j++){
     const h=H[j+1]-H[j]-.36,s=j%2?1:-1,x=6.17*s,z=-3.341;
     store(p,H[j],h,p.info.labels[j],({body,check,panel,portal,run,b,disc,pin,quad,low,lamp,tea,mat,books,leafArt,plant,spa,towels,basin,turn,roundTop,accent,m})=>{
       const kind=j%3,desk=-s*7.45;
       // The 2.65 m salon entrance is centred on the original seat action.
       for(let k of pair){
          const outer=k===s?10.231:13.149,entry=k===s?6.17:7.636;
          const chamber=k===s?2.109:2.123;
          portal(k*chamber,-.257,k*outer,-.257,h,k===s?2.65:2.973,2);
          panel(k*chamber,-.257,k*chamber,-8.427,h,kind===2?1:0);
          panel(k*outer,-.257,k*outer,-8.427,h,2);
          panel(k*chamber,-8.427,k*outer,-8.427,h,0);
          // Recessed ceiling channels and pendant wires terminate at the slab.
          const w=outer-chamber;
          for(let i=0;i<5;i++){
             const u=entry*k+(i-2)*.843;
             b(u,h-.093,-4.301,.157,.181,7.963,wood,oak);
             if(!(i%2))b(u,h-.19,-4.306,.052,.023,7.896,light,lit)
          }
          b(k*entry,2.746,-.163,2.962,.322,.095,accent,oak);
          for(let i=0;i<3;i++)b(k*entry+(i-1)*.676,2.758,-.105,.32,.034,.023,gold,steel);
          run(k*chamber,-.257,k*outer,-.257,.014,.092,.24,gold,steel);
          mat(k*entry,-4.081,w-1.362,6.846,k>0?0xb4bdbb:0xcbb193);
          b(k*14.012,.042,j%2?4.763:5.432,3.56,.083,.937,umber,ipe);
          tea(k*14.19,.474,(j%2?4.763:5.432)+1.721);
          mat(k*14.013,(j%2?4.763:5.432)+.722,4.719,3.178,0x91a6ab)
       }
       // A perpendicular wet bay with a real entry accessible from the east/west aisle.
       const u=14.304*s;
       const a=u-2.22,v=u+2.22;
       portal(a,-1.136,v,-1.136,h,1.685,1);
       panel(a,-1.136,a,-7.719,h,0);panel(v,-1.136,v,-7.719,h,0);
       panel(a,-7.719,v,-7.719,h,0);
       low(u,-6.975,3.543,.897,.883,accent);
       basin(u-.733,.883,-6.977);spa(u+.157,.884,-6.759);towels(u+1.071,.884,-6.936);
       b(u,1.876,-7.613,3.262,1.564,.078,wood,oak);
       b(u,1.876,-7.562,3.069,1.407,.035,grey,steel);
       b(u,2.692,-7.461,3.167,.061,.227,wood,oak);
       b(u,2.651,-7.371,2.911,.018,.022,light,lit);
       low(u-1.529,-3.522,.839,2.719,1.949,accent);
       low(u+1.431,-3.288,1.013,2.377,.47,wood);
       towels(u+1.448,.47,-3.642);
       mat(u,-4.827,1.497,2.683,0xaf9574);
       check('盥洗与备品间',u,-4.1,u,-7.1);
       // The lounge coffee table was floating above the carpet.
       b(x,.078,-2.641,2.278,.124,.826,umber,ipe);
       tea(x,.523,-2.641);
       b(x-.883,.541,-2.611,.453,.036,.298,accent,wool,.153);
       b(x-.883,.563,-2.611,.436,.011,.286,ivory,plain,.153);
       for(let a of pair){
          const t=x+2.832*a;
          roundTop(t,.021,-4.246,.771,.569,.903,.164,wood,oak);
          body(t,-4.246,.771,.903,.59,'table');
          lamp(t,-4.246,h,1.684,.272);
          books(t,.591,-4.224,.617,5)
       }
       check('会客室',x,-1.252,x,-4.163);
       check('主题工坊',desk,-1.317,desk,-3.419);
       check('临江阅览室',2.452,3.188,1.339,5.926);
       // River reading and private discussion, with a side opening beyond the car.
       portal(-4.215,2.256,5.006,2.256,h,2.542,2);
       panel(5.006,2.256,5.006,6.798,h,1);
       panel(-4.215,2.256,-4.215,6.792,h,0);
       const tone=j%3===1?0x376867:j%3===2?0x916657:0x365579;
       mat(.352,5.321,7.42,4.46,0xaaa893);
       for(let k of pair){
          const w=.356+k*2.741;
          roundTop(w,.023,5.27,1.245,.297,3.112,.233,umber,oak);
          roundTop(w,.32,5.27,1.276,.216,3.129,.243,tone,wool);
          roundTop(w+.476*k,.531,5.27,.241,.592,3.11,.099,ivory,wool);
          b(w+k*.313,.743,5.517,.274,.512,.603,k>0?accent:clay,wool,.124*k);
          body(w,5.27,1.281,3.135,1.105,'seat');
          plant(w,7.394,.331,1.449)
       }
       roundTop(.341,.027,5.241,1.763,.462,1.276,.368,wood,oak);
       roundTop(.341,.489,5.241,1.893,.062,1.411,.37,ivory,stone);
       body(.341,5.241,1.901,1.412,.557,'table');
       tea(.341,.552,5.241);
       for(let k of pair)lamp(.341+k*.791,5.27,h,2.287,.303);
       // Distinct operating surfaces, wall displays and equipment per department.
       const D=desk,T=1.019;
       low(D,z,4.71,1.429,T,tone);
       for(let k of pair)lamp(D+k*1.306,z,h,2.429,.249);
       if(j===1||j===3||j===7){
          for(let q=-2;q<=2;q++){
             const x0=D+q*.841;
             if(j===7&&q===0){
               turn(x0,T,z,.841,[[.281,.012],[.384,.051],[.194,.129],[.175,.149]],gold,steel);
               disc(x0,T+.241,z,.048,.237,wood,oak);
               m.hoop(x0,T+.692,z,.411,.021,gold,steel,'z',23);
               m.hoop(x0,T+.692,z,.377,.016,grey,steel,'x',24)
             }else{
               const V=T+.1835;
               b(x0,T+.082,z,.684,.166,.738,wood,oak);
               for(let k of pair){
                 b(x0+k*.156,V,z,.32,.035,.417,q%2?clay:blue,wool,k*.043);
                 b(x0+k*.156,V+.019,z,.303,.014,.403,ivory,plain,k*.043);
                 for(let t=0;t<5;t++)b(x0+k*.156,V+.028,z+.067*t-.127,.203,.005,.012,j===3?[sage,blue,clay,gold,accent][t]:umber,plain)
               }
               books(x0,T+.163,z-.274,.53,4)
             }
          }
       }else if(j===2||j===9){
          for(let k of pair){
             const u=D+1.136*k;
             for(let s of pair)pin([u+.037*s,T+.417,z-.202],[u+.329*s,T,z-.297],.021,wood,oak);
             pin([u,T+.461,z-.204],[u,T,z+.261],.019,wood,oak);
             leafArt(u,T+.675,z-.101,1.167,.786);
             if(j===2){
                b(u,T+.163,z+.223,.487,.326,.315,coal,steel);
                pin([u,T+.173,z+.353],[u,T+.173,z+.547],.119,grey,steel,14);
                pin([u,T+.173,z+.546],[u,T+.173,z+.571],.099,blue,plain,14)
             }else for(let i=0;i<5;i++)disc(u+(i-2)*.184,T+.032,z+.329,.071,.064,[green,clay,blue,gold,coal][i])
          }
       }else if(j===5){
          for(let k=-4;k<=4;k++){
             pin([D+k*.434,T+.137,z-.442],[D+k*.434,T+.137,z+.46],.129,[ivory,accent,sage,clay,ice][(k+4)%5],wool,11);
             pin([D+k*.434,T+.137,z-.116],[D+k*.434,T+.137,z-.061],.134,sand,wool,11)
          }
       }else{
          for(let i=0;i<4;i++){
             const u=D+(i-1.5)*1.074;
             if(j===8){
                turn(u,T,z,.919,[[.134,0],[.219,.159],[.221,.258],[.117,.46],[.119,.498],[.084,.491]],i%2?ice:blue,plain,19);
                disc(u,T+.119,z,.198,.021,gold,steel)
             }else if(j===4){
                b(u,T+.043,z,.654,.086,.654,coal,ipe);
                m.hoop(u,T+.437,z,.356,.037,i%2?gold:blue,steel,i%2?'x':'z',16)
             }else tea(u,T,z)
          }
       }
       for(let k of pair){
          const xx=D+k*3.624;
          low(xx,-2.239,1.14,1.09,1.002,tone);
          turn(xx,1.002,-2.239,.937,[[.12,0],[.256,.139],[.24,.33],[.107,.549],[.102,.61]],k>0?blue:ivory)
       }
     })
   }
 }
 function bathhouse(p){
   const a=p.info,H=a.levels;
   for(let j=1;j<5;j++){
      const h=H[j+1]-H[j]-.36;
      store(p,H[j],h,a.labels[j],({b,body,panel,portal,mat,tea,basin,low,spa,towels,plant,lamp,check,books,run,turn,disc,roundTop,accent})=>{
        for(let k of pair){
           const x=(13.477-j*.792)*.731*k,l=x-3.921,r=x+3.921;
           // Existing tea table, original pendant, upholstered bench and
           // light wall are enclosed by this return, facing the new door.
           portal(l,-1.163,r,-1.163,h,2.429,j%2?1:2);
           for(let u of [l,r])panel(u,-1.163,u,-7.459,h,u*k>0?2:0);
           mat(x,-4.369,6.64,4.994,k<0?0xad9978:0x839893);
           check('浴后休憩室',x,-2.061,x,-5.301);
           const station=x+2.898*k;
           low(station,-3.487,1.062,1.343,.853);
           if(j===4||k>0&&j===2)tea(station,.853,-3.528);
           else{towels(station,.854,-3.691);spa(station,.854,-3.092)}
           plant(x-2.931*k,-5.797,.386,1.687)
        }
        // Changing room, reached to the side of the stock lift behind
        // two fabric returns. The river access is outside the room.
        const X=-3.688;
        portal(-5.678,1.832,-1.698,1.832,h,1.77,1);
        for(let u of [-5.678,-1.698])panel(u,1.832,u,6.339,h,0);
        panel(-5.678,6.339,-1.698,6.339,h,1);
        low(X,5.833,3.562,.802,.827);
        basin(X,.827,5.844);towels(X-1.031,.827,5.838);spa(X+1.178,.827,5.778);
        b(X,1.942,6.197,3.045,1.478,.092,wood,oak);
        b(X,1.942,6.141,2.896,1.373,.029,grey,steel);
        b(X,2.696,6.082,2.958,.066,.129,light,lit);
        low(-5.121,3.387,.827,1.911,.502);
        towels(-5.122,.502,3.566);lamp(X,4.126,h,2.497,.332);
        check('更衣与梳洗',X,3.731,X,5.723);
        const tone=[null,blue,clay,green,0x99574a][j],cx=j===3?6.839:j===1?5.383:5.592;
        const w=j===3?10.983:j===1?8.961:7.35;
        if(j===2||j===4)for(let k of pair)panel(cx+k*w/2,.616,cx+k*w/2,5.662,3.124,j===2?2:1);
        for(let k of pair){
           const u=j===3&&k>0?9.375:cx+k*(w*.5-1.16);
           if(j===3||j===1)panel(u-1.089,5.921,u+1.089,5.921,2.221,1);
           low(u,5.491,1.984,.692,.815,tone);
           if(j===1||j===3){towels(u-.419,.816,5.489);spa(u+.411,.816,5.496)}
           else if(j===4)tea(u,.815,5.327);
           else{
             for(let t=-2;t<=2;t++){
               const v=u+t*.359;
               turn(v,.815,5.327,1,[[.086,0],[.14,.081],[.128,.274],[.056,.321],[.056,.388]],t%2?clay:sage);
               disc(v,1.219,5.327,.066,.047,gold,steel)
             }
           }
           if(j!==3)lamp(u,4.914,h,2.481,.246)
        }
        if(j===1)panel(11.489,.714,11.489,5.761,2.225,1);
        if(j===2||j===4){
           run(cx-w/2,.643,cx+w/2,.643,3.141,.122,.137,wood,oak);
           run(cx-w/2,.643,cx+w/2,.643,3.11,.034,.065,light,lit)
        }
      })
   }
 }
 function terraces(p){
   const key=p.id,loft=p.info.contact?.find(a=>a.y>3.7),s=p.lot.group==='D'?1:-1;
   if(loft&&key!=='jwC4')store(p,loft.y,3.8,'楼上回廊',({b,pin,body,low,books,tea,spa,towels,turn,disc,leafArt,check,accent})=>{
     // Freestanding vitrines set behind the stair line, outside the
     // centre bay. The narrow mezzanine retains its view down through the void.
     for(let side of pair){
       const x=1.743*side,z=s*5.991;
       low(x,z,1.143,.623,.821);
       if(key==='jwC5'){
         b(x,1.021,z,.579,.399,.311,coal,steel);
         pin([x,1.022,z],[x,1.022,z-s*.268],.153,wood,oak,14);
         pin([x,1.022,z-s*.268],[x,1.022,z-s*.29],.137,blue,steel,14);
         b(x+.206,1.237,z,.095,.041,.098,gold,steel)
       }else if(key==='jwC3')books(x,.822,z,.887,10);
       else if(key==='jwC1'){
          leafArt(x,1.289,z+s*.113,.881,.691,-s);
          b(x,.931,z+s*.148,.714,.215,.111,wood,oak)
       }else if(key==='jwD4'){
          if(side>0)towels(x,.823,z);else spa(x,.823,z)
       }else{
          for(let q=-1;q<=1;q++){
             const u=x+q*.347;
             turn(u,.821,z,1,[[.113,0],[.152,.198],[.129,.198],[.128,.163]],q%2?ivory:clay,stone);
             disc(u,.997,z,.123,.019,umber,ipe);
             for(let j=-1;j<=1;j++){
                const v=1.252+.157*cos(q+j);
                pin([u,.987,z],[u+j*.093,v,z-j*.072],.008,green,plain,4);
                disc(u+j*.093,v,z-j*.072,.059,.055,j%2?sage:accent,wool,7)
             }
          }
       }
       check('窗间陈列',x,s*4.699,x,z)
     }
   });
   if(!/^jw(C[26]|D[246])$/.test(key))return;
   const clayroom=key==='jwC2',loom=key==='jwC6',bath=key==='jwD4';
   store(p,.026,loft?3.858:5.81,p.title+' · 备料室',({m,b,pin,disc,body,panel,portal,low,tea,spa,towels,basin,turn,check,mat,books,accent})=>{
     // Wrap the existing retail island with a return that opens into the
     // preparation area. There is no new charge, route or menu for stock.
     const x=-8.341,top=2.602;
     // The original cashier already has two 3.14 m back panels.
     // In the garden pavilions they are flanked by fixed planter columns.
     if(key==='jwD2'||key==='jwD6'){
        const u=-7.796;
        low(u,-3.239,1.354,.808,.884,sage);
        basin(u-.284,.886,-3.194);spa(u+.342,.885,-3.223);
        panel(-8.517,-3.766,-7.131,-3.766,2.367,2);
        panel(-7.131,-3.766,-7.131,-2.318,2.367,2);
        b(u,1.393,-3.569,1.24,.074,.313,wood,oak);
        for(let i=-2;i<=2;i++)turn(u+i*.221,1.432,-3.505,.706,[[.076,0],[.123,.127],[.093,.271],[.058,.316]],i%2?green:ivory);
        check('育苗水槽',u,-1.682,u,-3.239)
     }else{
       panel(-9.457,2.929,-9.457,-2.668,top,0);
       panel(-7.131,-2.667,-9.457,-2.667,top,0);
       low(x,-2.055,2.046,.903,.887,accent);
       low(-8.977,.575,.739,2.921,.891,wood);
       mat(-7.878,.517,1.082,2.962,0xb49c7d);
       check('材料准备间',-7.855,.493,x,-1.944);
       for(let k of pair)b(x+k*.542,1.588,-2.464,.917,.049,.368,wood,oak);
       if(bath){
         basin(x,.887,-2.011);towels(x+.708,.887,-2.046);spa(x-.664,.887,-2.016);
         for(let k of pair){
           towels(-8.977,.892,.661+.767*k);
           spa(x+k*.542,1.613,-2.468)
         }
       }else if(loom){
         for(let i=0;i<7;i++){
           const color=[green,clay,blue,ivory,sage,gold,accent][i];
           pin([x-.833+i*.277,1.015,-2.451],[x-.833+i*.277,1.015,-1.689],.125,color,wool,12);
           pin([x-.833+i*.277,1.015,-1.832],[x-.833+i*.277,1.015,-1.792],.129,gold,steel,12);
           const z=-.53+i*.369;
           disc(-8.977,1.162,z,.143,.542,color,wool,10);
           disc(-8.977,1.45,z,.074,.081,wood,oak,10)
         }
         for(let k of pair)books(x+k*.542,1.612,-2.452,.736,6)
       }else{
         for(let k of pair){
           for(let i=-1;i<=1;i++)turn(x+.536*k+.252*i,1.613,-2.438,.741,[[.061,0],[.143,.136],[.048,.284],[.047,.327],[.023,.31]],i%2?accent:clay,stone);
           turn(-8.977,.891,.527+k*.706,1.006,[[.11,0],[.236,.15],[.087,.377],[.089,.443],[.072,.43]],k>0?clay:sage);
         }
         basin(x-.413,.888,-2.034);towels(x+.533,.888,-2.053)
       }
     }
     if(!loft){
        const u=key==='jwD2'?6.815:7.913,edge=key==='jwD2'?8.297:9.527;
        panel(6.217,2.942,edge,2.942,2.639,1);
        panel(edge,2.942,edge,-3.81,2.639,0);
        low(u,-2.478,2.622,1.19,.871,accent);
        if(clayroom){
           disc(u,.949,-2.478,.497,.161,coal,steel,24);
           turn(u,1.029,-2.478,1.456,[[.154,0],[.198,.087],[.239,.223],[.23,.284],[.211,.283],[.095,.044]],clay,stone,24);
           pin([u+.894,.92,-2.842],[u+.894,.92,-2.038],.042,wood,oak)
        }else if(loom){
           for(let a=-3;a<=3;a++){
              const v=u+.337*a;
              disc(v,1.193,-2.611,.113,.642,a%2?clay:ivory,wool);
              disc(v,1.515,-2.611,.137,.036,wood,oak)
           }
        }else{
           basin(u,.873,-2.389);spa(u+.836,.871,-2.431);
           towels(u-.887,.872,-2.459)
        }
        check('工序台',u,-.497,u,-2.478)
     }
   })
 }
 function diningRooms(p){
   const ember=p.id==='jwE3';
   store(p,.024,4.4,p.title+' · 临湖卡座',({b,disc,pin,body,panel,roundTop,tea,low,turn,mat,plant,check,accent})=>{
     for(let k of pair){
       const cx=ember?10.441:11.134*k,cz=ember?3.247*k:1.556,shade=ember?0x924e40:0xb79955;
       if(!ember||k>0){
          const ux=ember?8.293:9.022*k;
          panel(ux-3.231,ember?0:-1.016,ux+3.231,ember?0:-1.016,1.437,2)
       }
       const sign=ember?1:k;
       roundTop(cx,.023,cz,1.046,3.117,.281,.248,umber,oak);
       roundTop(cx,.304,cz,1.138,3.176,.222,.261,shade,wool);
       roundTop(cx+sign*.452,.524,cz,.224,3.153,.631,.101,wood,oak);
       body(cx,cz,1.144,3.181,1.167,'seat');
       const t=cx-sign*1.173;
       disc(t,.067,cz,.386,.133,wood,oak,18);
       disc(t,.414,cz,.087,.562,gold,steel,12);
       disc(t,.727,cz,.544,.071,ivory,stone,24);
       body(t,cz,1.067,1.074,.761,'table');tea(t,.763,cz);
       for(let i of pair){
         b(cx+.237*sign,.771,cz+i*.897,.199,.474,.671,i>0?ivory:accent,wool);
         disc(t,.766,cz+.387*i,.112,.01,gold,steel,13)
       }
       check('临湖茶几',t,cz+1.324,t,cz)
     }
     if(ember){
       panel(-10.122,-5.477,-10.122,4.149,2.186,2);
       low(-10.978,-4.806,1.201,.91,.921);
       for(let i=-1;i<=1;i++)turn(-10.987+i*.337,.921,-4.808,1,[[.095,0],[.139,.246],[.058,.355],[.059,.444]],i?green:clay);
       check('炉台后场',-10.956,.486,-10.969,-4.816)
     }
   })
 }
 function clubs(p){
   const wing=p.id==='sqC4';
   for(let j=1;j<p.info.localLevels.length;j++){
      const y=p.info.localLevels[j],teaRoom=wing&&j===2;
      store(p,y,4.087,teaRoom?'茶座书案':wing?'风向实验台':'攀岩备具台',({m,b,body,run,pin,disc,low,tea,books,plant,check,mat,leafArt,turn,accent})=>{
         // Only the solid part of the stair return is backed. Leave the
         // low glass balustrade and the climbing observation cone untouched.
         const x=10.984,z=-3.513;
         low(x,z,3.724,1.073,.913,wing?blue:clay);
         check(teaRoom?'茶座书案':wing?'风向实验台':'备具台',x,-1.751,x,z);
         for(let k of pair){
           const u=x+k*1.768;
           b(u,1.228,z-.459,.101,2.456,.094,gold,steel)
         }
         b(x,2.443,z-.377,3.719,.134,.461,wood,oak);
         b(x,2.368,z-.223,3.41,.021,.039,light,lit);
         body(x,z-.431,3.721,.12,1.633,'partition',0,.911);
         if(teaRoom){
           books(x+1.049,.914,z,1.147,9);tea(x-.556,.914,z);
           leafArt(x,1.753,z-.433,2.644,.919)
         }else if(wing){
           for(let k of [-1,0,1]){
             const u=x+1.072*k;
             disc(u,.973,z,.277,.117,wood,oak);
             disc(u,1.417,z,.029,.834,gold,steel);
             if(k===0){
               for(let t=0;t<3;t++){
                 const a=t*tau/3;
                 const v=[u+.34*cos(a),1.822,z+.34*sin(a)];
                 pin([u,1.822,z],v,.014,gold,steel);
                 m.bulb(...v,.093,.112,.068,clay,plain,[0,-a,0])
               }
             }else{
               m.hoop(u,1.753,z,.373,.027,grey,steel,'z',21);
               disc(u,1.727,z,.044,.399,clay,steel,7);
               b(u,1.631,z,.599,.042,.185,k>0?ice:ivory,wool,.191*k)
             }
           }
         }else{
           b(x,1.651,z-.453,3.492,1.508,.063,umber,oak);
           for(let k of pair){
             const u=x+k*1.056;
             for(let i=0;i<4;i++)m.hoop(u,1.798,z-.364+.045*i,.369,.031,i>1?gold:clay,wool,'z',21);
             pin([u,2.153,z-.483],[u,2.153,z-.141],.061,grey,steel);
             m.bulb(u,1.154,z,.329,.251,.292,k>0?ivory:gold,plain);
             disc(u,.993,z,.323,.073,coal,ipe,14)
           }
           for(let q=-1;q<=1;q++)m.hoop(x+q*.221,1.694,z-.358,.091,.016,grey,steel,'z',13)
         }
         plant(4.976,-3.542,.501,1.787);
         mat(7.835,-1.967,2.103,5.729,wing?0x91a7aa:0xb19b85)
      })
   }
 }
 const cases=[];
 function wings(p){
   const h=p.info.levels[31];
   function point(x,y,z,label,fn,range=1.425,test=null){
     const q=p.at(x,y,z);
     p.actions.push(R8.action(q.x,q.y,q.z,range,label,fn,()=>abs(P.y-q.y)<.783&&(!test||test()),.491))
   }
   store(p,h,7.376,'双帆 · 弧窗观景厅',({b,body,pin,quad,check,disc,low,mat,books,roundTop,tea,plant,lamp,turn,m,run})=>{
     for(let k of pair){
       const axis=k*28.42,X=axis+k*2.869,Z=4.254,dark=k<0?0x1b4153:0x45685b;
       mat(axis+k*4.036,5.469,9.738,6.687,k<0?0x627f8b:0x849b88);
       roundTop(X,0,Z,3.347,1.172,.131,.29,coal,ipe);
       roundTop(X,.131,Z,3.594,1.298,.617,.318,dark,oak);
       roundTop(X,.748,Z,3.648,1.356,.054,.329,gold,steel);
       roundTop(X,.802,Z,3.723,1.419,.121,.354,ivory,stone);
       roundTop(X,.923,Z,3.568,1.302,.064,.302,dark,plain);
       for(let j=-12;j<=12;j++)b(X+j*.119,.439,Z-.659,.035,.517,.041,j%3?wood:gold,j%3?oak:steel);
       body(X,Z,3.719,1.411,1.928,'display');
       for(let i of pair){
         b(X+i*1.719,1.442,Z,.033,.914,1.031,gold,steel);
         b(X+i*1.698,1.442,Z,.014,.887,.975,ice,glass);
         b(X,1.919,Z+i*.539,3.521,.042,.055,gold,steel);
         b(X,1.884,Z+i*.516,3.262,.018,.031,light,lit)
       }
       b(X,1.907,Z,3.483,.047,1.113,0x80aba8,glass);
       b(X,1.459,Z-.54,3.395,.868,.009,grey,glass);
       check(k<0?'镜阵原理台':'临江图鉴',X,2.45,X,Z);
       for(let j=-4;j<=4;j++)lamp(X+j*.49,Z+.519*cos(j*.72),7.376,3.592+.204*(j+4)+.257*cos(j),.171+.049*cos(j));
       for(let j=-5;j<=5;j++){
         const x=axis+k*(j*.824+4.141);
         b(x,7.197,6.218,.14,.329,9.279,j%4?wood:gold,j%4?oak:steel);
         if(!(j%3))b(x,7.015,6.216,.073,.031,9.213,light,lit)
       }
       // A curved jetty, the contour of a caustic on the east, and a helical
       // tide trace on the west. Keep a straight 4.4 m wide crossing at Z=0.
       const ox=axis-7.01*k,oz=4.13;
       const arc=(t,l=0)=>{
          const slope=5.375*sin(t*3.74)/5.441,d=l/hypot(1,slope);
          return [ox+5.441*t-d*slope,oz+1.437*(1-cos(t*3.74))+d]
       };
       for(let i=-7;i<7;i++){
          const a=arc(i/14),c=arc((i+1)/14);
          body((a[0]+c[0])*.5,(a[1]+c[1])*.5,hypot(c[0]-a[0],c[1]-a[1]),1.449,.52,'bench',-atan2(c[1]-a[1],c[0]-a[0]));
          // Adjacent segments share the same radial cuts. No overlapping
          // coplanar caps at the joins, even at grazing view angles.
          for(const [lo,hi,r,color,material] of [[0,.344,.686,umber,oak],[.344,.396,.712,gold,steel],[.396,.52,.724,ivory,stone]]){
             const V=(j,sign,h)=>{const [u,v]=arc(j/14,sign*r);return [u,h,v]};
             for(let sign of pair){
               quad(V(i,sign,lo),V(i+1,sign,lo),V(i+1,sign,hi),V(i,sign,hi),color,material);
               const j=sign<0?i:i+1;
               if(Math.abs(j)===7)quad(V(j,1,lo),V(j,-1,lo),V(j,-1,hi),V(j,1,hi),color,material)
             }
             if(hi===.52)quad(V(i,1,hi),V(i+1,1,hi),V(i+1,-1,hi),V(i,-1,hi),color,material);
             if(lo>0)quad(V(i,1,lo),V(i+1,1,lo),V(i+1,-1,lo),V(i,-1,lo),color,material)
          }
          const [x,z]=arc((i+.5)/14,.238);
          const r=k<0?1.683+.947*cos(.526*i):1.548+.679*sin(.503*i);
          disc(x,.574,z,.157,.109,gold,steel,12);
          pin([x,.624,z],[x,r+1.234,z],.021,coal,steel);
          pin([x,r+1.221,z],[x,7.376,z],.006,grey,steel,4);
          const trace=(step,side)=>{
             const t=step/15,a=(k<0?.51:1.48)*PI*t+.341*i;
             return [x+side*.165*cos(a),.648+(r+.554)*t,z+side*.328*sin(a)]
          };
          for(let n=0;n<15;n++){
             quad(trace(n,-1),trace(n+1,-1),trace(n+1,1),trace(n,1),i%3?(k<0?ice:blue):gold,i%3?steel:oak);
             if(n%2===0)pin(trace(n,1),trace(n+1,1),.009,light,lit,4)
          }
       }
       for(let i of pair){
         const [u,v]=arc(.5*i);
         plant(u+i*.979,v+.371,.438,1.711)
       }
       for(let i of pair)b(axis-6.868*k,.016,1.589*i,13.699,.016,.041,gold,steel);
       check('弧形潮线',ox,2.438,ox,4.421);
       const sx=axis+1.538*k,sz=10.938;
       for(let i of pair){
         const u=sx+i*1.637;
         roundTop(u,.011,sz,1.906,1.289,.177,.376,umber,oak);
         roundTop(u,.188,sz,2.038,1.292,.321,.297,dark,wool);
         roundTop(u,.497,sz-.415,2.117,.44,.625,.213,wood,oak);
         b(u,.847,sz-.369,1.918,.704,.245,ice,wool);
         b(u+i*.679,.743,sz-.094,.411,.457,.248,k>0?clay:ivory,wool,i*.188);
         body(u,sz,2.116,1.291,1.208,'seat')
       }
       disc(sx,.294,sz+.509,.168,.586,wood,oak);
       disc(sx,.622,sz+.509,.489,.073,ivory,stone,22);
       tea(sx,.661,sz+.509);body(sx,sz+.509,.972,.974,.689,'table');
       plant(sx+3.623*k,sz-.394,.574,1.863);plant(axis+9.35*k,4.16,.595,2.22);
       const stopZ=sz-1.708;
       point(sx,h,stopZ,(k<0?'东':'西')+'帆 · 临窗双人席',()=>{
          let d=state.seat?1:-1;
          const t={title:'遥望飞汀湾',kind:'rest9',pad:true,exit:{...P}};
          t.buttons=[['KeyE','起身',()=>Trips.leave(true),'main'],['KeyQ','换座',()=>{d=-d}],['Space','拍照',()=>Trips.snapshot(t.title)]];
          t.tick=(dt,j)=>{t.pan+=dt*j.h;t.tilt=max(-.86,min(.79,t.tilt+j.v*dt));Trips.status('双帆 · 临江席','Q 换座 · 拖动环顾')};
          t.lens=()=>Trips.gaze(p.at(sx+d*1.637,h+1.356,sz+.112),p.at(sx+d*1.637+sin(t.pan),h+1.223+t.tilt,sz+.112+cos(t.pan)),64);
          Trips.begin(t)
       });
       check('弧窗双人席',sx,stopZ,sx,sz);
       if(k<0){
          const ports=[-.341,0,.341];
          for(let j=-5;j<=5;j++){
             const a=.163*j;
             pin([X+.646*cos(a),1.006,Z+.646*sin(a)],[X+.714*cos(a),1.006,Z+.714*sin(a)],.011,gold)
          }
          disc(X,1.089,Z,.303,.201,grey,steel,22);
          disc(X,1.196,Z,.274,.018,coal,plain,24);
          const src=[X-1.186,1.38,Z-.384];
          disc(src[0],1.188,src[2],.109,.398,gold,steel);
          pin(src,[X,1.38,Z],.022,0xffb458,lit);
          for(let v of ports){
             disc(X+1.32,1.207,Z+v,.119,.43,wood,oak,12);
             pin([X+1.197,1.38,Z+v],[X+1.242,1.38,Z+v],.081,gold,steel,11)
          }
          const swivel=R8.group('东帆 · 平面镜',m.parent,X,1.38,Z),rot=R8.model(swivel,false);
          rot.panel(0,0,0,.026,.348,.516,0xafd6d8,steel);
          for(let s of pair)rot.panel(0,s*.174,0,.043,.026,.542,gold,steel);
          rot.end();
          const rays=ports.map((v,i)=>{
             const g=R8.group('反射光 '+i,m.parent),q=R8.model(g,false);
             q.pole([X,1.38,Z],[X+1.206,1.38,Z+v],.021,[0xffa16d,0xffdb8a,0x88e6ec][i],lit,9);
             q.end();return g
          });
          function adjust(i){
             swivel.rotation.y=-(PI/2+.5*(atan2(.384,1.186)+atan2(ports[i],1.206)));
             rays.forEach((q,j)=>q.visible=j===i)
          }
          adjust(1);
          point(X,h,2.45,'东帆 · 转动光学模型',()=>{
             let n=1;
             const t={kind:'rest9',title:'弧镜转向实验',exit:{...P}};
             const set=k=>{n=(n+k+3)%3;adjust(n)};
             t.buttons=[['KeyA','前一端',()=>set(-1)],['KeyD','后一端',()=>set(1)],['Space','拍摄',()=>Trips.snapshot(t.title)],['KeyE','离开',()=>Trips.leave(true),'main']];
             t.tick=()=>Trips.status('接收端 '+(n+1)+' / 3','转动平面镜，观察出射光的偏转。');
             t.lens=()=>Trips.gaze(p.at(X+.279,h+2.773,2.776),p.at(X,h+1.292,Z),58);
             t.free=()=>adjust(1);Trips.begin(t)
          })
       }else{
          const targets=['sqB1','sqC2','sqC4'].map(key=>ShoreVenues10.byId.get(key));
          const dots=targets.map(v=>[X+1.489-(v.x-5111)*.00458,1.121,Z+(v.z+1003)*.0076]);
          for(let i=0;i<18;i++){
             const x=X+(i-8.5)*.162,z=Z+.168*cos(i*.412);
             b(x,1.018,z-.191,.156,.059,.438,i%3?ice:grey,stone);
             for(let j=0;j<2;j++){
                const t=.088+.22*hash(i,j+13);
                b(x,1.051+t*.5,z-.166*j,.124,t,.142,[wood,ivory,blue][(i+j)%3],plain)
             }
          }
          for(let i=0;i<dots.length;i++){
             const [x,,z]=dots[i];
             disc(x,1.304,z,.023,.621,gold,steel,8);
             disc(x,1.624,z,.081,.058,[light,0xe89d73,ice][i],lit,16)
          }
          point(X,h,2.45,'西帆 · 细看临江图鉴',()=>{
             let n=0;
             const t={kind:'rest9',title:'飞汀湾 · 沿岸图鉴',exit:{...P}};
             t.buttons=[['KeyA','上一站',()=>{n=(n+2)%3}],['KeyD','下一站',()=>{n=(n+1)%3}],['Space','拍摄',()=>Trips.snapshot(t.title)],['KeyE','离开',()=>Trips.leave(true),'main']];
             t.tick=()=>Trips.status(targets[n].title,targets[n].desc);
             t.lens=()=>Trips.gaze(p.at(dots[n][0]+.198,h+2.06,Z-1.158),p.at(dots[n][0],h+1.331,dots[n][2]),58);
             Trips.begin(t)
          })
       }
     }
   })
   for(let j=0;j<4;j++){
      const y=p.info.levels[j],h0=p.info.levels[j+1]-y-.469;
      const sales=p.counters.filter(c=>abs(c.y-p.y-y)<.01&&abs((c.x-p.x)*p.lot.s+(c.z-p.z)*p.lot.c-8.616)<.01);
      store(p,y,h0,'双帆 · 商街双面橱窗',({b,body,check,disc,mat,roundTop,woodwork})=>{
        for(const rack of sales){
          const x=(rack.x-p.x)*p.lot.c-(rack.z-p.z)*p.lot.s,z=5.399;
          body(x,z,7.248,.957,3.503,'case');
          const dark=[0x2d536e,0x9a6641,0x33766a,0x854539][j];
          b(x,.153,z,7.106,.305,.847,coal,ipe);
          b(x,.497,z,7.157,.404,.898,dark,oak);
          b(x,.726,z,7.222,.079,.949,ivory,stone);
          b(x,3.428,z,7.192,.137,.981,wood,oak);
          b(x,3.187,z-.449,7.193,.412,.089,dark,oak);
          b(x,2.958,z-.352,6.977,.035,.052,light,lit);
          for(let k of pair){
             b(x+k*3.54,1.853,z,.09,3.072,.911,gold,steel);
             b(x+k*3.539,1.887,z-.448,.047,2.822,.031,light,lit);
             b(x+k*3.549,1.867,z,.016,2.523,.783,ice,glass)
          }
          const samples=[];
          const count=rack.goods.length;
          for(let i=0;i<count;i++){
             const u=x-((i+.5)/count-.5)*6.819,H=.26+.154*sin(i*1.343+j*.723);
             roundTop(u,.765,z,1.367,.907,H,.144,i%2?wood:dark,oak);
             roundTop(u,.765+H,z,1.409,.911,.047,.129,gold,steel);
             const key=rack.goods[i].key;
             samples.push({key,u,h:.812+H,z,scale:civicSpec.items[key].cloth?1.226:1.437});
             for(let t=-3;t<=3;t++){
               const w=u+t*.177,l=1.59+.471*sin(t*.767+i*1.43);
               b(w,1.204+l*.5,z+.422,.089,l,.047,t%3?wood:gold,t%3?oak:steel)
             }
             disc(u,3.28,z-.104,.108,.151,coal,steel,9);
             disc(u,3.198,z-.104,.088,.014,light,lit,9)
          }
          b(x,1.872,z-.469,7.047,2.186,.015,ice,glass);
          mat(x,4.176,7.621,1.226,0xb2997b);
          // A real second shelf needs its own facing, otherwise the
          // shopfront's line-of-sight test would address the front till.
          const pos=p.at(x,y,z),stock={id:rack.id+'_reverse',name:rack.name+' · 弧窗侧',
             x:pos.x,y:pos.y,z:pos.z,a:p.a+PI,goods:samples.map(q=>({
                key:q.key,x:x-q.u,y:q.h,z:0,scale:q.scale,pack:false,tagZ:.39/q.scale
             }))};
          cases.push({id:rack.id,stock,x,z,y});
          partial9.shopfront.register(stock);
          point(x,y,3.836,(x<0?'东':'西')+'翼 · '+rack.name.split(' · ').at(-1)+'橱窗',()=>{
            const pos=(P.x-p.x)*p.lot.c-(P.z-p.z)*p.lot.s;
            const k=samples.reduce((a,b)=>abs(a.u-pos)<=abs(b.u-pos)?a:b);
            partial9.shopfront.browse(stock.id,k.key)
          },1.433,()=>(P.x-p.x)*p.lot.s+(P.z-p.z)*p.lot.c<4.877);
          check('背面橱窗',x,3.836,x,z)
        }
      })
   }
 }
 for(const p of ShoreVenues10.places){
   if(/^jw[AB]\d+$/.test(p.id))mountain(p);
   if(/^jw[CD]\d+$/.test(p.id))terraces(p);
   if(/^jwE[34]$/.test(p.id))diningRooms(p);
   if(/^sqC[24]$/.test(p.id))clubs(p);
   if(p.id==='sqB1')hotel(p);
   if(p.id==='sqB2')bathhouse(p);
   if(p.id==='sqA1')wings(p);
 }
 function render(camera,quality){
   const {x,y,z}=camera.position;
   pool.begin();
   for(let [id,list] of byLot){
     const p=ShoreVenues10.byId.get(id);
     const d=(x-p.x)**2+(z-p.z)**2;
     const radius=p.lot.w>80?(quality===0?68:81):(p.lot.w>36?47:37)*(quality===0?.827:1);
     for(const q of list){
       const close=d<radius*radius&&y>q.y-.47&&y<q.y+q.h+1.21;
       q.group.visible=!!(p.group.visible&&close);
       pool.mark(q.group,q.group.visible,close?d:Infinity,radius)
     }
   }
   pool.end()
 }
 detailCallbacks.push(render);
 return {rooms,byLot,cases,render}
})();
