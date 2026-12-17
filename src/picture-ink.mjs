// Use the same visibility floor for source files, compressed copies and decoded
// game tiles. The small sample ignores a handful of stray pixels on a blank page.
// It cannot decide whether a drawing is the correct answer to a question.
export function hasPictureInk(image,canvas){
  const side=24
  canvas.width=canvas.height=side
  const context=canvas.getContext('2d')
  context.drawImage(image,0,0,side,side)
  const pixels=context.getImageData(0,0,side,side).data
  // Compare composited samples so a single-color silhouette with a clear
  // background survives, but a completely flat placeholder does not.
  let colored=0,contrast=0
  const onPaper=(i,c)=>255-(255-pixels[i+c])*pixels[i+3]/255
  for(let i=0;i<pixels.length;i+=4){
    for(let c=0;c<3;c++)contrast=Math.max(contrast,Math.abs(onPaper(i,c)-onPaper(0,c)))
    if(pixels[i+3]>64&&Math.min(pixels[i],pixels[i+1],pixels[i+2])<225)colored++
  }
  return colored>=6&&contrast>=12
}
