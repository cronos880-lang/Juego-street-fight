const {app,BrowserWindow,Menu}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
app.whenReady().then(()=>{
 const config=path.join(app.getPath('userData'),'display.json')
 let full=false
 try{full=JSON.parse(fs.readFileSync(config,'utf8')).fullscreen===true}catch{}
 const w=new BrowserWindow({width:1280,height:780,fullscreen:full,backgroundColor:'#090919',
  icon:path.join(__dirname,'duelo.ico'),webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}})
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 w.webContents.on('will-navigate',e=>e.preventDefault())
 const resize=(width,height)=>{w.setFullScreen(false);w.setContentSize(width,height);w.center()}
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Pantalla',submenu:[
  {label:'Pantalla completa',accelerator:'F11',click:()=>w.setFullScreen(!w.isFullScreen())},
  {label:'Abrir a pantalla completa',type:'checkbox',checked:full,click:item=>fs.writeFileSync(config,JSON.stringify({fullscreen:item.checked}))},
  ...[[960,600],[1280,780],[1600,960]].map(([x,y])=>({label:x+' × '+y,click:()=>resize(x,y)})),
  {label:'Salir',role:'quit'}]}]))
 w.loadFile(path.join(__dirname,'Duelo-jugable.html'))
})
