// All transfer data stays in a URL fragment; no quote is uploaded to a server.
const QuoteTransfer=(()=>{
 function validate(packet){
  if(packet?.version!==1||!packet.state||!Array.isArray(packet.state.members)||packet.state.members.length<1||packet.state.members.length>10||!Array.isArray(packet.state.quotes)||packet.state.quotes.length!==3||!packet.state.conditions||!['all','mobile'].includes(packet.scope))throw Error('올바른 견적 파일이 아닙니다.');
  const walk=(v,depth=0)=>{if(depth>16)throw Error('견적 데이터가 너무 복잡합니다.');if(v&&typeof v==='object')for(const [k,x]of Object.entries(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('잘못된 견적 데이터입니다.');walk(x,depth+1);}};walk(packet);
  if(packet.state.members.some(m=>!['SKT','KT','LG U+'].includes(m.carrier)||!Array.isArray(m.options)||m.options.length!==3))throw Error('회선 정보를 확인해 주세요.');
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  if(!object(packet.state.conditions)||packet.state.quotes.some(q=>!object(q)||!Array.isArray(q.tvs)||!object(q.year)||!object(q.year.plans))||packet.state.members.some(m=>m.options.some(o=>!object(o)||!Array.isArray(o.extras)||o.extras.some(e=>typeof e!=='string'))||m.device!=null&&!object(m.device)))throw Error('견적 항목이 손상되었습니다. 원래 기기에서 다시 전송해 주세요.');
  if(packet.state.members.some(m=>m.device?.model&&(typeof m.device.model!=='string'||![0,24,30,36].includes(Number(m.device.term||0))||!['128','256','512'].includes(String(m.device.capacity)))))throw Error('기기 용량 또는 할부기간을 확인해 주세요. 24·30·36개월만 지원합니다.');
  const date=packet.state.conditions.activationDate;
  if(typeof date!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('개통 예정일을 확인해 주세요.');
  if([packet.carrier,packet.proposalCarrier].some(v=>v!=null&&!['auto','0','1','2'].includes(v)))throw Error('표시 통신사를 확인해 주세요.');
  packet.state.members.forEach(m=>m.options.forEach(o=>{o.extras=o.extras.map(name=>name==='Google AI Plus(2TB) + 메가MGC커피'?'티빙 스탠다드 + 스타벅스':name);}));
  return packet;
 }
 function encode(packet){return LZString.compressToEncodedURIComponent(JSON.stringify(validate(packet)));}
 function decode(code){if(!code||code.length>200000)throw Error('견적 데이터 크기를 확인해 주세요.');return validate(JSON.parse(LZString.decompressFromEncodedURIComponent(code)));}
 function emailUrl(link){return 'mailto:kalsrb5452@naver.com?subject='+encodeURIComponent('마징가텔레콤 전체 견적 · '+new Date().toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'}))+'&body='+encodeURIComponent('컴퓨터에서 아래 링크를 열면 전체 견적을 불러와 인쇄할 수 있습니다.\n고객정보 및 은행·계좌번호가 포함되어 있습니다.\n\n'+link+'\n\n전송 시점 입력값이며 사이트의 현재 요금·시세로 다시 계산됩니다.');}
 function init(getPacket){
  const dialog=document.getElementById('quote-transfer-dialog'),field=document.getElementById('quote-transfer-link'),status=document.getElementById('quote-transfer-status');
  document.getElementById('quote-transfer-open').onclick=()=>{const code=encode(getPacket());field.value=location.origin+location.pathname+'#quote='+code;status.textContent='메일 작성창에서 전송을 눌러 주세요. 메일 앱이 열리지 않으면 아래 링크 복사·견적 파일 저장을 이용하세요.';const mail=document.getElementById('quote-transfer-email');mail.href=emailUrl(field.value);dialog.showModal();mail.click();};
  document.getElementById('quote-transfer-close').onclick=()=>dialog.close();
  document.getElementById('quote-transfer-copy').onclick=async()=>{try{await navigator.clipboard.writeText(field.value);status.textContent='복사했습니다. 본인 카카오톡으로 보내고 컴퓨터에서 여세요.';}catch{field.focus();field.select();status.textContent='링크를 선택했습니다. 복사해서 컴퓨터로 보내 주세요.';}};
  document.getElementById('quote-transfer-save').onclick=()=>{const blob=new Blob([JSON.stringify(getPacket())],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='마징가텔레콤-견적전체.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  document.getElementById('quote-transfer-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>400000)throw Error('견적 파일 크기를 확인해 주세요.');const packet=validate(JSON.parse(await file.text()));location.hash='quote='+encode(packet);location.reload();}catch(error){status.textContent=error.message;}};
 }
 return {encode,decode,init,emailUrl};
})();
