// Bind to loopback by default. Use a TLS reverse proxy for shared access.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {WebSocketServer,WebSocket}=require('ws')
const {randomBytes}=require('node:crypto')
const file=path.resolve(__dirname,'../index.html')
const server=http.createServer((req,res)=>{
 if(req.url==='/Duelo-jugable.zip'&&req.method==='GET'){
  const zip=path.join(path.dirname(file),'Duelo-jugable.zip')
  res.writeHead(200,{'Content-Type':'application/zip','Content-Length':fs.statSync(zip).size})
  fs.createReadStream(zip).pipe(res)
  return
 }
 if(req.url!=='/'||req.method!=='GET'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':fs.statSync(file).size})
 fs.createReadStream(file).pipe(res)
})
const rooms=new Map()
const sockets=new WebSocketServer({server,path:'/sala',maxPayload:32768,perMessageDeflate:false})
sockets.on('connection',(ws,req)=>{
 if(sockets.clients.size>100||!['http://'+req.headers.host,'https://'+req.headers.host].includes(req.headers.origin))return ws.close()
 let room,limit=150
 const timer=setInterval(()=>{limit=150},1000)
 const expiry=setTimeout(()=>ws.close(),10*60*1000)
 ws.on('error',()=>ws.terminate())
 ws.on('close',()=>{
  clearInterval(timer);clearTimeout(expiry)
  if(room){rooms.delete(room.code);(room.host===ws?room.guest:room.host)?.close()}
 })
 ws.on('message',(buf,binary)=>{
  if(binary||--limit<0)return ws.close()
  if(!room){
   const code=buf.toString()
   if(code==='crear'){
    const id=randomBytes(5).toString('hex').toUpperCase()
    room={code:id,host:ws};rooms.set(id,room);ws.send('codigo '+id)
   }else{
    const found=rooms.get(code)
    if(!found||found.guest)return ws.close(1008,'Sala inexistente u ocupada')
    room=found;room.guest=ws
    ws.send('invitado');room.host.send('anfitrion')
   }
   return
  }
  const peer=room.host===ws?room.guest:room.host
  if(!peer||peer.readyState!==WebSocket.OPEN||peer.bufferedAmount>131072)return
  if(buf[0]!==123)return ws.close()
  peer.send(buf,{binary:false})
 })
})
server.listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>console.log('Duelo · puerto '+server.address().port))
