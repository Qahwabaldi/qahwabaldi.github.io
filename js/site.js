// قهوة بلدي. مفيش مكتبات، ومفيش أي حاجة بتتبعت لحد: الأوردر بيتكتب هنا وبيتفتح في واتساب الزبون نفسه.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const WA = '201553112344';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const out3 = (t) => 1 - (1 - t) ** 3;

// لو حد حط الموقع جوه صفحة تانية، الموقع بيقفل نفسه
let framed = true;
try { framed = window.top !== window.self; } catch { framed = true; }
root.classList.toggle('framed', framed);
if (!framed) root.classList.add('js');

/* ---------- الفيلم: السكرول هو اللي بيشغّله ---------- */
const film = $('#film');
if (film && !framed) {
  const COUNT = 215;
  // [مكان السكرول، رقم الصورة]
  const MAP = [[0, 0], [.115, 25], [.145, 31], [.262, 46], [.29, 56], [.405, 73], [.433, 83], [.562, 104], [.59, 114], [.705, 133], [.733, 143], [.785, 155], [.805, 164], [.878, 179], [.905, 189], [.985, 214], [1, 214]];
  // ظهور كل كلمة واختفاؤها
  const WIN = [[-1, .1], [.152, .272], [.297, .415], [.44, .572], [.597, .715], [.74, .888], [.912, 2]];
  const at = (p) => { let i = 0; while (i < MAP.length - 2 && p > MAP[i + 1][0]) i++; const [a, x] = MAP[i], [b, y] = MAP[i + 1]; return x + (y - x) * range(p, a, b); };
  const reel = $('.reel', film), amb = $('.amb', film), still = $('.still', film), hint = $('.hint', film);
  const ctx = reel.getContext('2d', { alpha: false }), actx = amb.getContext('2d', { alpha: false });
  const words = $$('.w', film), pics = new Array(COUNT);
  const wide = matchMedia('(min-width: 1080px)');
  const net = navigator.connection || {};
  const thin = net.saveData || /2g|3g/.test(net.effectiveType || '');
  const set = (wide.matches || innerWidth * devicePixelRatio > 1000) && !thin ? 'd' : 'm';
  let cur = 0, shown = -1, live = false, raf = 0;

  const nearest = (i) => { for (let d = 0; d < COUNT; d++) { if (pics[i - d]) return pics[i - d]; if (pics[i + d]) return pics[i + d]; } return null; };
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); const w = Math.round(reel.clientWidth * r), h = Math.round(reel.clientHeight * r); if (w !== reel.width || h !== reel.height) { reel.width = w; reel.height = h; shown = -1; } };
  const paint = (i) => {
    const im = nearest(i); if (!im) return;
    const W = reel.width, H = reel.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (W - w) / 2, (H - h) * .6, w, h);
    if (wide.matches) actx.drawImage(im, 0, 0, amb.width, amb.height);
    still.hidden = true;
  };
  const say = (p) => {
    words.forEach((el, k) => {
      const [a, b] = WIN[k], i = k ? out3(range(p, a, a + .022)) : 1, o = range(p, b - .022, b), v = i * (1 - o);
      el.style.visibility = v > .01 ? 'visible' : 'hidden';
      el.style.opacity = v.toFixed(3);
      el.style.transform = calm ? 'none' : `translate3d(0, ${(-o * 9).toFixed(2)}vh, 0) scale(${(1 + (1 - i) * .55).toFixed(3)})`;
    });
    hint.style.opacity = String(1 - range(p, 0, .03));
  };
  const step = () => {
    raf = live ? requestAnimationFrame(step) : 0;
    const r = film.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    cur = calm || Math.abs(p - cur) < .0004 ? p : cur + (p - cur) * .24;
    const i = Math.round(at(cur)); if (i !== shown) { shown = i; paint(i); }
    say(cur);
  };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) { size(); step(); } }).observe(film);
  new ResizeObserver(() => { size(); shown = -1; }).observe(reel);

  // الصور بتيجي خشن الأول وبعدين بتنعم، فالسكرول شغال من أول ثانية
  const queue = [], seen = new Set();
  for (let s = 32; s >= (thin ? 4 : 1); s /= 2) for (let i = 0; i < COUNT; i += s) if (!seen.has(i)) { seen.add(i); queue.push(i); }
  const load = () => {
    const i = queue.shift(); if (i === undefined) return;
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { pics[i] = im; if (Math.abs(i - shown) < 20) shown = -1; load(); };
    im.onerror = load;
    im.src = `film/${set}/${String(i).padStart(3, '0')}.webp`;
  };
  const start = () => { for (let k = 0; k < 6; k++) load(); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}

/* ---------- الشريط اللي فوق بيستخبى وانت نازل في المنيو ---------- */
const bar = $('.bar'), menu = $('#menu');
let lastY = 0;
addEventListener('scroll', () => { const y = scrollY, m = menu.getBoundingClientRect().top < 80; bar.classList.toggle('off', m || (y > lastY && y > innerHeight * 6)); lastY = y; }, { passive: true });

/* ---------- جايين كام؟ ---------- */
const deals = $$('.deal');
const showDeal = (id) => deals.forEach((d) => { const on = d.id === id; d.classList.toggle('on', on); d.inert = !on; });
$$('.pick input').forEach((r) => r.addEventListener('change', () => showDeal(r.value)));
if (deals.length) showDeal(($('.pick input:checked') || {}).value || deals[0].id);

/* ---------- الصينية ---------- */
const items = $$('[data-n][data-p]').map((el, id) => ({ el, id, n: el.dataset.n, p: Number(el.dataset.p), food: el.dataset.f === '1', q: 0, btn: null }));
const foodOpen = root.dataset.food === 'open';
const NUM = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
const money = (v) => String(Math.round(v * 100) / 100);
const tray = $('#tray'), sheet = $('#sheet'), list = $('#lines'), note = $('#note');
const on = () => items.filter((i) => i.q > 0);
const total = () => on().reduce((s, i) => s + i.q * i.p, 0);
const shout = () => 'وعندك ' + on().map((i, k) => (k ? 'و' : '') + (NUM[i.q] || i.q) + ' ' + i.n).join('، ') + '، وصلّحه';
const message = () => ['السلام عليكم، عايز أطلب من قهوة بلدي:', ...on().map((i) => `${i.q} × ${i.n} = ${money(i.q * i.p)}`), `الإجمالي: ${money(total())} جنيه`, ...(note.value.trim() ? [`ملحوظة: ${note.value.trim().slice(0, 200)}`] : [])].join('\n');
const keep = () => { try { sessionStorage.setItem('tray', JSON.stringify(on().map((i) => [i.n, i.q]))); } catch { /* التخزين مقفول: عادي */ } };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

function draw(bump) {
  const L = on(), t = money(total());
  tray.classList.toggle('on', L.length > 0); tray.inert = !L.length; document.body.classList.toggle('has-tray', L.length > 0);
  if (L.length) { $('.shout', tray).textContent = shout(); $('.say', sheet).textContent = shout(); }
  $$('[data-total]').forEach((e) => { e.textContent = t; });
  $$('[data-send]').forEach((a) => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`; });
  items.forEach((i) => { if (i.btn) { if (i.q) i.btn.dataset.q = i.q; else delete i.btn.dataset.q; } });
  list.replaceChildren(...L.map((i) => {
    const li = el('li', 'rowq'), s = el('div', 'step'), less = el('button', '', '−'), more = el('button', '', '+');
    less.type = more.type = 'button'; less.setAttribute('aria-label', `شيل ${i.n}`); more.setAttribute('aria-label', `زوّد ${i.n}`);
    less.addEventListener('click', () => set(i, i.q - 1)); more.addEventListener('click', () => set(i, i.q + 1));
    s.append(less, el('span', '', String(i.q)), more); li.append(el('span', '', i.n), s, el('b', '', money(i.q * i.p))); return li;
  }));
  if (!L.length && sheet.open) sheet.close();
  if (bump && !calm) { tray.classList.remove('hit'); void tray.offsetWidth; tray.classList.add('hit'); }
}
function set(i, q) { const up = q > i.q; i.q = clamp(Math.trunc(q) || 0, 0, 50); draw(up); keep(); }

items.forEach((i) => {
  if (i.food && !foodOpen) return;                              // الأكل بيتطلب من يوم الافتتاح
  if (i.el.classList.contains('v')) {
    const b = el('button', 'v'); b.type = 'button'; b.append(...i.el.childNodes); b.setAttribute('aria-label', `زوّد ${i.n}، ${i.p} جنيه`); i.el.replaceWith(b); i.btn = b;
  } else if (i.el.classList.contains('deal')) {
    i.btn = $('.btn', i.el);
  } else {
    const b = el('button', 'add'); b.type = 'button'; b.setAttribute('aria-label', `زوّد ${i.n}، ${i.p} جنيه`); const s = $('small', i.el); if (s) s.before(b); else i.el.append(b); i.el.classList.add('can'); i.btn = b;
  }
  if (i.btn) i.btn.addEventListener('click', () => set(i, i.q + 1));
});
$('.shout', tray).addEventListener('click', () => sheet.showModal());
$('.x', sheet).addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
note.addEventListener('input', () => draw(false));
try {                                                           // رجوع من واتساب: الصينية زي ما هي
  const was = JSON.parse(sessionStorage.getItem('tray') || '[]');
  if (Array.isArray(was)) was.slice(0, 60).forEach((r) => { const i = Array.isArray(r) && items.find((x) => x.n === r[0] && x.btn); if (i && Number.isInteger(r[1])) i.q = clamp(r[1], 0, 50); });
} catch { /* مفيش حاجة محفوظة */ }
draw(false);

/* ---------- تدوير وتنقل في المنيو ---------- */
const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
const cats = $$('.cat'), q = $('#q'), none = $('.none'), tabs = $$('.tabs a');
const rows = $$('.cat .it').map((e) => ({ e, t: plain(`${e.closest('.cat').dataset.t} ${e.closest('.g').dataset.t || ''} ${e.textContent}`) }));
q.addEventListener('input', () => {
  const k = plain(q.value.slice(0, 40)).split(/\s+/).filter(Boolean); let hits = 0;
  rows.forEach(({ e, t }) => { const ok = k.every((w) => t.includes(w)); e.hidden = !ok; hits += ok; });
  $$('.g').forEach((g) => { g.hidden = !$('.it:not([hidden])', g); });
  cats.forEach((c) => { c.hidden = !$('.it:not([hidden])', c); $('.shot', c).hidden = k.length > 0; });
  none.hidden = hits > 0;
  if (k.length && menu.getBoundingClientRect().top < -40) menu.scrollIntoView({ block: 'start' });
});
const spy = new IntersectionObserver((E) => E.forEach((e) => {
  if (!e.isIntersecting) return;
  tabs.forEach((a) => { const me = a.hash === `#${e.target.id}`; if (me) { a.setAttribute('aria-current', 'true'); const b = a.parentElement; b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); });
}), { rootMargin: '-30% 0px -65% 0px' });
cats.forEach((c) => spy.observe(c));

/* ---------- نسخ العنوان ---------- */
const copy = $('#copy');
if (copy && navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('address').textContent.replace(/\s+/g, ' ').trim()); copy.textContent = 'اتنسخ'; setTimeout(() => { copy.textContent = 'انسخ العنوان'; }, 1800); } catch { copy.hidden = true; } }); }
