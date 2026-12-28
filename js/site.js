// قهوة بلدي. مفيش مكتبات، ومفيش أي حاجة بتتبعت لحد: الأوردر بيتكتب هنا وبيتفتح في واتساب الزبون نفسه.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const WA = '201553112344';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

// لو حد حط الموقع جوه صفحة تانية، الموقع بيقفل نفسه
let framed = true;
try { framed = window.top !== window.self; } catch { framed = true; }
root.classList.toggle('framed', framed);
if (!framed) root.classList.add('js');

/* ---------- الفيديوهات: الموبايل بيشغّلها لوحده، والسكرول مابيستناش حد ---------- */
const net = navigator.connection || {};
const mini = /2g|3g/.test(net.effectiveType || '') || Math.min(screen.width, screen.height) * devicePixelRatio < 640;
const off = calm || framed || !!net.saveData;                    // توفير باقة أو حركة أقل: صور ثابتة
const wide = matchMedia('(min-aspect-ratio: 1/1)');
const want = new Set();
const load = (v) => { if (off || v.getAttribute('src')) return; v.preload = 'auto'; v.src = `v/${(wide.matches && v.dataset.w) || v.dataset.v}${mini ? '-m' : ''}.mp4`; };
const drop = (v) => { if (want.has(v) || !v.getAttribute('src')) return; v.classList.remove('on'); v.removeAttribute('src'); v.load(); };   // البعيد بيتقفل عشان الموبايل يفضل خفيف
const go = (v) => { if (document.hidden) return; if (v.ended) v.currentTime = 0; const p = v.play(); if (p) p.catch(() => {}); };
const play = (v) => { if (off || want.has(v)) return; want.add(v); load(v); go(v); };
const stop = (v) => { if (want.delete(v)) v.pause(); };
const run = (v, on) => (on ? play(v) : stop(v));
$$('video').forEach((v) => { v.muted = true; v.addEventListener('playing', () => v.classList.add('on')); });
const wake = () => want.forEach((v) => { if (v.paused && !v.ended) go(v); });
document.addEventListener('visibilitychange', () => { if (document.hidden) want.forEach((v) => v.pause()); else wake(); });
['touchend', 'click'].forEach((t) => document.addEventListener(t, wake, { passive: true }));   // موبايل على وضع توفير البطارية: أول لمسة بتشغّل

/* ---------- كل طبق بيطلع من النار ---------- */
const stack = $('#film');
if (stack && !framed) {
  const hero = $('.hero', stack), films = $$('.dish video', stack), edges = $$('.edge video', stack), fires = $$('video.fire', hero);
  let tick = 0, lead = 0, burning = false;
  // نار الافتتاحية: نسختين بيسلّموا لبعض وهما شغالين، فمفيش وقفة لما الفيديو يعيد من الأول
  let handing = false;
  const hand = () => {
    const a = fires[lead], b = fires[1 - lead]; if (!burning || handing || !a.duration || a.duration - a.currentTime > .8) return;
    handing = true; b.currentTime = 0;
    b.addEventListener('playing', () => {                          // القديمة مابتطفيش غير لما الجديدة تولع فعلًا
      handing = false; if (!burning) return; lead = 1 - lead;
      setTimeout(() => { a.classList.remove('on'); setTimeout(() => { stop(a); a.currentTime = 0; }, 360); }, 160);
    }, { once: true });
    play(b);
  };
  fires.forEach((v) => { v.addEventListener('timeupdate', hand); v.addEventListener('ended', () => { if (burning && fires[lead] === v) go(v); }); v.addEventListener('playing', () => hero.classList.add('lit')); });
  const burn = (on) => { if (on === burning) return; burning = on; if (on) { play(fires[lead]); if (!off) load(fires[1 - lead]); } else { handing = false; fires.forEach(stop); } };
  const flame = (v, on) => { v.parentElement.classList.toggle('go', on); run(v, on); };
  const scene = () => {
    tick = 0;
    const h = hero.offsetHeight || innerHeight, at = -stack.getBoundingClientRect().top / h, last = edges.length - 1;
    if (wide.matches) {                                           // شاشة عريضة: الخمس أطباق جنب بعض
      burn(at < .95);
      films.forEach((v) => { if (at > .02 && at < 2) load(v); run(v, at > .06 && at < 1.95); if (at > 4) drop(v); });
      edges.forEach((v, k) => flame(v, (k === 0 && at > .012 && at < 1) || (k === last && at > 1.012 && at < 2)));
    } else {
      burn(at < .66);
      films.forEach((v, i) => { const k = i + 1; if (at > k - 1.6 && at < k + 1) load(v); run(v, at > k - .92 && at < k + .66); if (Math.abs(at - k) > 2.6) drop(v); });
      edges.forEach((v, k) => { if (at > k - .7 && at < k + 1) load(v); flame(v, at > k + .012 && at < k + 1); if (Math.abs(at - k) > 2.6) drop(v); });
    }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(scene); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); wide.addEventListener('change', ask);
  if (document.readyState === 'complete') scene(); else addEventListener('load', scene, { once: true });
}
const seen = new IntersectionObserver((E) => E.forEach((e) => run(e.target, e.isIntersecting)), { rootMargin: '10% 0px' });
$$('.sign video').forEach((v) => seen.observe(v));

/* ---------- الصينية اللي بتلف ---------- */
const pours = $('#drinks');
if (pours && !framed) {
  const rail = $('.rail', pours), cards = $$('.pour', rail), disc = $('.disc', pours), dial = $('.dial', pours), clips = cards.map((c) => $('video', c));
  let now = -1, here = false, tick = 0;
  const step = () => Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) || 1;
  const to = (i) => rail.scrollTo({ left: (getComputedStyle(rail).direction === 'rtl' ? -1 : 1) * clamp(i, 0, cards.length - 1) * step(), behavior: calm ? 'auto' : 'smooth' });
  const show = () => { if (here) clips.forEach((v, k) => { if (k === now + 1) load(v); run(v, k === now); }); };
  const turn = () => {
    tick = 0;
    const f = Math.abs(rail.scrollLeft) / step(), i = clamp(Math.round(f), 0, cards.length - 1);
    disc.style.transform = `rotate(${(f * 45).toFixed(2)}deg)`;
    if (i !== now) { now = i; cards.forEach((c, k) => c.classList.toggle('on', k === i)); show(); }
  };
  rail.addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(turn); }, { passive: true });
  addEventListener('resize', turn); turn();
  new IntersectionObserver(([e]) => { here = e.isIntersecting; if (here) show(); else clips.forEach(stop); }, { threshold: .3 }).observe(rail);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) clips.forEach(drop); }, { rootMargin: '250% 0px' }).observe(rail);
  cards.forEach((c, k) => $('.win', c).addEventListener('click', () => { if (k !== now) to(k); else if (!off) { clips[k].currentTime = 0; want.delete(clips[k]); play(clips[k]); } }));
  dial.addEventListener('click', (e) => {                         // دوس على أي كوباية على الصينية
    const r = dial.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * .22) return;
    const k = Math.round(-Math.atan2(x, -y) * 180 / Math.PI / 45); to(((now + k) % 8 + 8) % 8);
  });
}

/* ---------- الشريط اللي فوق: بيستخبى وانت نازل، وبيرجع وانت طالع ---------- */
const bar = $('.bar'), menu = $('#menu');
let lastY = scrollY, inMenu = false;
const head = () => {
  const y = scrollY, down = y > lastY + 2, up = y < lastY - 2, first = y < innerHeight * .6;
  if (first || down || up || inMenu) bar.classList.toggle('off', inMenu || (!first && !up)); 
  bar.classList.toggle('solid', !first); if (down || up) lastY = y;
};
new IntersectionObserver(([e]) => { inMenu = e.isIntersecting; head(); }, { rootMargin: '0px 0px -92% 0px' }).observe(menu);
addEventListener('scroll', head, { passive: true });

/* ---------- جايين كام؟ ---------- */
const deals = $$('.deal');
const showDeal = (id) => deals.forEach((d) => { const on = d.id === id; d.classList.toggle('on', on); d.inert = !on; });
$$('.pick input').forEach((r) => r.addEventListener('change', () => showDeal(r.value)));
if (deals.length) showDeal(($('.pick input:checked') || {}).value || deals[0].id);

/* ---------- الصينية ---------- */
const items = $$('[data-n][data-p]').map((e, id) => ({ el: e, id, n: e.dataset.n, p: Number(e.dataset.p), food: e.dataset.f === '1', q: 0, btn: null, pic: ($('.top', e) || $('.top', e.closest('.it') || e) || $('img', e) || {}) }));
const foodOpen = root.dataset.food === 'open';
const NUM = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
const money = (v) => String(Math.round(v * 100) / 100);
const tray = $('#tray'), sheet = $('#sheet'), list = $('#lines'), note = $('#note'), shelf = $('.shelf', tray);
let order = [];                                                   // بترتيب ما اتطلبوا
const total = () => order.reduce((s, i) => s + i.q * i.p, 0);
const shout = () => 'وعندك ' + order.map((i, k) => (k ? 'و' : '') + (NUM[i.q] || i.q) + ' ' + i.n).join('، ') + '، وصلّحه';
const message = () => ['السلام عليكم، عايز أطلب من قهوة بلدي:', ...order.map((i) => `${i.q} × ${i.n} = ${money(i.q * i.p)}`), `الإجمالي: ${money(total())} جنيه`, ...(note.value.trim() ? [`ملحوظة: ${note.value.trim().slice(0, 200)}`] : [])].join('\n');
const keep = () => { try { sessionStorage.setItem('tray', JSON.stringify(order.map((i) => [i.n, i.q]))); } catch { /* التخزين مقفول: عادي */ } };
const pic = (i, size) => { const m = el('img'); m.src = i.el.dataset.top || i.pic.currentSrc || i.pic.src || 'img/icon.png'; m.alt = ''; m.width = m.height = size; m.decoding = 'async'; return m; };

function draw() {
  const L = order, t = money(total());
  tray.classList.toggle('on', L.length > 0); tray.inert = !L.length; document.body.classList.toggle('has-tray', L.length > 0);
  if (L.length) $$('[data-shout]').forEach((e) => { e.textContent = shout(); });
  $$('[data-total]').forEach((e) => { e.textContent = t; });
  $$('[data-send]').forEach((a) => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`; });
  items.forEach((i) => (i.btns || []).forEach((b) => { if (i.q) b.dataset.q = i.q; else delete b.dataset.q; }));
  shelf.replaceChildren(...L.slice(-7).map((i) => { const s = el('span'); if (i.q > 1) s.dataset.q = i.q; s.append(pic(i, 52)); return s; }));
  list.replaceChildren(...L.map((i) => {
    const li = el('li', 'rowq'), s = el('div', 'step'), less = el('button', '', '−'), more = el('button', '', '+');
    less.type = more.type = 'button'; less.setAttribute('aria-label', `شيل ${i.n}`); more.setAttribute('aria-label', `زوّد ${i.n}`);
    less.addEventListener('click', () => set(i, i.q - 1)); more.addEventListener('click', () => set(i, i.q + 1));
    s.append(less, el('span', '', String(i.q)), more); li.append(pic(i, 44), el('span', '', i.n), s, el('b', '', money(i.q * i.p))); return li;
  }));
  if (!L.length && sheet.open) sheet.close();
}
function set(i, q) {
  i.q = clamp(Math.trunc(q) || 0, 0, 50);
  if (i.q && !order.includes(i)) order.push(i); else if (!i.q) order = order.filter((x) => x !== i);
  draw(); keep();
}
function fly(i, from) {                                           // الكوباية بتنط من الترابيزة على الصينية
  const spot = shelf.children[order.indexOf(i) - Math.max(0, order.length - 7)];
  if (calm || !from || !from.getBoundingClientRect || !from.animate || !spot) return;
  const a = from.getBoundingClientRect(), b = spot.getBoundingClientRect(), up = tray.getBoundingClientRect().bottom - innerHeight;   // الصينية ممكن تكون لسه طالعة
  if (!a.width) return;
  const c = el('img', 'fly'); c.src = from.currentSrc || from.src; c.alt = ''; c.style.width = `${a.width}px`; c.style.height = `${a.height}px`; c.style.left = `${a.left}px`; c.style.top = `${a.top}px`; document.body.append(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top - up + b.height / 2 - a.top - a.height / 2, k = b.width / a.width;
  spot.classList.add('wait');
  const end = () => { c.remove(); spot.classList.remove('wait'); spot.classList.add('land'); };
  const m = c.animate([{ transform: 'none' }, { transform: `translate(${x * .45}px, ${Math.min(y * .3, 0) - 70}px) scale(1.12)`, offset: .38, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(${x}px, ${y}px) scale(${k})` }], { duration: 560, easing: 'cubic-bezier(.2,.7,.4,1)' });
  m.onfinish = end; m.oncancel = end;
}
const hook = (i, b, from) => { (i.btns = i.btns || []).push(b); b.addEventListener('click', () => { set(i, i.q + 1); fly(i, from); }); };

items.forEach((i) => {
  if (i.food && !foodOpen) return;                              // الأكل بيتطلب من يوم الافتتاح
  if (i.el.classList.contains('deal')) { i.btn = $('.btn', i.el); hook(i, i.btn, null); return; }
  const b = el('button', i.el.classList.contains('v') ? 'v' : 'add'); b.type = 'button'; b.append(...i.el.childNodes); b.setAttribute('aria-label', `زوّد ${i.n}، ${money(i.p)} جنيه`);
  if (i.el.classList.contains('v')) i.el.replaceWith(b); else { i.el.append(b); i.el.classList.add('can'); }
  i.btn = b; hook(i, b, i.pic);
});
$$('[data-add]').forEach((b) => { const i = items.find((x) => x.n === b.dataset.add && x.btn); if (i) { b.hidden = false; hook(i, b, $('.puck', b)); } });
$('.shout', tray).addEventListener('click', () => sheet.showModal());
$('.x', sheet).addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
note.addEventListener('input', draw);
try {                                                           // رجوع من واتساب: الصينية زي ما هي
  const was = JSON.parse(sessionStorage.getItem('tray') || '[]');
  if (Array.isArray(was)) was.slice(0, 60).forEach((r) => { const i = Array.isArray(r) && items.find((x) => x.n === r[0] && x.btn); if (i && Number.isInteger(r[1])) { i.q = clamp(r[1], 0, 50); if (i.q) order.push(i); } });
} catch { /* مفيش حاجة محفوظة */ }
draw();

/* ---------- تدوير وتنقل في المنيو ---------- */
const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
const cats = $$('.cat'), q = $('#q'), none = $('.none'), tabs = $$('.tabs a[data-c]');
const rows = $$('.cat .it').map((e) => ({ e, t: plain(`${e.closest('.cat').dataset.t} ${e.closest('.g').dataset.t || ''} ${e.textContent}`) }));
q.addEventListener('input', () => {
  const k = plain(q.value.slice(0, 40)).split(/\s+/).filter(Boolean); let hits = 0;
  rows.forEach(({ e, t }) => { const ok = k.every((w) => t.includes(w)); e.hidden = !ok; hits += ok; });
  $$('.g').forEach((g) => { g.hidden = !$('.it:not([hidden])', g); });
  cats.forEach((c) => { c.hidden = !$('.it:not([hidden])', c); $('.shot', c).hidden = k.length > 0; });
  menu.classList.toggle('found', k.length > 0); none.hidden = hits > 0;
});
$('.lens').addEventListener('click', (e) => { e.preventDefault(); q.focus({ preventScroll: true }); $('.ask').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); });
const spy = new IntersectionObserver((E) => E.forEach((e) => {
  if (!e.isIntersecting) return;
  tabs.forEach((a) => { const me = a.hash === `#${e.target.id}`; if (me) { a.setAttribute('aria-current', 'true'); const b = a.parentElement; b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); });
}), { rootMargin: '-30% 0px -65% 0px' });
cats.forEach((c) => spy.observe(c));

/* ---------- نسخ العنوان ---------- */
const copy = $('#copy');
if (copy && navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('address').textContent.replace(/\s+/g, ' ').trim()); copy.textContent = 'اتنسخ'; setTimeout(() => { copy.textContent = 'انسخ العنوان'; }, 1800); } catch { copy.hidden = true; } }); }
