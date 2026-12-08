// Anonymous schedule data lives only in the link fragment, never in a shared database.
const ScheduleCalendar = (() => {
  const actions = ['요금제 변경', '보험 해지', '부가서비스 해지'];
  const cache = new Map();
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  function encode(carrier, rows) {
    return LZString.compressToEncodedURIComponent(JSON.stringify([1, carrier, rows.map(r => [new Date(r.time).toISOString().slice(0,10), r.member + 1, actions.indexOf(r.action), r.changeTo || r.target])]));
  }
  function decode(code) {
    if (!code || code.length > 16000) throw Error('올바른 일정 링크가 아닙니다.');
    const data = JSON.parse(LZString.decompressFromEncodedURIComponent(code));
    if (!Array.isArray(data) || data[0] !== 1 || !['SKT','KT','LG U+'].includes(data[1]) || !Array.isArray(data[2]) || data[2].length > 120) throw Error('올바른 일정 링크가 아닙니다.');
    for (const row of data[2]) {
      if (!Array.isArray(row) || row.length !== 4 || !/^20\d{2}-\d{2}-\d{2}$/.test(row[0]) || !Number.isInteger(row[1]) || row[1] < 1 || row[1] > 10 || ![0,1,2].includes(row[2]) || typeof row[3] !== 'string' || row[3].length > 300) throw Error('일정 정보를 확인할 수 없습니다.');
      if (new Date(row[0] + 'T00:00:00Z').toISOString().slice(0,10) !== row[0]) throw Error('날짜가 올바르지 않습니다.');
    }
    return data;
  }
  function card(carrier, rows) {
    if (!rows.length) return '';
    const code = encode(carrier, rows);
    const url = location.origin + '/calendar.html#' + code;
    let src = cache.get(url);
    if (!src) {
      try {
        const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
        src = qr.createDataURL(5, 20);
        if (cache.size > 24) cache.clear();
        cache.set(url, src);
      } catch { return '<p class="hint">일정이 많아 QR을 만들지 못했습니다. 회선별로 나눠 안내해 주세요.</p>'; }
    }
    return '<div class="schedule-qr-card"><div><strong>변경·해지일, 캘린더로 알림 받으세요</strong><p>QR 촬영 후 아이폰은 ‘아이폰 일정 파일 공유’, 다른 기기는 ‘일정 전체 저장’을 눌러 주세요.</p><small>요금제·보험·부가서비스 '+rows.length+'건 · 전날 / 당일 오전 9시 알림 요청<br>저장 후 캘린더 알림 설정을 꼭 확인하세요.<br>정지한 기간은 제외됩니다. 정지 이력이 있으면 매장에 먼저 연락해 주세요.</small><a href="'+escapeHtml(url)+'" target="_blank" rel="noopener">일정 열기</a></div><a href="'+escapeHtml(url)+'" target="_blank" rel="noopener" aria-label="변경 일정 캘린더 열기"><img src="'+src+'" width="144" height="144" alt="요금제·부가서비스 일정 저장 QR코드"></a></div>';
  }
  const icsText = value => String(value).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const timestamp = value => value.replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const eventTime = row => row[0].replace(/-/g,'') + 'T000000Z'; // 09:00 Asia/Seoul
  const title = row => '마징가텔레콤 · 가족 '+row[1]+' · '+actions[row[2]];
  const description = (carrier,row) => carrier+' / '+row[3]+'\n가능 예정일입니다. 매장에 먼저 연락 후 변경·해지해 주세요. 자동 처리되지 않습니다.\n정지기간은 사용일수에서 제외됩니다. 정지 이력이 있으면 날짜를 매장에 재확인하고 캘린더 일정을 수정해 주세요.\n마징가텔레콤 010-3896-8486';
  function fold(line) {
    const encoder = new TextEncoder(); let result = '', bytes = 0;
    for (const char of line) {
      const size = encoder.encode(char).length;
      if (bytes + size > 74) { result += '\r\n '; bytes = 1; }
      result += char; bytes += size;
    }
    return result;
  }
  function ics(data, onlyRow) {
    const rows = onlyRow ? [onlyRow] : data[2];
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mazinga Telecom//Schedule//KO','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:마징가텔레콤 변경 일정','X-WR-TIMEZONE:Asia/Seoul'];
    for (const row of rows) {
      let hash = 2166136261;
      for (const char of JSON.stringify([data[1],row])) hash = Math.imul(hash ^ char.charCodeAt(0),16777619);
      lines.push('BEGIN:VEVENT','UID:'+row[0]+'-'+(hash>>>0).toString(16)+'@mazinga-telecom','DTSTAMP:'+timestamp(new Date().toISOString()),'DTSTART:'+eventTime(row),'DTEND:'+row[0].replace(/-/g,'')+'T003000Z','SUMMARY:'+icsText(title(row)),'DESCRIPTION:'+icsText(description(data[1],row)),'LOCATION:마징가텔레콤 / 010-3896-8486');
      for (const trigger of ['-P1D','PT0S']) lines.push('BEGIN:VALARM','TRIGGER:'+trigger,'ACTION:DISPLAY','DESCRIPTION:'+icsText(title(row)),'END:VALARM');
      lines.push('END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n')+'\r\n';
  }
  function google(data,row) {
    const query = new URLSearchParams({ action:'TEMPLATE', text:title(row), dates:eventTime(row)+'/'+row[0].replace(/-/g,'')+'T003000Z', ctz:'Asia/Seoul', details:description(data[1],row), location:'마징가텔레콤 · 010-3896-8486' });
    return 'https://calendar.google.com/calendar/render?'+query.toString();
  }
  return { encode, decode, card, ics, google, title, actions };
})();
