const {test} = require('node:test')
const assert = require('node:assert/strict')
const {once} = require('node:events')
const {createApp} = require('./server.cjs')

test('Only valid same-origin messages are accepted',async t=>{
 const saved=[]
 const server=createApp({insertOne(doc){saved.push(doc);return {acknowledged:true}}}).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port+'/api/messages'
 const data={name:'  Local Test ',email:'test@example.org',message:'Hello!'}
 const post=(body,headers={})=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)})
 assert.equal((await fetch(url)).status,404)
 assert.equal((await post(data,{Origin:'https://example.org'})).status,403)
 assert.equal((await post({...data,email:'bad'})).status,400)
 assert.equal((await post({...data,message:' '})).status,400)
 assert.equal((await post({...data,message:'a'.repeat(901)})).status,400)
 assert.equal((await post({...data,name:{}})).status,400)
 assert.equal((await post({...data,extra:1})).status,201)
 assert.equal(saved.length,1)
 assert.equal(saved[0].name,'Local Test')
 assert.equal(saved[0].extra,undefined)
 assert.ok(saved[0].createdAt instanceof Date)
})
