const report=eval(fs.readFileSync(path.join(edit,'检查工具/checkPodiumOffices104.js'),'utf8'));
console.log(JSON.stringify(report,null,2));if(report.failed.length)process.exitCode=1;
