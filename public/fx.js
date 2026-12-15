(function(){
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const split = h => {
    const label = h.innerText.replace(/\s+/g, ' ').trim();
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return walk(n);
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const out = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) return out.append(word);
        const w = document.createElement('span'); w.className = 'lw'; w.setAttribute('aria-hidden', 'true');
        [...word].forEach(c => { const l = document.createElement('span'); l.className = 'lt'; l.style.setProperty('--i', i++); l.textContent = c; w.append(l); });
        out.append(w);
      });
      n.replaceWith(out);
    });
    h.setAttribute('aria-label', label);
    h.classList.remove('reveal', 'pop');
    walk(h);
  };
  const io = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach(e => { io.unobserve(e.target); e.target.classList.add('lit'); }), { threshold: 0 });
  const run = () => document.querySelectorAll('h2, .who-h').forEach(h => { if (h.querySelector('.lt') || h.closest('nav, footer, .rcard, header, .ex')) return; split(h); io.observe(h); });
  run();
})();
