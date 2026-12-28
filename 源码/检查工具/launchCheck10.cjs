'use strict';
// Playwright waits for the last writer on Chrome's stderr pipe. On macOS,
// a detached Crashpad helper sometimes retains that writer after Chrome exits.
// Use a private file just for native startup diagnostics. This preserves
// the debug transport, console/page errors and real browser.close() wait.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
module.exports=async function launchCheck(chromium,options){
  if(process.platform!=='darwin'||!options.executablePath)return chromium.launch(options);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'island-chrome-'));
  const command=path.join(dir,'launch'),log=path.join(dir,'stderr');
  try{
    fs.writeFileSync(command,'#!/bin/sh\nexec "$ISLAND_CHROME_BIN" "$@" 2>"$ISLAND_CHROME_LOG"\n',{mode:0o700,flag:'wx'});
    const env={...(options.env||process.env),ISLAND_CHROME_BIN:options.executablePath,ISLAND_CHROME_LOG:log};
    return await chromium.launch({...options,executablePath:command,env});
  }catch(error){
    if(fs.existsSync(log))console.error(fs.readFileSync(log,'utf8').slice(-1400));
    throw error
  }finally{
    // It is safe to unlink an open log on macOS. No browser profile is
    // touched and no logging path is shared with another test run.
    fs.rmSync(log,{force:true});fs.rmSync(command,{force:true});fs.rmdirSync(dir)
  }
};
