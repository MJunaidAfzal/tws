/* TWS · Together We're Stronger — interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!window.gsap;

  /* ---------- split headings into words ---------- */
  $$('[data-split]').forEach(el => {
    const out = document.createDocumentFragment();
    const addWords = (text, grad) => {
      text.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('span'); i.className = 'wi' + (grad ? ' g' : '');
        i.textContent = part; w.appendChild(i); out.appendChild(w);
      });
    };
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) addWords(n.textContent, false);
      else if (n.nodeName === 'EM') addWords(n.textContent, true);
      else if (n.nodeName === 'BR') out.appendChild(document.createElement('br'));
      else addWords(n.textContent, false);
    });
    el.innerHTML = ''; el.appendChild(out);
  });

  /* statement words */
  const stm = $('#stmT');
  if (stm) stm.innerHTML = stm.textContent.trim().split(/\s+/).map(w => `<span class="sw">${w}</span>`).join(' ');

  /* ---------- shop: filter + show more / less ---------- */
  const mcCards = $$('#mcGrid .mc'), mcMore = $('.mc-more'), mcBtn = $('#mcMore'), mcShop = $('#shop');
  let mcFilter = 'all', mcAll = false;
  const perPage = () => innerWidth <= 760 ? 6 : 8;
  let mcDone = false;
  const mcAnim = list => {
    if (!window.gsap) return;
    mcDone = true;
    gsap.killTweensOf(mcCards);
    mcCards.forEach(c => { c.style.removeProperty('--y'); c.style.removeProperty('opacity'); });
    if (list.length) gsap.fromTo(list, { opacity: 0, '--y': '40px' }, { opacity: 1, '--y': '0px', duration: .7, stagger: .035, ease: 'power3.out', clearProps: '--y,opacity' });
  };
  const renderShop = () => {
    const list = mcCards.filter(c => mcFilter === 'all' || c.dataset.cat === mcFilter);
    const show = mcAll ? list : list.slice(0, perPage());
    mcCards.forEach(c => c.classList.toggle('hidden', !show.includes(c)));
    show.forEach((c, i) => c.style.setProperty('--s', i % 2 ? 1 : -1));
    const extra = list.length > perPage();
    mcMore.classList.toggle('none', !extra);
    mcMore.classList.toggle('open', mcAll && extra);
    const txt = mcAll ? 'Show less' : `Show more designs (${list.length - show.length})`;
    $$('.mcl', mcMore).forEach(el => el.textContent = txt);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    return show;
  };
  $$('#mcTabs button').forEach(b => b.addEventListener('click', () => {
    $$('#mcTabs button').forEach(x => x.classList.toggle('on', x === b));
    mcFilter = b.dataset.f; mcAll = false; mcDone = true; mcAnim(renderShop());
  }));
  mcBtn && mcBtn.addEventListener('click', () => {
    const before = mcCards.filter(c => !c.classList.contains('hidden'));
    const shopTop = mcShop.getBoundingClientRect().top, shopY = shopTop + scrollY - 20;
    mcAll = !mcAll; mcDone = true;
    const show = renderShop();
    if (mcAll) mcAnim(show.filter(c => !before.includes(c)));
    else {
      mcAnim([]);
      if (shopTop < 0) {
        if (window.__lenis) window.__lenis.scrollTo(shopY, { duration: 1.1, force: true });
        else scrollTo({ top: shopY, behavior: 'smooth' });
      }
    }
  });
  if (mcCards.length) renderShop();
  let mcW = innerWidth;
  addEventListener('resize', () => { if (!mcAll && (mcW <= 760) !== (innerWidth <= 760)) renderShop(); mcW = innerWidth; });

  /* ---------- no GSAP fallback ---------- */
  if (!hasGsap) {
    document.documentElement.classList.remove('js');
    body.classList.remove('loading');
    const l = $('#loader'); if (l) l.remove();
    $$('.sw').forEach(s => s.style.opacity = 1);
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (hasGsap && !reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis;
  }

  /* ---------- anchors ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -20, duration: 1.5 });
    else if (target === 0) scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- mobile menu ---------- */
  const burger = $('#burger');
  function closeMenu() { if (body.classList.contains('menu-open')) { body.classList.remove('menu-open'); lenis && lenis.start(); } }
  burger && burger.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- nav show / hide ---------- */
  const nav = $('#nav'); let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('solid', y > 60);
    if (!body.classList.contains('menu-open')) nav.classList.toggle('hide', y > lastY && y > 600);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- custom cursor ---------- */
  const cur = $('#cur');
  if (fine && hasGsap && cur) {
    const cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    let shown = false;
    addEventListener('mousemove', e => { if (!shown) { gsap.set(cur, { x: e.clientX, y: e.clientY }); gsap.to(cur, { opacity: 1, duration: .3 }); shown = true; } cx(e.clientX); cy(e.clientY); });
    document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.ic-card,.sto,.tr-c')));
    document.addEventListener('mouseleave', () => gsap.to(cur, { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to(cur, { opacity: 1, duration: .3 }));
  }

  /* ---------- loader + hero intro ---------- */
  function heroIn() {
    const tl = gsap.timeline();
    tl.to('.hero-bg img', { scale: 1, duration: 2.4, ease: 'power3.out' }, 0)
      .to('.hero-h .ln>span', { yPercent: 0, duration: 1.3, stagger: .12, ease: 'power4.out' }, .1)
      .to(['.hero .lab', '.hero-p', '.hero-cta'], { opacity: 1, y: 0, duration: 1, stagger: .1, ease: 'power3.out' }, .4)
      .to('.hero-brush', { opacity: 1, scale: 1, rotate: -4, duration: 1.1, ease: 'back.out(1.8)' }, .8)
      .to('.hero-ft>div', { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' }, .6)
      .to('#nav', { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, .3);
    return tl;
  }
  if (hasGsap) {
    gsap.set('.hero-bg img', { scale: 1.22 });
    gsap.set('.hero-h .ln>span', { yPercent: 110 });
    gsap.set(['.hero .lab', '.hero-p', '.hero-cta', '.hero-ft>div'], { opacity: 0, y: 30 });
    gsap.set('.hero-brush', { opacity: 0, scale: .4, rotate: -20 });
    gsap.set('#nav', { y: -40, opacity: 0 });

    const num = $('#ldNum'), bar = $('.ld-bar i'), loader = $('#loader');
    const p = { v: 0 };
    const upd = () => { num.textContent = Math.round(p.v); bar.style.transform = `scaleX(${p.v / 100})`; };
    gsap.to('.ld-logo', { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' });
    gsap.to('.ld-tag', { opacity: 1, duration: 1, delay: .3 });
    gsap.to(p, { v: 88, duration: 1.4, ease: 'power2.out', onUpdate: upd });
    const loaded = new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r); setTimeout(r, 6000); });
    const minTime = new Promise(r => setTimeout(r, 1500));
    Promise.all([loaded, minTime]).then(() => {
      gsap.to(p, { v: 100, duration: .35, ease: 'power1.out', onUpdate: upd, onComplete: () => {
        const t = gsap.timeline({ onComplete: () => { loader.remove(); body.classList.remove('loading'); lenis && lenis.start(); ScrollTrigger.refresh(); } });
        t.to('.ld-in', { opacity: 0, y: -24, duration: .5, ease: 'power2.in' })
          .to('.ld-panel.p1', { yPercent: -100, duration: 1.05, ease: 'power4.inOut' }, '-=.05')
          .to('.ld-panel.p2', { yPercent: 100, duration: 1.05, ease: 'power4.inOut' }, '<')
          .add(heroIn(), '-=.7');
      } });
    });
  }

  if (!hasGsap) return;

  /* ---------- hero scroll parallax ---------- */
  gsap.to('.hero-bg', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-in', { y: -90, opacity: .1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-brush span', { y: -140, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- marquee tilt with scroll ---------- */
  gsap.fromTo('.mq.r1', { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: { trigger: '.marq', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.mq.r2', { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: { trigger: '.marq', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- split word reveals ---------- */
  $$('[data-split]').forEach(el => {
    const w = $$('.wi', el);
    gsap.set(w, { yPercent: 105, y: 0 });
    gsap.to(w, { yPercent: 0, duration: 1.15, stagger: .045, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* ---------- fade-up reveals ---------- */
  ScrollTrigger.batch('[data-rv]', {
    start: 'top 90%', once: true,
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: .09, ease: 'power3.out', overwrite: true })
  });

  /* ---------- image parallax ---------- */
  $$('.px').forEach(el => {
    const img = $('img', el); if (!img) return;
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-speed]').forEach(el => {
    const s = parseFloat(el.dataset.speed) || 0;
    gsap.to(el, { y: () => s * innerHeight, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  gsap.fromTo('.ap-a', { clipPath: 'inset(18% 10% 0% 10% round 220px 220px 28px 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 220px 220px 28px 28px)', ease: 'none', scrollTrigger: { trigger: '.about-pics', start: 'top 95%', end: 'top 35%', scrub: true } });

  /* ---------- counters ---------- */
  $$('.cnt').forEach(el => {
    const to = +el.dataset.to; const from = el.hasAttribute('data-plain') ? to - 27 : 0;
    const o = { v: from }; el.textContent = from;
    gsap.to(o, { v: to, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => el.textContent = Math.round(o.v) });
  });

  const mm = gsap.matchMedia();

  /* ---------- ideas horizontal scroll (desktop) ---------- */
  mm.add('(min-width: 761px)', () => {
    const sec = $('.ideas'), track = $('#ideasTrack'), fill = $('#ideasFill');
    const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: sec, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        start: () => sec.offsetHeight > innerHeight ? 'bottom bottom' : 'top top',
        end: () => '+=' + dist(),
        onUpdate: s => gsap.set(fill, { scaleX: s.progress })
      }
    });
    return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { x: 0 }); };
  });
  mm.add('(max-width: 760px)', () => {
    const t = $$('.ic-card').map(c => gsap.from(c, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
    return () => t.forEach(x => x.kill());
  });

  /* ---------- trade hours steps ---------- */
  const steps = $$('.th-st'), imgs = $$('.th-img'), rows = $$('.lg-row'), tot = $('#lgTot');
  const totals = [0, 6, 10]; const tv = { v: 0 };
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    imgs.forEach((m, k) => { m.classList.toggle('on', k === i); m.classList.toggle('past', k < i); });
    rows.forEach((r, k) => r.classList.toggle('on', k <= i));
    gsap.to(tv, { v: totals[i], duration: .8, ease: 'power2.out', overwrite: true, onUpdate: () => tot.textContent = Math.round(tv.v) + ' hrs' });
  };
  rows[0] && rows[0].classList.add('on');
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: self => self.isActive && setStep(i) }));

  /* ---------- statement scroll highlight ---------- */
  gsap.fromTo('.stm-bg', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.stm', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.sw', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.stm-t', start: 'top 78%', end: 'bottom 42%', scrub: true } });

  /* ---------- trade cab ---------- */
  gsap.fromTo('#cabBig', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.cab', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('#cabPh', { clipPath: 'inset(14% 16% 14% 16% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '#cabPh', start: 'top 92%', end: 'center 55%', scrub: true } });
  gsap.fromTo('#cabPh>img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#cabPh', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.cab-stk span', { scale: 0, rotate: 30, duration: .8, stagger: .12, ease: 'back.out(2)', scrollTrigger: { trigger: '.cab-stk', start: 'top 88%', once: true } });

  /* ---------- reuse hover image ---------- */
  const fl = $('#ruFloat');
  if (fine && fl) {
    const fimg = $('img', fl);
    const fx = gsap.quickTo(fl, 'x', { duration: .6, ease: 'power3' }), fy = gsap.quickTo(fl, 'y', { duration: .6, ease: 'power3' });
    $$('#ruList li').forEach(li => {
      li.addEventListener('mouseenter', () => { fimg.src = li.dataset.img; fl.classList.add('on'); });
      li.addEventListener('mouseleave', () => fl.classList.remove('on'));
      li.addEventListener('mousemove', e => { fx(e.clientX - 150); fy(e.clientY - 240); gsap.to(fl, { rotate: gsap.utils.clamp(-8, 8, e.movementX * .6), duration: .5 }); });
    });
  }

  /* ---------- shop cards first reveal ---------- */
  gsap.set('#mcGrid .mc:not(.hidden)', { opacity: 0, '--y': '60px' });
  ScrollTrigger.create({ trigger: '#mcGrid', start: 'top 88%', once: true, onEnter: () => { if (!mcDone) mcAnim(mcCards.filter(c => !c.classList.contains('hidden'))); } });

  /* ---------- active nav link ---------- */
  $$('.nav-links a').forEach(a => {
    const sec = $(a.getAttribute('href')); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('on', s.isActive) });
  });

  /* ---------- contact form ---------- */
  const pick = $('#pick');
  const setPick = name => $$('button', pick).forEach(b => b.classList.toggle('on', b.textContent === name));
  $$('button', pick).forEach(b => b.addEventListener('click', () => setPick(b.textContent)));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => setPick(a.dataset.pick)));
  const form = $('#ctForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    ['name', 'email'].forEach(n => {
      const i = form.elements[n]; const bad = !i.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('err', bad); if (bad) ok = false;
    });
    if (!ok) return;
    form.classList.add('sent'); form.reset(); setPick('Partner with TWS');
    gsap.from('#ctOk', { opacity: 0, y: 10, duration: .6 });
  });
  $$('#ctForm input').forEach(i => i.addEventListener('input', () => i.classList.remove('err')));

  /* ---------- newsletter ---------- */
  const nl = $('#nl');
  nl.addEventListener('submit', e => {
    e.preventDefault();
    const i = $('input', nl);
    if (!/^\S+@\S+\.\S+$/.test(i.value)) { gsap.fromTo(nl, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; }
    nl.classList.add('done'); i.value = '';
    setTimeout(() => nl.classList.remove('done'), 3000);
  });

  /* ---------- FAQ ---------- */
  $$('.qa').forEach(q => {
    const a = $('.qa-a', q);
    if (q.classList.contains('open')) a.style.height = a.scrollHeight + 'px';
    $('button', q).addEventListener('click', () => {
      const open = q.classList.contains('open');
      $$('.qa').forEach(x => { x.classList.remove('open'); $('.qa-a', x).style.height = 0; });
      if (!open) { q.classList.add('open'); a.style.height = a.scrollHeight + 'px'; }
      setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });
  addEventListener('resize', () => $$('.qa.open .qa-a').forEach(a => a.style.height = a.scrollHeight + 'px'));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
