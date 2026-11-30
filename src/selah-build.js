/* Selah build: src/selah-template.html (+ data json) -> www/index.html
   Wraps the single-file template in the deployed PWA head + service-worker tail.
   Run:  node src/selah-build.js   (from the project root or anywhere) */
var fs=require("fs"), path=require("path");
var SRC=__dirname;                       // .../src
var ROOT=path.join(__dirname,"..");      // project root
var WWW=path.join(ROOT,"www","index.html");

var tpl=fs.readFileSync(path.join(SRC,"selah-template.html"),"utf8");
var themesTxt=fs.readFileSync(path.join(SRC,"selah-themes.json"),"utf8");
var attrsTxt=fs.existsSync(path.join(SRC,"selah-attrs.json"))?fs.readFileSync(path.join(SRC,"selah-attrs.json"),"utf8"):"[]";

if(tpl.indexOf("__THEMES__")<0 || tpl.indexOf("__ATTRS__")<0){ console.error("PLACEHOLDER MISSING in template"); process.exit(1); }
try{ JSON.parse(themesTxt); JSON.parse(attrsTxt); }catch(e){ console.error("DATA JSON INVALID:", e.message); process.exit(1); }

// Deployed PWA shell (manifest / theme-color / apple metas / icons) + offline service-worker registration.
var HEAD=
'<!doctype html>\n<html lang="en">\n<head>\n'+
'<meta charset="utf-8">\n'+
'<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no">\n'+
'<title>Selah</title>\n'+
'<meta name="description" content="A quiet place to meet God in His Word.">\n'+
'<meta name="theme-color" content="#0a0b12">\n'+
'<link rel="manifest" href="manifest.webmanifest">\n'+
'<meta name="mobile-web-app-capable" content="yes">\n'+
'<meta name="apple-mobile-web-app-capable" content="yes">\n'+
'<meta name="apple-mobile-web-app-status-bar-style" content="black">\n'+
'<meta name="apple-mobile-web-app-title" content="Selah">\n'+
'<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'+
'<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n'+
'</head>\n<body>\n';

var SW=
'<script>\n(function(){try{\n'+
'  var native=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());\n'+
"  if(!native&&'serviceWorker' in navigator){\n"+
"    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});\n"+
'  }\n'+
'}catch(e){}})();\n</script>';

// template body = everything from <meta charset> on (drop the leading license comment), data inlined
var body=tpl.slice(tpl.indexOf("<meta charset"))
  .replace("__THEMES__", function(){ return themesTxt; })
  .replace("__ATTRS__",  function(){ return attrsTxt;  })
  .replace(/\s+$/,"");   // trim trailing whitespace; it ends at the engine </script>

var out=HEAD+body+"\n\n"+SW+"\n</body>\n</html>\n";
fs.writeFileSync(WWW, out);

console.log("wrote", WWW, "("+out.length+" bytes)");
console.log("situations:", JSON.parse(themesTxt).length, "("+JSON.parse(themesTxt).reduce(function(a,t){return a+t.verses.length;},0)+" verses)");
console.log("attributes:", JSON.parse(attrsTxt).length, "("+JSON.parse(attrsTxt).reduce(function(a,t){return a+t.verses.length;},0)+" verses)");
