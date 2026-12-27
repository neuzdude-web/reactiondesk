import {mkdir,copyFile} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
for (const [src,dest] of [['index.js','server/index.js']]){
 const target=new URL('dist/'+dest,root)
 await mkdir(new URL('.',target),{recursive:true})
 await copyFile(new URL(src,root),target)
}
