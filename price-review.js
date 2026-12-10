const money=value=>Math.round(value).toLocaleString('ko-KR')+'원';
function renderPrices(){
 const query=document.getElementById('model-search').value.replace(/\s/g,'').toLowerCase();
 const term=Number(document.getElementById('payment').value);
 const unit=document.getElementById('unit').value;
 const amount=value=>unit==='won'?money(value):(value/10000).toLocaleString('ko-KR',{maximumFractionDigits:4})+'만';
 const rows=devicePriceRows.filter(row=>row[0].replace(/\s/g,'').toLowerCase().includes(query));
 const tbody=rows.map(row=>{
   const cells=row[2].map((value,column)=>{
     if(value==null)return '<td class="no-price" title="오늘 시세 없음">—</td>';
     if(!term)return '<td'+(value<0?' class="payout"':'')+'>'+amount(value*10000)+'</td>';
     const member={
       carrier:column%2?carriers[Math.floor(column/2)]:carriers[(Math.floor(column/2)+1)%3],
       options:carriers.map(carrier=>({subsidy:row[3]?'selection24':'fiveG',extras:extras.filter(e=>e[0]===carrier&&!e[1].includes('보험')).map(e=>e[1])})),
       device:{model:row[0],capacity:'256',change:column%2?'change':'move',term:String(term)}
     };
     applyDeviceInsurance(member);
     const quote=deviceQuote(member,Math.floor(column/2));
     return '<td>'+amount(quote.payments[0]||0)+'/월'+
       '<small>원금 '+amount(quote.principal)+'<br>총 수수료 '+amount(quote.fee)+
       (quote.payout?'<br><span class="payout">고객 지급 '+amount(quote.payout)+'</span>':'')+'</small></td>';
   }).join('');
   return '<tr><td>'+row[0]+'<small>'+(row[3]?'선택약정':'공통지원금')+'</small></td><td>'+amount(row[1])+'</td>'+cells+'</tr>';
 }).join('');
 const [priceYear,priceMonth,priceDay]=String(devicePriceDate).split('-');
 document.getElementById('price-date').textContent='시세 기준일 '+priceYear+'년 '+Number(priceMonth)+'월 '+Number(priceDay)+'일 · 가격은 매일 바뀔 수 있어요 · 기본 용량 256GB · '+rows.length+'개 모델';
 document.getElementById('price-description').textContent=term
   ?term+'개월 월 할부금 · 완납 원금의 10% 추가금과 연 5.9% 수수료 포함'
   :'견적서와 같은 등록 시세입니다. 이동은 번호이동, 기변은 기기변경입니다.';
 document.getElementById('price-table').innerHTML='<table class="price-table"><thead>'+
 '<tr><th rowspan="2" scope="col">모델 · 256GB</th><th rowspan="2" scope="col">등록 출고가</th><th colspan="2" scope="colgroup">SKT</th><th colspan="2" scope="colgroup">KT</th><th colspan="2" scope="colgroup">LG U+</th></tr>'+
 '<tr>'+carriers.map(()=>'<th scope="col">이동</th><th scope="col">기변</th>').join('')+'</tr></thead><tbody>'+tbody+'</tbody></table>'+
 (!rows.length?'<p class="empty-prices" role="status">검색한 모델이 없습니다.</p>':'');
}
document.getElementById('model-search').addEventListener('input',renderPrices);
document.getElementById('payment').addEventListener('change',renderPrices);
document.getElementById('unit').addEventListener('change',renderPrices);
renderPrices();
