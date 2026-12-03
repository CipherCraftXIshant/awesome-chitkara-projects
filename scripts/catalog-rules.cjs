"use strict";

function repositoryURL(value) {
  const m=/^https:\/\/(github\.com|gitlab\.com|codeberg\.org|bitbucket\.org)\/([A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)+)\/?$/i.exec(value.trim());
  if (!m) return null;
  const host=m[1].toLowerCase(), parts=m[2].split("/");
  if (parts.some(x=>[".","..","-"].includes(x)) || (host!=="gitlab.com"&&parts.length!==2)) return null;
  if (host==="gitlab.com"&&parts.some(x=>["blob","tree","issues","merge_requests","releases"].includes(x.toLowerCase()))) return null;
  parts[parts.length-1]=parts[parts.length-1].replace(/\.git$/i,"");
  if (!parts[parts.length-1]) return null;
  return {host,owner:parts[0],repo:parts[parts.length-1],key:host+"/"+parts.join("/").toLowerCase()};
}

function anchor(s){return s.toLowerCase().replace(/[^a-z0-9 -]/g,"").replace(/ /g,"-")}

function descriptionOK(s){return /^[A-Z]/.test(s)&&s.endsWith(".")&&s.length>=15&&s.length<=240}

function catalog(text,categories){
  const errors=[],entries=[],seen=new Set(),headings=[],toc=[];
  let section="",inFence=false;
  for(const [i,line] of text.split(/\r?\n/).entries()){
    if(/^```/.test(line)){inFence=!inFence;continue}
    if(inFence)continue;
    const h=/^## (.+)$/.exec(line);
    if(h){section=h[1];if(!["Contents","Related Lists","Contributing","Footnotes"].includes(section))headings.push(section);continue}
    if(section==="Contents"&&line.trim()){
      const m=/^- \[([^\]]+)\]\(#([^)]+)\)$/.exec(line);
      if(!m||m[2]!==anchor(m[1]))errors.push({code:"CAT001",line:i+1,message:"Fix the Contents link: use the exact category name and its GitHub heading anchor."});
      else toc.push(m[1]);
    }
    if(!categories.includes(section)||!line.trim()||/^\s*<!--.*-->\s*$/.test(line))continue;
    const m=/^- \[([^\[\]]+)\]\(([^()\s]+)\) - (.+)$/.exec(line);
    if(!m){errors.push({code:"CAT002",line:i+1,message:"Use exactly: - [Project Name](https://github.com/owner/repo) - Objective description."});continue}
    const url=repositoryURL(m[2]);
    if(!url){errors.push({code:"CAT003",line:i+1,message:"Use a direct HTTPS repository homepage on GitHub, GitLab, Codeberg or Bitbucket; remove file paths, queries and fragments. For another host, use the suggestion form."});continue}
    if(seen.has(url.key))errors.push({code:"CAT004",line:i+1,message:"This repository is already listed. Update or move its existing entry instead of adding a duplicate."});
    seen.add(url.key);
    if(!descriptionOK(m[3]))errors.push({code:"CAT005",line:i+1,message:"Write an objective 15–240 character description beginning with an uppercase letter and ending with a period."});
    entries.push({name:m[1],url:m[2],key:url.key,category:section,line:i+1,raw:line});
  }
  if(JSON.stringify(headings)!==JSON.stringify(categories))errors.push({code:"CAT006",line:1,message:"Keep all configured category headings in order. Request a new category through the category form."});
  if(JSON.stringify(toc)!==JSON.stringify(categories))errors.push({code:"CAT007",line:1,message:"Keep Contents in sync with the configured categories; do not include Related Lists, Contributing or Footnotes."});
  return {errors,entries};
}

function fields(body){
  const result={};
  let current="";
  for(const line of (body||"").replace(/<!--[\s\S]*?-->/g,"").split(/\r?\n/)){
    const h=/^### (.+?)\s*$/.exec(line);
    if(h){current=h[1];result[current]="";continue}
    if(current)result[current]+=(result[current]?"\n":"")+line;
  }
  return Object.fromEntries(Object.entries(result).map(([k,v])=>[k,v.trim()]));
}

function filled(s){return !!s&&s.length>=3&&!/^(?:_?no response_?|n\/a|none|tbd|todo|\.{2,}|<[^>]+>)$/i.test(s.trim())}

function intake(body,categories,kind){
  const f=fields(body),errors=[];
  const error=(code,message)=>errors.push({code,line:1,message});
  for(const [name,tip] of [
    ["Project repository","Paste the direct public repository homepage."],
    ["Category","Choose one of the existing category names exactly."],
    ["Chitkara affiliation","State student, alumni or faculty affiliation and a public source or creator attestation; no IDs."],
    ["Setup or demo evidence","Point to setup instructions, a release, demo or reproducible build."],
    ["Why it is useful","Explain what another student can learn or use."]]){
    if(!filled(f[name]))error("INT001","Complete the "+name+" field. "+tip);
  }
  const url=repositoryURL(f["Project repository"]||"");
  if(filled(f["Project repository"])&&!url)error("INT002","Provide only a direct supported HTTPS repository URL (no README, blob, query or fragment). Ask via the help form for other hosts.");
  if(filled(f.Category)&&!categories.includes(f.Category))error("INT003","Choose a category exactly as written in Contents; use the category request form for new categories.");
  if(kind==="suggestion"){
    if(!filled(f["Project name"]))error("INT004","Enter the project name.");
    if(!descriptionOK(f["One-line description"]||""))error("INT005","Provide an objective description of 15–240 characters, starting uppercase and ending with a period.");
  }
  if(!/^\s*-\s*\[[xX]\]\s+I confirm\b/m.test(f.Confirmation||""))error("INT006","Tick the confirmation checkbox to confirm consent, originality and privacy.");
  return {errors,url,category:categories.includes(f.Category)?f.Category:null,fields:f};
}

function submission(base,current,meta,categories){
  const result=catalog(current,categories),old=catalog(base,categories);
  const before=new Map(old.entries.map(x=>[x.key,x])),after=new Map(result.entries.map(x=>[x.key,x]));
  const added=result.entries.filter(x=>!before.has(x.key)),removed=old.entries.filter(x=>!after.has(x.key));
  const addTitle=/^Add\s+/i.test(meta.title||"");
  const errors=result.errors.slice(),error=(code,message,line=1)=>errors.push({code,line,message});
  if(added.length||addTitle){
    if(added.length!==1)error("PR001","Add exactly one new project per PR. Split multiple projects into separate PRs; do not open an empty Add PR.");
    if(removed.length||old.entries.some(x=>after.has(x.key)&&after.get(x.key).raw!==x.raw))error("PR002","Do not remove or edit existing entries in a project-addition PR. Open a separate maintenance PR.");
    if((meta.changedPaths||[]).some(x=>x!=="README.md"))error("PR003","For a project addition change only README.md. Request infrastructure or category changes separately.");
    const form=intake(meta.body,categories,"pr");errors.push(...form.errors);
    if(added.length===1){
      const e=added[0];
      if((meta.title||"").trim()!=="Add "+e.name)error("PR004","Set the PR title to Add followed by the exact project name from your README entry.",e.line);
      if(form.url&&form.url.key!==e.key)error("PR005","Make Project repository in the PR body match the README entry.",e.line);
      if(form.category&&form.category!==e.category)error("PR006","Make Category in the PR body match the README section.",e.line);
      const normalize=s=>s.split(/\r?\n/).filter(line=>line.trim()&&!/^\s*<!-- Awaiting community submissions\. Add an eligible project here\. -->\s*$/.test(line)).join("\n");
      const withoutEntry=current.split(/\r?\n/).filter((line,i)=>i!==e.line-1).join("\n");
      if(normalize(base)!==normalize(withoutEntry))error("PR008","Keep other README text unchanged. Add only your project line; propose unrelated changes separately.",e.line);
      const same=result.entries.filter(x=>x.category===e.category);
      if(same[same.length-1]!==e)error("PR007","Append the new entry at the bottom of its category.",e.line);
    }
  }
  return {errors,added,entries:result.entries};
}

function metadataAdvice(data,readmeStatus){
  const errors=[],warnings=[];
  if(data.private||data.visibility==="private")errors.push("The repository is private. Make the source public or use a public repository.");
  if(data.archived||data.disabled)errors.push("The repository is archived or disabled. Submit a maintained or demonstrably complete accessible repository.");
  if(data.size===0)errors.push("The repository appears empty. Push the actual project source or design files first.");
  if(readmeStatus===404)errors.push("No README was found. Add a README with purpose, setup and usage or reproduction steps.");
  if(data.fork)warnings.push("This is a fork. Explain the original contribution and provide a meaningful diff.");
  if(!data.license)warnings.push("No recognized license was found. An explicit license is encouraged; public source does not automatically permit reuse.");
  return {errors,warnings};
}

module.exports = {repositoryURL, catalog, intake, submission, metadataAdvice};
