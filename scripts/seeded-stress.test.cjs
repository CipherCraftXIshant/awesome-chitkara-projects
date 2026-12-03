"use strict";
const assert=require("node:assert/strict");
const {catalog,intake,submission,repositoryURL}=require("./catalog-rules.cjs");
const {makeCatalog,append,entry}=require("./test-fixtures.cjs");
const categories=require("../.github/categories.json");
const seed=Number(process.env.REGRESSION_SEED||1);
assert.ok(Number.isSafeInteger(seed)&&seed>0);
let rng=seed>>>0;
function random(max){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%max}
const n=random(9),cat=categories[random(categories.length)],other=categories[(categories.indexOf(cat)+1)%categories.length];
const url="https://github.com/stress-fixture/project-"+seed;
const name="Stress fixture "+seed,line=entry(name,url);
let base=makeCatalog(categories,n);
if(seed%2===0)base=base.replace(/\n/g,"\r\n");
const normalized=base.replace(/\r\n/g,"\n");
const body=[
["Project repository",url],["Category",cat],["Chitkara affiliation","Synthetic test input only."],["Setup or demo evidence","Reviewed the fixture documentation."],["Why it is useful","Exercises the catalog's validation rules."],["Original contribution and verification","Verified a synthetic case in the seeded stress runner."],["AI assistance","AI assisted; reviewed and tested"],["Confirmation","- [x] I confirm consent, originality and privacy."]
].map(([k,v])=>"### "+k+"\n\n"+v).join("\n\n");
const meta={title:"Add "+name,body,changedPaths:["README.md"]};
const candidate=append(normalized,cat,line);
const code=(res,c)=>res.errors.some(x=>x.code===c);
assert.equal(catalog(base,categories).errors.length,0);
assert.equal(submission(base,candidate,meta,categories).errors.length,0);
assert.equal(catalog(candidate,categories).entries.length,categories.length*n+1);
assert.ok(code(catalog(append(candidate,other,entry("Alias",url.toUpperCase()+".git/")),categories),"CAT004"));
assert.ok(code(submission(base,candidate,{...meta,body:body.replace("### Category\n\n"+cat,"### Category\n\n"+other)},categories),"PR006"));
assert.ok(code(submission(base,candidate,{...meta,changedPaths:["README.md","unexpected.txt"]},categories),"PR003"));
assert.ok(code(intake(body.replace("[x]","[ ]"),categories,"pr"),"INT006"));
assert.ok(!repositoryURL(url+"?redirect=bad"));
assert.ok(code(catalog(append(candidate,other,"<!-- "+line+" -->"),categories),"CAT008"));
assert.ok(code(submission(base,candidate.replace("Regression fixture","Unrelated edit"),meta,categories),"PR008"));
console.log("10 seeded stress assertions passed: seed="+seed+", occupancy="+n+", category="+cat);
