const fs=require('fs'),path=require('path'),sharp=require('sharp');sharp.concurrency(1);
const project=path.resolve(__dirname,'../../..'),outdir=path.resolve(process.env.CAVE_PROOF||'proof');fs.mkdirSync(outdir,{recursive:true});
const root=process.env.CAVE_INPUT||project,T=require(path.resolve(root,'three.min.js')),V=T.Vector3;
const source=fs.readFileSync(path.join(project,'karst10.js'),'utf8'),asset=fs.readFileSync(path.join(project,'cave104.js'),'utf8');
const rails=JSON.parse(asset.split('const rails=')[1].split(';')[0]);
const {line,curve,album,length}=eval('(()=>{'+source.slice(source.indexOf('const line='),source.indexOf('const radialCount'))+source.slice(source.indexOf('const album='),source.indexOf('const scenes='))+'return {line,curve,album,length}})()');
const fmt=(x)=>Number(x.toFixed(2)),coord=(x,z)=>[fmt(75+1.51*(x+1136)),fmt(192+1.11*(z+428))];
const fmtpath=a=>a.map(([x,y])=>fmt(x)+','+fmt(y)).join(' ');
let parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1030" viewBox="0 0 1280 1030"><rect width="1280" height="1030" fill="#102528"/><g font-family="PingFang SC,Arial,sans-serif">'];
const label=(x,y,t,size=18,ink='#fff6df',anchor='start',bold=400)=>parts.push('<text x="'+x+'" y="'+y+'" font-weight="'+bold+'" font-size="'+size+'" fill="'+ink+'" text-anchor="'+anchor+'">'+t+'</text>');
const line2=(a,c,w=1,o=1)=>parts.push('<polyline stroke-width="'+w+'" opacity="'+o+'" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" fill="none" points="'+fmtpath(a)+'"/>');
const dot=(x,y,r=4,c='#e2b566')=>parts.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>');
label(66,57,'云瀑地下河',39,'#f2dbb3','start',600);label(325,55,'双向航线与母线断面',22);
label(1212,56,'双莓岛   /   10.4',21,'#78cec3','end');
label(67,92,'泊云埠向西起算　·　总长 951.086 m　·　平面按东西与南北方向分别缩放　·　圆点为原相册中心',17,'#9ebeb8');
for(let z=-400;z<=-150;z+=50)line2([coord(-1136,z),coord(-386,z)],'#254143');
for(let x=-1100;x<=-400;x+=50)line2([coord(x,-455),coord(x,-119)],'#254143');
const pts=curve.getSpacedPoints(660).map(p=>coord(p.x,p.z));
line2(pts,'#214c50',23);line2(pts,'#56ada7',6);line2(pts,'#b3e9da',2);
const positions=[[985,542],[905,455],[978,273],[840,222],[593,165],[384,144],[177,165],[112,314],[125,468]];
album.forEach(([title,f],i)=>{
 const p=curve.getPointAt(f),[x,y]=coord(p.x,p.z),[u,v]=positions[i];
 line2([[x,y],[u,v+(y>v?19:-36)]],'#dcb170',1.2);
 dot(x,y,6.4);dot(x,y,2.7,'#142729');
 label(u,v-12,title,19,'#f4deb4','middle',600);label(u,v+9,(length*f).toFixed(1)+' m',16,'#a7cfc7','middle')
});
for(let [k,u,v,t]of [[0,1167,561,'泊云埠'],[660,68,432,'西湾埠']]){
 let [x,y]=pts[k];dot(x,y,10,'#f6efe1');line2([[x,y],[u,v-22]],'#ded8c7');label(u,v,t,19,'#fcf8ec','middle')
}
line2([[1144,224],[1144,149],[1137,165],[1151,165],[1144,149]],'#a3dbce',2);label(1144,141,'北',16,'#a3dbce','middle');
line2([[66,596],[1212,596]],'#597674');
for(const [i,o] of [334,946].entries()){
 label(o-239,648,i?'B　裂隙峡 · 崩塌顶':'A　古河槽 · 侵蚀肩',23,'#ecc887','start',600);
 const p=rails[i].map(([x,y])=>[o+x*161,870-y*18.4]);
 parts.push('<polygon points="'+fmtpath([...p,[o+218,960],[o-218,960]])+'" fill="#0c191c"/>');
 for(let j=0;j<=3;j++)line2(p.map(([x,y])=>[x+(x-o)*.026*(4-j),y-3.9*(4-j)]),'#5c5743',2,.77);
 line2(p,'#dfbb7f',3);
 for(const [x,y]of p)dot(x,y,1.9,'#f4e9c3');
 line2([[o-151,870],[o+151,870]],'#65cabb',1.7);
 for(let j=1;j<6;j++)line2([[o-134+j*2,870+j*7],[o+134-j*2,870+j*7]],'#2f6565',1);
 line2([[o-672/20,864],[o-17,876],[o+18,876],[o+672/20,864],[o-672/20,864]],'#baa06b',2);
 dot(o,840,3.8,'#ecdbbd');line2([[o,844],[o,860],[o+7,864]],'#ecdbbd',3);
 for(let h of [0,5,10])label(o-197,875-h*18.4,h+' m',14,'#8fada8','end');
}
label(65,1000,'断面为 Blender 中两条可编辑的 49 节点母线。实际洞体由里程、层理、侵蚀与天井位置共同变形，船身为尺度示意。',17,'#a3c4bd');
parts.push('</g></svg>');
const out=parts.join('\n');fs.writeFileSync(path.join(outdir,'纵横断面.svg'),out);sharp(Buffer.from(out)).png().toFile(path.join(outdir,'纵横断面.png'));
