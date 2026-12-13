import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const result=await build({entryPoints:['main.mjs'],bundle:true,minify:true,write:false,format:'iife'})
const page=read('index.html')
  .replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script type="importmap".*script>/,'')
  .replace(/<script type="module".*script>/,()=>'<script>/*'+read('node_modules/three/LICENSE')+'*/\n'+result.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
writeFileSync('ReGreen.html',page)
