import fs from 'node:fs'
let html=fs.readFileSync('dist/index.html','utf8')
let css=fs.readFileSync('dist/'+html.match(/href="(.+?\.css)"/g).at(-1).split('href="').at(-1).split('"')[0],'utf8').replaceAll('../orbita.webp','./orbita.webp')
let js=fs.readFileSync('dist/'+html.match(/src="(.+?\.js)"/)[1],'utf8')
if(/<\/script/i.test(js))throw Error('Inline delimiter')
html=html.replace(/<link rel="stylesheet".+?>/,()=>'<style>'+css+'</style>').replace(/<script type="module".+?<\/script>/,()=>'<script type="module">'+js+'\n</script>').replace('<main id="root"></main>','<main id="root"><section class="home"><h1><span>VOID</span>COMMAND</h1><p>Łączenie z mostkiem…</p></section></main>')
fs.writeFileSync('dist/index.html',html)
fs.rmSync('dist/assets',{recursive:true})
