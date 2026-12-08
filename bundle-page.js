(() => {
  const list = () => (Array.isArray(window.BUNDLE_DISCOUNTS) ? window.BUNDLE_DISCOUNTS : []);

  const cell = (doc, tag, value) => {
    const node = doc.createElement(tag);
    node.textContent = value;
    return node;
  };

  const tableOf = (doc, spec) => {
    const wrap = doc.createElement('div');
    wrap.className = 'bundle-rate-scroll';
    const table = doc.createElement('table');
    table.className = 'bundle-product-table';
    const caption = doc.createElement('caption');
    caption.textContent = spec.caption;
    table.append(caption);
    const head = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    spec.headers.forEach((label) => {
      const th = cell(doc, 'th', label);
      th.scope = 'col';
      headRow.append(th);
    });
    head.append(headRow);
    table.append(head);
    const body = doc.createElement('tbody');
    spec.rows.forEach((row) => {
      const tr = doc.createElement('tr');
      row.forEach((value, index) => {
        const node = cell(doc, index === 0 ? 'th' : 'td', value);
        if (index === 0) node.scope = 'row';
        tr.append(node);
      });
      body.append(tr);
    });
    table.append(body);
    wrap.append(table);
    return wrap;
  };

  const sourceLine = (doc, item) => {
    const line = doc.createElement('p');
    line.className = 'bundle-source';
    if (!item.sourceUrl) return line;
    const link = doc.createElement('a');
    link.href = item.sourceUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.sourceName || '공식 홈페이지';
    const checked = String(item.checked || '').replaceAll('-', '.');
    line.append('출처: ', link, checked ? `, ${checked} 확인` : '');
    return line;
  };

  window.renderBundlePage = (doc, id) => {
    const items = list();
    const item = items.find((entry) => entry && entry.id === id);
    const title = doc.getElementById('bundle-title');
    const carrier = doc.getElementById('bundle-carrier');
    const body = doc.getElementById('bundle-body');
    if (!title || !carrier || !body) return { found: false };
    body.replaceChildren();
    if (!item) {
      title.textContent = '결합상품 안내';
      carrier.textContent = '상품을 고르면 할인 안내를 볼 수 있습니다.';
      const intro = doc.createElement('p');
      intro.className = 'bundle-summary';
      intro.textContent = '요청한 상품을 찾지 못했습니다. 아래 목록에서 다시 선택해 주세요.';
      const menu = doc.createElement('ul');
      menu.className = 'bundle-index';
      items.forEach((entry) => {
        if (!entry || !entry.id) return;
        const li = doc.createElement('li');
        const link = doc.createElement('a');
        link.href = 'bundle.html?id=' + encodeURIComponent(entry.id);
        link.textContent = `${entry.carrier} · ${entry.name}`;
        const mark = doc.createElement('span');
        mark.className = 'bundle-link-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = ' ›';
        link.append(mark);
        li.append(link);
        menu.append(li);
      });
      body.append(intro, menu);
      if (doc.title !== undefined) doc.title = '결합상품 안내 · 마징가텔레콤';
      return { found: false };
    }
    title.textContent = item.name;
    carrier.textContent = item.carrier;
    if (item.summary) {
      const summary = doc.createElement('p');
      summary.className = 'bundle-summary';
      summary.textContent = item.summary;
      body.append(summary);
    }
    if (item.verified && Array.isArray(item.tables) && item.tables.length) {
      if (item.note) {
        const note = doc.createElement('p');
        note.className = 'bundle-discount-note';
        note.textContent = item.note;
        body.append(note);
      }
      item.tables.forEach((spec) => body.append(tableOf(doc, spec)));
      if (item.footnote) {
        const footnote = doc.createElement('p');
        footnote.className = 'bundle-footnote';
        footnote.textContent = item.footnote;
        body.append(footnote);
      }
      body.append(sourceLine(doc, item));
    } else {
      const pending = doc.createElement('p');
      pending.className = 'bundle-pending';
      pending.textContent = '공식 금액 확인 중 – 매장에서 상담';
      body.append(pending);
    }
    if (doc.title !== undefined) doc.title = item.name + ' · 마징가텔레콤';
    return { found: true, id: item.id };
  };

  const boot = () => {
    if (!document.getElementById('bundle-body')) return;
    const id = new URLSearchParams(location.search).get('id') || '';
    window.renderBundlePage(document, id);
    const back = document.getElementById('bundle-back');
    if (!back) return;
    back.addEventListener('click', (event) => {
      event.preventDefault();
      const stayOpen = () => {
        if (!window.closed) location.href = 'index.html';
      };
      if (window.opener) {
        window.close();
        setTimeout(stayOpen, 200);
        return;
      }
      // rel=noopener clears window.opener on a target=_blank tab, same as a direct visit.
      // Try to close anyway. If the browser keeps the tab, open the quote page here.
      window.close();
      setTimeout(stayOpen, 200);
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
