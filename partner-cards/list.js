// 제휴카드 안내 목록 — 매달 이 파일 한 곳만 고칩니다. (월 갱신 방법: 프로젝트 밖 README 참고)
// 이미지는 통신사 제휴카드 안내 PDF의 쪽 이미지를 그대로 쓴 것입니다: partner-cards/<folder>/<id>-<쪽번호>.jpg
//  - month    : 안내 화면에 보이는 기준 월
//  - folder   : 이번 달 이미지 폴더 이름(예: 202701). 새 폴더에 넣으면 인쇄 이미지가 바로 새로 받아집니다.
//  - pages    : 그 통신사 자료의 쪽 수(파일 개수와 같아야 합니다)
//  - version/asOf : 자료 머리글의 '버전 : 17.8 (2026.12.02 기준)' 그대로
window.partnerCardList = {
  month: '2026년 12월',
  folder: '202612',
  carriers: [
    { id: 'skt', label: 'SKT',   title: 'SKT 라이트할부 제휴카드 안내',  version: '17.8', asOf: '2026.12.02', pages: 3 },
    { id: 'kt',  label: 'KT',    title: 'KT 슈퍼할부 제휴카드 안내',     version: '13.1', asOf: '2026.12.01', pages: 3 },
    { id: 'lgu', label: 'LG U+', title: 'LG U+ 장기할부 제휴카드 안내',  version: '17.0', asOf: '2026.12.01', pages: 4 }
  ]
};
