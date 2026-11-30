/* oleks_web — main.js */
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMob = () => innerWidth <= 700;
const ARR = '<svg class="arr" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // стрілка ↗ як SVG (на iPhone символ ↗ малюється емодзі)
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ================= HERO: сайт збирається на своєму місці ================= */
/* текст → шрифт → колір → сітка → запуск */
const h1 = $('h1'), foot = document.querySelector('.foot');
const LINES = () => isMob()
  ? [[{t:'Від ідеї'}],[{t:'до сайту,'}],[{t:'який '},{t:'продає',lime:1}]]
  : [[{t:'Від ідеї'}],[{t:'до сайту, який'}],[{t:'продає',lime:1}]];

const cur = document.createElement('span'); cur.className = 'cur';
let segs = [], skipped = false, done = false;
const sleep = ms => skipped ? Promise.resolve() : wait(ms);
const ZW = '​';

function buildH1(full){
  [...h1.children].forEach(c => { if(!c.classList.contains('vh')) c.remove(); }); segs = [];
  LINES().forEach(line => {
    const l = document.createElement('span'); l.className = 'line';
    line.forEach(s => {
      const sp = document.createElement('span');
      sp.className = 'hs' + (s.lime ? (full ? ' lime' : ' tolime') : '');
      sp.dataset.t = s.t; sp.textContent = full ? s.t : ZW;
      l.appendChild(sp); segs.push(sp);
    });
    h1.appendChild(l);
  });
  if(full){ segs[segs.length-1].after(cur); h1.querySelector('.vh')?.remove(); }   // текст уже видимий — прихований дубль не потрібен
}

function showRest(){
  document.body.classList.remove('intro');
  foot.classList.add('on','done');
  $('hdr').classList.add('on');
  document.querySelectorAll('[data-r]').forEach(el => el.classList.add('on'));
}

function finish(){
  if(done) return;
  skipped = true; done = true;
  buildH1(true); showRest();
  layoutThread(); onScroll();
}

async function type(el, text, ms){
  for(const ch of text){ if(skipped) return; el.textContent = el.textContent.replace(ZW,'') + ch; await sleep(ms); }
}

async function runIntro(){
  document.body.classList.add('intro');
  buildH1(false);
  // перший рядок — окремий «об'єкт», що росте на місці
  const first = segs[0];
  first.textContent = '';
  first.innerHTML = '<span class="grow mono" id="grow"><span class="pre" id="gPre">Від&nbsp;</span><span id="gTxt"></span>'
    + '<span class="sel" aria-hidden="true"><i></i><i></i><i></i><i></i><b id="gDim"></b></span></span>';
  const grow = $('grow'), gTxt = $('gTxt'), gPre = $('gPre');
  gTxt.after(cur);
  const small = 20 / parseFloat(getComputedStyle(h1).fontSize);
  grow.style.transform = `scale(${small})`;

  // 1. текст (курсор уже блимав, поки вантажились шрифти — стартуємо одразу)
  await sleep(120);
  await type(gTxt, 'ідея', 70);
  await sleep(160); if(skipped) return;

  // 2. шрифт: моно → Unbounded, виростає з фокусом, рамка Figma
  grow.classList.remove('mono');
  grow.style.filter = 'blur(8px)';
  grow.getBoundingClientRect();
  grow.classList.add('growing');
  grow.style.transform = 'scale(1)';
  grow.style.filter = 'blur(0)';
  setTimeout(() => grow.classList.add('sel-on'), 260);
  await sleep(760); if(skipped) return;
  const r = grow.getBoundingClientRect();
  $('gDim').textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
  grow.classList.add('dim-on');
  await sleep(380); if(skipped) return;

  // правка: ідея → ідеї, + «Від»
  gTxt.textContent = 'іде'; await sleep(110);
  gTxt.textContent = 'ідеї'; await sleep(150);
  gPre.classList.add('in');
  $('gDim').textContent = '';
  await sleep(520); if(skipped) return;
  grow.classList.remove('sel-on','dim-on');

  // решта заголовка — швидко
  for(let i = 1; i < segs.length; i++){
    if(segs[i].parentNode !== segs[i-1].parentNode) await sleep(70);
    segs[i].after(cur);
    await type(segs[i], segs[i].dataset.t, 26);
    if(skipped) return;
  }

  // 3. колір: заливка проходить по «продає»
  const lime = h1.querySelector('.tolime');
  lime.classList.add('sweep');
  setTimeout(() => { lime.classList.remove('tolime'); lime.classList.add('lime'); }, 260);

  // 4. сітка: лінія прокреслюється, сіріє, з-під неї — решта
  await sleep(180); if(skipped) return;
  foot.classList.add('on');
  await sleep(520); if(skipped) return;
  foot.classList.add('done');
  $('hdr').classList.add('on');
  document.querySelectorAll('[data-r]').forEach(el => el.classList.add('on'));

  document.body.classList.remove('intro');
  done = true;
  // прибираємо службову розмітку, лишаємо чистий заголовок
  setTimeout(() => { if(!skipped){ buildH1(true); layoutThread(); onScroll(); } }, 700);
  layoutThread(); onScroll();
}

/* пропуск інтро: будь-яка взаємодія */
['wheel','touchmove','keydown','pointerdown'].forEach(e => addEventListener(e, () => { if(!done) finish(); }, {passive:true}));

/* ================= НИТКА ================= */
const svg = $('thread'), path = $('path'), path2 = $('path2');
let len = 0, endScroll = 1, len2 = 0, s2a = 0, s2b = 1;
const abs = el => { const r = el.getBoundingClientRect(); return {l:r.left+scrollX, t:r.top+scrollY, r:r.right+scrollX, b:r.bottom+scrollY, w:r.width, h:r.height}; };

function layoutThread(){
  if(!done) return;
  const doc = document.documentElement;
  svg.setAttribute('width', 1); svg.setAttribute('height', 1);   // не даємо SVG розпирати сторінку
  svg.setAttribute('width', doc.clientWidth);
  svg.setAttribute('height', doc.scrollHeight);

  const c = abs(cur), k1 = abs($('kw1')), f = abs(isMob() ? document.querySelector('.wi .shot') : $('featShot')), k2 = abs($('kw2'));
  // мобілка: рамка тримається місця активної картки, а не першої роботи, яку вже могли свайпнути
  if(isMob()){ const sl = document.querySelector('.bento').scrollLeft; f.l += sl; f.r += sl; }
  const pad = parseFloat(getComputedStyle(doc).getPropertyValue('--pad')) || 48;
  const g = Math.max(6, pad/2);                       // «жолоб» біля лівого краю
  const R = isMob() ? 14 : 18;
  const sx = c.l + c.w/2, sy = c.t + c.h/2;
  const u1 = k1.b + Math.max(6, k1.h*.05);
  const u2 = k2.b + Math.max(6, k2.h*.04);
  const drop = u1 - sy;

  const d = [
    `M${sx},${sy}`,
    // курсор → під «конкретний бізнес» (справа наліво)
    `C${sx},${sy+drop*.6} ${k1.r+220},${u1} ${k1.r},${u1}`,
    `L${k1.l},${u1}`,
    // → лівий верхній кут головного кейсу
    `C${Math.max(4,k1.l-30)},${u1} ${f.l},${f.t-(f.t-u1)*.5} ${f.l},${f.t+R}`,
    `Q${f.l},${f.t} ${f.l+R},${f.t}`,
    // обводимо рамку: верх → право → низ
    `L${f.r-R},${f.t} Q${f.r},${f.t} ${f.r},${f.t+R}`,
    `L${f.r},${f.b-R} Q${f.r},${f.b} ${f.r-R},${f.b}`,
    `L${f.l+R},${f.b} Q${f.l},${f.b} ${f.l},${f.b+R}`,
    // уздовж лівого краю вниз → під «заявок із сайту»
    `C${f.l},${f.b+R+80} ${g},${f.b+120} ${g},${f.b+260}`,
    `L${g},${u2-120}`,
    `C${g},${u2} ${k2.l-60},${u2} ${k2.l},${u2}`,
    `L${k2.r},${u2}`
  ].join(' ');
  path.setAttribute('d', d);
  len = path.getTotalLength();
  path.style.strokeDasharray = len;
  endScroll = Math.max(1, u2 - innerHeight*.62);

  // фінал: нитка повертається з лівого краю і «втікає» в курсор після «наступний»
  const fs = abs($('final')), fc = abs($('fCur'));
  const cy = fc.t + fc.h/2;
  path2.setAttribute('d', `M${g},${fs.t} L${g},${cy-90} C${g},${cy} ${g+20},${cy} ${g+60},${cy} L${fc.l},${cy}`);
  len2 = path2.getTotalLength();
  path2.style.strokeDasharray = len2;
  s2a = fs.t - innerHeight*.9;
  s2b = Math.max(s2a + 1, cy - innerHeight*.6);
}

function onScroll(){
  const y = scrollY;
  $('hdr').classList.toggle('solid', y > 40);
  if(!done) return;
  const k = reduce ? 1 : Math.min(1, Math.max(0, y / endScroll));
  path.style.strokeDashoffset = len * (1 - k);
  const k2 = reduce ? 1 : Math.min(1, Math.max(0, (y - s2a) / (s2b - s2a)));
  path2.style.strokeDashoffset = len2 * (1 - k2);
  cur.classList.toggle('still', y > 4);
}
addEventListener('scroll', onScroll, {passive:true});

let lastMob = isMob();
addEventListener('resize', () => {
  if(done && isMob() !== lastMob) buildH1(true);
  lastMob = isMob();
  layoutThread(); onScroll();
});
new ResizeObserver(() => { layoutThread(); onScroll(); }).observe(document.body);


/* ================= Відгук-кружечок ================= */
const vid = $('review'), nv = $('noteVid');
new IntersectionObserver(([e]) => {
  if(e.isIntersecting){ if(vid.paused) vid.play().catch(()=>{}); }
  else if(!vid.muted){ vid.pause(); }
}, {threshold:.4}).observe(nv);
nv.addEventListener('click', () => {
  if(vid.muted){ vid.muted = false; vid.loop = false; vid.currentTime = 0; vid.play(); nv.classList.add('playing'); nv.setAttribute('aria-label','Пауза'); }
  else if(vid.paused){ vid.play(); nv.classList.add('playing'); }
  else { vid.pause(); nv.classList.remove('playing'); }
});
vid.addEventListener('ended', () => { vid.muted = true; vid.loop = true; vid.play(); nv.classList.remove('playing'); nv.setAttribute('aria-label','Увімкнути відгук зі звуком'); });

/* ================= ЯК ПРАЦЮЮ: поява етапів по черзі ================= */
const flow = $('flow');
if(reduce) flow.classList.add('in');
else new IntersectionObserver(([e], o) => { if(e.isIntersecting){ flow.classList.add('in'); o.disconnect(); } }, {threshold:.25}).observe(flow);

/* ================= ЦІНИ: калькулятор ================= */
const calc = document.querySelector('.calc'), cPrice = $('cPrice'), cTerm = $('cTerm');
const BASE = {landing:11000, multi:16000, complex:20000, shop:30000};
const TERM = {landing:'5–10 днів', multi:'1–2 тижні', complex:'2–3 тижні', shop:'3–4 тижні'};
const NAME = {landing:'лендинг', multi:'багатосторінковий сайт', complex:'складний проєкт', shop:'інтернет-магазин'};
const ADD = {bot:{p:5000, n:'Telegram-бот'}, app:{p:12000, n:'Mini App у Telegram'}, pay:{p:3000, n:'онлайн-оплата'}, lang:{p:3000, n:'ще одна мова'}};
const PAY_IN = ['complex', 'shop'];  // там оплата вже входить
let cType = 'landing', shown = BASE.landing;
const cAdd = new Set();
const fmt = n => n.toLocaleString('uk-UA').replace(/\s/g, ' ');
const activeAdds = () => [...cAdd].filter(k => !(k === 'pay' && PAY_IN.includes(cType)));
const total = () => activeAdds().reduce((t, k) => t + ADD[k].p, BASE[cType]);
function countTo(to){
  const from = shown, t0 = performance.now(), dur = reduce ? 0 : 450;
  shown = to;
  (function step(t){
    const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
    cPrice.textContent = fmt(Math.round((from + (to - from) * e) / 100) * 100);
    if(k < 1) requestAnimationFrame(step);
  })(t0);
}
function updCalc(){
  countTo(total());
  cTerm.textContent = TERM[cType];
  calc.dataset.type = cType;
  const act = activeAdds();
  document.querySelectorAll('.c-list [data-a]').forEach(li => li.classList.toggle('show', act.includes(li.dataset.a)));
  const pay = document.querySelector('.tog[data-add=pay]'), incl = PAY_IN.includes(cType);
  pay.classList.toggle('incl', incl); pay.disabled = incl;
  pay.querySelector('em').textContent = incl ? 'вже входить' : pay.querySelector('em').dataset.p;
  setTg();
}
document.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
  cType = o.dataset.type;
  document.querySelectorAll('.opt').forEach(x => { const on = x === o; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  updCalc();
}));
document.querySelectorAll('.tog[data-add]').forEach(t => t.addEventListener('click', () => {
  const k = t.dataset.add, on = !cAdd.has(k);
  on ? cAdd.add(k) : cAdd.delete(k);
  t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); updCalc();
}));

/* ================= TELEGRAM: готовий текст повідомлення для кожної кнопки ================= */
const TG = 'https://t.me/LysOleksandr';
const TG_TEXT = {
  header: 'Привіт, Олександре! Хочу обговорити сайт для свого бізнесу.',
  hero:   'Привіт! Хочу безкоштовний прототип першого екрана. Мій бізнес: ',
  final:  'Привіт! Хочу сайт для свого бізнесу. Коротко про нього: ',
  footer: 'Привіт, Олександре! Хочу обговорити сайт.',
  faq:    'Привіт! Маю питання щодо сайту: ',
  help:   'Привіт! Не знаю, який формат сайту мені потрібен. Мій бізнес: ',
  process:'Привіт! Хочу почати з безкоштовного прототипу. Мій бізнес: ',
  price:  () => {
    const what = [NAME[cType], ...activeAdds().map(k => ADD[k].n)].join(' + ');
    return `Привіт! Хочу дізнатися точну ціну: ${what} (у калькуляторі від ${fmt(total())} грн). Мій бізнес: `;
  }
};
function setTg(){
  document.querySelectorAll('a[data-tg]').forEach(a => {
    const t = TG_TEXT[a.dataset.tg];
    a.href = TG + '?text=' + encodeURIComponent(typeof t === 'function' ? t() : t);
  });
}
setTg();

/* ================= ПИТАННЯ ================= */
document.querySelectorAll('.q-btn').forEach(b => b.addEventListener('click', () => {
  const q = b.parentElement, open = !q.classList.contains('open');
  document.querySelectorAll('.q.open').forEach(o => { o.classList.remove('open'); o.querySelector('.q-btn').setAttribute('aria-expanded','false'); });
  if(open){ q.classList.add('open'); b.setAttribute('aria-expanded','true'); }
}));

/* ================= РОБОТИ: крапки під каруселлю (мобілка) ================= */
const bento = document.querySelector('.bento'), dots = [...$('dots').children];
bento.addEventListener('scroll', () => {
  const cards = [...bento.children], mid = bento.scrollLeft + bento.clientWidth/2;
  let best = 0, bd = Infinity;
  cards.forEach((c,i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth/2 - mid); if(d < bd){ bd = d; best = i; } });
  dots.forEach((d,i) => d.classList.toggle('on', i === best));
}, {passive:true});

/* ================= ФОРМА → Telegram (Cloudflare Pages Function /api/lead) ================= */
const form = $('lead'), leadMsg = $('leadMsg'), leadBtn = $('leadBtn');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = form.name.value.trim(), phone = form.phone.value.trim();
  const digits = phone.replace(/\D/g, '');
  const nameOk = /\p{L}{2}/u.test(name);
  form.name.classList.toggle('err', !nameOk);
  form.phone.classList.toggle('err', digits.length !== 12);
  if(!nameOk || digits.length !== 12){
    leadMsg.className = 'lead-msg bad'; leadMsg.textContent = 'Перевірте ім\'я та номер телефону.'; return;
  }
  leadBtn.disabled = true; leadBtn.textContent = 'Надсилаю…'; leadMsg.textContent = '';
  try{
    const r = await fetch('/api/lead', {method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({name, phone, via: form.via.value, company: form.company.value})});
    if(!r.ok) throw 0;
    form.reset();
    leadMsg.className = 'lead-msg ok'; leadMsg.textContent = 'Дякую! Напишу вам протягом дня.';
  }catch(err){
    leadMsg.className = 'lead-msg bad';
    leadMsg.innerHTML = 'Не вдалося надіслати. Напишіть, будь ласка, у <a href="https://t.me/LysOleksandr" target="_blank" rel="noopener">Telegram</a>.';
  }
  leadBtn.disabled = false; leadBtn.textContent = 'Отримати прототип';
});
['name','phone'].forEach(n => form[n].addEventListener('input', () => form[n].classList.remove('err')));

/* маска телефону: +380 XX XXX XX XX, не більше 12 цифр */
form.phone.addEventListener('input', e => {
  let d = form.phone.value.replace(/\D/g, '');
  if(!d){ form.phone.value = ''; return; }
  if(d.startsWith('380')) {}
  else if(d.startsWith('80')) d = '3' + d;
  else if(d.startsWith('0')) d = '38' + d;
  else d = '380' + d;
  d = d.slice(0, 12);
  const parts = [d.slice(0,3), d.slice(3,5), d.slice(5,8), d.slice(8,10), d.slice(10,12)].filter(Boolean);
  form.phone.value = '+' + parts.join(' ');
});

/* ================= старт ================= */
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0,0);
// не тримаємо порожній екран: якщо шрифти не встигли за ~1 с — одразу готовий перший екран
if(reduce) finish();
else Promise.race([document.fonts.ready.then(() => 'ok'), wait(1000).then(() => 'slow')])
  .then(r => r === 'ok' ? runIntro() : finish());

/* ================= HERO: сітка фону ледь вигинається під курсором (тільки десктоп з мишкою) ================= */
(function(){
  const cv = $('heroGrid'), hero = document.querySelector('.hero');
  if(reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const ctx = cv.getContext('2d');
  const CELL = 96, R = 230, PUSH = 16, STEP = 12;     // крок сітки як у фону, радіус і сила вигину
  let W = 0, H = 0, dpr = 1, offX = 0, active = false, raf = 0;
  const m = {x:-9999, y:-9999}, s = {x:-9999, y:-9999, k:0};   // ціль і згладжена позиція курсора
  function size(){
    if(innerWidth <= 900){ cv.style.display = 'none'; active = false; return; }
    const r = hero.getBoundingClientRect();
    W = document.documentElement.clientWidth; H = Math.ceil(r.height);
    offX = r.left;                                    // canvas від краю вікна, щоб лінії співпали з фоном
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.style.display = 'block'; cv.style.left = (-offX) + 'px';
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = W * dpr; cv.height = H * dpr;
    draw();
  }
  function warp(x, y){
    const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy);
    if(d >= R || d === 0) return [x, y];
    const f = Math.pow(1 - d / R, 2) * PUSH * s.k;
    return [x + dx / d * f, y + dy / d * f];
  }
  function draw(){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0B0D10'; ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = 1;
    const line = (pts) => {
      ctx.beginPath();
      pts.forEach(([x,y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    };
    const all = [];
    for(let x = CELL - .5; x < W + CELL; x += CELL){
      const pts = []; for(let y = 0; y <= H + STEP; y += STEP) pts.push(warp(x, y)); all.push(pts);
    }
    for(let y = CELL - .5; y < H + CELL; y += CELL){
      const pts = []; for(let x = 0; x <= W + STEP; x += STEP) pts.push(warp(x, y)); all.push(pts);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.028)';
    all.forEach(line);
    // «ліхтарик»: біля курсора лінії трохи світліші, щоб вигин було видно
    if(s.k > .01){
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R);
      g.addColorStop(0, `rgba(198,244,50,${.22 * s.k})`);
      g.addColorStop(.45, `rgba(255,255,255,${.08 * s.k})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g;
      all.forEach(line);
    }
  }
  function tick(){
    s.x += (m.x - s.x) * .14; s.y += (m.y - s.y) * .14;
    s.k += ((active ? 1 : 0) - s.k) * .1;
    draw();
    const moving = Math.abs(m.x - s.x) > .3 || Math.abs(m.y - s.y) > .3 || Math.abs((active ? 1 : 0) - s.k) > .01;
    raf = moving ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if(!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    m.x = e.clientX - r.left; m.y = e.clientY - r.top;
    if(!active){ s.x = m.x; s.y = m.y; }
    active = true; kick();
  });
  hero.addEventListener('pointerleave', () => { active = false; kick(); });
  addEventListener('resize', size);
  new ResizeObserver(size).observe(hero);
  size();
})();

/* ================= ПИТАННЯ: бульбашки чату проявляються й розмазуються при скролі ================= */
(() => {
  const chat = $('chat'), sec = $('faq');
  if(!chat || reduce || !matchMedia('(min-width:901px)').matches) return;
  const bubs = [...chat.children], N = bubs.length, W = .22;
  let raf = 0;
  const ease = x => x * x * (3 - 2 * x);
  function draw(){
    raf = 0;
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * .5)));
    bubs.forEach((b, i) => {
      const t = (p - (i + .5) / N * .9 - .05) / W;          // -1..1 — вікно життя бульбашки
      if(t <= -1 || t >= 1){ b.style.opacity = 0; return; }
      let o, blur, tx = 0, ty = 0, sx = 1;
      if(t < -.35){ const k = ease((t + 1) / .65); o = k; blur = (1 - k) * 8; ty = (1 - k) * 18; }
      else if(t <= .2){ o = 1; blur = 0; }
      else { const k = ease((t - .2) / .8); o = 1 - k; blur = k * 14; sx = 1 + k * .6; tx = (b.classList.contains('me') ? 1 : -1) * k * 60; }
      b.style.opacity = (o * .75).toFixed(3);
      b.style.filter = `blur(${blur.toFixed(1)}px)`;
      b.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scaleX(${sx.toFixed(3)})`;
    });
  }
  addEventListener('scroll', () => { if(!raf) raf = requestAnimationFrame(draw); }, {passive:true});
  addEventListener('resize', draw);
  draw();
})();

/* ================= РОБОТИ: список + прев'ю (десктоп) ================= */
(() => {
  const wis = [...document.querySelectorAll('.wi')], imgs = [...document.querySelectorAll('.wp-img')];
  const shot = $('featShot'), host = $('wpHost'), desc = $('wpDesc'), go = $('wpGo'), info = document.querySelector('.wp-info');
  let cur = 0, swapT = 0, wasT = 0, want = 0;
  // скріни прев'ю підвантажуємо, коли блок робіт уже близько, щоб перемикання було миттєвим
  const loadAll = () => imgs.forEach(im => { if(im.dataset.src){ im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } });
  new IntersectionObserver(([e], o) => { if(e.isIntersecting){ loadAll(); o.disconnect(); } }, {rootMargin:'800px'}).observe(shot);
  const ready = im => im.complete && im.naturalWidth ? Promise.resolve() : (im.decode ? im.decode().catch(()=>{}) : new Promise(r => im.onload = r));
  async function show(i){
    want = i; loadAll();
    wis.forEach((w, k) => w.classList.toggle('on', k === i));   // назва реагує одразу
    if(i === cur) return;
    await ready(imgs[i]);
    if(want !== i) return;                                       // поки вантажилось, клікнули іншу
    clearTimeout(wasT);
    imgs.forEach(x => x.classList.remove('was'));
    imgs[cur].classList.replace('on', 'was');
    imgs[i].classList.add('on');
    wasT = setTimeout(() => imgs.forEach(x => x.classList.remove('was')), 1000);
    const w = wis[i];
    shot.href = go.href = w.dataset.url;
    host.textContent = w.dataset.host;
    info.classList.add('swap'); clearTimeout(swapT);
    swapT = setTimeout(() => { desc.textContent = w.querySelector('.desc').textContent; go.innerHTML = w.dataset.host + ' ' + ARR; info.classList.remove('swap'); }, 220);
    cur = i;
  }
  wis.forEach((w, i) => w.querySelector('.wi-head').addEventListener('click', () => { if(!isMob()) show(i); }));
})()
;
