(() => {
  const summary = document.getElementById('schedule-summary');
  const events = document.getElementById('schedule-events');
  const saveAll = document.getElementById('save-all');
  const iphoneAll = document.getElementById('iphone-all');
  const status = document.getElementById('save-status');
  const download = (data,row) => {
    const blob = new Blob([ScheduleCalendar.ics(data,row)],{type:'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = '마징가텔레콤_'+(row?row[0]:'변경일정')+'.ics';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url),60000);
    document.getElementById('save-status').textContent = '받은 일정 파일을 열어 캘린더에 추가하고, 알림이 설정됐는지 확인해 주세요.';
  };
  const shareIphone = async (data,row) => {
    const file = new File([ScheduleCalendar.ics(data,row)],'mazinga-'+(row?row[0]:'schedules')+'.ics',{type:'text/calendar'});
    if(!navigator.share || !navigator.canShare || !navigator.canShare({files:[file]})){
      download(data,row);status.textContent='이 브라우저는 일정 파일 공유를 지원하지 않아 다운로드했습니다. 파일을 본인에게 이메일로 보내고 아이폰 기본 Mail 앱에서 첨부파일을 열어 캘린더에 추가해 주세요.';return;
    }
    try {
      await navigator.share({files:[file],title:'마징가텔레콤 변경 일정'});
      status.textContent='공유 화면에서 선택한 앱으로 일정 파일을 전달했습니다. Mail로 보냈다면 기본 Mail 앱에서 받은 첨부파일을 열어 캘린더에 추가하고 알림을 확인해 주세요. 공유만으로 일정이 저장되지는 않습니다.';
    }catch(error){
      if(error.name==='AbortError'){status.textContent='공유를 취소했습니다. 캘린더에는 아직 등록되지 않았습니다.';return;}
      status.textContent='공유를 열지 못했습니다. ‘일정 전체 저장’으로 파일을 받은 뒤 본인 이메일에 첨부하여 아이폰 기본 Mail 앱에서 열어 주세요.';
    }
  };
  try {
    const data = ScheduleCalendar.decode(location.hash.slice(1));
    summary.textContent = data[1]+' · 변경·해지 가능 예정일 '+data[2].length+'건';
    saveAll.disabled = !data[2].length;
    iphoneAll.disabled = !data[2].length;
    iphoneAll.onclick = () => shareIphone(data);
    saveAll.onclick = () => download(data);
    for (const row of data[2]) {
      const card = document.createElement('article');
      const date = document.createElement('div'); date.className = 'calendar-date'; date.textContent = row[0]+' 오전 9시';
      const title = document.createElement('h2'); title.textContent = '가족 '+row[1]+' · '+ScheduleCalendar.actions[row[2]];
      const target = document.createElement('p'); target.textContent = row[3];
      const actions = document.createElement('div'); actions.className = 'calendar-actions';
      const google = document.createElement('a'); google.className = 'calendar-button'; google.href = ScheduleCalendar.google(data,row); google.target = '_blank'; google.rel = 'noopener noreferrer'; google.textContent = 'Google 캘린더에 추가';
      const file = document.createElement('button'); file.className = 'calendar-button secondary'; file.textContent = '이 일정 저장 (.ics)'; file.onclick = () => download(data,row);
      const iphone = document.createElement('button');iphone.className='calendar-button';iphone.textContent='아이폰 이 일정 공유';iphone.onclick=()=>shareIphone(data,row);
      actions.append(iphone,google,file); card.append(date,title,target,actions); events.append(card);
    }
  } catch {
    summary.textContent = '일정 링크가 없거나 올바르지 않습니다. 매장에 새 QR코드를 요청해 주세요.';
    saveAll.disabled = true;
    iphoneAll.disabled = true;
  }
})();
