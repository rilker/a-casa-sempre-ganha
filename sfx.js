/* ===== Sons sintetizados (Web Audio) e efeitos visuais — tudo gerado no código ===== */
{
let ctx = null, master = null, mudo = false;
try { mudo = localStorage.getItem('fiesta-mudo') === '1'; } catch (e) {}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// toca uma nota: frequência, início (s a partir de agora), duração, tipo de onda, volume
function nota(f, t0 = 0, dur = 0.15, tipo = 'sine', vol = 0.3, f2) {
  const a = audio(); if (!a || mudo) return;
  const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}

// ruído curto (clique da roleta, chocalho)
function ruido(t0 = 0, dur = 0.04, vol = 0.25, freq = 3000) {
  const a = audio(); if (!a || mudo) return;
  const t = a.currentTime + t0, n = a.sampleRate * dur, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760]; // pentatônica alegre

window.SFX = {
  get mudo() { return mudo; },
  alternar() { mudo = !mudo; try { localStorage.setItem('fiesta-mudo', mudo ? '1' : '0'); } catch (e) {} if (!mudo) this.moeda(); return mudo; },

  // roleta girando: cliques que vão desacelerando
  giro(rapido) {
    let t = 0, passo = rapido ? 0.025 : 0.035;
    const fim = rapido ? 0.25 : 0.6;
    while (t < fim) { ruido(t, 0.03, 0.22, 2500 + Math.random() * 1500); nota(1400, t, 0.03, 'square', 0.03); t += passo; passo *= 1.09; }
    nota(180, 0, 0.25, 'triangle', 0.15, 90);
  },
  // símbolos caindo / colunas parando
  parar(col) { nota(220 + col * 30, 0, 0.09, 'triangle', 0.2, 120); ruido(0, 0.025, 0.12, 1200); },
  // combinação: arpejo que sobe a cada cascata
  acerto(i) {
    const base = Math.min(i, 5);
    [0, 1, 2].forEach((k, j) => nota(ESCALA[base + k], j * 0.07, 0.22, 'triangle', 0.22));
    nota(ESCALA[base + 3], 0.21, 0.35, 'sine', 0.18);
  },
  // símbolos explodindo
  estouro() { ruido(0, 0.12, 0.3, 900); nota(900, 0, 0.12, 'sine', 0.12, 1800); },
  // moeda
  moeda() { nota(1568, 0, 0.08, 'square', 0.08); nota(2093, 0.07, 0.25, 'square', 0.08); },
  // multiplicador subindo
  mult(m) { nota(400 + m * 60, 0, 0.18, 'sawtooth', 0.08, 800 + m * 90); },
  // bônus (rodadas grátis)
  bonus() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { nota(f, i * 0.11, 0.25, 'square', 0.12); });
    for (let i = 0; i < 10; i++) ruido(i * 0.08, 0.05, 0.12, 5000);
  },
  // grande vitória: fanfarra curta + chuva de moedas
  vitoria() {
    const mel = [[523, 0], [523, .15], [659, .3], [784, .45], [1047, .7], [988, .95], [1047, 1.1]];
    mel.forEach(([f, t]) => { nota(f, t, 0.3, 'sawtooth', 0.09); nota(f / 2, t, 0.3, 'triangle', 0.15); });
    nota(1568, 1.1, 0.8, 'sine', 0.15);
    for (let i = 0; i < 14; i++) setTimeout(() => this.moeda(), 900 + i * 90);
  },
  perdeu() { nota(330, 0, 0.18, 'triangle', 0.1, 220); }
};

/* ===== Partículas: moedas, confete, faíscas e texto flutuante ===== */
const cv = document.createElement('canvas');
cv.id = 'fx';
document.body.appendChild(cv);
const x = cv.getContext('2d');
let parts = [], rodando = false;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

function tamanho() { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0); }
tamanho(); addEventListener('resize', tamanho);

const CORES = ['#ffc93c', '#e8336d', '#1fb5a8', '#ff8a1f', '#9b5de5', '#ffffff'];

function loop() {
  x.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.vida > 0);
  for (const p of parts) {
    p.vida--; p.vx *= p.atr; p.vy = p.vy * p.atr + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    const a = Math.min(1, p.vida / 25);
    x.save(); x.globalAlpha = a; x.translate(p.x, p.y); x.rotate(p.rot);
    if (p.tipo === 'moeda') {
      const sx = Math.abs(Math.cos(p.rot * 2));
      x.scale(Math.max(.15, sx), 1);
      x.fillStyle = '#ffc93c'; x.strokeStyle = '#8a5d00'; x.lineWidth = 2;
      x.beginPath(); x.arc(0, 0, p.r, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#fff4b0'; x.beginPath(); x.arc(-p.r * .3, -p.r * .3, p.r * .3, 0, 7); x.fill();
    } else if (p.tipo === 'confete') {
      x.fillStyle = p.cor; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    } else if (p.tipo === 'texto') {
      x.rotate(-p.rot); x.font = `${p.r}px "Lilita One", sans-serif`; x.textAlign = 'center';
      x.lineWidth = 5; x.strokeStyle = '#6b2b00'; x.strokeText(p.txt, 0, 0); x.fillStyle = '#ffe680'; x.fillText(p.txt, 0, 0);
    } else { // faísca
      x.fillStyle = p.cor; x.beginPath();
      for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.lineTo(0, -p.r); x.lineTo(p.r * .25, -p.r * .25); }
      x.fill();
    }
    x.restore();
  }
  if (parts.length) requestAnimationFrame(loop); else rodando = false;
}
function add(p) { if (reduz && p.tipo !== 'texto') return; parts.push(Object.assign({vx: 0, vy: 0, g: 0, atr: 1, rot: 0, vr: 0, vida: 60, r: 6, cor: '#fff'}, p)); if (!rodando) { rodando = true; requestAnimationFrame(loop); } }

const centro = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };

window.FX = {
  // faíscas saindo de uma célula
  brilho(el) {
    const [cx, cy] = centro(el);
    for (let i = 0; i < 10; i++) { const a = Math.random() * 7, v = 2 + Math.random() * 4;
      add({tipo: 'faisca', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, atr: .92, vr: .2, vida: 30 + Math.random() * 15, r: 5 + Math.random() * 6, cor: CORES[i % 4]}); }
  },
  // texto "+1,20" subindo
  texto(el, txt, tam = 30) {
    const [cx, cy] = centro(el);
    add({tipo: 'texto', txt, x: cx, y: cy, vy: -1.6, atr: .985, vida: 70, r: tam});
  },
  // moedas pulando de um ponto
  moedas(el, n = 12) {
    const [cx, cy] = centro(el);
    for (let i = 0; i < n; i++) add({tipo: 'moeda', x: cx, y: cy, vx: (Math.random() - .5) * 10, vy: -6 - Math.random() * 7, g: .4, vr: .15, vida: 80, r: 8 + Math.random() * 5});
  },
  // chuva de moedas na tela toda
  chuva(n = 60) {
    for (let i = 0; i < n; i++) add({tipo: 'moeda', x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .6, vy: 2 + Math.random() * 3, g: .15, vr: .1 + Math.random() * .1, vida: 160, r: 9 + Math.random() * 6});
  },
  // confete explodindo
  confete(el, n = 80) {
    const [cx, cy] = el ? centro(el) : [innerWidth / 2, innerHeight / 3];
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 4 + Math.random() * 9;
      add({tipo: 'confete', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, g: .25, atr: .96, vr: (Math.random() - .5) * .4, vida: 110, r: 4 + Math.random() * 4, cor: CORES[i % CORES.length]}); }
  },
  // tremida na máquina
  tremer(el) { if (reduz) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
};
}
