"use strict";
const assert=require("node:assert/strict");
const {metadataAdvice}=require("./catalog-rules.cjs");
const fixture=require("../tests/fixtures/real-repositories.json");
for(const r of fixture.repositories){
  const result=metadataAdvice(r.metadata,200,{now:fixture.observed,readmeText:"x".repeat(r.readmeLength)});
  assert.equal(result.errors.length,0,r.repository);
  assert.deepEqual(result.exceptions.map(x=>x.split(":")[0]),r.expected,r.repository);
  console.log("PASS "+r.repository+": "+(r.expected.join(", ")||"metadata checks passed")+(result.warnings.length?"; "+result.warnings.length+" review note(s)":""));
}
console.log("4 real repository snapshot tests passed (not eligibility approval).");
