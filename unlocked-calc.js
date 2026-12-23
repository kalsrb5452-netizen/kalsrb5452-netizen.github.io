// 자급제 총 비용 비교 계산기 (2026-12-23 사장님 지시) - 기존 견적·인쇄물과 완전 분리
(() => {
  const openBtn = document.getElementById('unlocked-calc-open');
  const dialog = document.getElementById('unlocked-calc-dialog');
  if (!openBtn || !dialog) return;

  // 2026-12-23 공식 조사 자급제 출고가 (256GB 기본 기준)
  const UNLOCKED_PRICES = {
    '아이폰18프로': { price: 1990000, source: 'Apple 공식 스토어 (256GB)' },
    '아이폰18프로맥스': { price: 2190000, source: 'Apple 공식 스토어 (256GB)' },
    '아이폰 듀오': { price: 3290000, source: 'Apple 공식 스토어 (256GB)' },
    '플립8': { price: 1683000, source: '삼성전자 공식 출고가 (256GB)' },
    '폴드8 와이드': { price: 2278100, source: '삼성닷컴 공식 기준가 (256GB)' },
    '폴드8 울트라': { price: 2577300, source: '삼성전자 공식 출고가 (256GB)' },
    'S26': { price: 1403600, source: '삼성닷컴 2026.10 인상 공식 출고가 (256GB)' },
    'S26+': { price: 1601600, source: '삼성닷컴 2026.10 인상 공식 출고가 (256GB)' },
    'S26울트라': { price: 1947000, source: '삼성닷컴 2026.10 인상 공식 출고가 (256GB)' },
    'S26FE': { price: 1045000, source: '삼성전자 공식 출고가 (256GB)' },
    '아이폰17 NP': { price: 1450000, source: 'Apple 공식 스토어 현재가 (256GB, 2026.09 인상)' },
    '아이폰17에어': { price: 1790000, source: 'Apple 공식 스토어 현재가 (256GB)' },
    '아이폰17프로': { price: 1790000, source: 'Apple 공식 출시가 (256GB, 공식 스토어 단종)' },
    '아이폰17프로맥스': { price: 1990000, source: 'Apple 공식 출시가 (256GB, 공식 스토어 단종)' },
    '아이폰17E (KT 공시)': { price: 1150000, source: 'Apple 공식 스토어 현재가 (256GB)' },
    '플립7': { price: 1485000, source: '삼성전자 공식 출고가 (256GB)' },
    '폴드7': { price: 2379300, source: '삼성닷컴 공식 기준가 (256GB)' }
  };

  const closeBtn = document.getElementById('uc-close');
  const memberWrap = document.getElementById('uc-member-wrap');
  const memberSel = document.getElementById('uc-member-select');
  const modelSel = document.getElementById('uc-model-select');
  const carrierTabs = [...dialog.querySelectorAll('.uc-carrier-tab')];
  const deviceInput = document.getElementById('uc-device-input');
  const deviceMeta = document.getElementById('uc-device-meta');
  const resetPriceBtn = document.getElementById('uc-reset-price');
  const monthlyInput = document.getElementById('uc-monthly-input');
  const quickBtns = [...dialog.querySelectorAll('.uc-quick button[data-monthly]')];
  const clearBtn = document.getElementById('uc-clear-monthly');

  const banner = document.getElementById('uc-banner');
  const bannerTitle = document.getElementById('uc-banner-title');
  const bannerSub = document.getElementById('uc-banner-sub');

  const uCard = document.getElementById('uc-card-unlocked');
  const sCard = document.getElementById('uc-card-store');
  const uBadge = document.getElementById('uc-unlocked-badge');
  const sBadge = document.getElementById('uc-store-badge');
  const uDevVal = document.getElementById('uc-u-device');
  const uPlanVal = document.getElementById('uc-u-plan');
  const uTotalVal = document.getElementById('uc-u-total');
  const uAvgVal = document.getElementById('uc-u-avg');
  const sDevLabel = document.getElementById('uc-s-device-label');
  const sDevVal = document.getElementById('uc-s-device');
  const sPlanVal = document.getElementById('uc-s-plan');
  const sTotalVal = document.getElementById('uc-s-total');
  const sAvgVal = document.getElementById('uc-s-avg');
  const sNote = document.getElementById('uc-store-note');

  let carrierIdx = 0;
  let memberIdx = 0;
  let customPriceEdited = false;

  const won = (n) => {
    const v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('ko-KR') + '원';
  };
  const parseDigits = (s) => {
    const d = String(s || '').replace(/[^0-9]/g, '');
    return d ? Math.min(Number(d), 99999999) : 0;
  };
  const formatInput = (el, val) => {
    el.value = val > 0 ? val.toLocaleString('ko-KR') : '';
  };

  function populateModels() {
    if (typeof devicePriceRows === 'undefined') return;
    modelSel.replaceChildren();
    devicePriceRows.forEach((row) => {
      const name = row[0];
      const info = UNLOCKED_PRICES[name];
      const price = info ? info.price : row[1];
      const opt = new Option(name + ' · 자급제 ' + won(price), name);
      modelSel.add(opt);
    });
  }

  function populateMembers() {
    if (typeof state === 'undefined' || !Array.isArray(state.members)) return;
    memberSel.replaceChildren();
    state.members.forEach((m, i) => {
      const modelTxt = m.device?.model ? ' (' + m.device.model + ')' : ' (모델 미선택)';
      memberSel.add(new Option((m.label || (i + 1) + '번 구성원') + modelTxt, String(i)));
    });
    memberWrap.hidden = state.members.length <= 1;
    if (memberIdx >= state.members.length) memberIdx = 0;
    memberSel.value = String(memberIdx);
  }

  function detectDefaultCarrier() {
    const cEl = document.getElementById('carrier');
    if (cEl && cEl.value !== 'auto') {
      const n = Number(cEl.value);
      if (Number.isFinite(n) && n >= 0 && n <= 2) return n;
    }
    // 자동 선택이면 현재 구성원 기준 최저가 통신사 탐색
    if (typeof state !== 'undefined' && typeof calculate === 'function') {
      const m = state.members[memberIdx] || state.members[0];
      let bestIdx = 0, bestCost = Infinity;
      for (let i = 0; i < 3; i++) {
        const res = calcStoreForMember(m, i, modelSel.value);
        if (res && res.total24 < bestCost) {
          bestCost = res.total24;
          bestIdx = i;
        }
      }
      return bestIdx;
    }
    return 0;
  }

  function applyOfficialPrice(modelName) {
    const info = UNLOCKED_PRICES[modelName];
    const row = typeof devicePriceRows !== 'undefined' ? devicePriceRows.find((r) => r[0] === modelName) : null;
    const price = info ? info.price : (row ? row[1] : 0);
    formatInput(deviceInput, price);
    customPriceEdited = false;
    updateDeviceMeta(modelName, price);
  }

  function updateDeviceMeta(modelName, currentVal) {
    const info = UNLOCKED_PRICES[modelName];
    const row = typeof devicePriceRows !== 'undefined' ? devicePriceRows.find((r) => r[0] === modelName) : null;
    const officialPrice = info ? info.price : (row ? row[1] : 0);
    const carrierPrice = row ? row[1] : 0;
    const parts = [];
    if (info) {
      parts.push(info.source);
    } else if (row) {
      parts.push('통신사 출고가 기준(공식 자급제 미확인)');
    }
    if (carrierPrice && officialPrice && carrierPrice !== officialPrice) {
      parts.push('통신사 출고가 ' + won(carrierPrice));
    }
    if (customPriceEdited && currentVal !== officialPrice) {
      parts.push('직접 수정됨');
      resetPriceBtn.hidden = false;
    } else {
      resetPriceBtn.hidden = true;
    }
    deviceMeta.textContent = parts.join(' · ');
  }

  function calcStoreForMember(baseMember, cIdx, selectedModel) {
    if (!baseMember || typeof calculate !== 'function' || typeof state === 'undefined') return null;
    const cloned = structuredClone(baseMember);
    const sameAsQuote = cloned.device?.model === selectedModel;
    if (!sameAsQuote) {
      cloned.device = {
        ...(cloned.device || {}),
        model: selectedModel,
        capacity: '256',
        change: cloned.device?.change || 'move',
        term: cloned.device?.term || '0'
      };
      // 선택약정 전용 모델(예: 아이폰18프로맥스, 아이폰17프로맥스) 호환 보정
      const row = typeof devicePriceRows !== 'undefined' ? devicePriceRows.find((r) => r[0] === selectedModel) : null;
      if (row && cloned.options?.[cIdx]) {
        cloned.options[cIdx].subsidy = row[3] ? 'selection24' : 'device';
      }
    }
    const r = calculate(cIdx, [cloned], state.conditions, state.quotes[cIdx], null, true);
    if (!r) return null;
    const periodsSum = r.periods.reduce((acc, p) => acc + p.phase.mobile * (p.end - p.month + 1), 0);
    const total24 = r.deviceSettlement + r.sixMobile + periodsSum - (r.simSupport ?? 0);
    const dq = typeof deviceQuote === 'function' ? deviceQuote(cloned, cIdx) : null;
    const isInstallment = dq && Number(dq.term) > 0;
    const installment24 = isInstallment ? (dq.payments || []).slice(0, 24).reduce((a, b) => a + b, 0) : 0;
    const deviceCost24 = isInstallment ? installment24 - (dq.payout || 0) : r.deviceSettlement;
    const planAndAddons24 = total24 - deviceCost24;
    return {
      total24,
      deviceCost24,
      planAndAddons24,
      dq,
      sameAsQuote,
      isInstallment,
      term: Number(dq?.term || 0),
      r
    };
  }

  function renderCalc() {
    const modelName = modelSel.value;
    const unlockedDevice = parseDigits(deviceInput.value);
    const unlockedMonthly = parseDigits(monthlyInput.value);
    const unlockedPlan24 = unlockedMonthly * 24;
    const unlockedTotal24 = unlockedDevice + unlockedPlan24;
    const unlockedAvg = Math.round(unlockedTotal24 / 24);

    updateDeviceMeta(modelName, unlockedDevice);

    uDevVal.textContent = won(unlockedDevice);
    uPlanVal.textContent = won(unlockedPlan24);
    const uPlanLabel = uPlanVal.previousElementSibling;
    if (uPlanLabel) uPlanLabel.textContent = unlockedMonthly > 0 ? '24개월 요금 (월 ' + won(unlockedMonthly) + ')' : '24개월 통신요금';
    uTotalVal.textContent = won(unlockedTotal24);
    uAvgVal.textContent = '월 평균 ' + won(unlockedAvg);

    const member = (typeof state !== 'undefined' && state.members) ? (state.members[memberIdx] || state.members[0]) : null;
    const store = calcStoreForMember(member, carrierIdx, modelName);
    const carrierName = typeof carriers !== 'undefined' ? carriers[carrierIdx] : ['SKT', 'KT', 'LG U+'][carrierIdx];

    uCard.classList.remove('winner');
    sCard.classList.remove('winner');
    uBadge.classList.remove('best');
    sBadge.classList.remove('best');
    banner.className = 'uc-banner';

    if (!store) {
      sBadge.textContent = carrierName;
      sDevLabel.textContent = '기기 정산';
      sDevVal.textContent = '확인 필요';
      sPlanVal.textContent = '—';
      sTotalVal.textContent = '계산 불가';
      sAvgVal.textContent = '개통 할인 방식·시세 확인 필요';
      sNote.textContent = '현재 견적의 요금제 또는 할인 방식 설정으로 해당 통신사 계산이 불가합니다.';
      banner.classList.add('warn');
      bannerTitle.textContent = carrierName + ' 매장 개통 견적을 계산할 수 없습니다';
      bannerSub.textContent = '다른 통신사 탭을 선택하거나 견적서 요금제·할인 방식을 확인해 주세요.';
      return;
    }

    const dq = store.dq;
    const changeTxt = dq?.change === 'change' ? '기기변경' : '번호이동';
    const capTxt = (dq?.capacity || '256') + 'GB';
    const termTxt = store.isInstallment ? store.term + '개월 할부' : '완납';
    const cardTxt = dq?.card ? ' · 제휴카드(' + dq.card.card.issuer + ')' : '';
    sBadge.textContent = carrierName + ' · ' + changeTxt;

    if (store.isInstallment) {
      sDevLabel.textContent = '24개월 할부금' + (dq.payout ? ' (지급 차감)' : '');
      sDevVal.textContent = won(store.deviceCost24);
    } else if (store.deviceCost24 < 0) {
      sDevLabel.textContent = '기기 정산 (익월 송금)';
      sDevVal.textContent = won(store.deviceCost24);
    } else {
      sDevLabel.textContent = '기기 완납가';
      sDevVal.textContent = won(store.deviceCost24);
    }

    sPlanVal.textContent = won(store.planAndAddons24);
    sTotalVal.textContent = won(store.total24);
    sAvgVal.textContent = '월 평균 ' + won(Math.round(store.total24 / 24));

    const notes = [capTxt + ' · ' + termTxt + cardTxt];
    if (store.sameAsQuote) {
      notes.push('현재 견적 설정 그대로 반영');
    } else {
      notes.push('선택 모델 256GB 기준 즉석 계산');
    }
    if (store.isInstallment && store.term > 24) {
      notes.push('24개월 납부분 기준 (잔여 ' + (store.term - 24) + '개월 별도)');
    }
    sNote.textContent = notes.join(' · ');

    if (unlockedMonthly === 0) {
      uBadge.textContent = '월 요금 입력 대기';
      banner.classList.add('tie');
      bannerTitle.textContent = '자급제 월 요금을 입력하면 24개월 차액이 바로 계산됩니다';
      bannerSub.textContent = '현재 자급제 기기값 ' + won(unlockedDevice) + ' vs 매장 개통 24개월 총 ' + won(store.total24);
      return;
    }

    const diff = unlockedTotal24 - store.total24;
    if (diff > 0) {
      sCard.classList.add('winner');
      sBadge.classList.add('best');
      uBadge.textContent = '자급제';
      bannerTitle.textContent = '매장 개통이 24개월 기준 ' + won(diff) + ' 더 저렴합니다';
      bannerSub.textContent = '월 평균 ' + won(Math.round(diff / 24)) + ' 절약 · ' + carrierName + ' ' + changeTxt + ' 기준';
    } else if (diff < 0) {
      uCard.classList.add('winner');
      uBadge.classList.add('best');
      uBadge.textContent = '자급제 유리';
      banner.classList.add('unlocked-wins');
      bannerTitle.textContent = '자급제 구매가 24개월 기준 ' + won(-diff) + ' 더 저렴합니다';
      bannerSub.textContent = '월 평균 ' + won(Math.round(-diff / 24)) + ' 절약 · 자급제 월 ' + won(unlockedMonthly) + ' 기준';
    } else {
      uBadge.textContent = '자급제';
      banner.classList.add('tie');
      bannerTitle.textContent = '매장 개통과 자급제의 24개월 총 비용이 같습니다';
      bannerSub.textContent = '두 방식 모두 24개월 총 ' + won(store.total24);
    }
  }

  function syncCarrierTabs() {
    carrierTabs.forEach((btn) => {
      btn.setAttribute('aria-selected', String(Number(btn.dataset.carrier) === carrierIdx));
    });
  }

  openBtn.addEventListener('click', () => {
    populateModels();
    populateMembers();
    const m = (typeof state !== 'undefined' && state.members) ? (state.members[memberIdx] || state.members[0]) : null;
    const currentModel = m?.device?.model;
    if (currentModel && UNLOCKED_PRICES[currentModel]) {
      modelSel.value = currentModel;
    } else if (UNLOCKED_PRICES['S26']) {
      modelSel.value = 'S26';
    }
    applyOfficialPrice(modelSel.value);
    carrierIdx = detectDefaultCarrier();
    syncCarrierTabs();
    renderCalc();
    dialog.showModal();
    monthlyInput.focus();
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  memberSel.addEventListener('change', () => {
    memberIdx = Number(memberSel.value) || 0;
    const m = state.members[memberIdx];
    if (m?.device?.model && UNLOCKED_PRICES[m.device.model]) {
      modelSel.value = m.device.model;
      applyOfficialPrice(modelSel.value);
    }
    renderCalc();
  });

  modelSel.addEventListener('change', () => {
    applyOfficialPrice(modelSel.value);
    renderCalc();
  });

  carrierTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      carrierIdx = Number(btn.dataset.carrier) || 0;
      syncCarrierTabs();
      renderCalc();
    });
  });

  deviceInput.addEventListener('input', () => {
    const v = parseDigits(deviceInput.value);
    formatInput(deviceInput, v);
    customPriceEdited = true;
    renderCalc();
  });

  resetPriceBtn.addEventListener('click', () => {
    applyOfficialPrice(modelSel.value);
    renderCalc();
  });

  monthlyInput.addEventListener('input', () => {
    const v = parseDigits(monthlyInput.value);
    formatInput(monthlyInput, v);
    renderCalc();
  });

  quickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.monthly) || 0;
      formatInput(monthlyInput, v);
      renderCalc();
    });
  });

  clearBtn.addEventListener('click', () => {
    monthlyInput.value = '';
    renderCalc();
    monthlyInput.focus();
  });
})();
