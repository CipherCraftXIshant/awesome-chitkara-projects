"use strict";
const anchor=s=>s.toLowerCase().replace(/[^a-z0-9 -]/g,"").replace(/ /g,"-");
function entry(name,url,description="A synthetic fixture used only in regression tests."){
  return "- ["+name+"]("+url+") - "+description;
}
function makeCatalog(categories,count=0){
  return "# Regression fixture\n\n## Contents\n\n"+categories.map(c=>"- ["+c+"](#"+anchor(c)+")").join("\n")+"\n\n"+categories.map((c,i)=>"## "+c+"\n\n"+(count?Array.from({length:count},(_,j)=>entry("Existing "+i+"-"+j,"https://github.com/fixture-owner/project-"+i+"-"+j)).join("\n"):"<!-- Awaiting community submissions. Add an eligible project here. -->")).join("\n\n")+"\n\n## Related Lists\n\n## Contributing\n\n## Footnotes\n";
}
function append(source,category,line){
  const lines=source.split(/\r?\n/),start=lines.indexOf("## "+category);
  if(start<0)throw Error("Unknown fixture category: "+category);
  let end=start+1;while(end<lines.length&&!/^## /.test(lines[end]))end++;
  while(end>start+1&&!lines[end-1].trim())end--;
  lines.splice(end,0,line);
  return lines.join("\n");
}
module.exports={makeCatalog,append,entry};
