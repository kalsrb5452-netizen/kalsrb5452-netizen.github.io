const carriers = ['SKT','KT','LG U+'];
const frequentPlans = source['요금제표'];
const plans = [...frequentPlans, ...(source['전 연령 추가 요금제'] ?? [])];
const extras = source['부가서비스'];
const rates = source['할인기준'];
const ktTierStart = rates.findIndex(row=>row[0]==='KT 총액 하한')+1;
const ktTiers = rates.slice(ktTierStart,ktTierStart+6);
const ktThresholds = ktTiers.map(row=>row[0]);
const floors = [43000,49000,47000];
const opening = [109000,120000,115000].map((fee,i)=>plans.find(p=>p[0]===carriers[i]&&p[2]===fee));
const sum = xs => xs.reduce((a,b)=>a+b,0);
const band = (value,limits) => limits.reduce((k,x,i)=>value>=x?i:k,0);
const capacity = x => x==='완전 무제한'?Infinity:(parseFloat(x)||0)*(x?.includes('GB')?1000:1);
const speed = x => (parseFloat(x)||0)*(x?.includes('Mbps')?1000:1);
const planByName = name => plans.find(p=>p[1]===name);
const isKidsPlan=plan=>plan?.[5]==='어린이'||plan?.[5]==='키즈';
function isChildLine(member, current=planByName(member.current)){
  return member.age==='' ? isKidsPlan(current) : Number(member.age)<=12;
}
function simSupportFloorExempt(member,index){
 const support=Number(member.options[index].simSupport);
 return !member.device?.model&&member.carrier!==carriers[index]&&Number.isFinite(support)&&support>0;
}
// Missing current plans have no assumed data allowance; use carrier/age defaults.
const recommendationReference=member=>planByName(member.current)||['','',0,'0GB','0Mbps',''];
const manualTogether=member=>[10000,14000,20000].includes(Number(member.options[2].lgTogetherRate));
const togetherBasePlan=()=>frequentPlans.find(p=>p[0]==='LG U+'&&p[2]===85000&&p[5]==='성인'&&p[1].includes('데이터플랜MAX'));
function recommend(member,index){
  if(index===2&&manualTogether(member))return togetherBasePlan()||null;
  const current=recommendationReference(member);
  const child=isChildLine(member,current);
  return frequentPlans.filter(p=>p[0]===carriers[index]&&!p[1].includes('기존 이용')&&
    (child?isKidsPlan(p):p[5]==='성인'&&p[2]>=(simSupportFloorExempt(member,index)?0:index===0&&!member.device?.model&&selectionTerm(member.options[index])?33000:floors[index]))&&
    capacity(p[3])>=capacity(current[3])&&(p[3]==='완전 무제한'||speed(p[4])>=speed(current[4])))
    .sort((a,b)=>a[2]-b[2])[0]||null;
}
// Minimum monthly plan fee after completing the initial support agreement's holding period.
const subsidyMinimums = [
  {fiveG:42000,lte:20000}, // SKT Premium Pass 1, new agreements from 2023-03-30
  {fiveG:47000,lte:20000}, // KT Simple Course
  {fiveG:45000,lte:26400}  // LG U+ Six Plan
];
const selectionTerm = option => ({selection12:12,selection24:24,selection:24}[option.subsidy]??0);
function subsidyRisk(index,member,initial,after){
  if(!member.openingPeriod||!initial||!after||after[2]>=initial[2])return null;
  const agreement=member.options[index].subsidy??'fiveG';
  if(agreement==='none'||selectionTerm(member.options[index]))return null;
  if(agreement==='basic')return {agreement,minimum:null};
  const minimum=subsidyMinimums[index][agreement];
  const ktSeniorExempt=index===1&&agreement==='fiveG'&&/5G\s*시니어\s*[ABC]형/i.test(after[1]);
  const lgKidsExempt=index===2&&(
    agreement==='fiveG'&&/^LG U\+ \| 5G 키즈 ?(?:29|39)(?= ·| \(|$)/.test(after[1])||
    agreement==='lte'&&/^LG U\+ \| LTE 키즈 ?(?:22|29|39)(?= ·| \(|$)/.test(after[1])
  );
  const lgDataPlanExempt=index===2&&agreement==='fiveG'&&after[1].startsWith('LG U+ | 데이터플랜')&&
    ((isKidsPlan(after)&&after[2]>=28000)||(after[5]==='시니어'&&after[2]>=33000));
  if(after[2]>=minimum||ktSeniorExempt||lgKidsExempt||lgDataPlanExempt)return null;
  const checkKidsException=index===2&&isKidsPlan(after);
  return {agreement,minimum,checkKidsException};
}
function allocate(total,weights){
  const base=sum(weights);
  let used=0,prev=0;
  return weights.map(w=>{used+=w;const next=base?Math.round(total*used/base):0;const diff=next-prev;prev=next;return diff;});
}
function allocateEqually(total,caps){
  const active=caps.map((cap,i)=>({cap,i})).filter(row=>row.cap>0).sort((a,b)=>a.cap-b.cap);
  const result=caps.map(()=>0);
  let remaining=total;
  let first=0;
  while(first<active.length && active[first].cap<remaining/(active.length-first)){
    const row=active[first++];
    result[row.i]=row.cap;
    remaining-=row.cap;
  }
  const equal=allocate(remaining,caps.map((_,i)=>Number(active.slice(first).some(row=>row.i===i))));
  return result.map((value,i)=>value+equal[i]);
}
// Public residential prices, VAT included, 3-year term. [name, standalone, with internet, additional].
const tvPlans = [
  [['B tv 이코노미',12100,9900,6050],['B tv 스탠다드',15400,13200,7700],['B tv All',18700,16500,9350]],
  [['지니 TV 베이직',14740,12100,7370],['지니 TV 라이트',15840,13200,7920],['지니 TV 에센스',20240,16500,8800],['지니 TV 모든G',23540,19800,23540]],
  [['U+tv 실속형',15400,13200,7700],['U+tv 기본형',16500,14300,8250],['U+tv 고급형',17600,15400],['U+tv 프리미엄',18700,16500,9350],['기본형 방송패스',22000,19800],['프리미엄 방송패스',24200,22000]]
];
const tvBoxes = [
  [['Smart 3',4400],['Smart 3 mini',4400],['UHD',4400],['AI 스피커형',6600],['AI 5',7700],['AI 4 vision',8800],['AI Sound Max',8800]],
  [['셋톱박스 A',3300],['셋톱박스 3',4400],['셋톱박스 4',6600],['셋톱박스 A2',7700],['올인원 사운드바',8800]],
  [['UHD4',4400],['UHD1·2·3',4400],['사운드바 블랙',6600]]
];
const defaultTvProducts = [
  ['B tv All','Smart 3'],
  ['지니 TV 모든G','셋톱박스 4'],
  ['U+tv 프리미엄','UHD4']
];
const newTv = index => {
  const [plan,box] = defaultTvProducts[index];
  return {
    plan:tvPlans[index].findIndex(product=>product[0]===plan),
    box:tvBoxes[index].findIndex(product=>product[0]===box),
    confirmed:''
  };
};
// VAT-inclusive residential new-installation fees for one internet line and same-visit TVs.
const installationRates = [
  {internet:[36300,45375], paired:[34100,42625], firstTv:[22000,27500], extraTv:[17600,22000]},
  {internet:[36000,45000], paired:[32000,41000], firstTv:[24200,30250], extraTv:[15400,19250]},
  {internet:[36300,45375], paired:[34100,42625], firstTv:[22000,27500], extraTv:[22000,27500]}
];
function installationFees(index,tvCount){
  const rates=installationRates[index];
  const internet=tvCount?rates.paired:rates.internet;
  const tvFees=Array.from({length:tvCount},(_,i)=>i===0?rates.firstTv:rates.extraTv);
  const periods=[
    {label:'평일 주간',internet:internet[0],tv:tvFees.map(fee=>fee[0])},
    {label:'평일 야간·주말·공휴일',internet:internet[1],tv:tvFees.map(fee=>fee[1])}
  ];
  if(index===0&&tvCount){
    periods[0].label='평일 주간 (18시 전)';
    periods[1].label='평일 19시 이후·주말·공휴일';
    periods.splice(1,0,{label:'평일 18시~19시 전',internet:internet[1],tv:tvFees.map(fee=>fee[0])});
  }
  return periods.map(period=>({...period,total:period.internet+sum(period.tv)}));
}
function tvBreakdown(index,count,quote){
  return Array.from({length:count},(_,i)=>{
    const selection=quote.tvs?.[i]||newTv(index);
    const [plan,base,wired,extra]=tvPlans[index][selection.plan];
    const [box,rent]=tvBoxes[index][selection.box];
    const manual=selection.confirmed!==''&&selection.confirmed!=null;
    const estimated=index===2 && i>0 && !manual;
    const channel=i===0?wired:(manual?Number(selection.confirmed):extra??base);
    return {plan,box,base,channel,rent,estimated,hasMultiRate:extra!=null,total:channel==null?null:channel+rent};
  });
}
function monthlyWelfareDiscount(type,fee){
  switch(type){
    case 'pension': return Math.min(12100,Math.round(fee*.5));
    case 'disability': return Math.round(fee*.35);
    case 'livelihood': return Math.min(28600,fee);
    case 'lowIncome': return Math.min(12100,fee)+Math.round(Math.max(0,Math.min(fee,45100)-12100)*.35);
    default: return 0;
  }
}
// Scenario assumption, not automatic enrollment: join/renew a 12-month agreement after month 24.
function post24SelectionEligible(member,index){
 const option=member.options[index],term=selectionTerm(option);
 return option.post24Selection!==false&&(term===24||(!term&&option.subsidy!=='none'&&!!member.device?.model));
}
const togetherPlanEligible=p=>p?.[0]==='LG U+'&&p[3]==='완전 무제한'&&/데이터플랜MAX|플러스플랜(95|105|115|130)|5G\s*(스마트|프리미엄|스페셜|슈퍼 플래티넘|플래티넘)|LTE\s*프리미어\s*(플러스|에센셜)|Global Unlimited/.test(p[1]);
function togetherYouthEligible(member,conditions){
 const opt=member.options[2];
 if(!opt.youth||member.age===''||!Number.isFinite(Number(member.age)))return false;
 const age=Number(member.age),date=conditions.activationDate||new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
 return opt.lgYouthExisting?age>=0&&age<20:age>=0&&age<=18&&date<'2026-12-01';
}
function calculatePhase(index,chosen,members,conditions,quote,month=1){
  const fees=chosen.map(p=>p[2]);
  const selectionDiscounts=fees.map((fee,i)=>(selectionTerm(members[i].options[index])>=month||(month>=25&&month<=36&&post24SelectionEligible(members[i],index)))?Math.round(fee*.25):0);
  const discountedFees=fees.map((fee,i)=>fee-selectionDiscounts[i]);
  const welfareTypes=members.map(member=>member.welfare);
  const welfareBeforeBundle=welfareTypes.map(type=>index===0&&(type==='livelihood'||type==='lowIncome'));
  const priorWelfare=fees.map((fee,i)=>welfareBeforeBundle[i]
    ?Math.min(discountedFees[i],monthlyWelfareDiscount(welfareTypes[i],fee)):0);
  const count=fees.length;
  const speedIndex=band(conditions.speed,[100,500,1000])+1;
  const internet=Number(quote.net);
  const tvRows=tvBreakdown(index,conditions.tv,quote);
  const tv=sum(tvRows.map(row=>row.total??0));
  const homeInternet=conditions.tv?(conditions.speed>=500?5500:index===0?1100:0):0;
  const selected=members.map((m,i)=>m.options[index].exclude?0:fees[i]);
  const youthEligible=members.map(m=>m.options[index].youth&&m.age!==''&&Number(m.age)<=18);
  const ktPremium=selected.map((v,i)=>v>=77000&&!members[i].options[index].totalOnly);
  const ktGuardian=index===1&&members.some((m,i)=>m.options[index].ktGuardian&&ktPremium[i]&&fees[i]>=80000);
  const limited=selected.map((v,i)=>selected.slice(0,i+1).filter(Boolean).length<=5?v:0);
  const skTvLines=Math.min(conditions.tv,2,quote.skTvLines===''||quote.skTvLines==null?1:Number(quote.skTvLines));
  const group=(name, discounts, net, tvDiscount=0)=>{
    const wiredInternetDiscount=Math.min(homeInternet,internet);
    const internetDiscount=Math.min(index===1?Math.max(homeInternet,net):homeInternet+net,internet);
    const eligibleTvDiscount=index===0
      ?sum(tvRows.slice(0,skTvLines).map(row=>Math.min(1100,row.channel??0)))
      :tvRows[0]?.channel??0;
    const bundleDiscounts=discounts.map((discount,i)=>Math.min(discount,discountedFees[i]-priorWelfare[i]));
    const welfareDiscounts=welfareTypes.map((type,i)=>welfareBeforeBundle[i]
      ?priorWelfare[i]:monthlyWelfareDiscount(type,discountedFees[i]-bundleDiscounts[i]));
    return {name,discounts:bundleDiscounts,welfareDiscounts,net:internetDiscount,tv:Math.min(tvDiscount,eligibleTvDiscount),
      wiredInternetDiscount,mobileInternetDiscount:internetDiscount-wiredInternetDiscount};
  };
  const savings=bundle=>sum(bundle.discounts)+sum(bundle.welfareDiscounts)+bundle.net+bundle.tv;
  const none=group('결합 미적용',fees.map(()=>0),0);
  let result=none;
  let familyCandidate=null, baseGroup=null;
  if(quote.bundle&&quote.mobileOnly&&limited.filter(Boolean).length>=2){
    if(index===0){
      const total=[0,0,6000,15000,20000,24000][limited.filter(Boolean).length];
      result=group('요즘가족결합 (휴대폰만)',allocateEqually(total,limited),0);
    }
    if(index===1&&month<=24&&limited.some((fee,i)=>fee&&members[i].options[index].ktWirelessEligible)){
      const discounts=limited.map((fee,i)=>fee&&members[i].options[index].ktWirelessEligible
        ?[1100,3300,5500,7700,11000][band(fee,[0,29700,54890,73700,84700])]:0);
      result=group('우리가족 무선결합',discounts,0);
    }
  }
  if(quote.bundle&&selected.some(Boolean)){
    if(index===0&&!quote.mobileOnly){
      const lines=limited.filter(Boolean).length;
      result=group('요즘가족결합',allocateEqually(Math.min(sum(limited),rates[lines][conditions.speed===100?1:2]),limited),rates[8][speedIndex],skTvLines*1100);
    }
    if(index===1&&!quote.mobileOnly){
      const tier=value=>ktTiers[band(value,ktThresholds)];
      const col=conditions.speed===100?1:3;
      const giga=quote.giga===''?(conditions.speed>=500&&sum(selected)>=22000?5500:0):Number(quote.giga);
      const t=tier(sum(selected));
      const tvCut=Number(quote.tvCut||0);
      result=group('총액 결합할인',allocateEqually(Math.min(sum(selected),t[col+1]),selected),t[col]+giga,tvCut);
      const premium=ktPremium;
      let best=null,bestScore=-1;
      if(premium.filter(Boolean).length>=2){
        premium.forEach((eligible,i)=>{
          if(!eligible)return;
          const weights=selected.map((v,j)=>!premium[j]||j===i?v:0);
          const base=tier(sum(weights));
          const mobile=Math.min(sum(weights),base[col+1]);
          const individual=fees.map((v,j)=>premium[j]&&j!==i?Math.min(v,Math.round(v*.25)+(v>=80000&&ktGuardian&&youthEligible[j]&&!members[j].options[index].ktGuardian?5500:0)):0);
          const candidate=group('프리미엄 가족결합',allocateEqually(mobile,weights).map((v,j)=>v+individual[j]),base[col]+giga,tvCut);
          const score=savings(candidate);
          if(score>bestScore){
            bestScore=score;
            best=candidate;
          }
        });
      }
      baseGroup=result;
      familyCandidate=best;
      if(best&&savings(best)>savings(result))result=best;
    }
    if(index===2){
      const table=rates.slice(22,28);
      // The last row contains the same per-line rate for 4–10 eligible lines.
      const n=Math.min(4,selected.filter(Boolean).length);
      if(!quote.mobileOnly||n>=2)result=group('참 쉬운 가족 결합',selected.map((v,i)=>v?table[n][band(discountedFees[i],[0,69000,88000])+1]:0),rates[9][speedIndex]);
      const eligible=chosen.map((p,i)=>selected[i]>0&&togetherPlanEligible(p));
      const active=eligible.map((v,i)=>v&&eligible.slice(0,i+1).filter(Boolean).length<=5);
      const nn=active.filter(Boolean).length;
      if(quote.bundleChoice!=='easy'&&(nn>=2||(nn===1&&conditions.speed>=500))){
        const alt=group('U+ 투게더 결합',fees.map((v,i)=>active[i]&&nn>=2?Math.min(v,table[nn][4]+(togetherYouthEligible(members[i],conditions)?10000:0)):0),conditions.speed>=500?11000:0);
        baseGroup=result;
        familyCandidate=alt;
        if(savings(alt)>savings(result))result=alt;
      }
    }
  }
  // Existing-group overrides: never add these on top of another mobile bundle.
  // Official sources checked 2026-11-20: T world FAQ 1000054060; U+ /mobile/combined/together.
  if(quote.bundle&&index===0&&members.some(m=>[10,30].includes(Number(m.options[0].skFamilyRate)))){
    const cuts=fees.map((fee,i)=>limited[i]&&members[i].carrier==='SKT'&&members[i].device?.model&&[10,30].includes(Number(members[i].options[0].skFamilyRate))?Math.round(fee*Number(members[i].options[0].skFamilyRate)/100):0);
    if(cuts.some(Boolean)){result=group('기존 온가족할인 (기기변경 · 휴대폰)',cuts,0);familyCandidate=null;baseGroup=null;}
  }
  if(quote.bundleChoice!=='easy'&&quote.bundle&&index===2&&members.some(m=>[10000,14000,20000].includes(Number(m.options[2].lgTogetherRate)))){
    const active=chosen.map((p,i)=>limited[i]>0&&togetherPlanEligible(p));
    const cuts=fees.map((fee,i)=>active[i]&&[10000,14000,20000].includes(Number(members[i].options[2].lgTogetherRate))?Number(members[i].options[2].lgTogetherRate)+(togetherYouthEligible(members[i],conditions)?10000:0):0);
    if(cuts.some(Boolean)){result=group('U+ 투게더 결합 (기존 그룹 합류)',cuts,!quote.mobileOnly&&conditions.speed>=500?11000:0);familyCandidate=null;baseGroup=null;}
  }
  let single = null;
  if(index===1 && !quote.mobileOnly && count===1 && quote.bundle && conditions.speed>=500 &&
     selected[0]>=77000 && chosen[0][3]==='완전 무제한' && !members[0].options[index].totalOnly){
    const standard = quote.giga==='' || quote.giga==null ? 5500 : Number(quote.giga);
    const netCut = quote.singleNet==='' || quote.singleNet==null ? standard : Number(quote.singleNet);
    single=group('프리미엄 싱글결합',[Math.round(fees[0]*.25)],netCut,Number(quote.tvCut||0));
  }
  const priced = bundle => {
    const mobile=sum(discountedFees)-sum(bundle.discounts)-sum(bundle.welfareDiscounts);
    const net=internet-bundle.net, tvAfter=tv-bundle.tv;
    return {...bundle,mobile,net,tv:tvAfter,tvMobileDiscount:bundle.tv,total:mobile+net+tvAfter,fees,selectionDiscounts,chosen};
  };
  const standard=priced(result);
  if(!single)return {...standard,familyCandidate:familyCandidate&&priced(familyCandidate),baseCandidate:baseGroup&&priced(baseGroup)};
  const candidate=priced(single);
  return {...(candidate.total<standard.total?candidate:standard),singleCandidate:candidate,standardCandidate:standard};
}
// SKT ZEM플랜 신규 가입 기준은 만 12세 이하입니다.
function zemAgeIssue(member,initial,after){
  const stage=[['개통 요금제',initial],['6개월 후 요금제',after]]
    .find(([,plan])=>plan?.[0]==='SKT'&&/^SKT \| ZEM플랜 (스마트|베스트|퍼펙트) /.test(plan[1]));
  if(!stage||member.age!==''&&Number(member.age)<=12)return null;
  return {stage:stage[0],plan:stage[1],ageMissing:member.age===''};
}
function simHoldingRule(index,member){
 const opt=member.options[index],selection=selectionTerm(opt)>0;
 if(!selection&&opt.subsidy!=='none')return {minimum:0,days:187,kind:'device'};
 if(selection&&member.device?.model)return {minimum:0,days:187,kind:'device'};
 if(selection&&!member.device?.model&&member.carrier!==carriers[index]&&index>0)return {minimum:0,minimumGroup:61,days:index===1?123:97,kind:'sim'};
 return null;
}
function extraHoldingLabel(item){
 if(item[0]==='SKT')return 'M+1개월 말까지';
 if(item[0]==='KT')return item[1].includes('필수팩')?'M+4개월 말까지':'M+3개월 말까지';
 return '97일 유지';
}
function extraReleaseDate(item,start){
 const d=new Date(start);
 if(item[0]==='LG U+')return start+97*86400000;
 const offset=item[0]==='SKT'?1:item[1].includes('필수팩')?4:3;
 return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset+1,1);
}
function extraMonthlyCharge(item,start,month){
 const from=consultationMonth(start,month-1),to=consultationMonth(start,month),end=Math.min(to,extraReleaseDate(item,start));
 if(end<=from)return 0;
 if(item[0]==='KT'&&item[1]==='티빙 스탠다드 + 스타벅스')return item[2];
 let time=from,fee=0;
 while(time<end){const d=new Date(time),next=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1),limit=Math.min(next,end),days=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();fee+=item[2]*(limit-time)/86400000/days;time=limit;}
 return Math.round(fee);
}
// Sum the same rounded monthly charges used by the quote, up to the release date.
function extraHoldingTotal(item,start){
 const release=extraReleaseDate(item,start);let total=0;
 for(let month=1;consultationMonth(start,month-1)<release;month++)total+=extraMonthlyCharge(item,start,month);
 return total;
}
function consultationDate(conditions){
 const iso=conditions.activationDate||new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
 const time=Date.parse(iso+'T00:00:00Z');
 return Number.isFinite(time)?time:Date.parse(new Date().toISOString().slice(0,10)+'T00:00:00Z');
}
function consultationMonth(start,offset){
 const d=new Date(start),year=d.getUTCFullYear(),month=d.getUTCMonth()+offset;
 return Date.UTC(year,month,Math.min(d.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate()));
}
function quotePlans(index,member){
 let after=planByName(member.options[index].after)||recommend(member,index);
 if(index===2&&manualTogether(member)&&(!after||after[2]<85000))after=togetherBasePlan()||null;
 const rule=simHoldingRule(index,member);
 if(index===0&&!member.device?.model&&!simSupportFloorExempt(member,index)&&selectionTerm(member.options[index])&&after?.[2]<33000)after=frequentPlans.filter(p=>p[0]==='SKT'&&p[2]>=33000&&(isChildLine(member)?isKidsPlan(p):p[5]==='성인')).sort((a,b)=>a[2]-b[2])[0]||null;
 let initial=member.openingPeriod===false?after:planByName(member.options[index].initial)||opening[index];
 if(index===0&&!member.device?.model&&selectionTerm(member.options[index]))initial=after;
 if(rule?.kind==='device'){initial=planByName(member.options[index].initial)||(member.device?.model==='보급형'?null:opening[index]);}
 if(rule?.kind==='sim'){
  const explicit=planByName(member.options[index].initial),selected=explicit||after;
  initial=(explicit||simSupportGroupEligible(selected))?selected:frequentPlans.filter(p=>p[0]===carriers[index]&&simSupportGroupEligible(p)&&!p[1].includes('기존 이용')&&
   (isChildLine(member)?isKidsPlan(p):p[5]==='성인')&&capacity(p[3])>=capacity(after?.[3])&&(p[3]==='완전 무제한'||speed(p[4])>=speed(after?.[4]))).sort((a,b)=>a[2]-b[2])[0]||null;
 }
 return {initial,after};
}
function simMonthlyPhase(index,members,first,later,conditions,quote,month){
 const start=consultationDate(conditions),from=consultationMonth(start,month-1),to=consultationMonth(start,month);
 const cutoffs=members.map(m=>{const r=simHoldingRule(index,m);return r?start+r.days*86400000:null;});
 const points=[...new Set([from,to,...cutoffs.filter(t=>t>from&&t<to)])].sort((a,b)=>a-b);
 const segments=points.slice(0,-1).map((t,i)=>({weight:(points[i+1]-t)/(to-from),phase:calculatePhase(index,members.map((m,j)=>cutoffs[j]!==null?(t<cutoffs[j]?first[j]:later[j]):month<=6&&m.openingPeriod!==false?first[j]:later[j]),members,conditions,quote,month)}));
 if(segments.length===1)return segments[0].phase;
 const blend={...segments[0].phase};
 for(const key of ['fees','discounts','selectionDiscounts','welfareDiscounts'])blend[key]=members.map((_,i)=>Math.round(sum(segments.map(s=>s.phase[key][i]*s.weight))));
 for(const key of ['net','tv','tvMobileDiscount','wiredInternetDiscount','mobileInternetDiscount'])blend[key]=Math.round(sum(segments.map(s=>s.phase[key]*s.weight)));
 blend.mobile=sum(blend.fees)-sum(blend.discounts)-sum(blend.selectionDiscounts)-sum(blend.welfareDiscounts);
 blend.total=blend.mobile+blend.net+blend.tv;blend.prorated=true;return blend;
}
function simSupportGroupEligible(plan){
 if(!plan)return false;
 const group=planGroup(plan),match=group.match(/^(\d+)(?:K 이상|군)$/);
 return !!match&&Number(match[1])>=61;
}
function simSupportIssue(member,index){
 if(index===0||member.device?.model||member.carrier===carriers[index])return null;
 const selected=planByName(member.options[index].initial)||quotePlans(index,member).initial;
 return selected&&!simSupportGroupEligible(selected)?{index,plan:selected}:null;
}
function simMoveSupport(member,index){
 if(member.device?.model||member.carrier===carriers[index]||simSupportIssue(member,index))return 0;
 const amount=Number(member.options[index].simSupport);
 return Number.isFinite(amount)?Math.max(0,Math.round(amount)):0;
}
function calculate(index,members,conditions,quote,yearScenario=null,mobileOnly=false){
  if(index===1&&quote.bundleChoice==='total'||index===2&&quote.bundleChoice==='easy'){
    members=members.map(m=>({...m,options:m.options.map((o,i)=>i===index?{...o,totalOnly:true,...(index===2?{lgTogetherRate:''}:{})}:o)}));
  }

  if(mobileOnly){
    conditions={...conditions,speed:0,tv:0};
    quote={...quote,net:0,mobileOnly:true};
    yearScenario=null;
  }
  if(!members.length||quote.net===''||tvBreakdown(index,conditions.tv,quote).some(row=>row.total===null))return null;
  const devices=members.map(member=>deviceQuote(member,index));
  if(devices.some(device=>device?.missing||device?.agreementIssue))return null;
  const selectedPlans=members.map(member=>quotePlans(index,member));
  if(selectedPlans.some(({initial,after},i)=>!initial||!after||zemAgeIssue(members[i],initial,after)))return null;
  const later=selectedPlans.map(choice=>choice.after);
  const first=selectedPlans.map(choice=>choice.initial);

  let after=calculatePhase(index,later,members,conditions,quote);
  const standardAfter=after.standardCandidate||after;
  let singleAfter=after.singleCandidate||null;
  if(!mobileOnly && index===1 && members.length===1 && quote.bundle && conditions.speed>=500 &&
     !isChildLine(members[0]) && !members[0].options[index].after && !members[0].options[index].exclude && !members[0].options[index].totalOnly){
    const current=recommendationReference(members[0]);
    const target=frequentPlans.filter(p=>p[0]==='KT'&&p[2]>=77000&&p[3]==='완전 무제한'&&p[5]==='성인'&&!p[1].includes('기존 이용')&&
      capacity(p[3])>=capacity(current[3])&&(p[3]==='완전 무제한'||speed(p[4])>=speed(current[4])))
      .sort((a,b)=>a[2]-b[2])[0];
    if(target)singleAfter=calculatePhase(index,[target],members,conditions,quote).singleCandidate;
    if(singleAfter && singleAfter.total<after.total)after=singleAfter;
  }
  let familyComparison=null;
  if(members.length===3 && (index===2||index===1&&!mobileOnly) && quote.bundle){
    const baseline=after.baseCandidate||after;
    let alternative=after.familyCandidate;
    const targets=members.map((member,i)=>{
      const opt=member.options[index];
      if(opt.after||opt.exclude||opt.totalOnly||isChildLine(member))return later[i];
      const current=recommendationReference(member);
      return frequentPlans.filter(p=>p[0]===carriers[index]&&p[5]==='성인'&&!p[1].includes('기존 이용')&&
        (index===1?p[2]>=77000:p[3]==='완전 무제한')&&capacity(p[3])>=capacity(current[3])&&
        (p[3]==='완전 무제한'||speed(p[4])>=speed(current[4])))
        .sort((a,b)=>a[2]-b[2])[0]||later[i];
    });
    for(let mask=1;mask<8;mask++){
      const combination=later.map((plan,i)=>mask&(1<<i)?targets[i]:plan);
      const option=calculatePhase(index,combination,members,conditions,quote).familyCandidate;
      if(option&&(!alternative||option.total<alternative.total))alternative=option;
    }
    if(alternative){
      familyComparison=[baseline,alternative];
      if(alternative.total<after.total)after=alternative;
    }
  }
  const initial=calculatePhase(index,first.map((p,i)=>simHoldingRule(index,members[i])?p:members[i].openingPeriod===false?after.chosen[i]:p),members,conditions,quote);
  const months = Array.from({length:6}, (_, month) => {
    const selected = members.flatMap((member, memberIndex) => {
      const opt = member.options[index];
      return extras.filter(item=>item[0]===carriers[index]&&(item[1]===opt.insurance||opt.extras.includes(item[1])))
        .map(item=>({memberIndex,name:item[1],fee:extraMonthlyCharge(item,consultationDate(conditions),month+1)})).filter(item=>item.fee>0);
    });
    const insuranceItems = selected.filter(item => item.name.includes('보험'));
    const serviceItems = selected.filter(item => !item.name.includes('보험'));
    const insurance = sum(insuranceItems.map(item => item.fee));
    const services = sum(serviceItems.map(item => item.fee));
    const phase=members.some(m=>simHoldingRule(index,m))?simMonthlyPhase(index,members,first,after.chosen,conditions,quote,month+1):initial;
    return {insurance, services, insuranceItems, serviceItems, phase, total: phase.total + insurance + services};
  });
  const selectionTerms=members.map(member=>selectionTerm(member.options[index]));
  const has187=members.some(m=>simHoldingRule(index,m)?.days===187);
  const periods=has187?[{month:7,phase:simMonthlyPhase(index,members,first,after.chosen,conditions,quote,7)},{month:8,phase:after}]:[{month:7,phase:after}];
  const phaseAt=(month,keepBundle)=>{
    const result=calculatePhase(index,after.chosen,members,yearScenario?.conditions??conditions,yearScenario?.quote??quote,month);
    if(!keepBundle)return result;
    const current=periods.at(-1).phase.name;
    return [result,result.baseCandidate,result.familyCandidate,result.singleCandidate,result.standardCandidate]
      .find(candidate=>candidate?.name===current)??result;
  };
  const year=yearScenario?phaseAt(13,false):null;
  if(year||selectionTerms.includes(12))periods.push({month:13,phase:year??phaseAt(13,true)});
  if(selectionTerms.includes(24)||members.some(m=>post24SelectionEligible(m,index))||[initial,after].some(phase=>phase.name==='우리가족 무선결합'))periods.push({month:25,phase:phaseAt(25,true)});
  const installmentAt=month=>sum(devices.map(device=>device?.payments?.[month-1]??0));
  const servicePeriods=periods.slice();
  const starts=new Set(periods.map(p=>p.month));
  devices.forEach(device=>{
    if(device?.term>=7){starts.add(device.term);if(device.term<36)starts.add(device.term+1);}
  });
  periods.splice(0,periods.length,...[...starts].sort((a,b)=>a-b).map(month=>{
    const service=servicePeriods.filter(p=>p.month<=month).at(-1).phase;
    const installment=installmentAt(month);
    return {month,phase:{...service,serviceMobile:service.mobile,installment,mobile:service.mobile+installment,total:service.total+installment}};
  }));
  periods.forEach((period,i)=>{period.end=periods[i+1]?.month-1||36;});
  const firstInstallment=installmentAt(1);
  initial.serviceMobile=initial.mobile;
  initial.installment=firstInstallment;
  initial.mobile+=firstInstallment;
  initial.total+=firstInstallment;
  months.forEach((month,i)=>{month.installment=installmentAt(i+1);if(month.phase!==initial){month.phase.serviceMobile=month.phase.mobile;month.phase.installment=month.installment;month.phase.mobile+=month.installment;month.phase.total+=month.installment;}month.total+=month.installment;});
  // Preserve service-only phase references used by discount detail tables.


  if(mobileOnly){
    periods.splice(0,periods.length,...periods.filter(p=>p.month<=24));
    periods.forEach(p=>p.end=Math.min(p.end,24));
  }
  const deviceSettlement=sum(devices.map(device=>device?(device.term?0:device.principal)-device.payout:0));
  const addOns = months.map(month => month.insurance + month.services);
  return {index, simSupport:sum(members.map(m=>simMoveSupport(m,index))), cashGift:mobileOnly?0:Math.max(0,Math.round(Number(quote.cashGift)||0)), initial, after, year, yearScenario, standardAfter, singleAfter, familyComparison, selectionTerms, periods, months, addOns, deviceSettlement, sixMobile:sum(months.map(m=>m.phase.mobile+m.insurance+m.services)), sixTotal:sum(months.map(month => month.total))};
}
