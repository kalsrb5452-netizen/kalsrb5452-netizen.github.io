(() => {
  const items = Array.isArray(window.BUNDLE_DISCOUNTS) ? window.BUNDLE_DISCOUNTS : [];
  const byLength = items.slice().sort((a, b) => b.name.length - a.name.length);

  const linkProducts = () => {
    document.querySelectorAll('.bundle-catalog dt').forEach((dt) => {
      if (dt.querySelector('.bundle-product-link')) return;
      const label = dt.textContent.replace(/\s+/g, ' ').trim();
      const item = byLength.find((entry) => entry.id && label.startsWith(entry.name));
      if (!item) return;
      const nameNode = [...dt.childNodes].find((node) => node.nodeType === 3 && node.textContent.trim());
      if (!nameNode) return;
      const link = document.createElement('a');
      link.className = 'bundle-product-link';
      link.href = 'bundle.html?id=' + encodeURIComponent(item.id);
      link.target = '_blank';
      link.rel = 'noopener';
      link.append(item.name);
      const mark = document.createElement('span');
      mark.className = 'bundle-link-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = ' ›';
      link.append(mark);
      nameNode.replaceWith(link);
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', linkProducts);
  else linkProducts();
})();
