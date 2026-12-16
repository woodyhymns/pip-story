// A two-layer finger painting. Clearing opaque paint reveals the page underneath.
function paint(host,lib){
  let index=0
  const motifs=[['shell',7],['kite',7],['dot',3],['seed',8],['night',3],['beat',8],['rain',5],['case',6],['picnic',0],['hat',5]]
  host.innerHTML=`<section class="ink-well">
    <div class="ink-hint"><strong>What’s in the paint?</strong><span>Rub the colors away with your finger.</span></div>
    <div class="ink-page"><picture><source media="(max-width:680px)"><img alt="Hidden picture"></picture><canvas width="1150" height="600"></canvas></div>
    <div class="ink-actions"><button class="wipe-all">Reveal</button><button data-act="open-book" hidden></button><button class="paint-over">Paint again</button></div></section>`
  const canvas=host.querySelector('canvas'),c=canvas.getContext('2d')
  const read=host.querySelector('[data-act=open-book]'),wipe=host.querySelector('.wipe-all')
  let last,parts,down
  function sweep(x,y,length,width,angle,ink){
    c.save()
    c.translate(x,y);c.rotate(angle);c.fillStyle=ink
    for(let n=0;n<66;n++){
      const v=width*(n/66-.5)
      c.globalAlpha=.17+Math.random()*.8
      c.fillRect(-length*Math.random()*.06,v,length*(.9+Math.random()*.17),1+Math.random()*7)
    }
    c.restore()
  }
  function fill(){
    const [id,num]=motifs[index]
    const item=lib.books.find(b=>b.id===id)
    host.querySelector('source').srcset=lib.art('small-'+id+num)
    host.querySelector('.ink-page img').src=lib.art(id+num)
    parts=new Set()
    read.hidden=true;wipe.hidden=false
    read.dataset.id=id
    read.textContent='Read '+item.title+'  ›'
    c.globalCompositeOperation='source-over'
    c.fillStyle='#f3c13e';c.fillRect(0,0,1150,600)
    const inks=['#ef5540','#124e80','#ffc21e','#ef8063','#dc2d59','#177f85','#6bc3ad','#933b7a','#ffdd72','#f9edd2']
    for(let n=0;n<68;n++)sweep(Math.random()*1450-235,Math.random()*800-60,60+Math.random()*578,25+Math.random()*165,(Math.random()-.55)*2,inks[Math.floor(Math.random()*inks.length)])
    for(let n=0;n<440;n++){
      c.fillStyle=inks[n%inks.length]
      c.beginPath();c.arc(Math.random()*1150,Math.random()*600,Math.random()**4*6,0,Math.PI*2);c.fill()
    }
    c.globalCompositeOperation='destination-out'
    sweep(430,253,233,76,-.34,'#000')
    sweep(772,385,168,96,.47,'#000')
  }
  function reveal(){
    c.clearRect(0,0,1150,600)
    read.hidden=false;wipe.hidden=true
    down=null;last=null
  }
  function scratch(e){
    if(e.pointerId!==down)return
    const box=canvas.getBoundingClientRect(),x=(e.clientX-box.x)*1150/box.width,y=(e.clientY-box.y)*600/box.height
    if(x<0||y<0||x>=1150||y>=600)return
    const origin=last||[x+1,y]
    const dx=x-origin[0],dy=y-origin[1]
    c.strokeStyle='#000';c.lineWidth=84;c.lineCap='round';c.beginPath();c.moveTo(...origin);c.lineTo(x,y);c.stroke()
    sweep(x,y,95,114,Math.atan2(dy,dx),'#000')
    last=[x,y]
    parts.add(Math.floor(x/115)+10*Math.floor(y/100))
    if(parts.size>=14)reveal()
  }
  canvas.onpointerdown=e=>{down=e.pointerId;canvas.setPointerCapture(down);scratch(e)}
  canvas.onpointermove=scratch
  canvas.onpointerup=canvas.onpointercancel=()=>{last=null;down=null}
  wipe.onclick=reveal
  host.querySelector('.paint-over').onclick=()=>{index=(index+1)%motifs.length;fill()}
  fill()
}
