'use strict';
/* ================================================================
   UTILITÁRIOS
================================================================ */
const $  = id => document.getElementById(id);
const isMobile = () => window.innerWidth <= 768 || ('ontouchstart' in window);
function playClick(){
  try {
    const sfx = $('sfx-click');
    if(!sfx) return;
    sfx.currentTime = 0;
    sfx.play().catch(()=>{});
  } catch(e) {}
}

document.addEventListener('pointerdown', e => {
  const el = e.target.closest('button, .icon, .galitem, .xitem, .socitem, .sm-item, .sm-fb, .vcta, .mine-smile, #mine-board td, #mine-board div');
  if(el) playClick();
});

/* ================================================================
   BOOT
================================================================ */
const BOOT_LINES = [
  'BEM-VINDO A NOGxp — WELCOME TO THE NOGxp',
  'BIOS f1.sk8.2c',
  'Copyright (C) 2026 NOG Corp. — Duque de Caxias, RJ',
  '',
  'CPU : DEV-SK8-RX @ 2400MHz',
  'RAM : 1337KB OK',
  'HDD : PORTFOLIO [Detected]',
  'OPT : SKATE_TRICKS.db [Mounted]',
  'NET : GITHUB [Connected]',
  '',
  'Iniciando NOGxp...',
  '',
];
const btEl = $('boot-text');
let bLine = 0;
(function typeNext(){
  if(bLine < BOOT_LINES.length){
    btEl.textContent += BOOT_LINES[bLine++] + '\n';
    setTimeout(typeNext, bLine < 9 ? 100 : 50);
  }
})();

let booted = false;
function launchDesktop(){
  if(booted) return;
  booted = true;
  const b = $('boot');
  b.style.opacity = '0';
  b.style.pointerEvents = 'none';
  setTimeout(()=>{
    b.style.display = 'none';
    $('desktop').style.display = 'grid';
    $('taskbar').style.display = 'flex';
    const audio = $('desktop-audio');
    if(audio) audio.play().catch(()=>{});
    clockTick();
    setInterval(clockTick, 1000);
    terminalInit();   // FIX #5: inicializa terminal aqui
    mReset();         // inicia campo minado
    setTimeout(virusOpen, 900); // abre popup após boot
  }, 550);
}
$('boot').addEventListener('pointerdown', launchDesktop);
document.addEventListener('keydown', ()=>{ if(!booted) launchDesktop(); });

/* ================================================================
   RELÓGIO
================================================================ */
function clockTick(){
  const n = new Date();
  $('clock').textContent = String(n.getHours()).padStart(2,'0') + ':' + String(n.getMinutes()).padStart(2,'0');
}

/* ================================================================
   GERENCIADOR DE JANELAS
================================================================ */
let zTop = 200;

const WIN_META = [
  {id:'sobre',       lbl:'🧑‍💻 Sobre'},
  {id:'portfolio',   lbl:'💼 Portfolio'},
  {id:'projetos',    lbl:'📁 Projetos'},
  {id:'galeria',     lbl:'🖼️ Galeria'},
  {id:'viewer',      lbl:'🖼️ Visualizador'},
  {id:'redes',       lbl:'📡 Redes'},
  {id:'contato',     lbl:'📟 Contato'},
  {id:'snake',       lbl:'🐍 Snake'},
  {id:'minesweeper', lbl:'💣 Campo Minado'},
  {id:'lixeira',     lbl:'🗑️ Lixeira'},
  {id:'spam',        lbl:'📁 NÃO_ABRIR'},
];

function getWin(id){ return $('win-' + id); }

// FIX #6: função que garante left/top definidos antes do primeiro drag
function ensurePosition(w){
  if(!w.style.left){ w.style.left = '0px'; }
  if(!w.style.top) { w.style.top  = '0px'; }
}

function openWin(id){
  const w = getWin(id);
  if(!w) return;
  w.dataset.opened = '1';
  w.style.display = 'flex';
  if(!w.dataset.placed){
    const mob = isMobile();
    const cw = mob ? Math.min(window.innerWidth * 0.95, parseInt(w.style.width)||360)  : (parseInt(w.style.width)||360);
    const ch = mob ? Math.min(window.innerHeight * 0.80, parseInt(w.style.height)||320) : (parseInt(w.style.height)||320);
    w.style.width  = cw + 'px';
    w.style.height = ch + 'px';
    w.style.left = Math.max(0, Math.round((window.innerWidth  - cw) / 2)) + 'px';
    w.style.top  = Math.max(0, Math.round((window.innerHeight - 40 - ch) / 2)) + 'px';
    w.dataset.placed = '1';
  }
  toFront(w);
  updateTB();
}

function closeWin(id){
  const w = getWin(id);
  if(!w) return;
  w.style.display = 'none';
  delete w.dataset.opened;
  if(id === 'snake') snakeStop();
  if(id === 'minesweeper') mClearTimer();
  if(id === 'viewer'){                                        
    const vid = $('viewer-content').querySelector('video');  
    if(vid){ vid.pause(); vid.src = ''; }
    stopGalAudio();  // Para todos os áudios da galeria ao fechar
  }  
  updateTB();
  
}

function minWin(id){
  const w = getWin(id);
  if(!w) return;
  w.style.display = 'none';
  updateTB();
}

function maxWin(id){
  const w = getWin(id);
  if(!w) return;
  if(w.dataset.maximized){
    w.style.left   = w.dataset.sl;
    w.style.top    = w.dataset.st;
    w.style.width  = w.dataset.sw;
    w.style.height = w.dataset.sh;
    delete w.dataset.maximized;
  } else {
    w.dataset.sl = w.style.left;  w.dataset.st = w.style.top;
    w.dataset.sw = w.style.width; w.dataset.sh = w.style.height;
    w.style.left = '0'; w.style.top = '0';
    w.style.width = '100vw'; w.style.height = 'calc(100vh - 40px)';
    w.dataset.maximized = '1';
  }
}

function toFront(w){
  zTop++;
  w.style.zIndex = zTop;
  document.querySelectorAll('.win').forEach(x => {
    x.classList.toggle('active',   x === w);
    x.classList.toggle('inactive', x !== w && x.style.display !== 'none');
  });
  updateTB();
}

/* ================================================================
   TASKBAR
================================================================ */
function updateTB(){
  const c = $('tb-wins');
  c.innerHTML = '';
  WIN_META.forEach(m => {
    const w = getWin(m.id);
    if(!w || !w.dataset.opened) return;
    const btn = document.createElement('button');
    btn.className = 'tbw';
    if(w.style.display !== 'none' && w.classList.contains('active')) btn.classList.add('focused');
    btn.textContent = m.lbl;
    btn.onclick = () => {
      if(w.style.display === 'none'){ w.style.display = 'flex'; toFront(w); }
      else if(w.classList.contains('active')) minWin(m.id);
      else toFront(w);
    };
    c.appendChild(btn);
  });
}

/* ================================================================
   BOTÕES DAS JANELAS (min/max/close)
   FIX #7: event delegation com capture — funciona em mobile e desktop
================================================================ */
document.addEventListener('pointerdown', e => {
  const btn = e.target.closest('.tb-btn');
  if(!btn) return;
  e.stopPropagation();
  playClick();
  const act = btn.dataset.act, wid = btn.dataset.wid;
  if(!act || !wid) return;
  if(act === 'close') closeWin(wid);
  else if(act === 'min') minWin(wid);
  else if(act === 'max') maxWin(wid);
}, true);

/* ================================================================
   DRAG — FIX #2: pointerup global para não travar
================================================================ */
let dragW = null, dragPX = 0, dragPY = 0, dragWX = 0, dragWY = 0;

document.addEventListener('pointerdown', e => {
  const tb = e.target.closest('.titlebar');
  if(!tb) return;
  if(e.target.closest('.tb-btns')) return;  // ignora cliques nos botões
  const w = tb.closest('.win');
  if(!w) return;
  ensurePosition(w);
  dragW  = w;
  dragPX = e.clientX; dragPY = e.clientY;
  dragWX = parseInt(w.style.left) || 0;
  dragWY = parseInt(w.style.top)  || 0;
  try{ tb.setPointerCapture(e.pointerId); } catch(_){}
  toFront(w);
  e.preventDefault();
});

document.addEventListener('pointermove', e => {
  if(!dragW) return;
  let nx = dragWX + e.clientX - dragPX;
  let ny = dragWY + e.clientY - dragPY;
  nx = Math.max(0, Math.min(nx, window.innerWidth  - 60));
  ny = Math.max(0, Math.min(ny, window.innerHeight - 40 - 26));
  dragW.style.left = nx + 'px';
  dragW.style.top  = ny + 'px';
  e.preventDefault();
}, { passive: false });

// FIX #2: pointerup e pointercancel globais
document.addEventListener('pointerup',     () => { dragW = null; });
document.addEventListener('pointercancel', () => { dragW = null; });

/* ================================================================
   ÍCONES
   FIX #10: mobile abre com tap, desktop requer duplo clique
================================================================ */
document.querySelectorAll('.icon').forEach(ico => {
  ico.addEventListener('click', e => {
    e.stopPropagation();
    const id = ico.dataset.win;
    document.querySelectorAll('.icon').forEach(i => i.classList.remove('sel'));
    ico.classList.add('sel');
    if(id === 'spam'){ spamSusto(); return; }
    openWin(id);
  });
});

document.addEventListener('pointerdown', e => {
  if(!e.target.closest('.icon') && !e.target.closest('.win') && !e.target.closest('#startmenu') && !e.target.closest('#start-btn')){
    document.querySelectorAll('.icon').forEach(i => i.classList.remove('sel'));
    closeStart();
  }
});
document.addEventListener('pointerdown', e => {
  if(!e.target.closest('.icon') && !e.target.closest('.win') && !e.target.closest('#startmenu') && !e.target.closest('#start-btn')){
    document.querySelectorAll('.icon').forEach(i => i.classList.remove('sel'));
    closeStart();
  }
});

/* ================================================================
   MENU INICIAR
================================================================ */
function toggleStart(e){
  e.stopPropagation();
  const sm = $('startmenu');
  sm.style.display = sm.style.display === 'block' ? 'none' : 'block';
}
function closeStart(){ $('startmenu').style.display = 'none'; }

/* ================================================================
   TERMINAL
   FIX #5: inicializado depois do boot, prompt exibido corretamente
================================================================ */
const TERM_CMDS = {
  help:`Comandos disponíveis:
  sobre      — Quem é o Caio
  skills     — Habilidades técnicas
  projetos   — Lista de projetos
  contato    — Informações de contato
  skate      — 🛹 Modo skate ativado
  whoami     — Identificação do sistema
  clear      — Limpar o terminal`,

  sobre:`Nome:        Caio
Curso:       ADS — Senac RJ (1° sem, 2026)
Localização: Duque de Caxias, RJ
Função:      Monitor de Front-End
TDAH:        Sim — aprendo fazendo 💪
Status:      🔍 Buscando 1° emprego em tech`,

  whoami:`caio@caio-xp.local
Grupo: Devs que vão longe 🚀
Permissões: FULL_SKATE | READ_CODE | WRITE_DREAMS`,

  skills:`HTML/CSS   ████████░░ 80%
JavaScript █████░░░░░ 50%
Python     ████░░░░░░ 40%
Git        ███░░░░░░░ 35%
Skate      ██████████ 99% 🛹
Spider-Man ██████████ 100% 🕷️`,

  projetos:`1. spiderman-site    [HTML/CSS/JS · Marvel API]
2. portfolio-xp      [HTML/CSS/JS · Este site]
3. python-exercicios [Python · ADS Senac]
4. guia-turista-app  [Mobile Concept · Grupo]`,

  contato:`📍 Duque de Caxias, RJ, Brasil
📸 Instagram:  @seu_usuario
🐙 GitHub:     github.com/seu-usuario
💼 LinkedIn:   linkedin.com/in/seu-usuario
📧 Email:      seu@email.com`,

  skate:`🛹🛹🛹🛹🛹🛹🛹🛹🛹🛹🛹
Sessão em Caxias iniciada!
ollie ✓  kickflip ✓  grind ✓
noseslide ✓  heelflip ✓
Caxias até o último round 🤙
🛹🛹🛹🛹🛹🛹🛹🛹🛹🛹🛹`,
};

const TERM_PROMPT = 'C:\\Caio> ';
const TERM_HEADER = `Microsoft Windows XP [Versão 5.1.2026]
Copyright (C) 2026 Caio Corp. Todos os direitos reservados.

C:\\Caio> contato --info

  ╔══════════════════════════════════╗
  ║     CAIO — Contato & Info        ║
  ╠══════════════════════════════════╣
  ║  📍 Duque de Caxias, RJ          ║
  ║  🎓 ADS — Senac RJ (2026)        ║
  ║  📸 Instagram: @seu_usuario      ║
  ║  🐙 GitHub:    github/seu-user   ║
  ║  💼 LinkedIn:  /in/seu-usuario   ║
  ║  📧 email:     seu@email.com     ║
  ╚══════════════════════════════════╝

Digite 'help' para ver os comandos.

${TERM_PROMPT}`;

function terminalInit(){
  $('term-out').textContent = TERM_HEADER;
}

function termPrint(txt){
  const out = $('term-out');
  out.textContent += txt;
  out.scrollTop = out.scrollHeight;
}

$('term-in').addEventListener('keydown', e => {
  if(e.key !== 'Enter') return;
  const inp = e.target;
  const cmd = inp.value.trim().toLowerCase();
  inp.value = '';
  const out = $('term-out');
  out.textContent += cmd + '\n\n';
  if(cmd === 'clear'){
    // FIX #5: clear reseta para header + prompt correto
    out.textContent = TERM_PROMPT;
  } else if(TERM_CMDS[cmd]){
    out.textContent += TERM_CMDS[cmd] + '\n\n' + TERM_PROMPT;
  } else if(cmd){
    out.textContent += `'${cmd}' não reconhecido. Digite 'help'.\n\n` + TERM_PROMPT;
  } else {
    out.textContent += TERM_PROMPT;
  }
  out.scrollTop = out.scrollHeight;
});

/* ================================================================
   GALERIA — VIEWER WINDOW
================================================================ */
let galCurrent = 0;

function galOpen(idx){
  const items = document.querySelectorAll('#gal-grid .galitem');
  if(!items[idx]) return;
  galCurrent = idx;

  const item    = items[idx];
  const img     = item.querySelector('img');
  const vid     = item.querySelector('video');
  const lbl     = item.querySelector('.gallbl');
  const content = $('viewer-content');

  const prevVid = content.querySelector('video');
  if(prevVid){ prevVid.pause(); prevVid.src = ''; }
  content.innerHTML = '';

  if(img){
    const el = document.createElement('img');
    el.src = img.src;
    content.appendChild(el);
  } else if(vid){
    const el = document.createElement('video');
    el.src = vid.src; el.controls = true; el.autoplay = true;
    el.style.cssText = 'width:100%;height:100%;object-fit:contain;';
    content.appendChild(el);
  } else {
    const emoji = item.querySelector('span:not(.gallbl)');
    const el = document.createElement('div');
    el.style.cssText = 'color:#fff;font-size:56px;text-align:center;font-family:Tahoma,sans-serif;padding:20px;';
    el.innerHTML = (emoji ? emoji.textContent : '📷') +
      '<div style="font-size:12px;color:#aaa;margin-top:12px;">Adicione sua foto no HTML!</div>';
    content.appendChild(el);
  }

  const name = lbl ? lbl.textContent : 'imagem';
  $('viewer-title').textContent = name + ' — Visualizador de Imagens';
  $('viewer-status').textContent = name;
  $('viewer-count').textContent  = (idx+1) + ' / ' + items.length;

  stopGalAudio();
  const audio = item.querySelector('audio');
  if(audio){ audio.currentTime = 0; audio.play(); }

  openWin('viewer');
}

// ▼ PARA TODOS OS ÁUDIOS DA GALERIA
function stopGalAudio(){
  document.querySelectorAll('#gal-grid .galitem audio').forEach(a => {
    a.pause();
    a.currentTime = 0;
  });
}

function galNav(dir){
  const items = document.querySelectorAll('#gal-grid .galitem');
  galCurrent = (galCurrent + dir + items.length) % items.length;
  galOpen(galCurrent);
}

document.addEventListener('keydown', e => {
  const viewer = $('win-viewer');
  if(!viewer || viewer.style.display === 'none') return;
  if(e.key === 'ArrowLeft')  galNav(-1);
  if(e.key === 'ArrowRight') galNav(1);
  if(e.key === 'Escape'){ stopGalAudio(); closeWin('viewer'); }
});

/* ================================================================
   VIRUS POPUP
================================================================ */
function virusOpen() {
  const p = document.getElementById('virus-popup');
  if (p) p.classList.add('active');
}

function virusClose() {
  const p = document.getElementById('virus-popup');
  if (p) p.classList.remove('active');
}

/* Drag — Pointer Events (funciona em mouse e touch) */
let vDW = null, vDX = 0, vDY = 0, vPX = 0, vPY = 0;

document.addEventListener('pointerdown', e => {
  const title = e.target.closest('.vtitle');
  if (!title) return;
  if (e.target.closest('.vtitle-btns')) return;
  vDW = document.getElementById('virus-popup');
  vDX = e.clientX; vDY = e.clientY;
  const r = vDW.getBoundingClientRect();
  vPX = r.left; vPY = r.top;
  try { title.setPointerCapture(e.pointerId); } catch(_) {}
  e.preventDefault();
});

document.addEventListener('pointermove', e => {
  if (!vDW) return;
  vDW.style.left = (vPX + e.clientX - vDX) + 'px';
  vDW.style.top  = (vPY + e.clientY - vDY) + 'px';
});

document.addEventListener('pointerup',     () => { vDW = null; });
document.addEventListener('pointercancel', () => { vDW = null; });

/* ── SPAM / SUSTO ── */
function spamSusto(){
  openWin('spam');
  const win   = $('win-spam');
  const audio = $('spam-audio');
  win.classList.add('win-shake');
  audio.currentTime = 0;
  audio.play();
  setTimeout(() => win.classList.remove('win-shake'), 3000);
}