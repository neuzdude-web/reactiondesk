import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import worker from './index.js'
const code=await readFile(new URL('./index.js',import.meta.url),'utf8')
const metadata=new Function(code.split('export default')[0]+';return metadata')()
const input=(n,age=1,likes='1')=>JSON.stringify({publishDate:new Date(Date.now()-age*3600000).toISOString(),videoId:'abc',viewCount:n,lengthSeconds:'10',title:'An actual joke',likeCount:likes,playableInEmbed:true})
assert.equal(metadata(input('99999',1,'99999'),'abc','a'),undefined)
assert.equal(metadata(input(undefined),'abc','a'),undefined)
assert.equal(metadata(input('100000',25),'abc','a'),undefined)
assert.equal(metadata(input('500000',-1),'abc','a'),undefined)
assert.equal(metadata(input('100000'),'abc','a').likes,1)
assert.equal(metadata(input('100000',1,null),'abc','a').likes,null)
assert.equal(metadata(input('100000'),'other','a'),undefined)
const get=path=>worker.fetch(new Request('https://test.invalid/'+path))
const html=await (await get('')).text()
new Function(html.split('<script>')[1].split('</script>')[0])
assert.ok(html.includes('100K+ views'))
for (const v of await (await get('recent')).json()){
 assert.ok(v.views>=100000 && Date.now()-v.at<86400000)
}
assert.equal((await get('feed/humor')).status,404)
console.log('Passed threshold, age, missing counts, video identity, cache and page checks')
// Exercise the same generation and queue code as the UI using a fixed 23-video pool.
const client=html.split('<script>')[1].split('</script>')[0]
const simulate=new Function('document','window','fetch','localStorage',client+`
 return async function(pool){
   show=()=>{};draw=()=>{};desc=()=>{};runScan=async()=>{}
   rows=pool
   const results=[]
   for(let i=0;i<4;i++){
    await generate()
    results.push(list.map(r=>r.id))
   }
   return results
 }`)
const elements=new Map()
const document={addEventListener(){},querySelector(){return {addEventListener(){}}},getElementById(id){
 if(!elements.has(id))elements.set(id,{value:'24',addEventListener(){}})
 return elements.get(id)
}}
const test=simulate(document,{addEventListener(){}},async()=>({ok:true,json:async()=>({items:[]})}),{getItem(){},setItem(){}})
const pool=Array.from({length:23},(_,i)=>({id:'clip'+i,author:'user'+i,title:'funny '+i,at:Date.now()-60000,views:100000+i,likes:i}))
const results=await test([...pool,{...pool[0],id:'low',views:99999,likes:99999}])
assert.deepEqual(results.map(r=>r.length),[10,10,3,3])
assert.equal(new Set(results.slice(0,3).flat()).size,23)
assert.deepEqual(results[2],results[3])
console.log('Passed 10 + 10 + 3 unique results and unchanged queue on exhaustion')
