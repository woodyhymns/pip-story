import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync,existsSync} from 'node:fs'
import {collection} from '../src/tales.mjs'
const covers=process.argv[2]==='covers',n=covers?5:4
const names=covers?collection.map(t=>'cover-'+t.book.id):process.argv.slice(2).flatMap(k=>Array.from({length:collection.find(t=>t.book.id===k)?.frames.length||8},(_,i)=>k+i))
const w=covers?208:329,h=covers?266:143
const canvas=createCanvas(w*n,Math.ceil(names.length/n)*h),q=canvas.getContext('2d')
q.fillStyle='#faefcf';q.fillRect(0,0,canvas.width,canvas.height)
for(const [i,k] of names.entries()){
 const f='assets/art/'+k+'.webp'
 if(existsSync(f))q.drawImage(await loadImage(f),w*(i%n)+2,h*Math.floor(i/n)+2,w-4,h-4)
}
writeFileSync('qa/'+process.argv[2]+'-proof.jpg',canvas.toBuffer('image/jpeg',87))
