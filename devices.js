// Store-provided full-payment prices. All entries are 256GB, in KRW.
const devicePriceDate='2026-12-10';
const devicePriceRows=[
 ['아이폰18프로',1990000,[97,110,73,92,70,100]],
 ['아이폰18프로맥스',2190000,[178,154,136,155,132,162],true],
 ['아이폰 듀오',3290000,[248,239,238,247,253,254]],
 ['플립8',1683000,[41,50,46,42,23,27]],
 ['폴드8 와이드',2278000,[103,85,83,96,86,79]],
 ['폴드8 울트라',2577000,[130,139,136,132,113,117]],
 ['S26',1254000,[-4,1,-29,-11,-35,-17]],
 ['S26+',1452000,[16,21,1,25,-15,16]],
 ['S26울트라',1797400,[50,55,36,60,20,51]],
 ['S26FE',946000,[10,12,16,16,15,17]],
 ['아이폰17 NP',1452000,[56,43,27,38,28,62]],
 ['아이폰17에어',1584000,[45,51,34,53,39,73]],
 ['아이폰17프로',1782000,[89,81,65,71,59,93]],
 ['아이폰17프로맥스',1980000,[159,152,128,134,131,155],true],
 ['아이폰17E (KT 공시)',990000,[95,90,45,45,86,86]],
 ['플립7',1485000,[51,80,null,null,null,null]],
 ['폴드7',2379300,[143,167,null,null,null,null]]
];
// null = 그 통신사 시세표 칸이 비어 있음(오늘 시세 없음). 0원으로 계산하지 않는다.
// Official eligibility checked 2026-11-18; maintenance months are store conditions.
function deviceInsurance(member,index,day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})){
 const d=member.device, row=devicePriceRows.find(row=>row[0]===d?.model);
 if(d?.model==='보급형')return '일반 파손보험';
 if(!row)return '';
 const duo=/듀오|Duo/i.test(row[0]), fold=/폴드/.test(row[0]), flip=/플립/.test(row[0]), iphone=/아이폰/.test(row[0]);
 if(index===0)return duo?'아이폰 Duo 전용 보험 · T 올케어+6 i파손F':fold||flip?'폴드 파손보험':iphone?'아이폰 파손보험':'일반 파손보험';
 if(index===1){
  if(fold)return 'KT 365 폰케어 폴드 보험 (분실·도난·파손)';
  if((duo||/^아이폰18/.test(row[0]))&&day>='2026-09-18'&&day<='2026-11-30')return '폰케어 i18 파손 보험';
  if(duo)return '폰케어 iDuo 보험 (분실·파손)';
  // The Flip8 promotion ended on 2026-10-31. Standard damage cover permits Flip.
  return '일반 파손보험';
 }
 if(duo||fold||flip)return '폴드 파손보험';
 // 512GB retail price is not the manually entered discounted selling price.
 if(d.capacity==='512'&&row[1]<=1000000)return '';
 return (iphone?'아이폰 파손보험':'일반 파손보험')+(row[1]<=1000000?' (100만원 이하)':'');
}
function applyDeviceInsurance(member){
 member.options.forEach((option,index)=>{option.insurance=deviceInsurance(member,index);});
}
function deviceInsurancePreview(member){
 if(!member.device?.model)return '';
 const rows=carriers.map((carrier,index)=>{
  const option=member.options[index], item=extras.find(e=>e[0]===carrier&&e[1]===option.insurance);
  const recommended=deviceInsurance(member,index);
  return [carrier,item?item[1]:'미선택',item?money(item[2])+' · '+extraHoldingLabel(item):'—',
    index===2&&!recommended?'512GB 출고가 확인 후 보험 직접 선택':option.insurance===recommended?'모델 기준 적용':'직접 변경'];
 });
 return '<h4>모델별 보험</h4><div class="scroll">'+table(['통신사','선택 보험','월 보험료 · 유지기간','적용 기준'],rows)+'</div>'+
 '<p class="hint">모델을 변경하면 3사 보험이 자동 선택됩니다. 보험은 통신사별 요금제·보험·부가서비스에서 변경하거나 해제할 수 있습니다. SKT·LG의 폴드 파손보험은 플립도 대상이며, LG 아이폰 Duo는 폴더블 보험 기준입니다. LG는 할인 판매가가 아닌 출고가 100만원 기준으로 구분합니다. 유지기간은 매장 조건이며 보험사의 보장기간과 다릅니다. 공식 상품 기준 확인일 2026.11.18.</p>';
}
function deviceAddonSurcharge(member,index){
 if(member.device?.model==='보급형')return {items:[],total:0};
 const opt=member.options[index],selected=opt.extras??[];
 const insurance=extras.some(e=>e[0]===carriers[index]&&e[1]===opt.insurance&&e[1].includes('보험'));
 const rules=index===0?[['마이스마트콜',50000,selected.includes('마이스마트콜')],['보험',50000,insurance]]:
   index===1?[['필수팩',70000,selected.includes('필수팩')],['티빙 스탠다드 + 스타벅스',70000,selected.includes('티빙 스탠다드 + 스타벅스')],['보험',50000,insurance]]:
   [['V컬러링 + 벨링콘텐츠팩',50000,selected.includes('V컬러링 + 벨링콘텐츠팩')],['교보문고 + 구글원',50000,selected.includes('교보문고 + 구글원')],['보험',50000,insurance]];
 const items=rules.filter(r=>!r[2]).map(([name,amount])=>({name,amount}));
 return {items,total:items.reduce((s,i)=>s+i.amount,0)};
}
// 제휴카드 할인: 가족 구성원별 입력(member.device.partnerCard, 원). 할부 추가금 전 기기값에서 빼고, 마이너스면 그 절댓값을 그 구성원의 익월 송금액으로 본다.
function partnerCardAmount(member){return Math.max(0,Math.round(Number(member?.device?.partnerCard)||0));}
function deviceQuote(member,index){
 const d=member.device;
 if(!d?.model)return null;
 const budget=d.model==='보급형';
 const row=budget?['보급형',0]:devicePriceRows.find(row=>row[0]===d.model);
 if(!row)return {missing:true,unavailable:true};
 const change=member.carrier===carriers[index]?'change':'move';
 if(!budget&&d.capacity!=='512'&&row[2][index*2+(change==='change'?1:0)]==null)return {missing:true,unavailable:true};
 const baseCash=budget?(d['budgetCash_'+index]==null||d['budgetCash_'+index]===''?0:Number(d['budgetCash_'+index])):d.capacity==='512'?(d['custom512_'+index]==null||d['custom512_'+index]===''?null:Number(d['custom512_'+index])):row[2][index*2+(change==='change'?1:0)]*10000;
 if(baseCash===null||!Number.isFinite(baseCash))return {missing:true,budget};
 const surcharge=deviceAddonSurcharge(member,index),partnerCard=partnerCardAmount(member);
 const cash=baseCash+surcharge.total-partnerCard;
 const selection=selectionTerm(member.options[index])>0;
 if(!budget&&selection!==!!row[3])return {agreementIssue:true,selection:!!row[3]};
 const term=Number(d.term)||0;
 const installmentSurcharge=term?Math.round(Math.max(0,cash)*.1):0;
 const adjusted=cash+installmentSurcharge;
 const principal=Math.max(0,adjusted);
 const budgetSupport=budget?Math.max(0,Math.round(Number(d['budgetSupport_'+index])||0)):0;
 const payout=Math.max(0,-adjusted)+budgetSupport;
 const rate=.059/12;
 const monthly=term?principal*rate/(1-Math.pow(1+rate,-term)):0;
 const payments=[];
 let balance=principal;
 for(let n=0;n<term;n++){
   const interest=Math.round(balance*rate);
   const payment=n===term-1?balance+interest:Math.min(Math.round(monthly),balance+interest);
   payments.push(payment);
   balance-=payment-interest;
 }
 return {model:budget?(String(d.budgetModel||'').trim()||'모델명 미입력'):row[0],capacity:d.capacity,change,term,cash,baseCash,surcharge,installmentSurcharge,partnerCard,budgetSupport,principal,payout,payments,
   fee:payments.reduce((a,b)=>a+b,0)- (term?principal:0),selection:budget?selection:!!row[3]};
}
function partnerCardLine(d){return d?.partnerCard?'제휴카드 할인 −'+money(d.partnerCard):'';}
function partnerCardTotal(members,index){return members.reduce((total,m)=>total+(deviceQuote(m,index)?.partnerCard||0),0);}
// 제휴카드 할인이 1원이라도 들어간 견적에는 카드사 문의 멘트를 반드시 붙인다(2026-12-10 사장님 지시). 할인이 0이면 빈 문자열.
const partnerCardInquiryText='카드 혜택은 발급 전 카드사에 꼭 문의하세요.';
function partnerCardInquiry(members,index){return partnerCardTotal(members,index)>0?partnerCardInquiryText:'';}
// 통신사별 제휴카드 안내(손님 출력용) 버튼 3개. 새 탭으로 partner-card-info.html 을 연다. 월 갱신은 partner-cards/list.js 한 곳만 고친다.
function partnerCardGuideButtons(){return '<div class="partner-card-guide"><span>손님께 드릴 제휴카드 안내 출력</span>'+[['skt','SKT'],['kt','KT'],['lgu','LG U+']].map(c=>'<a class="outline" href="partner-card-info.html?c='+c[0]+'" target="_blank" rel="noopener" data-partner-card-guide="'+c[0]+'">'+c[1]+' 제휴카드 안내</a>').join('')+'</div>';}
function partnerCardNote(members,index){const parts=members.map((m,i)=>{const d=deviceQuote(m,index);return d?.partnerCard?'가족 '+(i+1)+' −'+money(d.partnerCard):'';}).filter(Boolean);return parts.length?'제휴카드 할인 '+parts.join(' / ')+' · 각 회선 기기값에서 차감':'';}
function deviceControls(member){
 const d=member.device??={model:'',capacity:'256',change:'move',term:'0',custom512_0:'',custom512_1:'',custom512_2:''};
 return '<details class="device-fields"><summary>기기 선택 · 완납 / 할부</summary><p class="hint">시세 적용일 '+devicePriceDate+' · 할부 추가금 완납금액의 10% · 연 5.9% · 512GB 가격은 미가입 추가금을 더하기 전 기준가를 원 단위로 입력</p><div class="fields">'+
 choose('모델','model',[['','기기값 미포함'],['보급형','보급형 · 요금제·기기값 직접 입력'],...devicePriceRows.map(r=>[r[0],r[0]+(r[3]?' · 선택약정':'')+(r[2].some(v=>v==null)?' · '+carriers.filter((c,i)=>r[2][i*2]!=null||r[2][i*2+1]!=null).join('·')+'만 시세':'')])])+
 choose('용량','capacity',[['128','128GB (보급형)'],['256','256GB'],['512','512GB']])+
 '<p class="hint">개통 유형은 현재 통신사 기준 자동 적용: 현재 통신사는 기기변경, 다른 통신사는 번호이동</p>'+
 choose('납부 방식','term',[['0','완납'],['24','24개월'],['30','30개월'],['36','36개월']])+
 carriers.map((carrier,i)=>'<label>'+carrier+' 512GB 완납 가격 (원)<input type="number" step="1" data-key="custom512_'+i+'"></label>').join('')+'</div><div class="budget-device-panel" hidden><h4>보급형 · 개통 / 유지 후 요금제 직접 선택</h4><label>모델명<input type="text" data-key="budgetModel" maxlength="80" placeholder="예: 갤럭시 A36"></label><p class="hint">첫 6개월 요금제와 이후 요금제만 선택해도 견적을 볼 수 있습니다. 완납 기준가를 비우면 0원 기준으로 계산하며, 실제 기기값이 있으면 입력하세요. 일반 파손보험이 자동 선택됩니다. 필요한 경우 통신사별 설정에서 변경할 수 있습니다. 보급형은 보험·부가서비스 미가입 추가금이 없습니다. 할부 선택 시 원금의 10% 추가금과 연 5.9% 이자는 반영됩니다.</p><div class="fields">'+carriers.map((carrier,i)=>'<div data-budget="'+i+'"><strong>'+carrier+'</strong><label>첫 6개월 개통 요금제<select data-budget-initial="'+i+'">'+option('','직접 선택해 주세요')+frequentPlans.filter(p=>p[0]===carrier&&!p[1].includes('기존 이용')).map(p=>option(p[1],planLabel(p)+' · '+money(p[2]))).join('')+'</select></label><label>6개월 이후 변경 요금제<select data-budget-after="'+i+'">'+option('','자동 추천 요금제')+frequentPlans.filter(p=>p[0]===carrier&&!p[1].includes('기존 이용')).map(p=>option(p[1],planLabel(p)+' · '+money(p[2]))).join('')+'</select></label><label>보급형 완납 기준가 (원)<input type="number" step="1" data-budget-cash="'+i+'"></label><label>고객 지급 지원금 (원)<input type="number" min="0" step="1" data-budget-support="'+i+'" placeholder="예: 100000"></label><small>기기값·월요금과 별도 지급하며 총비용에서 1회 차감합니다.</small></div>').join('')+'</div></div><p class="hint">마이너스 금액은 고객 지급액입니다. 할부는 양수인 완납금액에 10%를 더한 금액을 기준으로 계산합니다. 마이너스 지급금에는 추가하지 않습니다.</p><details class="partner-card-fields"'+(partnerCardAmount(member)?' open':'')+'><summary>제휴카드 할인 <span>누르면 이 회선 할인액을 입력할 수 있어요</span></summary><label>제휴카드 할인액 (원)<input type="number" min="0" step="1" data-key="partnerCard" placeholder="예: 540000"></label><p class="hint">이 회선 기기값(할부 추가금 전)에서 뺍니다. 기기값보다 크면 남는 금액을 이 회선 익월 송금액으로 드립니다. 비워 두면 0원입니다.</p></details>'+partnerCardGuideButtons()+'<div class="device-preview" aria-live="polite"></div><div class="device-insurance-preview" aria-live="polite"></div></details>';
}
function quotePayout(result,members){
 const mobile=members.reduce((total,m)=>total+(deviceQuote(m,result.index)?.payout||0),0)+(result.simSupport||0);
 const internet=result.cashGift||0;
 return {mobile,internet,total:mobile+internet};
}
function familySettlementGuide(result,members){
 const rows=members.map((m,i)=>{const d=deviceQuote(m,result.index);return {label:'가족 '+(i+1),model:d?.model||'기기 구매 없음',cash:d&&!d.term?d.principal:0,loan:d?.term?d.principal:0,payout:(d?.payout||0)+simMoveSupport(m,result.index)};});
 if(!rows.some(r=>r.cash||r.loan||r.payout)&&!result.cashGift&&!members.some(m=>m.device?.model))return '';
 const totals=rows.reduce((sum,r)=>({cash:sum.cash+r.cash,loan:sum.loan+r.loan,payout:sum.payout+r.payout}),{cash:0,loan:0,payout:0});
 const tableRows=rows.map(r=>[r.label,r.model,money(r.cash),money(r.loan),money(r.payout)]);
 if(result.cashGift)tableRows.push(['인터넷·TV 공통','현금 사은품','—','—',money(result.cashGift)]);
 tableRows.push(['가족 전체 합계','',money(totals.cash),money(totals.loan),money(totals.payout+(result.cashGift||0))]);
 return '<div class="quote-section family-settlement"><h4>가족별 기기값 · 송금액 한눈에 보기</h4>'+table(['구성원','기기','기기 완납 납부액','할부원금','송금받을 금액'],tableRows)+(partnerCardNote(members,result.index)?'<p class="partner-card-line">'+partnerCardNote(members,result.index)+'</p>':'')+(partnerCardInquiry(members,result.index)?'<p class="partner-card-line partner-card-inquiry"><b>'+partnerCardInquiry(members,result.index)+'</b></p>':'')+'<p class="hint">완납 납부액과 송금액은 각각 별도 정산합니다. 할부 선택 시 완납 납부액은 0원이며, 할부원금에는 10% 추가금이 포함됩니다. 할부이자는 월 할부금에 반영됩니다. 송금액은 기기·보급형·유심이동 지원금과 인터넷 사은품 합계입니다.</p></div>';
}
function deviceGuide(result,members){
 const cards=members.map((m,i)=>{
  const d=deviceQuote(m,result.index);
  if(!d)return '<div class="device-quote-card"><strong>가족 '+(i+1)+'</strong><p>기기 미선택 · 기기값은 이 견적에 포함되지 않습니다.</p></div>';
  if(d.missing||d.agreementIssue)return '';
  const activation=new Date(consultationDate(state.conditions)),payday=new Date(Date.UTC(activation.getUTCFullYear(),activation.getUTCMonth()+2,0)).toISOString().slice(0,10);
  const bankCard='';
  return '<div class="device-quote-card"><div class="sectionhead"><strong>가족 '+(i+1)+' · '+esc(d.model)+' '+esc(d.capacity)+'GB</strong><span class="quote-chip">'+(d.change==='change'?'기기변경':'번호이동')+' · '+(d.term?d.term+'개월 할부':'완납')+'</span></div><div class="device-quote-money"><div><span>'+(d.term?'할부원금':'기기 완납금액')+'</span><strong>'+money(d.principal)+'</strong></div>'+
   (d.payout?'<div class="payout"><span>고객 지급 지원금</span><strong>'+money(d.payout)+'</strong></div>':d.principal===0?'<div class="payout"><span>기기값</span><strong>0원</strong></div>':'')+
   (d.term?'<div class="payout"><span>월 할부금 · 이자 포함</span><strong>'+money(d.payments[0]||0)+'</strong></div>':'')+'</div>'+
   '<p class="hint">기준 시세 '+money(d.baseCash)+' · '+(d.change==='change'?'기기변경':'번호이동')+' / 할부 추가금 '+money(d.installmentSurcharge)+' / 미가입 기기 추가금 '+money(d.surcharge.total)+(d.surcharge.items.length?' · '+d.surcharge.items.map(i=>esc(i.name)+' '+money(i.amount)).join(' / '):'')+'</p>'+(d.partnerCard?'<p class="partner-card-line">'+partnerCardLine(d)+'</p>':'')+
   (d.term?'<p class="hint">연 5.9% · 총 할부이자 '+money(d.fee)+' · '+d.term+'회 납부 후 종료 · 마지막 회차 '+money(d.payments.at(-1)||0)+'</p>':'<p class="hint">월 기기 할부금 0원 · 완납액과 지원금은 개통 시 별도 정산합니다.</p>')+bankCard+'</div>';
 }).join('');
 const payout=quotePayout(result,members),account=members.find(m=>m.payoutBank||m.payoutAccount||m.payoutHolder)||members[0];
 const activation=new Date(consultationDate(state.conditions)),payday=new Date(Date.UTC(activation.getUTCFullYear(),activation.getUTCMonth()+2,0)).toISOString().slice(0,10);
 const transfer=payout.total?'<div class="customer-payout-account"><div><span>익월 말 송금액 · 가족 전체 합계</span><strong>'+money(payout.total)+'</strong><small>휴대폰 '+money(payout.mobile)+' / 인터넷 '+money(payout.internet)+'</small><small>송금 예정일 '+payday+'</small></div><dl><dt>송금받으실 은행</dt><dd>'+esc(account.payoutBank||'________________________')+'</dd><dt>예금주</dt><dd>'+esc(account.payoutHolder||'________________________')+'</dd><dt>계좌번호</dt><dd>'+esc(account.payoutAccount||'________________________________')+'</dd></dl></div>':'';
 return '<div class="quote-section"><h4>휴대폰 기기값 · 완납 / 할부</h4>'+cards+familySettlementGuide(result,members)+transfer+'<p class="hint">시세 '+devicePriceDate+' · 고객 지급 지원금은 시세표의 마이너스 금액 기준이며 통신사 공통지원금과는 별개입니다.</p></div>';
}

function devicePreview(member){
 if(!member.device?.model)return '<p class="hint">모델을 선택하면 완납금액과 할부금이 표시됩니다.</p>';
 const rows=carriers.map((carrier,index)=>{
   const quotes=[0,24,30,36].map(term=>deviceQuote({...member,device:{...member.device,term:String(term)}},index));
   const cash=quotes[0];
   if(cash.missing)return [carrier,'확인 필요','—',cash.unavailable?'오늘 시세 없음':cash.budget?'보급형 가격 입력 필요':'512GB 가격 입력 필요','—','—','—'];
   if(cash.agreementIssue)return [carrier,'확인 필요','—','개통 할인 방식 확인','—','—','—'];
   return [carrier,cash.change==='change'?'기기변경':'번호이동',money(cash.baseCash),cash.payout?'고객 지급 '+money(cash.payout):money(cash.principal),
     ...quotes.slice(1).map(q=>money(q.payments[0]||0)+'/월'+(q.payout?' · 지급 '+money(q.payout):''))];
 });
 return '<div class="scroll">'+table(['통신사','개통 유형','기준 시세 · 추가금 전','완납 · 추가금 포함','24개월','30개월','36개월'],rows)+
 '</div>'+(partnerCardAmount(member)?'<p class="partner-card-line">제휴카드 할인 −'+money(partnerCardAmount(member))+' · 3사 기기값에서 차감</p><p class="partner-card-line partner-card-inquiry"><b>'+partnerCardInquiryText+'</b></p>':'')+'<p class="hint">보험·부가서비스 미가입 기기 추가금 반영: '+carriers.map((c,i)=>c+' '+money(deviceAddonSurcharge(member,i).total)).join(' / ')+'. 할부 추가금 완납금액의 10%와 연 5.9% 포함. 마지막 회차는 원 단위 조정됩니다.</p>';
}
