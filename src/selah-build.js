var fs=require("fs");
var S="C:/Users/adego/AppData/Local/Temp/claude/d6392d8e96fa2654/208f66f8-0b0c-4ffd-9266-f5bf96fb776c/scratchpad/";
var tpl=fs.readFileSync(S+"selah-template.html","utf8");
var themesTxt=fs.readFileSync(S+"selah-themes.json","utf8");
var attrsTxt=fs.existsSync(S+"selah-attrs.json")?fs.readFileSync(S+"selah-attrs.json","utf8"):"[]";
var themes=JSON.parse(themesTxt), attrs=JSON.parse(attrsTxt);

["provision","identity","w-power","provider"].forEach(function(id){
  var t=themes.concat(attrs).filter(function(x){return x.id===id;})[0];
  if(!t)return; console.log("\n### "+id+" ("+t.verses.length+")  ["+t.tag+"]");
  t.verses.slice(0,3).forEach(function(v){ console.log("  "+v.r+" — "+v.t.slice(0,66)+(v.t.length>66?"…":"")); });
});

if(tpl.indexOf("__THEMES__")<0 || tpl.indexOf("__ATTRS__")<0){ console.error("PLACEHOLDER MISSING"); process.exit(1); }
var out=tpl.replace("__THEMES__", themesTxt).replace("__ATTRS__", attrsTxt);
fs.writeFileSync(S+"selah-card.html", out);
console.log("\nwrote selah-card.html", fs.statSync(S+"selah-card.html").size, "bytes");
console.log("situations:", themes.length, "("+themes.reduce(function(a,t){return a+t.verses.length;},0)+" verses)");
console.log("attributes:", attrs.length, "("+attrs.reduce(function(a,t){return a+t.verses.length;},0)+" verses)");
