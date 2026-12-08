// Customer-edited review drafts based only on the saved quotation facts.
const ReviewDraft=(()=>{
 const cache=new Map(),money=n=>Math.round(n).toLocaleString('ko-KR')+'원';
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const encode=data=>LZString.compressToEncodedURIComponent(JSON.stringify(data));
 function decode(code){
  if(!code||code.length>18000)throw Error('잘못된 후기 링크');
  const d=JSON.parse(LZString.decompressFromEncodedURIComponent(code));
  if(!Array.isArray(d)||d[0]!==1||!['SKT','KT','LG U+'].includes(d[1])||!Array.isArray(d[2])||!d[2].length||d[2].length>10||!Number.isFinite(d[3])||d[3]<0)throw Error('잘못된 후기 정보');
  for(const r of d[2]){
   if(!Array.isArray(r)||r.length!==10||typeof r[0]!=='string'||r[0].length>100||typeof r[1]!=='string'||![0,24,30,36].includes(r[2])||![r[3],r[4],r[6],r[7],r[9]].every(n=>Number.isFinite(n)&&n>=0)||typeof r[5]!=='string'||r[5].length>300||!Array.isArray(r[8])||r[8].length>20)throw Error('잘못된 회선 정보');
   if(r[8].some(e=>!Array.isArray(e)||e.length!==3||typeof e[0]!=='string'||e[0].length>300||!Number.isFinite(e[1])||e[1]<0||typeof e[2]!=='string'||e[2].length>100))throw Error('잘못된 부가서비스 정보');
  }
  return d;
 }
 function card(data){
  const url=location.origin+'/review.html#'+encode(data);
  let src=cache.get(url);
  if(!src){try{const qr=qrcode(0,'M');qr.addData(url);qr.make();src=qr.createDataURL(5,20);if(cache.size>24)cache.clear();cache.set(url,src);}catch{return '<p class="hint">후기 정보가 많아 QR을 만들지 못했습니다. 회선을 나누어 안내해 주세요.</p>';}}
  return '<div class="schedule-qr-card review-qr-card"><div><strong>내 조건으로 후기 초안 만들기</strong><p>QR을 찍으면 요금제·부가서비스·기기값이 담긴 문구를 고를 수 있어요.</p><small>실제 이용 경험에 맞게 수정한 뒤 복사해 주세요.</small><a href="'+escape(url)+'" target="_blank" rel="noopener">후기 문구 열기</a></div><a href="'+escape(url)+'" target="_blank" rel="noopener" aria-label="후기 문구 작성 열기"><img src="'+src+'" width="144" height="144" alt="후기 초안 작성 QR코드"></a></div>';
 }
 function facts(data,i,style=0){
  const r=data[2][i],hold=r[7]===187?'약 6개월(187일) 유지':r[7]?r[7]+'일 유지':'별도 개통 요금제 유지기간 없음';
  const plan='처음 사용하는 요금제는 '+r[5]+'이며, 기본료는 월 '+money(r[6])+', '+hold+' 조건입니다.';
  const device=r[0]?r[0]+' '+r[1]+'GB는 '+(r[2]?'할부원금 '+money(r[3])+' ('+r[2]+'개월 할부, 연 5.9% 이자 별도)':'기기 완납 원금 '+money(r[3]))+(r[4]?', 고객 지급 지원금 '+money(r[4]):'')+' 조건입니다.':'기기 구매 없이 이용하는 조건입니다.';
  const extras=r[8].length?'보험·부가서비스는 '+r[8].map(e=>e[0]+' (월 '+money(e[1])+', '+e[2]+')').join(', ')+' 조건입니다.':'선택한 보험·부가서비스는 없습니다.';
  const support=r[9]?'기기 없는 번호이동 지원금은 '+money(r[9])+' 조건입니다.':'';
  return (data[2].length>1?'[가족 '+(i+1)+']\n':'')+(style%2?[plan,device,extras,support]:[device,plan,extras,support]).filter(Boolean).join('\n');
 }
 const styleCount=60;
 function draft(data,style=0,member=-1,options={}){
  const carrier={SKT:'SK',KT:'KT','LG U+':'LG'}[data[1]],method=options.method||'';
  const members=member>=0?[member]:data[2].map((_,i)=>i);
  const blocks=members.map(i=>{
   const r=data[2][i],who=[carrier,r[0],method].filter(Boolean).join(' ');
   const hold=r[7]===187?'약 6개월(187일)':r[7]?r[7]+'일':'';
   const planName=r[5]+' 월 '+money(r[6]);
   const plan=[planName+(hold?' 요금제로 '+hold+' 쓰기로 했어요.':' 요금제를 사용해요.'), '요금제는 '+planName+(hold?'이고 '+hold+' 유지하는 조건이에요.':'이에요.'),hold?'처음 '+hold+' 동안 '+planName+' 요금제를 유지하는 조건이에요.':planName+' 요금제를 골랐어요.'][style%3];
   const holdText=t=>t.replace(/M\+(\d+)개월 말까지/,(_,n)=>Number(n)===1?'개통 다음 달 말까지':'개통월 기준 '+n+'개월 뒤 말일까지').replace(/(\d+)일 유지/,'$1일 동안').replace(/\s*유지$/,'');
   const addon=r[8].length?r[8].map(e=>'월 '+money(e[1])+'인 '+e[0]+'에 가입했고, '+holdText(e[2])+' 유지하는 조건이에요.').join(' '):'보험이나 부가서비스는 따로 선택하지 않았어요.';
   const device=r[0]?(r[2]?who+' 할부원금은 '+money(r[3])+'이고 '+r[2]+'개월로 나눠 내요. 할부이자는 연 5.9% 별도예요.':r[4]?who+' 기기 원금은 '+money(r[3])+'이고 지원금 '+money(r[4])+'을 받는 조건이에요.':who+' 기종으로 '+money(r[3])+'에 현금완납했어요.'):'기기 구매 없이 이용하는 조건이에요.';
   const lines=style%3===0?[device,plan,addon]:style%3===1?[plan,device,addon]:[device,addon,plan];
   if(r[2]&&r[4])lines.push('고객 지급 지원금은 '+money(r[4])+'이에요.');
   if(r[9])lines.push('유심 이동 지원금은 '+money(r[9])+'이에요.');
   return (data[2].length>1?'가족 '+(i+1)+' · ':'')+lines.join('\n');
  });
  if(data[3]&&(member<0||data[2].length===1))blocks.push('인터넷 TV 사은품은 '+money(data[3])+'이에요.');
  if(options.experience?.trim())blocks.push(options.experience.trim());
  const phrase=typeof ReviewPhrases!=='undefined'?ReviewPhrases[options.phraseIndex??(style%ReviewPhrases.length)]:'';
  return [phrase,blocks.join(style%2?' ':'\n')].filter(Boolean).join('\n\n');
 }
 return {encode,decode,card,facts,draft,styleCount};
})();
