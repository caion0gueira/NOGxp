const MR=9,MC=9,MTOT=10;
let mG=[],mFirst=true,mOver=false,mFlagged=0,mTimerN=0,mTimerRef=null;

function mReset(){
  mClearTimer();
  mFirst=true; mOver=false; mFlagged=0; mTimerN=0;
  mG=[];
  for(let r=0;r<MR;r++){
    mG[r]=[];
    for(let c=0;c<MC;c++) mG[r][c]={mine:false,rev:false,flag:false,n:0,boom:false,wrong:false};
  }
  mSetLCD('m-mines','010'); mSetLCD('m-timer','000');
  const sm=$('m-smile'); if(sm) sm.textContent='🙂';
  mRender();
}

function mClearTimer(){ clearInterval(mTimerRef); mTimerRef=null; }

function mPlace(sr,sc_){
  let p=0;
  while(p<MTOT){
    const r=Math.floor(Math.random()*MR),c=Math.floor(Math.random()*MC);
    if(!mG[r][c].mine&&!(Math.abs(r-sr)<=1&&Math.abs(c-sc_)<=1)){mG[r][c].mine=true;p++;}
  }
  for(let r=0;r<MR;r++) for(let c=0;c<MC;c++)
    if(!mG[r][c].mine) mG[r][c].n=mNbr(r,c).filter(([nr,nc])=>mG[nr][nc].mine).length;
}

function mNbr(r,c){
  const o=[];
  for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
    if(!dr&&!dc) continue;
    const nr=r+dr,nc=c+dc;
    if(nr>=0&&nr<MR&&nc>=0&&nc<MC) o.push([nr,nc]);
  }
  return o;
}

// FIX #3: flood fill iterativo — sem chamadas recursivas
function mReveal(r,c){
  const cell=mG[r][c];
  if(cell.rev||cell.flag||mOver) return;

  if(mFirst){
    mFirst=false;
    mPlace(r,c);
    mTimerRef=setInterval(()=>{
      mTimerN=Math.min(mTimerN+1,999);
      mSetLCD('m-timer',String(mTimerN).padStart(3,'0'));
    },1000);
  }

  cell.rev=true;
  if(cell.mine){ cell.boom=true; mEnd(false); return; }

  // Flood fill iterativo (queue BFS)
  if(cell.n===0){
    const q=[[r,c]];
    while(q.length){
      const [cr,cc]=q.shift();
      mNbr(cr,cc).forEach(([nr,nc])=>{
        const nb=mG[nr][nc];
        if(nb.rev||nb.flag||nb.mine) return;
        nb.rev=true;
        if(nb.n===0) q.push([nr,nc]);
      });
    }
  }

  // FIX #3: render e checkWin UMA VEZ após flood fill completo
  mRender();
  mCheckWin();
}

function mFlag(r,c){
  const cell=mG[r][c];
  if(cell.rev||mOver) return;
  cell.flag=!cell.flag;
  mFlagged+=cell.flag?1:-1;
  mSetLCD('m-mines',String(Math.max(-99,MTOT-mFlagged)).padStart(3,'0'));
  mRender();
}

function mEnd(won){
  mOver=true; mClearTimer();
  const sm=$('m-smile'); if(sm) sm.textContent=won?'😎':'😵';
  if(!won){
    for(let r=0;r<MR;r++) for(let c=0;c<MC;c++){
      if(mG[r][c].mine) mG[r][c].rev=true;
      if(mG[r][c].flag&&!mG[r][c].mine) mG[r][c].wrong=true;
    }
  }
  mRender();
}

function mCheckWin(){
  if(!mG.flat().some(c=>!c.mine&&!c.rev)) mEnd(true);
}

function mSetLCD(id,v){ const el=$(id); if(el) el.textContent=v; }

// FIX #3: render chamado apenas uma vez por interação
function mRender(){
  const board=$('mine-board'); if(!board) return;
  board.innerHTML='';
  const NC=['','#00f','#080','#f00','#000080','#800','#088','#000','#808080'];
  for(let r=0;r<MR;r++){
    const row=document.createElement('div'); row.className='mrow';
    for(let c=0;c<MC;c++){
      const cell=mG[r][c];
      const el=document.createElement('div'); el.className='mcell';
      if(cell.rev){
        el.classList.add('rev');
        if(cell.boom){ el.classList.add('boom'); el.textContent='💣'; }
        else if(cell.wrong){ el.textContent='❌'; }
        else if(cell.mine){ el.textContent='💣'; }
        else if(cell.n>0){ el.textContent=cell.n; el.style.color=NC[cell.n]||''; }
      } else if(cell.flag){
        el.textContent='🚩';
      }
      if(!mOver){
        const rr=r, cc=c;
        // Desktop: click = revelar, right click = bandeira
        el.addEventListener('click', e=>{
          e.preventDefault();
          mReveal(rr,cc);
        });
        el.addEventListener('contextmenu', e=>{
          e.preventDefault();
          mFlag(rr,cc);
        });
        // Mobile: toque curto = revelar, toque longo = bandeira
        let longT=null;
        el.addEventListener('touchstart', e=>{
          longT=setTimeout(()=>{ longT=null; mFlag(rr,cc); },500);
          e.preventDefault();
        },{passive:false});
        el.addEventListener('touchend', e=>{
          if(longT){ clearTimeout(longT); longT=null; mReveal(rr,cc); }
          e.preventDefault();
        },{passive:false});
        el.addEventListener('touchmove', ()=>{ clearTimeout(longT); longT=null; });
      }
      row.appendChild(el);
    }
    board.appendChild(row);
  }
}