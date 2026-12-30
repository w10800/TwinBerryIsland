'use strict';
// No writes to the merged source by default. All child checks run serially
// in independent JS contexts so no previous floor or actor can leak in.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const args=process.argv.slice(2);
const parts=path.join(__dirname,'医院104');
if(args.includes('--help')){
 console.log('node checkHospital104.cjs [--source SOURCE_DIR] [--out OUTPUT_DIR] [--gauges GLB_DIR] [--views]');
 process.exit(0)
}
for(let i=0;i<args.length;i++){
 if(args[i]==='--views')continue;
 if(!['--source','--out','--gauges'].includes(args[i]))throw Error('未知选项 '+args[i]);
 i++
}
const {destination,source,gauges}=require(path.join(parts,'config.cjs'));
const report=destination('hospital104.log'),out=path.dirname(report);
const checks=['sites','audit','paths','pair','sweep','mesh','roof','gauges','plans'];
if(args.includes('--views'))checks.push('view');
const log=s=>{process.stdout.write(s);fs.appendFileSync(report,s)};
fs.writeFileSync(report,'');
for(const name of checks){
 log('\n['+name+']\n');
 const argv=['--single-threaded',path.join(parts,name+'.cjs'),'--source',source,'--out',out];
 if(gauges)argv.push('--gauges',gauges);
 const r=spawnSync(process.execPath,argv,{encoding:'utf8',maxBuffer:8*1024*1024});
 if(r.stdout)log(r.stdout);
 if(r.stderr)process.stderr.write(r.stderr);
 if(r.error)throw r.error;
 if(r.status!==0){log('FAILED '+name+'\n');process.exit(r.status||1)}
}
log('\nPASS '+checks.join(', ')+'\n')
