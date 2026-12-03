"use strict";
const {intake,metadataAdvice}=require("./catalog-rules.cjs");
const categories=require("../.github/categories.json");
const labelConfig=require("../.github/labels.json");
module.exports=async function({github,context,core}){
  const {owner,repo}=context.repo,scope={owner,repo};
  const desired=new Map(labelConfig.map(x=>[x.name,x]));
  async function ensure(names){
    const existing=new Map((await github.paginate(github.rest.issues.listLabelsForRepo,{...scope,per_page:100})).map(x=>[x.name,x]));
    for(const name of names){
      const d=desired.get(name);
      if(!d)continue;
      const e=existing.get(name);
      if(!e){
        try{await github.rest.issues.createLabel({...scope,...d})}
        catch(err){if(err.status!==422)throw err;await github.rest.issues.getLabel({...scope,name})}
      }else if(e.color!==d.color||e.description!==d.description){
        await github.rest.issues.updateLabel({...scope,name,color:d.color,description:d.description});
      }
    }
  }
  if(context.eventName==="push"||context.eventName==="workflow_dispatch"){
    await ensure([...desired.keys()]);
    core.info("Synced "+desired.size+" managed labels.");
    return;
  }
  const pr=context.payload.pull_request,item=pr||context.payload.issue;
  if(!item||item.state!=="open")return;
  const title=item.title||"";
  const kind=pr?(/^Add\s+/i.test(title)?"pr":null):(/^Suggest project:/i.test(title)?"suggestion":null);
  if(!kind){
    const labels=pr?[]:/^Fix entry:|^Remove or correct:/i.test(title)?["maintenance"]:/^Category:/i.test(title)?["category request"]:/^Help:/i.test(title)?["contribution help"]:[];
    if(labels.length){await ensure(labels);await github.rest.issues.addLabels({...scope,issue_number:item.number,labels})}
    return;
  }
  const result=intake(item.body,categories,kind),errors=result.errors.map(x=>x.code+": "+x.message),warnings=[];
  if(result.url&&result.url.host==="github.com"){
    const target={owner:result.url.owner,repo:result.url.repo};
    try{
      const {data}=await github.rest.repos.get(target);
      let status=200;
      try{await github.rest.repos.getReadme(target)}catch(e){if(e.status===404)status=404;else throw e}
      const evidence=metadataAdvice(data,status);
      errors.push(...evidence.errors);warnings.push(...evidence.warnings);
    }catch(e){
      if(e.status===404)errors.push("The repository is not publicly accessible. Check the URL and visibility.");
      else warnings.push("Repository metadata could not be verified automatically. A maintainer must review it.");
    }
  }else if(result.url){warnings.push("Non-GitHub repository evidence requires human review.")}
  const status=errors.length?"status: needs details":warnings.length?"status: manual review":"status: intake complete";
  const labels=[kind==="pr"?"submission":"suggestion",status];
  if(result.category)labels.push("category: "+result.category);
  await ensure(labels);
  const scopeItem={...scope,issue_number:item.number};
  // Reconcile only labels owned by this intake automation; preserve unrelated labels.
  const existing=await github.paginate(github.rest.issues.listLabelsOnIssue,{...scopeItem,per_page:100});
  for(const l of existing){
    if((l.name.startsWith("status: ")||l.name.startsWith("category: "))&&desired.has(l.name)&&!labels.includes(l.name)){
      try{await github.rest.issues.removeLabel({...scopeItem,name:l.name})}catch(e){if(e.status!==404)throw e}
    }
  }
  await github.rest.issues.addLabels({...scopeItem,labels});
  const marker="<!-- awesome-intake:v1 -->";
  const message=[marker,"### Submission intake",errors.length?"Please fix the following before review:":"The automated intake fields are complete. Human review is still required.",...errors.map(x=>"- "+x),...warnings.map(x=>"- Review note: "+x),"","[Contribution guide](https://github.com/"+owner+"/"+repo+"/blob/main/CONTRIBUTING.md) · [Submission help](https://github.com/"+owner+"/"+repo+"/issues/new?template=contribution-help.yml)","Automated checks do not verify affiliation, originality, safety or runtime correctness. Edit this submission to refresh the report."].join("\n");
  const comments=await github.paginate(github.rest.issues.listComments,{...scopeItem,per_page:100});
  const previous=comments.find(x=>x.user?.login==="github-actions[bot]"&&x.body?.startsWith(marker));
  if(!previous)await github.rest.issues.createComment({...scopeItem,body:message});
  else if(previous.body!==message)await github.rest.issues.updateComment({...scope,comment_id:previous.id,body:message});
};
