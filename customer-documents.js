(()=>{
 const amount=n=>money(n),priceAsOf=()=>{const [y,m,d]=String(devicePriceDate).split('-');return y+'년 '+Number(m)+'월 '+Number(d)+'일';},head=(title,sub)=>'<header class="pv-document-head"><div><b>마징가텔레콤</b><h2>'+title+'</h2><p>'+sub+'</p></div><div class="pv-document-aside"><p class="price-asof"><b>시세 기준일 '+priceAsOf()+'</b><span>가격은 매일 바뀔 수 있어요</span></p><a href="tel:01038968486">010-3896-8486</a></div></header>';
 const foot='<footer class="pv-footer"><strong>궁금하거나 변경할 일이 생기면 매장으로 연락 주세요.</strong><span>울산 남구 팔등로 63 · 010-3896-8486</span><small>개통·결합 적용일에 따른 일할 계산, 초과 사용료·설치비·유심비·기존 약정 위약금·기존 기기 할부금은 별도입니다. 변경·해지·선택약정 재가입은 자동 처리되지 않습니다.</small></footer>';
 function afterMonth(c){return Math.min(24,Math.max(7,...c.members.map(m=>Math.ceil((simHoldingRule(c.index,m)?.days||0)/28)+1)));}
 const block=(title,html)=>'<section class="pv-section"><h3>'+title+'</h3>'+html+'</section>';
 function deviceRows(c,mobileOnly){let cash=0,loan=0,mobile=0;const rows=c.members.map((m,i)=>{const d=deviceQuote(m,c.index);cash+=d&&!d.term?d.principal:0;loan+=d?.term?d.principal:0;const pay=(d?.payout||0)+simMoveSupport(m,c.index);mobile+=pay;return '<div class="pv-family-device"><div><b>가족 '+(i+1)+'</b><span>'+esc(d?d.model+' '+d.capacity+'GB':'쓰던 휴대폰 그대로')+'</span></div><div><small>'+(d?.term?d.term+'개월 할부원금':'기기 완납금액')+'</small><strong>'+amount(d?.principal||0)+'</strong>'+(d?.term?'<span>월 '+amount(d.payments[0]||0)+' · 이자 포함</span>':'')+(d?.partnerCard?'<span class="partner-card-line">'+partnerCardLine(d)+'</span>':'')+'</div><div><small>송금받을 금액</small><strong class="pv-credit">'+amount(pay)+'</strong></div></div>';}).join('');return rows+'<div class="pv-device-total"><span>가족 전체 <b>완납 '+amount(cash)+'</b>'+(loan?' · 할부원금 '+amount(loan):'')+'</span><span>송금 합계 <b>'+amount(mobile+(c.result.cashGift||0))+'</b><small>휴대폰 '+amount(mobile)+(mobileOnly?'':' / 인터넷 '+amount(c.result.cashGift||0))+'</small></span></div>'+(partnerCardNote(c.members,c.index)?'<p class="pv-note partner-card-line">'+partnerCardNote(c.members,c.index)+'</p>':'')+(partnerCardInquiry(c.members,c.index)?'<p class="pv-note partner-card-inquiry"><b>'+partnerCardInquiry(c.members,c.index)+'</b></p>':'')+(mobile||c.result.cashGift?'<p class="pv-note">송금 예정: 개통일 기준 익월 말 · 월요금과 별도로 지급합니다.</p>':'');}
 function monthlyBreakdown(c,month,mobileOnly){const rows=c.members.map((m,i)=>'<div><span>가족 '+(i+1)+' 휴대폰</span><b>'+amount(comparisonMemberAmounts(c,i,month).total)+'</b></div>');const p=casePhase(c,month);if(!mobileOnly)rows.push('<div><span>인터넷·TV</span><b>'+amount(p.net+p.tv)+'</b></div>');return '<div class="pv-charge-lines">'+rows.join('')+'</div>';}
 function monthlyCards(c,data){const later=afterMonth(c);return '<div class="pv-monthly"><div><span>처음 납부할 월요금</span><strong>'+amount(c.monthly[0].total)+'</strong><small>1개월차 · 가족 전체</small>'+monthlyBreakdown(c,1,data.mobileOnly)+'</div><div class="pv-highlight"><span>유지기간 후 월요금</span><strong>'+amount(c.monthly[later-1].total)+'</strong><small>'+later+'개월차 기준 · 가족 전체</small>'+monthlyBreakdown(c,later,data.mobileOnly)+'</div></div><p class="pv-note">휴대폰 통신요금·할부금·보험·부가서비스'+(data.mobileOnly?'':'·인터넷·TV')+' 포함. 중간 달 금액은 유지기간에 따라 달라질 수 있습니다.</p>';}
 function planRows(c){return c.members.map((m,i)=>{const rule=simHoldingRule(c.index,m),first=c.result.initial.chosen[i],after=c.result.after.chosen[i];const items=extras.filter(e=>e[0]===carriers[c.index]&&(m.options[c.index].insurance===e[1]||m.options[c.index].extras.includes(e[1])));return '<div class="pv-plan"><b>가족 '+(i+1)+'</b><div><strong>'+esc(short(first))+'</strong><span>'+esc(dataAllowance(first))+' · 기본료 '+amount(first[2])+'</span><small>'+(rule?rule.days+'일 유지':'선택한 조건으로 이용')+'</small></div><div><strong>유지 후 '+esc(short(after))+'</strong><span>휴대폰 통신요금 '+amount(c.result.after.fees[i]-c.result.after.discounts[i]-c.result.after.selectionDiscounts[i]-c.result.after.welfareDiscounts[i])+'/월</span></div>'+'</div>';}).join('');}
 // 2026-12-21 15:09 사장님 지시: 고객제안서의 보험·부가서비스 각 항목 밑에 괄호로 '총 유지비용'과 '미가입 시 기기 추가금'을 함께 표기.
 // 총 유지비용 = calc.js extraHoldingTotal(월 납부액에 합산되는 월별 반올림 요금의 합, 일할 계산 포함). 미가입 시 금액 = devices.js deviceAddonSurcharge 규칙에서 이 항목만 뺐을 때 늘어나는 기기 추가금.
 function proposalAddonCost(m,index,e,start){
  const total=extraHoldingTotal(e,start);
  const off=structuredClone(m),o=off.options[index];
  if(e[1].includes('보험')&&o.insurance===e[1])o.insurance='';
  o.extras=(o.extras||[]).filter(n=>n!==e[1]);
  const miss=deviceAddonSurcharge(off,index).total-deviceAddonSurcharge(m,index).total;
  const missOk=Number.isFinite(miss)&&miss>0;
  return '<p class="pv-addon-costline">(총 유지비용 '+amount(total)+(missOk?' · 미가입 시 기기 추가금 +'+amount(miss):'')+')</p>';
 }
 function addonGuide(c,view){
  const start=consultationDate(state.conditions);let familyTotal=0,familyMonthly=0;
  const members=c.members.map((m,i)=>{
   const opt=m.options[c.index],items=extras.filter(e=>e[0]===carriers[c.index]&&(opt.insurance===e[1]||(opt.extras||[]).includes(e[1])));
   const subtotal=sum(items.map(e=>extraHoldingTotal(e,start))),monthly=sum(items.map(e=>e[2]));familyTotal+=subtotal;familyMonthly+=monthly;
   const cards=items.map(e=>{
    const release=new Date(extraReleaseDate(e,start)).toISOString().slice(0,10);
    return '<div class="pv-addon-card"><div class="pv-addon-title"><strong>'+esc(e[1])+'</strong><b>월 '+amount(e[2])+'</b></div><p class="pv-addon-benefit">'+esc(addonBenefit(e[1]))+'</p><div class="pv-addon-terms"><span>유지기간 <b>'+esc(extraHoldingLabel(e))+'</b></span><span>해지 가능일 <b>'+release+'</b></span></div>'+(view==='proposal'?proposalAddonCost(m,c.index,e,start):'')+'</div>';
   }).join('');
   return '<section class="pv-section pv-addon-section" data-addon-carrier="'+c.index+'" data-addon-member="'+i+'"><h3>'+carriers[c.index]+' · 가족 '+(i+1)+' 보험·부가서비스</h3>'+(cards||'<p class="pv-addon-empty">가입하는 보험·부가서비스가 없습니다.</p>')+(items.length?'<p class="pv-note">아래 상품 비용은 기간별 월 납부액에 포함됩니다. 해지 가능일에 해지하는 조건이며 자동 해지되지 않습니다. 변경·해지 당일에 매장으로 연락 주세요. 정지기간은 유지일수에서 제외됩니다.</p>':'')+'</section>';
  }).join('');
  return members;
 }
 function schedules(c){const rows=customerScheduleRows(c.index,c.members,c.result);if(!rows.length)return '<p>예정된 요금제 변경·부가서비스 해지 일정이 없습니다.</p>';return '<div class="pv-dates">'+rows.map(r=>'<div><strong>'+new Date(r.time).toISOString().slice(0,10)+'</strong><span>가족 '+(r.member+1)+' · '+esc(r.action)+'</span><b>'+esc(r.changeTo||r.target)+'</b></div>').join('')+'</div><p class="pv-note">정지기간은 유지일수에서 제외됩니다. 변경·해지 당일에 매장으로 연락 주세요.</p>';}
 function paymentStages(c,data){
  const start=consultationDate(state.conditions),horizon=data.mobileOnly?24:36,groups=[];
  for(let month=1;month<=horizon;month++){
   const from=consultationMonth(start,month-1),to=consultationMonth(start,month);
   const rules=c.members.map(m=>simHoldingRule(c.index,m)).filter(Boolean),changeDates=rules.map(r=>start+r.days*86400000);
   const changing=changeDates.some(d=>d>from&&d<to),changed=changeDates.length&&changeDates.every(d=>d<=from);
   const items=c.members.flatMap(m=>extras.filter(e=>e[0]===carriers[c.index]&&(m.options[c.index].insurance===e[1]||(m.options[c.index].extras||[]).includes(e[1]))));
   const active=items.filter(e=>extraMonthlyCharge(e,start,month)>0),ending=active.some(e=>extraReleaseDate(e,start)<to);
   let label=changing?'요금제 변경월':changed?'변경 후 요금제':rules.length?'개통 요금제':'선택한 요금제';
   label+=active.length?(ending?' + 보험·부가 해지월':' + 보험·부가서비스 포함'):(items.length?' · 보험·부가 해지 후':' · 보험·부가 없음');
   if(changing||ending)label+=' (일할 반영)';
   const phase=casePhase(c,month);if(!data.mobileOnly)label+=' · 인터넷·TV 포함';
   if(c.members.some(m=>deviceQuote(m,c.index)?.payments?.[month-1]>0))label+=' · 기기 할부 포함';
   const values=c.members.map((m,i)=>comparisonMemberAmounts(c,i,month).total),net=data.mobileOnly?0:phase.net+phase.tv;
   const total=c.monthly[month-1].total,key=JSON.stringify([total,label,values,net]),prev=groups.at(-1);
   if(prev&&prev.key===key)prev.end=month;else groups.push({key,start:month,end:month,total,label,values,net});
  }
  return block(carriers[c.index]+' · 기간별 실제 월 납부액','<table class="pv-payment-stages"><thead><tr><th>사용 기간</th><th>이용 내용</th><th>월 납부액</th></tr></thead><tbody>'+groups.map(g=>'<tr><td><b>'+g.start+(g.end!==g.start?'~'+g.end:'')+'개월차</b></td><td>'+esc(g.label)+'<small>'+g.values.map((v,i)=>'가족 '+(i+1)+' '+amount(v)).join(' / ')+(data.mobileOnly?'':' / 인터넷·TV '+amount(g.net))+'</small></td><td><strong>'+amount(g.total)+'</strong></td></tr>').join('')+'</tbody></table><p class="pv-note">보험·부가서비스가 유지되는 달에는 해당 비용을 합산하고, 해지 후에는 제외합니다. 요금제 변경월은 변경 전·후 금액을 일할 반영합니다. 기기 완납액과 송금액은 별도입니다.</p>');
 }
 function documentHtml(view,data,selected='auto'){
 const valid=(data.cases||[]).filter(c=>c.result);
 if(!valid.length)return '<p class="quote-empty">견적 조건을 입력해 주세요.</p>';
  const horizon=data.mobileOnly?24:36,best=valid.reduce((a,b)=>a.cost(horizon)<=b.cost(horizon)?a:b),c=selected==='auto'?best:data.cases[Number(selected)];
  if(!c?.result)return '<p class="quote-empty">선택한 통신사 조건을 입력해 주세요.</p>';
  const intro=carriers[c.index]+' · 가족 '+c.members.length+'회선 · '+(data.mobileOnly?'휴대폰만':'휴대폰 + 인터넷·TV');
  let html='';
  if(view==='comparison'){
   html=head('우리 가족, 어디가 유리할까요?',(data.mobileOnly?'24개월':'36개월')+' 동안 쓰는 비용을 같은 기준으로 비교했습니다.');
   html+='<div class="pv-best"><span>'+(valid.length===3?'비교 결과':'입력한 통신사 중')+'</span><strong>'+carriers[best.index]+'가 가장 저렴합니다</strong><small>동일 총비용이면 첫 번째 통신사를 표시합니다.</small></div><div class="pv-carrier-grid">'+valid.map(x=>'<section class="'+(x.index===best.index?'pv-recommended':'')+'"><b>'+carriers[x.index]+'</b><span>'+horizon+'개월 총비용</span><strong>'+amount(x.cost(horizon))+'</strong><small>'+ (x.index===best.index?'가장 저렴':amount(x.cost(horizon)-best.cost(horizon))+' 더 부담')+'</small><dl><dt>처음 월요금</dt><dd>'+amount(x.monthly[0].total)+'</dd><dt>유지 후 월요금</dt><dd>'+amount(x.monthly[afterMonth(x)-1].total)+'</dd></dl></section>').join('')+'</div><p class="pv-note">총비용 = 기간 내 월요금 + 완납 기기값 − 지원금·사은품. 30·36개월 할부를 24개월 비교하면 남은 회차는 제외됩니다.</p>';
   html+=block('가족별 요금과 인터넷·TV',table(['항목',...valid.map(x=>carriers[x.index])],[...state.members.map((m,i)=>['가족 '+(i+1)+' · 유지 후',...valid.map(x=>amount(comparisonMemberAmounts(x,i,afterMonth(x)).total))]),...(data.mobileOnly?[]:[['인터넷·TV · 유지 후',...valid.map(x=>{const p=casePhase(x,afterMonth(x));return amount(p.net+p.tv);})]])]));
   html+='<details class="pv-details"><summary>기기값·지원금·가입 조건도 확인하기</summary>'+valid.map(x=>block(carriers[x.index],deviceRows(x,data.mobileOnly)+planRows(x))).join('')+'</details>'+valid.map(x=>paymentStages(x,data)+addonGuide(x,view)).join('');
  }else{
   html=head(view==='proposal'?'이 조건으로 바꾸실 수 있어요':'매달 내는 요금과 챙길 날짜',intro);
   html+=block('기기값과 받으실 지원금',deviceRows(c,data.mobileOnly));
    html+=(view==='customer'&&(!data.mobileOnly||quotePayout(c.result,c.members).mobile>0)?block('송금받으실 계좌',c.members.map((m,i)=>'<p><b>가족 '+(i+1)+'</b> · 은행 '+esc(m.payoutBank||'________________')+' · 예금주 '+esc(m.payoutHolder||'________________')+' · 계좌번호 '+esc(m.payoutAccount||'________________________')+'</p>').join('')):'');
   // 2026-12-21 13:38 사장님 지시: 고객안내서도 제안서처럼 처음 쓰는 요금제와 유지 후 요금제 → 보험·부가서비스 → 기간별 실제 월 납부액 순서.
   if(view==='proposal'||view==='customer')html+=block('처음 쓰는 요금제와 유지 후 요금제',planRows(c))+addonGuide(c,view);
   html+=paymentStages(c,data);
   if(view==='proposal'){
    const diffs=valid.filter(x=>x.index!==c.index).map(x=>{const diff=x.cost(horizon)-c.cost(horizon);return '<span>'+carriers[x.index]+'보다 <b>'+amount(Math.abs(diff))+(diff>=0?' 절약':' 더 부담')+'</b></span>';}).join('<span class="pv-saving-sep" aria-hidden="true"> · </span>');
    html+='<div class="pv-saving"><strong>'+horizon+'개월 동안 비교하면</strong>'+diffs+'</div><p class="pv-note">요금제 변경일과 부가서비스 해지일은 매장에서 직접 연락드려 안내해 드립니다.</p>';
   }else html+=block('이 날짜를 꼭 챙겨 주세요',schedules(c))+'<details class="pv-details"><summary>가입 상품과 할인 내역 자세히 보기</summary>'+componentGuide(data,c.index,afterMonth(c))+'</details>';
  }
  if(view==='customer'){
   
   const changes=bundleChanges(c.result),warnings=subsidyWarnings(c.index,c.members,c.result);
   if(changes.length)html+=block('이 시점에 결합도 변경해 주세요',bundleChangeList(changes));
   html+=subsidyNotice(warnings);
   const renewals=c.result.selectionTerms.flatMap((term,i)=>term?['가족 '+(i+1)+' · '+term+'개월']:[]);
   const post24=c.members.flatMap((m,i)=>post24SelectionEligible(m,c.index)?['가족 '+(i+1)]:[]);
   if(renewals.length||!data.mobileOnly&&post24.length)html+=block('선택약정 만료 시 재가입을 확인해 주세요','<p>'+esc(renewals.join(' / '))+'</p><p>'+(!data.mobileOnly&&post24.length?esc(post24.join(' / '))+'은 25~36개월차 25% 재가입을 가정합니다. ':'')+'선택약정 할인은 자동 재연장되지 않습니다. 만료 시 매장으로 연락 주세요.</p>');
   if(!data.mobileOnly)html+=customerInstallation(c.index,state.conditions.tv);
   html+=customerPurchaseNotice(c.result,data.mobileOnly)+openChatCard()+reviewQrCard(c.index,c.result)+scheduleQrCard(c.index,c.result);
  }
  const paper=document.createElement('div');paper.innerHTML='<div class="quote-page pv-document'+(view==='proposal'?' pv-proposal':'')+'" data-fit-one-page="false">'+html+foot+(view==='customer'?partnerCardGuidePages(c):'')+(view==='proposal'?proposalInstallmentPage(c,data):'')+'</div>';
  paper.querySelectorAll('details').forEach(detail=>{const section=document.createElement('section');section.className=detail.className+' pv-expanded';const summary=detail.querySelector(':scope > summary');if(summary){const title=document.createElement('h3');title.textContent=summary.textContent;summary.replaceWith(title);}section.append(...detail.childNodes);detail.replaceWith(section);});
  return paper.innerHTML;
 }


 // 2026-12-21 사장님 확정(08:42): 고객안내서 맨 끝 별도 쪽에 선택한 제휴카드 안내 표만 추가(고객제안서·3사비교서 제외).
 // 여러 회선이 같은 카드를 고르면 한 번만, 서로 다른 카드는 고른 순서대로 카드마다 한 쪽씩.
 function selectedPartnerCards(c){const ids=[];c.members.forEach(m=>{carriers.forEach((car,j)=>{if(j!==c.index)return;const d=deviceQuote(m,j),id=d?.card?.card?.id;if(id&&!ids.includes(id))ids.push(id);});});return ids;}
 const pcgWon=n=>Number(n).toLocaleString('ko-KR')+'원';
 const pcgMan=n=>n>=10000?(n%10000?Math.floor(n/10000)+'만 '+(n%10000/1000)+'천원':(n/10000)+'만원'):pcgWon(n);
 const pcgTier=n=>'전월실적 '+pcgMan(n)+' 이상';
 function pcgRows(x){
  const rows=[];
  const put=(label,html)=>{if(html)rows.push('<tr><th scope="row">'+label+'</th><td>'+html+'</td></tr>');};
  const lines=a=>(a||[]).filter(Boolean).map(t=>'<span class="pcg-line">'+esc(t)+'</span>').join('');
  put('할인 방식·기간',esc([x.kind,x.base.cond?'['+x.base.cond+']':'',x.base.note||''].filter(Boolean).join(' · ')));
  put('기본 할인',x.base.tiers.map(t=>'<span class="pcg-line pcg-inline">'+pcgTier(t[0])+' '+pcgWon(t[1])+'</span>').join(''));
  const promoBlock=p=>'<b class="pcg-sub">'+esc(p.title)+'</b>'+String(p.text||'').split(' / ').map(t=>'<span class="pcg-line">'+esc(t)+'</span>').join('')+p.tiers.map(t=>'<span class="pcg-line pcg-inline">'+pcgTier(t[0])+' '+pcgWon(t[1])+(t[2]?' ('+esc(t[2])+')':'')+'</span>').join('');
  if(x.promo)put('프로모션',promoBlock(x.promo));
  if(x.promo2)put('프로모션2',promoBlock(x.promo2));
  put('25/37개월 이후 할인',esc(x.after||''));
  put('유의사항',lines(x.promoNotes));
  put('추가 혜택',lines(x.extra));
  put('발급 방법',esc(x.issue||''));
  put('자동이체',esc(x.autopay||''));
  const fee=[x.feeDomestic?'국내 '+x.feeDomestic:'',x.feeOverseas?'해외 '+x.feeOverseas:''].filter(Boolean).join(' · ');
  put('연회비',esc(fee.startsWith('국내 ※')?fee.slice(3):fee));
  put('할부이자',esc(x.interest||''));
  put('전월실적 포함 항목',esc(x.incl||''));
  put('전월실적 미포함 항목',esc(x.excl||''));
  return '<table class="pcg-info"><tbody>'+rows.join('')+'</tbody></table>';
 }
 // 2026-12-29 사장님 지시: 고객안내서 제휴카드 쪽 주의사항. 공식 카드사·통신사 안내에서 확인한 조건만 사용.
 // 2026-12-29 19:10 사장님 지시: 5번 항목은 3사 공통 '카드 발급 후 카드번호와 유효기간을 매장에 꼭 알려 주세요.'(굵게), 연회비는 카드별 공식 확인값.
 const pcgStoreNotice='카드 발급 후 카드번호와 유효기간을 매장에 꼭 알려 주세요.';
 // 카드별 연회비(국내전용 · 해외겸용). 공식 카드사 페이지 확인값, 현대카드·NH농협카드는 카드사 페이지 접속 불가로 통신사 공식 제휴카드 페이지 값.
 const pcgAnnualFees={
  'SKT-5':'연회비 20,000원 (국내전용·해외겸용 Mastercard 동일)',
  'SKT-6':'연회비 25,000원 (국내전용·해외겸용 VISA 동일)',
  'SKT-7':'연회비 50,000원 (해외겸용 AMEX, 국내전용 없음)',
  'SKT-8':'연회비 20,000원 (국내전용·해외겸용 VISA·AMEX)',
  'SKT-9':'연회비 20,000원 (국내전용·해외겸용 VISA)',
  'SKT-10':'연회비 국내전용(S&) 12,000원 · 해외겸용(Visa) 15,000원',
  'SKT-11':'연회비 국내전용 22,000원 · 해외겸용(Mastercard) 25,000원',
  'SKT-12':'연회비 국내전용 27,000원 · 해외겸용(Mastercard) 30,000원',
  'SKT-13':'연회비 W 15,000원 · VISA 17,000원',
  'SKT-14':'연회비 25,000원 (국내전용·해외겸용 VISA·Mastercard 동일)',
  'SKT-15':'연회비 25,000원 (국내·해외 동일)',
  'KT-18':'연회비 20,000원 (국내전용·해외겸용 Mastercard 동일)',
  'KT-19':'연회비 25,000원 (국내전용·해외겸용 Mastercard 동일)',
  'KT-20':'연회비 국내전용 22,000원 · 해외겸용(Mastercard) 25,000원',
  'KT-21':'연회비 20,000원 (국내전용·해외겸용 VISA·AMEX 동일)',
  'KT-22':'연회비 30,000원 (국내전용·해외겸용 VISA 동일)',
  'KT-23':'연회비 30,000원 (국내전용·해외겸용 VISA 동일)',
  'KT-24':'연회비 25,000원 (국내·해외 동일)',
  'KT-25':'연회비 25,000원 (국내전용·해외겸용 MasterCard 동일)',
  'KT-26':'연회비 국내전용 20,000원 · 해외겸용(Visa) 23,000원',
  'KT-27':'연회비 25,000원 (국내전용·해외겸용 VISA·Mastercard 동일)',
  'KT-28':'연회비 25,000원 (국내전용·해외겸용 VISA 동일)',
  'KT-29':'연회비 25,000원 (국내전용·해외겸용 Master·AMEX 동일)',
  'KT-30':'연회비 국내전용 15,000원 · 해외겸용(Mastercard) 18,000원',
  'LGU-31':'연회비 20,000원 (국내전용·해외겸용 VISA 동일)',
  'LGU-32':'연회비 20,000원 (국내·해외 VISA·MasterCard·AMEX 동일)',
  'LGU-33':'연회비 국내전용 22,000원 · 해외겸용(Mastercard) 25,000원',
  'LGU-34':'연회비 국내전용 22,000원 · 해외겸용(Mastercard) 25,000원',
  'LGU-35':'연회비 국내전용 22,000원 · 해외겸용(Mastercard) 25,000원',
  'LGU-36':'연회비 25,000원 (국내전용·국내외겸용 Mastercard 동일)',
  'LGU-38':'연회비 25,000원 (국내전용·해외겸용 Mastercard 동일)',
  'LGU-39':'연회비 25,000원 (국내전용·해외겸용 VISA·Mastercard 동일)',
  'LGU-40':'연회비 25,000원 (국내전용·해외겸용 Mastercard·JCB 동일)',
  'LGU-41':'연회비 25,000원 (국내·해외 동일)',
  'LGU-42':'연회비 20,000원 (국내·해외 동일)',
  'LGU-43':'연회비 25,000원 (국내·해외 동일)',
  'LGU-44':'연회비 W 15,000원 · Master 17,000원'
 };
 function pcgCautions(x,id){
  const kb=['SKT|T 라이트 KB국민카드','KT|KT 할부 Plus KB국민카드','LG U+|LGU+ 라이트할부II ‖ KB국민카드'];
  const key=x.carrier+'|'+x.name;
  const store='<strong class="pcg-store-notice">'+esc(pcgStoreNotice)+'</strong>';
  let items=[];
  if(kb.includes(key)){
   items=[
    esc('전월 1일~말일 실적이 30만원 미만이면 기본 할인이 적용되지 않습니다. 최초 발급 시 실적 유예는 카드사에 확인해 주세요.'),
    esc('할인금액은 이 카드의 월 청구금액에서 차감됩니다. 공과금·상품권 등은 실적에서 제외되고, 취소금액은 실적에서 차감됩니다.'),
    esc('연회비 20,000원은 발급일 기준으로 매년 청구되며, 면제 조건이 없습니다.'),
    esc('전월 말 할부 잔액이 없으면 기본 할인금액이 달라지며, 카드 할부를 모두 갚아도 통신사 약정은 유지됩니다.'),
    store
   ];
  }else{
   const fee=pcgAnnualFees[id];
   if(fee)items.push(esc(fee));
   items.push(store);
  }
  return '<div class="pcg-notices"><p class="pcg-important">※ 제휴카드 할인 조건·금액 등 모든 카드 혜택은 발급 전 카드사에 직접 한 번 더 확인해 주세요.</p>'
   +'<ul class="pcg-cautions">'+items.map(t=>'<li>'+t+'</li>').join('')+'</ul></div>';
 }

 function partnerCardGuidePages(c){
  const det=window.PARTNER_CARD_DETAILS||{};
  return selectedPartnerCards(c).map(id=>{
   const x=det[id];if(!x)return '';
   const main=x.promo?x.promo.tiers.map(t=>[t[0],t[1],t[2]||'']):x.base.tiers.map(t=>[t[0],t[1],'']);
   const promoLabel=x.promo?'프로모션 포함':'기본 할인 (프로모션 없음)';
   const asOfLabel=x.asOf||'2026년 12월';
   const sub=[x.base.cond?'['+x.base.cond+']':'',x.kind].filter(Boolean).join(' · ')+' · '+asOfLabel+' 기준';
   return '<section class="pv-section partner-card-guide" data-partner-card="'+esc(id)+'"><div class="pcg-head"><div class="pcg-title"><span class="pcg-badge">'+esc(x.carrier)+'</span><h3>'+esc(x.name)+'</h3><p>'+esc(sub)+'</p></div>'+(x.qrImage?'<div class="pcg-qr"><img src="'+esc(x.qrImage)+'" alt="'+esc(x.name)+' 발급·이벤트 QR"><span>발급·이벤트 QR</span></div>':'')+'</div>'
    +'<h4 class="pcg-h">전월실적별 월 할인액</h4><table class="pcg-tiers"><thead><tr><th>전월실적 구간</th><th>월 할인액</th><th>24개월 총 할인액</th><th>프로모션</th></tr></thead><tbody>'+main.map(t=>'<tr><td>'+pcgTier(t[0])+'</td><td><strong>'+pcgWon(t[1])+'</strong>'+(t[2]?'<small>'+esc(t[2])+'</small>':'')+'</td><td>'+pcgWon(t[1]*24)+'</td><td>'+promoLabel+'</td></tr>').join('')+'</tbody></table>'
    +'<h4 class="pcg-h">카드 기본 정보</h4>'+pcgRows(x)
    +pcgCautions(x,id)
    +'<p class="pv-note pcg-source">제휴카드 안내서 '+esc(asOfLabel)+' 기준. 혜택 내용은 카드사 사정에 따라 바뀔 수 있으니 자세한 내용은 카드사 안내를 확인해 주세요.</p></section>';
  }).join('');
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

 window.proposalInstallmentPage=proposalInstallmentPage;
 window.partnerCardGuidePages=partnerCardGuidePages;
 proposalGuide=(data,index)=>documentHtml('proposal',data,String(index));
 switchComparisonGuide=data=>documentHtml('comparison',data);
 customerQuote=result=>documentHtml('customer',switchComparisonData(),String(result.index));
 render();
})();
