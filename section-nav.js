// Highlights the section currently in view. CSS cannot see scroll position.
(() => {
  const nav = document.querySelector('nav.quote-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter((section) => section && section.id);
  if (!sections.length) return;
  const byId = new Map(links.filter((link) => link.getAttribute('href').startsWith('#')).map((link) => [link.getAttribute('href').slice(1), link]));
  let current = '';
  const mark = (id) => {
    if (id === current) return;
    current = id;
    byId.forEach((link, key) => {
      const on = key === id;
      link.classList.toggle('is-current', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const link = id && byId.get(id);
    if (link && nav.scrollWidth > nav.clientWidth + 8) {
      const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
      nav.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  };
  const pick = () => {
    const top = window.innerHeight * 0.22;
    const bottom = window.innerHeight * 0.55;
    const hit = sections.find((section) => {
      const box = section.getBoundingClientRect();
      return box.top < bottom && box.bottom > top;
    });
    mark(hit ? hit.id : '');
  };
  let frame = 0;
  const onScroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; pick(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  pick();
})();
