// Each visit starts at the consultation form; in-page menu links still work.
(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash && !location.hash.startsWith('#quote=')) history.replaceState(history.state, '', location.pathname + location.search);
  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  });
})();
