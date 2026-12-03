"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {repositoryURL,catalog,intake,submission,metadataAdvice,qualityAdvice}=require("./catalog-rules.cjs");
function runTests(assert){
  const cats=["Web Apps","Mobile Apps"],base="# Awesome Test\n\n## Contents\n\n- [Web Apps](#web-apps)\n- [Mobile Apps](#mobile-apps)\n\n## Web Apps\n\n<!-- Placeholder -->\n\n## Mobile Apps\n\n<!-- Placeholder -->\n";
  const line="- [Example App](https://github.com/example/app) - A documented sample web application.";
  const add=(s,l=line)=>s.replace("<!-- Placeholder -->","<!-- Placeholder -->\n\n"+l);
  const body="### Project repository\n\nhttps://github.com/example/app\n\n### Category\n\nWeb Apps\n\n### Chitkara affiliation\n\nStudent, creator attestation.\n\n### Setup or demo evidence\n\nREADME setup section.\n\n### Why it is useful\n\nDemonstrates web architecture.\n\n### Original contribution and verification\n\nChecked the room creation test and verified the join flow.\n\n### AI assistance\n\nNo AI assistance\n\n### Confirmation\n\n- [x] I confirm consent, originality and privacy.";
  const meta={title:"Add Example App",body,changedPaths:["README.md"]};
  const test=(name,fn)=>{assert(fn(),name);return name};
  const code=(r,c)=>r.errors.some(x=>x.code===c);
  return [
    test("empty launch catalog passes",()=>catalog(base,cats).errors.length===0),
    test("valid first PR passes",()=>submission(base,add(base),meta,cats).errors.length===0),
    test("valid suggestion passes",()=>intake("### Project name\nExample App\n### One-line description\nA documented sample web application.\n"+body,cats,"suggestion").errors.length===0),
    test("missing setup field gives fix",()=>code(submission(base,add(base),{...meta,body:body.replace("README setup section.","_No response_")},cats),"INT001")),
    test("unchecked consent fails",()=>code(intake(body.replace("[x]","[ ]"),cats,"pr"),"INT006")),
    test("invalid repository file URL fails",()=>code(catalog(add(base,line.replace("/app)","/app/blob/main/README.md)")),cats),"CAT003")),
    test("duplicate normalized URL fails",()=>code(catalog(add(base,line+"\n- [Same](https://GITHUB.com/EXAMPLE/APP.git/) - A second duplicate project."),cats),"CAT004")),
    test("malformed line fails",()=>code(catalog(add(base,"- Example App - Missing link."),cats),"CAT002")),
    test("bad description fails",()=>code(catalog(add(base,line.replace("A documented sample web application.","cool app")),cats),"CAT005")),
    test("wrong title fails",()=>code(submission(base,add(base),{...meta,title:"My project"},cats),"PR004")),
    test("wrong category fails",()=>code(submission(base,add(base),{...meta,body:body.replace("Web Apps","Mobile Apps")},cats),"PR006")),
    test("mismatched URL fails",()=>code(submission(base,add(base),{...meta,body:body.replace("example/app","example/other")},cats),"PR005")),
    test("two additions fail",()=>code(submission(base,add(base,line+"\n- [Other](https://github.com/example/other) - Another documented application."),meta,cats),"PR001")),
    test("unrelated README edit fails",()=>code(submission(base,add(base).replace("# Awesome Test","# Other title"),meta,cats),"PR008")),
    test("unrelated files fail",()=>code(submission(base,add(base),{...meta,changedPaths:["README.md","SECURITY.md"]},cats),"PR003")),
    test("empty Add PR fails",()=>code(submission(base,base,meta,cats),"PR001")),
    test("invalid category fails",()=>code(intake(body.replace("Web Apps","New category"),cats,"pr"),"INT003")),
    test("broken contents anchor fails",()=>code(catalog(base.replace("#web-apps","#bad"),cats),"CAT001")),
    test("removed category fails",()=>code(catalog(base.replace("## Mobile Apps","## New Category"),cats),"CAT006")),
    test("maintenance PR passes without intake",()=>submission(base,base,{title:"Fix typo",body:"",changedPaths:["CONTRIBUTING.md"]},cats).errors.length===0),
    test("non-GitHub supported URLs",()=>repositoryURL("https://gitlab.com/group/subgroup/project")?.host==="gitlab.com"&&repositoryURL("https://codeberg.org/owner/repo")?.host==="codeberg.org"),
    test("unsafe URL rejected",()=>!repositoryURL("https://github.com@evil.example/owner/repo")&&!repositoryURL("https://github.com/a/b?token=1")),
    test("archived and missing README metadata",()=>metadataAdvice({archived:true,size:1,license:{}},404).exceptions.length===2),
    test("fork and missing license warnings",()=>metadataAdvice({fork:true,size:1},200).warnings.length===2),
    test("missing contribution evidence fails",()=>code(intake(body.replace("Checked the room creation test and verified the join flow.",""),cats,"pr"),"INT001")),
    test("invalid AI disclosure fails",()=>code(intake(body.replace("No AI assistance","Unknown answer"),cats,"pr"),"INT007")),
    test("AI assisted work accepted",()=>intake(body.replace("No AI assistance","AI assisted; reviewed and tested"),cats,"pr").errors.length===0),
    test("quality signals advisory",()=>qualityAdvice({"Why it is useful":"A revolutionary product","Original contribution and verification":"Works great."}).length===2),
    test("plain evidence not flagged",()=>qualityAdvice({"Original contribution and verification":"Verified the join flow against the public integration test."}).length===0),
    test("private repository hard failure",()=>metadataAdvice({private:true,size:20,license:{}},200).errors.length===1),
    test("old repository exception",()=>metadataAdvice({pushed_at:"2023-01-01",size:20,license:{}},200,{now:"2026-12-04"}).exceptions.length===1),
    test("minimal README exception",()=>metadataAdvice({size:20,license:{}},200,{readmeText:"Hello World!"}).exceptions.length===1),
    test("suggestion missing description fails",()=>code(intake("### Project name\nExample App\n"+body,cats,"suggestion"),"INT005"))
  ];
}
const results=runTests((ok,name)=>assert.ok(ok,name));
for(const name of results) console.log("PASS "+name);
const categories=JSON.parse(fs.readFileSync(".github/categories.json","utf8"));
assert.deepEqual(catalog(fs.readFileSync("README.md","utf8"),categories).errors,[]);
const form=fs.readFileSync(".github/ISSUE_TEMPLATE/project-suggestion.yml","utf8");
const guide=fs.readFileSync("CONTRIBUTING.md","utf8");
for(const category of categories){assert.ok(form.includes(JSON.stringify(category)),category+" missing from form");assert.ok(guide.includes("| "+category+" |"),category+" missing from guide");}
console.log("PASS live catalog, issue-form categories and guide synchronization");
console.log(results.length+1+" tests passed");
