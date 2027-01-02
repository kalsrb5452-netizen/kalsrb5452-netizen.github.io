// 통신사별 제휴카드 안내(손님 출력용). partner-card-info.html?c=skt|kt|lgu
// 목록·기준 월은 partner-cards/list.js 한 곳에서만 관리합니다.
(() => {
  const list = window.partnerCardList;
  const pagesEl = document.getElementById('pc-pages');
  const titleEl = document.getElementById('pc-title');
  const metaEl = document.getElementById('pc-meta');
  const tabsEl = document.getElementById('pc-tabs');
  const printBtn = document.getElementById('pc-print');
  const closeBtn = document.getElementById('pc-close');
  const id = new URLSearchParams(location.search).get('c');
  const carrier = list && list.carriers.find(c => c.id === id);

  if (list) {
    tabsEl.innerHTML = list.carriers.map(c =>
      '<a href="?c=' + c.id + '"' + (carrier && c.id === carrier.id ? ' aria-current="page"' : '') + '>' + c.label + '</a>').join('');
  }
  closeBtn.addEventListener('click', () => {
    window.close();
    setTimeout(() => { location.href = 'index.html'; }, 300);
  });

  if (!carrier) {
    titleEl.textContent = '제휴카드 안내';
    metaEl.textContent = '통신사를 골라 주세요.';
    printBtn.hidden = true;
    pagesEl.innerHTML = '<p class="pc-empty">위에서 SKT · KT · LG U+ 중 하나를 누르면 제휴카드 안내가 열립니다.</p>';
    return;
  }

  document.title = carrier.label + ' 제휴카드 안내 ' + list.month + ' · 마징가텔레콤';
  titleEl.textContent = carrier.title;
  metaEl.textContent = list.month + ' 기준 · 자료 버전 ' + carrier.version + ' (' + carrier.asOf + ' 기준) · 총 ' + carrier.pages + '쪽 · A4';
  for (let n = 1; n <= carrier.pages; n += 1) {
    const sheet = document.createElement('figure');
    sheet.className = 'pc-sheet';
    sheet.dataset.page = String(n);
    const img = document.createElement('img');
    img.src = 'partner-cards/' + list.folder + '/' + carrier.id + '-' + n + '.jpg' + (carrier.imageVersion ? '?v=' + carrier.imageVersion : '');
    img.alt = carrier.label + ' 제휴카드 안내 ' + n + '/' + carrier.pages + '쪽 (' + list.month + ' 기준)';
    img.decoding = 'async';
    const cap = document.createElement('figcaption');
    cap.textContent = carrier.label + ' · ' + n + ' / ' + carrier.pages + '쪽';
    const page = document.createElement('div');
    page.className = 'pc-page';
    page.append(img);
    sheet.append(page, cap);
    pagesEl.append(sheet);
  }

  // 모든 쪽 이미지가 다 받아진 뒤에 인쇄창을 연다(빈 쪽 방지).
  printBtn.addEventListener('click', async () => {
    printBtn.disabled = true;
    const old = printBtn.textContent;
    printBtn.textContent = '이미지 준비 중…';
    const imgs = [...pagesEl.querySelectorAll('img')];
    await Promise.all(imgs.map(i => i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })));
    printBtn.textContent = old;
    printBtn.disabled = false;
    window.print();
  });
  window.__partnerCardReady = Promise.all([...pagesEl.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve()));
})();
