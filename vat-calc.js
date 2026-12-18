/* 부가세 10% 계산기 (2026-12-18 사장님 지시) - 견적 계산(calc.js 등)과 독립, 견적 값을 읽거나 바꾸지 않음 */
(function () {
  'use strict';
  function init() {
    var dlg = document.getElementById('vat-calc-dialog');
    var openBtn = document.getElementById('vat-calc-open');
    if (!dlg || !openBtn) return;
    var input = document.getElementById('vat-calc-input');
    var tabs = Array.prototype.slice.call(dlg.querySelectorAll('.vat-tab'));
    var mode = 'incl'; // incl: 부가세 포함 → 포함 전, excl: 포함 전 → 부가세 포함
    var won = function (n) { return Number(n).toLocaleString('ko-KR') + '원'; };
    var $ = function (id) { return document.getElementById(id); };

    function digits() {
      var d = String(input.value || '').replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
      if (d.length > 15) d = d.slice(0, 15);
      return d ? Number(d) : null;
    }
    function format() {
      var n = digits();
      input.value = n === null ? '' : n.toLocaleString('ko-KR');
    }
    function setText(id, v) { $(id).textContent = v; }

    function calc() {
      var n = digits();
      var blank = n === null;
      var r;
      if (mode === 'incl') {
        $('vat-input-label').textContent = '부가세 포함 금액';
        $('vat-main-name-text').textContent = '부가세 포함 전 금액(공급가액)';
        $('vat-second-name').textContent = '부가세 (10%)';
        $('vat-third-name').textContent = '합계 (부가세 포함)';
        var supply = blank ? 0 : Math.round(n / 1.1);
        var vat = blank ? 0 : n - supply;
        r = { main: supply, second: vat, third: blank ? 0 : n, exact: blank ? 0 : n / 1.1 };
        setText('vat-main-value', won(r.main));
        setText('vat-second-value', won(r.second));
        setText('vat-third-value', won(r.third));
        $('vat-exact').textContent = blank ? '정확값 - · 원단위 반올림' :
          '정확값 ' + r.exact.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '원 · 원단위 반올림';
        var ok = r.main + r.second === r.third;
        $('vat-check').textContent = blank ? '' : (ok ? '공급가액 + 부가세 = 합계 일치 ✓' : '합계가 맞지 않습니다');
        $('vat-check').className = 'vat-check' + (ok ? '' : ' bad');
      } else {
        $('vat-input-label').textContent = '부가세 포함 전 금액(공급가액)';
        $('vat-main-name-text').textContent = '부가세 포함 금액';
        $('vat-second-name').textContent = '부가세 (10%)';
        $('vat-third-name').textContent = '부가세 포함 전 금액(공급가액)';
        var total = blank ? 0 : Math.round(n * 1.1);
        var v2 = blank ? 0 : Math.round(n * 0.1);
        r = { main: total, second: v2, third: blank ? 0 : n };
        setText('vat-main-value', won(r.main));
        setText('vat-second-value', won(r.second));
        setText('vat-third-value', won(r.third));
        $('vat-exact').textContent = blank ? '정확값 - · 원단위 반올림' :
          '정확값 ' + (n * 1.1).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '원 · 원단위 반올림';
        var ok2 = r.third + r.second === r.main;
        $('vat-check').textContent = blank ? '' : (ok2 ? '공급가액 + 부가세 = 부가세 포함 금액 일치 ✓' : '합계가 맞지 않습니다');
        $('vat-check').className = 'vat-check' + (ok2 ? '' : ' bad');
      }
      dlg.dataset.copyMain = String(r.main);
      dlg.dataset.copySecond = String(r.second);
      dlg.dataset.copyThird = String(r.third);
    }

    function setMode(m) {
      mode = m;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.mode === m ? 'true' : 'false'); });
      calc();
    }

    function open() {
      setMode('incl');
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else { dlg.setAttribute('open', ''); }
      setTimeout(function () { input.focus(); input.select(); }, 30);
    }
    function close() { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }

    openBtn.addEventListener('click', open);
    $('vat-calc-close').addEventListener('click', close);
    dlg.addEventListener('click', function (e) {
      if (e.target !== dlg) return;
      var b = dlg.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
    });
    tabs.forEach(function (t) { t.addEventListener('click', function () { setMode(t.dataset.mode); input.focus(); }); });
    input.addEventListener('input', function () { format(); calc(); });
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-add]'), function (b) {
      b.addEventListener('click', function () {
        var cur = digits() || 0;
        input.value = String(cur + Number(b.dataset.add));
        format(); calc(); input.focus();
      });
    });
    $('vat-clear').addEventListener('click', function () { input.value = ''; calc(); input.focus(); });

    function copyText(text, btn) {
      var done = function () { var old = btn.textContent; btn.textContent = '복사됨'; setTimeout(function () { btn.textContent = old; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
      } else { fallback(text, done); }
    }
    function fallback(text, done) {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      dlg.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} dlg.removeChild(ta);
    }
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-copy]'), function (b) {
      b.addEventListener('click', function () {
        var key = b.dataset.copy === 'main' ? 'copyMain' : b.dataset.copy === 'second' ? 'copySecond' : 'copyThird';
        copyText(Number(dlg.dataset[key] || 0).toLocaleString('ko-KR'), b);
      });
    });
    setMode('incl');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
