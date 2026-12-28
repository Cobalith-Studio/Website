const fs=require("node:fs"),path=require("node:path"),esbuild=require("esbuild")
const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8")
const filepath=path.resolve(process.argv[2]||"equipe.html")
const home=process.env.VITE_SILLAGE_BOARD_URL||fs.readFileSync(path.resolve(__dirname,"../../.env.local"),"utf8").match(/^VITE_SILLAGE_BOARD_URL=(.+)$/m)[1].trim()
const build=esbuild.buildSync({
  entryPoints:[path.join(__dirname,"Pilotes.jsx")],bundle:true,jsx:"automatic",format:"iife",write:false,
  minify:true,outfile:"essai.js",loader:{".woff2":"dataurl",".webp":"dataurl"},
  define:{"process.env.NODE_ENV":'"production"',"import.meta.env":JSON.stringify({VITE_SILLAGE_BOARD_URL:home})}
})
const css=build.outputFiles.find(f=>f.path.endsWith(".css")).text
const js=build.outputFiles.find(f=>f.path.endsWith(".js")).text.replaceAll("</script","<\\/script")
const credits=["manrope","cormorant-garamond"].map(f=>read("../../src/components/grappe/LICENSE-"+f+".txt")).join("\n")
fs.writeFileSync(filepath,'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; img-src data: blob:; font-src data:; base-uri \'none\'; form-action \'none\'"><title>Cobalith Studio · Équipe · Passe 1</title><style>'+css+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html><!--'+credits+'-->')
console.log(filepath,fs.statSync(filepath).size)
