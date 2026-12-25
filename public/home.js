(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  $$('button.close').forEach(b => { b.onclick = () => { const box = b.closest('details'); box.open = false; box.scrollIntoView({ block: 'nearest' }); }; });
  const more = $('.ab .more-row');
  if (more) more.onclick = () => { const ab = more.closest('.ab'); $('div.hide', ab).classList.remove('hide'); ab.classList.add('open'); more.classList.add('hide'); $$('a.go.hide', ab).forEach(a => a.classList.remove('hide')); };
  $$('.tours .flagship details').forEach(d => d.addEventListener('toggle', () => { if (d.open) d.closest('.flagship').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
  const faq = $('.faq-more');
  if (faq) faq.onclick = () => { $$('.faq-item').forEach(i => i.classList.remove('hide')); faq.remove(); };
  const since = new WeakMap(), wrap = c => c.closest('.rcard, .faq-item');
  document.addEventListener('toggle', e => { if (e.target.open) since.set(e.target, Date.now()); }, true);
  document.addEventListener('change', e => { if (e.target.checked && wrap(e.target)) since.set(wrap(e.target), Date.now()); }, true);
  const open = () => [
    ...$$('details').filter(x => x.open).map(x => [x, () => { x.open = false; }]),
    ...$$('.rcard input:checked, .faq-item input:checked').map(c => [wrap(c), () => { c.checked = false; }])
  ];
  let timer;
  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => open().forEach(([box, shut]) => {
      const r = box.getBoundingClientRect();
      const seen = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      if (seen || Date.now() - (since.get(box) || 0) < 1200) return;
      const above = r.bottom <= 0, before = box.offsetHeight, y = scrollY;
      shut();
      if (above && !CSS.supports('overflow-anchor', 'auto')) scrollTo({ top: y - (before - box.offsetHeight), behavior: 'instant' });
    }), 200);
  }, { passive: true, capture: true });
  const align = () => $$('.tours .flagship-row').forEach(row => {
    const cards = $$('.flagship', row), parts = ['.flag-name', '.hooks', '.price'], lines = {};
    cards.forEach(c => parts.forEach(sel => { const n = $(sel, c); if (n) n.style.minHeight = ''; }));
    cards.forEach(c => (lines[c.offsetTop] = lines[c.offsetTop] || []).push(c));
    Object.values(lines).forEach(set => parts.forEach(sel => {
      const ns = set.map(c => $(sel, c)).filter(Boolean), h = Math.max(...ns.map(n => n.offsetHeight));
      ns.forEach(n => { n.style.minHeight = h + 'px'; });
    }));
  });
  $$('.tstrip-track').forEach(track => {
    const box = document.createElement('div'); box.className = 'strip-wrap'; track.before(box); box.append(track);
    const go = document.createElement('button'); go.type = 'button'; go.className = 'strip-go'; box.append(go);
    const end = () => track.scrollLeft >= track.scrollWidth - track.clientWidth - 8;
    const fit = () => { go.hidden = track.scrollWidth <= track.clientWidth + 8; go.textContent = end() ? '\u2190' : '\u2192'; go.setAttribute('aria-label', end() ? 'Back to the first photo' : 'See more photos'); };
    go.onclick = () => end() ? track.scrollTo({ left: 0, behavior: 'smooth' }) : track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' });
    track.addEventListener('scroll', fit, { passive: true }); addEventListener('resize', fit); addEventListener('load', fit); fit();
  });
  align(); addEventListener('load', align); addEventListener('resize', align); document.fonts.ready.then(align);
  document.addEventListener('toggle', align, true);
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, i) => {
      const n = e.target, wait = Math.min(i, 3) * 40;
      seen.unobserve(n); n.style.setProperty('--d', wait + 'ms'); n.classList.add('popped');
      setTimeout(() => n.classList.remove('pop', 'popped'), wait + 350);
    }), { threshold: 0 });
    $$('.who-lead, .want, .who .go, .ab .snap, .ab .fact, .tu .who-h, .joke, .life-h, .panel, .flagship, .gr .gr-over, .trip, .gd .postcard, .ex .big').forEach(n => { n.classList.remove('reveal'); n.classList.add('pop'); seen.observe(n); });
  }
  const hl = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach(e => { hl.unobserve(e.target); e.target.classList.add('lit'); }), { threshold: 0.6 });
  $$('.who-lead').forEach(n => hl.observe(n));
})();

(function(){var n=document.querySelector('nav');if(!n)return;function h(){document.documentElement.style.setProperty('--navh',n.offsetHeight+'px')}h();addEventListener('resize',h);addEventListener('load',h)})();
