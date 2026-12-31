/* Clinic site motion layer. Every page is complete without this file. */
(() => {
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Mark the current page in the navigation
  const norm = p => p.replace(/index\.html$/, '').replace(/\.html$/, '');
  const here = norm(location.pathname);
  all('.quick-nav a').forEach(a => {
    if (norm(new URL(a.href).pathname) === here) a.setAttribute('aria-current', 'page');
  });

  // 2. Homepage only: collapse the administrative questions (address, price, services).
  //    Article FAQs stay open on purpose, because they can carry medical warnings.
  if (document.querySelector('link[rel=canonical][href="https://ahmedarafaclinic.com/"]')) {
    const start = all('h2').find(h => h.textContent.trim() === 'أسئلة متكررة');
    for (let h3 = start?.nextElementSibling; h3?.tagName === 'H3';) {
      const box = document.createElement('details');
      const summary = document.createElement('summary');
      box.className = 'm-faq';
      h3.before(box);
      let answer = box.nextElementSibling.nextElementSibling;
      summary.append(h3);
      box.append(summary);
      while (answer?.tagName === 'P') {
        const next = answer.nextElementSibling;
        box.append(answer);
        answer = next;
      }
      h3 = answer;
    }
    // Printing shows every answer, then restores what was closed
    let closed = [];
    addEventListener('beforeprint', () => {
      closed = all('.m-faq:not([open])');
      closed.forEach(d => { d.open = true; });
    });
    addEventListener('afterprint', () => closed.forEach(d => { d.open = false; }));
  }

  // 3. Reading progress, only on articles longer than about three screens
  if (document.querySelector('main') && document.documentElement.scrollHeight > innerHeight * 3) {
    const bar = document.createElement('div');
    bar.className = 'm-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
  }

  // 4. Videos, tables and photos rise 8px the first time they enter the screen.
  //    Nothing is hidden beforehand, so a script failure can never hide content.
  if ('IntersectionObserver' in window) {
    const seen = new WeakSet();
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const first = !seen.has(e.target);
      seen.add(e.target);
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (first || reduced.matches) return;       // already on screen at load
      e.target.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }));
    all('.video, table, .cred-photo').forEach(el => io.observe(el));
  }
})();
