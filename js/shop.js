/* TWS shop — full-screen product popup */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const DATA = window.TWS_PRODUCTS || [];
  const byId = Object.fromEntries(DATA.map(p => [p.id, p]));
  const pm = $('#pm');
  if (!pm || !DATA.length) return;
  const G = window.gsap;
  const body = document.body;
  const SW = { White: '#ffffff', Black: '#111318', Navy: '#1b2a4e' };
  const LAB = { tws: 'TWS Original', sup: 'Supporter', trade: 'Trade humour' };
  const el = {
    bg: $('.pm-bg', pm), inner: $('.pm-in', pm), stage: $('#pmStage'), img: $('#pmImg'), tag: $('#pmTag'), thumbs: $('#pmThumbs'),
    lab: $('#pmLab'), title: $('#pmTitle'), sub: $('#pmSub'), desc: $('#pmDesc'), colName: $('#pmColName'), cols: $('#pmCols'),
    sizes: $('#pmSizes'), sizeMsg: $('#pmSizeMsg'), qty: $('#pmQty'), details: $('#pmDetails'), rel: $('#pmRel'), count: $('#pmCount'),
    buy: $('#pmBuy'), buyT: [$('#pmBuyT1'), $('#pmBuyT2')]
  };
  const cards = $$('#mcGrid .mc');
  const tintOf = id => { const i = cards.findIndex(c => c.dataset.id === id); return 'c' + ((i < 0 ? 0 : i) % 4); };

  let cur = null, col = 0, size = null, qty = 1, isOpen = false, lastFocus = null, busy = false;

  /* list follows the active shop tab */
  const list = () => {
    const f = ($('#mcTabs button.on') || {}).dataset?.f || 'all';
    return cards.filter(c => f === 'all' || c.dataset.cat === f).map(c => c.dataset.id).filter(id => byId[id]);
  };

  const setBuyText = () => { const t = `Buy now · £${(cur.price * qty).toFixed(0)}`; el.buyT.forEach(s => s.textContent = t); };

  const setColour = (i, anim) => {
    col = i;
    const c = cur.colours[i];
    el.colName.textContent = c.name;
    $$('button', el.cols).forEach((b, k) => b.classList.toggle('on', k === i));
    $$('button', el.thumbs).forEach((b, k) => b.classList.toggle('on', k === i));
    if (anim && G) {
      G.to(el.img, { opacity: 0, scale: .94, duration: .22, ease: 'power2.in', onComplete: () => {
        el.img.src = c.img; G.fromTo(el.img, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .5, ease: 'power3.out' });
      } });
    } else el.img.src = c.img;
    el.img.alt = `${cur.name} in ${c.name}`;
  };

  const fill = id => {
    cur = byId[id];
    const L = list(), idx = Math.max(0, L.indexOf(id));
    el.count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(L.length).padStart(2, '0');
    el.stage.classList.remove('c0', 'c1', 'c2', 'c3'); el.stage.classList.add(tintOf(id));
    el.tag.textContent = LAB[cur.cat]; el.lab.textContent = LAB[cur.cat];
    el.title.textContent = cur.title;
    el.sub.textContent = cur.sub;
    el.desc.textContent = cur.desc;
    el.details.textContent = cur.details;
    el.cols.innerHTML = cur.colours.map(c => `<button type="button"><i style="background:${SW[c.name] || '#ccc'}"></i>${c.name}</button>`).join('');
    el.thumbs.innerHTML = cur.colours.map(c => `<button type="button" aria-label="${c.name}"><img src="${c.img}" alt=""></button>`).join('');
    $$('button', el.cols).forEach((b, k) => b.addEventListener('click', () => setColour(k, true)));
    $$('button', el.thumbs).forEach((b, k) => b.addEventListener('click', () => setColour(k, true)));
    el.thumbs.style.display = cur.colours.length > 1 ? '' : 'none';
    if (size && !cur.sizes.includes(size)) size = null;
    el.sizes.innerHTML = cur.sizes.map(s => `<button type="button"${s === size ? ' class="on"' : ''}>${s}</button>`).join('');
    $$('button', el.sizes).forEach(b => b.addEventListener('click', () => {
      size = b.textContent; $$('button', el.sizes).forEach(x => x.classList.toggle('on', x === b));
      el.sizeMsg.textContent = 'Size ' + size; el.sizeMsg.classList.remove('err');
    }));
    el.sizeMsg.textContent = size ? 'Size ' + size : 'Choose your size'; el.sizeMsg.classList.remove('err');
    qty = 1; el.qty.textContent = qty; setBuyText();
    const same = DATA.filter(p => p.cat === cur.cat && p.id !== cur.id);
    const start = Math.max(0, same.findIndex(p => DATA.indexOf(p) > DATA.indexOf(cur)));
    const rel = [...same.slice(start), ...same.slice(0, start)].slice(0, 4);
    el.rel.innerHTML = rel.map(p => `<button type="button" data-id="${p.id}"><img src="${p.colours[0].img}" alt="" loading="lazy"><span>${p.sub || p.title}</span></button>`).join('');
    $$('button', el.rel).forEach(b => b.addEventListener('click', () => go(b.dataset.id, 1, true)));
    setColour(0, false);
  };

  /* switch product inside popup */
  const go = (id, dir, toTop) => {
    if (busy || !byId[id]) return;
    if (!G) { fill(id); return; }
    busy = true;
    const parts = $$('.pm-tx > *', pm);
    G.timeline({ onComplete: () => { busy = false; } })
      .to(el.img, { xPercent: -30 * dir, opacity: 0, rotate: -6 * dir, duration: .35, ease: 'power2.in' }, 0)
      .to(parts, { opacity: 0, y: -14, duration: .25, stagger: .015, ease: 'power2.in' }, 0)
      .add(() => { fill(id); if (toTop) el.inner.scrollTo({ top: 0, behavior: 'smooth' }); })
      .fromTo(el.img, { xPercent: 30 * dir, opacity: 0, rotate: 6 * dir }, { xPercent: 0, opacity: 1, rotate: 0, duration: .7, ease: 'power3.out' })
      .fromTo(parts, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .55, stagger: .03, ease: 'power3.out', clearProps: 'transform,opacity' }, '<.05');
  };
  const step = d => { const L = list(); if (!cur || !L.length) return; const i = L.indexOf(cur.id); go(L[(i + d + L.length) % L.length], d); };

  /* open / close */
  const open = (id, from) => {
    if (isOpen || !byId[id]) return;
    isOpen = true; lastFocus = from || document.activeElement;
    fill(id);
    el.inner.scrollTop = 0;
    pm.classList.add('on'); pm.setAttribute('aria-hidden', 'false'); body.classList.add('pm-open');
    window.__lenis && window.__lenis.stop();
    if (G) {
      const parts = $$('.pm-tx > *', pm);
      G.killTweensOf([el.bg, el.inner, el.img, parts]);
      G.timeline()
        .set(el.inner, { opacity: 1 })
        .fromTo(el.bg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power4.inOut' })
        .fromTo('.pm-top', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, .45)
        .fromTo(el.stage, { opacity: 0, y: 60, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power4.out', clearProps: 'transform' }, .45)
        .fromTo(el.img, { opacity: 0, y: 80, rotate: -8, scale: .85 }, { opacity: 1, y: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'power4.out' }, .6)
        .fromTo(parts, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, stagger: .045, ease: 'power3.out', clearProps: 'transform,opacity' }, .55)
        .fromTo('.pm-thumbs button', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' }, .8);
    } else { el.bg.style.clipPath = 'none'; }
    setTimeout(() => $('#pmClose').focus({ preventScroll: true }), 60);
  };
  const close = after => {
    if (!isOpen) return;
    isOpen = false;
    const done = () => {
      pm.classList.remove('on'); pm.setAttribute('aria-hidden', 'true'); body.classList.remove('pm-open');
      window.__lenis && window.__lenis.start();
      if (typeof after === 'function') after();
      else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (!G) { done(); return; }
    G.timeline({ onComplete: done })
      .to(el.inner, { opacity: 0, duration: .3, ease: 'power2.in' })
      .to(el.bg, { clipPath: 'inset(0% 0% 100% 0%)', duration: .7, ease: 'power4.inOut' }, .1);
  };

  /* cards */
  cards.forEach(c => {
    c.addEventListener('click', e => { e.preventDefault(); open(c.dataset.id, c); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c.dataset.id, c); } });
  });

  /* controls */
  $('#pmClose').addEventListener('click', () => close());
  $('#pmPrev').addEventListener('click', () => step(-1));
  $('#pmNext').addEventListener('click', () => step(1));
  $('#pmMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); el.qty.textContent = qty; setBuyText(); });
  $('#pmPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); el.qty.textContent = qty; setBuyText(); });
  $$('.pm-acc button', pm).forEach(b => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));

  addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) step(1);
    else if (e.key === 'ArrowLeft' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) step(-1);
    else if (e.key === 'Tab') {
      const f = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', pm).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* swipe between products */
  let sx = null, sy = null;
  el.stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  el.stage.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* buy now -> order details into contact form */
  const toast = document.createElement('div'); toast.className = 'pm-toast'; body.appendChild(toast);
  let tt;
  const showToast = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 4200); };
  el.buy.addEventListener('click', () => {
    if (!size) {
      el.sizeMsg.textContent = 'Please choose a size'; el.sizeMsg.classList.add('err');
      if (G) G.fromTo(el.sizes, { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1,.3)' });
      el.sizes.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const c = cur.colours[col].name;
    const msg = `Hi TWS, I'd like to order:\n${qty} × ${cur.name}\nColour: ${c} · Size: ${size}\nTotal: £${cur.price * qty}`;
    close(() => {
      const form = $('#ctForm'), ta = form && form.elements.msg;
      if (ta) ta.value = msg;
      if (form) form.classList.remove('sent');
      const target = $('#contact');
      if (window.__lenis) window.__lenis.scrollTo(target, { offset: -20, duration: 1.4, onComplete: () => form.elements.name.focus({ preventScroll: true }) });
      else { target.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => form.elements.name.focus({ preventScroll: true }), 900); }
      showToast(`${cur.title}${cur.sub ? ' — ' + cur.sub : ''} added to your order. Just add your name and email.`);
    });
  });

  /* "View all designs" button: All tab + show every design */
  const allBtn = $('#mcAllBtn');
  allBtn && allBtn.addEventListener('click', () => {
    const tab = $('#mcTabs button[data-f="all"]');
    if (tab && !tab.classList.contains('on')) tab.click();
    const more = $('#mcMore'), wrap = $('.mc-more');
    if (more && wrap && !wrap.classList.contains('open') && !wrap.classList.contains('none')) more.click();
  });
})();
