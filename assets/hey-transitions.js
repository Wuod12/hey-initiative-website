/* HEY! signature motion system: subtle, quick and accessible. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A slim reading-progress line adds polish without taking up layout space.
  const progress = document.createElement('div');
  progress.className = 'hey-reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    progress.style.transform = 'scaleX(' + (value / 100) + ')';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  if (reduceMotion) return;

  document.documentElement.classList.add('hey-motion-ready');

  // Reveal content gently as it enters view; never leave content hidden.
  const revealTargets = document.querySelectorAll(
    'main section, main .card, main .content-card, main .contact-card, main .event-card, main .program-card'
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('hey-in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });

    revealTargets.forEach((el, i) => {
      el.classList.add('hey-reveal');
      el.style.setProperty('--hey-reveal-delay', Math.min(i % 3, 2) * 55 + 'ms');
      observer.observe(el);
    });
  }

  // Smooth same-site navigation, while leaving forms, downloads and new tabs alone.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === '_blank' || link.hasAttribute('download') ||
        link.hasAttribute('data-no-page-transition') ||
        link.closest('form,[data-no-page-transition]')) return;

    let url;
    try { url = new URL(link.href, window.location.href); } catch { return; }
    if (url.origin !== window.location.origin ||
        url.pathname === window.location.pathname ||
        (url.hash && url.pathname === window.location.pathname)) return;

    event.preventDefault();
    document.documentElement.classList.add('hey-leaving');
    window.setTimeout(() => { window.location.assign(url.href); }, 170);
  });
})();
