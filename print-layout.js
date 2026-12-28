// Prepare measured A4 sheets before opening the browser's print dialog.
(() => {
  const PAGE_WIDTH = 178; // mm: stays inside A4 with ~15 mm sides, even if the browser margin is none or default
  const PAGE_HEIGHT = 262; // mm: room for the date line and browser rounding
  const MIN_ZOOM = 0.9;
  const cssForPrint = doc => Array.from(doc.styleSheets).flatMap(sheet => {
    try {
      return Array.from(sheet.cssRules).filter(rule => rule.type === 4 && /\bprint\b/.test(rule.conditionText)).map(rule => Array.from(rule.cssRules).map(child => child.cssText).join('\n'));
    } catch { return []; }
  }).join('\n');
  const headingTag = el => /^H[1-6]$/.test(el?.tagName || '');
  function burst(node) {
    if (node.matches?.('.comparison-family-guide')) {
      const members = Array.from(node.querySelectorAll(':scope > .comparison-family-member'));
      if (!members.length) return [node.cloneNode(true)];
      return members.map((member, i) => {
        const group = node.cloneNode(false);
        if (i === 0) Array.from(node.children).filter(el => !el.matches('.comparison-family-member')).forEach(el => group.append(el.cloneNode(true)));
        group.append(member.cloneNode(true));
        return group;
      });
    }
    // 고객안내서 제휴카드 안내(2026-12-21) 및 완납 고객제안서 할부 전환 안내(2026-12-26): 별도 페이지 통째로 둔다.
    if (node.matches?.('.partner-card-guide, .proposal-installment-guide')) return [node.cloneNode(true)];
    if (node.matches?.('.pv-expanded, .pv-details')) {
      const pieces = [];
      let title = null;
      for (const kid of node.children) {
        if (headingTag(kid)) { title = kid; continue; }
        burst(kid).forEach((piece, index) => {
          if (index === 0 && title) {
            const wrap = node.ownerDocument.createElement('div');
            wrap.className = 'print-piece';
            wrap.append(title.cloneNode(true), piece);
            title = null;
            pieces.push(wrap);
          } else pieces.push(piece);
        });
      }
      if (title) pieces.push(title.cloneNode(true));
      return pieces.length ? pieces : [node.cloneNode(true)];
    }
    // 2026-12-28 사장님 지적 '부가서비스 짤린다': 고객제안서의 회선별 보험·부가서비스는 항목별로 쪼개지 않고 통째로 둔다.
    if (node.matches?.('.pv-addon-section') && node.closest?.('.pv-proposal')) return [node.cloneNode(true)];
    if (node.matches?.('section, .pv-section, .pv-addon-section')) {
      const kids = Array.from(node.children);
      const rows = kids.filter(el => el.matches('.pv-family-device, .pv-plan, .pv-addon-card, .pv-dates > div'));
      if (rows.length < 2 && kids.length < 4) return [node.cloneNode(true)];
      const pieces = [];
      let buf = [];
      const flush = () => {
        if (!buf.length) return;
        const wrap = node.ownerDocument.createElement('div');
        wrap.className = node.className + ' print-piece';
        buf.forEach(el => wrap.append(el.cloneNode(true)));
        pieces.push(wrap);
        buf = [];
      };
      for (const kid of kids) {
        if (kid.matches('.pv-family-device, .pv-plan, .pv-addon-card')) {
          const held = buf.filter(el => headingTag(el));
          if (buf.some(el => !headingTag(el))) flush();
          buf = held.length ? held.map(el => el) : buf;
          buf.push(kid);
          flush();
        } else buf.push(kid);
      }
      flush();
      return pieces.length ? pieces : [node.cloneNode(true)];
    }
    return [node.cloneNode(true)];
  }
  function units(page) {
    const result = [];
    for (const child of page.children) result.push(...burst(child));
    const tail = result.at(-1);
    const tailIdx = tail?.matches?.('.pv-footer')
      ? result.length - 1
      : (tail?.matches?.('.proposal-installment-guide') && result.at(-2)?.matches?.('.pv-footer') ? result.length - 2 : -1);
    if (tailIdx > 0) {
      const wrap = page.ownerDocument.createElement('div');
      wrap.className = 'print-tail';
      wrap.append(result[tailIdx - 1], result[tailIdx]);
      result.splice(tailIdx - 1, 2, wrap);
    }
    // A store banner and page title stay together, with the first content block.
    if (result[0]?.matches('.quote-store-banner') && result[1]?.matches('.quote-heading')) {
      const group = page.ownerDocument.createElement('div');
      group.className = 'print-page-intro';
      group.append(...result.splice(0, Math.min(3, result.length)));
      result.unshift(group);
    }
    return result;
  }
  // 고객제안서(2026-12-19 사장님 지시): '기기값과 받으실 지원금'+보험·부가서비스 유지 조건, '처음 쓰는 요금제와 유지 후 요금제'를
  // 각각 한 묶음으로 두어 한 장에 들어가면 페이지 사이에서 나뉘지 않게 한다. 묶음이 한 장보다 크면 기존 방식대로 나눈다.
  function proposalGroups(result, page) {
    const doc = page.ownerDocument;
    const headText = el => (el.matches?.('h3') ? el : el.querySelector?.(':scope > h3'))?.textContent?.trim() || '';
    const isAddon = el => !!el.matches?.('.pv-addon-section') || !!el.querySelector?.('.pv-addon-card, .pv-addon-empty') || /보험·부가서비스$/.test(headText(el));
    const wrap = (from, to, name) => {
      const group = doc.createElement('div');
      group.className = 'print-keep ' + name;
      group.append(...result.slice(from, to + 1));
      result.splice(from, to - from + 1, group);
    };
    // 2026-12-19 19:52 순서: 기기값과 받으실 지원금 → 처음 쓰는 요금제와 유지 후 요금제 → 보험·부가서비스.
    // 기기값 묶음은 기기값 부분만, 요금제 묶음은 요금제 부분만 한 쪽에서 나뉘지 않게 한다.
    const isDevicePart = el => !!el.querySelector?.('.pv-family-device, .pv-device-total') || !!el.matches?.('.pv-family-device');
    const dev = result.findIndex(el => headText(el) === '기기값과 받으실 지원금');
    if (dev >= 0) {
      let end = dev;
      for (let j = dev + 1; j < result.length && isDevicePart(result[j]) && !headText(result[j]); j++) end = j;
      if (end > dev) wrap(dev, end, 'print-keep-device');
    }
    const plan = result.findIndex(el => headText(el) === '처음 쓰는 요금제와 유지 후 요금제');
    if (plan >= 0) {
      let end = plan;
      for (let j = plan + 1; j < result.length; j++) {
        const el = result[j];
        if (!isAddon(el) && (el.querySelector?.('.pv-plan') || el.matches?.('.pv-plan'))) end = j; else break;
      }
      if (end > plan) wrap(plan, end, 'print-keep-plan');
    }
    // 2026-12-19 20:03 사장님 지시: '기간별 실제 월 납부액'(제목 + 표 + 하단 안내)은 한 장에 들어가면
    // 앞 장 끝에 1~2줄만 걸치지 않고 통째로 한 장에 둔다. 한 장보다 크면 기존 방식으로 나눈다.
    const pay = result.findIndex(el => /기간별 실제 월 납부액$/.test(headText(el)));
    if (pay >= 0) {
      let end = pay;
      for (let j = pay + 1; j < result.length; j++) {
        const el = result[j];
        if (!headText(el) && (el.querySelector?.('.pv-payment-stages') || el.matches?.('.pv-payment-stages'))) end = j; else break;
      }
      wrap(pay, end, 'print-keep-payment');
    }
    // 2026-12-28 17:22 사장님 지적 '이거봐라 부가서비스 짤린다' / '안짤리게 나올 수 있게 좀 해봐라':
    // 고객제안서 회선별 '보험·부가서비스'(제목 + 모든 항목 + 하단 안내 문구)는 한 장에 들어가면 페이지 사이에서 나뉘지 않게 한 묶음으로 둔다.
    // 묶음이 한 장보다 크면 기존 방식대로 나눈다.
    if (page.matches?.('.pv-proposal')) {
      for (let i = 0; i < result.length; i++) {
        if (result[i].matches?.('.pv-addon-section')) wrap(i, i, 'print-keep-addon');
      }
    }
    return result;
  }
  async function prepare(mode) {
    const source = document.getElementById(mode === 'comparison' ? 'switch-paper' : mode === 'proposal' ? 'proposal-paper' : 'paper');
    if (!source?.querySelector('.quote-page')) throw new Error('인쇄할 안내서가 없습니다.');
    await document.fonts?.ready;
    document.getElementById('quote-print-frame')?.remove();
    const frame = document.createElement('iframe');
    frame.id = 'quote-print-frame';
    frame.title = 'A4 자동 편집 인쇄';
    frame.style.cssText = 'position:fixed;left:-12000px;top:0;width:794px;height:1123px;border:0';
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>마징가텔레콤 · 고객 안내</title></head><body><main></main></body></html>');
    doc.close();
    const base = doc.createElement('base'); base.href = location.href; doc.head.append(base);
    const loaded = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(original => new Promise((resolve, reject) => {
      const link = doc.createElement('link'); link.rel = 'stylesheet'; link.href = original.href;
      link.onload = resolve; link.onerror = () => reject(new Error('인쇄 스타일을 불러오지 못했습니다.'));
      doc.head.append(link);
    }));
    await Promise.all(loaded);
    // 화면 전용(@media screen) 규칙은 실제 인쇄에는 적용되지 않으므로, 쪽 높이를 재기 전에 빼서 측정과 인쇄 결과를 같게 한다.
    Array.from(doc.styleSheets).forEach(sheet => {
      try {
        for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
          const rule = sheet.cssRules[i];
          if (rule.type === 4 && /\bscreen\b/.test(rule.conditionText) && !/\bprint\b/.test(rule.conditionText)) sheet.deleteRule(i);
        }
      } catch {}
    });
    await doc.fonts?.ready;
    doc.body.className = mode === 'comparison' ? 'print-switch-mode' : '';
    const style = doc.createElement('style');
    style.textContent = cssForPrint(doc) + `
      html,body{margin:0!important;padding:0!important;background:white!important;width:${PAGE_WIDTH}mm!important}
      body>main{display:block!important}main{width:${PAGE_WIDTH}mm!important;max-width:none!important;margin:0!important;padding:0!important}
      main>section,#paper,#switch-paper,#proposal-paper{display:block!important;border:0!important;margin:0!important;padding:0!important;background:white!important}
      .print-sheet{position:relative;width:${PAGE_WIDTH}mm!important;height:${PAGE_HEIGHT}mm!important;box-sizing:border-box!important;margin:0!important;padding:0 4mm 8mm!important;border:0!important;border-radius:0!important;overflow:visible!important;break-before:auto!important;break-after:page!important;page-break-before:auto!important;page-break-after:always!important}
      .print-sheet:last-child{break-after:auto!important;page-break-after:auto!important}
      .print-sheet-inner{display:flow-root;width:100%;transform-origin:top left}
      .print-page-number{position:absolute;left:4mm;right:4mm;bottom:2mm;display:flex;justify-content:space-between;gap:8pt;align-items:baseline;font:8pt "Malgun Gothic",sans-serif;color:#111}
      .print-sheet .scroll{overflow:visible!important;min-width:0!important}
      .print-sheet table{min-width:0!important;width:100%!important}
      .print-sheet .purchase-required{margin-top:0!important}
      .print-sheet .purchase-required li{padding:7px 2px}
      .print-sheet .purchase-required li p{font-size:9.5pt;line-height:1.45}
      @page{size:A4 portrait;margin:14mm}
      .print-sheet,.print-sheet *{box-sizing:border-box}
      .print-sheet .pv-document-head,.print-sheet .pv-document-aside,.print-sheet .pv-device-total,.print-sheet table,.print-sheet .price-asof{max-width:100%}
      .print-sheet .pv-document-head a{font-size:11pt}
      /* 2026-12-28 사장님 지적 '부가서비스 짤린다': 고객제안서 보험·부가서비스 줄 간격만 조금 줄여(글자 크기 그대로)
         회선별 보험·부가서비스 묶음이 앞 장 남은 자리나 한 장 안에 통째로 들어가게 한다. */
      .print-sheet.pv-proposal .pv-addon-section > h3{margin-bottom:5px!important}
      .print-sheet.pv-proposal .pv-addon-card{margin:2px 0!important;padding:3px 0!important}
      .print-sheet.pv-proposal .pv-addon-benefit{margin:3px 0!important}
      .print-sheet.pv-proposal .pv-addon-costline{margin-top:2pt!important}
      .print-sheet.pv-proposal .pv-addon-section > .pv-note{margin:4px 0 0!important}
    `;
    doc.head.append(style);
    const section = doc.createElement('section'); section.id = mode === 'comparison' ? 'switch-comparison' : 'quote';
    const root = doc.createElement('article'); root.id = source.id;
    section.append(root); doc.querySelector('main').append(section);
    let current, inner, maxHeight;
    const newSheet = classes => {
      current = doc.createElement('div'); current.className = classes + ' print-sheet';
      inner = doc.createElement('div'); inner.className = 'print-sheet-inner';
      current.append(inner); root.append(current);
      maxHeight = current.clientHeight - parseFloat(frame.contentWindow.getComputedStyle(current).paddingBottom);
    };
    const fits = () => inner.getBoundingClientRect().height <= maxHeight - 2;
    const fitSingle = () => {
      const height = inner.getBoundingClientRect().height;
      if (height <= maxHeight - 2) return;
      const zoom = Math.max(MIN_ZOOM, Math.min(1, (maxHeight - 4) / height));
      inner.style.zoom = String(zoom);
      current.dataset.scaled = inner.style.zoom;
    };
    const oneTable = block => {
      const tables = block.querySelectorAll?.('table') || [];
      if (tables.length !== 1) return null;
      const body = tables[0].querySelector('tbody');
      return body && body.children.length > 1 ? body : null;
    };
    const place = (block, classes, depth = 0) => {
      inner.append(block);
      if (fits()) return;
      block.remove();
      if (block.matches?.('.print-keep')) {
        if (inner.children.length) {
          // 묶음이 빈 장 하나에도 들어가지 않으면 지금 장에서 이어서 기존 방식으로 나눈다(제목만 남는 빈 장 방지).
          inner.append(block);
          const fitsEmpty = block.getBoundingClientRect().height <= maxHeight - 2;
          block.remove();
          if (fitsEmpty) {
            newSheet(classes);
            inner.append(block);
            return;
          }
        }
        for (const kid of Array.from(block.children)) place(kid, classes, depth + 1);
        return;
      }
      const body = depth < 8 ? oneTable(block) : null;
      const kids = depth < 8 && block.children ? Array.from(block.children) : [];
      const canBurst = kids.length > 1 && kids.some(el => el.matches?.('.pv-family-device, .pv-plan, .pv-section, .pv-addon-section, .pv-addon-card, .print-piece, section'));
      if (body) {
        const rows = Array.from(body.children);
        let chunk, tbody;
        const begin = () => {
          chunk = doc.importNode(block, true);
          tbody = chunk.querySelector('tbody');
          tbody.replaceChildren();
          inner.append(chunk);
        };
        begin();
        for (const row of rows) {
          const copied = doc.importNode(row, true);
          tbody.append(copied);
          if (fits()) continue;
          copied.remove();
          if (!tbody.children.length) {
            chunk.remove();
            if (inner.children.length) newSheet(classes);
            begin();
            tbody.append(copied);
            if (!fits()) fitSingle();
          } else {
            newSheet(classes);
            begin();
            tbody.append(copied);
            if (!fits()) fitSingle();
          }
        }
        if (chunk && !tbody.children.length) chunk.remove();
        return;
      }
      if (canBurst) {
        let title = null;
        for (const kid of kids) {
          if (headingTag(kid)) { title = kid; continue; }
          const piece = doc.createElement('div');
          piece.className = 'print-piece';
          if (title) { piece.append(title.cloneNode(true)); title = null; }
          piece.append(kid.cloneNode(true));
          place(piece, classes, depth + 1);
        }
        if (title) place(title.cloneNode(true), classes, depth + 1);
        return;
      }
      if (inner.children.length) {
        newSheet(classes);
        place(block, classes, 8);
        return;
      }
      inner.append(block);
      fitSingle();
    };
    for (const logical of source.querySelectorAll(':scope > .quote-page')) {
      const classes = logical.className;
      newSheet(classes);
      let blocks = mode === 'proposal' && logical.dataset.fitOnePage === 'true' ? [logical.cloneNode(true)] : units(logical);
      // 2026-12-21 13:38 사장님 지시: 고객안내서도 제안서와 같은 순서(요금제 → 보험·부가서비스 → 기간별 실제 월 납부액)로 바뀌어, 같은 묶음 규칙을 적용한다.
      if (logical.matches('.pv-proposal') || (mode === 'customer' && logical.matches('.pv-document'))) blocks = proposalGroups(blocks, logical);
      // 고객안내서 '가입 상품과 할인 내역 자세히 보기' 제목·설명은 바로 뒤 첫 요금 내역 표와 떨어지지 않게 묶는다(제목만 앞 장 끝에 남는 것 방지).
      if (mode === 'customer') {
        const at = blocks.findIndex(el => ((el.matches?.('h3') ? el : el.querySelector?.(':scope > h3'))?.textContent?.trim() || '') === '가입 상품과 할인 내역 자세히 보기');
        if (at >= 0 && blocks[at + 1]?.matches?.('.component-period')) {
          const group = logical.ownerDocument.createElement('div');
          group.className = 'print-keep print-keep-detail';
          group.append(...blocks.slice(at, at + 2));
          blocks.splice(at, 2, group);
        }
      }
      for (const original of blocks) {
        const block = doc.importNode(original, true);
        // 고객안내서 제휴카드 안내는 카드마다 새 쪽에서 시작한다.
        if (block.matches?.('.partner-card-guide')) {
          if (inner.children.length) newSheet(classes);
          inner.append(block);
          current.dataset.kind = 'partner-card-guide';
          if (!fits()) fitSingle();
          continue;
        }
        // 완납 고객제안서 할부 전환 월요금 비교는 맨 끝 별도 쪽에서 시작한다(2026-12-26 사장님 지시).
        if (block.matches?.('.proposal-installment-guide')) {
          if (inner.children.length) newSheet(classes);
          inner.append(block);
          current.dataset.kind = 'proposal-installment-guide';
          if (!fits()) fitSingle();
          continue;
        }
        if (block.matches?.('.purchase-required')) {
          if (inner.children.length) newSheet(classes);
          const banner = source.querySelector('.quote-store-banner');
          if (banner) inner.append(doc.importNode(banner, true));
          inner.append(block);
          fitSingle();
          // 최소 축소(0.9)로도 한 장을 넘으면 마지막 항목부터 다음 장 '이어서' 목록으로 넘긴다(쪽 아래 표시와 겹침 방지).
          const list = block.querySelector(':scope > ol');
          const overflowItems = [];
          while (list && list.children.length > 1 && inner.getBoundingClientRect().height > maxHeight - 2) {
            overflowItems.unshift(list.lastElementChild);
            list.lastElementChild.remove();
            inner.style.zoom = '';
            delete current.dataset.scaled;
            fitSingle();
          }
          current.dataset.kind = 'required-notice';
          newSheet(classes);
          if (overflowItems.length) {
            const rest = block.cloneNode(false);
            const heading = block.querySelector(':scope > .purchase-required-heading')?.cloneNode(true);
            if (heading?.querySelector('h4')) heading.querySelector('h4').textContent += ' (이어서)';
            const restList = doc.createElement('ol');
            restList.start = list.children.length + 1;
            overflowItems.forEach(item => restList.append(item));
            if (heading) rest.append(heading);
            rest.append(restList);
            const contact = block.querySelector(':scope > .purchase-contact');
            if (contact) rest.append(contact);
            inner.append(rest);
            fitSingle();
          }
          continue;
        }
        place(block, classes);
      }
      if (!inner.children.length) current.remove();
    }
    const sheetLimit = sheet => sheet.clientHeight - parseFloat(frame.contentWindow.getComputedStyle(sheet).paddingBottom);
    const innerOf = sheet => sheet.querySelector('.print-sheet-inner');
    const naturalHeight = el => {
      const zoom = el.style.zoom;
      el.style.zoom = '1';
      const height = el.getBoundingClientRect().height;
      el.style.zoom = zoom;
      return height;
    };
    for (let pass = 0; pass < 6; pass++) {
      const sheets = Array.from(root.querySelectorAll('.print-sheet'));
      let changed = false;
      for (let i = 1; i < sheets.length; i++) {
        const sheet = sheets[i];
        const prev = sheets[i - 1];
        const lockedSheet = el => el.dataset.kind === 'required-notice' || el.dataset.kind === 'partner-card-guide' || el.dataset.kind === 'proposal-installment-guide';
        if (lockedSheet(sheet) || lockedSheet(prev)) continue;
        const limit = sheetLimit(sheet);
        const box = innerOf(sheet);
        const prevBox = innerOf(prev);
        const height = naturalHeight(box);
        if (height <= 0 || height >= limit * 0.46) continue;
        const nodes = Array.from(box.childNodes);
        const savedZoom = prevBox.style.zoom;
        nodes.forEach(node => prevBox.append(node));
        const combined = naturalHeight(prevBox);
        if (combined <= limit + 2) {
          prevBox.style.zoom = savedZoom && parseFloat(savedZoom) < 1 ? savedZoom : '';
          if (!prevBox.style.zoom) delete prev.dataset.scaled;
          sheet.remove();
          changed = true;
          break;
        }
        const zoom = (limit - 4) / combined;
        if (zoom >= MIN_ZOOM) {
          prevBox.style.zoom = String(Math.min(1, zoom));
          prev.dataset.scaled = prevBox.style.zoom;
          sheet.remove();
          changed = true;
          break;
        }
        prevBox.style.zoom = savedZoom;
        nodes.forEach(node => box.append(node));
        const prevKids = Array.from(prevBox.children);
        if (prevKids.length < 2 || height >= limit * 0.46) continue;
        const moved = prevKids.at(-1);
        if (moved.matches?.('.pv-document-head, .purchase-required')) continue;
        const scale = parseFloat(savedZoom) || 1;
        const movedHeight = moved.getBoundingClientRect().height / scale;
        if (movedHeight > limit * 0.5 || movedHeight + height > limit - 4) continue;
        box.insertBefore(moved, box.firstChild);
        const left = prevBox.lastElementChild;
        let heading = null;
        if (left && headingTag(left) && prevBox.children.length) {
          const headingHeight = left.getBoundingClientRect().height / scale;
          if (headingHeight + movedHeight + height <= limit - 4) {
            heading = left;
            box.insertBefore(left, box.firstChild);
          }
        }
        if (naturalHeight(box) > limit + 2) {
          if (heading) prevBox.append(heading);
          prevBox.append(moved);
          continue;
        }
        changed = true;
        break;
      }
      if (!changed) break;
    }
    const sheets = Array.from(root.querySelectorAll('.print-sheet'));
    sheets.forEach((sheet, i) => {
      const footer = doc.createElement('div'); footer.className = 'print-page-number';
      const [year, month, day] = String(devicePriceDate).split('-');
      const priceDate = `${year}년 ${Number(month)}월 ${Number(day)}일`;
      footer.innerHTML = `<span class="print-price-date">시세 기준일 ${priceDate}</span><span>마징가텔레콤 · 010-3896-8486  |  ${i + 1} / ${sheets.length}</span>`;
      sheet.append(footer);
    });
    frame.dataset.pages = String(sheets.length);
    return frame;
  }
  window.prepareQuotePrint = prepare;
  window.printQuoteGuide = async mode => {
    const button = document.getElementById(mode === 'comparison' ? 'print-switch' : mode === 'proposal' ? 'print-proposal' : 'print');
    const label = button.textContent;
    button.disabled = true; button.textContent = 'A4 편집 중…';
    try {
      const frame = await prepare(mode);
      frame.contentWindow.focus(); frame.contentWindow.print();
    } catch (error) { alert(error.message + ' 새로고침 후 다시 시도해 주세요.'); }
    finally { button.disabled = false; button.textContent = label; }
  };
})();
