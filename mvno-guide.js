// 2026-12-30 사장님 지시: 상단 메뉴 '알뜰유심 안내서' → A4 고객용 안내서 바로 인쇄
// 2026-12-30 사장님 지시: 유지기간 미유지 시 정액 20만 원 환수 안내, 주의사항 삭제
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isIso = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  const korDate = iso => { const [y, m, d] = iso.split('-').map(Number); return y + '년 ' + m + '월 ' + d + '일'; };
  // 2026-12-30 사장님 지시: 필수 유지기간 = 개통일 포함 187일 → 만료일 = 개통일 + 186일 (개통일이 1일째)
  function addDays(iso, n) {
    const [y, m, d] = iso.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0');
  }
  // 견적 화면에 입력된 값이 있으면 채우고, 없으면 손으로 쓰는 빈칸
  function readInputs() {
    const out = { name: '', phone: '', open: '' };
    try {
      if (typeof state !== 'undefined' && state) {
        const ms = Array.isArray(state.members) ? state.members : [];
        const named = ms.find(m => m && String(m.customerName || '').trim());
        const phoned = ms.find(m => m && String(m.customerPhone || '').trim());
        if (named) out.name = String(named.customerName).trim();
        if (phoned) out.phone = String(phoned.customerPhone).trim();
        const a = state.conditions && state.conditions.activationDate;
        if (isIso(a)) out.open = a;
      }
    } catch (e) { /* 값이 없으면 빈칸 */ }
    return out;
  }
  const fill = (v, cls) => '<span class="mv-fill ' + cls + (v ? ' mv-filled' : '') + '">' + (v ? esc(v) : '&nbsp;') + '</span>';

  const CSS = [
    '@page{size:A4;margin:0}',
    'html,body{margin:0;padding:0;background:#fff;color:#111;font-family:"Pretendard Variable",Pretendard,"Malgun Gothic","Nanum Gothic",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    '.mv-page{position:relative;width:210mm;height:296mm;box-sizing:border-box;padding:9mm 13mm 14mm;overflow:hidden}',
    '.mv-head{display:flex;justify-content:space-between;gap:8mm;border-bottom:2.2pt solid #175749;padding-bottom:3mm}',
    '.mv-brand{font-size:13pt;color:#175749;font-weight:700}',
    '.mv-head h1{font-size:22pt;margin:1mm 0 1mm;letter-spacing:-0.5px;color:#17352e}',
    '.mv-head p{margin:0;font-size:10.5pt;color:#556b60}',
    '.mv-aside{display:flex;flex-direction:column;align-items:flex-end;gap:1mm;font-size:10.5pt;white-space:nowrap;color:#334}',
    '.mv-aside a{font-size:16pt;font-weight:800;color:#175749;text-decoration:none}',
    '.mv-info{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:3.5mm}',
    '.mv-info th,.mv-info td{border:0.8pt solid #9fb8ab;padding:1.3mm 3mm;font-size:11pt;height:7.8mm;box-sizing:border-box;vertical-align:middle}',
    '.mv-info th{width:22%;background:#e8f2ec;color:#17352e;font-weight:700;text-align:center}',
    '.mv-info td{width:28%}',
    '.mv-fill{display:inline-block;min-width:100%;border-bottom:0.4pt dotted #888;line-height:1.25;min-height:1.25em}',
    '.mv-fill.mv-filled{border-bottom:0}',
    '.mv-keep{margin-top:10mm;border:1.8pt solid #c62828;border-radius:2.5mm;background:#fff5f4;padding:11mm 9mm 10mm;text-align:center}',
    '.mv-keep h2{margin:0 0 9mm;font-size:19pt;color:#c62828;text-align:center}',
    '.mv-keep p{margin:5mm 0 0;font-size:13.5pt;line-height:1.6;color:#1f2d28;word-break:keep-all;overflow-wrap:break-word;text-wrap:balance}',
    '.mv-keep p.mv-strong{font-weight:800;color:#b3261e;font-size:16.5pt}',
    '.mv-keep p.mv-penalty{margin-top:6mm;padding:5mm 3mm;background:#fff;border:1pt solid #e5aaa5;border-radius:2mm;font-weight:800;color:#c62828;font-size:19pt;line-height:1.4}',
    '.mv-keep .mv-end{margin-top:9mm;padding-top:6mm;border-top:0.6pt dashed #e5aaa5;text-align:center;font-size:14pt}',
    '.mv-keep .mv-end b{font-size:16pt;color:#b3261e}',
    '.mv-agree{margin-top:10mm;border:0.8pt solid #d8e2df;border-radius:2.5mm;background:#f7f9f8;text-align:center;padding:8mm 6mm 7mm}',
    '.mv-agree p{margin:0.5mm 0;font-size:13pt;line-height:1.6;color:#1f2d28;word-break:keep-all;overflow-wrap:break-word;text-wrap:balance}',
    '.mv-sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:7mm;font-size:13pt;padding:7mm 4mm 0;border-top:0.5pt dashed #c9d8cf}',
    '.mv-sign .mv-fill{min-width:0;width:38mm;display:inline-block;text-align:center}',
    '.mv-foot{position:absolute;left:13mm;right:13mm;bottom:6mm;display:flex;justify-content:space-between;border-top:0.6pt solid #999;padding-top:1.5mm;font-size:8.5pt;color:#444}'
  ].join('\n');

  function pageHtml(v) {
    const end = v.open ? addDays(v.open, 186) : '';
    return '<div class="mv-page">'
      + '<header class="mv-head"><div><b class="mv-brand">마징가텔레콤 (신정점)</b><h1>알뜰유심 개통 안내서</h1>'
      + '<p>KT 스카이라이프 모바일 · 모두 충분 1.5GB+ · 필수 유지기간 안내</p></div>'
      + '<div class="mv-aside"><b>담당자 김민규</b><a>010-3896-8486</a><span>울산 남구 팔등로 63</span></div></header>'
      + '<table class="mv-info"><tbody>'
      + '<tr><th>고객명</th><td>' + fill(v.name, 'mv-name') + '</td><th>휴대폰번호</th><td>' + fill(v.phone, 'mv-phone') + '</td></tr>'
      + '<tr><th>개통일</th><td>' + fill(v.open ? korDate(v.open) : '', 'mv-open') + '</td><th>필수 유지 만료일</th><td>' + fill(end ? korDate(end) : '', 'mv-end') + '</td></tr>'
      + '</tbody></table>'
      + '<section class="mv-keep"><h2>★ 필수 유지기간 안내 ★</h2>'
      + '<p class="mv-strong">개통일을 포함해 187일 동안 회선을 꼭 유지해 주세요.</p>'
      + '<p class="mv-penalty">유지기간을 지키지 않으시면 정액 20만 원이 환수됩니다.</p>'
      + '<p>이 기간에 해지, 번호이동(다른 통신사로 이동), 명의변경, 정지를 하시면 유지기간 미유지에 해당합니다.</p>'
      + '<p>요금제 변경을 원하시면 변경 전에 매장에 먼저 문의해 주세요.</p>'
      + '<p class="mv-end">필수 유지 만료일 : <b>' + (end ? korDate(end) : '________년 ______월 ______일') + '</b></p>'
      + '</section>'
      + '<div class="mv-agree"><p>위 알뜰유심 필수 유지기간(개통일 포함 187일)과<br>미유지 시 정액 20만 원 환수 내용을 모두 확인했습니다.</p>'
      + '<div class="mv-sign"><span>' + (v.open ? korDate(v.open) : '________년 ______월 ______일') + '</span><span>고객명 : ' + fill(v.name, 'mv-name') + '</span><span>(서명)</span></div></div>'
      + '<div class="mv-foot"><span>마징가텔레콤 (신정점) · 담당 김민규 010-3896-8486</span><span>울산 남구 팔등로 63</span></div>'
      + '</div>';
  }

  function buildPrintHtml(v) {
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>알뜰유심 개통 안내서 · 마징가텔레콤</title>'
      + '<link rel="stylesheet" href="' + new URL('fonts/pretendard.css', location.href).href + '"><style>' + CSS + '</style></head><body>'
      + pageHtml(v || readInputs()) + '</body></html>';
  }

  function printGuide() {
    document.getElementById('mvno-guide-print-frame')?.remove();
    const frame = document.createElement('iframe');
    frame.id = 'mvno-guide-print-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.append(frame);
    const d = frame.contentDocument;
    d.open(); d.write(buildPrintHtml()); d.close();
    const go = () => { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { console.error(e); } };
    (d.fonts?.ready || Promise.resolve()).then(() => setTimeout(go, 150));
    return frame;
  }
  window.printMvnoGuide = printGuide;
  window.mvnoGuideHtml = v => pageHtml(v || readInputs());
  window.mvnoGuideAddDays = addDays;

  function mount() {
    const nav = document.querySelector('nav.quote-nav');
    if (!nav || nav.querySelector('#mvno-guide-print[data-bound]')) return;
    const style = document.createElement('style');
    style.textContent = 'nav.quote-nav button.mvno-guide-btn{font:inherit;font-size:13.5px;font-weight:700;letter-spacing:normal;min-height:0;background:#fff;color:#175749;border:1.5px solid #175749;border-radius:999px;padding:8px 12px;cursor:pointer;white-space:nowrap;flex:none;transition:background .15s ease,color .15s ease}'
      + 'nav.quote-nav button.mvno-guide-btn:hover:not(:disabled){background:#175749;color:#fff;border-color:#175749}'
      + '@media print{nav.quote-nav button.mvno-guide-btn{display:none!important}#mvno-guide-print-frame{display:none!important}}';
    document.head.append(style);
    let btn = document.getElementById('mvno-guide-print');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mvno-guide-print';
      btn.className = 'mvno-guide-btn';
      btn.textContent = '알뜰유심 안내서';
      btn.title = '누르면 알뜰유심 개통 안내서(A4) 인쇄 창이 바로 열립니다';
      nav.append(btn);
    }
    btn.dataset.bound = '1';
    btn.addEventListener('click', printGuide);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
