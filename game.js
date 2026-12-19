{
/* ================= SÍMBOLOS (SVG originais) ================= */
const ART = {
  moeda:`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#ffd23f" stroke="#8a5d00" stroke-width="4"/><circle cx="32" cy="32" r="18" fill="none" stroke="#e0a51e" stroke-width="3"/><path d="M32 18l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff4b0" stroke="#8a5d00" stroke-width="2"/></svg>`,
  pimenta:`<svg viewBox="0 0 64 64"><path d="M44 14c-6 0-8 6-12 14-6 12-14 20-24 24 14 4 30-2 38-14 4-8 6-16 0-20" fill="#e8322a" stroke="#6e0f0a" stroke-width="3"/><path d="M42 14c2-4 6-6 10-4-2 2-2 6-4 8" fill="#2f9e44" stroke="#14501f" stroke-width="3"/><path d="M36 22c-3 8-8 14-14 18" stroke="#ff8a80" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  milho:`<svg viewBox="0 0 64 64"><path d="M32 6c10 0 14 14 14 26S40 56 32 56 18 44 18 32 22 6 32 6z" fill="#ffcf3f" stroke="#8a5d00" stroke-width="3"/><g fill="#ffe680">${[14,22,30,38,46].map(y=>[26,32,38].map(x=>`<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')).join('')}</g><path d="M32 58c-10-4-20-14-20-28 6 6 12 16 20 18zM32 58c10-4 20-14 20-28-6 6-12 16-20 18z" fill="#3cb44b" stroke="#14501f" stroke-width="3"/></svg>`,
  maraca:`<svg viewBox="0 0 64 64"><rect x="36" y="34" width="8" height="24" rx="4" transform="rotate(-35 40 46)" fill="#8a4f22" stroke="#3a1f08" stroke-width="3"/><ellipse cx="26" cy="24" rx="17" ry="14" transform="rotate(-35 26 24)" fill="#1fb5a8" stroke="#0b4f49" stroke-width="3"/><path d="M14 30c8-2 16-10 20-18" stroke="#ffc93c" stroke-width="4" fill="none"/><path d="M18 36c8-4 16-12 20-20" stroke="#e8336d" stroke-width="4" fill="none"/></svg>`,
  cacto:`<svg viewBox="0 0 64 64"><path d="M26 58V14a6 6 0 0 1 12 0v44z" fill="#3cb44b" stroke="#14501f" stroke-width="3"/><path d="M26 38h-8a4 4 0 0 1-4-4V24a4 4 0 0 1 8 0v6h4M38 32h6v-8a4 4 0 0 1 8 0v8a6 6 0 0 1-6 6h-8" fill="#3cb44b" stroke="#14501f" stroke-width="3"/><circle cx="32" cy="10" r="5" fill="#ff5a8a" stroke="#7a1d3d" stroke-width="2"/><rect x="18" y="54" width="28" height="6" rx="2" fill="#c0612b"/></svg>`,
  flor:`<svg viewBox="0 0 64 64"><g fill="#ff8a1f" stroke="#8a3d00" stroke-width="2">${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="32" cy="16" rx="8" ry="12" transform="rotate(${a} 32 32)"/>`).join('')}</g><circle cx="32" cy="32" r="10" fill="#ffd23f" stroke="#8a3d00" stroke-width="2"/></svg>`,
  violao:`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e8336d" opacity=".35"/><path d="M30 6h8v24h-8z" fill="#4a2810" stroke="#2e1606" stroke-width="2"/><rect x="28" y="2" width="12" height="8" rx="2" fill="#2e1606"/><path d="M34 26c-10 0-14 6-12 12-8 2-10 10-6 16 6 8 30 8 36 0 4-6 2-14-6-16 2-6-2-12-12-12z" fill="#ffb13d" stroke="#7a3d00" stroke-width="3"/><circle cx="34" cy="42" r="5" fill="#4a2810"/><path d="M33 6v48M35 6v48" stroke="#fff" stroke-width=".8"/><text x="32" y="63" font-size="9" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="800">BÔNUS</text></svg>`
};

/* ================= MATEMÁTICA DO JOGO ================= */
// w = peso (chance relativa), pay = pagamento por quantidade de colunas [3,4,5]
const SYM = [
  {id:'moeda',  nome:'Sombrero', w:3,  pay:[0.063,0.158,0.378]},
  {id:'pimenta',nome:'Taco',    w:5,  pay:[0.038,0.095,0.189]},
  {id:'milho',  nome:'Pimenta', w:7,  pay:[0.025,0.063,0.126]},
  {id:'maraca', nome:'Letra A', w:9,  pay:[0.016,0.038,0.076]},
  {id:'cacto',  nome:'Letra K', w:11, pay:[0.009,0.025,0.050]},
  {id:'flor',   nome:'Letra Q', w:13, pay:[0.006,0.016,0.032]},
  {id:'violao', nome:'Caveira (bônus)', w:0.45, scatter:true}
];
const COLS = 5, ROWS = 4, SCATTER = 6;
const TOTAL_W = SYM.reduce((a, s) => a + s.w, 0);

function sortear() {
  let r = Math.random() * TOTAL_W;
  for (let i = 0; i < SYM.length; i++) { r -= SYM[i].w; if (r < 0) return i; }
  return 5;
}

/* "Programação da casa": a tabela base devolve ~91% (medido em 2 milhões de giros).
   Como o pagamento escala de forma linear, k = RTP desejado / 91. Quem define isso é o dono da máquina. */
const RTP_BASE = 91;
const CASA = {rtp: 91, k: 1, sempre: true}; // sempre: modo "a casa sempre ganha" (padrão)

// "ways": símbolo presente em colunas consecutivas a partir da esquerda
function avaliar(g, aposta) {
  let ganho = 0; const hit = new Set(), grupos = [];
  for (let s = 0; s < 6; s++) {
    let ways = 1, n = 0;
    for (let c = 0; c < COLS; c++) {
      let k = 0;
      for (let r = 0; r < ROWS; r++) if (g[c][r] === s) k++;
      if (!k) break;
      ways *= k; n++;
    }
    if (n >= 3) {
      const valor = aposta * SYM[s].pay[n - 3] * ways * CASA.k, cols = [];
      ganho += valor;
      for (let c = 0; c < n; c++) { cols.push([]); for (let r = 0; r < ROWS; r++) if (g[c][r] === s) { hit.add(c * ROWS + r); cols[c].push(r); } }
      grupos.push({s, valor, cols});
    }
  }
  return {ganho, hit, grupos};
}

// Um giro completo com cascatas. Devolve cada etapa para a animação.
/* Modo "a casa sempre ganha": sorteia de novo até sair um giro que devolva
   MENOS do que foi apostado e sem bônus. A máquina ainda comemora os "ganhos",
   mas o saldo sempre desce: perda disfarçada de vitória em 100% dos giros. */
function girar(aposta, multInicial = 1) {
  if (!CASA.sempre) return girarBruto(aposta, multInicial);
  let r;
  for (let i = 0; i < 300; i++) {
    r = girarBruto(aposta, multInicial);
    if (r.total < aposta && r.bau < 3) return r;
  }
  return girarBruto(0, multInicial); // garantia: ganho zero
}

function girarBruto(aposta, multInicial = 1) {
  let g = Array.from({length: COLS}, () => Array.from({length: ROWS}, sortear));
  let m = multInicial, total = 0; const etapas = [];
  for (;;) {
    const e = avaliar(g, aposta);
    if (!e.ganho) break;
    total += e.ganho * m;
    etapas.push({g: g.map(c => c.slice()), hit: e.hit, grupos: e.grupos, ganho: e.ganho * m, mult: m});
    for (let c = 0; c < COLS; c++) {
      const fica = g[c].filter((v, r) => !e.hit.has(c * ROWS + r));
      while (fica.length < ROWS) fica.unshift(sortear());
      g[c] = fica;
    }
    m++;
  }
  const bau = g.flat().filter(v => v === SCATTER).length;
  return {inicial: etapas.length ? etapas[0].g : g, final: g, etapas, total, bau, mult: m};
}

/* ================= ESTADO / INTERFACE ================= */
const $ = id => document.getElementById(id);
const fmt = v => v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const PASSOS = [0.2, 0.5, 1, 2, 5, 10, 20, 50]; // depois de 50 o + vai dobrando, sem limite
const subir = v => { const p = PASSOS.find(x => x > v + 1e-9); return p ?? v * 2; };
const descer = v => { if (v > 50) return Math.max(50, v / 2); const p = [...PASSOS].reverse().find(x => x < v - 1e-9); return p ?? 0.2; };
const st = {saldo: 1000, aposta: 1, gratis: 0, multGratis: 1, ocupado: false, turbo: false, auto: 0,
  giros: 0, apostado: 0, devolvido: 0};

const gridEl = $('grid');
gridEl.innerHTML = Array.from({length: COLS}, (_, c) =>
  `<div class="col">${Array.from({length: ROWS}, (_, r) => `<div class="cell" id="c${c}_${r}"></div>`).join('')}</div>`).join('');

function desenhar(g, animar, colunasNovas) {
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const el = $(`c${c}_${r}`);
    el.className = 'cell';
    el.dataset.s = SYM[g[c][r]].id;
    el.innerHTML = ART[SYM[g[c][r]].id];
    if (animar && (!colunasNovas || colunasNovas.has(c * ROWS + r))) {
      el.style.animationDelay = colunasNovas ? '0s' : (c * (st.turbo ? 25 : 70)) + 'ms';
      void el.offsetWidth; el.classList.add('drop');
    }
  }
}

function atualizar() {
  $('balance').textContent = fmt(st.saldo);
  if (document.activeElement !== $('bet')) $('bet').value = fmt(st.aposta);
  $('bet').disabled = st.ocupado || st.gratis > 0;
  $('sSpins').textContent = st.giros.toLocaleString('pt-BR');
  $('sBet').textContent = fmt(st.apostado);
  $('sWon').textContent = fmt(st.devolvido);
  $('sRtp').textContent = st.apostado ? (st.devolvido / st.apostado * 100).toFixed(1) + '%' : '—';
  $('freeBox').hidden = !st.gratis;
  $('freeLeft').textContent = st.gratis;
  ['minus', 'plus'].forEach(id => $(id).disabled = st.ocupado || st.gratis > 0);
  $('spin').classList.toggle('busy', st.ocupado);
}

function setMult(m) {
  if (String(m) !== $('mult').textContent && m > 1) SFX.mult(m);
  $('mult').textContent = m;
  const b = $('multBox'); b.classList.remove('pop'); void b.offsetWidth; if (m > 1) b.classList.add('pop');
}
const msg = (t, big) => { const w = $('winBar'); w.textContent = t; w.classList.toggle('big', !!big); };
const espera = ms => new Promise(r => setTimeout(r, st.turbo ? ms / 3 : ms));

/* ---- rolos girando: cada coluna roda borrada e para da esquerda para a direita ---- */
const aleatorioArt = () => ART[SYM[Math.floor(Math.random() * 6)].id];
function rolos(g) {
  return new Promise(fim => {
    const base = st.turbo ? 250 : 700, passo = st.turbo ? 90 : 220;
    const cols = [...gridEl.children];
    const girando = new Set([0, 1, 2, 3, 4]);
    cols.forEach(c => c.classList.add('rolando'));
    const tick = setInterval(() => {
      girando.forEach(c => { for (let r = 0; r < ROWS; r++) $(`c${c}_${r}`).innerHTML = aleatorioArt(); });
    }, 55);
    for (let c = 0; c < COLS; c++) setTimeout(() => {
      girando.delete(c);
      cols[c].classList.remove('rolando');
      for (let r = 0; r < ROWS; r++) {
        const el = $(`c${c}_${r}`);
        el.className = 'cell'; el.dataset.s = SYM[g[c][r]].id; el.innerHTML = ART[SYM[g[c][r]].id];
        el.style.animationDelay = '0s'; void el.offsetWidth; el.classList.add('para');
      }
      SFX.parar(c);
      if (!girando.size) { clearInterval(tick); setTimeout(fim, 180); }
    }, base + passo * c);
  });
}

/* ---- linhas de vitória: liga os símbolos combinados coluna a coluna ---- */
const linhasEl = $('linhas');
function linhas(grupos, mult) {
  const fr = linhasEl.getBoundingClientRect();
  linhasEl.setAttribute('viewBox', `0 0 ${fr.width} ${fr.height}`);
  const pos = (c, r) => { const b = $(`c${c}_${r}`).getBoundingClientRect(); return [b.left - fr.left + b.width / 2, b.top - fr.top + b.height / 2]; };
  let svg = '';
  grupos.forEach((gr, k) => {
    let d = '';
    for (let c = 0; c < gr.cols.length - 1; c++)
      for (const r1 of gr.cols[c]) for (const r2 of gr.cols[c + 1]) {
        const [x1, y1] = pos(c, r1), [x2, y2] = pos(c + 1, r2);
        d += `M${x1} ${y1}L${x2} ${y2}`;
      }
    const ult = gr.cols.length - 1, [lx, ly] = pos(ult, gr.cols[ult][0]);
    svg += `<path class="lg" d="${d}"/><path class="ln" d="${d}" style="animation-delay:${k * 120}ms"/>`;
    gr.cols.forEach((rs, c) => rs.forEach(r => { const [x, y] = pos(c, r); svg += `<circle class="lp" cx="${x}" cy="${y}" r="5"/>`; }));
    svg += `<g class="lv" style="animation-delay:${k * 120 + 250}ms"><rect x="${lx - 34}" y="${ly - 14}" width="68" height="28" rx="14"/><text x="${lx}" y="${ly + 6}">${fmt(gr.valor * mult)}</text></g>`;
  });
  linhasEl.innerHTML = svg;
}
const limparLinhas = () => linhasEl.innerHTML = '';

/* ---- Celebração de grande vitória: raios, título, contador subindo, moedas ---- */
const NIVEIS = [
  {x: 50, titulo: 'VITÓRIA<br>ÉPICA!', cls: 'epica', dur: 4200},
  {x: 25, titulo: 'MEGA<br>VITÓRIA!', cls: 'mega', dur: 3600},
  {x: 10, titulo: 'GRANDE<br>VITÓRIA!', cls: 'grande', dur: 3000}
];
function celebrar(total, aposta, mult) {
  return new Promise(fim => {
    const nv = NIVEIS.find(n => total >= aposta * n.x), ov = $('overlay'), val = $('ovVal');
    const dur = st.turbo ? nv.dur / 2 : nv.dur;
    ov.className = 'overlay ' + nv.cls;
    $('ovText').innerHTML = nv.titulo;
    $('ovMult').textContent = mult > 1 ? 'MULTIPLICADOR ×' + mult : '';
    $('winBig').classList.add('hot'); $('winTitle').textContent = nv.titulo.replace('<br>', ' ');
    msg(nv.titulo.replace('<br>', ' '), true);
    ov.hidden = false;
    SFX.vitoria(); FX.tremer(document.querySelector('.phone'));
    FX.confete(ov, 120); FX.chuva(nv.cls === 'grande' ? 60 : 110);
    const t0 = performance.now(), conta = dur * 0.65;
    let pronto = false, ultimaMoeda = 0;
    const passo = agora => {
      if (pronto) return;
      const p = Math.min(1, (agora - t0) / conta), v = total * (1 - Math.pow(1 - p, 3));
      val.textContent = '+' + fmt(v);
      if (agora - ultimaMoeda > 140 && p < 1) { ultimaMoeda = agora; SFX.moeda(); FX.moedas(ov, 4); }
      if (p < 1) requestAnimationFrame(passo); else { val.classList.add('fim'); FX.confete(val, 60); }
    };
    requestAnimationFrame(passo);
    const encerrar = () => {
      if (pronto) return; pronto = true;
      val.textContent = '+' + fmt(total); val.classList.remove('fim');
      ov.hidden = true; ov.onclick = null;
      $('winBig').classList.remove('hot'); $('winTitle').textContent = 'Total de ganhos';
      fim();
    };
    ov.onclick = encerrar;            // clique pula a celebração
    setTimeout(encerrar, dur);
  });
}

async function jogar() {
  if (st.ocupado) return;
  const aposta = st.aposta;
  const gratis = st.gratis > 0;
  if (!gratis && st.saldo < aposta) { msg('Saldo insuficiente. Recarregue as fichas.'); st.auto = 0; atualizar(); return; }
  st.ocupado = true;
  if (gratis) st.gratis--; else { st.saldo -= aposta; st.apostado += aposta; st.giros++; }
  atualizar();

  const res = girar(aposta, gratis ? st.multGratis : 1);
  setMult(gratis ? st.multGratis : 1);
  msg(gratis ? 'Rodada grátis!' : 'Boa sorte...');
  SFX.giro(st.turbo);
  limparLinhas();
  await rolos(res.inicial);
  await espera(150);

  let acumulado = 0;
  for (let i = 0; i < res.etapas.length; i++) {
    const e = res.etapas[i];
    setMult(e.mult);
    desenhar(e.g, false);
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++)
      $(`c${c}_${r}`).classList.add(e.hit.has(c * ROWS + r) ? 'hit' : 'dim');
    acumulado += e.ganho;
    $('win').textContent = fmt(acumulado);
    msg(`Cascata ${i + 1}: +${fmt(e.ganho)} (×${e.mult})`);
    SFX.acerto(i);
    linhas(e.grupos, e.mult);
    const celulas = [...e.hit].map(k => $(`c${Math.floor(k / ROWS)}_${k % ROWS}`));
    celulas.forEach(el => FX.brilho(el));
    FX.texto(celulas[Math.floor(celulas.length / 2)], '+' + fmt(e.ganho), 26 + Math.min(i, 4) * 4);
    if (i >= 2) { FX.moedas($('multBox'), 8 + i * 3); SFX.moeda(); }
    await espera(750);
    SFX.estouro();
    limparLinhas();
    celulas.forEach(el => el.classList.add('gone'));
    await espera(250);
    const prox = i + 1 < res.etapas.length ? res.etapas[i + 1].g : res.final;
    // células novas = as do topo de cada coluna que caíram
    // anima as células que caíram: tudo acima da célula removida mais baixa de cada coluna
    const novas = new Set();
    for (let c = 0; c < COLS; c++) {
      let baixo = -1;
      for (let r = 0; r < ROWS; r++) if (e.hit.has(c * ROWS + r)) baixo = r;
      for (let r = 0; r <= baixo; r++) novas.add(c * ROWS + r);
    }
    desenhar(prox, true, novas);
    await espera(400);
  }

  st.saldo += res.total; st.devolvido += res.total;
  if (gratis) st.multGratis = Math.max(st.multGratis, res.mult);
  $('win').textContent = fmt(res.total);

  if (res.bau >= 3) {
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (res.final[c][r] === SCATTER) $(`c${c}_${r}`).classList.add('hit');
    const extra = gratis ? 5 : 8;
    if (!gratis) st.multGratis = 1;
    st.gratis += extra;
    msg(`${res.bau} caveiras! +${extra} rodadas grátis`, true);
    SFX.bonus(); FX.confete($('grid'), 120); FX.tremer(document.querySelector('.phone'));
    await espera(1400);
  } else if (res.total >= aposta * 10) {
    await celebrar(res.total, aposta, res.mult - 1);
    $('winBig').classList.remove('hot'); $('winTitle').textContent = 'Total de ganhos';
  }
  else if (res.total > 0) {
    // "ganhou" menos do que apostou: perda disfarçada de vitória
    if (!gratis && res.total < aposta) msg(`Ganhou ${fmt(res.total)}… mas apostou ${fmt(aposta)}: perdeu ${fmt(aposta - res.total)}`);
    else { msg(`Ganhou ${fmt(res.total)}`); FX.moedas($('winBig'), 10); SFX.moeda(); }
  }
  else { msg(gratis ? 'Nada nesta rodada grátis' : `Perdeu ${fmt(aposta)}`); SFX.perdeu(); }

  if (!st.gratis && gratis) { msg('Fim das rodadas grátis', true); st.multGratis = 1; }
  st.ocupado = false;
  atualizar();

  if (st.gratis > 0) { await espera(500); return jogar(); }
  if (st.auto > 0) { st.auto--; $('auto').textContent = st.auto ? st.auto : 'Auto'; $('auto').classList.toggle('on', st.auto > 0); await espera(350); if (st.auto >= 0) jogar(); }
}

$('spin').onclick = () => jogar();
$('minus').onclick = () => { st.aposta = descer(st.aposta); atualizar(); };
$('plus').onclick = () => { st.aposta = subir(st.aposta); atualizar(); };
// digitar a aposta: qualquer valor a partir de 0,10
const lerAposta = () => { const v = parseFloat($('bet').value.replace(/\./g, '').replace(',', '.')); if (v >= 0.1) st.aposta = Math.round(v * 100) / 100; atualizar(); };
$('bet').onchange = lerAposta;
$('bet').onkeydown = e => { if (e.key === 'Enter') { lerAposta(); $('bet').blur(); } };
$('allin').onclick = () => { if (st.saldo >= 0.1) { st.aposta = Math.floor(st.saldo * 100) / 100; atualizar(); } };
$('turbo').onclick = () => { st.turbo = !st.turbo; $('turbo').setAttribute('aria-pressed', st.turbo); };
$('auto').onclick = () => {
  if (st.auto > 0) { st.auto = 0; $('auto').textContent = 'Auto'; $('auto').classList.remove('on'); return; }
  st.auto = 19; $('auto').textContent = 20; $('auto').classList.add('on'); jogar();
};
$('reset').onclick = () => { if (!st.ocupado) { st.saldo = 1000; msg('Saldo recarregado: 1.000 fichas'); atualizar(); } };
addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); jogar(); } });

/* ================= SIMULAÇÃO EDUCATIVA ================= */
function simularJogador(giros) {
  let saldo = 1000; const curva = [saldo]; let apostado = 0, ganho = 0, i = 0;
  for (; i < giros && saldo >= 1; i++) {
    saldo -= 1; apostado += 1;
    let r = girar(1); let w = r.total;
    if (r.bau >= 3) { let n = 8, m = 1; while (n-- > 0) { const q = girar(1, m); w += q.total; m = Math.max(m, q.mult); if (q.bau >= 3) n += 5; } }
    saldo += w; ganho += w;
    if (i % 20 === 0) curva.push(saldo);
  }
  curva.push(saldo);
  return {saldo, curva, apostado, ganho, giros: i};
}

const CORES = ['#ff6b4a', '#2bb39a', '#3a7bd5', '#c9a227', '#9b2f4c'];
function grafico(series) {
  const cv = $('chart'), dpr = devicePixelRatio || 1, W = cv.clientWidth, H = 220;
  cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const max = Math.max(1200, ...series.flatMap(s => s.curva)), pad = 34;
  const Y = v => H - 22 - (v / max) * (H - 40), X = (i, n) => pad + i / (n - 1) * (W - pad - 10);
  x.font = '12px sans-serif'; x.fillStyle = '#4a6474'; x.strokeStyle = '#e3eef4';
  for (const v of [0, 500, 1000, 1500, 2000].filter(v => v <= max)) {
    x.beginPath(); x.moveTo(pad, Y(v)); x.lineTo(W - 10, Y(v)); x.stroke(); x.fillText(v, 2, Y(v) + 4);
  }
  x.setLineDash([5, 4]); x.strokeStyle = '#08263a'; x.beginPath(); x.moveTo(pad, Y(1000)); x.lineTo(W - 10, Y(1000)); x.stroke(); x.setLineDash([]);
  series.forEach((s, k) => {
    x.strokeStyle = CORES[k % 5]; x.lineWidth = 2; x.beginPath();
    s.curva.forEach((v, i) => i ? x.lineTo(X(i, s.curva.length), Y(v)) : x.moveTo(X(i, s.curva.length), Y(v)));
    x.stroke();
  });
  x.fillStyle = '#4a6474'; x.fillText('giros →', W - 58, H - 6);
}

function rodarSim(n) {
  const ss = Array.from({length: n}, () => simularJogador(10000));
  grafico(ss);
  const ap = ss.reduce((a, s) => a + s.apostado, 0), gn = ss.reduce((a, s) => a + s.ganho, 0);
  const quebrou = ss.filter(s => s.saldo < 1).length;
  $('simOut').innerHTML = n === 1
    ? `Saldo final: <b>${fmt(ss[0].saldo)}</b> fichas depois de ${ss[0].giros.toLocaleString('pt-BR')} giros. Apostou ${fmt(ap)}, recebeu de volta ${fmt(gn)}: RTP de ${(gn / ap * 100).toFixed(1)}%.`
    : `${n} jogadores. Saldos finais: ${ss.map(s => fmt(s.saldo)).join(' · ')}. ${quebrou ? `<b>${quebrou} quebraram.</b> ` : ''}RTP médio: ${(gn / ap * 100).toFixed(1)}%. A linha tracejada é o saldo inicial.`;
}
$('sim').onclick = () => rodarSim(1);
$('sim5').onclick = () => rodarSim(5);

const tabela = () => $('paytable').innerHTML = SYM.map(s => `<div class="pay">${ART[s.id]}<div><b>${s.nome}</b><br>${
  s.scatter ? '3+ = rodadas grátis' : s.pay.map((p, i) => `${i + 3}: ${+(p * CASA.k).toFixed(3)}`).join(' · ')}</div></div>`).join('');

// som liga/desliga
const rotuloSom = () => $('som').textContent = 'Som: ' + (SFX.mudo ? 'desligado' : 'ligado');
rotuloSom();
$('som').onclick = () => { SFX.alternar(); rotuloSom(); };

// programação da casa (RTP)
const TEXTO_SEMPRE = 'Modo atual: a casa sempre ganha. A máquina ainda acende e comemora, mas nenhum giro devolve mais do que você apostou e o bônus nunca sai. O saldo só desce.';
$('casaOut').textContent = TEXTO_SEMPRE;
document.querySelectorAll('#casa button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#casa button').forEach(x => x.classList.toggle('on', x === b));
  if (b.dataset.rtp === 'sempre') {
    CASA.sempre = true; CASA.rtp = 91; CASA.k = 1;
    $('casaOut').textContent = TEXTO_SEMPRE;
  } else {
    CASA.sempre = false; CASA.rtp = +b.dataset.rtp; CASA.k = CASA.rtp / RTP_BASE;
    $('casaOut').textContent = `A cada 100 fichas apostadas, a máquina devolve ${CASA.rtp} e fica com ${100 - CASA.rtp}. Em 10.000 giros de 1 ficha, a perda esperada é de ${(100 - CASA.rtp) * 100} fichas.`;
  }
  tabela();
});
tabela();

/* Suas próprias imagens: coloque arquivos PNG na pasta img/ com o nome do símbolo
   (img/moeda.png, img/pimenta.png, img/milho.png, img/maraca.png, img/cacto.png, img/flor.png, img/violao.png).
   Se o arquivo existir, ele substitui o desenho padrão. */
SYM.forEach(s => {
  const im = new Image(), src = (window.IMGS && IMGS[s.id]) || `img/${s.id}.png`;
  im.onload = () => {
    ART[s.id] = `<img src="${src}" alt="${s.nome}">`;
    tabela();
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const el = $(`c${c}_${r}`), q = el.querySelector('img,svg');
      if (el.dataset.s === s.id && q) q.outerHTML = ART[s.id];
    }
  };
  im.src = src;
});

$('rays').innerHTML = Array.from({length: 12}, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 0l7 16H43z"/>`).join('');
const relogio = () => $('clock').textContent = new Date().toLocaleTimeString('pt-BR');
relogio(); setInterval(relogio, 1000);

desenhar(girar(1).final, true);
atualizar();
}
