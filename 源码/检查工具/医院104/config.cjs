'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const args=process.argv.slice(2);
function pathArg(flag,value){
 const i=args.indexOf(flag);
 if(i<0)return value;
 const v=args[i+1];
 if(!v||v.startsWith('--'))throw Error('缺少路径 '+flag);
 return path.resolve(v)
}
// Normal usage is from the merged tree. A candidate overlay can read its
// base game from --source while retaining its local eight hospital modules.
const local=path.resolve(__dirname,'../..');
const source=pathArg('--source',local);
const output=pathArg('--out',null);
const gauges=pathArg('--gauges',null);
let created;
function destination(name){
 if(!created){
  created=output||fs.mkdtempSync(path.join(os.tmpdir(),'hospital104-'));
  if(!output)console.log('检查产物',created);
 }
 const file=path.join(created,name);
 fs.mkdirSync(path.dirname(file),{recursive:true});return file
}
module.exports={local,source,output,gauges,destination};
