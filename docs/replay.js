const $ = id => document.getElementById(id)
const data = await fetch('replay.json').then(r=>r.json()).catch(err=>{
  $('title').textContent='Replay unavailable. Refresh to try again.'
  throw err
})
const params = new URLSearchParams(location.search)
const queens = params.get('game') === 'queens'
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const slider = $('slider'), first = queens ? 0 : 1, last = queens ? data.queens.length : data.snake.length
const mint = '#67efcd', peach = '#ffa489'
$(queens?'queens':'snake').className='active'
$('tag').textContent = queens ? 'PUZZLE AGENTS  /  SEED 7' : 'SNAKE ARENA  /  SEED 0'
$('title').textContent = queens ? 'Sixteen queens. No shared regions.' : 'Can the shorter snake win?'
$('intro').textContent = queens ? 'Each row, column and numbered region needs one queen. Queens cannot touch, even diagonally.' : 'My agent plays Greedy on a board that wraps at the edges. Yellow dots are apples. The numbers below show length.'
$('code').href = 'https://github.com/VagifIsma/'+(queens?'puzzle-agents/blob/main/takim_adi.py':'snake-arena-agent/blob/main/smart_agent2.py')
$('jump').textContent = queens ? 'Reveal all' : 'Turn 135'
slider.min=first
slider.max=last
slider.value = params.get('step') || (queens ? 8 : 1)
let timer
function snakeBoard(n) {
  const frame = data.snake[n-1]
  ctx.strokeStyle='#203452'
  ctx.lineWidth=2
  for(let i=0;i<1000;i+=100) {
    ctx.beginPath(); ctx.moveTo(i,0);ctx.lineTo(i,1000);ctx.moveTo(0,i);ctx.lineTo(1000,i);ctx.stroke()
  }
  for(const [row,col,k] of frame.cells) {
    ctx.fillStyle=['','#fff',mint,'#ffe0ce',peach,'#ffe276'][k]
    ctx.beginPath()
    if(k===5)ctx.arc(col*20+10,row*20+10,11,0,Math.PI*2)
    else ctx.roundRect(col*20+1,row*20+1,18,18,5)
    ctx.fill()
  }
  if(n>=135){
    ctx.strokeStyle='#ffcb70';ctx.lineWidth=4
    ctx.beginPath();ctx.arc(770,850,27,0,Math.PI*2);ctx.stroke()
  }
  $('one').textContent='Agent  '+frame.length[0]
  $('two').textContent='Greedy  '+frame.length[1]
  $('note').textContent=n===136 ? 'Agent wins. Greedy moved up into the marked body segment. Lengths show the final scores before removal.' :
    n===135 ? 'Greedy leads by two segments. Look at the square immediately above its head, then advance one turn.' :
    'Recorded match. Try turn 135 and step forward once to see the collision that decides the game.'
}
function queenBoard(n) {
  const placed = new Map(data.queens.slice(0,n))
  const size=1000/16
  ctx.textAlign='center';ctx.textBaseline='middle'
  data.regions.forEach((row,r)=>row.forEach((id,c)=>{
    const active=placed.get(r)===c
    ctx.fillStyle=active ? (r===n-1 ? peach : mint) : 'hsl('+(id*139%360)+' 32% 24%)'
    ctx.beginPath();ctx.roundRect(c*size+2,r*size+2,size-4,size-4,9);ctx.fill()
    ctx.fillStyle=active?'#081325':'#d7e5fa'
    ctx.font=active?'bold 42px monospace':'26px monospace'
    ctx.fillText(active?'Q':id,(c+.5)*size,(r+.5)*size+2)
  }))
  $('one').textContent=n+' placed'
  $('two').textContent=n ? 'Region '+data.regions[n-1][placed.get(n-1)] : 'Empty board'
  $('note').textContent='The solution is revealed row by row. The highlighted queen is the latest reveal. The solver may visit cells in a different order.'
}
function draw(){
  const n=+slider.value
  ctx.clearRect(0,0,1000,1000)
  if(queens)queenBoard(n)
  else snakeBoard(n)
  $('step').textContent=(queens?'STEP ':'TURN ')+n+' / '+last
  $('prev').disabled=n===first
  $('next').disabled=n===last
  $('play').textContent=timer?'Pause':n===last?'Replay':'Play'
}
function stop(){clearInterval(timer);timer=null}
function seek(n){stop();slider.value=n;draw()}
slider.oninput=()=>seek(slider.value)
$('prev').onclick=()=>seek(+slider.value-1)
$('next').onclick=()=>seek(+slider.value+1)
$('jump').onclick=()=>seek(queens?last:135)
$('play').onclick=()=>{
  if(timer)stop()
  else{
    if(+slider.value===last)slider.value=first
    timer=setInterval(()=>{
      slider.stepUp()
      if(+slider.value===last)stop()
      draw()
    },queens?500:120)
  }
  draw()
}
draw()
