// 2026-12-28 사장님 지시 "인터넷 제안서랑 안내서도 따로 만들어": 인터넷·TV 전용 제안서·안내서.
// 기존 calc.js 계산 함수(calculatePhase·tvBreakdown·installationFees)를 호출만 하고, 기존 견적 계산·문서는 바꾸지 않는다.
(() => {
  const STORE_KEY = 'mazinga-internet-docs-v1';
  const NET_DEFAULTS = (typeof internetDefaults !== 'undefined') ? internetDefaults : {100:[23100,22000,22000],500:[34100,33000,33000],1000:[39600,38500,38500]};
  const REF_FEES = [89000, 80000, 85000];
  const CARRIER_LABEL = ['SKT', 'KT', 'LG U+'];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const won = n => (Number.isFinite(n) ? Math.round(n).toLocaleString('ko-KR') : '0') + '원';
  const speedLabel = s => Number(s) === 1000 ? '1기가' : s + 'M';

  function parseMoney(raw) {
    const s = String(raw ?? '').trim();
    if (!s) return null;
    const man = s.match(/^([\d,.]+)\s*만\s*원?$/);
    if (man) { const v = parseFloat(man[1].replace(/,/g, '')); return Number.isFinite(v) ? Math.round(v * 10000) : null; }
    const plain = s.replace(/[,\s원]/g, '');
    if (/^-?\d+(\.\d+)?$/.test(plain)) return Math.round(Number(plain));
    return null;
  }
  const moneyText = raw => { const v = parseMoney(raw); return v == null ? String(raw ?? '').trim() : won(v); };

  const defaults = () => ({
    name: '', tel: '', carrier: '0', mvno: '', speed: 1000, tvCount: 1, tvPlan: -1, tvBox: -1,
    bundle: 'mobile', installTime: 0, installFee: '', contract: '3년',
    giftCard: '', cash: '', giftCardDate: '', cashDate: '익월 말',
    note: '1기가 인터넷 설치 불가시 지원금 -15만원',
    refund: '', holder: '', bank: '', account: '',
    mvnoInternet: '', mvnoTv: '', mvnoBundle: '', mvnoMonthly: '',
    imported: null, importedLabel: ''
  });
  let doc = defaults();
  try { const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (saved && typeof saved === 'object') doc = { ...defaults(), ...saved }; } catch {}
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(doc)); } catch {} };

  const carrierIndex = () => doc.carrier === 'mvno' ? -1 : Number(doc.carrier);
  const bundleOptions = idx => idx === 0 ? [['none', '결합 미적용 (인터넷+TV 결합만)'], ['mobile', '요즘가족결합']]
    : idx === 1 ? [['none', '결합 미적용 (인터넷+TV 결합만)'], ['mobile', '총액 결합할인'], ['ktSingle', '프리미엄 싱글결합']]
    : idx === 2 ? [['none', '결합 미적용 (인터넷+TV 결합만)'], ['mobile', '참 쉬운 가족 결합'], ['lgTogether', 'U+ 투게더 결합']]
    : [['none', '직접 입력']];

  function refMember(idx) {
    return { carrier: CARRIER_LABEL[idx], current: '', age: '35', welfare: '', openingPeriod: false,
      options: [0, 1, 2].map(() => ({ initial: '', after: '', insurance: '', subsidy: 'selection24', post24Selection: true, simSupport: '', extras: [], exclude: false, totalOnly: false, youth: false, ktGuardian: false, ktWirelessEligible: true })) };
  }
  const refPlan = idx => plans.find(p => p[0] === CARRIER_LABEL[idx] && p[2] === REF_FEES[idx]);

  function tvSelection(idx) {
    const base = newTv(idx);
    const plan = Number(doc.tvPlan) >= 0 && tvPlans[idx][Number(doc.tvPlan)] ? Number(doc.tvPlan) : base.plan;
    const box = Number(doc.tvBox) >= 0 && tvBoxes[idx][Number(doc.tvBox)] ? Number(doc.tvBox) : base.box;
    return { plan, box, confirmed: '' };
  }
  const installPeriods = (idx, tvCount) => idx < 0 ? [] : installationFees(idx, tvCount);
  function autoInstallFee() {
    const idx = carrierIndex();
    if (idx < 0) return null;
    const periods = installPeriods(idx, Number(doc.tvCount));
    const p = periods[Math.min(Number(doc.installTime) || 0, periods.length - 1)];
    return p ? p.total : null;
  }
  function installDetail() {
    const idx = carrierIndex();
    if (idx < 0) return null;
    const tvCount = Number(doc.tvCount) || 0;
    const periods = installPeriods(idx, tvCount);
    const p = periods[Math.min(Number(doc.installTime) || 0, periods.length - 1)];
    if (!p) return null;
    const parts = [(tvCount ? '인터넷(TV 동시설치)' : '인터넷 단독') + ' ' + won(p.internet)];
    p.tv.forEach((fee, i) => parts.push((i === 0 ? 'TV 1대 ' : '추가 TV ' + (i + 1) + '대째 ') + won(fee)));
    return { label: p.label, tvCount, internet: p.internet, tv: p.tv, total: p.total, text: parts.join(' + ') + ' = ' + won(p.total) };
  }
  function installBreakdownText(c) {
    if (c.mvno) return c.installFee != null ? '설치비 ' + won(c.installFee) + ' (직접 입력)' : '';
    const d = installDetail();
    if (!d) return '';
    const manual = doc.installFee !== '' && c.installFee !== d.total;
    return 'TV ' + d.tvCount + '대 기준 · ' + d.label + ' · ' + d.text + (manual ? ' → 직접 입력 ' + (c.installFee != null ? won(c.installFee) : '') : '');
  }
  function installLabel() {
    const idx = carrierIndex();
    if (idx < 0) return '';
    const periods = installPeriods(idx, Number(doc.tvCount));
    return periods[Math.min(Number(doc.installTime) || 0, periods.length - 1)]?.label || '';
  }

  // 월 요금: 기존 calc.js calculatePhase 결과를 그대로 사용
  function compute() {
    const idx = carrierIndex();
    const tvCount = Number(doc.tvCount) || 0;
    if (idx < 0) {
      return { idx, mvno: true, carrierName: doc.mvno ? '알뜰 (' + doc.mvno + ')' : '알뜰',
        internetName: doc.mvnoInternet || '', tvName: tvCount ? (doc.mvnoTv || '') : 'TV 없음', bundleName: doc.mvnoBundle || '',
        monthly: parseMoney(doc.mvnoMonthly), installFee: doc.installFee !== '' ? parseMoney(doc.installFee) : null, tvRows: [] };
    }
    const speed = Number(doc.speed) || 1000;
    const imported = doc.imported && doc.imported.index === idx ? doc.imported : null;
    let members, chosen, quote, conditions, sourceLine;
    const sel = tvSelection(idx);
    if (imported) {
      members = structuredClone(imported.members);
      chosen = members.map(m => planByName(m.options[idx].after) || recommend(m, idx) || refPlan(idx));
      quote = structuredClone(imported.quote);
      conditions = { ...structuredClone(imported.conditions), speed, tv: tvCount };
      quote.tvs = Array.from({ length: tvCount }, (_, i) => i === 0 ? { ...sel, confirmed: imported.quote.tvs?.[0]?.confirmed ?? '' } : (imported.quote.tvs?.[i] || { ...sel }));
      quote.net = Number(imported.conditions.speed) === speed ? imported.quote.net : (imported.quote.netBySpeed?.[speed] ?? NET_DEFAULTS[speed][idx]);
      if (quote.net === '' || quote.net == null) quote.net = NET_DEFAULTS[speed][idx];
      sourceLine = '현재 견적 회선 기준 (' + members.length + '회선)';
    } else {
      const count = doc.bundle === 'lgTogether' ? 2 : 1;
      members = Array.from({ length: count }, () => refMember(idx));
      chosen = members.map(() => refPlan(idx));
      quote = { net: NET_DEFAULTS[speed][idx], cashGift: '', netBySpeed: {}, tvs: Array.from({ length: tvCount }, () => ({ ...sel })), bundle: true, bundleChoice: '', giga: '', tvCut: '', singleNet: '', skTvLines: '', year: { speed: '', plans: {} } };
      conditions = { speed, tv: tvCount, current: '', activationDate: '' };
      sourceLine = '대표 결합 조건';
    }
    const setTotalOnly = (ci, on) => { members = members.map(m => ({ ...m, options: m.options.map((o, i) => i === ci ? { ...o, totalOnly: on, ...(ci === 2 ? { lgTogetherRate: '' } : {}) } : o) })); };
    if (doc.bundle === 'none') quote.bundle = false;
    else {
      quote.bundle = true;
      if (!imported) {
        if (idx === 1) { quote.bundleChoice = doc.bundle === 'ktSingle' ? '' : 'total'; setTotalOnly(1, doc.bundle !== 'ktSingle'); }
        if (idx === 2) { quote.bundleChoice = doc.bundle === 'lgTogether' ? '' : 'easy'; if (doc.bundle !== 'lgTogether') setTotalOnly(2, true); }
      } else if (idx === 1 && doc.bundle === 'ktSingle') { quote.bundleChoice = ''; setTotalOnly(1, false); }
      else if (idx === 1 && doc.bundle === 'mobile' && quote.bundleChoice !== 'total') { /* 현재 견적의 KT 결합 선택 유지 */ }
    }
    const phase = calculatePhase(idx, chosen, members, conditions, quote, 1);
    const rows = tvBreakdown(idx, tvCount, quote);
    const internetBase = Number(quote.net);
    const wired = phase.wiredInternetDiscount || 0;
    const mobileAdd = phase.mobileInternetDiscount || 0;
    const internetDiscount = Math.max(0, internetBase - phase.net);
    const tvBase = rows.reduce((a, r) => a + (r.total || 0), 0);
    const tvDiscount = phase.tvMobileDiscount || 0;
    const auto = autoInstallFee();
    const manualInstall = doc.installFee !== '' ? parseMoney(doc.installFee) : null;
    const tvName = tvCount ? rows.map((r, i) => (tvCount > 1 ? 'TV' + (i + 1) + ' ' : '') + r.plan + ' + ' + r.box).join(' / ') : 'TV 없음';
    return {
      idx, mvno: false, carrierName: CARRIER_LABEL[idx], speed, internetBase,
      internetDiscount, wired, mobileAdd, internetAfter: phase.net,
      tvRows: rows, tvBase, tvDiscount, tvAfter: phase.tv,
      bundleName: phase.name, monthly: phase.net + phase.tv,
      internetName: '인터넷 ' + speedLabel(speed), tvName, source: sourceLine,
      installFee: manualInstall != null ? manualInstall : auto, installAuto: auto
    };
  }

  function todayLabel() {
    const parts = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long' }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t)?.value || '';
    return get('year') + '년 ' + get('month') + '월 ' + get('day') + '일 ' + get('weekday');
  }
  const blank = (v, cls = '') => '<span class="idoc-fill ' + cls + '">' + (v ? esc(v) : '&nbsp;') + '</span>';

  function supportInfo() {
    const gift = parseMoney(doc.giftCard), cash = parseMoney(doc.cash);
    const total = (gift || 0) + (cash || 0);
    const refundRaw = String(doc.refund ?? '').trim();
    const refund = refundRaw ? moneyText(refundRaw) : (cash != null ? won(cash) : '');
    return { gift, cash, total, refund };
  }

  // ---------- 인터넷·TV 안내서 (사장님 첨부 양식) ----------
  // 2026-12-28 사장님 지시 "제안서랑 느낌 비슷하게 맞춰야지": 안내서 1·2쪽 디자인을 인터넷 제안서(ip-head·카드) 톤으로 통일. 항목·문구는 그대로 유지.
  function guideHeader(sub) {
    return '<header class="ip-head"><div><b class="ip-brand">마징가텔레콤 (신정점)</b><h1>인터넷·TV 개통 안내서</h1><p>' + sub + '</p></div>'
      + '<div class="ip-aside"><b>담당자 김민규</b><a>010-3896-8486</a><span>작성일 ' + esc(todayLabel()) + '</span></div></header>';
  }
  function guideHtml() {
    const c = compute();
    const s = supportInfo();
    const idx = c.idx;
    const chk = k => '<i class="igr-chk' + (String(doc.carrier) === k ? ' on' : '') + '">' + (String(doc.carrier) === k ? '✓' : '') + '</i>';
    const monthly = c.monthly != null ? won(c.monthly) : '';
    const internetCell = c.mvno ? esc(c.internetName) + (monthly ? ' <b class="igr-month">월 ' + monthly + '</b>' : '')
      : esc(c.internetName) + ' <span class="idoc-sub">(기본 ' + won(c.internetBase) + (c.internetDiscount ? ' − 결합할인 ' + won(c.internetDiscount) : '') + ' = ' + won(c.internetAfter) + ')</span>';
    const tvCell = c.mvno ? esc(c.tvName) + '' : (!c.tvRows.length ? 'TV 없음'
      : esc(c.tvName) + ' <span class="idoc-sub">(TV·셋톱 ' + won(c.tvBase) + (c.tvDiscount ? ' − 결합할인 ' + won(c.tvDiscount) : '') + ' = ' + won(c.tvAfter) + ')</span>');
    const bundleCell = esc(c.bundleName || '') + (monthly ? ' <b class="igr-month">월 납부 요금 ' + monthly + '</b>' : '');
    const installCell = (c.installFee != null ? '<b>' + won(c.installFee) + '</b>' : '') + (installBreakdownText(c) ? ' <span class="idoc-sub">(' + esc(installBreakdownText(c)) + ', 1회)</span>' : '') + '<div class="ig-install-note">※ 설치비는 개통 후 <b>첫 달 요금에 합산 청구</b>됩니다. 평일 야간·주말·공휴일 설치는 설치비(출동비)가 할증됩니다.</div>';
    const hasTv = c.tvRows.length > 0 || (c.mvno && c.tvName && c.tvName !== 'TV 없음');
    const row = (label, value, cls = '') => '<tr><th class="igr-l' + (/^(예금주|환급금)/.test(label) ? ' igr-small' : '') + '">' + label + '</th><td class="igr-v' + (cls ? ' ' + cls : '') + '">' + value + '</td></tr>';
    const sec = (label, right) => '<tr class="igr-sec"><th class="igr-l">' + label + '</th><td class="igr-v">' + (right || '') + '</td></tr>';
    const bankCell = '<div class="igr-bank"><div class="igr-bank-top"><span>예금주 : ' + blank(doc.holder, 'w-bank') + '</span><span>은행 : ' + blank(doc.bank, 'w-bank') + '</span></div>'
      + '<div class="igr-bank-acct"><span class="igr-bank-k">계좌 :</span><span class="igr-acct' + (doc.account ? '' : ' empty') + '">' + (doc.account ? esc(doc.account) : '&nbsp;') + '</span></div></div>';
    return '<div class="idoc-page ig-page igr-page">'
      + guideHeader(esc(c.carrierName) + ' 인터넷' + (hasTv ? '·TV' : '') + ' 가입 내용과 지원 혜택, 동의 사항을 안내드립니다.')
      + '<table class="igr"><colgroup><col class="igr-c1"><col></colgroup><tbody>'
      + sec('담당자', '<span class="igr-pair">이름 : 김민규</span><span class="igr-pair">Tel : 010-3896-8486</span>')
      + sec('고객정보', '<span class="igr-red igr-bold">★모든 변경,해지업무는 직접 연락 주셔야 합니다</span>')
      + row('개통자', '<div class="ig-cols c2"><span>성함 : ' + blank(doc.name, 'w-name') + '</span><span>Tel : ' + blank(doc.tel, 'w-tel') + '</span></div>')
      + row('통신사', '<div class="igr-carriers"><span>' + chk('0') + ' SK</span><span>' + chk('1') + ' KT</span><span>' + chk('2') + ' LG</span><span>' + chk('mvno') + ' 알뜰(' + blank(idx < 0 ? doc.mvno : '', 'w-mvno') + ')</span></div>', 'igr-center')
      + sec('요금제', '')
      + row('인터넷', internetCell)
      + row('TV', tvCell)
      + row('결합', bundleCell)
      + row('설치비', installCell)
      + row('약정', esc(doc.contract || '3년'), 'igr-center')
      + sec('지원 내용 상세', '<span class="igr-red igr-bold">★기존 인터넷 해지 신청 및 개통전 위약금 확인 필수</span>')
      + row('지원금', '<div class="ig-cols c2"><span>상품권 : ' + blank(moneyText(doc.giftCard), 'w-money') + '</span><span>현금 : ' + blank(moneyText(doc.cash), 'w-money') + '</span></div>')
      + row('지급일자', '<div class="ig-cols c2"><span>상품권 : ' + blank(doc.giftCardDate, 'w-money') + '</span><span>현금 : ' + esc(doc.cashDate || '') + '</span></div>')
      + row('특이사항', '<span class="igr-red">' + esc(doc.note || '') + '</span>', 'igr-center')
      + sec('환급금 및 캐쉬백 정보', '<div class="ig-refund-row"><span class="ig-refund-label">입금 금액 :</span><span class="igr-refund-box">' + (s.refund ? esc(s.refund) : '&nbsp;') + '</span><span class="igr-red igr-bold ig-nowrap">★익월 말 송금</span></div>')
      + row('예금주 / 은행명 / 계좌', bankCell)
      + '</tbody></table>'
      + '<div class="igr-agree">'
      + '<p>약정기간 및 요금제 유지기간 위반 시</p>'
      + '<p>지원금 및 피해 금액에 대한 일체 반환 및 피해 보상 대한 청구에 동의합니다</p>'
      + '<p>기존 인터넷 해지 신청 및 해지 미확인에 대한 사유로 인터넷 요금 출금 시</p>'
      + '<p>매장으로 피해 금액 청구 하실 수 없습니다</p>'
      + '<p class="igr-red igr-bold">★설치 후 꼭 기존 인터넷 해지 유무 확인 필수로 진행 부탁드립니다.</p>'
      + '<p class="igr-red igr-bold">★유선 12개월 (1년) 유지 필수 !</p>'
      + '<p class="igr-red igr-bold">▶유지기간 미유지시 사은품 전액 환수 + 100만원 추가 손배청구</p>'
      + '<div class="igr-sign"><span>' + esc(todayLabel()) + '</span><span>성함 : ' + blank(doc.name, 'w-name') + '</span><span>(서명)</span></div>'
      + '</div>'
      + '<div class="idoc-foot"><span>마징가텔레콤 (신정점) · 담당 김민규 010-3896-8486</span><span>울산 남구 팔등로 63</span></div>'
      + '</div>'
      + '<div class="idoc-page ig-page ig-page2 igr-page">'
      + guideHeader(esc(c.carrierName) + ' 인터넷·TV 가입 안내 및 주의사항')
      + '<section class="ip-sec igr-p2-sec"><h2>1. 설치비 및 지원금 지급 안내</h2><div class="ip-notice-grid">'
      + '<div class="ip-notice"><b>설치비 안내</b><p>설치비 <strong>' + (c.installFee != null ? won(c.installFee) : '별도 상담') + '</strong>' + (installBreakdownText(c) ? ' <small>(' + esc(installBreakdownText(c)) + ')</small>' : '') + '</p><p>설치비는 개통 후 <b>첫 달 요금에 합산되어 청구</b>됩니다. 평일 야간·주말·공휴일 설치는 설치비(출동비)가 할증됩니다.</p></div>'
      + '<div class="ip-notice ip-notice-pay"><b>지원금 지급 안내</b><p>현금 지원금·환급금·캐쉬백' + (s.refund ? ' <strong>' + esc(s.refund) + '</strong>' : '') + '은 <b>익월 말 송금</b>됩니다.</p><p>송금 전에 취소·해지하시면 지원금이 지급되지 않을 수 있습니다. 상품권 지급일: ' + esc(doc.giftCardDate || '별도 안내') + '</p></div>'
      + '</div></section>'
      + '<section class="ip-sec igr-p2-sec"><h2>2. 추가 확인사항</h2><ul class="ip-check igr-p2-list">'
      + '<li>설치 완료 후 기존 인터넷은 직접 해지하시고, 기존 통신사의 모뎀·셋톱박스 등 임대 장비는 반납해 주세요.</li>'
      + '<li>12개월 유지기간 안에 해지·일시정지·요금제 하향·명의변경을 하시면 받은 사은품·지원금이 환수될 수 있습니다.</li>'
      + '<li>3년 약정 기간 안에 중도 해지하면 통신사 할인반환금(위약금)이 별도로 발생할 수 있습니다.</li>'
      + '<li>휴대폰 결합할인은 개통 후 통신사가 정한 기한 안에 결합을 신청해야 적용되며, 적용 전에는 할인 전 요금이 청구될 수 있습니다.</li>'
      + '<li>개통 후 첫 달 요금은 개통일·결합 적용일에 따라 일할 계산될 수 있습니다.</li>'
      + '</ul></section>'
      + '<section class="ip-sec igr-p2-sec"><h2>3. 매장 필수 안내 <small>1쪽 안내서 기재 사항</small></h2><ul class="ip-check igr-p2-list igr-owner">'
      + '<li class="igr-red"><b>★모든 변경,해지업무는 직접 연락 주셔야 합니다.</b> (담당 김민규 010-3896-8486)</li>'
      + '<li class="igr-red"><b>★기존 인터넷 해지 신청 및 개통전 위약금 확인 필수</b></li>'
      + (doc.note ? '<li class="igr-red"><b>' + esc(doc.note) + '</b></li>' : '')
      + '<li>약정기간 및 요금제 유지기간 위반 시 지원금 및 피해 금액에 대한 일체 반환 및 피해 보상 대한 청구에 동의합니다.</li>'
      + '<li>기존 인터넷 해지 신청 및 해지 미확인에 대한 사유로 인터넷 요금 출금 시 매장으로 피해 금액 청구 하실 수 없습니다.</li>'
      + '<li class="igr-red"><b>★설치 후 꼭 기존 인터넷 해지 유무 확인 필수로 진행 부탁드립니다.</b></li>'
      + '<li class="igr-red"><b>★유선 12개월 (1년) 유지 필수 !</b></li>'
      + '<li class="igr-red"><b>▶유지기간 미유지시 사은품 전액 환수 + 100만원 추가 손배청구</b></li>'
      + '</ul></section>'
      + '<div class="idoc-foot"><span>마징가텔레콤 (신정점) · 담당 김민규 010-3896-8486</span><span>울산 남구 팔등로 63</span></div>'
      + '</div>';
  }

  // ---------- 인터넷·TV 맞춤 제안서 ----------
  function proposalHtml() {
    const c = compute();
    const s = supportInfo();
    const idx = c.idx;
    const hasTv = c.tvRows.length > 0 || (c.mvno && c.tvName && c.tvName !== 'TV 없음');
    const summary = [
      ['통신사', c.carrierName],
      ['인터넷', c.mvno ? (c.internetName || '—') : c.internetName],
      ['TV · 셋톱박스', c.tvName || '—'],
      ['결합상품', c.bundleName || '—'],
      ['약정', doc.contract || '3년'],
      ['설치비 (1회)', c.installFee != null ? won(c.installFee) : '별도 상담', c.mvno ? '' : 'TV ' + (Number(doc.tvCount) || 0) + '대 기준']
    ].map(([k, v, sub]) => '<div class="ip-sum-item"><span>' + esc(k) + '</span><b>' + esc(v) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>').join('');
    let feeRows;
    if (c.mvno) {
      feeRows = '<tr><td>월 납부 요금 (직접 입력)</td><td class="num">' + (c.monthly != null ? won(c.monthly) : '별도 상담') + '</td></tr>';
    } else {
      const rows = [];
      rows.push(['인터넷 기본요금', won(c.internetBase), '']);
      if (c.internetDiscount > 0) {
        const parts = [];
        if (c.wired > 0) parts.push('인터넷+TV 결합 ' + won(Math.min(c.wired, c.internetDiscount)));
        if (c.mobileAdd > 0) parts.push('휴대폰 결합 ' + won(c.mobileAdd));
        rows.push(['인터넷 결합할인', '−' + won(c.internetDiscount), parts.join(' + ')]);
      }
      rows.push(['인터넷 월 요금', won(c.internetAfter), '']);
      if (c.tvRows.length) {
        rows.push(['TV·셋톱 기본요금', won(c.tvBase), c.tvRows.map(r => r.plan + ' ' + won(r.channel) + ' + ' + r.box + ' ' + won(r.rent)).join(' / ')]);
        if (c.tvDiscount > 0) rows.push(['TV 결합할인', '−' + won(c.tvDiscount), '']);
        rows.push(['TV 월 요금', won(c.tvAfter), '']);
      }
      feeRows = rows.map(([k, v, sub]) => '<tr class="' + (/월 요금$/.test(k) ? 'ip-sub' : '') + '"><td>' + esc(k) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</td><td class="num' + (/^−/.test(v) ? ' ip-minus' : '') + '">' + esc(v) + '</td></tr>').join('');
    }
    const supportRows = [
      ['상품권 지원금', s.gift != null ? won(s.gift) : (String(doc.giftCard).trim() || '—')],
      ['현금 지원금', s.cash != null ? won(s.cash) : (String(doc.cash).trim() || '—')],
      ['지급일자 (상품권)', doc.giftCardDate || '—'],
      ['지급일자 (현금)', doc.cashDate || '익월 말'],
      ['환급금 입금 금액', s.refund ? s.refund + ' (익월 말 송금)' : '—']
    ].map(([k, v]) => '<tr><td>' + esc(k) + '</td><td class="num">' + esc(v) + '</td></tr>').join('');
    const customer = (doc.name || doc.tel) ? '<span>고객 ' + esc(doc.name || '') + (doc.tel ? ' · ' + esc(doc.tel) : '') + '</span>' : '';
    let overlapNote = '';
    if (!c.mvno && c.wired > 0 && c.mobileAdd > 0 && idx !== 2) overlapNote = '<p class="ip-note">※ 인터넷+TV 결합할인과 휴대폰 결합할인은 중복 적용되지 않고, 더 큰 할인 하나가 적용됩니다.</p>';
    if (!c.mvno && idx === 2 && c.wired > 0 && c.mobileAdd > 0) overlapNote = '<p class="ip-note">※ LG U+는 인터넷+TV 결합할인과 휴대폰 결합할인이 함께 적용됩니다.</p>';
    return '<div class="idoc-page ip-page">'
      + '<header class="ip-head"><div><b class="ip-brand">마징가텔레콤 (신정점)</b><h1>인터넷·TV 맞춤 제안서</h1><p>' + esc(c.carrierName) + ' 인터넷' + (hasTv ? '·TV' : '') + ' 가입 구성과 월 요금, 지원 혜택을 안내드립니다.</p></div>'
      + '<div class="ip-aside"><b>담당자 김민규</b><a>010-3896-8486</a><span>작성일 ' + esc(todayLabel()) + '</span>' + customer + '</div></header>'
      + '<section class="ip-sec"><h2>1. 신청 구성 요약</h2><div class="ip-sum">' + summary + '</div></section>'
      + '<section class="ip-sec"><h2>2. 월 요금 상세 내역 <small>부가세 포함 · ' + esc(c.bundleName || '') + '</small></h2>'
      + '<div class="ip-fee"><table class="ip-table"><tbody>' + feeRows + '</tbody></table>'
      + '<div class="ip-total"><span>최종 월 납부액</span><strong>' + (c.monthly != null ? won(c.monthly) : '별도 상담') + '</strong><small>인터넷' + (hasTv ? ' + TV·셋톱' : '') + ' 결합할인 적용 후 · 월 기준</small></div></div>'
      + overlapNote + '</section>'
      + '<section class="ip-sec"><h2>3. 지원 혜택 상세</h2><div class="ip-fee"><table class="ip-table"><tbody>' + supportRows + '</tbody></table>'
      + '<div class="ip-total ip-benefit"><span>총 지원 혜택</span><strong>' + won(s.total) + '</strong><small>상품권 ' + (s.gift != null ? won(s.gift) : '0원') + ' + 현금 ' + (s.cash != null ? won(s.cash) : '0원') + '</small></div></div>'
      + (doc.note ? '<p class="ip-special">★ ' + esc(doc.note) + '</p>' : '') + '</section>'
      + '<div class="idoc-foot ip-foot"><span>궁금하거나 변경할 일이 생기면 매장으로 연락 주세요.</span><span>마징가텔레콤 · 울산 남구 팔등로 63 · 010-3896-8486</span></div>'
      + '</div>'
      + '<div class="idoc-page ip-page ip-page2"><header class="ip-head ip-head-small"><div><b class="ip-brand">마징가텔레콤 (신정점)</b><h1>인터넷·TV 맞춤 제안서</h1><p>' + esc(c.carrierName) + ' 인터넷·TV 설치비·지원금 지급 안내와 꼭 확인하실 사항</p></div><div class="ip-aside"><b>담당자 김민규</b><a>010-3896-8486</a><span>작성일 ' + esc(todayLabel()) + '</span></div></header>'
      + '<section class="ip-sec ip-install"><h2>4. 설치비 및 지원금 지급 안내</h2><div class="ip-notice-grid">'
      + '<div class="ip-notice"><b>설치비 안내</b><p>설치비 <strong>' + (c.installFee != null ? won(c.installFee) : '별도 상담') + '</strong>' + (installBreakdownText(c) ? ' <small>(' + esc(installBreakdownText(c)) + ')</small>' : '') + '</p><p>설치비는 개통 후 <b>첫 달 요금에 합산되어 청구</b>됩니다. 평일 야간·주말·공휴일 설치는 설치비(출동비)가 할증됩니다.</p></div>'
      + '<div class="ip-notice ip-notice-pay"><b>지원금 지급 안내</b><p>현금 지원금·환급금·캐쉬백' + (s.refund ? ' <strong>' + esc(s.refund) + '</strong>' : '') + '은 <b>익월 말 송금</b>됩니다.</p><p>송금 전에 취소·해지하시면 지원금이 지급되지 않을 수 있습니다. 상품권 지급일: ' + esc(doc.giftCardDate || '별도 안내') + '</p></div>'
      + '</div></section>'
      + '<section class="ip-sec"><h2>5. 꼭 확인하실 사항</h2><ul class="ip-check ip-check-1col">'
      + '<li class="ip-red"><b>★모든 변경,해지업무는 직접 연락 주셔야 합니다</b> (담당 김민규 010-3896-8486)</li>'
      + '<li class="ip-red"><b>★기존 인터넷 해지 신청 및 개통전 위약금 확인 필수</b></li>'
      + (doc.note ? '<li class="ip-red"><b>' + esc(doc.note) + '</b></li>' : '')
      + '<li>약정기간 및 요금제 유지기간 위반 시 지원금 및 피해 금액에 대한 일체 반환 및 피해 보상 대한 청구에 동의합니다.</li>'
      + '<li>기존 인터넷 해지 신청 및 해지 미확인에 대한 사유로 인터넷 요금 출금 시 매장으로 피해 금액 청구 하실 수 없습니다.</li>'
      + '<li class="ip-red"><b>★설치 후 꼭 기존 인터넷 해지 유무 확인 필수로 진행 부탁드립니다.</b></li>'
      + '<li class="ip-red"><b>★유선 12개월 (1년) 유지 필수 !</b></li>'
      + '<li class="ip-red"><b>▶유지기간 미유지시 사은품 전액 환수 + 100만원 추가 손배청구</b></li>'
      + '<li>설치 완료 후 기존 인터넷은 직접 해지하시고, 기존 통신사의 모뎀·셋톱박스 등 임대 장비는 반납해 주세요.</li>'
      + '<li>12개월 유지기간 안에 해지·일시정지·요금제 하향·명의변경을 하시면 받은 사은품·지원금이 환수될 수 있습니다.</li>'
      + '<li>3년 약정 기간 안에 중도 해지하면 통신사 할인반환금(위약금)이 별도로 발생할 수 있습니다.</li>'
      + '<li>휴대폰 결합할인은 개통 후 통신사가 정한 기한 안에 결합을 신청해야 적용되며, 적용 전에는 할인 전 요금이 청구될 수 있습니다.</li>'
      + '<li>개통 후 첫 달 요금은 개통일·결합 적용일에 따라 일할 계산될 수 있습니다.</li>'
      + '</ul></section>'
      + '<div class="idoc-foot ip-foot"><span>궁금하거나 변경할 일이 생기면 매장으로 연락 주세요.</span><span>마징가텔레콤 · 울산 남구 팔등로 63 · 010-3896-8486</span></div>'
      + '</div>';
  }

  const PRINT_CSS = [
'@page{size:A4;margin:0}',
'html,body{margin:0;padding:0;background:#fff;color:#111;font-family:"Pretendard Variable",Pretendard,"Malgun Gothic","Nanum Gothic",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
'.idoc-page{position:relative;width:210mm;height:296mm;box-sizing:border-box;padding:12mm 13mm 16mm;overflow:hidden;page-break-after:always;break-after:page}','.idoc-page:last-child{page-break-after:auto;break-after:auto}','.ig-p2-title{margin:0 0 4mm;padding:3mm 4mm;background:#f8d7da;color:#a3163a;font-size:17pt;text-align:center;border:0.8pt solid #222}','.ig-page2 .ig-notices{margin-top:2mm;padding:4mm 5mm}','.ig-page2 .ig-notices p{font-size:11.5pt;line-height:1.55;margin:1.5mm 0}','.ig-page2 .ig-extra{margin-top:5mm;padding:4mm 5mm}','.ig-page2 .ig-extra-title{font-size:12.5pt;margin-bottom:2mm}','.ig-page2 .ig-extra li{font-size:11pt;line-height:1.6;margin:1mm 0}','.ig-page2 .ig-agree{margin-top:5mm!important;padding:5mm 5mm 4mm}','.ig-page2 .ig-agree p{font-size:12pt;margin:1.2mm 0}','.ip-head-small h1{font-size:20pt}',
'.idoc-foot{position:absolute;left:13mm;right:13mm;bottom:6mm;display:flex;justify-content:space-between;border-top:0.6pt solid #999;padding-top:1.5mm;font-size:8.5pt;color:#444}',
'.idoc-fill{display:inline-block;min-width:22mm;border-bottom:0.4pt dotted #888;padding:0 1mm;line-height:1.2}',
'.w-name{min-width:32mm}.w-tel{min-width:38mm}.w-mvno{min-width:14mm}.w-money{min-width:30mm}.w-bank{min-width:22mm}.w-acct{min-width:28mm}',
'.ig{width:100%;border-collapse:collapse;table-layout:fixed}',
'.ig td{border:0.8pt solid #222;padding:1.6mm 3mm;font-size:11.5pt;vertical-align:middle;height:7.6mm;box-sizing:border-box}',
'.ig .ig-l{width:25%;text-align:center;font-weight:600}',
'.ig .ig-title td{background:#f8d7da;color:#a3163a;font-size:20pt;font-weight:800;text-align:center;height:13mm;letter-spacing:1px}',
'.ig-blue{background:#cfe8f7}.ig-peach{background:#fbe3d3}.ig-green{background:#e3f0d8}',
'.ig-sec{font-size:13pt!important;font-weight:800!important}',
'.ig-small{font-size:10.5pt!important}',
'.ig-center{text-align:center}',
'.ig-red{color:#e00000}.ig-bold{font-weight:800}',
'.ig-pair{display:inline-block;margin-right:10mm}',
'.ig-carriers{white-space:nowrap}.ig-carriers span{display:inline-block;margin:0 2.5mm;font-size:12pt}','.ig-cols{display:grid;align-items:center;column-gap:4mm;max-width:100%}.ig-cols.c2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ig-cols.c3{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr)}.ig-cols.c3 .idoc-fill{min-width:0;width:60%}.ig-cols span{white-space:nowrap}.ig-cols.c2 span{min-width:0;display:flex;align-items:baseline}.ig-cols.c2 .idoc-fill{flex:1 1 auto;min-width:0;max-width:100%;box-sizing:border-box}','.ig-refund-row{display:flex;align-items:center;gap:2mm;white-space:nowrap;max-width:100%;min-width:0;box-sizing:border-box}.ig-refund-row .ig-refund-box{flex:0 1 40mm;width:40mm;min-width:26mm;margin-right:2mm;box-sizing:border-box}.ig-nowrap{white-space:nowrap;margin-left:2mm;flex:0 0 auto}','.ig-page{padding-top:10mm}','.ip-page{padding-top:10mm;padding-bottom:14mm}',
'.ig-right{float:right;margin-right:14mm}',
'.ig-sub{font-size:9.5pt;color:#444}',
'.idoc-month{color:#0b4a8b;margin-left:3mm}',
'.ig-refund-label{font-weight:700;margin-right:2mm}',
'.ig-refund-box{display:inline-block;min-width:42mm;border:0.8pt solid #222;background:#fff;padding:0.8mm 2mm;margin-right:4mm;text-align:center}',
'.ig-agree{margin-top:3.5mm;border:0.8pt solid #222;background:#d9e8f7;text-align:center;padding:3.5mm 4mm 3mm}',
'.ig-agree p{margin:0.7mm 0;font-size:11.5pt;line-height:1.4}',
'.ig-sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:4mm;font-size:12pt;padding:0 4mm}',
'.ip-head{display:flex;justify-content:space-between;gap:8mm;border-bottom:2.2pt solid #175749;padding-bottom:5mm}',
'.ip-brand{font-size:13pt;color:#175749}',
'.ip-head h1{font-size:23pt;margin:1.5mm 0 1.5mm;letter-spacing:-0.5px;color:#17352e}',
'.ip-head p{margin:0;font-size:10.5pt;color:#556b60}',
'.ip-aside{display:flex;flex-direction:column;align-items:flex-end;gap:1mm;font-size:10.5pt;white-space:nowrap;color:#334}',
'.ip-aside a{font-size:16pt;font-weight:800;color:#175749;text-decoration:none}',
'.ip-sec{margin-top:4mm}',
'.ip-sec h2{font-size:14pt;margin:0 0 3mm;color:#175749}',
'.ip-sec h2 small{font-size:9.5pt;color:#667;font-weight:500;margin-left:2mm}',
'.ip-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:2.5mm}',
'.ip-sum-item{border:0.8pt solid #c9d8cf;border-radius:2mm;padding:2.5mm 3.5mm;background:#f6faf7}',
'.ip-sum-item span{display:block;font-size:9.5pt;color:#5d7167}',
'.ip-sum-item b{display:block;font-size:12pt;margin-top:1mm;color:#17352e}',
'.ip-fee{display:grid;grid-template-columns:1.55fr 1fr;gap:4mm;align-items:stretch}',
'.ip-table{width:100%;border-collapse:collapse}',
'.ip-table td{border-bottom:0.6pt solid #d5dfd8;padding:1.6mm 2.5mm;font-size:10.5pt}',
'.ip-table td small{display:block;font-size:8.5pt;color:#667;margin-top:0.5mm}',
'.ip-table td.num{text-align:right;font-weight:700;white-space:nowrap}',
'.ip-table tr.ip-sub td{background:#f0f5f2}',
'.ip-minus{color:#b3261e}',
'.ip-total{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#175749;color:#fff;border-radius:2.5mm;padding:4mm}',
'.ip-total span{font-size:12pt;font-weight:700}',
'.ip-total strong{font-size:28pt;letter-spacing:-1px;margin:1.5mm 0}',
'.ip-total small{font-size:8.5pt;opacity:.9}',
'.ip-benefit{background:#0b4a8b}',
'.ip-note{font-size:9pt;color:#555;margin:2mm 0 0}',
'.ip-special{margin:3mm 0 0;color:#d00000;font-weight:700;font-size:11pt}',
'.ip-check{margin:0;padding:3mm 4mm 3mm 9mm;border:0.8pt solid #c9d8cf;border-radius:2mm;background:#fbfcfb}',
'.ip-check li{font-size:10pt;line-height:1.45;margin:0.8mm 0}',
'.ig-install-note{font-size:8.5pt;color:#b3261e;margin-top:0.6mm}',
'.ig-notices{margin-top:3mm;border:1.2pt solid #0b4a8b;border-radius:1.5mm;background:#eef4fb;padding:2mm 3.5mm}',
'.ig-notices p{margin:0.5mm 0;font-size:10pt;line-height:1.4}',
'.ig-extra{margin-top:2.5mm;border:0.8pt solid #c9b27a;border-radius:1.5mm;background:#fffaf0;padding:1.8mm 3.5mm}',
'.ig-extra-title{display:block;font-size:10pt;color:#7a5a12;margin-bottom:0.5mm}',
'.ig-extra ul{margin:0;padding-left:4.5mm}',
'.ig-extra li{font-size:9pt;line-height:1.4;margin:0.2mm 0}',
'.ig-agree{margin-top:2.5mm!important}',
'.ip-sum-item small{display:block;font-size:8.5pt;color:#5d7167;margin-top:0.5mm}',
'.ip-notice-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}',
'.ip-notice{border:1.2pt solid #175749;border-radius:2mm;padding:2.5mm 3.5mm;background:#f3f8f5}',
'.ip-notice-pay{border-color:#0b4a8b;background:#eef4fb}',
'.ip-notice>b{display:block;font-size:11pt;color:#17352e;margin-bottom:1mm}',
'.ip-notice p{margin:0.6mm 0;font-size:9.5pt;line-height:1.45}',
'.ip-notice strong{font-size:11pt}',
'.ip-notice small{font-size:8pt;color:#555}',
'.ip-check-2col{columns:2;column-gap:6mm}',
'.ip-check-2col li{break-inside:avoid;font-size:9pt;line-height:1.4;margin:0.6mm 0}',
'.ip-check-1col{columns:1}',
'.ip-check-1col li{font-size:11pt;line-height:1.55;margin:1.8mm 0;padding:1.2mm 0;border-bottom:0.4pt dashed #d5dfd8}',
'.ip-check-1col li:last-child{border-bottom:0}',
'.ig-page2 .ig-owner{margin-top:5mm;border:0.8pt solid #222;background:#d9e8f7;padding:4mm 5mm}',
'.ig-page2 .ig-owner b{display:block;font-size:12.5pt;color:#a3163a;margin-bottom:2mm}',
'.ig-page2 .ig-owner li{font-size:11pt;line-height:1.6;margin:1mm 0}',
'.ip-red{color:#d00000}'
,'.igr-page{padding-top:10mm}',
'.igr{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin-top:5mm;border:0.8pt solid #d8e2df;border-radius:2.2mm;overflow:hidden}',
'.igr .igr-c1{width:25%}',
'.igr th,.igr td{border-bottom:0.6pt solid #d8e2df;padding:1.7mm 3.5mm;font-size:11pt;vertical-align:middle;box-sizing:border-box;text-align:left;font-weight:400;background:#fff;overflow-wrap:anywhere}',
'.igr tr:last-child th,.igr tr:last-child td{border-bottom:0}',
'.igr .igr-l{width:25%;text-align:center;font-weight:600;background:#f4f7f6;color:#33443c;border-right:0.6pt solid #d8e2df}',
'.igr .igr-small{font-size:10pt}',
'.igr tr.igr-sec th,.igr tr.igr-sec td{background:#eef4f1;border-top:0.6pt solid #d8e2df;border-bottom:0.6pt solid #d8e2df;padding-top:1.8mm;padding-bottom:1.8mm}',
'.igr tr.igr-sec:first-child th,.igr tr.igr-sec:first-child td{border-top:0}',
'.igr tr.igr-sec .igr-l{font-size:12.5pt;font-weight:800;color:#1b5e4b;text-align:center}',
'.igr tr.igr-sec .igr-v{text-align:center;font-size:11.5pt}',
'.igr-center{text-align:center!important}',
'.igr-red{color:#c62828}.igr-bold{font-weight:800}',
'.igr-pair{display:inline-block;margin:0 6mm;font-weight:600;color:#17352e}',
'.igr-month{display:inline-block;color:#1b5e4b;font-weight:800;margin-left:3mm;background:#eef4f1;border-radius:1.2mm;padding:0.2mm 2mm}',
'.igr-carriers{display:flex;justify-content:center;gap:7mm;white-space:nowrap}.igr-carriers span{display:inline-flex;align-items:center;gap:1.4mm;font-size:11.5pt}',
'.igr-chk{display:inline-flex;align-items:center;justify-content:center;width:3.8mm;height:3.8mm;border:0.9pt solid #8aa39a;border-radius:0.8mm;background:#fff;font-style:normal;font-size:8.5pt;font-weight:800;color:#fff;line-height:1}',
'.igr-chk.on{background:#1b5e4b;border-color:#1b5e4b}',
'.igr-refund-box{display:inline-block;flex:0 1 40mm;width:40mm;min-width:26mm;border:0.8pt solid #b9c9c3;border-radius:1.2mm;background:#fff;padding:0.6mm 2mm;margin-right:2mm;text-align:center;box-sizing:border-box;overflow-wrap:anywhere}',
'.igr-bank{display:flex;flex-direction:column;gap:1.2mm;max-width:100%;min-width:0}',
'.igr-bank-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:6mm;align-items:baseline}',
'.igr-bank-top span{min-width:0;display:flex;align-items:baseline;white-space:nowrap}.igr-bank-top .idoc-fill{flex:1 1 auto;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;white-space:normal}',
'.igr-bank-acct{display:flex;align-items:baseline;gap:1.5mm;min-width:0;max-width:100%}',
'.igr-bank-k{flex:0 0 auto;white-space:nowrap}',
'.igr-acct{flex:1 1 auto;min-width:0;border-bottom:0.4pt dotted #888;padding:0 1mm;line-height:1.25;overflow-wrap:anywhere;word-break:break-all;white-space:normal}',
'.igr-agree{margin-top:4.5mm;border:0.8pt solid #d8e2df;border-radius:2.5mm;background:#f7f9f8;text-align:center;padding:4mm 5mm 3.5mm}',
'.igr-agree p{margin:0.7mm 0;font-size:11.5pt;line-height:1.42;color:#1f2d28}',
'.igr-agree p.igr-red{color:#c62828}',
'.igr-sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:4mm;font-size:12pt;padding:2.5mm 4mm 0;border-top:0.5pt dashed #c9d8cf}',
'.igr-p2-sec{margin-top:6mm}',
'.igr-p2-sec h2{color:#1b5e4b}',
'.igr-p2-list{padding:3mm 5mm 3mm 10mm;background:#fbfcfb}',
'.igr-p2-list li{font-size:11pt;line-height:1.55;margin:1.6mm 0;padding:1.1mm 0;border-bottom:0.4pt dashed #d5dfd8}',
'.igr-p2-list li:last-child{border-bottom:0}',
'.igr-owner{background:#f7f9f8}'
  ].join('\n');

  function buildPrintHtml(kind) {
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + (kind === 'guide' ? '인터넷·TV 안내서' : '인터넷·TV 맞춤 제안서') + ' · 마징가텔레콤</title>'
      + '<link rel="stylesheet" href="' + new URL('fonts/pretendard.css', location.href).href + '"><style>' + PRINT_CSS + '</style></head><body>'
      + (kind === 'guide' ? guideHtml() : proposalHtml()) + '</body></html>';
  }
  function printDoc(kind) {
    save();
    document.getElementById('internet-doc-print-frame')?.remove();
    const frame = document.createElement('iframe');
    frame.id = 'internet-doc-print-frame';
    frame.dataset.kind = kind;
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.append(frame);
    const d = frame.contentDocument;
    d.open(); d.write(buildPrintHtml(kind)); d.close();
    const go = () => { try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { console.error(e); } };
    (d.fonts?.ready || Promise.resolve()).then(() => setTimeout(go, 150));
  }
  window.printInternetDoc = printDoc;
  window.internetDocHtml = kind => kind === 'guide' ? guideHtml() : proposalHtml();
  window.internetDocCompute = compute;


  // ---------- 이미지 복사 (2026-12-28 17:20 사장님 지시 "인터넷 고객용 미리보기에서 열기 말고 휴대폰 고객용제안서처럼 이미지 복사할 수 있게 변경") ----------
  // 휴대폰 고객용 제안서(quote-images.js)와 같은 방식: 인쇄용 A4 쪽을 html2canvas(scale 3, foreignObject)로 PNG로 만들고,
  // 창을 열어 1쪽을 자동 복사하며, 쪽마다 '이 쪽 복사'·'이미지 저장'·(가능하면) '공유'를 둔다. 클립보드 쓰기는 navigator.clipboard.write + ClipboardItem('image/png').
  let imgDialog = null, imgUrls = [], imgGeneration = 0, imgLoading = false;
  function ensureImageDialog() {
    if (imgDialog) return imgDialog;
    imgDialog = document.createElement('dialog');
    imgDialog.id = 'internet-doc-images';
    imgDialog.setAttribute('aria-labelledby', 'internet-doc-images-title');
    imgDialog.innerHTML = '<div class="image-dialog-head"><div><h2 id="internet-doc-images-title">카톡으로 보낼 인터넷 문서</h2><p>복사한 뒤 카카오톡 대화창에서 Ctrl+V로 붙여넣으세요. 여러 쪽은 한 쪽씩 복사해 보내주세요.</p></div><button type="button" class="outline" id="internet-doc-images-close">닫기</button></div><p class="image-progress" role="status"></p><p class="image-feedback" role="status"></p><div class="quote-image-pages"></div>';
    document.body.append(imgDialog);
    imgDialog.querySelector('#internet-doc-images-close').onclick = () => imgDialog.close();
    imgDialog.addEventListener('close', () => { imgGeneration++; releaseImages(); });
    return imgDialog;
  }
  function releaseImages() { imgUrls.forEach(url => URL.revokeObjectURL(url)); imgUrls = []; imgDialog?.querySelector('.quote-image-pages').replaceChildren(); }
  async function copyImage(blob, page) {
    const feedback = imgDialog.querySelector('.image-feedback');
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      feedback.textContent = '이 브라우저에서는 이미지 복사를 지원하지 않습니다. ‘이미지 저장’ 또는 ‘공유’를 이용해 주세요.';
      return false;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      feedback.textContent = page + '쪽 이미지 복사 완료 · 카카오톡에서 Ctrl+V로 붙여넣으세요.';
      return true;
    } catch {
      feedback.textContent = '이미지를 만들었습니다. 아래 ‘이 쪽 복사’를 다시 누르거나 ‘이미지 저장’을 이용해 주세요.';
      return false;
    }
  }
  function buildImageFrame(kind) {
    return new Promise(resolve => {
      document.getElementById('internet-doc-image-frame')?.remove();
      const frame = document.createElement('iframe');
      frame.id = 'internet-doc-image-frame';
      frame.dataset.kind = kind;
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      // 인쇄용 iframe(0×0)과 달리 이미지 렌더에는 A4 폭·높이가 필요해 화면 밖에 실제 크기로 둔다.
      frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:900px;height:2600px;border:0;visibility:hidden';
      frame.onload = () => resolve(frame);
      frame.srcdoc = buildPrintHtml(kind);
      document.body.append(frame);
    });
  }
  async function openImages(kind) {
    save();
    const dlg = ensureImageDialog();
    if (imgLoading) return;
    imgLoading = true;
    const task = ++imgGeneration;
    releaseImages();
    const pages = dlg.querySelector('.quote-image-pages');
    const progress = dlg.querySelector('.image-progress');
    const feedback = dlg.querySelector('.image-feedback');
    const label = kind === 'guide' ? '인터넷 안내서' : '인터넷 제안서';
    feedback.textContent = '';
    progress.textContent = '내용이 잘리지 않도록 페이지를 편집하고 있습니다…';
    dlg.querySelector('#internet-doc-images-title').textContent = label + ' 이미지';
    if (!dlg.open) dlg.showModal();
    let frame = null;
    try {
      if (typeof html2canvas !== 'function') throw new Error('이미지 생성 도구를 불러오지 못했습니다.');
      frame = await buildImageFrame(kind);
      const fd = frame.contentDocument;
      await (fd.fonts?.ready || Promise.resolve());
      const sheets = [...fd.querySelectorAll('.idoc-page')];
      if (!sheets.length) throw new Error('문서 쪽을 찾지 못했습니다.');
      const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
      for (let i = 0; i < sheets.length; i++) {
        if (task !== imgGeneration) break;
        progress.textContent = sheets.length + '쪽 중 ' + (i + 1) + '쪽 이미지 생성 중…';
        // 앞 쪽 아래에 남은 쪽은 foreignObject 캡처에서 잘릴 수 있어, 휴대폰 제안서와 같이 한 쪽씩 문서 맨 위에 두고 찍는다.
        fd.body.replaceChildren(sheets[i]);
        fd.documentElement.scrollTop = 0; fd.body.scrollTop = 0;
        await (fd.fonts?.ready || Promise.resolve());
        const canvas = await html2canvas(sheets[i], {
          backgroundColor: '#ffffff', scale: 3, logging: false, useCORS: true, foreignObjectRendering: true,
          scrollX: 0, scrollY: 0, windowWidth: 794, windowHeight: 1123
        });
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        canvas.width = 0; canvas.height = 0;
        if (!blob) throw new Error('이미지를 만들지 못했습니다.');
        if (task !== imgGeneration) break;
        const url = URL.createObjectURL(blob); imgUrls.push(url);
        const filename = '마징가텔레콤_' + label.replace(' ', '_') + '_' + date + '_' + (i + 1) + '쪽.png';
        const card = document.createElement('article');
        card.className = 'quote-image-card';
        card.dataset.page = String(i + 1);
        const title = document.createElement('h3'); title.textContent = (i + 1) + '쪽 / ' + sheets.length + '쪽';
        const image = document.createElement('img'); image.src = url; image.alt = (i + 1) + '쪽 ' + label + ' 이미지'; image.width = 704; image.height = 1017;
        const actions = document.createElement('div'); actions.className = 'actions';
        const copyButton = document.createElement('button'); copyButton.type = 'button'; copyButton.textContent = '이 쪽 복사';
        copyButton.onclick = () => copyImage(blob, i + 1);
        const saveLink = document.createElement('a'); saveLink.className = 'outline'; saveLink.href = url; saveLink.download = filename; saveLink.textContent = '이미지 저장';
        actions.append(copyButton, saveLink);
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          const share = document.createElement('button'); share.type = 'button'; share.className = 'outline'; share.textContent = '공유';
          share.onclick = async () => {
            try { await navigator.share({ files: [file], title: '마징가텔레콤 ' + label }); }
            catch (error) { if (error.name !== 'AbortError') feedback.textContent = '공유할 수 없습니다. 이미지를 저장한 뒤 카톡에 첨부해 주세요.'; }
          };
          actions.append(share);
        }
        card.append(title, actions, image); pages.append(card);
        if (i === 0) await copyImage(blob, 1);
      }
      if (task === imgGeneration) progress.textContent = sheets.length + '쪽 준비 완료 · ' + label + '에는 입력한 개통자 정보와 송금계좌가 표시될 수 있으니 전송 전 확인해 주세요.';
    } catch (error) {
      if (task === imgGeneration) progress.textContent = '이미지 생성에 실패했습니다. 다시 시도해 주세요. ' + (error.message || '');
    } finally {
      frame?.remove();
      imgLoading = false;
    }
  }
  window.internetDocImages = openImages;

  // ---------- 입력 UI ----------
  const field = (label, key, attrs = '') => '<label class="id-field"><span>' + label + '</span><input data-idoc="' + key + '" value="' + esc(doc[key]) + '" ' + attrs + '></label>';
  const selectField = (label, key, options) => '<label class="id-field"><span>' + label + '</span><select data-idoc="' + key + '">' + options.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(doc[key]) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>';

  function panelHtml(preview) {
    const idx = carrierIndex();
    const tvOpts = idx < 0 ? [] : [['-1', '기본 (' + defaultTvProducts[idx][0] + ')'], ...tvPlans[idx].map((p, i) => [String(i), p[0]])];
    const boxOpts = idx < 0 ? [] : [['-1', '기본 (' + defaultTvProducts[idx][1] + ')'], ...tvBoxes[idx].map((p, i) => [String(i), p[0]])];
    const periods = idx < 0 ? [] : installPeriods(idx, Number(doc.tvCount)).map((p, i) => [String(i), p.label + ' · ' + won(p.total)]);
    const auto = autoInstallFee();
    return '<div class="id-panel' + (preview ? ' id-panel-preview' : '') + '">'
      + '<div class="id-head"><div><h2>🌐 인터넷·TV 전용 제안서·안내서</h2><p>인터넷·TV 가입 고객용 제안서와 안내서(매장 양식)를 따로 작성해 A4로 인쇄합니다. 휴대폰 견적서에는 영향이 없습니다.</p></div>'
      + '<div class="id-actions"><button type="button" class="outline" data-idoc-act="import">현재 견적 인터넷·TV 불러오기</button><button type="button" class="outline" data-idoc-act="reset">입력 초기화</button></div></div>'
      + '<p class="id-import-label">' + esc(doc.importedLabel || '') + '</p>'
      + '<div class="id-grid">'
      + field('개통자 성함', 'name', 'placeholder="비우면 수기 작성"')
      + field('개통자 연락처 (Tel)', 'tel', 'placeholder="비우면 수기 작성"')
      + selectField('통신사', 'carrier', [['0', 'SK'], ['1', 'KT'], ['2', 'LG'], ['mvno', '알뜰']])
      + (idx < 0 ? field('알뜰 통신사명', 'mvno', 'placeholder="알뜰 통신사명 입력"') : '')
      + (idx < 0
        ? field('인터넷 (직접 입력)', 'mvnoInternet') + selectField('TV 대수', 'tvCount', [['0', 'TV 없음'], ['1', 'TV 1대'], ['2', 'TV 2대'], ['3', 'TV 3대'], ['4', 'TV 4대'], ['5', 'TV 5대']]) + (Number(doc.tvCount) ? field('TV·셋톱 (직접 입력)', 'mvnoTv') : '') + field('결합 (직접 입력)', 'mvnoBundle') + field('월 납부 요금 (원)', 'mvnoMonthly', 'inputmode="numeric"')
        : selectField('인터넷', 'speed', [['100', '인터넷 100M'], ['500', '인터넷 500M'], ['1000', '인터넷 1기가']])
          + selectField('TV 대수', 'tvCount', [['0', 'TV 없음'], ['1', 'TV 1대'], ['2', 'TV 2대'], ['3', 'TV 3대'], ['4', 'TV 4대'], ['5', 'TV 5대']])
          + (Number(doc.tvCount) ? selectField('TV 요금제', 'tvPlan', tvOpts) + selectField('셋톱박스', 'tvBox', boxOpts) : '')
          + selectField('결합상품', 'bundle', bundleOptions(idx))
          + selectField('설치 시간', 'installTime', periods))
      + field('설치비 (원)' + (auto != null ? ' · 자동 ' + won(auto) : ''), 'installFee', 'placeholder="' + (auto != null ? '비우면 자동 ' + won(auto) : '직접 입력') + '" inputmode="numeric"')
      + field('약정', 'contract')
      + field('지원금 상품권', 'giftCard', 'placeholder="예: 10만원 또는 100000"')
      + field('지원금 현금', 'cash', 'placeholder="예: 37만원 또는 370000"')
      + field('지급일자 상품권', 'giftCardDate', 'placeholder="예: 개통 후 1주일 이내"')
      + field('지급일자 현금', 'cashDate')
      + field('특이사항', 'note')
      + field('환급금 입금 금액', 'refund', 'placeholder="비우면 현금 지원금"')
      + field('예금주', 'holder') + field('은행명', 'bank') + field('계좌번호', 'account')
      + '</div>'
      + '<div class="id-summary" data-idoc-summary></div>'
      + '<div class="id-print"><button type="button" id="' + (preview ? 'pv-' : '') + 'internet-proposal-print" data-idoc-act="proposal">인터넷 제안서 인쇄</button><button type="button" id="' + (preview ? 'pv-' : '') + 'internet-guide-print" data-idoc-act="guide">인터넷 안내서 인쇄</button>'
      + '<button type="button" id="' + (preview ? 'pv-' : '') + 'internet-proposal-image" data-idoc-act="image-proposal">인터넷 제안서 이미지 복사</button><button type="button" id="' + (preview ? 'pv-' : '') + 'internet-guide-image" data-idoc-act="image-guide">인터넷 안내서 이미지 복사</button></div>'
      + '</div>';
  }

  function summaryHtml() {
    const c = compute();
    if (c.mvno) return '<b>월 납부 요금</b> ' + (c.monthly != null ? won(c.monthly) : '직접 입력 필요') + ' · 설치비 ' + (c.installFee != null ? won(c.installFee) : '직접 입력');
    const disc = [];
    if (c.wired > 0) disc.push('인터넷+TV 결합 −' + won(Math.min(c.wired, c.internetDiscount)));
    if (c.mobileAdd > 0) disc.push('휴대폰 결합 −' + won(c.mobileAdd));
    return '<b>' + esc(c.carrierName) + ' ' + esc(c.internetName) + (c.tvRows.length ? ' + ' + esc(c.tvName) : '') + ' · ' + esc(c.bundleName) + '</b>'
      + '<span>인터넷 기본 ' + won(c.internetBase) + (c.internetDiscount ? ' − 결합할인 ' + won(c.internetDiscount) + (disc.length ? ' (' + disc.join(', ') + ')' : '') : '') + ' = ' + won(c.internetAfter) + '</span>'
      + (c.tvRows.length ? '<span>TV·셋톱 ' + won(c.tvBase) + (c.tvDiscount ? ' − 결합할인 ' + won(c.tvDiscount) : '') + ' = ' + won(c.tvAfter) + '</span>' : '')
      + '<span class="id-final">최종 월 납부액 <strong>' + won(c.monthly) + '</strong></span>'
      + '<span>설치비 ' + (c.installFee != null ? won(c.installFee) : '—') + ' · 계산 기준: ' + esc(c.source) + '</span>';
  }

  function importCurrent() {
    const idx = carrierIndex();
    if (idx < 0) { alert('알뜰은 현재 견적에서 불러올 수 없습니다. 직접 입력해 주세요.'); return; }
    const q = state.quotes[idx];
    doc.speed = Number(state.conditions.speed) || 1000;
    doc.tvCount = Math.min(5, Number(state.conditions.tv) || 0);
    const t = q.tvs?.[0];
    doc.tvPlan = t && Number.isInteger(t.plan) ? t.plan : -1;
    doc.tvBox = t && Number.isInteger(t.box) ? t.box : -1;
    doc.imported = { index: idx, members: structuredClone(state.members), conditions: structuredClone(state.conditions), quote: structuredClone(q) };
    doc.bundle = q.bundle === false ? 'none' : 'mobile';
    doc.importedLabel = '현재 견적에서 불러옴: ' + CARRIER_LABEL[idx] + ' · 인터넷 ' + speedLabel(doc.speed) + ' · TV ' + doc.tvCount + '대 · 가족 ' + state.members.length + '회선 결합 기준';
    doc.installFee = '';
    save(); rerenderAll();
  }

  const roots = [];
  function rerenderAll() { roots.forEach(r => { r.innerHTML = panelHtml(r.dataset.preview === '1'); bindPanel(r); }); }
  function bindPanel(root) {
    root.querySelectorAll('[data-idoc]').forEach(el => {
      const key = el.dataset.idoc;
      const handler = () => {
        let v = el.value;
        if (['speed', 'tvCount', 'tvPlan', 'tvBox', 'installTime'].includes(key)) v = Number(v);
        doc[key] = v;
        if (key === 'carrier') {
          doc.tvPlan = -1; doc.tvBox = -1; doc.installTime = 0; doc.installFee = '';
          doc.bundle = v === 'mvno' ? 'none' : 'mobile';
          if (doc.imported && String(doc.imported.index) !== String(v)) { doc.imported = null; doc.importedLabel = ''; }
        }
        if (['tvCount', 'installTime', 'speed'].includes(key)) doc.installFee = '';
        save();
        if (el.tagName === 'SELECT') rerenderAll();
        else roots.forEach(r => {
          const s = r.querySelector('[data-idoc-summary]'); if (s) s.innerHTML = summaryHtml();
          r.querySelectorAll('[data-idoc="' + key + '"]').forEach(o => { if (o !== el && o.value !== el.value) o.value = el.value; });
        });
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });
    root.querySelectorAll('[data-idoc-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.idocAct;
      if (a === 'proposal' || a === 'guide') printDoc(a);
      else if (a === 'import') importCurrent();
      else if (a === 'reset') { doc = defaults(); save(); rerenderAll(); }
      else if (a === 'image-proposal') openImages('proposal');
      else if (a === 'image-guide') openImages('guide');
    });
    const s = root.querySelector('[data-idoc-summary]'); if (s) s.innerHTML = summaryHtml();
  }

  function init() {
    const preview = document.getElementById('customer-preview');
    if (preview) {
      const holder = document.createElement('section');
      holder.id = 'internet-docs'; holder.dataset.preview = '1';
      const tabs = preview.querySelector('.pv-tabs');
      if (tabs) tabs.after(holder); else preview.append(holder);
      roots.push(holder);
    } else {
      const anchor = document.getElementById('proposal');
      if (!anchor) return;
      const holder = document.createElement('section');
      holder.id = 'internet-docs'; holder.dataset.preview = '0';
      anchor.before(holder);
      roots.push(holder);
      const nav = document.querySelector('.quote-nav');
      if (nav && !nav.querySelector('a[href="#internet-docs"]')) {
        const a = document.createElement('a'); a.href = '#internet-docs'; a.textContent = '인터넷·TV 제안서·안내서';
        const ref = nav.querySelector('a[href="#proposal"]');
        if (ref) nav.insertBefore(a, ref); else nav.append(a);
      }
    }
    rerenderAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
