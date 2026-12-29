// Four miniature crests, sized for embroidery. White is satin, grey is brass.
// One channel, packed in the alpha of the tangent map. Finishes use one atlas.
const {createCanvas}=require('@napi-rs/canvas');
function make(){
 const canvas=createCanvas(256,352),p=canvas.getContext('2d');
 p.fillStyle='black';p.fillRect(0,0,256,352);
 p.lineJoin=p.lineCap='round';
 const pathLine=(v,w,c='white')=>{
  p.lineWidth=w;p.strokeStyle=c;p.beginPath();
  for(let a of v)if(a.length===2)p.lineTo(...a);else if(a.length===4)p.quadraticCurveTo(...a);else p.bezierCurveTo(...a);
  p.stroke()
 };
 const dot=(x,y,r,c='white')=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()};
 const star=(x,y,r)=>{pathLine([[x-r,y],[x+r,y]],2.4);pathLine([[x,y-r],[x,y+r]],2.4)};
 const g='#aba593';
 // 01  Moon over low tide
 p.save();p.translate(0,24);
 pathLine([[68,16],[26,14,22,76,75,66],[43,58,47,24,68,16]],4.4);
 for(let i=0;i<3;i++)pathLine([[15+i*9,77+i*8],[42,64+i*9,74,88+i*10,112-i*8,72+i*9]],3.6,i===1?g:'white');
 star(80,35,7);star(95,49,4);p.restore();
 // 02  Twin sails and leeward wake
 p.save();p.translate(128,24);
 pathLine([[18,72],[107,72],[91,85],[37,85],[18,72]],4.3);
 pathLine([[59,65],[59,12],[23,64],[51,64]],4.1);
 pathLine([[68,18],[97,38,94,65],[68,65],[72,44,68,18]],4.2,g);
 for(let j=0;j<2;j++)pathLine([[24+j*9,96+j*7],[41,90+j*8,76,103+j*7,104-9*j,93+j*7]],2.8);p.restore();
 // 03  Ribbons on the horizon
 p.save();p.translate(0,200);
 for(let i=0;i<4;i++)pathLine([[10,56+i*9],[39,74+i*9,74,23+i*9,117,42+i*9]],4.7,i===1?g:'white');
 p.beginPath();p.arc(52,43,17,Math.PI,Math.PI*1.96);p.strokeStyle=g;p.lineWidth=4;p.stroke();
 pathLine([[21,103],[66,103]],2.9);p.restore();
 // 04  Bay-shell pleats
 p.save();p.translate(128,200);
 for(let j=0;j<9;j++){
  const a=(j-4)*Math.PI/13,r=66+10*Math.cos(a);
  pathLine([[64+10*Math.sin(a),92-9*Math.cos(a)],[64+r*Math.sin(a),92-r*Math.cos(a)]],3.6,j%2?'white':g)
 }
 p.beginPath();p.arc(64,92,70,-2.48,-.66);p.strokeStyle='white';p.lineWidth=3.6;p.stroke();
 dot(64,96,6,g);p.restore();
 return p.getImageData(0,0,256,352).data
}
module.exports=make;
