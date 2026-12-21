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
  const paper=document.createElement('div');paper.innerHTML='<div class="quote-page pv-document'+(view==='proposal'?' pv-proposal':'')+'" data-fit-one-page="false">'+html+foot+(view==='customer'?partnerCardGuidePages(c):'')+'</div>';
  paper.querySelectorAll('details').forEach(detail=>{const section=document.createElement('section');section.className=detail.className+' pv-expanded';const summary=detail.querySelector(':scope > summary');if(summary){const title=document.createElement('h3');title.textContent=summary.textContent;summary.replaceWith(title);}section.append(...detail.childNodes);detail.replaceWith(section);});
  return paper.innerHTML;
 }


 // 2026-12-21 사장님 확정(08:42): 고객안내서 맨 끝 별도 쪽에 선택한 제휴카드 안내 표만 추가(고객제안서·3사비교서 제외).
 // 여러 회선이 같은 카드를 고르면 한 번만, 서로 다른 카드는 고른 순서대로 카드마다 한 쪽씩.
 function selectedPartnerCards(c){const ids=[];c.members.forEach(m=>{carriers.forEach((car,j)=>{if(j!==c.index&&m.carrier!==car)return;const d=deviceQuote(m,j),id=d?.card?.card?.id;if(id&&!ids.includes(id))ids.push(id);});});return ids;}
 const pcgWon=n=>Number(n).toLocaleString('ko-KR')+'원';
 const pcgMan=n=>n>=10000?(n%10000?Math.floor(n/10000)+'만 '+(n%10000/1000)+'천원':(n/10000)+'만원'):pcgWon(n);
 const pcgTier=n=>'전월실적 '+pcgMan(n)+' 이상';
 function pcgRows(x){
  const rows=[];
  const put=(label,html)=>{if(html)rows.push('<tr><th scope="row">'+label+'</th><td>'+html+'</td></tr>');};
  const lines=a=>(a||[]).filter(Boolean).map(t=>'<span class="pcg-line">'+esc(t)+'</span>').join('');
  put('할인 방식·기간',esc([x.kind,x.base.cond?'['+x.base.cond+']':'',x.base.note||''].filter(Boolean).join(' · ')));
  put('기본 할인',x.base.tiers.map(t=>'<span class="pcg-line">'+pcgTier(t[0])+' '+pcgWon(t[1])+'</span>').join(''));
  const promoBlock=p=>'<b class="pcg-sub">'+esc(p.title)+'</b>'+String(p.text||'').split(' / ').map(t=>'<span class="pcg-line">'+esc(t)+'</span>').join('')+p.tiers.map(t=>'<span class="pcg-line">'+pcgTier(t[0])+' '+pcgWon(t[1])+(t[2]?' ('+esc(t[2])+')':'')+'</span>').join('');
  if(x.promo)put('프로모션',promoBlock(x.promo));
  if(x.promo2)put('프로모션2',promoBlock(x.promo2));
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
 function partnerCardGuidePages(c){
  const det=window.PARTNER_CARD_DETAILS||{};
  return selectedPartnerCards(c).map(id=>{
   const x=det[id];if(!x)return '';
   const main=x.promo?x.promo.tiers.map(t=>[t[0],t[1],t[2]||'']):x.base.tiers.map(t=>[t[0],t[1],'']);
   const promoLabel=x.promo?'프로모션 포함':'기본 할인 (프로모션 없음)';
   const sub=[x.base.cond?'['+x.base.cond+']':'',x.kind].filter(Boolean).join(' · ')+' · 2026년 12월 기준';
   return '<section class="pv-section partner-card-guide" data-partner-card="'+esc(id)+'"><div class="pcg-head"><div class="pcg-title"><span class="pcg-badge">'+esc(x.carrier)+'</span><h3>'+esc(x.name)+'</h3><p>'+esc(sub)+'</p></div>'+(x.qrImage?'<div class="pcg-qr"><img src="'+esc(x.qrImage)+'" alt="'+esc(x.name)+' 발급·이벤트 QR"><span>발급·이벤트 QR</span></div>':'')+'</div>'
    +'<h4 class="pcg-h">전월실적별 월 할인액</h4><table class="pcg-tiers"><thead><tr><th>전월실적 구간</th><th>월 할인액</th><th>24개월 총 할인액</th><th>프로모션</th></tr></thead><tbody>'+main.map(t=>'<tr><td>'+pcgTier(t[0])+'</td><td><strong>'+pcgWon(t[1])+'</strong>'+(t[2]?'<small>'+esc(t[2])+'</small>':'')+'</td><td>'+pcgWon(t[1]*24)+'</td><td>'+promoLabel+'</td></tr>').join('')+'</tbody></table>'
    +'<h4 class="pcg-h">카드 기본 정보</h4>'+pcgRows(x)
    +'<p class="pv-note pcg-source">제휴카드 안내서 2026년 12월 기준. 혜택 내용은 카드사 사정에 따라 바뀔 수 있으니 자세한 내용은 카드사 안내를 확인해 주세요.</p></section>';
  }).join('');
 }
 proposalGuide=(data,index)=>documentHtml('proposal',data,String(index));
 switchComparisonGuide=data=>documentHtml('comparison',data);
 customerQuote=result=>documentHtml('customer',switchComparisonData(),String(result.index));
 render();
})();
