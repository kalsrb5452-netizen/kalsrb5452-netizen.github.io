// Store-provided full-payment prices. All entries are 256GB, in KRW.
const devicePriceDate='2027-01-01';
const devicePriceRows=[
 ['아이폰18프로',1990000,[101,122,71,87,70,89]],
 ['아이폰18프로맥스',2190000,[178,167,134,150,132,151],true],
 ['아이폰 듀오',3290000,[248,252,241,242,253,254]],
 ['플립8',1683000,[43,59,34,37,29,32]],
 ['폴드8 와이드',2278000,[113,104,86,96,92,84]],
 ['폴드8 울트라',2577000,[133,149,124,127,108,111]],
 ['S26',1254000,[5,16,-23,-11,-30,-11]],
 ['S26+',1452000,[25,36,7,25,-10,22]],
 ['S26울트라',1797400,[60,71,42,60,25,57]],
 ['S26FE',1045000,[16,37,21,21,22,24]],
 ['아이폰17 NP',1452000,[61,49,31,38,33,64]],
 ['아이폰17에어',1584000,[51,57,36,46,44,78]],
 ['아이폰17프로',1782000,[95,87,69,71,64,98]],
 ['아이폰17프로맥스',1980000,[164,158,132,134,136,160],true],
 ['아이폰17E (KT 공시)',990000,[100,96,50,50,91,91]],
 ['플립7',1485000,[60,89,90,90,91,91]],
 ['폴드7',2379300,[149,173,179,179,180,97]]
];
// 제휴카드 결합 시세: 울산점 피땀 미리보기 시세표 E86(제휴카드 할인) 체크 켜짐 때의 표시값(만원).
// 견적에서는 카드 적용 마진 차이 계산(partnerCardMarginAdd)에만 쓴다. 기본 기기값은 위 devicePriceRows(체크 꺼짐 표시값).
const devicePriceCardRows={
 '아이폰18프로':[51,72,21,37,20,39],
 '아이폰18프로맥스':[128,117,84,100,82,101],
 '아이폰 듀오':[198,202,191,192,203,204],
 '플립8':[-7,9,-16,-13,-21,-18],
 '폴드8 와이드':[63,54,36,46,42,34],
 '폴드8 울트라':[83,99,74,77,58,61],
 'S26':[-45,-34,-73,-61,-80,-61],
 'S26+':[-25,-14,-43,-25,-60,-28],
 'S26울트라':[10,21,-8,10,-25,7],
 'S26FE':[-35,-13,-30,-30,-29,-27],
 '아이폰17 NP':[11,-1,-19,-12,-17,14],
 '아이폰17에어':[1,7,-14,-4,-6,28],
 '아이폰17프로':[45,37,19,21,14,48],
 '아이폰17프로맥스':[114,108,82,84,86,110],
 '아이폰17E (KT 공시)':[50,46,0,0,41,41],
 '플립7':[10,39,40,40,41,41],
 '폴드7':[99,123,129,129,130,47]
};
// 제휴카드 선택 목록: 울산점 피땀 미리보기(1vKGEDjAtQ4vPNJsQlTTvuwgVbWQkURLH9PsffhRcqzM) '시세 상세내역' A3:C42, 2026-12-11 읽음.
// tiers = [전월실적 기준(원), 월 할인(원)]. 프로모션이 있으면 '전월실적별 할인(기본+추가)', 없으면 기본할인. 24개월 합계 = 월 할인 × 24(부가세 제외 없음).
// months36: 시트에 36개월 할인/할부가 함께 적힌 카드(견적은 24개월 합계만 반영). 제외 카드는 partnerCardRatesExcluded 참고.
const partnerCardRates={
 'SKT':[
  {id:'SKT-4',row:4,name:"T 라이트 KB국민카드",short:"T 라이트 KB국민카드",issuer:"국민카드",kind:"프로모션(기본+추가)",tiers:[[300000,25000],[700000,26000],[1000000,27000]]},
  {id:'SKT-5',row:5,name:"T나는혜택 삼성카드",short:"T나는혜택 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[300000,20000],[700000,21000],[1200000,22000]]},
  {id:'SKT-6',row:6,name:"T라이트 삼성카드 (※갤럭시 전용)",short:"T라이트 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[400000,22000],[800000,23000],[1200000,24000]],months36:true},
  {id:'SKT-7',row:7,name:"T PREMIUM 삼성카드 (AMEX)",short:"T PREMIUM 삼성카드 (AMEX)",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[800000,35000],[1600000,50000],[2500000,70000]],months36:true},
  {id:'SKT-8',row:8,name:"현대카드 M Edition3 (라이트할부형 2.0)",short:"현대카드 M Edition3 (라이트할부형 2.0)",issuer:"현대카드",kind:"프로모션(기본+추가)",tiers:[[500000,29000],[1000000,31000]]},
  {id:'SKT-9',row:9,name:"현대카드 M Edition3 (통신할인형 2.0)",short:"현대카드 M Edition3 (통신할인형 2.0)",issuer:"현대카드",kind:"프로모션(기본+추가)",tiers:[[500000,29000],[1000000,31000]]},
  {id:'SKT-10',row:10,name:"신한 파인애플카드 (※아이폰 전용)",short:"신한 파인애플카드",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[300000,22000],[700000,24000]],months36:true},
  {id:'SKT-11',row:11,name:"T라이트 신한카드",short:"T라이트 신한카드",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[300000,22000],[700000,24000]]},
  {id:'SKT-12',row:12,name:"SK T&LIFE 신한카드",short:"SK T&LIFE 신한카드",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[300000,19000],[700000,20000],[1200000,21000]]},
  {id:'SKT-13',row:13,name:"NH농협 T라이트카드",short:"NH농협 T라이트카드",issuer:"농협카드",kind:"프로모션(기본+추가)",tiers:[[400000,23000],[800000,29000]]},
  {id:'SKT-14',row:14,name:"T라이트 우리카드",short:"T라이트 우리카드",issuer:"우리카드",kind:"프로모션(기본+추가)",tiers:[[400000,21000],[800000,26000],[1200000,28000]]},
  {id:'SKT-15',row:15,name:"T라이트 롯데카드",short:"T라이트 롯데카드",issuer:"롯데카드",kind:"프로모션(기본+추가)",tiers:[[500000,35000],[1000000,36000]]}
 ],
 'KT':[
  {id:'KT-17',row:17,name:"KT 할부 Plus KB국민카드",short:"KT 할부 Plus KB국민카드",issuer:"국민카드",kind:"프로모션(기본+추가)",tiers:[[300000,25000],[700000,26000],[1000000,27000]]},
  {id:'KT-18',row:18,name:"KT 삼성카드",short:"KT 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[300000,20000],[700000,21000],[1200000,22000]]},
  {id:'KT-19',row:19,name:"KT 할부 S 삼성카드",short:"KT 할부 S 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[400000,22000],[800000,23000],[1200000,24000]],months36:true},
  {id:'KT-20',row:20,name:"KT 가족만족 할부 신한카드",short:"KT 가족만족 할부 신한카드",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[300000,22000],[700000,24000]]},
  {id:'KT-21',row:21,name:"현대카드 M Edition3 (통신할인형 2.0)",short:"현대카드 M Edition3 (통신할인형 2.0)",issuer:"현대카드",kind:"프로모션(기본+추가)",tiers:[[500000,29000],[1000000,31000]]},
  {id:'KT-22',row:22,name:"현대카드 M Edition3 (청구할인형 2.0)",short:"현대카드 M Edition3 (청구할인형 2.0)",issuer:"현대카드",kind:"기본할인(프로모션 없음)",tiers:[[1000000,22000],[1500000,40000]],months36:true},
  {id:'KT-23',row:23,name:"현대카드 M Edition3 (청구할인형)",short:"현대카드 M Edition3 (청구할인형)",issuer:"현대카드",kind:"기본할인(프로모션 없음)",tiers:[[300000,13000],[700000,18000]]},
  {id:'KT-24',row:24,name:"KT 할부 롯데카드",short:"KT 할부 롯데카드",issuer:"롯데카드",kind:"프로모션(기본+추가)",tiers:[[500000,35000],[1000000,36000]]},
  {id:'KT-25',row:25,name:"KT SUPER DC BC 바로카드",short:"KT SUPER DC BC 바로카드",issuer:"BC카드",kind:"프로모션(기본+추가)",tiers:[[400000,13000],[800000,14000],[1200000,15000]]},
  {id:'KT-26',row:26,name:"KT 할부 Plus NH농협카드",short:"KT 할부 Plus NH농협카드",issuer:"농협카드",kind:"프로모션(기본+추가)",tiers:[[400000,22000],[800000,24000],[1200000,27000]]},
  {id:'KT-27',row:27,name:"KT Plus 우리카드",short:"KT Plus 우리카드",issuer:"우리카드",kind:"기본할인(프로모션 없음)",tiers:[[400000,10000],[800000,15000],[1200000,20000]]},
  {id:'KT-28',row:28,name:"KT 36 Plus 우리카드",short:"KT 36 Plus 우리카드",issuer:"우리카드",kind:"프로모션(기본+추가)",tiers:[[400000,21000],[800000,26000],[1200000,28000]],months36:true}
 ],
 'LG U+':[
  {id:'LGU-30',row:30,name:"LGU+ 라이트할부 ‖ KB국민카드",short:"LGU+ 라이트할부 KB국민카드",issuer:"국민카드",kind:"프로모션(기본+추가)",tiers:[[300000,25000],[700000,26000],[1000000,27000]]},
  {id:'LGU-31',row:31,name:"LG U+ 삼성카드",short:"LG U+ 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[300000,20000],[700000,21000],[1200000,22000]]},
  {id:'LGU-32',row:32,name:"현대카드 M Edition3 (통신할인형 2.0)",short:"현대카드 M Edition3 (통신할인형 2.0)",issuer:"현대카드",kind:"프로모션(기본+추가)",tiers:[[500000,29000],[1000000,31000]]},
  {id:'LGU-33',row:33,name:"LG U+ 애플리즘 신한카드 (※아이폰 전용)",short:"LG U+ 애플리즘 신한카드",issuer:"신한카드",kind:"기본할인(프로모션 없음)",tiers:[[300000,10000],[700000,15000]]},
  {id:'LGU-34',row:34,name:"스마트플랜 Plus 신한카드",short:"스마트플랜 Plus 신한카드",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[300000,22000],[700000,24000]]},
  {id:'LGU-35',row:35,name:"LG U+ Bora 신한카드 BigPlus",short:"LG U+ Bora 신한카드 BigPlus",issuer:"신한카드",kind:"프로모션(기본+추가)",tiers:[[400000,22000],[800000,24000]]},
  {id:'LGU-36',row:36,name:"더 심플 하나카드",short:"더 심플 하나카드",issuer:"하나카드",kind:"기본할인(프로모션 없음)",tiers:[[300000,10000],[800000,15000]]},
  {id:'LGU-38',row:38,name:"LG U+ X 36 우리카드",short:"LG U+ X 36 우리카드",issuer:"우리카드",kind:"프로모션(기본+추가)",tiers:[[400000,21000],[800000,26000],[1200000,28000]],months36:true},
  {id:'LGU-39',row:39,name:"LG U+ X 우리카드",short:"LG U+ X 우리카드",issuer:"우리카드",kind:"기본할인(프로모션 없음)",tiers:[[400000,10000],[800000,15000],[1200000,20000]],months36:true},
  {id:'LGU-40',row:40,name:"LG U+ 라이트 삼성카드",short:"LG U+ 라이트 삼성카드",issuer:"삼성카드",kind:"프로모션(기본+추가)",tiers:[[400000,22000],[800000,23000],[1200000,24000]],months36:true},
  {id:'LGU-41',row:41,name:"LG U+ X LOCA 라이트할부",short:"LG U+ X LOCA 라이트할부",issuer:"롯데카드",kind:"프로모션(기본+추가)",tiers:[[500000,34000],[1000000,35000]]},
  {id:'LGU-42',row:42,name:"LG U+ X LOCA 롯데카드",short:"LG U+ X LOCA 롯데카드",issuer:"롯데카드",kind:"프로모션(기본+추가)",tiers:[[300000,21000],[700000,22000],[1200000,23000]]}
 ]
};
const partnerCardRatesExcluded=[{"carrier": "LGU", "row": 37, "name": "U+Family 하나카드", "reason": "시트 기본할인 없음(-), 프로모션은 통신요금 비례 \"최대\" 금액이라 고정 할인액이 없음"}];
// 예전 '제휴카드 결합 시세 적용' 체크(conditions.partnerCardPrice)는 피땀 시세표에서 고른 KB국민카드 최저 구간(24개월 600,000원)으로 읽는다.
const partnerCardLegacyDefault={'SKT':'SKT-4','KT':'KT-17','LG U+':'LGU-30'},partnerCardLegacyTotal=600000;
// 시트 E86 적용 시세(devicePriceCardRows)에 반영된 통신사별 카드 24개월 할인액: SK(0,1)=T 라이트 KB국민카드 600,000원, KT(2,3)·LG(4,5)=KB국민카드 600,000원. (2026-12-24 15시: 시트 SK 선택 롯데카드→KB국민카드)
const partnerCardSheetCardTotal=[600000,600000,600000,600000,600000,600000];
// 피땀 시세표 E86 체크가 켜지면 마진이 10→20만원으로 바뀐다. 카드를 고르면 그 차이(시트 결합 시세 − 결합 전 시세 + 시트 기준 카드 할인액, 칸별)를 더하고 고른 카드 24개월 합계를 뺀다.
// false로 바꾸면 결합 전 시세 − 카드 24개월 합계만 계산한다.
const partnerCardSheetMargin=true;
function partnerCardMarginAdd(model,cell){const card=devicePriceCardRows[model],row=devicePriceRows.find(r=>r[0]===model);if(!partnerCardSheetMargin||!card||!row||card[cell]==null||row[2][cell]==null)return 0;const sheetCard=partnerCardSheetCardTotal[cell]??partnerCardLegacyTotal;return card[cell]*10000-row[2][cell]*10000+sheetCard;}
function partnerCardTierLabel(t){return '전월 '+(t[0]/10000)+'만원 이상 월 '+money(t[1]);}
function partnerCardChoice(member,index){const d=member?.device,list=partnerCardRates[carriers[index]]||[],card=list.find(c=>c.id===d?.['card_'+index]);if(!card)return null;const ti=Math.min(card.tiers.length-1,Math.max(0,Number(d['cardTier_'+index])||0)),tier=card.tiers[ti];return {card,tierIndex:ti,tier,monthly:tier[1],total:tier[1]*24};}
function partnerCardEligible(member){const d=member?.device;return !!(d?.model&&d.model!=='보급형'&&devicePriceCardRows[d.model]);}
function migratePartnerCardState(st){if(!st?.conditions?.partnerCardPrice){if(st?.conditions)delete st.conditions.partnerCardPrice;return st;}(st.members||[]).forEach(m=>{if(!m.device)return;carriers.forEach((c,i)=>{if(!m.device['card_'+i]){m.device['card_'+i]=partnerCardLegacyDefault[c];m.device['cardTier_'+i]='0';}});});delete st.conditions.partnerCardPrice;return st;}
function partnerCardTierOptions(member,index){const ch=partnerCardChoice(member,index);return ch?ch.card.tiers.map((t,i)=>'<option value="'+i+'">'+(t[0]/10000)+'만원↑ 월 '+money(t[1])+' · 24개월 '+money(t[1]*24)+'</option>').join(''):'<option value="0">카드를 먼저 고르세요</option>';}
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
// 제휴카드 할인: 2026-12-11 16:00 사장님 지시로 직접 입력 칸(member.device.partnerCard)은 없앴다. 예전 견적에 값이 남아 있어도 계산하지 않는다.
// 512GB 업셀 추가금: 비어 있으면 0원, 콤마·'원'·공백이 섞여도 숫자로 읽는다. 숫자가 아니면 0원.
function upsell512Amount(d){const v=d?.upsell512;if(v==null||v==='')return 0;const n=typeof v==='number'?v:Number(String(v).replace(/[,\s원]/g,''));return Number.isFinite(n)?Math.round(n):0;}
function deviceQuote(member,index){
 const d=member.device;
 if(!d?.model)return null;
 const budget=d.model==='보급형';
 const row=budget?['보급형',0]:devicePriceRows.find(row=>row[0]===d.model);
 if(!row)return {missing:true,unavailable:true};
 const change=member.carrier===carriers[index]?'change':'move';
 const cell=index*2+(change==='change'?1:0),choice=!budget&&partnerCardEligible(member)?partnerCardChoice(member,index):null;
 if(!budget&&row[2][cell]==null)return {missing:true,unavailable:true};
 let baseCash=budget?(d['budgetCash_'+index]==null||d['budgetCash_'+index]===''?0:Number(d['budgetCash_'+index])):row[2][cell]*10000;
 if(baseCash===null||!Number.isFinite(baseCash))return {missing:true,budget};
 const offCash=baseCash,cardMargin=choice?partnerCardMarginAdd(row[0],cell):0,partnerCard=choice?choice.total:0;
 if(choice)baseCash=offCash+cardMargin-partnerCard;
 // 2026-12-18 16:38 사장님 지시: 512GB = 해당 통신사 256GB 시세(카드 미선택=결합 전, 선택=카드 적용) + 512GB 업셀 추가금. 예전 저장 견적의 custom512_0/1/2(통신사별 완납가 직접 입력)는 계산에 쓰지 않는다.
 const upsell512=!budget&&d.capacity==='512'?upsell512Amount(d):0;
 if(upsell512)baseCash+=upsell512;
 const surcharge=deviceAddonSurcharge(member,index);
 const cash=baseCash+surcharge.total;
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
 return {cardPrice:!!choice,card:choice,offCash,cardMargin,model:budget?(String(d.budgetModel||'').trim()||'모델명 미입력'):row[0],capacity:d.capacity,change,term,cash,baseCash,surcharge,installmentSurcharge,partnerCard,budgetSupport,principal,payout,payments,
   fee:payments.reduce((a,b)=>a+b,0)- (term?principal:0),selection:budget?selection:!!row[3]};
}
// 한 줄 유지용 짧은 줄(카드 이름은 partnerCardNote 줄에 표시).
function partnerCardLine(d){return d?.card?'제휴카드 −'+money(d.partnerCard)+' 반영':'';}
function partnerCardTotal(members,index){return members.reduce((total,m)=>total+(deviceQuote(m,index)?.partnerCard||0),0);}
// 제휴카드 할인이 1원이라도 들어간 견적에는 카드사 문의 멘트를 반드시 붙인다(2026-12-10 사장님 지시). 할인이 0이면 빈 문자열.
const partnerCardInquiryText='카드 혜택은 발급 전 카드사에 꼭 문의하세요.';
function partnerCardInquiry(members,index){return partnerCardTotal(members,index)>0?partnerCardInquiryText:'';}
// 통신사별 제휴카드 안내(손님 출력용) 버튼 3개. 새 탭으로 partner-card-info.html 을 연다. 월 갱신은 partner-cards/list.js 한 곳만 고친다.
function partnerCardGuideButtons(){return '<div class="partner-card-guide"><span>손님께 드릴 제휴카드 안내 출력</span>'+[['skt','SKT'],['kt','KT'],['lgu','LG U+']].map(c=>'<a class="outline" href="partner-card-info.html?c='+c[0]+'" target="_blank" rel="noopener" data-partner-card-guide="'+c[0]+'">'+c[1]+' 제휴카드 안내</a>').join('')+'</div>';}
function partnerCardNote(members,index){const parts=members.map((m,i)=>{const d=deviceQuote(m,index);return d?.card?'가족 '+(i+1)+' '+d.card.card.short+' 월 '+money(d.card.monthly)+'×24 = −'+money(d.partnerCard):'';}).filter(Boolean);return parts.length?'제휴카드 할인 '+parts.join(' / ')+' · 각 회선 기기값에 반영':'';}
function deviceControls(member){
 const d=member.device??={model:'',capacity:'256',change:'move',term:'0',custom512_0:'',custom512_1:'',custom512_2:''};
 return '<details class="device-fields"><summary>기기 선택 · 완납 / 할부</summary><p class="hint">시세 적용일 '+devicePriceDate+' · 할부 추가금 완납금액의 10% · 연 5.9% · 512GB는 256GB 시세(제휴카드 포함/미포함 자동 연동)에 입력한 512GB 업셀 추가금을 더해 계산합니다</p><div class="fields">'+
 choose('모델','model',[['','기기값 미포함'],['보급형','보급형 · 요금제·기기값 직접 입력'],...devicePriceRows.map(r=>[r[0],r[0]+(r[3]?' · 선택약정':'')+(r[2].some(v=>v==null)?' · '+carriers.filter((c,i)=>r[2][i*2]!=null||r[2][i*2+1]!=null).join('·')+'만 시세':'')])])+
 choose('용량','capacity',[['128','128GB (보급형)'],['256','256GB'],['512','512GB']])+
 '<p class="hint">개통 유형은 현재 통신사 기준 자동 적용: 현재 통신사는 기기변경, 다른 통신사는 번호이동</p>'+
 choose('납부 방식','term',[['0','완납'],['24','24개월'],['30','30개월'],['36','36개월']])+
 '<label class="upsell512-field">512GB 업셀 추가금 (원)<input type="text" inputmode="numeric" autocomplete="off" placeholder="예: 253000" data-key="upsell512" value="'+esc(d.upsell512??'')+'"></label>'+'</div><div class="budget-device-panel" hidden><h4>보급형 · 개통 / 유지 후 요금제 직접 선택</h4><label>모델명<input type="text" data-key="budgetModel" maxlength="80" placeholder="예: 갤럭시 A36"></label><p class="hint">첫 6개월 요금제와 이후 요금제만 선택해도 견적을 볼 수 있습니다. 완납 기준가를 비우면 0원 기준으로 계산하며, 실제 기기값이 있으면 입력하세요. 일반 파손보험이 자동 선택됩니다. 필요한 경우 통신사별 설정에서 변경할 수 있습니다. 보급형은 보험·부가서비스 미가입 추가금이 없습니다. 할부 선택 시 원금의 10% 추가금과 연 5.9% 이자는 반영됩니다.</p><div class="fields">'+carriers.map((carrier,i)=>'<div data-budget="'+i+'"><strong>'+carrier+'</strong><label>첫 6개월 개통 요금제<select data-budget-initial="'+i+'">'+option('','직접 선택해 주세요')+frequentPlans.filter(p=>p[0]===carrier&&!p[1].includes('기존 이용')).map(p=>option(p[1],planLabel(p)+' · '+money(p[2]))).join('')+'</select></label><label>6개월 이후 변경 요금제<select data-budget-after="'+i+'">'+option('','자동 추천 요금제')+frequentPlans.filter(p=>p[0]===carrier&&!p[1].includes('기존 이용')).map(p=>option(p[1],planLabel(p)+' · '+money(p[2]))).join('')+'</select></label><label>보급형 완납 기준가 (원)<input type="number" step="1" data-budget-cash="'+i+'"></label><label>고객 지급 지원금 (원)<input type="number" min="0" step="1" data-budget-support="'+i+'" placeholder="예: 100000"></label><small>기기값·월요금과 별도 지급하며 총비용에서 1회 차감합니다.</small></div>').join('')+'</div></div><p class="hint">마이너스 금액은 고객 지급액입니다. 할부는 양수인 완납금액에 10%를 더한 금액을 기준으로 계산합니다. 마이너스 지급금에는 추가하지 않습니다.</p><details class="partner-card-fields partner-card-select" open><summary>제휴카드 선택 <span>통신사별로 이 회선에서 발급할 카드를 고르면 24개월 할인액이 기기값에 반영돼요</span></summary>'+carriers.map((carrier,i)=>'<div class="partner-card-pick" data-card-carrier="'+i+'"><label>'+carrier+' 제휴카드<select data-key="card_'+i+'">'+option('','선택 안 함 (결합 전 시세)')+(partnerCardRates[carrier]||[]).map(c=>option(c.id,c.short+' · 24개월 '+money(c.tiers[0][1]*24)+(c.tiers.length>1?'~':''))).join('')+'</select></label><label class="partner-card-tier">'+carrier+' 전월실적 구간<select data-key="cardTier_'+i+'">'+partnerCardTierOptions(member,i)+'</select></label></div>').join('')+'<p class="hint">카드 목록·금액: 울산점 피땀 시세 상세내역(2026-12-11). 기본은 가장 낮은 전월실적 구간입니다. 카드를 고르면 피땀 시세표 제휴카드 적용 때처럼 마진 차이도 함께 반영됩니다. 보급형은 카드 할인이 반영되지 않습니다. 512GB는 256GB 시세(제휴카드 포함/미포함 자동 연동)에 입력한 512GB 업셀 추가금을 더해 계산합니다.'+(partnerCardRatesExcluded.length?' 목록 제외: '+partnerCardRatesExcluded.map(x=>x.name+'(고정 할인액 없음)').join(', ')+'.':'')+'</p></details>'+partnerCardGuideButtons()+'<div class="device-preview" aria-live="polite"></div><div class="device-insurance-preview" aria-live="polite"></div></details>';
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
   '<p class="hint">기준 시세 '+money(d.baseCash)+(d.cardPrice?' (제휴카드 결합 시세)':'')+' · '+(d.change==='change'?'기기변경':'번호이동')+' / 할부 추가금 '+money(d.installmentSurcharge)+' / 미가입 기기 추가금 '+money(d.surcharge.total)+(d.surcharge.items.length?' · '+d.surcharge.items.map(i=>esc(i.name)+' '+money(i.amount)).join(' / '):'')+'</p>'+(d.partnerCard?'<p class="partner-card-line">'+partnerCardLine(d)+'</p>':'')+
   (d.term?'<p class="hint">연 5.9% · 총 할부이자 '+money(d.fee)+' · '+d.term+'회 납부 후 종료 · 마지막 회차 '+money(d.payments.at(-1)||0)+'</p>':'<p class="hint">월 기기 할부금 0원 · 완납액과 지원금은 개통 시 별도 정산합니다.</p>')+bankCard+'</div>';
 }).join('');
 const payout=quotePayout(result,members),account=members.find(m=>m.payoutBank||m.payoutAccount||m.payoutHolder)||members[0];
 const activation=new Date(consultationDate(state.conditions)),payday=new Date(Date.UTC(activation.getUTCFullYear(),activation.getUTCMonth()+2,0)).toISOString().slice(0,10);
 const transfer=payout.total?'<div class="customer-payout-account"><div><span>익월 말 송금액 · 가족 전체 합계</span><strong>'+money(payout.total)+'</strong><small>휴대폰 '+money(payout.mobile)+' / 인터넷 '+money(payout.internet)+'</small><small>송금 예정일 '+payday+'</small></div><dl><dt>송금받으실 은행</dt><dd>'+esc(account.payoutBank||'________________________')+'</dd><dt>예금주</dt><dd>'+esc(account.payoutHolder||'________________________')+'</dd><dt>계좌번호</dt><dd>'+esc(account.payoutAccount||'________________________________')+'</dd></dl></div>':'';
 return '<div class="quote-section"><h4>휴대폰 기기값 · 완납 / 할부</h4>'+cards+familySettlementGuide(result,members)+transfer+'<p class="hint">시세 '+devicePriceDate+' · 고객 지급 지원금은 시세표의 마이너스 금액 기준이며 통신사 공통지원금과는 별개입니다.</p></div>';
}

function partnerCardPreview(member){const lines=carriers.map((carrier,i)=>{const q=deviceQuote(member,i);if(!q?.card)return '';return '<li><b>'+carrier+'</b> '+esc(q.card.card.name)+' · '+partnerCardTierLabel(q.card.tier)+' × 24 = −'+money(q.partnerCard)+' → 결합 전 '+money(q.offCash)+(q.cardMargin?' + 카드 적용 마진 '+money(q.cardMargin):'')+' − '+money(q.partnerCard)+(q.capacity==='512'&&upsell512Amount(member.device)?' + 512GB 업셀 추가금 '+money(upsell512Amount(member.device)):q.capacity==='512'?' + 512GB 업셀 추가금 0원':'')+' = '+money(q.baseCash)+'</li>';}).filter(Boolean);const chosen=carriers.some((c,i)=>member.device?.['card_'+i]);if(!lines.length)return chosen&&!partnerCardEligible(member)?'<p class="partner-card-warning">보급형·시세표 밖 모델은 제휴카드 할인이 반영되지 않습니다.</p>':'';return '<ul class="partner-card-breakdown">'+lines.join('')+'</ul><p class="partner-card-line partner-card-inquiry"><b>'+partnerCardInquiryText+'</b></p>';}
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
 '</div>'+partnerCardPreview(member)+'<p class="hint">보험·부가서비스 미가입 기기 추가금 반영: '+carriers.map((c,i)=>c+' '+money(deviceAddonSurcharge(member,i).total)).join(' / ')+'. 할부 추가금 완납금액의 10%와 연 5.9% 포함. 마지막 회차는 원 단위 조정됩니다.</p>';
}
