"use strict";
const fs=require("node:fs");
const {execFileSync}=require("node:child_process");
const {catalog,submission}=require("./catalog-rules.cjs");
const cats=JSON.parse(fs.readFileSync(".github/categories.json","utf8"));
const current=fs.readFileSync("README.md","utf8");
const event=process.env.GITHUB_EVENT_PATH?JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")):{};
let result=catalog(current,cats);
if(event.pull_request){
  const p=event.pull_request,base=p.base.sha;
  if(!/^[a-f0-9]{40}$/i.test(base))throw Error("Invalid base SHA");
  const old=execFileSync("git",["show",base+":README.md"],{encoding:"utf8"});
  const changedPaths=execFileSync("git",["diff","--name-only",base,"HEAD"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);
  result=submission(old,current,{title:p.title,body:p.body,changedPaths},cats);
}
const summary=["## Catalog validation","",result.errors.length?result.errors.length+" issue(s) to fix.":"All catalog checks passed.",""];
for(const e of result.errors){
  const msg=e.code+": "+e.message;
  console.error("::error file=README.md,line="+e.line+"::"+msg);
  summary.push("- **"+e.code+"** (line "+e.line+"): "+e.message);
}
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary.join("\n")+"\n");
console.log(result.entries.length+" project entries checked.");
if(result.errors.length)process.exitCode=1;
