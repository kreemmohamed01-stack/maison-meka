// ===================== Maison Meka — product stage (laptop) ===================== //
/* On a laptop the product page is one full-screen gallery: the piece stands in
   front of a giant word, six related pieces wait at its sides, and everything
   about it — photos, colours, size, price, bag — sits in one row beneath.
   Phones and tablets keep the page drawn by product.js.

   The pieces cut out of their photographs live in assets/cutouts and are
   listed in cutouts.js by photo name (made with tools/cutouts.py). A piece
   with no cut-out is shown as its framed photograph instead. */

document.addEventListener('DOMContentLoaded', () => MM_READY.then(() => {
  const root = document.getElementById('ps');
  const first = MM.byId(new URLSearchParams(location.search).get('id'));
  if (!root || !first) return;

  const mq = matchMedia('(min-width:901px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let built = false, shownId = first.id;
  mq.addEventListener('change', () => {
    /* the phone layout only knows the piece the page was opened with */
    if (!mq.matches && shownId !== first.id) { location.reload(); return; }
    if (mq.matches && !built) build();
  });
  if (mq.matches) build();

  function build() {
    built = true;
    const ar = window.MM_LANG === 'ar';
    const esc = MM.esc;
    const tx = (s) => (window.MM_T ? MM_T(String(s || '')) : String(s || ''));
    const two = (n) => String(n).padStart(2, '0');
    const T = ar ? {
      edition: 'المجموعة المختارة', all: 'كل القطع', art: 'فن المنزل', h: 'قطع', hi: 'تعيش معك.', r1: 'منتقاة بروح،', r2: 'وصُنعت لتدوم.',
      series: 'مجموعة', drag: 'اسحب للاستكشاف', studio: 'استوديو', interior: 'في المكان', details: 'التفاصيل', dims: 'المقاسات',
      material: 'الخامة', color: 'اللون', size: 'المقاس', qty: 'الكمية', note: 'نؤكد كل طلب معك شخصياً عبر رسالة مباشرة.',
      add: 'أضف إلى الحقيبة', added: 'تمت الإضافة', out: 'نفدت الكمية', now: 'اشترِ الآن', bag: 'الحقيبة', tag: 'منتقاة بعناية من ميزون ميكا',
      more: 'آراء العملاء', about: 'عن القطعة', care: 'الخامات والعناية', order: 'الطلب والتوصيل',
      orderTx: 'أضف القطعة إلى حقيبتك وأرسل طلبك على إنستجرام، ونؤكد معك التوفر والتوصيل والدفع شخصياً.',
      saved: 'حُفظت في المفضلة', unsaved: 'أُزيلت من المفضلة', view: 'عرض', viewBag: 'عرض الحقيبة', toBag: 'أُضيفت إلى حقيبتك',
      st: { in: 'متوفر', low: 'كمية محدودة', out: 'نفدت الكمية' }, menu: 'القائمة', search: 'بحث', fav: 'المفضلة',
      prev: 'السابق', next: 'التالي', photo: 'صورة', video: 'فيديو', less: 'أقل', plus: 'أكثر'
    } : {
      edition: 'The collected edition', all: 'All pieces', art: 'The art of the home', h: 'Objects to', hi: 'live with.', r1: 'Curated with soul,', r2: 'made to last.',
      series: 'series', drag: 'Drag to explore', studio: 'Studio', interior: 'Interior', details: 'Details', dims: 'Dimensions',
      material: 'Material', color: 'Colour', size: 'Size', qty: 'Quantity', note: 'Every order is confirmed with you personally, by direct message.',
      add: 'Add to cart', added: 'Added to cart', out: 'Sold out', now: 'Buy it now', bag: 'Bag', tag: 'Hand-picked by Maison Meka, one by one',
      more: 'Reviews', about: 'The piece', care: 'Materials & care', order: 'Ordering & delivery',
      orderTx: 'Add the piece to your bag and send your order on Instagram. We confirm availability, delivery and payment with you personally.',
      saved: 'Saved to your wishlist', unsaved: 'Removed from your wishlist', view: 'VIEW', viewBag: 'VIEW BAG', toBag: 'added to your bag',
      st: { in: 'In stock', low: 'Low stock', out: 'Sold out' }, menu: 'Menu', search: 'Search', fav: 'Wishlist',
      prev: 'Previous piece', next: 'Next piece', photo: 'Photo', video: 'Video', less: 'Fewer', plus: 'More'
    };

    /* ---------- cut-outs ---------- */
    const CUTS = window.MM_CUTS || {};
    const key = (u) => String(u || '').split('/').pop().replace(/\.\w+$/, '');
    const cutOf = (list) => {
      const k = list.map(key).find(k => CUTS[k]);
      return k ? { src: `assets/cutouts/${k}.webp`, w: CUTS[k][0], h: CUTS[k][1], c: CUTS[k][2] } : null;
    };
    const lookOf = (p, color) => {
      const own = ((color && color.imgs) || []).map(i => p.imgs[i]).filter(Boolean);
      return (own.length ? cutOf(own) : cutOf(p.imgs)) ||
        { src: MM.sized(own[0] || p.imgs[0], 1080), w: 4, h: 5, c: '#b9a882', photo: true };
    };

    /* ---------- the seven: this piece, its own collection, then the rest ---------- */
    const rest = PRODUCTS.filter(x => x.id !== first.id && x.imgs.length);
    const near = (x) => x.cats.some(c => first.cats.includes(c));
    const rank = (x) => (near(x) ? 0 : 2) + (cutOf(x.imgs) ? 0 : 1);
    const seven = [first, ...rest.map((x, i) => [rank(x), i, x])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(r => r[2])];
    const N = seven.length;

    /* the giant word: what the piece is, read from its address */
    const NOUNS = ['swans', 'birds', 'elephants', 'elephant', 'owls', 'dolphins', 'dancer', 'horse', 'fish', 'giraffe', 'apples', 'ashtray', 'kimono',
      'stool', 'stand', 'lamp', 'basket', 'frames', 'frame', 'centerpiece', 'tree', 'glasses', 'tea', 'tray', 'plates', 'plate',
      'potiche', 'vases', 'vase', 'pots', 'pot', 'candle', 'murano'];
    const wordOf = (p) => {
      const parts = String(p.id).toLowerCase().split('-');
      return (NOUNS.find(w => parts.includes(w)) || parts.filter(w => /^[a-z]{4,9}$/.test(w)).pop() || 'maison').toUpperCase();
    };

    /* ---------- the frame ---------- */
    const nav = CATEGORIES.map(c => [c, PRODUCTS.filter(p => p.cats.includes(c.slug)).length])
      .filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
    const year = new Date().getFullYear();
    const ARROW = '<svg viewBox="0 0 24 24"><line x1="2" y1="12" x2="21" y2="12"/><polyline points="15 6 21 12 15 18"/></svg>';
    root.innerHTML = `
      <header class="ps-top">
        <a class="ps-logo" href="index.html"><img src="assets/logo-white.webp" width="453" height="182" alt="Maison Meka"></a>
        <p class="ps-edition">${T.edition}<br><span>${year} / ${String(year + 1).slice(2)}</span></p>
        <nav class="ps-nav">
          <a href="category.html" data-c="">${T.all}<sup>${PRODUCTS.length}</sup></a>
          ${nav.map(c => `<a href="category.html?c=${encodeURIComponent(c.slug)}" data-c="${esc(c.slug)}">${esc(c.name)}</a>`).join('')}
        </nav>
        <div class="ps-tools">
          <a href="search.html" aria-label="${T.search}"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.2"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg></a>
          <a href="wishlist.html" aria-label="${T.fav}">${MM.ICON.heart}</a>
          <button class="ps-bag" data-a="bag" data-bag-target>${MM.ICON.bag}<span>${T.bag}</span><b id="psBagN">0</b></button>
          <button data-a="menu" aria-label="${T.menu}"><svg viewBox="0 0 24 24"><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="16" x2="21" y2="16"/></svg></button>
        </div>
      </header>

      <div class="ps-head">
        <div><p class="ps-eye">${T.art}</p><p class="ps-h">${T.h} <em>${T.hi}</em></p></div>
        <p class="ps-side">${T.r1}<br>${T.r2}</p>
      </div>

      <div class="ps-stage" id="psStage">
        <div class="ps-word" id="psWord" aria-hidden="true"></div>
        <div class="ps-items">${seven.map((p, i) => `<div class="ps-item" data-i="${i}"><img alt="${esc(p.name)}" draggable="false"></div>`).join('')}</div>
        <div class="ps-measure" id="psMeasure" aria-hidden="true"><span></span></div>
        <div class="ps-room" id="psRoom"></div>
        <div class="ps-panel" id="psPanel"></div>
        <p class="ps-eye ps-series" id="psSeries"></p>
        <button class="ps-fav" data-a="fav" aria-label="${T.fav}">${MM.ICON.heart}</button>
        <button class="ps-peek l" data-a="prev"><span></span></button>
        <button class="ps-peek r" data-a="next"><span></span></button>
        <p class="ps-eye ps-drag"><svg viewBox="0 0 34 12"><circle cx="5" cy="6" r="2.4"/><line x1="10" y1="6" x2="24" y2="6"/><circle cx="29" cy="6" r="2.4"/></svg>${T.drag}</p>
        <div class="ps-modes" role="tablist">
          ${['studio', 'interior', 'details'].map(m => `<button role="tab" data-mode="${m}">${T[m]}</button>`).join('')}
        </div>
        <button class="ps-dims" data-a="dims" aria-pressed="false">${T.dims}<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      </div>

      <div class="ps-info" id="psInfo"></div>

      <footer class="ps-foot">
        <p><i>M</i>${T.tag}<a href="#ppReviews">${T.more}<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></a></p>
        <div class="ps-pager"><span id="psCur"></span>${seven.map((p, i) => `<button data-go="${i}" aria-label="${esc(p.name)}"></button>`).join('')}<span>${two(N)}</span></div>
        <div class="ps-arrows"><button data-a="prev" aria-label="${T.prev}">${ARROW}</button><button data-a="next" aria-label="${T.next}">${ARROW}</button></div>
      </footer>`;

    const $ = (id) => document.getElementById(id);
    const stage = $('psStage'), word = $('psWord'), room = $('psRoom'), panel = $('psPanel'), info = $('psInfo'), measure = $('psMeasure');
    const items = [...root.querySelectorAll('.ps-item')];
    const peeks = [...root.querySelectorAll('.ps-peek')];

    /* ---------- state ---------- */
    const looks = seven.map((p) => lookOf(p, p.colors[0]));
    let cur = 0, p = first, mode = 'studio', qty = 1, photo = 0, dimsOn = false;
    let pick = { color: first.colors[0] || null, size: first.sizes[0] || null };
    let W = 0, H = 0, pos = 0, vel = 0, target = 0, shift = 0, mx = 0, my = 0, px = 0, py = 0, raf = 0, last = 0;
    let drag = null, dragged = false, askTimer = 0;
    const mod = (n) => ((n % N) + N) % N;
    const keep = (a, b) => (a && a.src === b.src ? a : b);

    const current = () => {
      const parts = [pick.color, pick.size].filter(Boolean), priced = pick.size || pick.color;
      return {
        label: parts.map(v => v.name).join(' / '), display: parts.map(v => v.label || v.name).join(' / '),
        price: priced ? priced.price : p.price,
        compareAt: priced ? (priced.compareAt > priced.price ? priced.compareAt : 0) : p.compareAt,
        stock: parts.length ? parts.every(v => v.stock) : p.stock
      };
    };
    const media = () => {
      const own = ((pick.color && pick.color.imgs) || []).filter(i => p.imgs[i]);
      const idx = own.length ? own : p.imgs.map((_, i) => i);
      const list = idx.map(i => ({ src: p.imgs[i], small: (p.thumbs && p.thumbs[i]) || p.imgs[i] }));
      if (p.video) list.push({ src: p.video, video: true });
      return list;
    };

    /* ===================== the carousel ===================== */
    const FOOT = 66;                           // kept clear under the piece for the mode buttons
    const load = (i) => {
      const im = items[i].firstElementChild, l = looks[i];
      if (im.dataset.src === l.src) return;
      im.dataset.src = l.src;
      items[i].classList.toggle('photo', !!l.photo);
      im.onload = l.photo ? () => { l.w = im.naturalWidth; l.h = im.naturalHeight; size(); } : null;
      im.src = l.src;
    };
    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight;
      if (!W) return;
      const maxH = H - FOOT - 22, maxW = W * .44;
      items.forEach((el, i) => {
        const l = looks[i], s = Math.min(maxH / l.h, maxW / l.w);
        l.dw = l.w * s; l.dh = l.h * s;
        el.style.width = l.dw + 'px'; el.style.height = l.dh + 'px';
        el.style.left = -l.dw / 2 + 'px';
        el.style.bottom = FOOT + (maxH - l.dh) * .38 + 'px';
      });
      fitWord(); placeMeasure(); wake();
    };
    const fitWord = () => {
      word.style.fontSize = '100px';
      const w = (word.firstElementChild && word.firstElementChild.offsetWidth) || 1;
      word.style.fontSize = Math.min(W * .76 / w, (H - FOOT) / 108) * 100 + 'px';
    };
    const placeMeasure = () => {
      const l = looks[cur];
      measure.style.height = l.dh + 'px';
      measure.style.bottom = items[cur].style.bottom;
      measure.style.left = W / 2 + l.dw / 2 + 26 + 'px';
    };
    const draw = () => {
      const edge = W / 2 - 92;
      items.forEach((el, i) => {
        const d = ((i - pos + N / 2) % N + N) % N - N / 2, a = Math.abs(d), k = Math.min(a, 1), l = looks[i];
        const e = k * k * (3 - 2 * k);
        const s = 1 + (Math.min(H * .3 / l.dh, 128 / l.dw) - 1) * e;
        const x = W / 2 + shift * (1 - e) + Math.sign(d) * (a <= 1 ? edge * k : edge + (a - 1) * 260) + px * 16 * (1 - e);
        const seen = mode === 'interior' ? 0 : mode === 'details' ? 1 - k : 1;
        el.style.transform = `translate3d(${x}px, ${-H * .13 * e + py * 7 * (1 - e)}px, 0) scale(${s})`;
        el.style.opacity = seen * Math.max(0, Math.min(1, (1.5 - a) * 2.4));
        el.style.zIndex = a < .5 ? 3 : 2;
        el.classList.toggle('now', i === cur);
        el.style.visibility = a > 1.6 ? 'hidden' : '';
      });
      word.style.transform = `translate(-50%,-50%) translate3d(${-px * 22 - (pos - Math.round(pos)) * 90}px, ${-py * 8}px, 0)`;
    };
    /* one spring drives every piece; it stops by itself once all is still */
    const tick = (t) => {
      const dt = Math.max(.001, Math.min((t - last) / 1000, .032)); last = t;
      const goal = mode === 'details' ? -W * .23 : 0;
      if (calm) { if (!drag) pos = target; vel = 0; shift = goal; px = py = mx = my = 0; }
      else {
        if (!drag) for (let k = 0; k < 2; k++) { vel += ((target - pos) * 95 - vel * 16.5) * dt / 2; pos += vel * dt / 2; }
        shift += (goal - shift) * (1 - Math.exp(-dt * 7));
        px += (mx - px) * (1 - Math.exp(-dt * 5)); py += (my - py) * (1 - Math.exp(-dt * 5));
      }
      const still = !drag && Math.abs(target - pos) < .0004 && Math.abs(vel) < .002 && Math.abs(goal - shift) < .2 && Math.abs(mx - px) + Math.abs(my - py) < .002;
      if (still) pos = target;
      draw();
      raf = still ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const settle = () => { if (mod(target) !== cur) select(mod(target)); wake(); };
    const go = (step) => { target += step; settle(); };
    const goTo = (i) => { let d = mod(i - mod(target)); if (d > N / 2) d -= N; go(d); };

    stage.addEventListener('pointerdown', (e) => {
      if (e.button || N < 2 || mode !== 'studio' || e.target.closest('.ps-modes,.ps-dims,.ps-fav')) return;
      drag = { x: e.clientX, from: pos, moved: 0, lx: e.clientX, lt: performance.now(), v: 0 };
    });
    addEventListener('pointermove', (e) => {
      if (!mq.matches) return;
      if (drag) {
        const now = performance.now(), dx = e.clientX - drag.x;
        drag.moved = Math.max(drag.moved, Math.abs(dx));
        drag.v = (e.clientX - drag.lx) / Math.max(now - drag.lt, 1); drag.lx = e.clientX; drag.lt = now;
        if (drag.moved > 5) { stage.classList.add('dragging'); pos = drag.from - dx / (W * .42); wake(); }
      }
      if (!calm && scrollY < innerHeight) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; wake(); }
    }, { passive: true });
    const drop = () => {
      if (!drag) return;
      const d = drag; drag = null; stage.classList.remove('dragging');
      dragged = d.moved > 5;
      if (dragged) {
        const flick = performance.now() - d.lt < 80 ? d.v : 0;
        vel = -flick * 1000 / (W * .42);
        const base = Math.round(d.from);
        target = Math.max(base - 2, Math.min(base + 2, Math.round(pos - flick * .35)));
        settle(); setTimeout(() => { dragged = false; }, 0);
      }
      wake();
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

    /* ===================== painting one piece ===================== */
    const paintWord = () => {
      word.innerHTML = `<span>${[...wordOf(p)].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span>`;
      fitWord();
    };
    let shownPrice = 0, priceRaf = 0;
    const paintPrice = () => {
      const c = current(), el = $('psPrice'), from = shownPrice || c.price, t0 = performance.now();
      const off = c.compareAt ? Math.round((1 - c.price / c.compareAt) * 100) : 0;
      $('psWas').innerHTML = c.compareAt ? `<s>${MM.money(c.compareAt)}</s> −${off}%` : '';
      cancelAnimationFrame(priceRaf);
      const step = (t) => {
        const k = calm ? 1 : Math.max(0, Math.min(1, (t - t0) / 650)), e = 1 - Math.pow(1 - k, 3);
        shownPrice = k === 1 ? c.price : Math.round(from + (c.price - from) * e);
        el.textContent = MM.money(shownPrice);
        if (k < 1) priceRaf = requestAnimationFrame(step);
      };
      step(t0);
      const st = !c.stock ? 'out' : (p.low ? 'low' : 'in');
      $('psStock').className = 'ps-stock ' + st; $('psStock').textContent = T.st[st];
      $('psAdd').className = 'ps-add ' + st;
      $('psAdd').disabled = $('psNow').disabled = st === 'out';
      $('psAdd').firstElementChild.textContent = st === 'out' ? T.out : T.add;
    };
    const thumbsHTML = () => media().slice(0, 5).map((m, i) =>
      `<button data-photo="${i}" aria-label="${m.video ? T.video : T.photo + ' ' + (i + 1)}">${m.video
        ? `<video src="${esc(m.src)}#t=0.5" muted playsinline preload="metadata"></video><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>`
        : `<img src="${esc(MM.sized(m.small, 320))}" alt="" draggable="false">`}</button>`).join('');
    const plain = (h) => { const d = document.createElement('div'); d.innerHTML = MM.safeHTML(h).replace(/<(br|\/p|\/li)>/g, ' $&'); return d.textContent.replace(/\s+/g, ' ').trim(); };
    const markThumb = () => $('psThumbs').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', mode === 'interior' && i === photo));
    const paintInfo = () => {
      const cat = MM.homeCat(p), dims = [p.size, p.dims].filter((v, i, a) => v && a.indexOf(v) === i).join(' · ');
      info.innerHTML = `
        <div class="ps-c1">
          <h1>${esc(p.name)}</h1><span class="ps-eye">${esc(cat ? cat.name : '')}</span>
          <p class="ps-desc">${esc(plain(p.shortDesc) || plain(p.desc))}</p>
          <p class="ps-size">${esc(dims)}</p>
        </div>
        <div class="ps-c2">
          <p class="ps-lab">${T.material}<b>${esc(tx(p.material) || '—')}</b></p>
          <div class="ps-thumbs" id="psThumbs">${thumbsHTML()}</div>
          ${p.colors.length ? `<div class="ps-colors"><span class="ps-lab">${T.color}</span>${p.colors.map((v, i) =>
            `<button data-color="${i}" class="${v === pick.color ? 'on' : ''}${v.stock ? '' : ' na'}" style="--sw:${esc(v.hex || '#d8cbb5')}" aria-label="${esc(v.label || v.name)}"></button>`).join('')}<em>${esc(pick.color.label || pick.color.name)}</em></div>` : ''}
        </div>
        <div class="ps-c3">
          ${p.sizes.length ? `<label class="ps-lab" for="psSize">${T.size}</label>
            <div class="ps-select"><select id="psSize">${p.sizes.map((v, i) => `<option value="${i}"${v === pick.size ? ' selected' : ''}>${esc(v.label || v.name)}${v.stock ? '' : ' — ' + T.out}</option>`).join('')}</select><svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></div>` : ''}
          <div class="ps-qty"><span class="ps-lab">${T.qty}</span><button data-a="less" aria-label="${T.less}">−</button><output id="psQty">${qty}</output><button data-a="plus" aria-label="${T.plus}">+</button></div>
          <p class="ps-note">${T.note}</p>
        </div>
        <div class="ps-c4">
          <p class="ps-pr"><b id="psPrice"></b><small id="psWas"></small><span id="psStock"></span></p>
          <button id="psAdd" data-a="add"><span></span><i>+</i></button>
          <button id="psNow" data-a="now">${T.now}</button>
        </div>`;
      markThumb(); paintPrice();
    };
    const paintPanel = () => {
      const list = (p.details || []).filter(Boolean);
      const col = (h, b) => b ? `<section><h2>${h}</h2>${b}</section>` : '';
      panel.innerHTML =
        col(T.about, (plain(p.desc) ? `<div>${MM.safeHTML(p.desc)}</div>` : '') + (list.length ? `<ul>${list.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '')) +
        col(T.care, p.material || p.care ? `<p>${[tx(p.material).trim(), p.care].filter(Boolean).map(esc).join('. ')}</p>` : '') +
        col(T.dims, p.dims ? `<p>${esc(p.dims)}</p>` : '') +
        col(T.order, `<p>${T.orderTx}</p>`);
    };
    const paintRoom = () => {
      const list = media(), m = list[photo] || list[0];
      if (!m) return;
      room.innerHTML = m.video
        ? `<video class="ps-shot" src="${esc(m.src)}" controls autoplay muted loop playsinline></video>`
        : `<img class="ps-room-bg" src="${esc(MM.sized(m.small, 320))}" alt=""><img class="ps-shot" ${MM.imgAttrs(m.src, '50vw')} alt="${esc(p.name)}" draggable="false">`;
      markThumb();
    };
    const setMode = (m) => {
      mode = m; root.dataset.mode = m;
      root.querySelectorAll('.ps-modes button').forEach(b => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      if (m === 'interior') paintRoom();
      else { const v = room.querySelector('video'); if (v) v.pause(); markThumb(); }
      wake();
    };
    const setDims = (on) => {
      dimsOn = on; root.classList.toggle('dims-on', on && !!p.dims);
      const b = root.querySelector('.ps-dims'); b.hidden = !p.dims; b.setAttribute('aria-pressed', on);
      measure.firstElementChild.textContent = p.dims || '';
    };
    const paintFav = () => root.querySelector('.ps-fav').classList.toggle('on', MM.wlHas(p.id));
    const paintAll = () => {
      const cat = MM.homeCat(p);
      [0, 1, -1].forEach(d => load(mod(cur + d)));
      root.style.setProperty('--tone', looks[cur].c);
      $('psSeries').textContent = cat ? (ar ? `${T.series} ${cat.name}` : `The ${cat.name} ${T.series}`) : '';
      $('psCur').textContent = two(cur + 1);
      root.querySelectorAll('[data-go]').forEach((b, i) => b.classList.toggle('on', i === cur));
      [seven[mod(cur - 1)], seven[mod(cur + 1)]].forEach((x, i) => { peeks[i].firstElementChild.textContent = x.name; peeks[i].hidden = N < 2; });
      const navs = [...root.querySelectorAll('.ps-nav a')], at = navs.find(a => cat && a.dataset.c === cat.slug) || navs[0];
      navs.forEach(a => a.classList.toggle('on', a === at));
      paintWord(); paintInfo(); paintPanel(); paintFav(); setDims(dimsOn);
      if (mode === 'interior') paintRoom();
    };
    const select = (i) => {
      cur = i; p = seven[i]; shownId = p.id; qty = 1; photo = 0;
      pick = { color: p.colors[0] || null, size: p.sizes[0] || null };
      looks[i] = keep(looks[i], lookOf(p, pick.color));
      paintAll(); size();
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
      /* the address, title, reviews and visit count follow the piece on show */
      history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(p.id));
      document.title = (p.seo && p.seo.title) || `${p.name} | Maison Meka`;
      if (window.mmReviewsFor) mmReviewsFor(p.id);
      if (window.mmTrack) mmTrack();
      clearTimeout(askTimer); askTimer = setTimeout(() => MM.refreshStock([p.id]).catch(() => {}), 500);
    };

    /* ===================== actions ===================== */
    const add = (open) => {
      const c = current();
      if (!MM.addToBag(p, qty, c.label ? { label: c.label, display: c.display, price: c.price } : null)) return;
      if (open) { MM.openBag(); return; }
      MM.toast(`${qty > 1 ? qty + ' × ' : ''}${p.name} ${T.toBag}`, T.viewBag, MM.openBag);
      const b = $('psAdd'), s = b.firstElementChild; b.classList.add('done'); s.textContent = T.added;
      setTimeout(() => { b.classList.remove('done'); if (!b.disabled) s.textContent = T.add; }, 1600);
    };
    /* the counter stops at what is on the shelf, less what the bag already holds */
    const lineId = () => { const c = current(); return c.label ? p.id + '::' + c.label : p.id; };
    const inBag = () => { try { return (JSON.parse(localStorage.getItem('mm-cart') || '[]').find(i => i.id === lineId()) || {}).qty || 0; } catch { return 0; } };
    document.addEventListener('mm-stock', () => {
      qty = Math.max(1, Math.min(qty, MM.leftFor(lineId()) - inBag()));
      paintInfo();
    });
    const ACT = {
      bag: () => MM.openBag(),
      menu: () => document.getElementById('menuToggle').click(),
      prev: () => go(-1), next: () => go(1),
      dims: () => { const on = mode !== 'studio' || !dimsOn; setMode('studio'); setDims(on); },
      less: () => { qty = Math.max(1, qty - 1); $('psQty').textContent = qty; },
      plus: () => {
        const left = MM.leftFor(lineId()), has = inBag();
        if (has + qty + 1 > left) { MM.warn(MM.stockNote(left, has)); return; }
        qty = Math.min(50, qty + 1); $('psQty').textContent = qty;
      },
      add: () => add(false), now: () => add(true),
      fav: () => { const on = MM.wlToggle(p); paintFav(); MM.toast(on ? T.saved : T.unsaved, on ? T.view : '', () => { location.href = 'wishlist.html'; }); }
    };
    root.addEventListener('click', (e) => {
      if (dragged) { e.preventDefault(); return; }
      const b = e.target.closest('button');
      if (!b) {
        if (e.target.closest('img.ps-shot') && window.mmLightbox) mmLightbox(media().filter(m => !m.video).map(m => m.src), photo, p.name);
        return;
      }
      const d = b.dataset;
      if (d.a) ACT[d.a]();
      else if (d.mode) setMode(d.mode);
      else if (d.go) goTo(Number(d.go));
      else if (d.photo) { photo = Number(d.photo); setMode('interior'); }
      else if (d.color) {
        pick.color = p.colors[Number(d.color)]; photo = 0; qty = 1;
        looks[cur] = keep(looks[cur], lookOf(p, pick.color));
        load(cur); root.style.setProperty('--tone', looks[cur].c);
        paintInfo(); size();
        if (mode === 'interior') paintRoom();
      }
    });
    info.addEventListener('change', (e) => { if (e.target.id === 'psSize') { pick.size = p.sizes[Number(e.target.value)]; qty = 1; $('psQty').textContent = 1; paintPrice(); } });
    addEventListener('keydown', (e) => {
      if (!mq.matches || scrollY > innerHeight / 2 || document.body.style.overflow === 'hidden' || e.target.closest?.('input,textarea,select,video')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });

    /* the bag count mirrors the badge script.js keeps */
    const badge = document.querySelector('.cart-badge');
    const count = () => { $('psBagN').textContent = (badge && parseInt(badge.textContent, 10)) || 0; };
    if (badge) new MutationObserver(count).observe(badge, { childList: true, characterData: true, subtree: true });
    count();

    paintAll(); setMode('studio'); size();
    new ResizeObserver(size).observe(stage);
    if (document.fonts) document.fonts.ready.then(fitWord);
    requestAnimationFrame(() => root.classList.add('in'));
    setTimeout(() => seven.forEach((_, i) => load(i)), 1500);
  }
}));
