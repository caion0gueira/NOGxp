const SC=15, SCOLS=20, SROWS=18;
let sn=[],sf={x:5,y:5},sd={x:1,y:0},snd={x:1,y:0};
let sScore=0,sBest=0,sRunning=false,sLoop=null;

function snakeStart(){
  snakeStop();
  sn=[{x:5,y:9},{x:4,y:9},{x:3,y:9}];
  sd={x:1,y:0}; snd={x:1,y:0};
  sScore=0; sRunning=true;
  $('s-score').textContent='0';
  snakePlace();
  sLoop=setInterval(snakeTick,140);
}

function snakeStop(){ clearInterval(sLoop); sRunning=false; }

function snakePlace(){
  do{ sf={x:Math.floor(Math.random()*SCOLS),y:Math.floor(Math.random()*SROWS)}; }
  while(sn.some(s=>s.x===sf.x&&s.y===sf.y));
}

function snakeTick(){
  sd={...snd};
  const h={x:sn[0].x+sd.x, y:sn[0].y+sd.y};
  if(h.x<0||h.x>=SCOLS||h.y<0||h.y>=SROWS||sn.some(s=>s.x===h.x&&s.y===h.y)){
    snakeOver(); return;
  }
  sn.unshift(h);
  if(h.x===sf.x&&h.y===sf.y){
    sScore++;
    $('s-score').textContent=sScore;
    if(sScore>sBest){ sBest=sScore; $('s-best').textContent=sBest; }
    snakePlace();
  } else sn.pop();
  snakeDraw();
}

function snakeOver(){
  snakeStop();
  const cv=$('snake-canvas'), cx=cv.getContext('2d');
  cx.fillStyle='rgba(0,0,0,.75)'; cx.fillRect(0,0,cv.width,cv.height);
  cx.textAlign='center';
  cx.fillStyle='#f33'; cx.font='bold 22px Tahoma';
  cx.fillText('GAME OVER', cv.width/2, 110);
  cx.fillStyle='#fff'; cx.font='14px Tahoma';
  cx.fillText('Score: '+sScore, cv.width/2, 140);
  cx.fillStyle='#aaa'; cx.font='11px Tahoma';
  cx.fillText('▶ Iniciar para jogar de novo', cv.width/2, 165);
}

function snakeDraw(){
  const cv=$('snake-canvas'); if(!cv) return;
  const cx=cv.getContext('2d');
  cx.fillStyle='#111'; cx.fillRect(0,0,cv.width,cv.height);
  cx.strokeStyle='#1c1c1c'; cx.lineWidth=.5;
  for(let x=0;x<=SCOLS;x++){cx.beginPath();cx.moveTo(x*SC,0);cx.lineTo(x*SC,cv.height);cx.stroke();}
  for(let y=0;y<=SROWS;y++){cx.beginPath();cx.moveTo(0,y*SC);cx.lineTo(cv.width,y*SC);cx.stroke();}
  cx.fillStyle='#f44';
  cx.fillRect(sf.x*SC+2,sf.y*SC+2,SC-4,SC-4);
  sn.forEach((s,i)=>{
    cx.fillStyle=i===0?'#4f8':'#2b6';
    cx.fillRect(s.x*SC+1,s.y*SC+1,SC-2,SC-2);
  });
}

// FIX #8: tela inicial do snake (sem chamar draw com dados inválidos)
(()=>{
  const cv=$('snake-canvas'), cx=cv.getContext('2d');
  cx.fillStyle='#111'; cx.fillRect(0,0,cv.width,cv.height);
  cx.textAlign='center'; cx.fillStyle='#555';
  cx.font='13px Tahoma';
  cx.fillText('▶ Clique em Iniciar para jogar',cv.width/2,cv.height/2-10);
  cx.fillText('🐍',cv.width/2,cv.height/2+20);
})();

// Teclado
document.addEventListener('keydown', e=>{
  if(!sRunning) return;
  const m={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}};
  if(!m[e.key]) return;
  const nd=m[e.key];
  if(nd.x!==-sd.x||nd.y!==-sd.y) snd=nd;
  e.preventDefault();
});

// D-pad botões
function sDirBtn(d){
  const m={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const nd=m[d];
  if(nd&&(nd.x!==-sd.x||nd.y!==-sd.y)) snd=nd;
}

// Swipe no canvas
let swX=0,swY=0;
const sc=$('snake-canvas');
sc.addEventListener('touchstart',e=>{swX=e.touches[0].clientX;swY=e.touches[0].clientY;e.preventDefault();},{passive:false});
sc.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-swX, dy=e.changedTouches[0].clientY-swY;
  if(Math.abs(dx)<12&&Math.abs(dy)<12) return;
  if(Math.abs(dx)>Math.abs(dy)) sDirBtn(dx>0?'right':'left');
  else sDirBtn(dy>0?'down':'up');
  e.preventDefault();
},{passive:false});