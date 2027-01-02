// 제휴카드 안내 목록 — 매달 이 파일 한 곳만 고칩니다. (월 갱신 방법: 프로젝트 밖 README 참고)
// 이미지는 해당 월 제휴카드 안내 쪽 이미지입니다: partner-cards/<folder>/<id>-<쪽번호>.jpg
//  - month    : 안내 화면에 보이는 기준 월
//  - folder   : 이번 달 이미지 폴더 이름(예: 202701). 새 폴더에 넣으면 인쇄 이미지가 바로 새로 받아집니다.
//  - pages    : 그 통신사 자료의 쪽 수(파일 개수와 같아야 합니다)
//  - version/asOf : 안내 화면의 자료 기준
window.partnerCardList = {
  month: '2027년 1월',
  folder: '202701',
  carriers: [
    { id: 'skt', label: 'SKT',   title: 'SKT 라이트할부 제휴카드 안내',  version: '2027.01', asOf: '2027.01', pages: 3 },
    { id: 'kt',  label: 'KT',    title: 'KT 슈퍼할부 제휴카드 안내',     version: '2027.01', asOf: '2027.01', pages: 2 },
    { id: 'lgu', label: 'LG U+', title: 'LG U+ 장기할부 제휴카드 안내',  version: '2027.01', asOf: '2027.01', pages: 4, imageVersion: '20270102c' }
  ]
};
