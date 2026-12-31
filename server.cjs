const express = require('express')
const fs = require('node:fs')
const path = require('node:path')
const bundle = fs.readFileSync(path.join(__dirname,'dist/contact.js'),'utf8')
const {startDatabase} = require('./database.cjs')

function createApp(messages) {
  const app = express()
  app.disable('x-powered-by')
  const page = () => fs.readFileSync(path.join(__dirname,'dist/index.html'),'utf8')
    .replace('</body>','<script src="/contact.js"></script></body>')
  app.use((req,res,next)=>{
    res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
    const host = '127.0.0.1:'+req.socket.localPort
    if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host)) return res.sendStatus(403)
    next()
  })
  app.get('/',(_,res)=>res.type('html').send(page()))
  app.get('/contact.js',(_,res)=>res.type('js').send(bundle))
  let attempts=0, resetAt=0
  app.post('/api/messages', express.json({limit:'8kb'}), async (req,res)=>{
    if(!req.is('application/json'))return res.sendStatus(415)
    if(Date.now()>=resetAt){attempts=0;resetAt=Date.now()+60000}
    if(++attempts>12)return res.sendStatus(429)
    const data={}
    for (const [key,max] of Object.entries({name:70,email:150,message:900})) {
      const value=req.body?.[key]
      if(typeof value!=='string'||!value.trim()||value.length>max||value.includes('\0'))return res.sendStatus(400)
      data[key]=value.trim()
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)||/[\r\n]/.test(data.name))return res.sendStatus(400)
    const result = await messages.insertOne({...data,createdAt:new Date()})
    if(!result.acknowledged)return res.sendStatus(503)
    res.status(201).json({saved:true})
  })
  app.use((err,req,res,next)=>res.sendStatus([400,413,415].includes(err.status)?err.status:503))
  return app
}

async function start() {
  const db = await startDatabase()
  try {
    const app=createApp(db.messages)
    const server=app.listen(4862,'127.0.0.1',async error=>{
      if(error){console.error('Local port 4862 is unavailable.');await db.close();process.exitCode=1;return}
      console.log('Local portfolio and inbox ready at http://127.0.0.1:4862/')
    })
    function stop(){server.close(()=>db.close())}
    process.once('SIGINT',stop)
    process.once('SIGTERM',stop)
  } catch(err){await db.close();throw err}
}
if(require.main===module)start().catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={createApp}


