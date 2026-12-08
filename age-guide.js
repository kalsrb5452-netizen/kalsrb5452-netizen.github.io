const ageGroups = [
  {
    id:'kids', title:'키즈 · 만 12세 이하', advice:'연락과 위치 확인 위주라면 1~1.5GB 구간부터 비교해 보세요.',
    rows:[
      ['SKT','ZEM플랜 스마트',19800,'1.5GB · 소진 후 최대 400kbps'],
      ['KT','키즈24',24000,'1.5GB · 소진 후 최대 400kbps'],
      ['LG U+','데이터플랜300MB(키즈+0.7GB)',28000,'총 1GB · 소진 후 최대 400kbps'],
      ["SKT", "ZEM플랜 퍼펙트", 36000, "6GB · 소진 후 최대 1Mbps"],
      ["KT", "키즈38", 38000, "5GB · 소진 후 최대 1Mbps"],
      ["LG U+", "데이터플랜5GB(키즈+1GB)", 37000, "총 6GB · 소진 후 최대 1Mbps"],
      ["LG U+", "데이터플랜14GB(키즈/청소년)", 55000, "14GB · 소진 후 최대 1Mbps"],
      ["LG U+", "데이터플랜125GB(키즈/청소년)", 70000, "125GB · 소진 후 최대 5Mbps"]
    ]
  },
  {
    id:'teens', title:'청소년 · 만 13~18세', advice:'통학 중 영상이나 음악을 자주 이용한다면 연령 혜택 적용 후 총량을 비교해 보세요.',
    rows:[
      ['SKT','라이트 45',45000,'8GB → 10.5GB · 소진 후 최대 400kbps'],
      ['KT','베이직7GB · 스쿨덤',45000,'7GB → 14GB · 소진 후 최대 400kbps'],
      ['LG U+','데이터플랜9GB(청소년+2GB)',47000,'9GB → 11GB · 소진 후 최대 1Mbps'],
      ["KT", "베이직600MB · 스쿨덤", 28900, "600MB → 1GB"],
      ["LG U+", "데이터플랜300MB(청소년+0.7GB)", 28000, "총 1GB · 소진 후 최대 400kbps"],
      ["SKT", "T플랜 세이브", 33000, "1.5GB → 2.5GB · 소진 후 최대 400kbps"],
      ["SKT", "라이트 59", 59000, "24GB → 36GB · 소진 후 최대 1Mbps"],
      ["KT", "베이직14GB · 스쿨덤", 55000, "14GB → 28GB"],
      ["LG U+", "데이터플랜14GB(키즈/청소년)", 55000, "14GB · 소진 후 최대 1Mbps"],
      ["SKT", "베스트 89", 89000, "완전 무제한 · 공유 데이터 80GB"],
      ["KT", "베이직80 · 스쿨덤", 80000, "완전 무제한 · 공유 데이터 2배"],
      ["LG U+", "데이터플랜MAX(청소년)", 85000, "완전 무제한"]
    ]
  },
  {
    id:'young', title:'청년 · 만 19~34세', advice:'월 10GB 이상 쓴다면 같은 가격에서 청년 추가 데이터가 얼마나 붙는지 비교해 보세요.',
    rows:[
      ['SKT','라이트 45',45000,'8GB → 10GB · 소진 후 최대 400kbps'],
      ['KT','베이직7GB · Y덤',45000,'7GB → 14GB · 소진 후 최대 400kbps'],
      ['LG U+','데이터플랜9GB(유쓰+6GB)',47000,'9GB → 15GB'],
      ["LG U+", "데이터플랜300MB", 28000, "300MB · 소진 후 최대 400kbps"],
      ["SKT", "T플랜 세이브", 33000, "1.5GB → 2GB · 소진 후 최대 400kbps"],
      ["SKT", "라이트 69", 69000, "110GB → 160GB · 소진 후 최대 5Mbps"],
      ["KT", "베이직14GB · Y덤", 55000, "14GB → 28GB"],
      ["LG U+", "데이터플랜14GB", 55000, "기본 14GB · 적용 가능한 유쓰 혜택은 가입 시 확인"],
      ["SKT", "베스트 89", 89000, "완전 무제한 · 공유 데이터 80GB"],
      ["KT", "베이직80 · Y덤", 80000, "완전 무제한 · 공유 데이터 2배"],
      ["LG U+", "데이터플랜MAX", 85000, "완전 무제한 · 대상 청년 공유 데이터 60GB 추가"]
    ],
    note:'기존 SKT 0 청년 일반 요금제는 2026년 7월 2일부터 신규 가입이 종료됐습니다. 새 가입은 라이트의 청년 혜택을 확인하세요.',
    source:['SKT 신규 가입 종료 안내','https://m.tworld.co.kr/customer/svc-info/notice/view?ntcId=22759']
  },
  {
    id:'adult', title:'일반 · 만 35~64세', advice:'최근 청구서의 데이터 사용량을 보고 필요한 만큼 고르세요. 영상이 잦다면 소진 후 속도도 함께 비교하세요.',
    rows:[
      ['SKT','라이트 45',45000,'8GB · 소진 후 최대 400kbps'],
      ['KT','베이직7GB',45000,'7GB · 소진 후 최대 400kbps'],
      ['LG U+','데이터플랜9GB',47000,'9GB · 소진 후 최대 400kbps'],
      ["SKT", "뉴 T끼리 맞춤형(100분+250MB)", 27830, "250MB · 소진 후 최대 400kbps"],
      ["KT", "베이직600MB", 28900, "600MB · 소진 후 최대 400kbps"],
      ["LG U+", "데이터플랜300MB", 28000, "300MB · 소진 후 최대 400kbps"],
      ["SKT", "라이트 55", 55000, "15GB · 소진 후 최대 1Mbps"],
      ["KT", "베이직14GB", 55000, "14GB · 소진 후 최대 1Mbps"],
      ["LG U+", "데이터플랜14GB", 55000, "14GB · 소진 후 최대 1Mbps"],
      ["SKT", "베스트 89", 89000, "완전 무제한"],
      ["KT", "베이직80", 80000, "완전 무제한"],
      ["LG U+", "데이터플랜MAX", 85000, "완전 무제한"]
    ]
  },
  {
    id:'senior', title:'시니어 · 만 65세 이상', advice:'통화나 메신저 중심이면 저용량 요금제부터, 영상도 자주 보시면 추가 데이터가 있는 요금제도 비교해 보세요.',
    rows:[
      ['SKT','라이트 39',39000,'6GB → 7.5GB · 소진 후 최대 400kbps'],
      ['KT','베이직1.4GB · 65+덤 / 75+덤',33000,'65~74세 2.1GB / 75세 이상 2.8GB'],
      ['LG U+','데이터플랜1.5GB(시니어+1GB)',33000,'1.5GB → 2.5GB · 소진 후 최대 400kbps'],
      ["SKT", "뉴 T끼리 맞춤형(100분+250MB)", 27830, "250MB → 600MB · 소진 후 최대 400kbps"],
      ["KT", "음성18.7 · 65+덤 / 75+덤", 18700, "300MB · 연령 혜택 적용"],
      ["LG U+", "데이터플랜300MB(시니어+0.7GB)", 28000, "총 1GB · 소진 후 최대 400kbps"],
      ["SKT", "라이트 45", 45000, "8GB → 10.5GB · 소진 후 최대 1Mbps"],
      ["LG U+", "데이터플랜9GB(시니어+3GB)", 47000, "9GB → 12GB · 소진 후 최대 1Mbps"],
      ["SKT", "라이트 55", 55000, "15GB · 소진 후 최대 1Mbps"],
      ["KT", "베이직14GB · 65+덤 / 75+덤", 55000, "65~74세 21GB / 75세 이상 28GB"],
      ["LG U+", "데이터플랜14GB", 55000, "기본 14GB · 소진 후 최대 1Mbps"],
      ["SKT", "베스트 89", 89000, "완전 무제한"],
      ["KT", "베이직80 · 65+덤 / 75+덤", 80000, "완전 무제한 · 공유 데이터 1.5배 / 2배"],
      ["LG U+", "데이터플랜MAX", 85000, "완전 무제한"]
    ]
  }
];

const priceBands=[
  {id:'under30',label:'3만 원 미만',min:0,max:30000},
  {id:'30to49',label:'3만~5만 원 미만',min:30000,max:50000},
  {id:'50to69',label:'5만~7만 원 미만',min:50000,max:70000},
  {id:'70plus',label:'7만 원 이상',min:70000,max:Infinity}
];
const selector = document.getElementById('guide-age');
const price = document.getElementById('guide-price');
const empty = document.getElementById('guide-empty');
const groups = document.getElementById('age-groups');

for(const group of ageGroups){
  const section=document.createElement('section');
  section.dataset.age=group.id;
  const title=document.createElement('h2');
  title.textContent=group.title;
  const advice=document.createElement('p');
  advice.className='hint';
  advice.textContent=group.advice;
  section.append(title,advice);
  for(const band of priceBands){
    const rows=group.rows.filter(row=>row[2]>=band.min&&row[2]<band.max);
    if(!rows.length)continue;
    rows.sort((a,b)=>a[2]-b[2]||a[0].localeCompare(b[0],'ko-KR'));
    const block=document.createElement('div');
    block.className='price-band';
    block.dataset.price=band.id;
    const heading=document.createElement('h3');
    heading.textContent=band.label;
    const table=document.createElement('table');
    table.setAttribute('aria-label',group.title+' '+band.label+' 요금제');
    const head=table.createTHead().insertRow();
    for(const label of ['통신사','요금제','월정액','월 데이터']){
      const cell=document.createElement('th');
      cell.scope='col';
      cell.textContent=label;
      head.append(cell);
    }
    const body=table.createTBody();
    for(const [carrier,plan,fee,data] of rows){
      const tr=body.insertRow();
      for(const value of [carrier,plan,fee.toLocaleString('ko-KR')+'원',data])tr.insertCell().textContent=value;
    }
    block.append(heading,table);
    section.append(block);
  }
  if(group.note){
    const note=document.createElement('p');
    note.className='hint';
    note.textContent=group.note+' ';
    const link=document.createElement('a');
    link.textContent=group.source[0];
    link.href=group.source[1];
    note.append(link);
    section.append(note);
  }
  groups.append(section);
}

function filterGuide(){
  let visible=0;
  for(const section of groups.children){
    const bands=[...section.querySelectorAll('.price-band')];
    for(const band of bands)band.hidden=price.value!=='all'&&band.dataset.price!==price.value;
    section.hidden=(selector.value!=='all'&&section.dataset.age!==selector.value)||bands.every(band=>band.hidden);
    if(!section.hidden)visible++;
  }
  empty.hidden=visible>0;
  document.getElementById('guide-print').disabled=visible===0;
}
selector.addEventListener('change',filterGuide);
price.addEventListener('change',filterGuide);
document.getElementById('guide-print').addEventListener('click',()=>window.print());
filterGuide();
