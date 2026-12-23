const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {createCanvas, loadImage} = require('@napi-rs/canvas')
const read = p => fs.readFileSync(p,'utf8')
async function build(){
  fs.mkdirSync('build',{recursive:true})
  const assets = []
  for(const name of ['escenario','kairo','naya','kairo-extra','naya-extra','aereos','roko','roko-extra','rin','rin-extra','zhen','sol','nexo','ira','zahra','mako',...Array.from({length:9},(_,i)=>'stage'+(i+1))]){
    const image = await loadImage('assets/art/'+name+'.png')
    const canvas = createCanvas(image.width,image.height)
    canvas.getContext('2d').drawImage(image,0,0)
    assets.push('data:image/webp;base64,'+canvas.toBuffer('image/webp',name.startsWith('stage')?87:94).toString('base64'))
  }
  const music=Array.from({length:10},(_,i)=>'data:audio/mpeg;base64,'+fs.readFileSync('assets/audio/'+(i?'theme'+i:'track')+'.mp3').toString('base64'))
  const game=read('src/game.js').replace('TRACK_DATA',JSON.stringify(music))
  const html = read('src/layout.html')+'<script>\n'+read('src/render.js')+read('src/powers.js') +read('src/roster.js')+game+read('src/league.js')+read('src/kicks.js')+read('src/input.js')+read('src/plus.js')+read('src/online.js')+'\nboot('+JSON.stringify(assets)+')\n</script></body></html>'
  fs.writeFileSync('build/Duelo-jugable.html',html)
  execFileSync(process.platform==='win32'?'python':'python3',['-m','zipfile','-c','Duelo-jugable.zip','build/Duelo-jugable.html'])
let link='<a download="Duelo-jugable.zip" href="./Duelo-jugable.zip" style="margin-top:1cqw;padding:7px 14px;background:#100e26e8;color:#fff4d7;border-radius:4px;font-size:clamp(12px,1.3cqw,20px)">Descargar juego · ZIP ('+(fs.statSync('Duelo-jugable.zip').size/1e6).toFixed(1).replace('.',',')+' MB)</a>'
let s=html.replace('</section></div>',link+'</section></div>')
fs.writeFileSync('index.html',s)

}
build().catch(e=>{console.error(e);process.exitCode=1})
