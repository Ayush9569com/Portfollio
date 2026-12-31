const fs = require('node:fs')
const path = require('node:path')
const { randomBytes } = require('node:crypto')
const { MongoClient } = require('mongodb')
const { MongoMemoryServer } = require('mongodb-memory-server-core')

const local = path.join(__dirname, '.local')
const password = path.join(local, 'password')
const portFile = path.join(local, 'port')
function connect(port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid MongoDB port')
  return new MongoClient('mongodb://127.0.0.1:' + port + '/portfolio?authSource=admin', {
    auth: {username:'portfolioLocal', password:fs.readFileSync(password,'utf8')},
    serverSelectionTimeoutMS: 4500
  }).connect()
}
async function startDatabase() {
  const dbPath = path.join(local,'data')
  fs.mkdirSync(dbPath, {recursive:true})
  if (!fs.existsSync(password)) fs.writeFileSync(password,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600})
  const mongo = await MongoMemoryServer.create({
    binary:{version:'7.0.24', downloadDir:path.join(local,'bin')},
    instance:{ip:'127.0.0.1', dbPath, storageEngine:'wiredTiger', args:['--wiredTigerCacheSizeGB','0.25']},
    auth:{enable:true, customRootName:'portfolioLocal', customRootPwd:fs.readFileSync(password,'utf8')}
  })
  try {
    const client = await connect(mongo.instanceInfo.port)
    fs.writeFileSync(portFile,String(mongo.instanceInfo.port))
    return {messages:client.db().collection('messages'), async close(){
      await client.close()
      await mongo.stop({doCleanup:false})
    }}
  } catch(e) { await mongo.stop({doCleanup:false}); throw e }
}
async function readMessages(){
  const client=await connect(Number(fs.readFileSync(portFile,'utf8')))
  try {
    const rows=await client.db().collection('messages').find({}, {projection:{_id:0}}).sort({createdAt:-1}).limit(50).toArray()
    console.log(JSON.stringify(rows,null,2))
  } finally {await client.close()}
}
if(require.main===module)readMessages().catch(()=>{console.error('Start the local server before reading messages.');process.exitCode=1})
module.exports={startDatabase}
