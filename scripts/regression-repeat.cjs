"use strict";
const {spawnSync}=require("node:child_process");
const count=Number(process.argv[2]||10);
if(!Number.isInteger(count)||count<1||count>100)throw Error("Expected 1–100 cycles");
const scripts=["catalog.test.cjs","triage.test.cjs","real-repositories.test.cjs","ten-repository-dry-runs.test.cjs","catalog-state.test.cjs","triage-router.test.cjs","seeded-stress.test.cjs"];
for(let i=1;i<=count;i++){
  for(const script of scripts){
    const run=spawnSync(process.execPath,["scripts/"+script],{encoding:"utf8",env:{...process.env,REGRESSION_SEED:String(i)},maxBuffer:4*1024*1024});
    if(run.error||run.status!==0){console.error("FAIL repetition "+i+"/"+count+" "+script);console.error(run.stdout,run.stderr,run.error||"");process.exit(1)}
  }
  console.log("PASS repetition "+i+"/"+count+" (seed "+i+", "+scripts.length+" suites)");
}
console.log("PASS all "+count+" regression cycles");
