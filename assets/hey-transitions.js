/* HEY! page motion system: graceful navigation + subtle reveal effects */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  // Add a soft entrance to page content without hiding it if JS is unavailable.
  document.documentElement.classList.add('hey-motion-ready');

  // Reveal sections as they enter the viewport; content remains visible by default.
  const revealTargets = document.querySelectorAll('main section, main .card, main .content-card, main .contact-card, main .event-card, main .program-card');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('hey-in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach((el, i) => {
      el.classList.add('hey-reveal');
      el.style.setProperty('--hey-reveal-delay', Math.min(i % 4, 3) * 65 + 'ms');
      observer.observe(el);
    });
  }

  // A short branded transition for same-site page navigation.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname ||
        url.hash && url.pathname === location.pathname) return;
    if (link.closest('[data-no-page-transition]')) return;
    event.preventDefault();
    document.documentElement.classList.add('hey-leaving');
    window.setTimeout(() => { location.href = url.href; }, 230);
  });
})();