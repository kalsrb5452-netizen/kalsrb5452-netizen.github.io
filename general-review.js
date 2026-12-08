(() => {
 const field=document.getElementById('draft'),status=document.getElementById('status');
 let pool=[],last=-1;
 function next(){
  if(!pool.length){pool=ReviewPhrases.map((_,i)=>i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}if(pool.at(-1)===last)[pool[0],pool[pool.length-1]]=[pool[pool.length-1],pool[0]];}
  last=pool.pop();field.value=ReviewPhrases[last];status.textContent='실제 경험과 다른 표현은 지우거나 수정해 주세요.';
 }
 document.getElementById('another').onclick=()=>{if(field.value!==ReviewPhrases[last]&&!confirm('수정한 문구 대신 다른 문구를 표시할까요?'))return;next();};
 document.getElementById('copy').onclick=async()=>{if(!field.value.trim()){status.textContent='후기 내용을 입력해 주세요.';return;}try{await navigator.clipboard.writeText(field.value);status.textContent='복사했습니다. 후기 화면에 붙여넣어 주세요.';}catch{field.focus();field.select();status.textContent='문구를 선택했습니다. 길게 누르거나 Ctrl+C로 복사해 주세요.';}};
 next();
})();
