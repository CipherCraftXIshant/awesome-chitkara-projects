"use strict";
const assert=require("node:assert/strict");
const {catalog,intake,submission,repositoryURL}=require("./catalog-rules.cjs");
const {makeCatalog,append,entry}=require("./test-fixtures.cjs");
const categories=require("../.github/categories.json");
let count=0;
const check=(name,fn)=>{assert.ok(fn(),name);count++;console.log("PASS "+name)};
const codes=r=>r.errors.map(x=>x.code);
const url="https://github.com/fixture-owner/new-project",line=entry("New project",url);
const body=category=>[
["Project repository",url],["Category",category],["Chitkara affiliation","Synthetic test only; not a creator attestation."],["Setup or demo evidence","Reviewed the documented test setup."],["Why it is useful","Demonstrates a synthetic test scenario."],["Original contribution and verification","Checked the fixture test output and source."],["AI assistance","No AI assistance"],["Confirmation","- [x] I confirm consent, originality and privacy."]
].map(([k,v])=>"### "+k+"\n\n"+v).join("\n\n");
const meta=category=>({title:"Add New project",body:body(category),changedPaths:["README.md"]});
for(const n of [0,1,5,20]){
 const base=makeCatalog(categories,n);
 check("catalog occupancy "+n,()=>catalog(base,categories).entries.length===categories.length*n&&catalog(base,categories).errors.length===0);
 for(const c of categories){
   check("append to "+c+" at occupancy "+n,()=>submission(base,append(base,c,line),meta(c),categories).errors.length===0);
 }
}
const base=makeCatalog(categories,2),category=categories[0],second=categories[1],m=meta(category);
const added=append(base,category,line);
check("duplicate across categories",()=>codes(catalog(append(added,second,line),categories)).includes("CAT004"));
check("duplicate normalized case and suffix",()=>codes(catalog(append(added,second,entry("Duplicate",url.toUpperCase()+".git/")),categories)).includes("CAT004"));
check("existing URL cannot be added again",()=>codes(submission(added,append(added,category,line),m,categories)).includes("CAT004"));
check("prepend above existing entries rejected",()=>codes(submission(base,base.replace("## "+category+"\n","## "+category+"\n\n"+line+"\n"),m,categories)).includes("PR007"));
check("edit existing entry along with addition rejected",()=>codes(submission(base,added.replace("Existing 0-0","Changed name"),m,categories)).includes("PR002"));
check("delete existing entry along with addition rejected",()=>codes(submission(base,added.replace(/^.*\[Existing 0-0\].*\n/m,""),m,categories)).includes("PR002"));
check("move existing entry along with addition rejected",()=>{const old=catalog(base,categories).entries[0].raw;return codes(submission(base,append(added.replace(old+"\n",""),second,old),m,categories)).includes("PR008")});
check("hidden comment entry rejected",()=>codes(catalog(append(base,category,"<!-- "+line+" -->"),categories)).includes("CAT008"));
check("hidden code fence rejected",()=>codes(catalog(append(base,category,"~~~\n"+line+"\n~~~"),categories)).includes("CAT008"));
check("hidden backtick fence rejected",()=>codes(catalog(append(base,category,"\x60\x60\x60\n"+line+"\n\x60\x60\x60"),categories)).includes("CAT008"));
check("CRLF catalog accepted",()=>catalog(base.replace(/\n/g,"\r\n"),categories).errors.length===0);
check("duplicate repository fields rejected",()=>codes(intake(body(category)+"\n\n### Project repository\n\nhttps://github.com/other/repo",categories,"pr")).includes("INT002"));
check("prototype-shaped heading harmless",()=>intake(body(category)+"\n\n### __proto__\n\nignored",categories,"pr").errors.length===0);
check("unsupported URL scheme rejected",()=>!repositoryURL("http://github.com/a/b"));
check("encoded traversal rejected",()=>!repositoryURL("https://github.com/a/%2e%2e"));
check("private IP URL rejected",()=>!repositoryURL("https://127.0.0.1/a/b"));
check("unrelated file change rejected",()=>codes(submission(base,added,{...m,changedPaths:["README.md","scripts/catalog-rules.cjs"]},categories)).includes("PR003"));
check("maintenance with populated catalog accepted",()=>submission(base,base,{title:"Fix docs",body:"",changedPaths:["CONTRIBUTING.md"]},categories).errors.length===0);
check("inline HTML in name rejected",()=>codes(catalog(append(base,category,entry("<img src=x> New project",url)),categories)).includes("CAT009"));
check("secondary link in description rejected",()=>codes(catalog(append(base,category,entry("New project",url,"See [other](https://example.org) for details.")),categories)).includes("CAT009"));
check("description with angle-bracket HTML rejected",()=>codes(catalog(append(base,category,entry("New project",url,"A sample <img src=x> project.")),categories)).includes("CAT009"));
check("duplicate confirmation section rejected",()=>codes(intake(body(category)+"\n\n### Confirmation\n\n- [ ] I confirm consent, originality and privacy.",categories,"pr")).includes("INT008"));
check("fake confirmation inside code block rejected",()=>codes(intake(body(category).replace("- [x] I confirm consent, originality and privacy.","~~~\n- [x] I confirm consent, originality and privacy.\n~~~"),categories,"pr")).includes("INT006"));
check("nonstandard confirmation not accepted",()=>codes(intake(body(category).replace("I confirm consent, originality and privacy.","I confirm nothing."),categories,"pr")).includes("INT006"));
console.log(count+" catalog-state tests passed");
