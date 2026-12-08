(()=>{
 try{
  const data=ReviewDraft.decode(location.hash.slice(1)),member=document.getElementById('review-member'),text=document.getElementById('review-text'),status=document.getElementById('review-status');
  let style=Math.floor(Math.random()*ReviewDraft.styleCount);
  let phraseIndex=Math.floor(Math.random()*ReviewPhrases.length),remaining=ReviewPhrases.map((_,i)=>i).filter(i=>i!==phraseIndex);
  const nextPhrase=()=>{if(!remaining.length)remaining=ReviewPhrases.map((_,i)=>i).filter(i=>i!==phraseIndex);phraseIndex=remaining.splice(Math.floor(Math.random()*remaining.length),1)[0];};
  const all=document.createElement('option');all.value='-1';all.textContent='가족 전체';member.append(all);
  data[2].forEach((r,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent='가족 '+(i+1)+(r[0]?' · '+r[0]:' · 기기 미선택');member.append(o);});
  if(data[2].length===1){member.value='0';all.remove();}
  const update=()=>{text.value=ReviewDraft.draft(data,style,Number(member.value),{phraseIndex,method:document.getElementById('review-method').value,experience:document.getElementById('review-experience').value});status.textContent='';};
  document.getElementById('review-editor').hidden=false;update();member.onchange=update;['review-method','review-experience'].forEach(id=>document.getElementById(id).onchange=update);
  document.getElementById('review-random').onclick=()=>{nextPhrase();style=(style+1+Math.floor(Math.random()*(ReviewDraft.styleCount-1)))%ReviewDraft.styleCount;update();};
  document.getElementById('review-copy').onclick=async()=>{try{await navigator.clipboard.writeText(text.value);status.textContent='복사했습니다. 후기 작성란에 붙여넣고 실제 이용 내용과 맞는지 확인해 주세요.';}catch{text.focus();text.select();status.textContent='내용이 선택됐습니다. 복사 메뉴로 복사해 주세요.';}};
  const facts=document.getElementById('review-facts');data[2].forEach((_,i)=>{const a=document.createElement('article');a.className='fact-text';a.textContent=ReviewDraft.facts(data,i);facts.append(a);});
 }catch{const p=document.createElement('p');p.textContent='후기 정보가 없거나 올바르지 않습니다. 매장에 새 후기 QR코드를 요청해 주세요.';document.querySelector('main').append(p);}
})();
