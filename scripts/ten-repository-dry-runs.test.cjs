"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {catalog,intake,submission,metadataAdvice,qualityAdvice}=require("./catalog-rules.cjs");
const categories=require("../.github/categories.json");
const fixture=require("../tests/fixtures/ten-repository-dry-runs.json");
const base=fs.readFileSync("README.md","utf8");
assert.equal(catalog(base,categories).errors.length,0);
function body(r,url,kind){
  // Synthetic test fields, not creator attestations or actual submissions.
  const fields=[["Project repository",url],["Category",r.category],["Chitkara affiliation","Synthetic affiliation field for an isolated format test only."],["Setup or demo evidence","Public documentation at the repository homepage."],["Why it is useful","A concrete example of "+r.description.toLowerCase()],["Original contribution and verification","Dry-run reviewer inspected public README and repository metadata only."],["AI assistance","No AI assistance"],["Confirmation","- [x] I confirm consent, originality and privacy."]];
  if(kind==="suggestion")fields.unshift(["Project name",r.name],["One-line description",r.description]);
  return fields.map(([k,v])=>"### "+k+"\n\n"+v).join("\n\n");
}
function addEntry(source,r,line){
  const heading="## "+r.category+"\n";
  assert.ok(source.includes(heading),r.category);
  const start=source.indexOf(heading)+heading.length;
  const next=source.indexOf("\n## ",start);
  const end=next<0?source.length:next;
  return source.slice(0,end).replace(/\s*$/,"")+"\n\n"+line+"\n\n"+source.slice(end).replace(/^\n/,"");
}
for(const [i,r] of fixture.repositories.entries()){
  const url="https://github.com/"+r.repository;
  const metadata=metadataAdvice(r.metadata,200,{now:fixture.observed,readmeText:"x".repeat(r.readmeLength)});
  assert.equal(metadata.errors.length,0,r.repository);
  assert.deepEqual(metadata.exceptions.map(x=>x.split(":")[0]),r.expectedExceptions,r.repository);
  let prBody=body(r,url,"pr"),suggestion=body(r,url,"suggestion");
  const line="- ["+r.name+"]("+url+") - "+r.description;
  let candidate=addEntry(base,r,line);
  const expectedPr=[],expectedIssue=[];
  switch(r.scenario){
    case "duplicate": candidate=addEntry(candidate,r,line);expectedPr.push("CAT004","PR001");break;
    case "missing-evidence":
      prBody=prBody.replace("Public documentation at the repository homepage.","_No response_");
      suggestion=suggestion.replace("Public documentation at the repository homepage.","_No response_");
      expectedPr.push("INT001");expectedIssue.push("INT001");break;
    case "wrong-category":
      prBody=prBody.replace("### Category\n\n"+r.category,"### Category\n\nWeb Apps");
      suggestion=suggestion.replace("### Category\n\n"+r.category,"### Category\n\nNot a category");
      expectedPr.push("PR006");expectedIssue.push("INT003");break;
    case "unchecked-consent":
      prBody=prBody.replace("[x]","[ ]");suggestion=suggestion.replace("[x]","[ ]");
      expectedPr.push("INT006");expectedIssue.push("INT006");break;
    case "quality-review":
      prBody=prBody.replace("Dry-run reviewer inspected public README and repository metadata only.","Works great.");
      suggestion=suggestion.replace("Dry-run reviewer inspected public README and repository metadata only.","Works great.");
      assert.ok(qualityAdvice(intake(prBody,categories,"pr").fields).some(x=>x.startsWith("QUALITY003")));
      assert.ok(qualityAdvice(intake(suggestion,categories,"suggestion").fields).some(x=>x.startsWith("QUALITY003")));break;
    case "file-link":
      candidate=addEntry(base,r,line.replace(url,url+"/blob/main/README.md"));
      suggestion=suggestion.replace(url,url+"/blob/main/README.md");
      expectedPr.push("CAT003","PR001");expectedIssue.push("INT002");break;
  }
  const pr=submission(base,candidate,{title:"Add "+r.name,body:prBody,changedPaths:["README.md"]},categories);
  const issue=intake(suggestion,categories,"suggestion");
  assert.deepEqual(pr.errors.map(x=>x.code).sort(),expectedPr.sort(),r.repository+" PR");
  assert.deepEqual(issue.errors.map(x=>x.code).sort(),expectedIssue.sort(),r.repository+" suggestion");
  console.log("PASS dry run "+(i+1)+"/10 "+r.repository+" | "+r.scenario+" | PR="+(expectedPr.join(",")||"format pass")+" | suggestion="+(expectedIssue.join(",")||"format pass")+" | exceptions="+(r.expectedExceptions.join(",")||"none"));
}
console.log("10 distinct repository PR + suggestion dry runs passed; no submissions published.");
