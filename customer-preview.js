// Isolated customer-document prototype. Uses the existing calculator without changing it.
(()=>{
 const existingRender=render;
 let view='proposal',selected='auto',example=!restoredQuote;
 const root=document.createElement('div');root.id='customer-preview';
 root.innerHTML='<div class="pv-top"><a href="/">마징가텔레콤</a><span>고객용 간편 문서</span><a href="/">기존 견적서</a></div><div class="pv-controls"><div><h1>손님께 보여드릴 내용만 간단히</h1><p>입력한 견적으로 문서를 선택하고 인쇄하세요. 상세 내용도 모두 표시됩니다.</p></div><div class="pv-buttons"><button id="pv-edit">견적 조건 변경</button><button id="pv-print">현재 문서 인쇄</button></div></div><nav class="pv-tabs" aria-label="문서 종류"><button data-pv-view="proposal" aria-pressed="true">간단 제안서</button><button data-pv-view="comparison" aria-pressed="false">3사 비교서</button><button data-pv-view="customer" aria-pressed="false">개통 고객 안내서</button></nav><div class="pv-select"><label>표시 통신사 <select id="pv-carrier"><option value="auto">최저가 자동</option><option value="0">SKT</option><option value="1">KT</option><option value="2">LG U+</option></select></label><span id="pv-example"></span></div><div id="pv-paper"></div>';
 document.body.prepend(root);
 if(example){state=starting();scope='mobile';const m=state.members[0];m.carrier='SKT';m.device={...m.device,model:'S26',capacity:'256',term:'0'};m.options.forEach(o=>o.subsidy='fiveG');applyDeviceInsurance(m);forms();existingRender();}
 const amount=n=>money(n),priceAsOf=()=>{const [y,m,d]=String(devicePriceDate).split('-');return y+'년 '+Number(m)+'월 '+Number(d)+'일';},head=(title,sub)=>'<header class="pv-document-head"><div><b>마징가텔레콤</b><h2>'+title+'</h2><p>'+sub+'</p></div><div class="pv-document-aside"><p class="price-asof"><b>시세 기준일 '+priceAsOf()+'</b><span>가격은 매일 바뀔 수 있어요</span></p><a href="tel:01038968486">010-3896-8486</a></div></header>';
 const foot='<footer class="pv-footer"><strong>궁금하거나 변경할 일이 생기면 매장으로 연락 주세요.</strong><span>울산 남구 팔등로 63 · 010-3896-8486</span><small>개통·결합 적용일에 따른 일할 계산, 초과 사용료·설치비·유심비·기존 약정 위약금·기존 기기 할부금은 별도입니다. 변경·해지·선택약정 재가입은 자동 처리되지 않습니다.</small></footer>';
 function afterMonth(c){return Math.min(24,Math.max(7,...c.members.map(m=>Math.ceil((simHoldingRule(c.index,m)?.days||0)/28)+1)));}
 const block=(title,html)=>'<section class="pv-section"><h3>'+title+'</h3>'+html+'</section>';
 function deviceRows(c,mobileOnly){let cash=0,loan=0,mobile=0;const rows=c.members.map((m,i)=>{const d=deviceQuote(m,c.index);cash+=d&&!d.term?d.principal:0;loan+=d?.term?d.principal:0;const pay=(d?.payout||0)+simMoveSupport(m,c.index);mobile+=pay;return '<div class="pv-family-device"><div><b>가족 '+(i+1)+'</b><span>'+esc(d?d.model+' '+d.capacity+'GB':'쓰던 휴대폰 그대로')+'</span></div><div><small>'+(d?.term?d.term+'개월 할부원금':'기기 완납금액')+'</small><strong>'+amount(d?.principal||0)+'</strong>'+(d?.term?'<span>월 '+amount(d.payments[0]||0)+' · 이자 포함</span>':'')+(d?.partnerCard?'<span class="partner-card-line">'+partnerCardLine(d)+'</span>':'')+'</div><div><small>송금받을 금액</small><strong class="pv-credit">'+amount(pay)+'</strong></div></div>';}).join('');return rows+'<div class="pv-device-total"><span>가족 전체 <b>완납 '+amount(cash)+'</b>'+(loan?' · 할부원금 '+amount(loan):'')+'</span><span>송금 합계 <b>'+amount(mobile+(c.result.cashGift||0))+'</b><small>휴대폰 '+amount(mobile)+(mobileOnly?'':' / 인터넷 '+amount(c.result.cashGift||0))+'</small></span></div>'+(partnerCardNote(c.members,c.index)?'<p class="pv-note partner-card-line">'+partnerCardNote(c.members,c.index)+'</p>':'')+(partnerCardInquiry(c.members,c.index)?'<p class="pv-note partner-card-inquiry"><b>'+partnerCardInquiry(c.members,c.index)+'</b></p>':'')+(mobile||c.result.cashGift?'<p class="pv-note">송금 예정: 개통일 기준 익월 말 · 월요금과 별도로 지급합니다.</p>':'');}
 function monthlyBreakdown(c,month,mobileOnly){const rows=c.members.map((m,i)=>'<div><span>가족 '+(i+1)+' 휴대폰</span><b>'+amount(comparisonMemberAmounts(c,i,month).total)+'</b></div>');const p=casePhase(c,month);if(!mobileOnly)rows.push('<div><span>인터넷·TV</span><b>'+amount(p.net+p.tv)+'</b></div>');return '<div class="pv-charge-lines">'+rows.join('')+'</div>';}
 function monthlyCards(c,data){const later=afterMonth(c);return '<div class="pv-monthly"><div><span>처음 납부할 월요금</span><strong>'+amount(c.monthly[0].total)+'</strong><small>1개월차 · 가족 전체</small>'+monthlyBreakdown(c,1,data.mobileOnly)+'</div><div class="pv-highlight"><span>유지기간 후 월요금</span><strong>'+amount(c.monthly[later-1].total)+'</strong><small>'+later+'개월차 기준 · 가족 전체</small>'+monthlyBreakdown(c,later,data.mobileOnly)+'</div></div><p class="pv-note">휴대폰 통신요금·할부금·보험·부가서비스'+(data.mobileOnly?'':'·인터넷·TV')+' 포함. 중간 달 금액은 유지기간에 따라 달라질 수 있습니다.</p>';}
 function planRows(c){return c.members.map((m,i)=>{const rule=simHoldingRule(c.index,m),first=c.result.initial.chosen[i],after=c.result.after.chosen[i];const items=extras.filter(e=>e[0]===carriers[c.index]&&(m.options[c.index].insurance===e[1]||m.options[c.index].extras.includes(e[1])));return '<div class="pv-plan"><b>가족 '+(i+1)+'</b><div><strong>'+esc(short(first))+'</strong><span>'+esc(dataAllowance(first))+' · 기본료 '+amount(first[2])+'</span><small>'+(rule?rule.days+'일 유지':'선택한 조건으로 이용')+'</small></div><div><strong>유지 후 '+esc(short(after))+'</strong><span>휴대폰 통신요금 '+amount(c.result.after.fees[i]-c.result.after.discounts[i]-c.result.after.selectionDiscounts[i]-c.result.after.welfareDiscounts[i])+'/월</span></div>'+(items.length?'<div class="pv-addons"><b>가입하는 보험·부가서비스</b>'+items.map(e=>'<span>'+esc(e[1])+' · '+amount(e[2])+'/월 · '+esc(extraHoldingLabel(e))+'</span>').join('')+'</div>':'')+'</div>';}).join('');}
 function schedules(c){const rows=customerScheduleRows(c.index,c.members,c.result);if(!rows.length)return '<p>예정된 요금제 변경·부가서비스 해지 일정이 없습니다.</p>';return '<div class="pv-dates">'+rows.map(r=>'<div><strong>'+new Date(r.time).toISOString().slice(0,10)+'</strong><span>가족 '+(r.member+1)+' · '+esc(r.action)+'</span><b>'+esc(r.changeTo||r.target)+'</b></div>').join('')+'</div><p class="pv-note">정지기간은 유지일수에서 제외됩니다. 변경·해지 당일에 매장으로 연락 주세요.</p>';}
 function monthlyTable(c,horizon){const grouped=[];c.monthly.forEach((m,i)=>{const prev=grouped.at(-1);if(prev&&prev.value===m.total)prev.end=i+1;else grouped.push({start:i+1,end:i+1,value:m.total});});return '<table class="pv-month-table"><thead><tr><th>사용 기간</th><th>가족 전체 월 납부액</th></tr></thead><tbody>'+grouped.filter(g=>g.start<=horizon).map(g=>'<tr><td>'+g.start+(g.end!==g.start?'~'+Math.min(g.end,horizon):'')+'개월차</td><td>'+amount(g.value)+'</td></tr>').join('')+'</tbody></table>';}
 function previewPartnerCardPages(c){
  const holder=document.createElement('div');
  holder.innerHTML=window.partnerCardGuidePages(c);
  holder.querySelectorAll('.partner-card-guide').forEach(section=>{
   const date=document.createElement('div');date.className='pcg-preview-date';
   const d=document.createElement('span');d.textContent='시세 기준일 '+priceAsOf();
   const store=document.createElement('span');store.textContent='마징가텔레콤 · 010-3896-8486';
   date.append(d,store);section.append(date);
  });
  return holder.innerHTML;
 }
 function draw(){
  const data=switchComparisonData(),valid=(data.cases||[]).filter(c=>c.result),paper=document.getElementById('pv-paper');
  document.getElementById('pv-example').textContent=example?'예시 견적 · 실제 조건은 ‘견적 조건 변경’에서 입력하세요.':'입력한 실제 견적 조건';
  if(!valid.length){paper.innerHTML='<article class="pv-document">'+head('견적 조건을 확인해 주세요','먼저 입력을 마쳐 주세요.')+'<p>'+esc(data.issue||'입력한 조건으로 계산할 수 없습니다.')+'</p></article>';return;}
  const horizon=data.mobileOnly?24:36,best=valid.reduce((a,b)=>a.cost(horizon)<=b.cost(horizon)?a:b),c=selected==='auto'?best:data.cases[Number(selected)];
  if(!c?.result){paper.innerHTML='<article class="pv-document"><p>선택한 통신사 조건이 미입력 상태입니다. 다른 통신사를 선택하거나 조건을 입력해 주세요.</p></article>';return;}
  const intro=carriers[c.index]+' · 가족 '+c.members.length+'회선 · '+(data.mobileOnly?'휴대폰만':'휴대폰 + 인터넷·TV');
  let html='';
  if(view==='comparison'){
   html=head('우리 가족, 어디가 유리할까요?',(data.mobileOnly?'24개월':'36개월')+' 동안 쓰는 비용을 같은 기준으로 비교했습니다.');
   html+='<div class="pv-best"><span>'+(valid.length===3?'비교 결과':'입력한 통신사 중')+'</span><strong>'+carriers[best.index]+'가 가장 저렴합니다</strong><small>동일 총비용이면 첫 번째 통신사를 표시합니다.</small></div><div class="pv-carrier-grid">'+valid.map(x=>'<section class="'+(x.index===best.index?'pv-recommended':'')+'"><b>'+carriers[x.index]+'</b><span>'+horizon+'개월 총비용</span><strong>'+amount(x.cost(horizon))+'</strong><small>'+ (x.index===best.index?'가장 저렴':amount(x.cost(horizon)-best.cost(horizon))+' 더 부담')+'</small><dl><dt>처음 월요금</dt><dd>'+amount(x.monthly[0].total)+'</dd><dt>유지 후 월요금</dt><dd>'+amount(x.monthly[afterMonth(x)-1].total)+'</dd></dl></section>').join('')+'</div><p class="pv-note">총비용 = 기간 내 월요금 + 완납 기기값 − 지원금·사은품. 30·36개월 할부를 24개월 비교하면 남은 회차는 제외됩니다.</p>';
   html+=block('가족별 요금과 인터넷·TV',table(['항목',...valid.map(x=>carriers[x.index])],[...state.members.map((m,i)=>['가족 '+(i+1)+' · 유지 후',...valid.map(x=>amount(comparisonMemberAmounts(x,i,afterMonth(x)).total))]),...(data.mobileOnly?[]:[['인터넷·TV · 유지 후',...valid.map(x=>{const p=casePhase(x,afterMonth(x));return amount(p.net+p.tv);})]])]));
   html+='<details class="pv-details"><summary>기기값·지원금·가입 조건도 확인하기</summary>'+valid.map(x=>block(carriers[x.index],deviceRows(x,data.mobileOnly)+planRows(x))).join('')+'</details>';
  }else{
   html=head(view==='proposal'?'이 조건으로 바꾸실 수 있어요':'매달 내는 요금과 챙길 날짜',intro);
   html+=block('기기값과 받으실 지원금',deviceRows(c,data.mobileOnly))+block('월요금은 이렇게 바뀝니다',monthlyCards(c,data));
   if(view==='proposal'){
    html+=block('처음 쓰는 요금제와 유지 후 요금제',planRows(c));
    const diffs=valid.filter(x=>x.index!==c.index).map(x=>{const diff=x.cost(horizon)-c.cost(horizon);return '<span>'+carriers[x.index]+'보다 <b>'+amount(Math.abs(diff))+(diff>=0?' 절약':' 더 부담')+'</b></span>';}).join('');
    html+='<div class="pv-saving"><strong>'+horizon+'개월 동안 비교하면</strong>'+diffs+'</div><p class="pv-note">요금제 변경일과 부가서비스 해지일은 매장에서 직접 연락드려 안내해 드립니다.</p>';
   }else html+=block('기간별 월 납부액',monthlyTable(c,horizon))+block('이 날짜를 꼭 챙겨 주세요',schedules(c))+'<details class="pv-details"><summary>가입 상품과 할인 내역 자세히 보기</summary>'+planRows(c)+componentGuide(data,c.index,afterMonth(c))+'</details>';
  }
  // 2026-12-28 사장님 지시: 고객용 미리보기 개통 고객 안내서에도 메인 고객안내서와 같은 필독사항(번호이동 시 유심비·이전 사용 요금 합산 청구 안내 포함)을 표시.
  if(view==='customer'&&typeof customerPurchaseNotice==='function')html+=customerPurchaseNotice(c.result,data.mobileOnly);
  paper.innerHTML='<article class="pv-document'+(view==='proposal'?' pv-proposal':'')+'">'+html+foot+(view==='proposal'?proposalInstallmentPage(c,data):'')+(view==='customer'&&typeof window.partnerCardGuidePages==='function'?previewPartnerCardPages(c):'')+'</article>';
  paper.querySelectorAll('details').forEach(detail=>{const section=document.createElement('section');section.className=detail.className+' pv-expanded';const summary=detail.querySelector(':scope > summary');if(summary){const title=document.createElement('h3');title.textContent=summary.textContent;summary.replaceWith(title);}section.append(...detail.childNodes);detail.replaceWith(section);});
 }

 // 2026-12-26 사장님 지시: 완납 고객제안서 맨 끝 별도 페이지에 24·30·36개월 할부 전환 시 월 납부액 비교 추가(고객제안서 전용).
 // 완납(!d.term && d.principal > 0) 기기가 1대 이상일 때만 표시하며, calc.js/devices.js 계산식을 그대로 사용한다.
 function proposalInstallmentPage(c,data){
  const origDevices=c.members.map(m=>deviceQuote(m,c.index));
  const cashIndexes=origDevices.map((d,i)=>(d&&!d.missing&&!d.agreementIssue&&!d.term&&d.principal>0)?i:-1).filter(i=>i>=0);
  if(!cashIndexes.length)return '';
  const later=afterMonth(c);
  const terms=[24,30,36];
  const quote=state.quotes[c.index];
  const scenario=data.mobileOnly?null:yearScenario(c.index,quote);
  const scenarios=terms.map(term=>{
   const members=c.members.map((m,i)=>cashIndexes.includes(i)?{...m,device:{...m.device,term:String(term)}}:m);
   const result=calculate(c.index,members,state.conditions,quote,scenario,data.mobileOnly);
   if(!result)return null;
   const monthlyAt=month=>{
    const phase=month<=6?(result.months[month-1].phase??result.initial):result.periods.find(p=>month>=p.month&&month<=p.end).phase;
    const addon=month<=6?result.months[month-1].insurance+result.months[month-1].services:0;
    return phase[data.mobileOnly?'mobile':'total']+addon;
   };
   const devices=members.map(m=>deviceQuote(m,c.index));
   return {term,result,devices,first:monthlyAt(1),later:monthlyAt(later)};
  });
  if(scenarios.some(s=>!s))return '';
  const intro=carriers[c.index]+' · 가족 '+c.members.length+'회선 · '+(data.mobileOnly?'휴대폰만':'휴대폰 + 인터넷·TV');
  const cashTotal=sum(cashIndexes.map(i=>origDevices[i].principal));
  const convPrincipalTotal=sum(cashIndexes.map(i=>scenarios[0].devices[i].principal));
  const deviceRowsHtml=c.members.map((m,i)=>{
   const d0=origDevices[i];
   if(cashIndexes.includes(i)){
    const qs=scenarios.map(s=>s.devices[i]);
    const cardTag=d0.partnerCard?'<small class="pig-card">'+partnerCardLine(d0)+'</small>':'';
    return '<tr><td class="pig-who"><b>가족 '+(i+1)+'</b></td><td class="pig-model">'+esc(d0.model+' '+d0.capacity+'GB')+cardTag+'</td><td class="pig-num"><strong>'+amount(qs[0].principal)+'</strong><small>완납 원금 '+amount(d0.principal)+'</small><small>부가세 10% '+amount(qs[0].principal-d0.principal)+'</small></td>'+qs.map(q=>'<td class="pig-num"><strong>월 '+amount(q.payments[0]||0)+'</strong><small>이자 '+amount(q.fee)+'</small></td>').join('')+'</tr>';
   }
   if(d0&&d0.term){
    return '<tr class="pig-row-keep"><td class="pig-who"><b>가족 '+(i+1)+'</b></td><td class="pig-model">'+esc(d0.model+' '+d0.capacity+'GB')+'<small>기존 '+d0.term+'개월 할부</small></td><td class="pig-num"><span class="pig-muted">'+amount(d0.principal)+'</span><small>기존 유지</small></td>'+scenarios.map(()=>'<td class="pig-num"><span class="pig-muted">월 '+amount(d0.payments[0]||0)+'</span><small>기존 유지</small></td>').join('')+'</tr>';
   }
   if(d0){
    return '<tr class="pig-row-keep"><td class="pig-who"><b>가족 '+(i+1)+'</b></td><td class="pig-model">'+esc(d0.model+' '+d0.capacity+'GB')+'</td><td class="pig-num"><span class="pig-muted">0원</span><small>'+(d0.payout?'송금 '+amount(d0.payout):'완납 0원')+'</small></td>'+scenarios.map(()=>'<td class="pig-num"><span class="pig-muted">전환 없음</span></td>').join('')+'</tr>';
   }
   return '<tr class="pig-row-keep"><td class="pig-who"><b>가족 '+(i+1)+'</b></td><td class="pig-model">쓰던 휴대폰 그대로</td><td class="pig-num"><span class="pig-muted">—</span></td>'+scenarios.map(()=>'<td class="pig-num"><span class="pig-muted">할부 없음</span></td>').join('')+'</tr>';
  }).join('');
  const deviceFootHtml=cashIndexes.length>1?'<tfoot><tr><th colspan="2">할부 전환 기기 합계 ('+cashIndexes.length+'대)</th><td class="pig-num"><strong>'+amount(convPrincipalTotal)+'</strong><small>완납 '+amount(cashTotal)+'</small></td>'+scenarios.map(s=>{const mSum=sum(cashIndexes.map(i=>s.devices[i].payments[0]||0));const fSum=sum(cashIndexes.map(i=>s.devices[i].fee||0));return '<td class="pig-num"><strong>월 '+amount(mSum)+'</strong><small>이자 '+amount(fSum)+'</small></td>';}).join('')+'</tr></tfoot>':'';
  const baseFirst=c.monthly[0].total,baseLater=c.monthly[later-1].total;
  const compareRowsHtml='<tr class="pig-row-cash"><td><b>현금 완납</b><small>현재 제안서 기준 · 완납 '+amount(cashTotal)+' 별도</small></td><td class="pig-num"><strong>'+amount(baseFirst)+'</strong></td><td class="pig-num"><strong>'+amount(baseLater)+'</strong></td><td class="pig-num"><span class="pig-diff-base">기준</span></td></tr>'+scenarios.map(s=>{
   const diffFirst=s.first-baseFirst,diffLater=s.later-baseLater;
   const convFee=sum(cashIndexes.map(i=>s.devices[i].fee||0));
   const diffHtml=diffFirst===diffLater?'<b class="pig-diff">+'+amount(diffFirst)+'/월</b>':'<b class="pig-diff">+'+amount(diffFirst)+'/월</b><small>유지 후 +'+amount(diffLater)+'/월</small>';
   return '<tr><td><b>'+s.term+'개월 할부</b><small>연 5.9% 원리금균등 · 총 할부이자 '+amount(convFee)+'</small></td><td class="pig-num"><strong>'+amount(s.first)+'</strong></td><td class="pig-num"><strong>'+amount(s.later)+'</strong></td><td class="pig-num">'+diffHtml+'</td></tr>';
  }).join('');
  const mobilePayout=sum(c.members.map((m,i)=>(origDevices[i]?.payout||0)+simMoveSupport(m,c.index)));
  const totalPayout=mobilePayout+(c.result.cashGift||0);
  const payoutNote=totalPayout?'<p class="pv-note">송금 예정 금액(개통일 기준 익월 말 별도 지급): 총 <b>'+amount(totalPayout)+'</b> (휴대폰 '+amount(mobilePayout)+(data.mobileOnly?'':' / 인터넷 '+amount(c.result.cashGift||0))+')</p>':'';
  const cardNote=partnerCardNote(c.members,c.index)?'<p class="pv-note partner-card-line">'+partnerCardNote(c.members,c.index)+'</p>':'';
  const cardInq=partnerCardInquiry(c.members,c.index)?'<p class="pv-note partner-card-inquiry"><b>'+partnerCardInquiry(c.members,c.index)+'</b></p>':'';
  return '<section class="pv-section proposal-installment-guide" data-installment-carrier="'+c.index+'">'
   +'<div class="pig-head"><div class="pig-title"><span class="pig-badge">'+esc(carriers[c.index])+' · 할부 전환 안내</span><h3>할부로 진행하면 월 요금이 얼마나 될까요?</h3><p>'+esc(intro)+' · 완납 기기를 24·30·36개월 할부로 전환했을 때의 가족 전체 예상 월 납부액입니다. <b>할부 시 원금에 부가세 10%가 추가됩니다.</b></p></div></div>'
   +'<h4 class="pig-h">가족별 기기 할부 안내</h4>'
   +'<table class="pig-table pig-devices"><thead><tr><th>구분</th><th>기기</th><th>할부원금</th><th>24개월</th><th>30개월</th><th>36개월</th></tr></thead><tbody>'+deviceRowsHtml+'</tbody>'+deviceFootHtml+'</table>'
   +'<div class="pig-vat">'+cashIndexes.map(i=>{const d0=origDevices[i],loan=scenarios[0].devices[i].principal;return '<p>가족 '+(i+1)+' · '+esc(d0.model+' '+d0.capacity+'GB')+' · 할부 시 원금 <b>'+amount(d0.principal)+'</b>에 부가세 10%(<b>'+amount(loan-d0.principal)+'</b>)가 추가되어 할부원금 <b>'+amount(loan)+'</b>이 적용됩니다.</p>';}).join('')+'</div>'
   +'<h4 class="pig-h">기간별 가족 전체 예상 월 납부액 비교</h4>'
   +'<table class="pig-table pig-compare"><thead><tr><th>납부 방식</th><th>처음 월요금 (1개월차)</th><th>유지기간 후 ('+later+'개월차)</th><th>완납 대비 월 차이</th></tr></thead><tbody>'+compareRowsHtml+'</tbody></table>'
   +payoutNote+cardNote+cardInq
   +'<ul class="pig-note-list">'
   +'<li>할부 시 원금(완납 기기값, 제휴카드·부가서비스 조건 반영)에 <b>부가세 10%</b>가 추가되어 할부원금이 적용되며, 월 할부금은 <b>연 5.9% 원리금균등상환</b> 기준입니다. 마지막 회차는 원 단위 반올림에 따라 조정됩니다.</li>'
   +'<li>예상 월 납부액에는 휴대폰 통신요금·기기 할부금(기존 할부 회선 포함)·보험·부가서비스'+(data.mobileOnly?'':'·인터넷·TV')+'가 모두 포함되어 있습니다.</li>'
   +'<li>실제 청구액은 개통일·결합 적용일에 따른 일할 계산, 카드사·통신사 조건에 따라 달라질 수 있습니다.</li>'
   +'</ul></section>';
 }

 render=function(){existingRender();draw();};
 root.querySelectorAll('[data-pv-view]').forEach(b=>b.onclick=()=>{view=b.dataset.pvView;root.querySelectorAll('[data-pv-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();});
 document.getElementById('pv-carrier').onchange=e=>{selected=e.target.value;draw();};
 document.getElementById('pv-print').onclick=()=>window.print();
 document.getElementById('pv-edit').onclick=()=>{document.body.classList.toggle('pv-editing');example=false;document.getElementById('pv-edit').textContent=document.body.classList.contains('pv-editing')?'고객 문서로 돌아가기':'견적 조건 변경';draw();};
 draw();
})();
