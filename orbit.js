const el=q=>document.querySelector(q),canvas=el('canvas'),g=canvas.getContext('2d')
const lanes=['INNER','OUTER'],worlds=['AURELIA','TIDAL VEIL','EMBER FALL'],tones=['#9067ff','#06d5ff','#ff694f'],mint='#62ffda',red='#ff435f',gold='#ffcf61',tau=2*Math.PI
let mode=0,active=false,quiet=false,audio,chosen=0,position=0,stage=0,points=0,counts,hist,echo=[],log=[],phase=0,velocity,lock,forecast,coin,best=0,clock=0,burst=0,correct=0,prior=0,subtitle='',life=3,day,rounds=0
function ping(hz){
 if(quiet)return
 audio??=new AudioContext()
 const wave=audio.createOscillator(),gain=audio.createGain()
 wave.frequency.value=hz;wave.connect(gain);gain.connect(audio.destination)
 gain.gain.value=.06;gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.32);wave.start();wave.stop(audio.currentTime+.32)
}
function setup(i){
 mode=i;day=Math.floor(Date.now()/86400000)
 counts=Array.from({length:4},()=>[1,1]);echo=[];rounds=0
 stage=i===2?day%3:0
 document.querySelectorAll('nav button').forEach((b,n)=>b.classList.toggle('on',i===n))
 el('#copy').innerHTML=['Cross 24 gates across three planets.<br>The hunter learns your last two moves.','How long can you dodge its predictions?<br>Each orbit gets faster.','One shared gold route today.<br>Survive 16 gates for a new best.'][i]
 el('#tag').textContent='ORBIT   /   '+worlds[stage]
 el('h1').innerHTML='AFTER<span>IMAGE</span>';el('#start').textContent='Launch →'
 try{best=Number(localStorage.getItem('orbit-'+mode+(i===2?day:'')))||0}catch{}
}
function begin(){
 rounds++;active=true;chosen=position=phase=hist=points=correct=prior=burst=0;life=3;log=[];subtitle=''
 stage=mode===2?day%3:0
 el('section').hidden=true;el('#switch').hidden=el('#back').hidden=false
 gate();ping(440)
}
function gate(){
 lock=false;forecast=-1
 velocity=Math.min(.98,.44+log.length*.016)
 coin=(Math.floor(Math.abs(Math.sin((mode===2?day:72)+log.length*19))*1107))%2
}
function switchLane(){if(active){chosen=1-chosen;ping(280+chosen*140)}}
function end(won){
 active=false;echo=log.slice();el('section').hidden=false;el('#switch').hidden=true
 best=Math.max(points,best)
 try{localStorage.setItem('orbit-'+mode+(mode===2?day:''),best)}catch{}
 el('#tag').textContent='SCORE '+points+'   /   BEST '+best+'   /   '+log.length+' GATES'
 el('h1').innerHTML=won?'IN <span>ORBIT</span>':'SIGNAL <span>LOST</span>'
 el('#copy').innerHTML='Hunter read '+correct+' of '+log.length+' choices.<br>Retry keeps its memory and your ghost.'
 el('#start').textContent='Retry →';ping(won?880:85)
}
function update(dt){
 clock+=dt
 if(!active)return
 position+=(chosen-position)*(1-Math.exp(-dt*23));phase+=velocity*dt;burst=Math.max(0,burst-dt)
 if(!lock&&phase>=.47){
  const [a,b]=counts[hist]
  forecast=b>a?1:a>b?0:log.length%2
  prior=(forecast?b:a)/(a+b);lock=true;ping(170)
 }
 if(phase>=1){
  const hit=forecast===chosen
  if(hit){correct++;life--}else points+=10+(coin===chosen?15:0)
  const pair=counts[hist]
  pair[chosen]++
  subtitle=(hit?'HIT  −1':'SAFE  +'+(coin===chosen?25:10))+'    '+lanes[chosen]
  hist=(hist*2+chosen)%4;log.push(chosen);burst=.52;phase=0
  ping(hit?96:coin===chosen?930:640)
  if(!life||log.length===[24,Infinity,16][mode])return end(!!life)
  stage=(Math.floor(log.length/8)+(mode===2?day:0))%3
  gate()
 }
}
function label(str,x,y,size,color='#fff4da',align='left'){
 g.fillStyle=color;g.textAlign=align;g.font='bold '+size+'px '+(size>40?'Arial':'Consolas, monospace');g.fillText(str,x,y)
}
function circle(x,y,r,col,stroke=0){
 g.beginPath();g.arc(x,y,r,0,tau)
 if(stroke){g.lineWidth=stroke;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}
}
function orbit(l,a){return [Math.cos(a)*(231+l*105),Math.sin(a)*(231+l*105)]}
function halo(x,y,r,col){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,grad)
}
function draw(){
 const color=tones[stage],angle=(active?(log.length+phase)*tau/8:clock*.46)-Math.PI/2
 g.fillStyle='#090b19';g.fillRect(0,0,1440,864)
 halo(970,439,650,color+'40')
 for(let i=1;i<340;i++)circle((i*712.2+clock*(i%8))%1440,(i*i*18.62)%864,1+i%3*.36,'#c7d6ff66')
 g.save();g.translate(966,439)
 for(let j=0;j<2;j++){
 circle(0,0,231+105*j,color+'44',14);circle(0,0,231+105*j,'#c2e0ff99',2)
 for(let i=0;i<64;i++)circle(...orbit(j,i*tau/64),i%8?1.4:4,'#ffffffaa')
 }
 halo(0,0,213,color+'ab')
 const sun=g.createLinearGradient(-85,-120,90,100);sun.addColorStop(0,'#ffefad');sun.addColorStop(.34,color);sun.addColorStop(1,'#100e31')
 circle(0,0,141,sun)
 g.save();g.beginPath();g.arc(0,0,141,0,tau);g.clip();g.rotate(-.32)
 for(let i=0;i<16;i++)circle(-145+((clock*6+i*47)%280),i*18-136,4+i%4*5,'#190e4138')
 g.restore()
 g.save();g.rotate(-.31);g.beginPath();g.ellipse(0,0,201,42,0,0,Math.PI);g.lineWidth=10;g.strokeStyle='#fff1dba1';g.stroke();g.restore()
 if(active){
 const a=angle+(1-phase)*tau/8
 for(let j=0;j<2;j++){
 const [x,y]=orbit(j,a)
 if(j===coin){halo(x,y,40,gold+'99');circle(x,y,10,gold)}
 if(j===forecast){halo(x,y,59,red);circle(x,y,22,red,6);label('×',x,y+10,34,'white','center')}
 else circle(x,y,21,lock?mint:'#ffffff80',3)
 }
 if(echo.length){let [x,y]=orbit(echo[log.length%echo.length],angle+.17);circle(x,y,13,'#eda4ff',4)}
 }
 for(let i=30;i>=0;i--)circle(...orbit(position,angle-i*.009),12-i*.35,'#53ffde50')
 const [x,y]=orbit(position,angle);halo(x,y,48,mint+'cc')
 g.save();g.translate(x,y);g.rotate(angle)
 g.beginPath();g.moveTo(0,23);g.lineTo(-15,-17);g.lineTo(0,-10);g.lineTo(15,-17);g.closePath();g.fillStyle=mint;g.fill();circle(0,0,5,'#141444');g.restore()
 g.restore()
 if(!active)return
 label('AFTERIMAGE   /   '+worlds[stage],75,90,24,mint)
 label(String(points).padStart(4,'0'),75,218,104)
 label('GATE '+(log.length+1)+'    RUN '+rounds,80,273,25)
 for(let i=0;i<3;i++){g.fillStyle=i<life?red:'#322843';g.fillRect(79+i*75,305,66,10)}
 label(lock?'HUNTER LOCK':'WATCH THE NEXT RING',80,399,24,lock?red:gold)
 label(lock?'Block '+lanes[forecast]:'Keep moving',77,468,48)
 label(lock?'Dodge to '+lanes[1-forecast]:'Wait for the red cross',80,515,26,mint)
 label('Memory  '+counts[hist].map(n=>n-1).join(' inner / ')+' outer',80,574,21)
 label('Pattern  '+(log.slice(-2).map(n=>lanes[n]).join(' → ')||'learning'),80,610,21)
 if(burst)label(subtitle,80,661,25,gold)
 if(echo.length)label('○  Previous run',962,843,21,'#eda4ff','center')
}
el('#start').onclick=begin;el('#switch').onclick=switchLane;canvas.onpointerdown=switchLane
el('#back').onclick=()=>{active=false;el('section').hidden=false;el('#switch').hidden=el('#back').hidden=true;setup(mode)}
el('#mute').onclick=e=>{quiet=!quiet;e.target.textContent=quiet?'Sound off':'Sound on'}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>setup(i))
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)active?switchLane():begin()}}
setup(0)
let base=performance.now()
function animate(t){update(Math.min(.05,(t-base)/1000));base=t;draw();requestAnimationFrame(animate)}
requestAnimationFrame(animate)
