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

/* ---------- الفيديوهات: كلها شغالة على طول، والسكرول مابيستناش حد ---------- */
const net = navigator.connection || {}, weak = /2g/.test(net.effectiveType || '');
const small = Math.min(screen.width, screen.height) * devicePixelRatio < 640 || (navigator.deviceMemory || 4) <= 2;
const off = calm || framed || !!net.saveData;                    // توفير باقة أو حركة أقل: صور ثابتة
// المتصفح بيقول "3g" لأي حد عشان أول رد من السيرفر بيتأخر، فبنقيس السرعة الحقيقية من اللي نزل فعلًا (ميجا في الثانية)
const pace = () => { let b = 0, t = 0; performance.getEntriesByType('resource').forEach((e) => { if (e.transferSize > 3e4) { b += e.transferSize; t += e.responseEnd - e.responseStart; } }); return t > 40 ? b / t / 125 : 99; };
let flat = false;                                                 // متصفح ماعرفش يلف الملف من غير وقفة: بياخد النسخة العادية
const mini = () => flat || weak || small || pace() < 1.4;
const desk = matchMedia('(pointer: fine)').matches && (navigator.hardwareConcurrency || 4) >= 4;    // كمبيوتر: المنيو بـ 60 صورة في الثانية
const wide = matchMedia('(min-aspect-ratio: 1/1)');
const want = new Set();
const load = (v) => {                                            // كل شاشة بتاخد الحجم اللي على قدها بس
  if (off || v.getAttribute('src')) return; const w = wide.matches && v.dataset.w, m = !v.dataset.z && mini();
  v.preload = 'auto'; v.src = `v/${w && !(m && w.endsWith('-w')) ? w : v.dataset.v}${v.dataset.z || (m ? '-m' : '')}.mp4`;
};
const full = (v) => v.readyState > 3 || !!v.error;                // اتحمّل كفاية، فاللي بعده ياخد دوره
const idle = window.requestIdleCallback ? (f, timeout = 1200) => requestIdleCallback(f, { timeout }) : (f) => setTimeout(() => f({ timeRemaining: () => 5 }), 40);
const drop = (v) => { if (want.has(v) || !v.getAttribute('src')) return; v.classList.remove('on'); v.removeAttribute('src'); v.load(); };   // البعيد بيتقفل عشان الموبايل يفضل خفيف
const go = (v) => { if (document.hidden) return; if (v.ended) v.currentTime = 0; const p = v.play(); if (p) p.catch(() => {}); };
const play = (v) => { if (off || want.has(v)) return; want.add(v); beat(); load(v); go(v); };
const stop = (v) => { if (want.delete(v)) { v.pause(); beat(); } };
// لما مفيش غير فيديوهات بتتحرك، كروم على ويندوز بيبطّأ رسم الشاشة وبيأخّر ربع الصور، فالحركة بتقطّع. نقطة تلاتة بيكسل بتنبض في الطرف بتخليه يرسم كل صورة في ميعادها
const dot = el('i', 'beat'), beat = () => { if (desk) dot.classList.toggle('on', want.size > 0); };
dot.setAttribute('aria-hidden', 'true'); if (desk) document.body.append(dot);
const run = (v, on) => (on ? play(v) : stop(v));
const rest = () => root.classList.add('rest');                    // خشب الترابيزة بيتحمّل بعد الافتتاحية
addEventListener('scroll', rest, { once: true, passive: true }); if (document.readyState === 'complete') rest(); else addEventListener('load', () => idle(rest), { once: true });
$$('video').forEach((v) => { v.muted = true; v.addEventListener('playing', () => v.classList.add('on')); });
const wake = () => want.forEach((v) => { if (v.paused && !v.ended) go(v); });
document.addEventListener('visibilitychange', () => { if (document.hidden) want.forEach((v) => v.pause()); else wake(); });
['touchend', 'click'].forEach((t) => document.addEventListener(t, wake, { passive: true }));   // موبايل على وضع توفير البطارية: أول لمسة بتشغّل

// كل ملف فيه لفة واحدة، بس مكتوب جواه إنها بتتعاد عشر مرات، فمفيش وقفة في أول كل لفة. ولو متصفح وقف عندها: كله يرجع لملفات اللفة الواحدة
const flatten = () => {
  if (flat) return; flat = true;
  $$('video[src]').forEach((v) => { const a = v.getAttribute('src'), b = a.replace(/(-w|-h|-m|-s)?\.mp4$/, (x, z) => (z === '-s' ? x : '-m.mp4')); if (a !== b) { v.src = b; if (want.has(v)) go(v); } });
};
document.addEventListener('error', (e) => { const v = e.target; if (v.tagName === 'VIDEO' && v.error && v.error.code > 2 && !/-[ms]\.mp4$/.test(v.getAttribute('src') || '')) flatten(); }, true);
if (!off) setInterval(() => { if (!document.hidden && !flat) want.forEach((v) => { v.stuck = !v.paused && v.networkState !== 2 && v.currentTime > 1 && v.currentTime === v.was ? (v.stuck || 0) + 1 : 0; v.was = v.currentTime; if (v.stuck > 2) flatten(); }); }, 1100);

// كام شاشة بس بيلفوا على كل المشاريب، فالموبايل عمره ما بيشيل 137 فيديو
const screens = (size, count = 3, under = false) => {
  let n = 0;
  const all = Array.from({ length: count }, () => {
    const v = el('video'); v.muted = v.defaultMuted = v.playsInline = v.loop = v.disableRemotePlayback = true; v.preload = 'none'; v.tabIndex = -1; v.age = 0; v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('on')); return v;
  });
  const cue = (host, k, z = size) => {                                      // الفيلم بيتجهز في مكانه من غير ما يشتغل
    let v = all.find((x) => x.parentElement === host && x.dataset.v === `d/${k}`);
    if (!v) {
      const free = all.filter((x) => !want.has(x)); v = (free.length ? free : all).reduce((a, b) => (b.age < a.age ? b : a));
      stop(v); v.classList.remove('on'); v.onloadeddata = null; v.removeAttribute('src'); v.dataset.v = `d/${k}`; if (z !== undefined) v.dataset.z = z; if (under) host.firstChild.after(v); else host.append(v); load(v);
    }
    v.age = ++n; return v;
  };
  return { all, cue, stop: () => all.forEach(stop), drop: () => all.forEach(drop) };
};
const busy = () => root.classList.contains('reeling');
const resume = [];                                                // اللي يرجع يشتغل لما الشاشة الكبيرة تتقفل

/* ---------- كل طبق بيطلع من النار ---------- */
const stack = $('#film');
if (stack && !framed) {
  const hero = $('.hero', stack), films = $$('.dish video', stack), edges = $$('.edge video', stack), fires = $$('video.fire', hero);
  let tick = 0, lead = 0, burning = false, lit = false;
  // نار الافتتاحية: نسختين بيسلّموا لبعض وهما شغالين، فمفيش وقفة لما الفيديو يعيد من الأول
  let handing = false;
  const hand = () => {
    const a = fires[lead], b = fires[1 - lead], left = a.duration - a.currentTime; if (burning && left < 5) load(b); if (!burning || handing || !(left <= .8)) return;
    handing = true; b.currentTime = 0;
    b.addEventListener('playing', () => {                          // القديمة مابتطفيش غير لما الجديدة تولع فعلًا
      handing = false; if (!burning) return; lead = 1 - lead;
      setTimeout(() => { a.classList.remove('on'); setTimeout(() => { stop(a); a.currentTime = 0; }, 360); }, 160);
    }, { once: true });
    play(b);
  };
  fires.forEach((v) => { v.addEventListener('timeupdate', hand); v.addEventListener('ended', () => { if (burning && fires[lead] === v) go(v); }); v.addEventListener('playing', () => { if (!lit) { lit = true; hero.classList.add('lit'); ask(); } }); });
  const burn = (on) => { if (on === burning) return; burning = on; hero.classList.toggle('burning', on); if (on) play(fires[lead]); else { handing = false; fires.forEach(stop); } };
  const flame = (v, on) => { v.parentElement.classList.toggle('go', on); run(v, on); };
  const scene = () => {
    tick = 0;
    const h = hero.offsetHeight || innerHeight, at = -stack.getBoundingClientRect().top / h, last = edges.length - 1;
    if (wide.matches) {                                           // شاشة عريضة: الخمس أطباق جنب بعض
      burn(at < .95);
      films.forEach((v, k) => {                                   // واحد ورا واحد: أول طبق بيتحرك على طول، ومفيش خمسة بيتزاحموا على النت
        if (at < 2 && (at > .02 || (lit && k < 2)) && (!k || full(films[k - 1]))) load(v);
        run(v, at > .06 && at < 1.95 && !!v.getAttribute('src')); if (at > 4) drop(v);
      });
      edges.forEach((v, k) => flame(v, (k === 0 && at > .012 && at < 1) || (k === last && at > 1.012 && at < 2)));
    } else {
      burn(at < .66);
      films.forEach((v, i) => { const k = i + 1; if (at > k - 1.6 && at < k + 1 && (lit || at > .04)) load(v); run(v, at > k - .92 && at < k + .66); if (Math.abs(at - k) > 2.6) drop(v); });
      edges.forEach((v, k) => { if (at > k - .7 && at < k + 1 && (k ? true : lit && full(films[0]) || at > .04)) load(v); flame(v, at > k + .012 && at < k + 1); if (Math.abs(at - k) > 2.6) drop(v); });
    }
  };
  const ask = () => { if (!tick) tick = requestAnimationFrame(scene); };
  films.forEach((v) => ['canplaythrough', 'error'].forEach((t) => v.addEventListener(t, ask)));
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); wide.addEventListener('change', ask);
  const plate = $('.food', hero);                                 // الصينية ظهرت؟ النار تولع، من غير ما تستنى باقي الصفحة
  if (plate.complete) ask(); else ['load', 'error'].forEach((t) => plate.addEventListener(t, ask, { once: true }));
}
const inView = new Set(), seen = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); run(e.target, e.isIntersecting && !busy()); }), { rootMargin: '10% 0px' });
$$('.sign video, .ember video').forEach((v) => seen.observe(v)); resume.push(() => inView.forEach(play));

/* ---------- الشريط اللي فوق: بيستخبى وانت نازل، وبيرجع وانت طالع ---------- */
const bar = $('.bar'), menu = $('#menu');
let lastY = 0, inMenu = false;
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
if (deals.length) {
  showDeal(($('.pick input:checked') || {}).value || deals[0].id);
  const box = $('.deals'), all = () => box.classList.add('all'); $('.pick').addEventListener('pointerdown', all, { once: true }); $('.pick').addEventListener('change', all, { once: true });
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); setTimeout(() => idle(all), 1400); }, { threshold: .1 }).observe(box);
}

/* ---------- الصينية ---------- */
const items = $$('[data-n][data-p]').map((e, id) => {
  const k = e.dataset.k, t = k || (e.closest('[data-k]') || e).dataset.k, v = $('em', e);       // k: ليه فيلم لوحده. v: بلدي أو فرنساوي
  return { el: e, id, n: e.dataset.n, p: Number(e.dataset.p), food: e.dataset.f === '1', k, v: !k && v ? v.textContent : '', a: Number(e.dataset.a), star: 's' in e.dataset, look: 'h' in e.dataset, two: 'two' in e.dataset, q: 0, btn: null, pic: t ? { src: `img/t/${t}.webp` } : ($('.top', e) || $('.top', e.closest('.it') || e) || $('img', e) || {}) };
});
items.forEach((i) => { if (i.two) i.parts = items.filter((x) => x !== i && i.el.contains(x.el)); });
const foodOpen = root.dataset.food === 'open';
const NUM = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
const money = (v) => String(Math.round(v * 100) / 100);
const tray = $('#tray'), sheet = $('#sheet'), list = $('#lines'), note = $('#note'), shelf = $('.shelf', tray);
const told = [];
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
  told.forEach((f) => f());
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
  const c = el('img', 'fly'); c.src = from.currentSrc || from.src || i.pic.src; c.alt = ''; c.style.width = `${a.width}px`; c.style.height = `${a.height}px`; c.style.left = `${a.left}px`; c.style.top = `${a.top}px`; document.body.append(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top - up + b.height / 2 - a.top - a.height / 2, k = b.width / a.width;
  spot.classList.add('wait');
  const end = () => { c.remove(); spot.classList.remove('wait'); spot.classList.add('land'); };
  const m = c.animate([{ transform: 'none' }, { transform: `translate(${x * .45}px, ${Math.min(y * .3, 0) - 70}px) scale(1.12)`, offset: .38, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(${x}px, ${y}px) scale(${k})` }], { duration: 560, easing: 'cubic-bezier(.2,.7,.4,1)' });
  m.onfinish = end; m.oncancel = end;
}
const hook = (i, b, from) => { (i.btns = i.btns || []).push(b); if (i.q) b.dataset.q = i.q; b.addEventListener('click', () => { set(i, i.q + 1); fly(i, from); }); };

const can = (i) => !(i.food && !foodOpen) && !i.look && !i.two;  // الأكل بيتطلب من يوم الافتتاح، والشيشة بتتشاف بس
let look = () => {};
const dress = (i) => {
  if (i.ready) return; i.ready = true;
  if (!i.k && !can(i)) return;
  if ($('.btn', i.el)) { i.btn = $('.btn', i.el); hook(i, i.btn, null); return; }
  if (i.k) {                                                    // ليه فيلم: دوس على الصورة تشوفه بيتعمل، ودوس على + يتحط على الصينية
    const two = $('.pr', i.el), cost = i.parts ? i.parts.map((x) => `${x.v} ${money(x.p)}`).join(' و') : money(i.p); i.see = el('button', 'see'); i.see.type = 'button';
    i.see.append(...[...i.el.childNodes].filter((n) => n !== two)); i.see.setAttribute('aria-label', `شوف ${i.n}، ${cost} جنيه`); i.el.prepend(i.see); i.see.addEventListener('click', () => look(i));
    if (!can(i)) return; const plus = el('button', 'plus'); plus.type = 'button';
    plus.setAttribute('aria-label', `زوّد ${i.n}`); i.el.append(plus); i.btn = plus; hook(i, plus, plus); return;
  }
  const b = el('button', i.el.classList.contains('v') ? 'v' : 'add'); b.type = 'button'; b.append(...i.el.childNodes); b.setAttribute('aria-label', `زوّد ${i.n}، ${money(i.p)} جنيه`);
  if (i.el.classList.contains('v')) i.el.replaceWith(b); else { i.el.append(b); i.el.classList.add('can'); }
  i.btn = b; hook(i, b, i.pic);
};
const todo = [...items], some = (t) => { let n = 24; do { if (!todo.length) return; dress(todo.shift()); } while (--n > 0 || t.timeRemaining() > 4); idle(some, 200); };   // شوية شوية، عشان الصفحة ماتقفش
requestAnimationFrame(() => idle(some, 200));
$('.shout', tray).addEventListener('click', () => sheet.showModal());
$('.x', sheet).addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
note.addEventListener('input', draw);
try {                                                           // رجوع من واتساب: الصينية زي ما هي
  const was = JSON.parse(sessionStorage.getItem('tray') || '[]');
  if (Array.isArray(was)) was.slice(0, 60).forEach((r) => { const i = Array.isArray(r) && items.find((x) => x.n === r[0] && can(x)); if (i && Number.isInteger(r[1])) { i.q = clamp(r[1], 0, 50); if (i.q) order.push(i); } });
} catch { /* مفيش حاجة محفوظة */ }
draw();

/* ---------- تشرب إيه؟ الصينية بتلف، وكل مشروب بيتعمل قدامك ---------- */
const films = items.filter((i) => i.k), drinks = films.filter((i) => !i.look && !i.food), smoke = films.filter((i) => i.look), meals = films.filter((i) => i.food), listOf = (i) => (i.look ? smoke : i.food ? meals : drinks), still = (i, big) => `img/d/${i.k}${big ? '-l' : ''}.webp`;
let openReel = () => {};
const pours = $('#drinks');
if (pours && !framed && drinks.length) {
  const rail = $('.rail', pours), dial = $('.dial', pours), disc = $('.disc', pours), cam = screens(), side = screens('-s', 6, true), cards = [], first = [];
  const list = [...drinks].sort((x, y) => x.a - y.a || y.star - x.star), dir = root.dir === 'rtl' ? -1 : 1;
  list.forEach((i, k) => { if (first[i.a] === undefined) first[i.a] = k; });
  let now = -1, here = false, tick = 0, gap = 1, spun = 0, timer = 0, held = null, big = false;
  const to = (k, how = 'smooth') => rail.scrollTo({ left: dir * clamp(k, 0, list.length - 1) * gap, behavior: calm ? 'instant' : how });
  const pour = () => {
    if (!here || now < 0 || busy()) return;
    const k = now, v = cam.cue(cards[k].firstChild, list[k].k); play(v);
    const after = () => { if (!here || now !== k) return; if (cards[k + 1]) cam.cue(cards[k + 1].firstChild, list[k + 1].k); sides(); };   // اللي بعده بيتجهز بعد ما ده يشتغل
    if (v.readyState > 2) after(); else v.addEventListener('playing', after, { once: true });
  };
  const sides = () => {                                           // واللي جنبه شغالين برضو، بالنسخة الصغيرة
    const n = clamp(Math.ceil((rail.clientWidth / gap - 1) / 2), 1, 3), L = []; for (let d = 1; d <= n; d++) L.push(now + d, now - d);
    const near = L.filter((k) => cards[k] && cards[k].firstChild), hosts = new Set(near.map((k) => cards[k].firstChild));
    side.all.forEach((v) => { if (!hosts.has(v.parentElement)) stop(v); });
    near.forEach((k) => { const h = cards[k].firstChild; if (cam.all.some((v) => v.parentElement === h && want.has(v))) return; cam.all.forEach((v) => { if (v.parentElement === h) v.classList.remove('on'); }); play(side.cue(h, list[k].k)); });
  };
  // الصينية واقفة على نوع المشروب، وبتلف مع صباعك وانت داخل على النوع اللي بعده
  const angle = (f) => { const k = clamp(Math.floor(f), 0, list.length - 1), a = list[k].a, b = (list[k + 1] || list[k]).a, t = clamp(f - k); return 45 * (a + (b - a) * t * t * (3 - 2 * t)) + (a === b ? 4 * Math.sin(Math.PI * t) : 0); };
  const turn = () => {
    tick = 0; if (!cards.length) return;
    const f = Math.abs(rail.scrollLeft) / gap, k = clamp(Math.round(f), 0, list.length - 1);
    if (!held) disc.style.transform = `rotate(${(spun + angle(f)).toFixed(2)}deg)`;
    if (k === now) return;
    if (cards[now]) cards[now].classList.remove('on');
    now = k; cards[k].classList.add('on'); clearTimeout(timer); timer = setTimeout(pour, 160);
    for (let j = Math.max(0, k - 3); j < Math.min(list.length, k + 5); j++) fill(j);
  };
  const jump = (a, was = spun + angle(now)) => {                  // أقصر لفة للنوع اللي اتداس عليه
    spun = 360 * Math.round((was - 45 * a) / 360); disc.classList.add('spin'); disc.style.transform = `rotate(${spun + 45 * a}deg)`; rail.classList.add('swap'); cam.stop();
    setTimeout(() => { to(first[a], 'instant'); turn(); rail.classList.remove('swap'); }, calm ? 0 : 180); setTimeout(() => disc.classList.remove('spin'), 900);
  };
  const fill = (k) => {
    const li = cards[k], i = list[k]; if (li.firstChild) return;
    const win = el('button', 'win'), m = el('img'), lab = el('div', 'lab plate'), t = el('div'), b = el('button'), pk = el('img', 'puck');
    win.type = b.type = 'button'; m.alt = pk.alt = ''; m.width = 360; m.height = 640; pk.width = pk.height = 58; m.decoding = pk.decoding = 'async'; m.src = still(i, big); pk.src = i.pic.src;
    win.setAttribute('aria-label', `شوف ${i.n} على الشاشة كلها`); b.setAttribute('aria-label', `زوّد ${i.n}، ${money(i.p)} جنيه`);
    win.append(m); t.append(el('h3', '', i.n), el('b', '', money(i.p))); b.append(pk); lab.append(t, b); li.append(win, lab);
    win.addEventListener('click', () => { if (k !== now) to(k); else openReel(list, k, win, (j) => { to(j, 'instant'); turn(); }); }); hook(i, b, pk);
  };
  const build = () => {
    if (cards.length) return; const F = document.createDocumentFragment(); list.forEach(() => { const li = el('li', 'pour'); cards.push(li); F.append(li); });
    rail.append(F); size();
  };
  const size = () => { if (cards.length) { gap = Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) || 1; big = cards[0].offsetWidth * devicePixelRatio > 430; turn(); } };
  rail.addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(turn); }, { passive: true });
  addEventListener('resize', size); resume.push(pour);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); build(); } }, { rootMargin: '150% 0px' }).observe(rail);
  if (!off) addEventListener('load', () => setTimeout(() => idle(build), 1500), { once: true });     // الشريط بيتجهز بدري، فلما تنزله تلاقيه
  new IntersectionObserver(([e]) => { here = e.isIntersecting; if (here) pour(); else { cam.stop(); side.stop(); } }, { threshold: .08 }).observe(rail);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) { cam.drop(); side.drop(); } }, { rootMargin: '120% 0px' }).observe(rail);
  // لف الصينية بصباعك، أو دوس على كوباية فيها
  const at = (e) => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; }, eight = (d) => ((Math.round(d / 45) % 8) + 8) % 8;
  dial.addEventListener('pointerdown', (e) => { if (cards.length) held = { a: at(e), x: e.clientX, was: spun + angle(now), by: 0, moved: false }; });
  dial.addEventListener('pointermove', (e) => {
    if (!held) return; if (!held.moved && Math.abs(e.clientX - held.x) < 7) return;
    if (!held.moved) { held.moved = true; disc.classList.remove('spin'); dial.setPointerCapture(e.pointerId); }
    held.by = ((at(e) - held.a + 540) % 360) - 180; disc.style.transform = `rotate(${(held.was + held.by).toFixed(2)}deg)`;
  });
  dial.addEventListener('pointerup', (e) => { const h = held; held = null; if (!h) return; if (h.moved) jump(eight(h.was + h.by), h.was + h.by); else jump(eight(h.was - at(e))); });
  dial.addEventListener('pointercancel', () => { const h = held; held = null; if (h && h.moved) jump(eight(h.was), h.was + h.by); });
}

/* ---------- المنيو كله شغال: كل تلاتة جنب بعض في فيديو واحد، فالشاشة كلها أربع خمس فيديوهات ---------- */
let sift = () => {};
if (films.length && !off && !weak) {
  const rows = [], nears = new Set(), seens = new Set(); let all = rows, timer = 0, y0 = scrollY, t0 = 0, speed = 0, wide0 = innerWidth;
  const solo = (i) => ({ n: 1, L: [i], f: `d/${i.k}`, z: '-s', up: 0, tall: 16 / 9 });
  films.forEach((i) => {                                          // data-w: أنهي فيديو، ومكانه فيه، ومعاه كام
    const [w, c, n] = (i.el.dataset.w || '').split(' '), last = rows[rows.length - 1]; i.c = +c || 0;
    if (!w) rows.push(solo(i)); else if (last && last.f === `w/${w}`) last.L.push(i); else rows.push({ n: +n, L: [i], f: `w/${w}`, up: (i.el.dataset.y || 60) / 100, tall: 1.5 });
  });
  const kill = (u) => { if (!u.W) return; u.L.forEach((i) => i.el.classList.remove('live')); u.W.forEach((v) => { stop(v); v.removeAttribute('src'); v.load(); v.parentElement.remove(); }); u.W = null; };
  const make = (u) => {                                           // الصورة الثابتة مكانها فين بالظبط؟ الفيديو يقف وراها على نفس المقاس
    u.L.forEach(dress); u.W = [];
    const B = u.L.map((i) => { const m = $('.still', i.el); return { e: i.el, c: u.n > 1 ? i.c : 0, m, r: m.getBoundingClientRect() }; }), jobs = [];
    for (let a = 0, b; a < B.length; a = b) {                     // الصف في المنيو ممكن يكسر التلاتة على سطرين، فكل سطر بياخد حتته
      for (b = a + 1; b < B.length && B[b].c === B[b - 1].c + 1 && Math.abs(B[b].r.top - B[a].r.top) < 2;) b++;
      const h = B[a].e.getBoundingClientRect(), A = B[a].r, Z = B[b - 1].r, w = A.width, g = b - a > 1 ? A.left - B[a + 1].r.right : 2, H = w * 16 / 9;
      jobs.push({ S: B.slice(a, b), box: [Z.left - h.left, A.top - h.top, A.right - Z.left, A.height], vid: [-B[a].c * (w + g), (A.height - H) * parseFloat(getComputedStyle(B[a].m).objectPosition.split(' ')[1]) / 100 + H * .15625 * u.up, u.n * w + (u.n - 1) * g, w * u.tall] });
    }
    jobs.forEach(({ S, box, vid }) => {
      const d = el('div', 'run'), v = el('video'), px = (x) => `${x.toFixed(2)}px`;
      [d.style.left, d.style.top, d.style.width, d.style.height] = box.map(px); [v.style.right, v.style.top, v.style.width, v.style.height] = vid.map(px);
      v.muted = v.defaultMuted = v.playsInline = v.loop = v.disableRemotePlayback = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.dataset.v = u.f; const z = u.z || (desk && !mini() ? '-h' : ''); if (z) v.dataset.z = z;
      const show = () => S.forEach((x) => x.e.classList.add('live'));   // أول صورة وصلت: الثابتة تدوب
      v.addEventListener('playing', () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(show) : show()), { once: true });
      v.over = S.map((x) => x.e); d.append(v); S[0].e.prepend(d); load(v); u.W.push(v);
    });
  };
  const fix = () => {
    clearTimeout(timer); timer = 0; if (busy()) return;
    const rush = performance.now() - t0 < 130 && speed > 2.4, close = []; let left = 2, room = all === rows ? 99 : 6;
    all.forEach((u) => { if (u.L.some((i) => nears.has(i.el))) { u.seen = u.L.some((i) => seens.has(i.el)); close.push(u); } else kill(u); });
    close.sort((a, b) => b.seen - a.seen).forEach((u) => {        // اللي باين الأول، وبعده اللي جاي
      if (u.seen && --room < 0) u.seen = false;
      if (!u.W) { if (rush || !left) { if (!timer) timer = setTimeout(fix, 90); return; } left--; make(u); }
      u.W.forEach((v) => run(v, u.seen && v.over.some((e) => seens.has(e))));
    });
  };
  const watch = (set, rootMargin) => { const o = new IntersectionObserver((E) => { E.forEach((e) => (e.isIntersecting ? set.add(e.target) : set.delete(e.target))); fix(); }, { rootMargin }); films.forEach((i) => o.observe(i.el)); };
  watch(nears, '60% 0px'); watch(seens, '5% 0px');
  addEventListener('scroll', () => { const n = performance.now(); speed = Math.abs(scrollY - y0) / Math.max(8, n - t0) * 1000 / innerHeight; y0 = scrollY; t0 = n; }, { passive: true });
  addEventListener('resize', () => { if (innerWidth === wide0) return; wide0 = innerWidth; all.forEach(kill); clearTimeout(timer); timer = setTimeout(fix, 200); });
  resume.push(fix); sift = (on) => { if (!on && all === rows) return; all.forEach(kill); all = on ? films.filter((i) => !i.el.hidden).map(solo) : rows; clearTimeout(timer); timer = setTimeout(fix, 160); };   // البحث بيفرّق الصفوف: كل واحد بفيديو لوحده
}
look = (i) => { const L = listOf(i); openReel(L, L.indexOf(i), i.see, (j) => { const r = L[j].el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) L[j].el.scrollIntoView({ block: 'center', behavior: 'instant' }); }); };   // الشيشة لوحدها: اللي بيقلب في المشاريب مايوصلهاش

/* ---------- المشروب على الشاشة كلها: اسحب لفوق للي بعده ---------- */
const reel = $('#reel');
if (reel && !framed && drinks.length) {
  const slides = $('.slides', reel), pull = $('.pull', reel), shutter = $('.x', reel), cam = screens(), behind = $$('body > :not(#reel, #tray, #sheet)'), ink = el('canvas').getContext('2d');
  let list = [], now = -1, from = null, land = null, tick = 0, late = 0;
  const tall = () => slides.clientHeight || innerHeight, here = () => `${location.pathname}${location.search}`;
  const write = (s, i) => {                                       // الاسم بأكبر حجم يدخل، على سطر أو اتنين
    const h = $('h2', s), W = h.clientWidth, most = Math.min(W * .4, tall() * .2), w = i.n.split(' '); ink.font = '100px Rakkas';
    const size = (t) => ink.measureText(t).width / 100; let f = Math.min(W / size(i.n), most), lines = [i.n];
    for (let j = 1; j < w.length && tall() > 520; j++) { const two = [w.slice(0, j).join(' '), w.slice(j).join(' ')], g = Math.min(W / Math.max(...two.map(size)), most * .76); if (g > f) { f = g; lines = two; } }
    h.style.fontSize = `${Math.floor(f * .95)}px`; h.replaceChildren(...lines.map((t) => el('span', '', t)));
  };
  const fill = (k) => {
    const s = slides.children[k], i = list[k]; if (!s || s.firstChild) return;
    const shot = el('div', 'shot'), m = el('img'), say = el('div', 'say'), t = el('p', 'tag'), P = i.parts || [i], what = $('small', i.el);
    m.src = still(i, true); m.alt = ''; s.setAttribute('aria-label', i.n); shot.append(m); if (i.parts) P.forEach((x) => { const c = el('span', '', `${x.v} `); c.append(el('b', '', money(x.p))); t.append(c); }); else t.append(el('b', '', money(i.p)), 'جنيه');
    say.append(el('h2'), t); if (what) say.append(el('p', 'what', what.textContent)); s.append(shot, say); write(s, i);
    if (i.look) { s.append(el('p', 'put adult', $('p', i.el.closest('.g')).textContent)); return; }
    if (i.food && !foodOpen) { s.append(el('p', 'put adult', 'هيتطلب من يوم افتتاح الأكل، قريب.')); return; }
    const box = P.length > 1 ? el('div', 'put duo') : s; if (box !== s) s.append(box);
    P.forEach((x) => { const b = el('button', box === s ? 'btn put' : 'btn'), pk = el('img', 'puck'); pk.src = x.pic.src; pk.alt = ''; b.type = 'button'; b.append(pk, el('span')); box.append(b); b.addEventListener('click', () => { set(x, x.q + 1); fly(x, pk); }); });
  };
  const label = () => [now - 1, now, now + 1].forEach((k) => {
    const s = slides.children[k], i = list[k]; if (!s || !i) return; const P = i.parts || [i];
    $$('.put span', s).forEach((t, j) => { const x = P[j]; t.textContent = i.parts ? `${x.v} ${x.q ? `× ${x.q}` : money(x.p)}` : x.q ? `على الصينية ${x.q}، زوّد كمان` : 'حطه على الصينية'; });
  });
  const settle = () => { clearTimeout(late); late = setTimeout(() => { if (!reel.hidden) cam.all.forEach((x) => { if (x.parentElement !== $('.shot', slides.children[now])) stop(x); }); }, 420); };   // اللي قبله يفضل شغال لحد ما يخرج من الشاشة
  const go = (k) => {
    now = k; pull.style.visibility = k < list.length - 1 ? '' : 'hidden'; [k, k - 1, k + 1].forEach(fill); label(); history.replaceState({ reel: 1 }, '', `#${list[k].k}`);
    const v = cam.cue($('.shot', slides.children[k]), list[k].k); play(v); settle();
    const ready = () => { const n = slides.children[now + 1]; if (now !== k || !n) return; const c = cam.cue($('.shot', n), list[k + 1].k); if (c.readyState > 1) c.classList.add('on'); else c.onloadeddata = () => c.classList.add('on'); };   // اللي بعده جاهز على أول صورة
    if (v.readyState > 2) ready(); else v.addEventListener('playing', ready, { once: true });
  };
  const step = (d) => slides.scrollTo({ top: clamp(now + d, 0, list.length - 1) * tall(), behavior: calm ? 'instant' : 'smooth' });
  openReel = (L, k, btn, back) => {
    if (!reel.hidden || !L[k]) return; list = L; from = btn; land = back;
    const r = btn && !calm ? btn.getBoundingClientRect() : null;
    history.scrollRestoration = 'manual'; history.pushState({ reel: 1 }, '', `#${L[k].k}`); [...want].forEach(stop); root.classList.add('reeling'); behind.forEach((e) => { e.inert = true; });
    slides.replaceChildren(...L.map(() => el('article', 'slide'))); reel.hidden = false; slides.scrollTop = k * tall(); go(k); (btn ? shutter : slides).focus({ preventScroll: true });
    if (r && reel.animate) reel.animate([{ clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  const hide = () => {
    if (reel.hidden) return; const k = now; cam.stop(); cam.drop(); reel.hidden = true; now = -1; slides.replaceChildren(); root.classList.remove('reeling'); behind.forEach((e) => { e.inert = false; });
    if (land) land(k); if (from) from.focus({ preventScroll: true }); resume.forEach((f) => f()); dispatchEvent(new Event('scroll')); setTimeout(() => { history.scrollRestoration = 'auto'; }, 400);
  };
  const shut = () => (history.state && history.state.reel ? history.back() : hide());
  const link = () => { const i = films.find((x) => `#${x.k}` === location.hash); if (!i) return; const L = listOf(i); history.replaceState(null, '', here()); openReel(L, L.indexOf(i), null, (j) => L[j].el.scrollIntoView({ block: 'center', behavior: 'instant' })); };   // لينك لمشروب لوحده
  addEventListener('popstate', () => { if (history.state && history.state.reel) { if (reel.hidden) link(); } else hide(); });
  slides.addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; if (reel.hidden) return; const f = slides.scrollTop / tall(), k = clamp(Math.round(f), 0, list.length - 1), n = now + Math.sign(f - now); if (k !== now) { pull.hidden = true; go(k); } else if (Math.abs(f - now) > .03 && list[n] && slides.children[n].firstChild) play(cam.cue($('.shot', slides.children[n]), list[n].k)); settle(); }); }, { passive: true });
  shutter.addEventListener('click', shut); $('.up', reel).addEventListener('click', () => step(-1)); $('.dn', reel).addEventListener('click', () => step(1));
  addEventListener('keydown', (e) => { if (reel.hidden || sheet.open) return; const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } else if (e.key === 'Escape') shut(); });
  addEventListener('resize', () => { if (reel.hidden) return; slides.scrollTop = now * tall(); [...slides.children].forEach((s, k) => { if (s.firstChild) write(s, list[k]); }); });
  told.push(() => { if (!reel.hidden) label(); });
  if (/^#t\d{3}$/.test(location.hash)) { if (document.readyState === 'complete') link(); else addEventListener('load', link, { once: true }); }
}

/* ---------- تدوير وتنقل في المنيو ---------- */
const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
const cats = $$('.cat'), q = $('#q'), none = $('.none'), tabs = $$('.tabs a[data-c]');
const rows = $$('.cat .it').map((e) => ({ e, t: plain(`${e.closest('.cat').dataset.t} ${e.closest('.g').dataset.t || ''} ${e.textContent}`) }));
q.addEventListener('input', () => {
  const k = plain(q.value.slice(0, 40)).split(/\s+/).filter(Boolean); let hits = 0;
  rows.forEach(({ e, t }) => { const ok = k.every((w) => t.includes(w)); e.hidden = !ok; hits += ok; });
  $$('.g').forEach((g) => { g.hidden = !$('.it:not([hidden])', g); });
  cats.forEach((c) => { c.hidden = !$('.it:not([hidden])', c); $('.shot', c).hidden = k.length > 0; });
  menu.classList.toggle('found', k.length > 0); none.hidden = hits > 0; sift(k.length > 0);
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
