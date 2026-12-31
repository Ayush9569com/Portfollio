const fs=require("fs")
const raw=fs.readFileSync(process.argv[2],"utf8")
let days=[...raw.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)" data-level="(\d)"/g)].map(([,date,id,level])=>{
const count=raw.match(new RegExp('for="'+id+'"[^>]*>(No|[0-9]+) contributions? on','i'))?.[1]
if(!count)throw Error(id)
return [date,Number(level),Number(count)||0]
}).sort((a,b)=>a[0].localeCompare(b[0]))
if(days.length<360||days.some((r,i)=>i&&Date.parse(r[0])-Date.parse(days[i-1][0])!==86400000))throw Error('Missing calendar dates')
console.log(days.length,days[0],days.at(-1),days.reduce((s,r)=>s+r[2],0),days.filter(x=>x[2]).length)
fs.writeFileSync(process.argv[3],JSON.stringify({account:'Ayush9569com',first:days[0][0],last:days.at(-1)[0],levels:days.map(x=>x[1]).join(''),counts:days.map(x=>x[2])}))
