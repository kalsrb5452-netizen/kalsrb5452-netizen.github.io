const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const openingExtras=carrier=>extras.filter(item=>item[0]===carrier&&!item[1].includes('보험')).map(item=>item[1]);
const applyDeviceExtras=member=>{if(member.device?.model)member.options.forEach((option,index)=>{option.extras=openingExtras(carriers[index]);});};
// 2027-01-01 사장님 지시: 새 회선은 전월실적 30만원 구간의 기본 제휴카드를 선택한다. 저장된 견적은 복원할 때 그대로 둔다.
const defaultPartnerCardDevice=()=>Object.fromEntries(['SKT-4','KT-17','LGU-30'].flatMap((id,i)=>[
 ['card_'+i,id],['cardTier_'+i,String(partnerCardRates[carriers[i]].find(c=>c.id===id).tiers.findIndex(t=>t[0]===300000))]
]));
const fresh=(added=false)=>({
  payoutBank:'',payoutAccount:'',payoutHolder:'',customerName:'',customerPhone:'',customerBirth:'',agency:'',carrier:'SKT',current:'',currentList:'current',age:'',welfare:'',openingPeriod:!added,
  device:{model:'',capacity:'256',change:'move',term:'0',custom512_0:'',custom512_1:'',custom512_2:'',...defaultPartnerCardDevice()},
  options:carriers.map(carrier=>({
    initial:'',after:'',insurance:'',subsidy:'selection24',post24Selection:true,simSupport:'',
    extras:added?[]:openingExtras(carrier),
    exclude:false,totalOnly:false,youth:false,ktGuardian:false,ktWirelessEligible:true
  }))
});
const internetDefaults={
  100:[23100,22000,22000],
  500:[34100,33000,33000],
  1000:[39600,38500,38500]
};
const starting=()=>({conditions:{speed:1000,tv:1,current:'',activationDate:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})},quotes:source['입력'].map((_,i)=>({net:internetDefaults[1000][i],cashGift:'',netBySpeed:{},tvs:[],bundle:true,giga:'',tvCut:'',singleNet:'',skTvLines:'',year:{speed:'',plans:{}}})),members:[fresh()]});
let state=starting(),scope='all';
const option=(value,title)=>'<option value="'+esc(value)+'">'+esc(title)+'</option>';
const choose=(label,key,values)=>'<label><span class="field-title">'+label+'</span><select data-key="'+key+'">'+values.map(v=>option(...v)).join('')+'</select>'+(['current','currentAll','initial','after'].includes(key)?'<small class="plan-group" aria-live="polite"></small>':'')+'</label>';
const number=(label,key,max)=>'<label><span class="field-title">'+label+'</span><input type="number" min="0" '+(max?'max="'+max+'" ':'')+'data-key="'+key+'"></label>';
const check=(label,key)=>'<label class="check"><input type="checkbox" data-key="'+esc(key)+'">'+esc(label)+'</label>';
const rawPlanName=p=>p?.[1]?.split(' | ').slice(1).join(' | ').split(' · ')[0]||'—';
const lgKidsBonuses={
  '데이터플랜9GB':'1GB','데이터플랜5GB':'1GB','데이터플랜1.5GB':'3.5GB',
  '데이터플랜750MB':'2.5GB','데이터플랜300MB':'0.7GB'
};
function planName(plan){
  const name=rawPlanName(plan);
  const base=name.replace(/ \(어린이\)$/,'');
  return plan?.[0]==='LG U+'&&plan[5]==='어린이'&&lgKidsBonuses[base]
    ?base+' (키즈+'+lgKidsBonuses[base]+')':name;
}
const dataAllowance=plan=>plan[3]==='0MB'?'데이터 미제공':capacity(plan[3])?plan[3]:'데이터 제공량 확인 필요';
function short(plan){
  if(!plan)return planName(plan);
  const name=plan[0]==='KT'&&plan[5]==='키즈'?planName(plan).replace(/ \(키즈\)$/,''):planName(plan);
  return name+' ('+dataAllowance(plan)+')'+(plan[1].includes('기존 이용')?' · 기존 이용':'');
}
// 2026.11.03 첨부 지급구간표: SKT 7.1 / KT 8.1 / LG U+ 7.9.
const planGroups = {
  "SKT": {
    "베스트 Max": "P_119",
    "베스트 Pro": "P_119",
    "베스트 109": "P_119",
    "베스트 99": "I_100",
    "베스트 89": "F_79",
    "라이트 79": "L_69",
    "라이트 69": "L_69",
    "라이트 59 75GB업": "L_69",
    "라이트 59 50GB업": "L_69",
    "라이트 59": "M_50",
    "라이트 59 13GB업": "M_50",
    "라이트 59 30GB업": "M_50",
    "ZEM플랜 퍼펙트": "M_50",
    "라이트 55": "R_43",
    "라이트 49": "R_43",
    "라이트 45": "R_43",
    "라이트 39": "R_43",
    "ZEM플랜 베스트": "R_43",
    "ZEM플랜 스마트": "S_33",
    "Easy XL": "L_69",
    "Easy L": "M_50",
    "Easy M": "M_50",
    "Easy S": "S_33",
    "T플랜 세이브": "S_33",
    "손누리 3.0G": "S_33",
    "소리누리 2.4G": "S_33",
    "손누리 1.5G": "기본구간",
    "소리누리 1.2G": "기본구간",
    "표준요금제": "기본구간",
    "LTE 복지 150+": "기본구간",
    "LTE 복지 210+": "기본구간",
    "뉴 T끼리 맞춤형(100분+250MB)": "기본구간"
  },
  "KT": {
    "초이스130": "110K 이상",
    "초이스110": "110K 이상",
    "초이스 더블": "110K 이상",
    "베이직100": "100K 이상",
    "초이스90": "90K 이상",
    "베이직80": "69K 이상",
    "베이직110GB": "69K 이상",
    "베이직30GB": "61K 이상",
    "베이직50GB": "61K 이상",
    "베이직70GB": "61K 이상",
    "베이직90GB": "61K 이상",
    "키즈38": "61K 이상",
    "베이직14GB": "55K 이상",
    "베이직21GB": "55K 이상",
    "베이직4GB": "37K 이상",
    "베이직7GB": "37K 이상",
    "베이직10GB": "37K 이상",
    "키즈28": "37K 이상",
    "베이직600MB": "37K 미만",
    "베이직1.4GB": "37K 미만",
    "음성18.7": "37K 미만",
    "음성12.1": "37K 미만",
    "키즈24": "37K 미만",
    "키즈20": "37K 미만",
    "키즈13": "37K 미만",
    "표준요금제": "37K 미만",
    "웰컴 1": "37K 이상",
    "웰컴 3": "55K 이상",
    "웰컴 5": "69K 이상"
  },
  "LG U+": {
    "플러스플랜115": "115군",
    "플러스플랜130": "115군",
    "플러스플랜105": "105군",
    "플러스플랜95": "95군",
    "데이터플랜MAX": "85군",
    "데이터플랜150GB": "75군",
    "데이터플랜125GB": "70군",
    "데이터플랜31GB": "61군",
    "데이터플랜50GB": "61군",
    "데이터플랜80GB": "61군",
    "데이터플랜95GB": "61군",
    "데이터플랜14GB": "55군",
    "데이터플랜24GB": "55군",
    "데이터플랜9GB": "47군",
    "데이터플랜5GB": "37군",
    "데이터플랜1.5GB": "33군",
    "데이터플랜300MB": "28군",
    "데이터플랜750MB": "28군",
    "LTE 키즈 22": "28군 미만",
    "LTE 시니어 16.5": "28군 미만",
    "현역병사 데이터 33": "33군"
  }
};
function planGroup(plan){
  if(!plan)return '';
  const carrier=plan[0];
  const name=rawPlanName(plan).replace(/\s*\(/g,'(').replace(/T 우주/g,'T우주');
  const byName=planGroups[carrier];
  const base=name.replace(/\((어린이|키즈)\)$/,'');
  if(byName?.[base])return byName[base];
  if(carrier==='SKT'){
    const option=name.match(/^(베스트 (?:89|99|109|Pro|Max))\((T우주|넷플릭스|디즈니\+|티빙&웨이브|스마트기기|유튜브 프리미엄|Google AI)\)$/);
    if(option){
      const [,tier,benefit]=option;
      if(!['베스트 89','베스트 99'].includes(tier)||['T우주','넷플릭스','디즈니+','티빙&웨이브'].includes(benefit))return byName[tier];
    }
  }
  if(carrier==='KT'){
    const ageBonus=name.match(/^베이직(600MB|1\.4GB|7GB|10GB|14GB|21GB)\((?:스쿨덤|65\+\s*덤|75\+\s*덤)\)$/);
    if(ageBonus)return {'600MB':'37K 이상','1.4GB':'37K 이상','7GB':'55K 이상','10GB':'61K 이상','14GB':'61K 이상','21GB':'61K 이상'}[ageBonus[1]];
    if(/^초이스(?:90|110|130) ?(?:\()?((?:넷플릭스|유튜브 프리미엄|디즈니플러스|티빙\/지니\/밀리|폰케어|디바이스|삼성|가전구독|위버스|구글 AI Plus))(?:\))?$/.test(name)){
      return byName[name.match(/^초이스\d+/)[0]];
    }
    if(/^초이스 더블(?: |\()(?:디바이스|유튜브 프리미엄\+디바이스|디즈니플러스\+폰케어|유튜브 프리미엄\+구글 AI Plus|유튜브 프리미엄\+넷플릭스)\)?$/.test(name))return byName['초이스 더블'];
  }
  if(carrier==='LG U+'){
    const option=name.match(/^(데이터플랜(?:MAX|[\d.]+[GM]B))\((어린이|키즈\/청소년|키즈\+[\d.]+GB|청소년(?:\+[\d.]+GB)?|시니어\+[\d.]+GB|Global|유쓰(?:\+[\d.]+GB)?|복지(?:\+[\d.]+GB)?|Uth\+[\d.]+GB)\)$/);
    if(option&&byName[option[1]])return byName[option[1]];
    const plus=name.match(/^\((넷플릭스|데일리|디즈니\+|티빙|아이폰보상패스|유튜브 프리미엄|삼성디바이스|애플디바이스|마니아디바이스)\) (플러스플랜(?:105|115|130))$/);
    if(plus)return byName[plus[2]];
  }
  return '자료에서 확인 필요';
}
function planLabel(plan){
  return short(plan)+' · 지급구간 '+planGroup(plan);
}
function updatePlanGroup(select,plan){
  select.parentElement.querySelector('.plan-group').textContent=plan?'지급구간 · '+planGroup(plan):'';
}
function bind(root,obj,onChange=()=>render()){
  root.querySelectorAll('[data-key]').forEach(el=>{
    const k=el.dataset.key;
    if(el.type==='checkbox')el.checked=k.startsWith('extra:')?obj.extras.includes(k.slice(6)):obj[k];
    else el.value=obj[k]??'';
    el.onchange=()=>{
      if(k.startsWith('extra:'))obj.extras=el.checked?[...new Set([...obj.extras,k.slice(6)])]:obj.extras.filter(v=>v!==k.slice(6));
      else if(el.type==='checkbox')obj[k]=el.checked;
      else if(el.type==='number'){
        if(!el.reportValidity()||(k==='tv'&&el.value==='')){
          el.value=obj[k]??'';
          return;
        }
        obj[k]=el.value===''?'':Number(el.value);
      }
      else obj[k]=k==='speed'?Number(el.value):el.value;
      onChange(k);
    };
  });
}
// Carrier channel guides and product pages, checked 2026-11-16.
const tvChannelCounts = {
  'B tv 이코노미':'183', 'B tv 스탠다드':'234', 'B tv All':'254',
  '지니 TV 베이직':'239', '지니 TV 라이트':'243', '지니 TV 에센스':'269', '지니 TV 모든G':'250여',
  'U+tv 실속형':'215', 'U+tv 기본형':'221', 'U+tv 고급형':'234', 'U+tv 프리미엄':'250',
  '기본형 방송패스':'221', '프리미엄 방송패스':'256'
};
const tvPlanLabel = name => tvChannelCounts[name] ? name+' · '+tvChannelCounts[name]+'채널' : name;
function tvControls(index,quote){
  const count=state.conditions.tv;
  if(!count)return '';
  const rows=Array.from({length:count},(_,i)=>{
    quote.tvs[i]??=newTv(index);
    const planOptions=tvPlans[index].map(([name],k)=>[k,tvPlanLabel(name)]);
    const boxOptions=tvBoxes[index].map(([name,fee],k)=>[k,name+' · '+money(fee)]);
    return '<div class="tv-row" data-tv="'+i+'"><strong>TV '+(i+1)+'</strong><div class="fields">'+
      choose('IPTV 요금제','plan',planOptions)+choose('셋톱박스','box',boxOptions)+
      (i?number('확인한 추가 TV 채널료 (선택)','confirmed'):'')+
      '</div><p class="hint" data-tv-price></p></div>';
  });
  return '<details open><summary>IPTV '+count+'대 · 요금제와 셋톱박스</summary><p class="hint" data-tv-subtotal aria-live="polite"></p>'+rows.join('')+
    '<p class="hint">추가 TV는 동일 명의·주소 기준입니다. 확인한 채널료에는 셋톱 임대료를 제외하세요.</p></details>';
}
function yearControls(index,quote){
  const options=[['','현재 속도 유지'],...[100,500,1000].map(v=>[v,v===1000?'1 Gbps':v+' Mbps'])];
  const tvFields=Array.from({length:state.conditions.tv},(_,i)=>
    choose('TV '+(i+1)+' 요금제','tv'+i,[['','현재 요금제 유지'],
      ...tvPlans[index].map(([name],k)=>[k,tvPlanLabel(name)])]));
  return '<details class="year-config"><summary>12개월 뒤 인터넷·TV 변경</summary><div class="fields" data-year>'+
    choose('변경 후 인터넷 속도','yearSpeed',options)+tvFields.join('')+
    '</div><p class="hint">인터넷·TV 실제 설치·개통일부터 실사용 12개월 필수 유지입니다. 13개월차 하향은 유지조건 충족 후 매장 확인·신청하는 예상 견적이며 자동 변경되지 않습니다.</p></details>';
}
function yearScenario(index,quote){
  const {speed,plans}=quote.year;
  const nextSpeed=speed===''?state.conditions.speed:Number(speed);
  const tvs=quote.tvs.slice(0,state.conditions.tv).map((tv,i)=>{
    const next=plans['tv'+i];
    return next==null||next===''||Number(next)===Number(tv.plan)?tv:{...tv,plan:Number(next),confirmed:''};
  });
  const speedChanged=nextSpeed!==state.conditions.speed;
  const tvChanged=tvs.some((tv,i)=>tv!==quote.tvs[i]);
  if(!speedChanged&&!tvChanged)return null;
  return {
    conditions:{...state.conditions,speed:nextSpeed},
    quote:{...quote,tvs,net:speedChanged?(quote.netBySpeed[nextSpeed]===''?internetDefaults[nextSpeed][index]:quote.netBySpeed[nextSpeed]??internetDefaults[nextSpeed][index]):quote.net,
      giga:speedChanged?'':quote.giga,singleNet:speedChanged?'':quote.singleNet,
      tvCut:speedChanged||tvs[0]!==quote.tvs[0]?'':quote.tvCut}
  };
}
function forms(){
  $('cash-gifts').innerHTML=carriers.map((c,i)=>'<div data-gift="'+i+'">'+number(c+' 현금 사은품 (원)','cashGift')+'</div>').join('');
  document.querySelectorAll('[data-gift]').forEach(el=>bind(el,state.quotes[Number(el.dataset.gift)]));
  $('conditions-form').innerHTML=choose('인터넷 속도','speed',[[100,'100 Mbps'],[500,'500 Mbps'],[1000,'1 Gbps']])+number('IPTV 대수','tv',5)+number('현재 가족 월 납부액 (원)','current')+'<label>개통 예정일 (유지일 계산)<input type="date" data-key="activationDate"></label>';
  bind($('conditions-form'),state.conditions,k=>{
    if(k==='speed'){
      const speed=state.conditions.speed;
      state.quotes.forEach((q,i)=>{q.net=q.netBySpeed[speed]??internetDefaults[speed][i];});
      const kt=state.quotes[1];
      kt.giga=kt.tvCut=kt.singleNet='';
    }
    if(k==='tv'||k==='speed')forms();
    render();
  });
  $('bundle-choice-controls')?.remove();
  const choices=document.createElement('div');choices.id='bundle-choice-controls';choices.className='fields';
  choices.innerHTML='<div data-bundle-choice="1">'+choose('KT 결합 선택','bundleChoice',[['','유리한 결합 자동 비교'],['total','처음부터 총액 결합할인']])+'</div><div data-bundle-choice="2">'+choose('LG U+ 결합 선택','bundleChoice',[['','유리한 결합 자동 비교'],['easy','처음부터 참 쉬운 가족 결합']])+'</div><p class="hint">직접 선택하면 개통부터 유지기간 후까지 해당 결합으로 계산합니다. 개별 회선의 결합 제외 설정은 유지됩니다.</p>';
  $('conditions-form').after(choices);
  choices.querySelectorAll('[data-bundle-choice]').forEach(el=>{const i=Number(el.dataset.bundleChoice);bind(el,state.quotes[i],()=>{if(i===2&&state.quotes[i].bundleChoice==='easy')state.members.forEach(m=>m.options[2].lgTogetherRate='');forms();render();});});
  $('internet').innerHTML=state.quotes.map((q,i)=>'<div class="carrier-block" data-q="'+i+'"><strong>'+carriers[i]+'</strong><div class="fields">'+number('인터넷 기본료 (원)','net')+check('가족 결합 적용','bundle')+(i===0&&state.conditions.tv?number('B tv 할인 대상 대수 (기본 1대)','skTvLines',2):'')+(i===1?number('GiGA 할인 (공란 시 기본)','giga')+number('첫 TV 추가 할인 (확인 시)','tvCut')+number('싱글결합 인터넷 할인 합계 (확인 시)','singleNet'):'')+'</div>'+tvControls(i,q)+yearControls(i,q)+'</div>').join('');
  document.querySelectorAll('[data-q]').forEach(el=>{
    const i=Number(el.dataset.q), q=state.quotes[i];
    bind(el.querySelector('.fields'),q,key=>{
      if(key==='net')q.netBySpeed[state.conditions.speed]=q.net;
      render();
    });
    const year=el.querySelector('[data-year]');
    const yearFields={yearSpeed:q.year.speed,...q.year.plans};
    bind(year,yearFields,key=>{
      if(key==='yearSpeed')q.year.speed=yearFields[key];
      else q.year.plans[key]=yearFields[key];
      render();
    });
    el.querySelectorAll('[data-tv]').forEach(node=>{
      const selection=q.tvs[Number(node.dataset.tv)];
      bind(node,selection,key=>{
        if(key==='plan'){
          const confirmed=node.querySelector('[data-key=confirmed]');
          if(confirmed){
            selection.confirmed='';
            confirmed.value='';
          }else if(i===1){
            q.tvCut='';
            el.querySelector('[data-key=tvCut]').value='';
          }
        }
        render();
      });
    });
  });
  members();
}
function subsidyOptions(index){
  const course=['프리미엄패스1','심플코스','식스플랜'][index];
  return [
    ['fiveG',course+' · 5G 단말'],
    ['lte',course+' · '+(index===1?'LTE/3G':'LTE')+' 단말'],
    ...(index>0?[['basic',index===1?'베이직코스 (24개월)':'베이직플랜 (24개월)']]:[]),
    ['selection12','선택약정 25% · 12개월'],
    ['selection24','선택약정 25% · 24개월'],
    ['none','할인 약정 미적용']
  ];
}
const welfareOptions=[
  ['','미적용'],['pension','기초연금 수급자'],['disability','장애인·대상 국가유공자'],
  ['livelihood','생계·의료급여 수급자'],['lowIncome','주거·교육급여 수급자 / 차상위계층']
];
const welfareHint='<p class="hint">복지할인은 휴대폰 월정액 기준 예상액입니다. 초과 통화·데이터 감면과 복지 자격 확인은 통신사에 문의하세요.</p>';
function currentPlanFields(carrier){
  const choices=list=>list.filter(plan=>plan[0]===carrier).map(plan=>[
    plan[1],planLabel(plan)+' · '+money(plan[2])
  ]);
  return '<div class="current-plan-fields">'+
    choose('자주 쓰는 요금제','current',[['','요금제 선택'],...choices(frequentPlans)])+
    choose('모든 요금제','currentAll',[['','요금제 선택'],...choices(plans)])+
    '</div>';
}
function post24Controls(member){
 return '<details class="post24-controls"><summary>25~36개월차 선택약정 25% 가입 예정</summary><p class="hint">이 회선이 각 통신사를 이용할 때의 조건을 따로 체크하세요.</p><div class="fields">'+carriers.map((carrier,index)=>'<label class="check"><input type="checkbox" data-post24="'+index+'" '+(member.options[index].post24Selection!==false?'checked':'')+'>'+esc(carrier+' '+(member.carrier===carrier?'기기변경':'번호이동')+' 시')+'</label>').join('')+'</div><p class="hint">기기를 선택한 지원금 약정 또는 선택약정 24개월 회선의 약정 만료 후 가입·재가입 조건입니다. 별도 신청이 필요하며, 휴대폰만 24개월 비교에는 반영되지 않습니다.</p></details>';
}
function simSupportControls(member){
 return '<details class="sim-support-controls"><summary>기기 미선택 · 번호이동 지원금</summary><div class="fields">'+carriers.map((c,i)=>'<div data-sim="'+i+'">'+number(c+' 이동 지원금 (원)','simSupport')+'</div>').join('')+'</div><p class="hint">2026.11.24 시세표 유심이동 지원금: SK 최대 35만원 · KT 최대 30만원 · LG 최대 35만원입니다. 요금제 등 실제 조건 확인 후 직접 입력하세요. 기기 없이 다른 통신사로 이동할 때 받을 금액을 입력하세요. 현재 통신사 유지 또는 기기 선택 시 제외됩니다. KT는 지급구간 61구간 이상 123일, LG는 지급구간 61구간 이상 97일 유지 조건입니다. 총비용에서 1회 차감하며 월요금은 변하지 않습니다. 지원금을 입력한 기기 미선택 번호이동 회선은 유지기간 후 자동 추천의 최소 기본료 하한을 적용하지 않습니다. 기존 데이터·소진 후 속도 조건은 유지합니다.</p></details>';
}
function enforceTogetherAfter(member,notify=false){
 if(!manualTogether(member))return;
 const selected=planByName(member.options[2].after);
 if(selected&&selected[2]<85000){
  if(notify)alert('투게더결합을 유지하려면 월 85,000원 이상 대상 요금제를 사용해야 합니다. 85,000원 미만으로 변경하면 투게더 할인을 받을 수 없습니다. 유지 후 요금제를 데이터플랜MAX 85,000원으로 설정합니다.');
  member.options[2].after=togetherBasePlan()?.[1]||'';
 }
}
function members(){
  $('members').innerHTML=state.members.map((m,i)=>'<article class="member" data-m="'+i+'"><div class="sectionhead"><h3>가족 '+(i+1)+'</h3><button class="outline" data-remove="'+i+'" '+(state.members.length===1?'disabled':'')+'>삭제</button></div><div class="fields">'+choose('현재 통신사','carrier',carriers.map(c=>[c,c]))+number('만 나이 (선택)','age',120)+choose('복지할인','welfare',welfareOptions)+currentPlanFields(m.carrier)+'</div><div class="opening-period">'+check('개통 요금제 적용 (기기 개통·공시 187일 필수)','openingPeriod')+'</div>'+deviceControls(m)+'<details class="carrier-options-controls"><summary>통신사별 요금제·보험·부가서비스</summary>'+carriers.map((c,j)=>{
    const choices=frequentPlans.filter(p=>p[0]===c&&!p[1].includes('기존 이용')).map(p=>[p[1],planLabel(p)+' · '+money(p[2])]);
    const add=extras.filter(e=>e[0]===c);
    return '<div class="carrier-block" data-opt="'+j+'"><strong>'+c+'</strong><div class="fields">'+choose('개통 요금제','initial',[['','기본 '+planLabel(opening[j])+' · '+money(opening[j][2])],...choices])+choose('유지기간 후 요금제','after',[['','추천 요금제 확인 중'],...choices])+choose('개통 할인 방식','subsidy',subsidyOptions(j))+(j===0?choose('기존 온가족할인 · SKT 기기변경만','skFamilyRate',[['','기본 결합 비교'],['10','20년 이상~30년 미만 · 10%'],['30','30년 이상 · 30%']])+'<p class="hint">기존 온가족할인 가입 회선만 선택하세요. 신규·번호이동에는 적용되지 않습니다. 휴대폰 할인만 적용하며 다른 휴대폰 결합과 중복하지 않습니다. 인터넷 온가족할인은 별도 확인이 필요합니다. <a href="https://m.tworld.co.kr/customer/faq/view?faq_Id=1000054060" target="_blank" rel="noopener">공식 기준</a></p>':j===2?choose('투게더 기존 그룹 합류 · 회선당 할인','lgTogetherRate',[['','자동 비교'],['10000','2회선 그룹 · 월 10,000원'],['14000','3회선 그룹 · 월 14,000원'],['20000','4~5회선 그룹 · 월 20,000원']])+'<p class="hint">견적 밖 기존 회선 포함 총 결합 수를 확인하고 선택하세요. 투게더 선택 시 유지 후 추천은 데이터플랜MAX 85,000원입니다. 85,000원 미만 선택 시 경고 후 85,000원으로 되돌립니다. 자동 변경되지 않습니다. <a href="https://www.lguplus.com/mobile/combined/together" target="_blank" rel="noopener">공식 기준</a></p>':'')+choose('휴대폰 보험','insurance',[['','미선택'],...add.filter(e=>e[1].includes('보험')).map(e=>[e[1],e[1]+' · '+money(e[2])+' · '+extraHoldingLabel(e)])])+'</div>'+add.filter(e=>!e[1].includes('보험')).map(e=>check(e[1]+' · '+money(e[2])+' · '+extraHoldingLabel(e),'extra:'+e[1])).join('')+check('이 회선은 결합 제외','exclude')+(j===1?check('KT 총액 결합만 적용','totalOnly')+check('KT 무선결합 할인 적용 (기본 선택 · 미대상은 해제)','ktWirelessEligible')+check('KT 청소년 할인용 부모·법정대리인 회선','ktGuardian'):'')+(j>0?check('청소년 추가 할인 신청 대상 (만 나이 입력)','youth'):'')+(j===2?check('투게더 청소년 추가 할인 기존 수혜 회선 (가입내역 확인)','lgYouthExisting')+'<p class="hint">투게더 청소년 월 10,000원 추가 할인은 2026.12.01부터 신규 신청 종료. 기존 수혜 회선은 만 20세 전까지 유지되며, 해당 회선만 체크하세요. 투게더·온가족할인 휴대폰 결합은 최대 5회선입니다.</p>':'')+'</div>';
  }).join('')+'</details>'+post24Controls(m)+simSupportControls(m)+'</article>').join('');
  document.querySelectorAll('[data-m]').forEach(el=>{
    const m=state.members[el.dataset.m];
    const customer=document.createElement('div');customer.className='fields customer-fields';customer.innerHTML='<label>고객 이름<input data-customer="customerName" autocomplete="off" maxlength="40"></label><label>전화번호<input data-customer="customerPhone" type="tel" autocomplete="off" maxlength="20"></label><label>생년월일 (6자리)<input data-customer="customerBirth" inputmode="numeric" placeholder="예: 930804" autocomplete="off" maxlength="6"></label><label>거래처 표기 (선택)<input data-customer="agency" placeholder="예: 한빛 / 수인" maxlength="30"></label>';el.querySelector('.sectionhead').after(customer);
    customer.querySelectorAll('[data-customer]').forEach(field=>{field.value=m[field.dataset.customer]??'';field.oninput=()=>{m[field.dataset.customer]=field.value.trim();render();};field.onchange=()=>{m[field.dataset.customer]=field.value.trim();};});
    el.querySelectorAll('[data-post24]').forEach(field=>{field.onchange=()=>{m.options[Number(field.dataset.post24)].post24Selection=field.checked;render();};});
    el.querySelectorAll('[data-sim]').forEach(block=>bind(block,m.options[Number(block.dataset.sim)]));
    const fields=el.querySelector('.fields:not(.customer-fields)');
    const selection={carrier:m.carrier,age:m.age,welfare:m.welfare,[m.currentList]:m.current};
    bind(fields,selection,key=>{
      if(key==='carrier'){
        m.carrier=selection.carrier;
        m.current='';
        m.currentList='current';
        members();
      }else if(key==='age'||key==='welfare'){
        m[key]=selection[key];
      }else if(selection[key]||m.currentList===key){
        m.current=selection[key];
        m.currentList=key;
        const other=key==='current'?'currentAll':'current';
        selection[other]='';
        fields.querySelector('[data-key='+other+']').value='';
      }
      render();
    });
    const deviceBlock=el.querySelector('.device-fields');
    const payoutFields=document.createElement('fieldset');payoutFields.className='payout-account-fields';payoutFields.innerHTML='<legend>고객 지급금 · 송금계좌</legend><div class="fields"><label>송금받으실 은행<input data-payout="payoutBank" autocomplete="off" maxlength="40" placeholder="예: 국민은행"></label><label>예금주 성함<input data-payout="payoutHolder" autocomplete="off" maxlength="40" placeholder="예금주 성함"></label><label>계좌번호<input data-payout="payoutAccount" inputmode="numeric" autocomplete="off" maxlength="40" placeholder="계좌번호 입력"></label></div><p class="hint">고객안내서의 기기값 영역에 표시됩니다. 비워 두면 출력 후 직접 적을 수 있습니다.</p>';
    deviceBlock.querySelector('summary').after(payoutFields);
    payoutFields.querySelectorAll('[data-payout]').forEach(field=>{field.value=m[field.dataset.payout]||'';field.oninput=()=>{m[field.dataset.payout]=field.value.trim();render();};});

    deviceBlock.querySelectorAll('[data-budget-initial]').forEach(field=>{const j=Number(field.dataset.budgetInitial);field.value=m.options[j].initial;field.onchange=()=>{m.options[j].initial=field.value;el.querySelector('[data-opt="'+j+'"] select[data-key="initial"]').value=field.value;render();};});
    deviceBlock.querySelectorAll('[data-budget-after]').forEach(field=>{const j=Number(field.dataset.budgetAfter);field.value=m.options[j].after;field.onchange=()=>{m.options[j].after=field.value;if(j===2){enforceTogetherAfter(m,true);field.value=m.options[j].after;}el.querySelector('[data-opt="'+j+'"] select[data-key="after"]').value=field.value;render();};});
    deviceBlock.querySelectorAll('[data-budget-cash]').forEach(field=>{const j=Number(field.dataset.budgetCash);field.value=m.device['budgetCash_'+j]??'';field.oninput=()=>{m.device['budgetCash_'+j]=field.value===''?'':Number(field.value);render();};field.onchange=()=>{m.device['budgetCash_'+j]=field.value===''?'':Number(field.value);};});
    deviceBlock.querySelectorAll('[data-budget-support]').forEach(field=>{const j=Number(field.dataset.budgetSupport);field.value=m.device['budgetSupport_'+j]??'';field.oninput=()=>{m.device['budgetSupport_'+j]=Math.max(0,Math.round(Number(field.value)||0));render();};});
    bind(deviceBlock,m.device,key=>{
      if(key.startsWith('card_')){const i=key.slice(5);m.device['cardTier_'+i]='0';const tier=deviceBlock.querySelector('select[data-key="cardTier_'+i+'"]');tier.innerHTML=partnerCardTierOptions(m,Number(i));tier.value='0';}
      if(key==='model'||key==='change'){
        carriers.forEach((_,index)=>{m.device['custom512_'+index]='';});
        m.device.upsell512='';
        const up=deviceBlock.querySelector('input[data-key="upsell512"]');if(up)up.value='';
      }
      if(key==='model'||key==='capacity'){
        applyDeviceInsurance(m);
        if(key==='model')applyDeviceExtras(m);
        el.querySelectorAll('[data-opt]').forEach(block=>{
          block.querySelector('select[data-key="insurance"]').value=m.options[block.dataset.opt].insurance;
          if(key==='model')block.querySelectorAll('input[data-key^="extra:"]').forEach(field=>{field.checked=m.options[block.dataset.opt].extras.includes(field.dataset.key.slice(6));});
        });
      }
      if(key==='model'){
        const budget=m.device.model==='보급형';
        if(budget){m.device.capacity='128';m.options.forEach(o=>{o.initial='';});}else if(m.device.capacity==='128'){m.device.capacity='256';}
        deviceBlock.querySelector('select[data-key=capacity]').value=m.device.capacity;
        const row=devicePriceRows.find(row=>row[0]===m.device.model);
        m.options.forEach(option=>{option.subsidy=!row||row[3]?'selection24':'fiveG';});
        el.querySelectorAll('[data-opt]').forEach(block=>{
          block.querySelector('select[data-key="subsidy"]').value=m.options[block.dataset.opt].subsidy;
        });
      }
      render();
    });
    const firstPlanFields=el.querySelectorAll('select[data-key=initial]');
    const syncOpening=()=>firstPlanFields.forEach((field,i)=>{field.disabled=!m.openingPeriod&&!simHoldingRule(i,m);});
    bind(el.querySelector('.opening-period'),m,()=>{
      m.options.forEach((option,index)=>{
        option.insurance=m.openingPeriod?deviceInsurance(m,index):'';
        option.extras=m.openingPeriod?openingExtras(carriers[index]):[];
      });
      el.querySelectorAll('[data-opt]').forEach(block=>{
        const option=m.options[block.dataset.opt];
        block.querySelector('select[data-key="insurance"]').value=option.insurance;
        block.querySelectorAll('input[data-key^="extra:"]').forEach(field=>{
          field.checked=option.extras.includes(field.dataset.key.slice(6));
        });
      });
      syncOpening();
      render();
    });
    syncOpening();
    el.querySelectorAll('[data-opt]').forEach(opt=>bind(opt,m.options[opt.dataset.opt],key=>{
      if(Number(opt.dataset.opt)===2&&(key==='after'||key==='lgTogetherRate')){
        enforceTogetherAfter(m,true);
        opt.querySelector('select[data-key="after"]').value=m.options[2].after;
        const budgetAfter=el.querySelector('[data-budget-after="2"]');if(budgetAfter)budgetAfter.value=m.options[2].after;
      }
      render();
    }));
  });
  document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.members.splice(Number(b.dataset.remove),1);members();render();});
  $('add').disabled=state.members.length>=10;
}
function table(head,rows,highlightFrom=Infinity){
 const amount=value=>/^(?:[−=]\s*)?-?\d[\d,]*원(?: 추가)?$/.test(String(value).trim());
 const numeric=head.map((_,i)=>i>0&&rows.some(row=>amount(row[i]))&&rows.every(row=>amount(row[i])||['—','최저가',''].includes(String(row[i]??''))));
 const cls=i=>numeric[i]?' class="numeric-cell"':'';
 return '<table><thead><tr>'+head.map((x,i)=>'<th scope="col"'+cls(i)+'>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,index)=>'<tr'+(index>=highlightFrom?' class="period-row"':'')+'>'+row.map((x,i)=>'<td'+cls(i)+'>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function stat(label,value){return '<div class="stat"><small>'+label+'</small>'+money(value)+'</div>';}
const periodLabel = ({month,end}) => end===36?month+'개월차 이후':month===end?month+'개월차':month+'~'+end+'개월차';
function monthlyQuote(result,mobileOnly=false,compact=false){
  const {initial,periods,months}=result;
  const rows=months.map((month,i)=>[(i+1)+'개월차',money((month.phase??initial).serviceMobile??(month.phase??initial).mobile),money(month.installment??0),...(mobileOnly?[]:[money((month.phase??initial).net+(month.phase??initial).tv)]),money(month.insurance),money(month.services),money(mobileOnly?(month.phase??initial).mobile+month.insurance+month.services:month.total)]);
  rows.push(...periods.map(p=>[periodLabel(p),money(p.phase.serviceMobile??p.phase.mobile),money(p.phase.installment??0),...(mobileOnly?[]:[money(p.phase.net+p.phase.tv)]),'—','—',money(p.phase[mobileOnly?'mobile':'total'])]));
  const grouped=[];
  rows.forEach((row,i)=>{const month=i<6?i+1:periods[i-6].month,end=i<6?i+1:periods[i-6].end,key=JSON.stringify(row.slice(1)),last=grouped.at(-1);if(last&&last.key===key&&last.end+1===month){last.end=end;last.row[0]=periodLabel(last);}else grouped.push({month,end,key,row:[periodLabel({month,end}),...row.slice(1)]});});
  const discountValues=(phase,month)=>{
    const mobile=[sum(phase.fees),sum(phase.discounts)+sum(phase.selectionDiscounts)+sum(phase.welfareDiscounts),phase.serviceMobile??phase.mobile];
    if(mobileOnly)return [mobile];
    const scenario=month>=13&&result.yearScenario?result.yearScenario:null;
    const conditions=scenario?.conditions??state.conditions,quote=scenario?.quote??state.quotes[result.index];
    const tvDiscount=sum(tvBreakdown(result.index,conditions.tv,quote).map(row=>Math.max(0,row.base-row.channel)))+(phase.tvMobileDiscount??0);
    const discount=(phase.wiredInternetDiscount??0)+(phase.mobileInternetDiscount??0)+tvDiscount;
    return [mobile,[phase.net+phase.tv+discount,discount,phase.net+phase.tv]];
  };
  const stages=[];
  for(const p of [...months.map((m,i)=>({month:i+1,end:i+1,phase:m.phase??initial})),...periods]){
    const values=discountValues(p.phase,p.month),key=JSON.stringify(values),previous=stages.at(-1);
    if(previous?.key===key&&previous.end+1===p.month)previous.end=p.end;
    else stages.push({...p,values,key});
  }
  const discountRows=stages.flatMap(p=>p.values.map((v,i)=>[periodLabel(p),i?'인터넷·TV':'휴대폰',money(v[0]),'− '+money(v[1]),'= '+money(v[2])]));
  return '<div class="quote-months quote-monthly-costs readable-monthly"><h4>매달 납부할 금액</h4><p class="hint">가족 전체 합계 · 같은 금액인 달은 묶었습니다. 오른쪽 굵은 금액을 확인하세요.</p><div class="scroll">'+
    table(['사용 기간','휴대폰 요금','기기 할부금',...(mobileOnly?[]:['인터넷·TV']),'보험','부가서비스','월 납부액'],grouped.map(g=>g.row))+
    '</div><p class="hint">기기 할부금은 이자 포함 · 보험·부가서비스는 유지기간까지 일할 예상액, KT 티빙 스탠다드 + 스타벅스는 이용 월 정액 전액 적용</p></div>'+
    '<div class="quote-section quote-discount-equations"><h4>할인은 이렇게 적용됩니다</h4><p class="hint">할인 전 금액 − 할인액 = 할인 후 요금</p><div class="scroll">'+
    table(['적용 기간','구분','할인 전 금액','결합 등 할인액','할인 후 요금'],discountRows)+'</div><p class="hint">휴대폰 할인액 = 결합 + 선택약정 + 복지할인. 인터넷·TV는 유선·휴대폰 결합 및 추가 TV 할인을 포함합니다.</p></div>';
}

function bundleComparison(r,mobileOnly=false){
  const candidates=r.familyComparison||(r.singleAfter?[r.standardAfter,r.singleAfter]:null);
  if(!candidates)return '';
  const rows=candidates.map(x=>[x.chosen.map(planLabel).join(' / '),x.name,money(x.mobile),...(mobileOnly?[]:[money(x.total)])]);
  const title=r.familyComparison?carriers[r.index]+' 3회선':'KT 1회선';
  return '<details open><summary>'+title+' · 변경 후 통신요금 결합 비교 (기기값 별도)</summary><div class="scroll">'+
    table(['요금제 (회선 순서)','결합','휴대폰 통신요금',...(mobileOnly?[]:['전체 통신요금'])],rows)+'</div><p class="hint">'+(mobileOnly?'휴대폰 월요금이 낮은 견적을 적용합니다.':'전체 월요금이 낮은 견적을 적용합니다.')+
    (r.singleAfter?' 싱글결합 인터넷 할인은 확인한 금액이 있으면 상담 조건에서 입력하세요.':'')+'</p></details>';
}
function customerTv(index){
  const rows=tvBreakdown(index,state.conditions.tv,state.quotes[index]);
  if(!rows.length)return '';
  return '<p class="hint">'+rows.map((r,i)=>'TV '+(i+1)+' '+esc(tvPlanLabel(r.plan))+' · '+esc(r.box)+
    ' (임대 '+money(r.rent)+')').join(' / ')+'</p>'+
    (rows.some(r=>r.estimated)?'<p class="hint">LG U+ 추가 TV 요금은 예상가입니다. 복수단말 요금표에 금액이 없는 상품은 TV 단독 채널료로 계산합니다.</p>':'');
}
function yearQuote(result){
  if(!result.year)return '';
  const phase=result.year;
  const scenario=result.yearScenario;
  const tv=tvBreakdown(result.index,scenario.conditions.tv,scenario.quote);
  return '<div class="quote-months"><h4>13개월차 · 인터넷·TV 통신요금 변경 (기기값 별도)</h4><p>'+
    '인터넷 '+(scenario.conditions.speed===1000?'1G':scenario.conditions.speed+'M')+' · '+esc(phase.name)+
    ' · 월 '+money((phase.serviceMobile??phase.mobile)+phase.net+phase.tv)+'</p><p class="hint">휴대폰 '+money(phase.mobile)+' / 인터넷 '+money(phase.net)+
    ' / TV '+money(phase.tv)+'</p>'+
    (tv.length?'<p class="hint">'+tv.map((x,i)=>'TV '+(i+1)+' '+esc(tvPlanLabel(x.plan))).join(' / ')+'</p>':'')+
    (tv.some(x=>x.estimated)?'<p class="hint">LG U+ 추가 TV 요금은 예상가입니다.</p>':'')+
    '<p class="hint">변경 가능일과 가입 혜택 유지 조건 확인 후 적용하는 예상 견적입니다.</p></div>';
}
function discountDetails(result,quote,mobileOnly=false){
  if(mobileOnly){
    const rows=[...result.months.map((m,i)=>[(i+1)+'개월차',m.phase??result.initial]),...result.periods.map(p=>[periodLabel(p),p.phase])];
    return '<details><summary>휴대폰 할인 상세</summary><div class="scroll">'+
      table(['기간','결합 상품','휴대폰 결합 할인','선택약정 할인','복지할인'],rows.map(([label,phase])=>[
        label,phase.name,money(sum(phase.discounts)),money(sum(phase.selectionDiscounts)),money(sum(phase.welfareDiscounts))
      ]))+'</div>'+(result.index===1?'<p class="hint">KT 무선결합은 2~5회선 기준입니다. 신규·우수기변·재약정 후 다음 달 말일까지 결합하는 회선에 할인 대상 체크를 하면 최대 24개월 할인이 반영됩니다.</p>':'')+'</details>';
  }
  const {index,initial,year,yearScenario,periods}=result;
  const {conditions}=state;
  const homePeriods=[...result.months.map((m,i)=>[(i+1)+'개월차',m.phase??initial,conditions,quote]),...periods.map(period=>[
    periodLabel(period),period.phase,
    period.month>=13&&yearScenario?yearScenario.conditions:conditions,
    period.month>=13&&yearScenario?yearScenario.quote:quote
  ])];
  const internetTable=table(
    ['기간','인터넷 속도','월 기본료','TV 결합 할인','휴대폰 결합 추가 할인','할인 후 인터넷 월요금'],
    homePeriods.map(([label,phase,periodConditions,periodQuote])=>[
      label,periodConditions.speed===1000?'1 Gbps':periodConditions.speed+' Mbps',money(periodQuote.net),
      money(phase.wiredInternetDiscount),money(phase.mobileInternetDiscount),money(phase.net)
    ])
  );
  const tvRows=conditions.tv?homePeriods.flatMap(([label,phase,periodConditions,periodQuote])=>
    tvBreakdown(index,periodConditions.tv,periodQuote).map((x,i)=>[
      label,'TV '+(i+1),tvPlanLabel(x.plan),i===0?'인터넷 결합':x.estimated?'추가 TV 예상':'추가 TV',
      money(x.channel),money(x.rent),money(x.total)
    ])
  ):[];
  const tvTable=tvRows.length?'<h4>TV 요금제와 셋톱박스</h4><div class="scroll">'+table(
    ['기간','TV','요금제','채널료 적용 기준','적용 채널료','셋톱 임대료','TV 월요금'],tvRows
  )+'</div><div class="scroll">'+table(['기간','휴대폰 결합 · TV 추가 할인','할인 후 TV 월요금'],
    homePeriods.map(([label,phase])=>[label,money(phase.tvMobileDiscount),money(phase.tv)]))+'</div>':'';
  const mobilePeriods=homePeriods.map(([label,phase])=>[label,phase]);
  return '<details><summary>인터넷·TV 할인 상세</summary><h4>인터넷 월요금</h4><div class="scroll">'+
    internetTable+'</div>'+tvTable+
    (year?'':'<p class="hint">13개월차 변경 요금은 상담 조건의 ‘12개월 뒤 인터넷·TV 변경’에서 설정하세요.</p>')+
    '<div class="scroll">'+table(['기간','휴대폰 결합 할인','선택약정 할인','복지할인'],
      mobilePeriods.map(([label,phase])=>[label,money(sum(phase.discounts)),money(sum(phase.selectionDiscounts)),money(sum(phase.welfareDiscounts))]))+'</div>'+
    (mobilePeriods.some(([,phase])=>sum(phase.welfareDiscounts))?welfareHint:'')+'</details>';
}
function quoteIssue(index){
  if(state.members.some(m=>deviceQuote(m,index)?.unavailable))return '<p class="hint">오늘 시세표에 없는 기기가 선택되어 있습니다. 다른 기기를 선택하거나 보급형에서 가격을 직접 입력하세요.</p>';
  const budgetMissing=state.members.findIndex(m=>m.device?.model==='보급형'&&(!m.options[index].initial||deviceQuote(m,index)?.missing));
  if(budgetMissing>=0)return '<p class="hint">가족 '+(budgetMissing+1)+'의 '+carriers[index]+' 보급형 첫 6개월 개통 요금제를 선택하세요.</p>';
  const missingHold=state.members.findIndex(m=>simHoldingRule(index,m)&&planByName(m.current)&&!quotePlans(index,m).initial);
  if(missingHold>=0)return '<p class="empty">가족 '+(missingHold+1)+'의 연령·데이터 조건에 맞는 지급구간 61구간 이상 유지 요금제가 없습니다. 가입 가능 요금제와 이동 지원 조건을 확인해 주세요.</p>';
  const quote=state.quotes[index];
  const incompatible=state.members.findIndex(member=>deviceQuote(member,index)?.agreementIssue);
  if(incompatible>=0){
    const device=deviceQuote(state.members[incompatible],index);
    return '<p class="hint">가족 '+(incompatible+1)+' 기기 시세는 '+(device.selection?'선택약정':'공통지원금')+' 기준입니다. 개통 할인 방식을 맞춰 주세요.</p>';
  }
  const missingDevice=state.members.findIndex(member=>deviceQuote(member,index)?.missing);
  if(missingDevice>=0)return '<p class="hint">가족 '+(missingDevice+1)+'의 512GB 완납 가격을 입력하세요.</p>';
  const missingTv=tvBreakdown(index,scope==='mobile'?0:state.conditions.tv,quote)
    .flatMap((row,i)=>row.total===null?[i+1]:[]);
  if(missingTv.length){
    return '<p class="hint">추가 TV 채널료가 비어 있어 견적을 계산할 수 없습니다. TV '+missingTv.join(', ')+
      '의 확인된 채널료를 입력하세요.</p><button class="outline" data-tv-input="'+index+'">추가 TV 요금 입력</button>';
  }
  if(scope!=='mobile'&&quote.net==='')return '<p class="hint">인터넷 기본료를 입력하세요.</p>';
  for(const [i,member] of state.members.entries()){
    const {initial,after}=quotePlans(index,member);
    const issue=zemAgeIssue(member,initial,after);
    if(issue)return '<p class="hint" role="status">가족 '+(i+1)+' · '+issue.stage+' '+esc(rawPlanName(issue.plan))+
      '은 만 12세 이하만 가입할 수 있습니다. '+(issue.ageMissing?'만 나이를 입력해 주세요.':'가입 가능한 요금제를 선택해 주세요.')+'</p>';
  }
  const unmatched=state.members.findIndex(m=>!planByName(m.options[index].after)&&!recommend(m,index));
  if(unmatched>=0)return '<p class="hint">가족 '+(unmatched+1)+'의 자동 추천 후보가 없습니다. 6개월 후 요금제를 선택하세요.</p>';
  return '<p class="hint">견적에 필요한 요금제를 확인하세요.</p>';
}
function bundleChanges(result){
  if(!result)return [];
  return result.periods.flatMap(({month,phase},i)=>{
    const before=i?result.periods[i-1].phase.name:result.initial.name;
    return before===phase.name?[]:[{month,before,after:phase.name}];
  });
}
function subsidyWarnings(index,members,result){
  if(!result)return [];
  return members.flatMap((member,i)=>{
    const initial=result.initial.chosen[i];
    const after=result.after.chosen[i];
    const risk=subsidyRisk(index,member,initial,after);
    return risk?[{index,member:i,initial,after,...risk}]:[];
  });
}
function subsidyNotice(warnings){
  if(!warnings.length)return '';
  return '<aside class="bundle-notice"><strong>공통지원금 차액정산금 발생 가능</strong><ul>'+
    warnings.map(w=>'<li><strong>'+carriers[w.index]+' 가족 '+(w.member+1)+'</strong> · '+
      esc(planName(w.initial))+' → '+esc(planName(w.after))+' (월 '+money(w.after[2])+')'+
      (w.minimum===null?' · 베이직 약정은 24개월 내 요금제 하향 시 차액정산 대상':
        ' · '+(w.agreement==='fiveG'?'5G':'LTE')+' 단말 기준 월 '+money(w.minimum)+' 미만')+
      (w.checkKidsException?' · 이 키즈 요금제의 면제 여부는 공개 안내에서 확인되지 않았습니다. 개통 약정 기준으로 LG U+에 확인하세요.':'')+'</li>').join('')+
    '</ul><p>실제 정산금은 개통 약정과 변경일 기준으로 통신사에서 확인하세요. 월요금 및 3년 월평균에 포함되지 않습니다.</p></aside>';
}
let shownWarnings='';
function showQuoteWarnings(index,changes,subsidies){
  const dialog=$('bundle-warning');
  const supportIssues=state.members.flatMap((member,i)=>carriers.flatMap((_,j)=>{const issue=simSupportIssue(member,j);return issue?[{...issue,member:i}]:[];}));
  if(!changes.length&&!subsidies.length&&!supportIssues.length){
    shownWarnings='';
    if(dialog.open)dialog.close();
    return;
  }
  const key=JSON.stringify([changes.length?index:null,changes,subsidies,supportIssues]);
  if(key===shownWarnings)return;
  shownWarnings=key;
  $('bundle-warning-title').textContent=supportIssues.length?'번호이동 지원금 적용 불가':subsidies.length?'견적 변경 전 확인':'결합 상품이 변경됩니다';
  $('bundle-warning-list').innerHTML=(supportIssues.length?'<aside class="bundle-notice"><strong>지급구간 61구간 미만이거나 구간이 확인되지 않은 요금제는 기기 미선택 번호이동 지원금 대상이 아닙니다.</strong><ul>'+supportIssues.map(w=>'<li>'+carriers[w.index]+' · 가족 '+(w.member+1)+' · '+esc(short(w.plan))+' · 지급구간 '+esc(planGroup(w.plan))+'</li>').join('')+'</ul><p>입력한 지원금은 견적 총비용에서 차감하지 않습니다. KT는 지급구간 61구간 이상 123일, LG는 지급구간 61구간 이상 97일 유지해야 합니다. 유지기간 이후 변경할 요금제에는 이 제한을 적용하지 않습니다.</p></aside>':'')+subsidyNotice(subsidies)+(changes.length?
    bundleChangeList(changes)+'<p class="hint">변경 시점의 결합 할인과 실제 적용 조건을 확인하세요.</p>':'');
  if(!dialog.open)dialog.showModal();
}
function bundleChangeList(changes){
  return '<ul>'+changes.map(change=>'<li><strong>'+change.month+'개월차</strong> · '+
    esc(change.before)+' → '+esc(change.after)+'</li>').join('')+'</ul>';
}
function customerInstallation(index,tvCount){
  const rows=installationFees(index,tvCount).map(({label,internet,tv,total})=>[
    label,money(internet),...(tvCount?[money(sum(tv))]:[]),money(total)
  ]);
  return '<div class="quote-section quote-installation"><h4>인터넷'+(tvCount?'·TV':'')+' 설치비 (1회)</h4><div class="scroll">'+
    table(['설치 시간','인터넷',...(tvCount?['TV '+tvCount+'대']:[]),'설치비 합계'],rows)+'</div>'+
    '<p class="hint">부가세 포함 · '+(tvCount?'인터넷과 TV를 같은 장소에서 같은 날 신규 설치하는 기준':'인터넷 단독 신규 설치 기준')+
    '입니다. 설치비는 보통 첫 청구서에 월요금과 별도로 청구됩니다.</p></div>';
}
function customerScheduleRows(index,members=state.members,result=null){
 const start=consultationDate(state.conditions),rows=[];
 const date=t=>new Date(t).toISOString().slice(0,10).replaceAll('-','.');
 members.forEach((member,i)=>{
  const opt=member.options[index],rule=simHoldingRule(index,member),plans=quotePlans(index,member);
  const initialPlan=result?.initial.chosen[i]??plans.initial,afterPlan=result?.after.chosen[i]??plans.after;
  const unchangedNoDevice=!member.device?.model&&initialPlan?.[1]===afterPlan?.[1];
  if(rule&&!unchangedNoDevice){
   const time=rule?start+rule.days*86400000:consultationMonth(start,6);
   rows.push({time,member:i,action:'요금제 변경',target:short(initialPlan)+' → '+short(afterPlan),changeTo:short(afterPlan),hold:rule?rule.days+'일 유지':'187일 유지'});
  }
  for(const item of extras.filter(e=>e[0]===carriers[index]&&(e[1]===opt.insurance||opt.extras.includes(e[1])))){
   rows.push({time:extraReleaseDate(item,start),member:i,action:item[1].includes('보험')?'보험 해지':'부가서비스 해지',target:item[1],hold:extraHoldingLabel(item)});
  }
 });
 return rows.sort((a,b)=>a.time-b.time||a.member-b.member);
}
function customerSchedule(index,members=state.members,result=null){
 const start=consultationDate(state.conditions),date=t=>new Date(t).toISOString().slice(0,10).replaceAll('-','.');
 const rows=customerScheduleRows(index,members,result);
 if(!rows.length)return '';
 return '<div class="quote-section quote-schedule"><div class="schedule-title"><span>꼭 확인하세요</span><h4>요금제 변경 · 부가서비스 해지 일정</h4><p>개통 예정일 <strong>'+date(start)+'</strong> · '+carriers[index]+'</p></div><div class="scroll">'+table(['가능 예정일','구성원','할 일','요금제 / 가입 상품','유지기간'],rows.map(r=>[date(r.time),'가족 '+(r.member+1),r.action,r.target,r.hold]))+'</div><p class="hint">개통일이 바뀌면 날짜도 달라집니다. 변경·해지는 자동 처리되지 않으니 먼저 매장으로 연락해 주세요. <strong>010-3896-8486</strong> · 보험 해지 후에는 보장이 종료됩니다.</p></div>';
}
function customerPurchaseNotice(result,mobileOnly=false){
 const activation=consultationDate(state.conditions),issued=new Date(activation).toISOString().slice(0,10),exchangeDue=new Date(activation+14*86400000).toISOString().slice(0,10);
 const index=result.index;
 const holding187=state.members.flatMap((member,i)=>simHoldingRule(index,member)?.days===187?[{member,i}]:[]);
 const dates=holding187.map(({i})=>'가족 '+(i+1)+' '+new Date(consultationDate(state.conditions)+187*86400000).toISOString().slice(0,10)+' 유지기간 충족 예정');
 const mobileHolding=holding187.length?'<li class="purchase-mobile-holding"><strong>개통 후 187일 유지기간에는 명의변경·해지·번호이동·기기변경을 매장 확인 없이 진행하지 마세요.</strong><p><b>'+holding187.map(({i})=>'가족 '+(i+1)).join(' · ')+'</b> 회선은 본 매장 가입조건에 따라 개통 요금제와 회선을 <b>187일 필수 유지</b>합니다. 명의변경·해지·번호이동·기기변경(유심 이동·확정기변 포함)·일시정지·요금제 하향 전에는 반드시 마징가텔레콤으로 먼저 연락해 주세요.</p><p><b>'+esc(dates.join(' / '))+'</b></p><p>유지조건을 충족하지 않으면 가입 시 안내된 지원금 반환, 통신사 지원금 차액정산·할인반환금 등이 발생할 수 있습니다. 187일이 지나도 남은 약정기간 내 해지·번호이동 등의 위약금이 면제되는 것은 아닙니다.</p><p>187일은 본 매장의 유지조건입니다. 통신사 처리가 모두 불가능하다는 뜻은 아니며, 약정·명의 승계나 유심·AS 기기변경 등 예외는 통신사·가입 약정에 따라 매장에서 확인합니다.</p></li>':'<li><strong>명의변경·해지·번호이동·기기변경·일시정지·요금제 하향 전, 반드시 매장에 연락해 주세요.</strong><p>이 회선에는 안내서에 표시된 개별 유지기간을 적용합니다. 가입 시 고지된 지원금 유지조건과 약정 승계 여부에 따라 지원금 반환·차액정산·할인반환금 등이 발생할 수 있으며, 유지기간이 지나도 남은 약정에 따른 위약금이 발생할 수 있습니다.</p></li>';
 const wiredNotice=mobileOnly?'':'<li class="purchase-wired"><strong>인터넷'+(state.conditions.tv?'·TV':'')+' 회선과 가입 요금제는 실사용 12개월 필수 유지입니다.</strong><p>본 안내서의 가입조건에 따라 <b>실제 인터넷'+(state.conditions.tv?'·TV':'')+' 설치·개통일부터 12개월</b> 동안 회선과 가입 요금제를 유지해 주세요. 인터넷 속도 하향'+(state.conditions.tv?'·TV 요금제 하향·TV 대수 축소':'')+'도 변경에 해당합니다.</p><p><b>12개월 이내 해지·일시정지·명의변경·요금제 하향 전 반드시 매장에 연락해 주세요.</b> 가입 당시 고지된 사은품·지원금 조건에 따라 일부 또는 전액 반환이 발생할 수 있으며, 통신사 약정 할인반환금은 별도입니다. 정지기간은 실사용 기간에서 제외되며, 정지한 기간만큼 유지기간 충족일이 늦어집니다.</p><p><b>12개월 유지와 약정 만료는 다릅니다.</b> 12개월이 지나도 3년 등 약정기간 안에 해지하면 위약금이 발생할 수 있습니다. 13개월차 하향 견적은 실사용 12개월 충족 후 변경 가능한 조건으로 계산하며, 자동 변경되지 않습니다. 실제 설치일이 휴대폰 개통일과 다르면 유지 종료 시점도 다르니 변경 전 매장 확인이 필요합니다.</p></li>';
 const mnpBillingNotice=state.members.some(m=>m.carrier!==carriers[index])?'<li class="purchase-mnp-billing"><strong>번호이동(통신사 이동) 개통 시 유심비와 이전 통신사에서 사용했던 요금은 다음 달 새로 개통된 통신사 요금에 합산 청구됩니다.</strong><p>번호이동으로 개통한 회선은 <b>유심비</b>와 <b>이전 통신사에서 사용했던 요금</b>이 <b>다음 달 새로 개통된 통신사 요금에 합산되어 청구</b>됩니다. 다음 달 청구 금액이 안내된 월요금보다 클 수 있으니 미리 확인해 주세요.</p></li>':'';
 return '<section class="purchase-required" aria-label="개통 완료 고객 필독사항"><div class="purchase-required-heading"><h4>필독사항 꼭 확인 부탁드립니다</h4></div><ol>'+mnpBillingNotice+
 '<li><strong>개통 후 단순변심으로 인한 취소·교환은 제한될 수 있습니다.</strong><p>통화품질·기기 불량은 확인 절차가 필요합니다. 철회·교환·환불은 구매 경로, 통신사 약정, 제조사 정책 및 관련 법령에 따라 처리합니다.</p></li>'+
 '<li class="purchase-defect"><strong>개통일 기준 14일 이내 기기 불량 시, 서비스센터 불량판정서를 지참하시면 교환 가능합니다.</strong><p>개통일 <b>'+issued+'</b> · 교환 접수 기한 <b>'+exchangeDue+'까지</b></p><p>해당 제조사 공식 서비스센터에서 발급한 <b>불량판정서(불량증)</b>를 매장에 가져와 주세요. 동일 기종·색상으로 교환하며, 찍힘·파손 등 고객 과실은 제외됩니다. 방문 전 매장으로 연락해 주세요.</p></li>'+
 mobileHolding+
 '<li class="purchase-suspension"><strong>정지기간은 사용일수에서 제외됩니다.</strong><p>일시정지한 기간은 요금제·회선의 필수 사용일수에 포함되지 않으며, <b>정지한 기간만큼 유지기간 충족일과 변경 가능일이 늦어집니다.</b> 안내서에 표시된 날짜는 정지 없이 계속 사용한 기준입니다. 정지 이력이 있다면 요금제 변경·해지 전 매장에 실제 변경 가능일을 꼭 확인해 주세요.</p></li>'+
 wiredNotice+'<li class="purchase-insurance"><strong>통신사 보험 · 삼성케어플러스는 60일 이내 가입을 확인해 주세요.</strong><p>통신사 보험은 신규·기기변경 후 <b>60일 이내</b>에 가입을 신청해 주세요. 상품별 기산일·가입 가능 여부·기기 확인 절차는 통신사 기준을 따릅니다. 삼성케어플러스는 가입 대상 갤럭시의 <b>최초 사용일 포함 60일 이내(D+59일)</b> 가입이 가능합니다. 기존 사용 기기는 이번 견적일을 기준으로 가입기간이 다시 시작되지 않습니다.</p><p>이미 파손·분실된 뒤에는 가입이나 해당 사고 보상이 제한됩니다. 가입 완료 여부와 보장 시작일을 꼭 확인해 주세요.</p></li>'+
 '<li><strong>무제한 통화·문자도 광고·상업적 이용 시 제한될 수 있습니다.</strong><p>비정상적·대량 이용의 제한 기준은 통신사와 요금제별로 다릅니다. 업무용 대량 발송 전 통신사 이용약관을 확인해 주세요.</p></li>'+
  '<li class="purchase-partner-card"><strong>라이트할부 · 제휴카드 결합 시 주의사항</strong><p><b>제휴카드 프로모션 및 신규 발급 조건은 카드 발급 시 필수로 확인해야 하며, 발급 후 14일 이내에 필수로 매장으로 카드번호, 유효기간, 비밀번호 앞 두 자리, 카드주 성함, 생년월일, 전화번호를 알려 주셔야 합니다.</b></p><p>SKT 라이트 할부(휴대폰 할부금 할인)는 <b>개통 후 14일 이내</b>에 라이트 할부 카드 등록을 마쳐야 할인을 받을 수 있습니다. 라이트 할부(24·36개월) 등록이 되어 있어야 카드사 전월 실적에 따라 할인됩니다.</p><p>제휴카드 프로모션 할인금액은 매월 바뀔 수 있으며, 프로모션 대상은 카드사별 직전 6개월 이상 무실적 회원 등으로 정해져 있습니다. 세부 할인 조건과 금액은 카드사에서 꼭 확인해 주세요.</p><p>KT 장기할부 제휴카드는 장기할부 수납(휴대폰 할부금을 그 카드로 결제) 등록이 필수입니다.</p></li></ol>'+
 '<div class="purchase-contact"><strong>변경·해지 전 먼저 전화 주세요</strong><a href="tel:01038968486">마징가텔레콤 010-3896-8486</a></div></section>';
}
function customerMonthlySummary(result,members,mobileOnly,month,title,caption){
 const c={index:result.index,result,members};
 const phase=month<=6?result.months[month-1].phase:result.periods.find(p=>month>=p.month&&month<=p.end).phase;
 const rows=members.map((_,i)=>['가족 '+(i+1)+' 휴대폰',comparisonMemberAmounts(c,i,month).total]);
 if(!mobileOnly)rows.push(['인터넷·TV',phase.net+phase.tv]);
 const total=sum(rows.map(row=>row[1]));
 return '<div class="guide-summary-card"><span>'+title+'</span><small>'+caption+'</small><dl class="guide-charge-list">'+rows.map(([label,amount])=>'<div><dt>'+label+'</dt><dd>'+money(amount)+'</dd></div>').join('')+'</dl><div class="guide-summary-total"><span>총 월요금</span><strong>'+money(total)+'</strong></div></div>';
}

function customerIdentity(){
 const rows=state.members.flatMap((m,i)=>m.customerName||m.customerPhone?[[`가족 ${i+1}`,esc(m.customerName||'—'),esc(m.customerPhone||'—')]]:[]);
 return rows.length?'<div class="quote-section"><h4>고객 정보</h4>'+table(['구성원','성함','전화번호'],rows)+'</div>':'';
}
function changeExportBundleMemo(index,result){
 return index===1&&/프리미엄\s*싱글결합/.test(result?.initial?.name||'')&&/총액\s*결합/.test(result?.after?.name||'')?'결합 변경 신청 필요: 프리미엄 싱글결합 → 총액 결합할인':'';
}
function changeExportRows(index,result){
 const date=t=>new Date(t).toISOString().slice(0,10).replaceAll('-','.');
 return customerScheduleRows(index,state.members,result).map(r=>{const m=state.members[r.member];return [date(consultationDate(state.conditions)),'',date(r.time),'',m.agency||'','',m.customerName||'','',m.customerBirth||'','',(m.customerPhone||'').replace(/^(\d{3})-?(\d{4})-?(\d{4})$/,'$1-$2-$3'),'',r.action,'',r.action==='요금제 변경'?r.changeTo:r.target,'',r.action==='요금제 변경'?changeExportBundleMemo(index,result):'',''];});
}
function changeExportHtml(rows){
 const cell=(value,i)=>{
  const content=esc(value).replaceAll(' · ','<br>').replaceAll(' → ','<br>→ ');
  const format=esc(JSON.stringify({'1':2,'2':String(value)}));
  return '<td colspan="2" data-sheets-value="'+format+'" style="border:1px solid #222;padding:6px;font-family:Arial,sans-serif;font-size:11pt;font-weight:normal;vertical-align:middle;text-align:center;white-space:normal;overflow-wrap:anywhere;width:160px;height:48px">'+content+'</td>';
 };
 return '<html><body><table style="border-collapse:collapse;table-layout:fixed"><tbody>'+rows.map(row=>'<tr style="height:48px">'+row.filter((_,i)=>i%2===0).map(cell).join('')+'</tr>').join('')+'</tbody></table></body></html>';
}
function renderChangeExport(index,result){
 let panel=$('change-export');
 if(!panel){panel=document.createElement('div');panel.id='change-export';panel.className='change-export';$('paper').before(panel);}
 const rows=result?changeExportRows(index,result):[];
 panel.innerHTML='<h3>변경시트 입력용 일정 · '+carriers[index]+' · '+rows.length+'건</h3><p class="hint">현재 고객안내서에 선택된 통신사 기준입니다. 복사 후 변경시트의 비어 있는 행 <strong>A열</strong>에 <strong>Ctrl+V</strong>로 붙여넣으세요. 셀 병합·줄바꿈 서식을 함께 복사합니다. ‘값만 붙여넣기’는 사용하지 마세요. 업무시트가 열리면 <strong>‘요금제 부가서비스 약속사항’ 탭</strong>을 선택하세요. 기존 기록은 덮어쓰지 마세요. 생년월일은 시트 입력용이며 고객 안내서에는 인쇄하지 않습니다. 고객 정보는 서버에 저장하지 않으며 새로고침하면 지워집니다.</p><div class="actions"><button type="button" id="copy-changes">시트 입력값 복사</button><a href="https://docs.google.com/spreadsheets/d/1L2pDukyGAiVW6CLonqNcYaw0mhb7s0dqXJObMPuv474/edit?gid=0#gid=0" target="_blank" rel="noopener">변경시트 열기</a></div><p id="change-export-status" role="status"></p><div class="scroll">'+table(['변경일','성함','전화번호','구분','변경할 요금제 / 상품','비고'],rows.map(r=>[esc(r[2]),esc(r[6]||'미입력'),esc(r[10]||'미입력'),esc(r[12]),esc(r[14]),esc(r[16])]))+'</div><textarea id="change-export-text" aria-label="변경시트 붙여넣기 내용" readonly hidden></textarea>';
 $('copy-changes').disabled=!rows.length;
 $('copy-changes').onclick=async()=>{
  const invalid=state.members.filter((m,i)=>customerScheduleRows(index,state.members,result).some(r=>r.member===i)&&(!m.customerName||!/^0[0-9]{8,10}$/.test((m.customerPhone||'').replace(/[^0-9]/g,''))||!/^\d{6}$/.test(m.customerBirth||'')));
  if(invalid.length){$('change-export-status').textContent='일정이 있는 회선의 이름, 전화번호, 생년월일 6자리를 먼저 입력해 주세요.';return;}
  const safe=(v,i)=>{let t=String(v).replace(/[\t\r\n]/g,' ');return t&&([8,10].includes(i)||/^[=+@-]/.test(t))?"'"+t:t;};
  const text=rows.map(r=>r.map(safe).join('\t')).join('\n');
  const field=$('change-export-text');field.value=text;
  try{if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw new Error('rich clipboard unavailable');await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([changeExportHtml(rows)],{type:'text/html'})})]);$('change-export-status').textContent=rows.length+'건 서식 포함 복사 완료. 변경시트의 빈 행 A열에 Ctrl+V로 붙여넣고 날짜와 고객 정보를 확인해 주세요. 시트에 자동 저장되지는 않습니다.';}
  catch{field.hidden=false;field.focus();field.select();$('change-export-status').textContent='서식 포함 복사가 지원되지 않습니다. Chrome 또는 Edge에서 다시 시도해 주세요. 아래 텍스트는 셀 병합·줄바꿈 서식이 포함되지 않으니 그대로 붙여넣으면 서식이 달라질 수 있습니다.';}
 };
}

function openChatCard(){return '<div class="openchat-card"><div><strong>마징가텔레콤 카카오톡 오픈채팅</strong><p>QR을 찍어 오픈채팅방에 입장하세요.</p></div><a href="https://open.kakao.com/o/g6hLp5Mi" target="_blank" rel="noopener" aria-label="마징가텔레콤 오픈채팅방 입장"><img src="openchat-qr.svg" width="120" height="120" alt="카카오톡 오픈채팅방 입장 QR코드"></a></div>';}
function reviewQrCard(index,result){
 if(typeof ReviewDraft==='undefined')return '';
 const lines=state.members.map((m,i)=>{
  const d=deviceQuote(m,index),p=result.initial.chosen[i],o=m.options[index];
  const items=extras.filter(e=>e[0]===carriers[index]&&(e[1]===o.insurance||(o.extras??[]).includes(e[1]))).map(e=>[e[1],e[2],extraHoldingLabel(e)]);
  return [d?.model||'',d?.capacity||'',d?.term||0,d?.principal||0,d?.payout||0,short(p),p[2],simHoldingRule(index,m)?.days||0,items,simMoveSupport(m,index)];
 });
 return ReviewDraft.card([1,carriers[index],lines,result.cashGift||0]);
}
function scheduleQrCard(index,result){return typeof ScheduleCalendar==='undefined'?'':ScheduleCalendar.card(carriers[index],customerScheduleRows(index,state.members,result));}
function customerQuote(result,changes,subsidies=[],mobileOnly=false){
  const {index,initial,after,year,months,selectionTerms,periods}=result;
  const finalPeriod=periods.at(-1);
  const phase=finalPeriod.phase;
  const summaryGift=(label,value)=>'<div class="quote-stat"><span>'+label+'</span><strong>'+money(value)+'</strong></div>';
  const horizon=mobileOnly?24:36;
  const totalCost=result.deviceSettlement+result[mobileOnly?'sixMobile':'sixTotal']+sum(periods.map(p=>p.phase[mobileOnly?'mobile':'total']*(p.end-p.month+1)))-(result.cashGift??0)-(result.simSupport??0);
  const giftNotice=!mobileOnly?'<div class="quote-section quote-cash-gift"><h4>인터넷·TV 현금 사은품</h4><div class="quote-totals">'+summaryGift('현금 사은품 · 1회 지급',result.cashGift??0)+summaryGift(horizon+'개월 실부담 · 사은품 차감',totalCost)+'</div><p class="hint">사은품은 총비용에서 한 번만 차감합니다. 월 청구요금은 위 금액 그대로이며, 지급 시기와 지급·반환 조건은 매장 안내를 확인해 주세요.</p></div>':'';
  const current=state.conditions.current;
  const diff=mobileOnly||current===''?null:current-phase.total;
  const summary=(label,value,primary=false)=>'<div class="quote-stat'+(primary?' quote-primary':'')+'"><span>'+label+'</span><strong>'+money(value)+'</strong></div>';
  const notice=changes.length?'<aside class="bundle-notice"><strong>결합 상품 변경 안내</strong>'+bundleChangeList(changes)+'</aside>':'';
  const saving=diff===null?'':'<p class="quote-savings">현재 월 '+money(current)+' 대비 <strong>'+
    (diff===0?'월요금 동일':'월 '+money(Math.abs(diff))+(diff>0?' 절감':' 추가'))+'</strong> · '+periodLabel(finalPeriod)+' 기준</p>';
  const openingPlans=initial.chosen.map((plan,i)=>[
    '가족 '+(i+1),planName(plan),dataAllowance(plan),
    speed(plan[4])?'최대 '+plan[4]:plan[4]==='차단'?'차단':'—',
    money(initial.fees[i]),money(initial.discounts[i]),money(initial.selectionDiscounts[i]),money(initial.welfareDiscounts[i]),
    money(initial.fees[i]-initial.discounts[i]-initial.selectionDiscounts[i]-initial.welfareDiscounts[i])
  ]);
  const renewals=selectionTerms.flatMap((term,i)=>term?['가족 '+(i+1)+' '+term+'개월']:[]);
  const post24Members=state.members.flatMap((m,i)=>post24SelectionEligible(m,index)?['가족 '+(i+1)]:[]);
  const renewalNotice=renewals.length||post24Members.length?'<aside class="bundle-notice important-note"><strong>선택약정 재연장은 매장에 꼭 연락해 주세요</strong><p>'+(renewals.length?renewals.join(' · ')+' 약정 적용. ':'')+(!mobileOnly&&post24Members.length?post24Members.join(' · ')+'은 25~36개월차 25% 재가입을 가정한 금액입니다. ':'')+'할인은 자동 재연장되지 않습니다. 만료 전 010-3896-8486으로 연락해 주세요.</p></aside>':'';
  const family=after.chosen.map((p,i)=>['가족 '+(i+1),short(p)+(!state.members[i].device?.model&&state.members[i].current===p[1]?' · 기존 요금제 유지':''),money(after.discounts[i]),money(after.selectionDiscounts[i]),money(after.welfareDiscounts[i]),
    money(after.fees[i]-after.discounts[i]-after.selectionDiscounts[i]-after.welfareDiscounts[i])]);
  const heading=(number,title,subtitle)=>'<div class="quote-store-banner"><strong>마징가텔레콤</strong><a href="tel:01038968486">010-3896-8486</a></div><div class="quote-heading"><div><p>'+carriers[index]+' · '+number+'</p><h3>'+title+'</h3><p class="page-subtitle">'+subtitle+'</p></div><strong class="quote-carrier">'+carriers[index]+'</strong></div>';
  const contact='<address class="quote-contact"><span>울산 남구 팔등로 63 마징가텔레콤</span><span>상담·변경 문의 <a href="tel:01038968486">010-3896-8486</a></span></address>';
  const planCards=initial.chosen.map((plan,i)=>'<div class="opening-plan-card"><div class="sectionhead"><strong>가족 '+(i+1)+' · '+esc(planName(plan))+'</strong><span class="quote-chip">'+(simHoldingRule(index,state.members[i])?simHoldingRule(index,state.members[i]).days+'일 유지':index===0&&!state.members[i].device?.model&&selectionTerm(state.members[i].options[index])?(simSupportFloorExempt(state.members[i],index)?'기본료 하한 없음 · 기간 제한 없음':'월 33,000원 이상 · 기간 제한 없음'):state.members[i].openingPeriod===false?'변경 후 요금제 첫 달부터 적용':'1~6개월차 사용')+'</span></div><p class="plan-benefit">월 데이터 <strong>'+esc(dataAllowance(plan))+'</strong>'+(speed(plan[4])?' · 소진 후 최대 '+esc(plan[4]):plan[4]==='차단'?' · 소진 후 차단':'')+'</p><div class="plan-price-line"><span>기본료 '+money(initial.fees[i])+'</span><span>결합 −'+money(initial.discounts[i])+'</span><span>선택약정 −'+money(initial.selectionDiscounts[i])+'</span><span>복지 −'+money(initial.welfareDiscounts[i])+'</span><strong>휴대폰 요금 '+money(initial.fees[i]-initial.discounts[i]-initial.selectionDiscounts[i]-initial.welfareDiscounts[i])+'/월</strong></div></div>').join('');
  const benefitRows=state.members.flatMap((member,i)=>extras.filter(e=>e[0]===carriers[index]&&(e[1]===member.options[index].insurance||member.options[index].extras.includes(e[1]))).map(e=>['가족 '+(i+1),e[1],addonBenefit(e[1]),money(e[2]),extraHoldingLabel(e)]));
  const holdingRows=state.members.flatMap((m,i)=>{const rule=simHoldingRule(index,m);if(!rule)return [];const change=new Date(consultationDate(state.conditions)+rule.days*86400000).toISOString().slice(0,10);return [['가족 '+(i+1),short(initial.chosen[i]),rule.days+'일'+(rule.minimumGroup?' · 지급구간 '+rule.minimumGroup+'구간 이상':rule.minimum?' · 기본료 '+money(rule.minimum)+' 이상':''),change+'부터',short(after.chosen[i])]];});
  const holdingNotice=holdingRows.length?'<div class="quote-section"><h4>개통 요금제 필수 유지 조건</h4>'+table(['구성원','유지 요금제','유지 조건','하향 가능 예정일','변경 후 요금제'],holdingRows)+'<p class="hint">개통 예정일 '+esc(state.conditions.activationDate)+' 기준입니다. 월별 금액은 개통일로부터 한 달씩 나누고, 변경월은 전·후 요금과 결합할인을 일수 비율로 나눈 예상액입니다. 실제 청구월·절사 방식에 따라 차이가 있을 수 있으며 하향 전 매장에 연락해 주세요.</p></div>':'';
  const simRows=state.members.flatMap((m,i)=>simMoveSupport(m,index)?[['가족 '+(i+1),carriers[index]+' 번호이동',money(simMoveSupport(m,index))]]:[]);
  const simNotice=simRows.length?'<div class="quote-section"><h4>기기 미선택 번호이동 지원금</h4>'+table(['구성원','적용 조건','고객 지급 지원금'],simRows)+'<p class="hint">총 '+money(result.simSupport)+' · 총비용에서 1회 차감합니다. 월요금 할인과는 별개이며 지급일·유지 및 반환 조건은 매장 안내를 확인하세요.</p></div>':'';
  const benefits='<div class="quote-section"><h4>보험·부가서비스 혜택과 유지기간</h4>'+(benefitRows.length?'<div class="scroll">'+table(['구성원','가입 상품','이용 혜택','월요금','유지기간'],benefitRows)+'</div>':'<p class="hint">선택한 보험·부가서비스가 없습니다.</p>')+'<p class="hint">상품별 등록·쿠폰 수령이 필요할 수 있습니다. 보험·부가서비스는 아래 해지 가능일에 해지하는 조건입니다. KT 티빙 스탠다드 + 스타벅스는 월 정액이며 나머지는 일할 예상액입니다.</p></div>';
  const regularPeriod=periods.find(p=>p.month===8)??periods[0];
  const keySummary='<div class="guide-focus guide-family-summary">'+customerMonthlySummary(result,state.members,mobileOnly,1,'처음 납부할 월요금','1개월차 · 가족별 납부액')+customerMonthlySummary(result,state.members,mobileOnly,regularPeriod.month,'유지기간 후 월요금',periodLabel(regularPeriod))+'</div><p class="hint">가족별 휴대폰 금액은 할인 적용 후 통신요금 + 기기 할부금(이자 포함) + 보험·부가서비스 합계입니다.</p>';
  const supportSummary=(result.cashGift||result.simSupport)?'<p class="guide-credit"><strong>고객 지급 혜택</strong> '+(result.cashGift?'인터넷·TV 사은품 '+money(result.cashGift)+' ':'')+(result.simSupport?'기기 없는 번호이동 지원금 '+money(result.simSupport):'')+' · 총비용에서 1회 차감, 월요금과 별도</p>':'';
  const schedule=customerSchedule(index,state.members,result);
  const schedulePage=schedule?'<div class="quote-page quote-page-schedule concise-guide">'+heading('02','요금제·부가서비스 변경 일정','이 페이지를 보관하고 날짜에 맞춰 매장으로 연락해 주세요.')+schedule+renewalNotice+contact+'</div>':'';
  return '<div class="quote-page quote-page-opening concise-guide">'+heading('01','내 견적, 핵심만 확인하세요',mobileOnly?'휴대폰만 · 24개월 비교':'휴대폰 + 인터넷·TV · 36개월 비교')+missingCurrentNotice()+keySummary+supportSummary+deviceGuide(result,state.members)+
    '<div class="quote-section"><h4>처음 사용하는 요금제</h4>'+planCards+'</div>'+benefits+
    '<div class="quote-section"><h4>유지기간 후 가족별 휴대폰 요금</h4>'+table(['구성원','적용 요금제','결합 할인','선택약정','복지할인','할인 후 월요금'],family)+'</div>'+contact+'</div>'+schedulePage+
    '<div class="quote-page quote-page-monthly concise-guide">'+heading(schedule?'03':'02','언제, 얼마를 내나요?','기간별 예상 납부액과 할인 내역')+monthlyQuote(result,mobileOnly,true)+(schedule?'':renewalNotice)+notice+subsidyNotice(subsidies)+
    (mobileOnly?'':'<div class="quote-section"><h4>인터넷·TV 이용 구성</h4><p class="quote-breakdown">인터넷 '+money(after.net)+' + TV '+money(after.tv)+' / 월 · '+esc(after.name)+'</p>'+customerTv(index)+'</div>'+yearQuote(result))+
    '<p class="quote-footnote">가족 전체 예상액이며 할부이자 포함입니다. 기기 완납액·고객 지급 지원금은 월요금과 별도입니다. 첫 청구액은 개통·결합 적용일 및 일할·절사에 따라 달라질 수 있습니다. 초과 사용료·유심비·기존 약정 위약금·기존 기기 잔여 할부금은 제외됩니다. '+(mobileOnly?'24개월 비교는 30·36개월 할부의 남은 회차를 포함하지 않습니다. ':'')+(index===0?'SKT 결합 할인은 회선별 동일 배분 기준.':index===1?'KT 총액 결합 할인은 회선별 동일 배분 기준.':'')+'</p>'+contact+(mobileOnly?'':customerInstallation(index,state.conditions.tv))+customerPurchaseNotice(result,mobileOnly)+openChatCard()+reviewQrCard(index,result)+scheduleQrCard(index,result)+'</div>';

}

function switchComparisonData(mobileOnly=scope==='mobile'){
  const cases=carriers.map((carrier,index)=>{
    const changes=state.members.map(m=>m.carrier===carrier?'change':'move');
    const item={index,label:carrier+' '+(changes.every(c=>c==='change')?'기기변경':changes.every(c=>c==='move')?'번호이동':'기변·이동 혼합')};
    const members=structuredClone(state.members);
    members.forEach(m=>{if(m.device)m.device.change=m.carrier===carrier?'change':'move';});
    const quote=state.quotes[item.index], scenario=mobileOnly?null:yearScenario(item.index,quote);
    const result=calculate(item.index,members,state.conditions,quote,scenario,mobileOnly);
    if(!result)return {...item,issue:members.some(m=>m.device?.model==='보급형'&&(!m.options[index].initial||deviceQuote(m,index)?.missing))?'보급형 첫 6개월 개통 요금제를 선택하세요.':'요금제·개통 할인 방식·512GB 가격 또는 TV 견적을 확인하세요.'};
    const monthly=Array.from({length:mobileOnly?24:36},(_,i)=>{
      const month=i+1,phase=month<=6?(result.months[i].phase??result.initial):result.periods.find(p=>month>=p.month&&month<=p.end).phase;
      const addon=month<=6?result.months[i].insurance+result.months[i].services:0;
      return {total:phase[mobileOnly?'mobile':'total']+addon,installment:month<=6?result.months[i].installment:phase.installment};
    });
    const cost=months=>result.deviceSettlement+sum(monthly.slice(0,months).map(m=>m.total))-(result.cashGift??0)-(result.simSupport??0);
    return {...item,members,result,monthly,cost};
  });
  if(cases.some(c=>c.issue))return {cases,mobileOnly,issue:cases.filter(c=>c.issue).map(c=>c.label+' · '+c.issue).join(' ')};
  return {cases,mobileOnly};
}
const addonBenefit=name=>name.includes('보험')?(name.includes('분실')?'분실·파손 보장 상품 · 자기부담금 및 보장한도는 상품별 적용':'휴대폰 파손 보장 상품 · 자기부담금 및 보장한도는 상품별 적용'):
    name.includes('마이스마트콜')?'콜키퍼·통화가능통보·착신전환 등 통화 편의 기능':
    name.includes('필수팩')?'음악·전자책·V컬러링·통화 알림 등 패키지 (듀얼번호 Lite 별도 신청)':
    name.includes('티빙 스탠다드 + 스타벅스')?'티빙 스탠다드 이용 · 스타벅스 혜택':
    name.includes('V컬러링')?'영상 통화연결음 · 벨소리 콘텐츠 이용':
    name.includes('교보')?'교보 전자책 · Google One 구독 이용':'선택한 부가서비스 이용';
function comparisonMemberAmounts(c,memberIndex,month){
 const phase=month<=6?c.result.months[month-1].phase:c.result.periods.find(p=>month>=p.month&&month<=p.end).phase;
 const telecom=phase.fees[memberIndex]-phase.discounts[memberIndex]-phase.selectionDiscounts[memberIndex]-phase.welfareDiscounts[memberIndex];
 const installment=deviceQuote(c.members[memberIndex],c.index)?.payments?.[month-1]??0;
 const first=month<=6?c.result.months[month-1]:null;
 const insurance=first?sum(first.insuranceItems.filter(item=>item.memberIndex===memberIndex).map(item=>item.fee)):0;
 const services=first?sum(first.serviceItems.filter(item=>item.memberIndex===memberIndex).map(item=>item.fee)):0;
 return {telecom,installment,insurance,services,total:telecom+installment+insurance+services};
}
function casePhase(c,month){return month<=6?(c.result.months[month-1].phase||c.result.initial):c.result.periods.find(p=>month>=p.month&&month<=p.end).phase;}
function componentAmounts(c,month,mobileOnly){
 const phase=casePhase(c,month),rows=c.members.map((m,i)=>{
  const a=comparisonMemberAmounts(c,i,month);
  return {label:'가족 '+(i+1)+' 휴대폰',base:phase.fees[i],bundle:phase.discounts[i],selection:phase.selectionDiscounts[i],welfare:phase.welfareDiscounts[i],extra:a.installment+a.insurance+a.services,total:a.total};
 });
 if(!mobileOnly){
  const netCut=(phase.wiredInternetDiscount||0)+(phase.mobileInternetDiscount||0);
  rows.push({label:'인터넷',base:phase.net+netCut,bundle:netCut,selection:0,welfare:0,extra:0,total:phase.net});
  if(state.conditions.tv){
   const year=month>=13?c.result.yearScenario:null,tvQuote=year?.quote||state.quotes[c.index],tvConditions=year?.conditions||state.conditions;
   const wiredCut=sum(tvBreakdown(c.index,tvConditions.tv,tvQuote).map(row=>Math.max(0,row.base-(row.channel??row.base))));
   const tvCut=(phase.tvMobileDiscount||0)+wiredCut;
   rows.push({label:'TV · 셋톱 포함',base:phase.tv+tvCut,bundle:tvCut,selection:0,welfare:0,extra:0,total:phase.tv});
  }
 }
 return rows;
}
function componentTable(c,month,mobileOnly){
 const rows=componentAmounts(c,month,mobileOnly),total=sum(rows.map(r=>r.total));
 return table(['항목','기준요금','결합할인','선택약정','복지할인','할부·보험·부가','월 납부액'],[...rows.map(r=>[r.label,money(r.base),money(r.bundle),money(r.selection),money(r.welfare),money(r.extra),money(r.total)]),['전체 합계','—','—','—','—','—',money(total)]]);
}
function componentGuide(data,index=null,afterMonth=8){
 const cases=index===null?data.cases:[data.cases[index]],months=[1,afterMonth];
 if(!data.mobileOnly&&cases.some(c=>c.result.year))months.push(13);
 return '<div class="quote-section"><h4>'+ (data.mobileOnly?'가족별 휴대폰 요금과 결합할인':'가족별 휴대폰 · 인터넷·TV 요금과 결합할인')+'</h4><p class="hint">기준요금 − 결합할인 − 선택약정 − 복지할인 + 할부·보험·부가 = 월 납부액. '+(data.mobileOnly?'':'기준요금은 약정 기준입니다. TV는 채널 기본료·셋톱 임대료 합계이며, 결합할인은 인터넷·TV 유선결합·추가 TV 채널 할인과 휴대폰 결합 할인을 포함합니다.')+'</p></div>'+cases.map(c=>[...new Set(months)].map(month=>'<div class="quote-section component-guide component-period"><h5>'+carriers[c.index]+' · '+month+'개월차 · '+esc(casePhase(c,month).name)+'</h5>'+componentTable(c,month,data.mobileOnly)+'<p class="hint">표는 표시된 개월차의 예상액입니다. 다른 달은 유지조건·할부·약정에 따라 달라질 수 있습니다. 완납액·지원금·사은품은 별도 정산입니다.</p></div>').join('')).join('');
}
function comparisonFamilyGuide(data){
 const horizon=data.mobileOnly?24:36;
 return '<div class="quote-section comparison-family-guide"><h4>가족 구성원별 월 납부액</h4><p class="hint">각 회선의 할인 후 휴대폰 요금 + 기기 할부금(이자 포함) + 보험·부가서비스입니다. '+(data.mobileOnly?'':'인터넷·TV는 가족 공동요금으로 위 전체 납부액에만 포함됩니다. ')+'완납액·고객 지급 지원금은 월요금과 별도입니다.</p>'+data.cases[0].members.map((_,i)=>{
  const periods=[];
  for(let month=1;month<=horizon;month++){
   const amounts=data.cases.map(c=>comparisonMemberAmounts(c,i,month)),key=JSON.stringify(amounts),prev=periods.at(-1);
   if(prev?.key===key)prev.end=month;else periods.push({month,end:month,key,amounts});
  }
  return '<div class="comparison-family-member"><h5>가족 '+(i+1)+'</h5>'+table(['사용 기간',...carriers],periods.map(p=>[(p.month===p.end?p.month:p.month+'~'+p.end)+'개월차',...p.amounts.map(a=>money(a.total))]))+'</div>';
 }).join('')+'</div>';
}
function comparisonAddonGuide(cases){
 if(!cases.some(c=>c.members.some(m=>m.device?.model)))return '';
 return '<div class="quote-section comparison-addon-guide"><h4>기기 개통 회선 · 보험·부가서비스</h4><div class="comparison-addon-grid">'+cases.map(c=>'<div class="comparison-addon-carrier"><h5>'+carriers[c.index]+'</h5>'+c.members.flatMap((member,i)=>{
  if(!member.device?.model)return [];
  const opt=member.options[c.index],items=extras.filter(e=>e[0]===carriers[c.index]&&(e[1]===opt.insurance||(opt.extras??[]).includes(e[1])));
  return ['<div class="comparison-addon-member"><strong>가족 '+(i+1)+' · '+esc(deviceQuote(member,c.index)?.model||member.device.model)+'</strong>'+(items.length?'<ul>'+items.map(item=>'<li><span>'+esc(item[1])+'</span><b>'+money(item[2])+'/월</b><small>'+extraHoldingLabel(item)+'</small></li>').join('')+'</ul><p class="addon-monthly-sum">월 정액 합계 <strong>'+money(sum(items.map(e=>e[2])))+'</strong></p>':'<p>선택한 보험·부가서비스 없음</p>')+'</div>'];
 }).join('')+'</div>').join('')+'</div><p class="hint">기기를 선택한 회선에 실제 선택된 상품입니다. M+1·M+3·M+4는 개통월에서 해당 개월 뒤 말일까지 유지하며 다음 달 1일부터 해지 가능합니다. LG는 개통일부터 97일 유지합니다. 표의 금액은 월 정액이며, 월 납부액에는 일할 예상액을 반영합니다. KT 티빙 스탠다드 + 스타벅스는 일할 계산 없이 이용 월 정액 전액입니다. 유지기간 후 해지하는 조건이며 자동 해지되지 않습니다.</p></div>';
}
function switchComparisonGuide(data){
  if(data.issue&&data.cases?.some(c=>c.result)){
    const valid=data.cases.filter(c=>c.result);
    return '<div class="quote-page concise-guide"><div class="quote-store-banner"><strong>마징가텔레콤</strong><a href="tel:01038968486">010-3896-8486</a></div><h3>입력한 통신사 견적</h3><p class="hint">조건 입력을 마친 통신사만 표시합니다. 3사 최저가 비교 결과가 아닙니다.</p>'+valid.map(c=>'<div class="quote-section"><h4>'+carriers[c.index]+'</h4>'+monthlyQuote(c.result,data.mobileOnly,true)+'</div>'+componentGuide(data,c.index)).join('')+comparisonAddonGuide(valid)+'</div>';
  }
  if(data.issue)return '<p class="empty">'+esc(data.issue)+'</p>';
  const horizon=data.mobileOnly?24:36;
  const cases=data.cases,best=Math.min(...cases.map(c=>c.cost(horizon))),winners=cases.filter(c=>c.cost(horizon)===best);
  const title=winners.length===3?'3사 모두 '+horizon+'개월 총비용이 같습니다':winners.map(c=>c.label).join(' · ')+' · '+horizon+'개월 총비용 최저';
  const stages=[];
  for(let i=0;i<horizon;i++){
    const values=cases.map(c=>c.monthly[i].total),installments=cases.map(c=>c.monthly[i].installment),key=[...values,...installments].join(),prev=stages.at(-1);
    if(prev?.key===key)prev.end=i+1;else stages.push({month:i+1,end:i+1,key,values,installments});
  }
  const values=fn=>cases.map(fn);
  const devices=values(c=>c.members.map((m,i)=>{const q=deviceQuote(m,c.index);if(!q)return '가족 '+(i+1)+' · 기기 미선택 · 요금·결합만 비교 (기기값 제외)';return '가족 '+(i+1)+' · '+q.model+' '+q.capacity+'GB · '+(m.device.change==='change'?'기기변경':'번호이동')+' · '+(q.term?q.term+'개월 할부':'완납');}).join(' / '));
  const settlement=c=>{const ds=c.members.map(m=>deviceQuote(m,c.index)).filter(Boolean);return '완납 '+money(sum(ds.map(d=>d.term?0:d.principal)))+' / 고객 지급 '+money(sum(ds.map(d=>d.payout)));};
  const summaries=[['비교 조건',...devices],['기기 기준 시세 · 추가금 전',...values(c=>money(sum(c.members.map(m=>(deviceQuote(m,c.index)?.baseCash??0)))))],['할부 추가금',...values(c=>money(sum(c.members.map(m=>deviceQuote(m,c.index)?.installmentSurcharge??0))))],['개통 시 기기 정산',...values(settlement)],['보험·부가서비스 미가입 추가금',...values(c=>money(sum(c.members.map(m=>m.device?.model?deviceAddonSurcharge(m,c.index).total:0))))],['기기 미선택 번호이동 지원금 · 1회 차감',...values(c=>money(c.result.simSupport??0))],['인터넷·TV 현금 사은품 · 1회 차감',...values(c=>money(c.result.cashGift??0))],['할부원금 합계',...values(c=>money(sum(c.members.map(m=>{const d=deviceQuote(m,c.index);return d?.term?d.principal:0;}))))],['개통 초기 요금제 / 유지기간',...values(c=>c.result.initial.chosen.map((p,i)=>'가족 '+(i+1)+' '+short(p)+(simHoldingRule(c.index,c.members[i])?' · '+simHoldingRule(c.index,c.members[i]).days+'일 유지':c.index===0&&!c.members[i].device?.model&&selectionTerm(c.members[i].options[c.index])?(simSupportFloorExempt(c.members[i],c.index)?' · 기본료 하한 없음 · 기간 제한 없음':' · 월 33,000원 이상 · 기간 제한 없음'):'')).join(' / '))],['25~36개월차 선택약정 예정',...values(c=>data.mobileOnly?'24개월 비교 · 미반영':c.members.map((m,i)=>'가족 '+(i+1)+' '+(post24SelectionEligible(m,c.index)?'25% 가입·재가입 예정':'기존 입력 조건')).join(' / '))],['유지기간 후 요금제',...values(c=>c.result.after.chosen.map(short).join(' / '))],['적용 결합 (개통 → 유지기간 후)',...values(c=>c.result.initial.name+' → '+c.result.after.name)],['1개월차 납부액',...values(c=>money(c.monthly[0].total))],['첫 6개월 납부 합계',...values(c=>money(sum(c.monthly.slice(0,6).map(m=>m.total))))],['24개월까지 누적 납부액',...values(c=>money(c.cost(24)))],[horizon+'개월 총비용 · 기기 정산 포함',...values(c=>money(c.cost(horizon)))],['최저가 대비 '+horizon+'개월 차이',...values(c=>c.cost(horizon)===best?'최저가':money(c.cost(horizon)-best)+' 추가')]];
  const period=p=>(p.month===p.end?p.month:p.month+'~'+p.end)+'개월차';
  const banner='<div class="quote-store-banner"><strong>마징가텔레콤</strong><a href="tel:01038968486">010-3896-8486</a></div>';
  const keep=['비교 조건','개통 시 기기 정산','보험·부가서비스 미가입 추가금','기기 미선택 번호이동 지원금 · 1회 차감','인터넷·TV 현금 사은품 · 1회 차감',horizon+'개월 총비용 · 기기 정산 포함','최저가 대비 '+horizon+'개월 차이'];
  const mainRows=summaries.filter(r=>keep.includes(r[0])&&(!data.mobileOnly||r[0]!=='인터넷·TV 현금 사은품 · 1회 차감')&&(!['보험·부가서비스 미가입 추가금','기기 미선택 번호이동 지원금 · 1회 차감','인터넷·TV 현금 사은품 · 1회 차감'].includes(r[0])||r.slice(1).some(v=>v!=='0원')));
  return '<div class="quote-page concise-guide comparison-overview">'+banner+'<div class="quote-heading"><div><p>3사 비교 · 시세 '+devicePriceDate+'</p><h3>어느 통신사가 더 유리할까요?</h3><p class="page-subtitle">'+(data.mobileOnly?'휴대폰만 · 24개월':'인터넷·TV 포함 · 36개월')+' · 가족 전체 · 개통 예정일 '+esc(state.conditions.activationDate)+'</p></div></div>'+missingCurrentNotice()+'<p class="switch-winner">'+title+'</p><div class="comparison-totals">'+cases.map(c=>'<div class="'+(c.cost(horizon)===best?'recommended':'')+'"><span>'+carriers[c.index]+(c.cost(horizon)===best?' · 최저가':'')+'</span><strong>'+money(c.cost(horizon))+'</strong><small>'+horizon+'개월 총비용</small></div>').join('')+'</div><div class="quote-section"><h4>비교 조건과 개통 시 정산</h4>'+table(['항목',...values(c=>c.label)],mainRows.filter(r=>!r[0].includes('총비용')))+'</div><div class="quote-section"><h4>기간별 월 납부액</h4><p class="hint">통신요금 + 기기 할부금(이자 포함) + 보험·부가서비스'+(data.mobileOnly?'':' + 인터넷·TV')+'</p>'+table(['사용 기간',...carriers],stages.map(p=>[period(p),...p.values.map(money)]))+'</div>'+componentGuide(data)+comparisonFamilyGuide(data)+comparisonAddonGuide(cases)+'<p class="guide-credit">총비용 = 기간 내 월 납부액 + 기기 완납액 − 고객 지급 지원금·입력한 사은품. 사은품은 월요금에서 차감되지 않습니다.</p><address class="quote-contact">울산 남구 팔등로 63 마징가텔레콤 · 010-3896-8486</address></div>';


}


function missingCurrentNotice(){return state.members.some(m=>!planByName(m.current))?'<p class="hint missing-current-notice">현재 요금제 미입력 회선은 통신사별 기본 추천 요금제로 비교합니다. 기존 데이터 제공량 조건은 반영되지 않으니 개통·유지 후 요금제를 확인해 주세요.</p>':'';}
function proposalGuide(data, index){
 if(!data.cases?.[index]?.result)return '<p class="empty">'+esc(data.cases?.[index]?.issue||data.issue||'선택한 통신사 조건을 확인해 주세요.')+'</p>';
 const proposalTable=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const c=data.cases[index],r=c.result,horizon=data.mobileOnly?24:36;
 const plans=c.members.map((m,i)=>{
  const rule=simHoldingRule(index,m),plan=r.initial.chosen[i];
  const hold=rule?rule.days+'일 유지':(m.device?.model?'187일 유지':'현재 선택 조건 유지');
  const items=extras.filter(e=>e[0]===carriers[index]&&(e[1]===m.options[index].insurance||(m.options[index].extras??[]).includes(e[1])));
  return ['가족 '+(i+1),'<strong>'+esc(short(plan))+'</strong><small>기본료 '+money(plan[2])+' · '+hold+'</small>',items.length?items.map(e=>'<span>'+esc(e[1])+' <b>'+money(e[2])+'/월</b><small>'+esc(extraHoldingLabel(e))+'</small><small class="addon-benefit">'+esc(addonBenefit(e[1]))+'</small></span>').join(''):'없음'];
 });
 const afterPlans=c.members.map((m,i)=>{
  const rule=simHoldingRule(index,m),same=r.initial.chosen[i]?.[1]===r.after.chosen[i]?.[1];
  const when=rule&&!same?rule.days+'일 유지<small>'+new Date(consultationDate(state.conditions)+rule.days*86400000).toISOString().slice(0,10)+'부터 변경 가능</small>':same?'요금제 그대로 유지':'선택 조건 기준';
  const fee=r.after.fees[i]-r.after.discounts[i]-r.after.selectionDiscounts[i]-r.after.welfareDiscounts[i];
  return ['가족 '+(i+1),when,esc(short(r.after.chosen[i])),'<strong class="proposal-after-amount">'+money(fee)+'/월</strong>'];
 });
 const activation=new Date(consultationDate(state.conditions)),payoutDate=new Date(Date.UTC(activation.getUTCFullYear(),activation.getUTCMonth()+2,0));
 const payoutDateLabel=payoutDate.getUTCFullYear()+'.'+String(payoutDate.getUTCMonth()+1).padStart(2,'0')+'.'+String(payoutDate.getUTCDate()).padStart(2,'0');
 const payout=quotePayout(r,c.members);
 const transferCard=payout.total?'<div class="proposal-payout"><b>익월 말 송금액 · 가족 전체 합계</b><strong>'+money(payout.total)+'</strong><small>휴대폰 '+money(payout.mobile)+' / 인터넷 '+money(payout.internet)+'</small><small>송금 예정일 '+payoutDateLabel+'</small></div>':'';
 let transferShown=false;
 const deviceFocus=c.members.flatMap((m,i)=>{
  const q=deviceQuote(m,index);if(!q)return [];
  const cash=Math.max(0,q.cash),payout=q.principal===0?q.payout:0;
  const left='<div class="proposal-device-principal"><b>'+(q.term?'할부원금 · 10% 추가 반영':'기기 완납금액')+'</b><strong>'+money(q.term?q.principal:cash)+'</strong>'+(q.term?'<div class="proposal-installment-monthly"><span>'+q.term+'개월 · 월 할부금 (이자 포함)</span><b>'+money(q.payments[0]||0)+'</b></div><small>완납 기준 '+money(cash)+' + 할부 추가금 '+money(q.installmentSurcharge)+'<br>연 5.9% · 총 할부이자 '+money(q.fee)+' · 마지막 회차 '+money(q.payments.at(-1)||0)+'</small>':'<small>월 할부금 0원 · 월요금과 별도 정산</small>')+'</div>';
  const right=transferShown?'':transferCard;transferShown=true;
  return ['<div class="proposal-device-focus'+(right?' has-payout':'')+'"><span>가족 '+(i+1)+' · '+esc(q.model)+' '+q.capacity+'GB</span><div class="proposal-device-money">'+left+right+'</div></div>'];
 }).join('')+(!transferShown?transferCard:'');
 const comparisons=data.cases.filter(other=>other.index!==index&&other.result).map(other=>{
  const diff=other.cost(horizon)-c.cost(horizon);
  return '<div><span>'+carriers[other.index]+' 대비</span><strong>'+money(Math.abs(diff))+(diff>0?' 절약':diff<0?' 추가':' · 동일')+'</strong></div>';
 }).join('')+(data.issue?'<p>일부 통신사는 조건 미입력으로 비교에서 제외됩니다. 3사 조건을 모두 입력한 뒤 최저가를 확인하세요.</p>':'');
 const afterMonth=Math.min(24,Math.max(7,...c.members.map(m=>Math.ceil((simHoldingRule(index,m)?.days??0)/28)+1)));
 const afterValue=c.monthly[afterMonth-1].total;
 const addOns=c.members.some(m=>m.options[index].insurance||m.options[index].extras?.length);
 return '<div class="quote-page proposal-sheet" data-fit-one-page="false"><div class="quote-store-banner"><strong>마징가텔레콤</strong><a href="tel:01038968486">010-3896-8486</a></div><div class="quote-heading"><div><p>'+carriers[index]+' · 시세 '+devicePriceDate+'</p><h3>통신비 제안서</h3><p>'+ (data.mobileOnly?'휴대폰만':'휴대폰 + 인터넷·TV')+' · 가족 '+c.members.length+'회선</p></div></div>'+missingCurrentNotice()+'<div class="proposal-price"><div><span>처음 납부할 월요금</span><strong>'+money(c.monthly[0].total)+'</strong><small>휴대폰'+(data.mobileOnly?'':' + 인터넷·TV')+' + 할부금 + 보험·부가서비스 포함</small></div><div><span>유지기간 후 월요금</span><strong>'+money(afterValue)+'</strong><small>'+afterMonth+'개월차 기준 · 아래 월요금은 가족 전체 합계</small></div></div><div class="quote-section"><h4>휴대폰 기기값</h4>'+(deviceFocus?'<div class="proposal-device-grid">'+deviceFocus+'</div>':'<p>기기 구매 없음 · 월 할부금 0원</p>')+familySettlementGuide(r,c.members)+'</div><div class="quote-section"><h4>처음 사용하는 요금제 · 보험·부가서비스</h4>'+proposalTable(['구성원','개통 요금제','가입 상품 · 월 정액 · 유지기간'],plans)+'</div><p class="proposal-contact-notice"><strong>요금제 변경일과 부가서비스 해지일은 매장에서 직접 연락드려 안내해 드립니다.</strong></p><div class="quote-section proposal-after"><h4>요금제 유지기간 · 유지 후 휴대폰 요금</h4>'+proposalTable(['구성원','유지기간','유지 후 요금제','할인 후 휴대폰 요금'],afterPlans)+'<p class="hint">결합·선택약정·복지할인 적용 후 통신요금입니다. 기기 할부금과 인터넷·TV 요금은 위 전체 월요금에 포함됩니다.</p></div><div class="quote-section"><h4>첫 6개월, 매달 얼마인가요?</h4><div class="proposal-months">'+c.monthly.slice(0,6).map((m,i)=>'<div><span>'+ (i+1)+'개월차</span><strong>'+money(m.total)+'</strong></div>').join('')+'</div><p class="hint">'+(addOns?'보험·부가서비스 유지기간 종료 후 해지 기준. ':'')+'변경월은 요금제를 일할 계산한 예상액입니다. 기기 완납액은 월요금과 별도입니다.</p></div>'+componentGuide(data,index,afterMonth)+'<div class="proposal-saving"><h4>'+horizon+'개월 기준, 다른 통신사와 비교하면</h4>'+comparisons+'<p>기기값·할부이자·통신요금·보험·부가서비스와 입력된 지원금·사은품을 반영한 총비용 비교입니다.</p></div><p class="proposal-note">변경·해지는 자동 처리되지 않습니다. 개통·결합 적용일과 실제 사용량에 따라 청구액이 달라질 수 있습니다. 상세 조건은 고객안내서를 확인해 주세요.</p>'+''+ '<address class="quote-contact">울산 남구 팔등로 63 마징가텔레콤 · 010-3896-8486</address></div>';
}
function renderProposal(data){
 const selector=$('proposal-carrier');
 let index=Number(selector.value);
 const valid=(data.cases||[]).filter(c=>c.result);
 if(selector.value==='auto')index=valid.length?valid.reduce((best,c)=>c.cost(data.mobileOnly?24:36)<best.cost(data.mobileOnly?24:36)?c:best).index:0;
 $('proposal-paper').innerHTML=proposalGuide(data,index);
 $('print-proposal').disabled=!data.cases?.[index]?.result;$('image-copy-proposal').disabled=!data.cases?.[index]?.result;
}

function renderSwitchComparison(){
 const data=switchComparisonData();renderProposal(data);$('switch-paper').innerHTML=switchComparisonGuide(data);const printable=data.cases?.some(c=>c.result);$('print-switch').disabled=!printable;$('image-copy-comparison').disabled=!printable;
}
function render(){
  document.querySelectorAll('[data-m]').forEach(el=>{
    const member=state.members[Number(el.dataset.m)];
    const budget=member.device?.model==='보급형',deviceBlock=el.querySelector('.device-fields');
    deviceBlock.querySelector('.budget-device-panel').hidden=!budget;
    deviceBlock.querySelector('select[data-key=capacity] option[value="128"]').disabled=!budget;
    deviceBlock.querySelectorAll('[data-key="upsell512"]').forEach(field=>{field.closest('label').hidden=budget||member.device?.capacity!=='512';});
    deviceBlock.querySelectorAll('[data-budget-initial]').forEach(field=>{field.value=member.options[Number(field.dataset.budgetInitial)].initial;});
    deviceBlock.querySelectorAll('.partner-card-pick').forEach(pick=>{const i=Number(pick.dataset.cardCarrier),ch=partnerCardChoice(member,i);pick.querySelector('.partner-card-tier').hidden=!ch||ch.card.tiers.length<2;});

    el.querySelectorAll('[data-sim]').forEach(block=>{block.querySelector('input').disabled=!!member.device?.model||member.carrier===carriers[Number(block.dataset.sim)];});
    const preview=el.querySelector('.device-preview');
    if(preview)preview.innerHTML=devicePreview(state.members[Number(el.dataset.m)]);
    const insurancePreview=el.querySelector('.device-insurance-preview');
    if(insurancePreview)insurancePreview.innerHTML=deviceInsurancePreview(state.members[Number(el.dataset.m)]);
  });
  document.querySelectorAll('[data-q]').forEach(el=>{
    const i=Number(el.dataset.q);
    const rows=tvBreakdown(i,state.conditions.tv,state.quotes[i]);
    const subtotal=el.querySelector('[data-tv-subtotal]');
    if(subtotal){
      subtotal.textContent='TV '+rows.length+'대 월 합계 '+money(sum(rows.map(row=>row.total)))+
        (rows.some(row=>row.estimated)?' (예상)':'')+' · 셋톱박스 포함 · 휴대폰 결합 할인 적용 전';
    }
    el.querySelectorAll('[data-tv-price]').forEach((node,j)=>{
      const row=rows[j];
      node.textContent=row.total===null?'추가 TV 채널료를 입력하면 견적에 반영됩니다.':
        '채널료 '+money(row.channel)+' + 셋톱 '+money(row.rent)+' = 월 '+money(row.total)+(row.estimated?(row.hasMultiRate?' (추가 TV 예상가)':' (TV 단독 채널료 기준 · 예상가)'):' (휴대폰 결합 할인 적용 전)');
    });
  });
  const mobile=scope==='mobile';
  $('wireless-default-hint').hidden=!mobile;
  const results=carriers.map((_,i)=>{
    const quote=state.quotes[i];
    const scenario=mobile?null:yearScenario(i,quote);
    return calculate(i,state.members,state.conditions,quote,scenario,mobile);
  });
  document.querySelectorAll('[data-m]').forEach(el=>{
    const i=Number(el.dataset.m), member=state.members[i];
    el.querySelectorAll('select[data-key=current],select[data-key=currentAll]').forEach(select=>
      updatePlanGroup(select,planByName(select.value)));
    el.querySelectorAll('[data-opt]').forEach(block=>{
      const j=Number(block.dataset.opt), result=results[j];
      const first=block.querySelector('select[data-key=initial]');
      const later=block.querySelector('select[data-key=after]');
      const changed=result?.after.chosen[i]||planByName(later.value)||recommend(member,j);
      const budgetAfter=el.querySelector('[data-budget-after="'+j+'"]');
      if(budgetAfter){budgetAfter.value=member.options[j].after;budgetAfter.options[0].textContent=changed?'자동 추천 · '+planLabel(changed)+' · '+money(changed[2]):'자동 추천 요금제';}
      later.options[0].textContent=changed
        ? planLabel(changed)+' · '+money(changed[2])+' (추천)'
        : '가입 가능한 추천 요금제를 확인해 주세요';
      if(member.options[j].after){
        const recommendation=recommend(member,j);
        later.options[0].textContent=recommendation
          ? planLabel(recommendation)+' · '+money(recommendation[2])+' (자동 추천 사용)'
          : '자동 추천 사용';
      }
      updatePlanGroup(later,changed);
      const applied=result?.initial.chosen[i]||
        (simHoldingRule(j,member)?quotePlans(j,member).initial:member.openingPeriod?planByName(member.options[j].initial)||opening[j]:changed);
      if(member.device?.model==='보급형')first.options[0].textContent='보급형 개통 요금제 직접 선택';
      first.querySelector('[data-applied-plan]')?.remove();
      first.disabled=!member.openingPeriod&&!simHoldingRule(j,member);
      if(member.openingPeriod||simHoldingRule(j,member)){
        first.value=member.options[j].initial;
        if(simHoldingRule(j,member)&&applied)first.value=applied[1];
        if(simHoldingRule(j,member)&&applied)first.options[0].textContent='이동 유지 요금제 · '+planLabel(applied)+' · '+money(applied[2]);
        updatePlanGroup(first,applied);
      }else{
        const option=new Option(applied?'첫 달부터 '+short(applied)+' · '+money(applied[2]):'적용 요금제 확인 필요');
        option.dataset.appliedPlan='';
        option.selected=true;
        first.add(option);
        updatePlanGroup(first,applied);
      }
    });
  });
  const subsidies=results.map((result,i)=>subsidyWarnings(i,state.members,result));
  const key=mobile?'mobile':'total', six=mobile?'sixMobile':'sixTotal';
  const cost=r=>r.deviceSettlement+r[six]+sum(r.periods.map(({month,end,phase})=>phase[key]*(end-month+1)))-(r.cashGift??0)-(r.simSupport??0);
  const best=Math.min(...results.filter(Boolean).map(cost));
  $('cards').innerHTML=results.map((r,i)=>r?'<div class="card carrier-'+i+' '+(cost(r)===best?'best':'')+'"><div class="sectionhead"><strong>'+carriers[i]+'</strong><small>'+esc(r.after.name)+'</small></div><div class="fields">'+stat('6개월 납부 합계',r[six]) +r.periods.map(period=>stat(periodLabel(period)+' 월요금',period.phase[key])).join('')+stat((mobile?'24개월':'36개월')+' 월평균 (기기 정산 포함)',cost(r)/(mobile?24:36))+'</div><p class="hint">기기 완납액과 고객 지급액까지 반영한 '+(mobile?'24개월':'36개월')+' 총비용으로 비교합니다. 기기 미선택 번호이동 지원금 '+money(r.simSupport??0)+' 및 인터넷·TV 현금 사은품 '+money(r.cashGift??0)+'을 1회 차감했습니다.'+(r.deviceSettlement?' 개통 시 기기 정산 '+money(r.deviceSettlement)+' (지급액 차감).':'')+'</p>'+discountDetails(r,state.quotes[i],mobile)+bundleComparison(r,mobile)+subsidyNotice(subsidies[i])+'</div>':'<div class="card carrier-'+i+'"><strong>'+carriers[i]+'</strong>'+quoteIssue(i)+'</div>').join('');
  const showTvInput=button=>{
    button.onclick=()=>{
      const carrier=document.querySelector('[data-q="'+button.dataset.tvInput+'"]');
      $('internet').closest('details').open=true;
      carrier.querySelector('details').open=true;
      const missing=[...carrier.querySelectorAll('[data-key=confirmed]')].find(field=>field.value==='');
      missing?.focus();
    };
  };
  $('cards').querySelectorAll('[data-tv-input]').forEach(showTvInput);
  $('months').innerHTML=results.some(Boolean)?table(['통신사',...Array.from({length:6},(_,i)=>i+1+'개월차')],results.filter(Boolean).map(r=>[carriers[r.index],...r.months.map(m=>money(m.phase[key]+m.insurance+m.services))])):'<p class="empty">조건을 입력하면 월별 예상 요금이 표시됩니다.</p>';
  const cheapest=results.filter(r=>r&&cost(r)===best);
  const automatic=$('carrier').value==='auto';
  const index=automatic?(cheapest[0]?.index??0):Number($('carrier').value);
  $('carrier').disabled=false;
  $('carrier').querySelector('option[value="auto"]').textContent=cheapest.length?'최저가 자동 · '+carriers[cheapest[0].index]:'최저가 자동 선택';
  const r=results[index];
  const changes=bundleChanges(r);
  $('print').disabled=!r;$('image-copy-customer').disabled=!r;
  $('paper').innerHTML=r?customerQuote(r,changes,subsidies[index],mobile):
    '<div class="quote-empty"><h3>고객 안내서를 확인해 주세요</h3>'+quoteIssue(index)+'</div>';
  $('paper').querySelectorAll('[data-tv-input]').forEach(showTvInput);
  renderChangeExport(index,r);
  showQuoteWarnings(index,changes,subsidies[index]);
  renderSwitchComparison();
}
window.addEventListener('afterprint',()=>document.body.classList.remove('print-switch-mode'));
$('proposal-carrier').onchange=()=>renderProposal(switchComparisonData());
$('print-proposal').onclick=()=>window.printQuoteGuide('proposal');
$('print-switch').onclick=()=>window.printQuoteGuide('comparison');
$('carrier').onchange=render;
$('print').onclick=()=>window.printQuoteGuide('customer');
$('add').onclick=()=>{if(state.members.length<10){state.members.push(fresh(true));members();render();}};
$('reset').onclick=()=>{if(confirm('현재 입력을 지우고 새 상담을 시작할까요?')){state=starting();$('carrier').value='auto';forms();render();}};
document.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{scope=b.dataset.scope;document.querySelectorAll('[data-scope]').forEach(x=>x.setAttribute('aria-pressed',x===b));render();});
let restoredQuote=null;
if(location.hash.startsWith('#quote=')){
 try{restoredQuote=QuoteTransfer.decode(location.hash.slice(7));state=migratePartnerCardState(restoredQuote.state);scope=restoredQuote.scope;}
 catch(error){alert('견적을 불러오지 못했습니다. '+error.message);}
 history.replaceState(null,'',location.pathname+location.search);
}
if(restoredQuote){$('carrier').value=restoredQuote.carrier||'auto';$('proposal-carrier').value=restoredQuote.proposalCarrier||'auto';document.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===scope));}
forms();render();
QuoteTransfer.init(()=>({version:1,state:structuredClone(state),scope,carrier:$('carrier').value,proposalCarrier:$('proposal-carrier').value,createdAt:new Date().toISOString(),priceDate:devicePriceDate}));

