'use strict';
/* ================= 기본 정보 ================= */
const APP_VER='0.24.31', APP_BUILD='2026-12-28';
const DATA_VER=7;
const ED=window.EDITION==='DALA'?'DALA':'public',IS_DALA=ED==='DALA',KP=IS_DALA?'dala.':'';
const LS=KP+'travelnote.data.v1', LSC=KP+'travelnote.cfg.v1', LSK=KP+'tripcrew.cache.v1';
/* v0.3.0 공개용/DALA 분리: 이전(공개 주소)에 쓰던 데이터는 가족용(DALA)으로 옮기고 공개용은 비움 */
(function splitMigrate(){try{
  if(localStorage.getItem('tripcrew.split.v1'))return;
  let d=null,c={};try{d=JSON.parse(localStorage.getItem('travelnote.data.v1'))}catch(e){}try{c=JSON.parse(localStorage.getItem('travelnote.cfg.v1'))||{}}catch(e){}
  if(d&&d.trips&&((d.prefs&&d.prefs.dataVer)||0)<6){
    Object.values(d.trips||{}).forEach(t=>{delete t.sample});Object.values(d.events||{}).forEach(e=>{delete e.sample});
    if(!localStorage.getItem('dala.travelnote.data.v1'))localStorage.setItem('dala.travelnote.data.v1',JSON.stringify(d));
    if(!localStorage.getItem('dala.travelnote.cfg.v1'))localStorage.setItem('dala.travelnote.cfg.v1',JSON.stringify(c));
    localStorage.removeItem('travelnote.data.v1');
    ['fb','room','mergedRoom','sampleDone','cur','last','ui'].forEach(k=>delete c[k]);localStorage.setItem('travelnote.cfg.v1',JSON.stringify(c));
  }
  localStorage.setItem('tripcrew.split.v1','1');
}catch(e){}})();
const PLANE='<svg viewBox="0 0 48 48"><defs><clipPath id="jpc"><rect width="48" height="48" rx="11"/></clipPath></defs><g clip-path="url(#jpc)"><rect width="48" height="48" fill="#0ea5e9"/><path d="M0 0H48L0 48Z" fill="#f97316"/><rect y="37.5" width="48" height="10.5" fill="#000" opacity=".2"/></g><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="5" height="5" rx="1.2" stroke-width="1.6"/><path d="M7.2 8.6l1.2 1.2 2.2-2.6" stroke-width="1.5"/><path d="M14 8.5h8" stroke-width="1.8"/><rect x="6" y="14" width="5" height="5" rx="1.2" stroke-width="1.6"/><path d="M7.2 16.6l1.2 1.2 2.2-2.6" stroke-width="1.5"/><path d="M14 16.5h5" stroke-width="1.8"/><path d="M6.5 27c2.5-3 6-4.4 10-4" stroke-width="1.4" stroke-dasharray="1.5 2.2"/><path d="M29 32.2c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0" stroke-width="1.9"/></g><circle cx="38.5" cy="20" r="3.8" fill="#fff"/><g transform="translate(23.2 25.2) rotate(112) scale(.62) translate(-11.5 -12)"><path fill="#fff" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></g><text x="24" y="45.8" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="8.6" letter-spacing="1.6" fill="#fff">TRIP</text></svg>';
const CATS=['항공','숙박','교통','식비','입장·체험','쇼핑','기타'];
const ONSITE=['교통','식비','입장·체험','쇼핑','기타'];
const METHODS=['카드','트래블카드','현금','마일리지','기타'];
const RES_TYPES=['항공','숙박','렌터카','식당','체험·입장','교통','기타'];
const RES_CAT={'항공':'항공','숙박':'숙박','렌터카':'교통','교통':'교통','식당':'식비','체험·입장':'입장·체험'};
const RES_ST=['예약완료','예약필요','대기중','취소'];
const PLACE_TYPES=['놀이·체험','물놀이','명소','식당·카페','쇼핑','숙소','교통','기타'];
const PLACE_ST=['후보','확정','제외'];
const SCOPES=['공통','국내','해외'];
const PACK_CATS={'공통':['서류·결제','전자기기','의류','세면·위생','의약품','아이용품','물놀이','기타'],'국내':['평상·생활','요리','식재료·음료','차량'],'해외':['서류·결제','전자기기','현지 생활']};
const CURS=[['KRW','원화(국내)'],['JPY','JPY 엔'],['USD','USD 달러'],['EUR','EUR 유로'],['MOP','MOP 파타카'],['HKD','HKD 홍콩달러'],['TWD','TWD 대만달러'],['THB','THB 바트'],['VND','VND 동'],['PHP','PHP 페소'],['CNY','CNY 위안'],['SGD','SGD 싱가포르달러'],['GBP','GBP 파운드'],['AUD','AUD 호주달러']];
const FX_LIST=['USD','JPY','EUR','CNY','HKD','MOP','TWD','THB','VND','PHP','SGD','GBP','AUD'];
const FX_NAME={USD:'미국',JPY:'일본',EUR:'유로존',CNY:'중국',HKD:'홍콩',MOP:'마카오',TWD:'대만',THB:'태국',VND:'베트남',PHP:'필리핀',SGD:'싱가포르',GBP:'영국',AUD:'호주',KRW:'한국'};
const FX_UNIT={JPY:100,VND:100};
const CASH_PCT={JPY:40,MOP:30,HKD:30};
const TRIP_COLORS=['#15803d','#c026d3','#ca8a04','#7c3aed','#0d9488','#be185d','#65a30d','#78716c'];
const RB_MAP={'#1d4ed8':'#ca8a04','#2563eb':'#ca8a04','#b91c1c':'#c026d3','#dc2626':'#c026d3','#0f766e':'#0d9488'};
const DAY_COLORS=['#0f766e','#2563eb','#dc2626','#7c3aed','#ea580c','#0891b2','#ca8a04','#db2777'];
const MENUS=[['home','홈','🏠'],['explore','탐색','🧭'],['plan','계획','🗓️'],['prep','준비','🎒'],['go','여행 중','✈️'],['review','정리','📒']];
const SUBS_P={explore:[['hol','① 연휴 달력 보기'],['month','② 월별 추천지'],['ai','③ 🤖 AI로 계획 세우기']],plan:[['sch','일정']],prep:[['easy','준비'],['shop','쇼핑 목록']],go:[['guide','회화·가이드']],review:[['share','가이드북 공유']]};
const SUBS_J={explore:[['hol','① 연휴 달력 보기'],['month','② 월별 추천지'],['ai','③ 🤖 AI로 계획 세우기'],['aicmp','AI 추천안 비교'],['mile','마일리지 검토'],['docs','자료·링크']],plan:[['ov','개요'],['place','① 장소 모으기'],['alt','② 일정 비교·선택'],['sch','③ 확정 일정 편집'],['bud','④ 예산 계획'],['save','⑤ 저축 계획']],prep:[['res','예약'],['todo','할 일'],['chk','준비물'],['shop','쇼핑리스트'],['fx','환전 계획'],['master','준비물 기본 목록']],go:[['today','오늘'],['exp','지출 입력'],['guide','가이드·회화·노트']],review:[['cmp','예산 vs 지출'],['stat','통계'],['mycmp','내 여행 비교'],['share','가이드북·공유']]};
const isJ=()=>cfg.mode==='J';
const SUBSF=()=>isJ()?SUBS_J:SUBS_P;
const SUBS={
 plan:[['month','월별 추천지'],['hol','연휴 목록'],['ai','🤖 AI로 계획 세우기'],['aicmp','AI 추천안 비교'],['mile','마일리지 검토']],
 money:[['bud','① 예산 계획'],['save','② 저축 계획'],['fx','③ 환전 계획'],['exp','④ 지출 입력'],['cmp','⑤ 예산 vs 지출'],['stat','통계']],
 pack:[['master','기본 목록'],['chk','여행별 체크']],
 trip:[['ov','개요'],['sch','일정'],['map','지도·동선'],['res','예약'],['place','가볼곳'],['todo','할 일']]
};
const MSUB=[['sum','요약: 여행 vs 몰'],['scn','소진 시나리오'],['when','날씨·가능 날짜'],['cost','비용·귀국편']];
const TRIP_MENUS=['plan','prep','go','review','money','ask'];
const MENU_MIG={trip:'plan',money:'plan',pack:'prep',plan:'explore'};

const HOL={
'2026-01-01':'신정','2026-02-16':'설날 연휴','2026-02-17':'설날','2026-02-18':'설날 연휴','2026-03-01':'삼일절','2026-03-02':'대체공휴일','2026-05-05':'어린이날','2026-05-24':'부처님오신날','2026-05-25':'대체공휴일','2026-06-03':'지방선거','2026-06-06':'현충일','2026-08-15':'광복절','2026-08-17':'대체공휴일','2026-09-24':'추석 연휴','2026-09-25':'추석','2026-09-26':'추석 연휴','2026-10-03':'개천절','2026-10-05':'대체공휴일','2026-10-09':'한글날','2026-12-25':'성탄절',
'2027-01-01':'신정','2027-02-05':'설날 연휴','2027-02-06':'설날','2027-02-07':'설날 연휴','2027-02-08':'설 대체공휴일','2027-03-01':'삼일절','2027-05-01':'노동절','2027-05-03':'노동절 대체','2027-05-05':'어린이날','2027-05-13':'부처님오신날','2027-06-06':'현충일','2027-07-17':'제헌절','2027-07-19':'제헌절 대체','2027-08-15':'광복절','2027-08-16':'광복절 대체','2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'개천절 대체','2027-10-09':'한글날','2027-10-11':'한글날 대체','2027-12-25':'성탄절','2027-12-27':'성탄절 대체',
'2028-01-01':'신정','2028-01-25':'설날 연휴','2028-01-26':'설날','2028-01-27':'설날 연휴','2028-03-01':'삼일절','2028-04-12':'국회의원 선거(예정)','2028-05-01':'노동절','2028-05-02':'부처님오신날','2028-05-05':'어린이날','2028-06-06':'현충일','2028-07-17':'제헌절','2028-08-15':'광복절','2028-10-02':'추석 연휴','2028-10-03':'추석·개천절','2028-10-04':'추석 연휴','2028-10-05':'대체공휴일','2028-10-09':'한글날','2028-12-25':'성탄절'};

/* ===== 마일리지 계획안 (2026-12-09~10 조회·추정) — 탭별 중복 없이 배치 ===== */
const MILE=null; /* 마일리지 검토 자료는 각 기기 데이터(S.mileplan)에만 저장 */

/* 환전 가이드 (2026 공개 자료 기준, 상품 조건은 수시 변경) */
const EXG={
 common:['트래블카드(트래블로그·트래블월렛·신한 SOL트래블·토스뱅크 외화통장 등) 앱에서 외화를 충전하면 주요 통화는 환전 수수료 우대가 크고 해외 결제 수수료가 면제되는 상품이 많습니다.','현지 ATM 출금은 카드사 수수료가 면제돼도 현지 ATM 운영 은행의 자체 수수료가 따로 붙을 수 있습니다.','남은 외화를 원화로 되돌릴 때 재환전 수수료가 상품마다 다릅니다(트래블로그·트래블월렛 약 1%, 토스뱅크 0%로 안내).','결제 단말기에서 원화(KRW) 결제를 권하면 거절하고 현지 통화로 결제하세요. 원화 결제는 추가 수수료가 붙습니다.','공항 환전소는 우대가 적은 편이라, 출국 전 은행 앱 환전(공항 수령)이나 트래블카드 충전이 대체로 유리합니다.'],
 JPY:['일본은 현금만 받는 작은 식당·자판기·교통카드 충전이 남아 있어 현금 비중을 다른 나라보다 높게 잡았습니다(기본 40%).','일본 ATM: 마스터카드 브랜드는 세븐뱅크 ATM에서, 비자 브랜드는 이온뱅크 ATM에서 수수료가 없다는 안내가 있습니다. 트래블로그는 마스터·유니온페이, 트래블월렛은 비자입니다.','엔화는 대부분 트래블카드에서 우대 대상 통화입니다.'],
 MOP:['파타카는 홍콩달러에 고정(HKD 100 = MOP 103.20)되어 있습니다.','현지에서 HKD를 MOP와 1:1로 받는 곳이 많아 HKD로 내면 약 3% 손해입니다. 가격표가 MOP면 MOP로 내는 편이 정확합니다.','한국에서 MOP 현찰은 구하기 어려워, HKD를 일부 준비하거나 트래블카드에 HKD를 충전해 현지 ATM에서 MOP로 출금하는 방식이 현실적입니다.','BNU·Bank of China ATM은 해외 카드 출금 수수료가 없는 경우가 많고, 다른 은행은 15~30 MOP를 받는 곳이 있다는 안내가 있습니다.','현금:카드 3:7 정도를 권하는 안내가 있습니다(홍콩 기준).'],
 HKD:['현금:카드 3:7 정도를 권하는 안내가 있습니다.','교통·편의점은 옥토퍼스 카드가 편리합니다.'],
 other:['달러·유로·엔화 외 통화는 상품에 따라 충전 시 0.5~2.5% 수수료가 붙는 경우가 있어, 지원 통화와 수수료를 먼저 확인하세요.']
};

const MREG=["국내", "일본", "중화권", "동남아", "대양주", "유럽", "미주", "중동·아프리카"],MREGC={"국내":"#0f766e","일본":"#dc2626","중화권":"#b45309","동남아":"#16a34a","대양주":"#0284c7","유럽":"#7c3aed","미주":"#2563eb","중동·아프리카":"#c2410c"};
const MONTHREC=[[1, [["국내", "평창·대관령", "눈꽃·스키", 0], ["일본", "삿포로·니세코", "설경·파우더 스노", 1], ["중화권", "하얼빈", "빙설제", 0], ["동남아", "세부·보홀", "건기, 해양 액티비티", 0], ["동남아", "방콕·치앙마이", "건기, 선선", 1], ["대양주", "뉴질랜드", "여름 트레킹", 1], ["유럽", "스위스·오스트리아", "알프스 스키", 0], ["미주", "칸쿤", "건기 해변", 0], ["중동·아프리카", "두바이", "겨울, 쾌적", 1]], "설 연휴 항공 고가"], [2, [["국내", "제주", "동백·겨울 바다", 0], ["일본", "삿포로", "눈축제(2월 초)", 1], ["중화권", "타이베이", "정월대보름 등불축제", 0], ["동남아", "푸꾸옥", "건기 해변", 1], ["대양주", "괌·사이판", "건기 물놀이", 0], ["유럽", "베네치아", "카니발", 0], ["미주", "리우데자네이루", "카니발(2~3월)", 0], ["중동·아프리카", "이집트 룩소르", "겨울, 유적 답사 적기", 1]], "설 연휴 전후 좌석·가격 급등"], [3, [["국내", "광양·구례", "매화·산수유", 0], ["일본", "후쿠오카·도쿄", "하순 벚꽃", 0], ["중화권", "타이베이", "선선, 도보 여행", 0], ["동남아", "다낭", "건기 시작", 0], ["대양주", "괌", "건기 막바지", 0], ["유럽", "스페인·포르투갈", "봄, 쾌적", 0], ["미주", "워싱턴 D.C.", "벚꽃(3월 말~4월 초)", 0], ["중동·아프리카", "요르단 페트라", "봄, 쾌적", 1]], "일본 벚꽃 시기 숙박 상승"], [4, [["국내", "진해·경주", "벚꽃(초순)", 0], ["일본", "교토·도쿄", "초순 벚꽃", 1], ["일본", "오키나와", "해변 개장", 0], ["중화권", "홍콩·마카오", "봄, 덥기 전", 0], ["동남아", "태국", "송끄란 물축제(4/13~15)", 0], ["대양주", "호주 시드니", "가을, 쾌적", 0], ["유럽", "네덜란드", "튤립(쾨켄호프)", 1], ["미주", "미국 서부 그랜드캐니언", "봄, 쾌적", 0]], "일본 골든위크(4월 말~5월 초) 혼잡"], [5, [["국내", "제주", "오름·걷기", 0], ["일본", "홋카이도", "늦봄 꽃", 0], ["동남아", "다낭·호이안", "건기 해변", 1], ["대양주", "괌·사이판", "우기 전 물놀이", 0], ["유럽", "파리·런던", "봄, 낮 길어짐", 0], ["유럽", "크로아티아", "성수기 전 지중해", 0], ["미주", "캐나다 밴쿠버", "봄, 쾌적", 0]], "오키나와 장마(평년 5월 중순~6월 하순)"], [6, [["국내", "거제·통영", "섬 여행", 0], ["일본", "홋카이도", "장마 없음, 초여름", 0], ["동남아", "발리", "건기", 1], ["동남아", "다낭·나트랑", "건기 해변", 0], ["유럽", "노르웨이 피오르", "백야", 1], ["유럽", "그리스 산토리니", "초여름", 0], ["미주", "캐나다 로키 밴프", "초여름", 0]], "한국·일본 본토 장마 시작"], [7, [["국내", "제주", "해수욕장 개장", 0], ["일본", "홋카이도 후라노", "라벤더 절정", 1], ["동남아", "발리", "건기 성수기", 0], ["동남아", "다낭", "해변 성수기", 0], ["대양주", "호주 케언즈", "건기, 대보초", 0], ["유럽", "스위스 융프라우", "알프스 하이킹", 1], ["미주", "캐나다 로키", "여름 절정", 1], ["미주", "알래스카", "크루즈 시즌", 0], ["중동·아프리카", "케냐 마사이마라", "누 대이동(7~10월)", 1]], "태풍·여름 성수기 가격"], [8, [["국내", "강원 동해안", "해변·계곡", 0], ["일본", "아오모리", "네부타 축제(8월 초)", 0], ["동남아", "발리", "건기", 0], ["동남아", "다낭", "해변", 0], ["유럽", "에든버러", "페스티벌(8월)", 0], ["유럽", "아이슬란드", "여름 링로드", 1], ["미주", "미국 옐로스톤", "국립공원 여름", 0], ["중동·아프리카", "탄자니아 세렝게티", "건기 사파리", 0]], "태풍, 광복절 연휴 혼잡"], [9, [["국내", "제주", "초가을 바다", 0], ["일본", "오키나와", "늦여름 해변(태풍 주의)", 0], ["동남아", "발리", "건기 끝무렵", 0], ["유럽", "이탈리아·지중해", "늦여름, 쾌적", 1], ["유럽", "뮌헨", "옥토버페스트(9월 하순~)", 0], ["미주", "뉴욕", "가을 시작", 0], ["미주", "캐나다 동부", "단풍(9월 말~10월 초)", 0]], "추석 연휴 항공 고가"], [10, [["국내", "설악산", "단풍(중순)", 0], ["일본", "홋카이도·도호쿠", "단풍", 0], ["일본", "후쿠오카·유후인", "가을, 쾌적", 0], ["중화권", "홍콩·마카오", "건조, 쾌적", 1], ["중화권", "타이베이", "선선", 0], ["대양주", "호주 시드니", "봄", 0], ["유럽", "스페인·포르투갈", "가을", 0], ["미주", "뉴욕·보스턴", "단풍", 1]], "베트남 중부(다낭) 우기 시작"], [11, [["국내", "내장산", "단풍(초순)", 0], ["일본", "교토", "단풍(중하순)", 1], ["일본", "오키나와", "선선, 쾌적", 0], ["중화권", "마카오", "그랑프리(11월)", 0], ["동남아", "방콕·치앙마이", "건기 시작, 러이끄라통", 0], ["대양주", "뉴질랜드", "봄", 0], ["중동·아프리카", "두바이", "시즌 시작", 0], ["미주", "칸쿤", "건기 시작", 0]], "유럽은 비수기(흐림·짧은 낮)"], [12, [["국내", "평창", "스키 개장", 0], ["일본", "삿포로·니세코", "스키", 0], ["동남아", "푸꾸옥·방콕", "건기", 0], ["대양주", "괌·사이판", "건기", 0], ["대양주", "호주 시드니", "여름, 새해 불꽃", 0], ["유럽", "독일·오스트리아", "크리스마스 마켓", 1], ["미주", "뉴욕", "연말 분위기", 0], ["중동·아프리카", "두바이", "쾌적", 0]], "연말 성수기 항공 고가"]];

/* 준비물 기본 목록 [범위, 분류, 품목, 수량, 당일확인, 추가제안] */
const MASTER_SEED=[
['공통','서류·결제','신분증·카드·지갑','',1],['공통','서류·결제','현금','',1],['공통','서류·결제','숙소·예약 확인 내역','',1],
['공통','전자기기','휴대폰 충전기','',1],['공통','전자기기','보조배터리','',1],['공통','전자기기','멀티탭','',0],
['공통','의류','속옷·양말','',0],['공통','의류','갈아입을 옷','',0],['공통','의류','잠옷','',0],['공통','의류','겉옷·바람막이','',0],['공통','의류','챙모자','',0],['공통','의류','선글라스','',0],['공통','의류','우산·우비','',0],
['공통','세면·위생','세면도구','',0],['공통','세면·위생','샴푸·로션','',0],['공통','세면·위생','선크림','',0],['공통','세면·위생','물티슈','',0],['공통','세면·위생','티슈','',0],['공통','세면·위생','헤어드라이기','',0],
['공통','의약품','구급키트(밴드·연고)','',0],['공통','의약품','상비약(해열·소화)','',1],['공통','의약품','아이 해열제·체온계','',1],['공통','의약품','모기퇴치제','',0],['공통','의약품','벌레 물림 약','',0,1],['공통','의약품','멀미약','',0,1],
['공통','아이용품','아이 여벌옷','',0],['공통','아이용품','아이 간식','',0],['공통','아이용품','장난감·책','',0,1],
['공통','물놀이','수영복','',0],['공통','물놀이','래시가드','',0,1],['공통','물놀이','아쿠아슈즈','',0],['공통','물놀이','수건','',0],['공통','물놀이','비치타월','',0],['공통','물놀이','팔토시','',0],['공통','물놀이','물안경','',0],['공통','물놀이','튜브','',0],['공통','물놀이','공기펌프','',0],['공통','물놀이','구명조끼','',0],['공통','물놀이','물총','',0],['공통','물놀이','모래놀이세트','',0],['공통','물놀이','방수팩','',0],['공통','물놀이','아이 수영모','',0,1],
['공통','기타','지퍼백','',0],['공통','기타','비닐봉투(젖은 옷)','3',0],['공통','기타','쓰레기봉투','2',0],['공통','기타','텀블러','',0,1],
['국내','평상·생활','웨건','1',0],['국내','평상·생활','발포매트·돗자리','2',0],['국내','평상·생활','테이블(소형·평상용)','2',0],['국내','평상·생활','테이블(대형·조리용)','1',0],['국내','평상·생활','캠핑의자','',0],['국내','평상·생활','비치파라솔','1',0],['국내','평상·생활','탁상용 선풍기','',0],['국내','평상·생활','손선풍기','',0],['국내','평상·생활','현금(평상 비용)','',1],['국내','평상·생활','랜턴·손전등','',0,1],
['국내','요리','버너','2',0],['국내','요리','부탄가스','2',0],['국내','요리','냄비','1',0],['국내','요리','불판(버너용)','1',0],['국내','요리','프라이팬','1',0],['국내','요리','집게·주걱','1',0],['국내','요리','가위·칼·도마','',0,1],['국내','요리','아이스박스','2',0],['국내','요리','설거지 가방','1',0],['국내','요리','설거지 용품(수세미·세제)','1',0],['국내','요리','키친타올','2',0],['국내','요리','일회용 그릇(접시)','10',0],['국내','요리','일회용 수저','10',0],['국내','요리','종이컵','10',0],['국내','요리','일회용 장갑·호일','',0,1],['국내','요리','라이터','',0,1],
['국내','식재료·음료','물 2L','2',0],['국내','식재료·음료','얼음물 500ml','5',1],['국내','식재료·음료','고기','',1],['국내','식재료·음료','밥(볶음밥)','',0],['국내','식재료·음료','김치','',0],['국내','식재료·음료','라면(컵·사발)','',0],['국내','식재료·음료','과자','',0],['국내','식재료·음료','과일','',0],['국내','식재료·음료','음료','',0],['국내','식재료·음료','주전부리','',0],['국내','식재료·음료','양념(소금·후추·쌈장)','',0,1],['국내','식재료·음료','쌈채소','',1,1],
['국내','차량','차량 충전기·거치대','',0,1],['국내','차량','하이패스 카드','',0,1],
['해외','서류·결제','여권','',1],['해외','서류·결제','항공권 확인서','',1],['해외','서류·결제','트래블카드·해외결제 카드','',1],['해외','서류·결제','현지 통화 현금','',1],['해외','서류·결제','국제운전면허증(렌터카 시)','',1],['해외','서류·결제','여행자보험 증서','',0],['해외','서류·결제','입국 서류(사전 등록 QR 등)','',1,1],['해외','서류·결제','여권 사본·증명사진','',0,1],
['해외','전자기기','멀티 어댑터','',0],['해외','전자기기','eSIM·로밍·포켓와이파이','',1],
['해외','현지 생활','동전지갑','',0,1],['해외','현지 생활','볼펜(서류 작성)','',0,1],['해외','현지 생활','장바구니(비닐봉투 유료 대비)','',0,1],['해외','현지 생활','상비약 영문 처방전(복용약 있을 때)','',0,1]];

/* ================= 유틸 ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:0};
const sum=a=>a.reduce((x,y)=>x+y,0);
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
const won=n=>fmt(n)+'원';
const man=n=>(Math.round(n/1000)/10).toLocaleString('ko-KR')+'만';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const today=()=>ymd(new Date());
const diffDays=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const DOW=['일','월','화','수','목','금','토'];
const md=s=>{if(!s)return'';const d=parseD(s);return (d.getMonth()+1)+'/'+d.getDate()+'('+DOW[d.getDay()]+')'};
const dday=s=>{if(!s)return'';const n=diffDays(today(),s);return n>0?'D-'+n:n===0?'D-day':'D+'+(-n)};
const mapUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const naverUrl=q=>'https://map.naver.com/p/search/'+encodeURIComponent(q),kakaoUrl=q=>'https://map.kakao.com/?q='+encodeURIComponent(q);
/* ---- 지도 링크 원칙(모든 화면 공통)
   검색어 = 장소의 지도 검색어(q, 정식 명칭) 하나. 지역·거리 메모·괄호 설명은 붙이지 않음
   좌표를 알면 네이버(웹)·카카오(앱)는 그 위치를 중심으로 검색. 휴대폰은 지도 앱을 바로 열고, PC는 앱별 창 하나를 재사용 ---- */
const mapQClean=q=>String(q||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/\s+\d+\s*(인|박|매|명)(\s.*)?$/,'').replace(/\s+/g,' ').trim();
function mapSearch(q,ll){q=mapQClean(q);const e=encodeURIComponent(q),m=isMob(),c=ll&&hasLL(ll)?{lat:(+ll.lat).toFixed(6),lng:(+ll.lng).toFixed(6)}:null,ap=encodeURIComponent(location.origin);
  return{q,n:m?'nmap://search?query='+e+'&appname='+ap:'https://map.naver.com/p/search/'+e+(c?'?c='+c.lng+','+c.lat+',15,0,0,0,dh':''),
    k:m?'kakaomap://search?q='+e+(c?'&p='+c.lat+','+c.lng:''):'https://map.kakao.com/?q='+e,
    g:'https://www.google.com/maps/search/?api=1&query='+e}}
function placeLink(t,x){const c=typeof lnPlace==='function'?lnPlace(t,'plan',x):null,L=mapSearch(c?(c.q||c.name):(x.place||lnCore(x.title||'')),c&&hasLL(c)?c:(hasLL(x)?x:null));return isDom(t)?L.n:L.g}
function mapLinks(t,name,q,url,sm,ll){const dom=((t&&t.scope)||'국내')==='국내',L=mapSearch(q||name,ll),c='btn ghost'+(sm===false?'':' sm'),a=(h,l,w)=>'<a class="'+c+'"'+(/^https?:/.test(h)?' target="'+w+'" rel="noopener"':'')+' href="'+esc(h)+'">'+l+'</a>';
  const n=a(L.n,'<b style="color:#03c75a">N</b> 네이버','tcmap_n'),k=a(L.k,'<b style="color:#f5b800">K</b> 카카오','tcmap_k'),g=a(L.g,'<b style="color:#4285f4">G</b> 구글','tcmap_g');
  return (dom?n+k+g:g+n)+(url?'<a class="'+c+'" target="_blank" rel="noopener" href="'+esc(url)+'">🏠 홈페이지</a>':'')}
const dtStr=ts=>{if(!ts)return'-';const d=new Date(ts);return ymd(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const fxUnit=c=>FX_UNIT[c]||1;
let toastTm;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastTm);toastTm=setTimeout(()=>t.classList.remove('show'),2200)}
const tbl=(heads,rows,cls)=>'<div class="tw"><table class="t '+(cls||'')+'"><thead><tr>'+heads.map(h=>Array.isArray(h)?'<th class="'+h[1]+'">'+h[0]+'</th>':'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';

/* ================= 상태 ================= */
let S={}, cfg={}, cache={}, db=null;
let ui={menu:'home',sub:{},msub:'sum',day:null,eday:null,plf:'전체',pst:'전체',pkf:'전체',calY:null,calM:null,mapDay:'all',mapMode:'g',mapAdd:false,fxCur:null,fxDays:365,incPend:true,packTrip:null};
let sync={state:'off',msg:'이 기기에만 저장 중'};
try{S=JSON.parse(localStorage.getItem(LS))||{}}catch(e){S={}}
try{cfg=JSON.parse(localStorage.getItem(LSC))||{}}catch(e){}
try{cache=JSON.parse(localStorage.getItem(LSK))||{}}catch(e){}
if(cfg.ui){ui.menu=cfg.ui.menu||'home';ui.sub=cfg.ui.sub||{};ui.msub=cfg.ui.msub||'sum';if(cfg.uiv!==5){ui.menu=({trip:'plan',money:'plan',pack:'prep',plan:'explore'})[ui.menu]||ui.menu;ui.sub={};cfg.uiv=5}}
if(MENUS.every(m=>m[0]!==ui.menu)&&['money','ask'].indexOf(ui.menu)<0)ui.menu='home';
const saveCfg=()=>{cfg.ui={menu:ui.menu,sub:ui.sub,msub:ui.msub};try{localStorage.setItem(LSC,JSON.stringify(cfg))}catch(e){}};
const saveCache=()=>{try{localStorage.setItem(LSK,JSON.stringify(cache))}catch(e){}};
const persist=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast('기기 저장 공간이 부족합니다')}};
const clean=v=>v===undefined?null:JSON.parse(JSON.stringify(v));

function seedMaster(){const m={};MASTER_SEED.forEach((x,i)=>{const id='p'+String(i+1).padStart(3,'0');m[id]={id,scope:x[0],cat:x[1],name:x[2],qty:x[3]||'',day:!!x[4],sug:!!x[5],ord:i}});return m}
function ensure(){
  if(!S||typeof S!=='object')S={};
  ['trips','events','docs','prefs','meta','trash'].forEach(k=>{if(!S[k]||typeof S[k]!=='object')S[k]={}});
  /* 동기화(Firebase)는 중간이 빈 배열을 {0:…,2:…} 객체로 돌려준다 → 링크·가격표 등 여러 줄 값이 하나만 보이거나 저장 때 사라지지 않게 배열로 되돌림 */
  const toArr=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort((a,b)=>(+a)-(+b)).map(k=>v[k]).filter(x=>x!=null):v;
  Object.values(S.trips||{}).forEach(t=>{if(!t||typeof t!=='object')return;Object.values(t.places||{}).forEach(c=>{if(!c||typeof c!=='object')return;['links','feeMedia','acts','imgSkip'].forEach(k=>{if(c[k]!=null&&typeof c[k]==='object'&&!Array.isArray(c[k]))c[k]=toArr(c[k])})})});
  if(!S.master||Object.values(S.master).some(m=>!m.scope))S.master=seedMaster();
  if(!S.prefs.fxFocus)S.prefs.fxFocus=['JPY','MOP','USD'];
  Object.values(S.trips).forEach(t=>{if(t.bud&&!t.bud0){t.bud0=Object.assign({},t.bud);t.bud0at=t.bud0at||today()}if(!t.scope)t.scope=(!t.cur||t.cur==='KRW')?'국내':'해외'});
}
ensure();

function put(path,val,quiet){
  val=clean(val);
  const p=path.split('/');let o=S;
  for(let i=0;i<p.length-1;i++){if(!o[p[i]]||typeof o[p[i]]!=='object')o[p[i]]={};o=o[p[i]]}
  const k=p[p.length-1];
  if(val===null)delete o[k];else o[k]=val;
  S.meta.updated=Date.now();persist();
  if(db&&cfg.room){const r=db.ref('rooms/'+cfg.room);r.child(path).set(val).catch(e=>setSync('err',e.message));r.child('meta/updated').set(S.meta.updated)}
  if(/^trips\/[^/]+(\/(res|plan)(\/|$)|$)/.test(path))autoQ(p[1]);
  if(!quiet)render();
}
/* ---- 계획 → 준비 자동 연동: 예약 필요·일정 체크 → 할 일 ---- */
const _aq={};function autoQ(id){clearTimeout(_aq[id]);_aq[id]=setTimeout(()=>{if(autoSync(id))render()},60)}
function autoSync(id){
  const t=S.trips[id];if(!t)return false;const td=today(),skip=t.autoSkip||{},want={};let ch=0;
  const dueOf=(d,n)=>{if(!d)return'';const x=addDays(d,-n);return x<td?td:x};
  lst(t,'res').forEach(r=>{if(r.status==='취소'||!(r.status==='예약필요'||r.status==='예약완료'))return;const rc=r.card&&(t.places||{})[r.card];want['r_'+r.id]={title:'예약하기: '+(r.type?r.type+' · ':'')+r.title+(rc&&_nk(r.title).indexOf(_nk(rc.name))<0?' ('+rc.name+')':''),due:dueOf(r.date,30),done:r.status==='예약완료',kind:'res'}});
  lst(t,'plan').forEach(p=>{if(!p.chk||!String(p.chk).trim())return;want['p_'+p.id]={title:'확인: '+itemTitle(t,p)+' — '+p.chk,due:dueOf(p.date,7),kind:'plan'}});
  const have={};lst(t,'todos').forEach(x=>{if(x.auto)have[x.auto]=x});
  Object.keys(want).forEach(k=>{const w=want[k],x=have[k],tid='auto_'+k,base='trips/'+id+'/todos/'+tid;
    if(!x){if(skip[k]||w.done)return;put(base,{id:tid,auto:k,title:w.title,autoTitle:w.title,due:w.due,autoDue:w.due,who:'공통',memo:w.kind==='res'?'예약 탭과 연결된 자동 할 일 · 예약완료로 바꾸면 자동 체크':'일정의 "체크할 내용"에서 만든 자동 할 일',ts:Date.now()},true);ch++;return}
    if(x.title===x.autoTitle&&x.title!==w.title){put(base+'/title',w.title,true);put(base+'/autoTitle',w.title,true);ch++}
    if(x.due===x.autoDue&&x.due!==w.due&&!x.done){put(base+'/due',w.due,true);put(base+'/autoDue',w.due,true);ch++}
    if(w.kind==='res'){if(w.done&&!x.done){put(base+'/done',true,true);put(base+'/autoDone',true,true);ch++}else if(!w.done&&x.done&&x.autoDone){put(base+'/done',false,true);put(base+'/autoDone',null,true);ch++}}});
  Object.keys(have).forEach(k=>{if(!want[k]&&!have[k].done){put('trips/'+id+'/todos/'+have[k].id,null,true);ch++}});
  return ch>0;
}

const trips=()=>Object.values(S.trips).sort((a,b)=>((a.ord!=null?a.ord:1e9)-(b.ord!=null?b.ord:1e9))||(a.start||'9999').localeCompare(b.start||'9999'));
const T=()=>S.trips[cfg.cur]||trips().find(t=>t.end>=today())||trips()[0]||null;
const lst=(t,k)=>Object.values((t&&t[k])||{});
const members=t=>(t.members||'').split(',').map(s=>s.trim()).filter(Boolean);
const nDays=t=>t.start&&t.end?Math.max(0,diffDays(t.start,t.end)+1):0;
const tripDays=t=>t.start?Array.from({length:Math.min(nDays(t),40)},(_,i)=>addDays(t.start,i)):[];
const liveRate=c=>{const f=cache.fx&&cache.fx.v;return f&&f.rates&&f.rates[c]?f.rates[c]:0};
const tripRate=(t,rate)=>num(rate)||num(t.rate)||liveRate(t.cur);
const toKrw=(t,amt,cur,rate)=>(!cur||cur==='KRW')?num(amt):Math.round(num(amt)*(num(rate)||num(t.rate)||liveRate(cur)));
const expKrw=(t,e)=>toKrw(t,e.amount,e.cur,e.rate);
const money=(t,amt,cur)=>(!cur||cur==='KRW')?won(num(amt)):num(amt).toLocaleString('ko-KR',{maximumFractionDigits:2})+' '+cur+' <small class="krw">≈'+won(toKrw(t,amt,cur))+'</small>';
const locOf=(t,krw)=>{const c=t&&t.cur;if(!c||c==='KRW'||!num(krw))return'';const r=num(t.rate)||liveRate(c);if(!r)return'';return Math.round(num(krw)/r).toLocaleString('ko-KR')+' '+c};
const dual=(t,krw)=>won(num(krw))+(locOf(t,krw)?' <small class="krw">≈'+locOf(t,krw)+'</small>':'');
const curOpts=t=>t.cur&&t.cur!=='KRW'?[['KRW','원(KRW)'],[t.cur,t.cur]]:[['KRW','원(KRW)']];
const homeTrips=()=>{const f=ui.homeF||[];const a=trips();return f.length?a.filter(t=>f.indexOf(t.id)>=0):a};
const tColor=t=>(t.color&&(RB_MAP[t.color]||t.color))||TRIP_COLORS[trips().indexOf(t)%TRIP_COLORS.length]||'#0f766e';
const upcoming=()=>trips().filter(t=>t.end&&t.end>=today());
function tripStatus(t){
  if(!t.start||!t.end)return{txt:'날짜 미설정',kind:'none'};
  const td=today();
  if(td<t.start)return{txt:'D-'+diffDays(td,t.start),kind:'pre'};
  if(td>t.end)return{txt:'여행 종료',kind:'post'};
  return{txt:(diffDays(t.start,td)+1)+'일차',kind:'on'};
}
const pendRes=t=>lst(t,'res').filter(r=>num(r.cost)>0&&!(t.exp&&t.exp[r.expId])&&r.status!=='취소');
const resSum=t=>{const m={};CATS.forEach(c=>m[c]=0);lst(t,'res').filter(r=>r.status!=='취소'&&num(r.cost)).forEach(r=>{const c=RES_CAT[r.type]||'기타';m[c]+=toKrw(t,r.cost,r.cur,r.rate)});return m};
const budTot=b=>sum(Object.values(b||{}).map(num));
function budgetSum(t){
  const spent=sum(lst(t,'exp').map(e=>expKrw(t,e)));
  const pending=sum(pendRes(t).map(r=>toKrw(t,r.cost,r.cur,r.rate)));
  const budget=budTot(t.bud)||num(t.budget),budget0=budTot(t.bud0)||budget;
  return{spent,pending,budget,budget0,left:budget-spent-pending};
}
const CAT_OF={'식당·카페':'식비','숙소':'숙박','쇼핑':'쇼핑','이동':'교통'};
const cardCat=c=>(c&&c.cat)||CAT_OF[c&&c.type]||'입장·체험';
const cardOf=(t,x)=>{const f=(x&&x.from)||'';return(f.startsWith('place:')&&(t.places||{})[f.slice(6)])||null};
const cardRes=(t,c)=>lst(t,'res').filter(r=>r.card===c.id&&r.status!=='취소');
/* 일정 줄 = 장소 카드 값 + 이 줄에서만 바꾼 값 — 화면·예산·프롬프트는 모두 이 결과를 읽는다 */
const MOVE_RX=/^(이동|출발|귀가|도착|복귀|체크아웃)(\s|—|-|:|$)/;
function cardPrim(t,c,L){const cc=cardCat(c);const xs=(L||lst(t,'plan')).filter(p=>!p.opt&&cardOf(t,p)===c&&(p.cat||cc)===cc&&!MOVE_RX.test(String(p.title||'').trim())).sort((a,b)=>((a.date||'')+(a.time||'99')).localeCompare((b.date||'')+(b.time||'99')));return xs[0]||null}
function pv(t,x,L){const c=cardOf(t,x);if(!c)return x;const o=Object.assign({},x,{_c:c,title:itemTitle(t,x)});
  if(!(x.ovr&&x.place))o.place=c.q||c.name;
  ['addr','hours','fee','kids','tip'].forEach(k=>{if(c[k])o[k]=c[k]});['url','photo'].forEach(k=>{if(!o[k]&&c[k])o[k]=c[k]});
  if(!o.dur&&c.dur)o.dur=c.dur;if(!hasLL(o)&&hasLL(c)){o.lat=c.lat;o.lng=c.lng}
  const own=x.costOwn||num(x.cost)>0,cat=x.cat||cardCat(c);o.cat=cat;
  const pr=!own&&num(c.cost)&&cat===cardCat(c)&&cardPrim(t,c,L);if(pr&&pr.id===x.id){o.cost=cardCostKrw(t,c);o._cs='card';if(c.cur&&c.cur!=='KRW')o._loc=num(c.cost)+' '+c.cur}else if(num(x.cost))o._cs='line';
  return o}
const scopeOf=x=>x.scope||(x.cur&&x.cur!=='KRW'?'해외':'국내');
const scopeB=x=>'<span class="scb '+(scopeOf(x)==='해외'?'ovs':'dom')+'">'+(scopeOf(x)==='해외'?'✈️ 해외':'🇰🇷 국내')+'</span>';
const tripsBy=()=>[['국내','🇰🇷 국내'],['해외','✈️ 해외']].map(g=>[g[1],trips().filter(x=>scopeOf(x)===g[0])]).filter(g=>g[1].length);
const ovs=t=>!!(t.cur&&t.cur!=='KRW');
const cardCostKrw=(t,c)=>toKrw(t,c.cost,c.cur);
const cardCostTxt=(t,c)=>(c.cur&&c.cur!=='KRW')?num(c.cost).toLocaleString('ko-KR',{maximumFractionDigits:2})+' '+c.cur+' ≈ '+won(cardCostKrw(t,c)):won(num(c.cost));
function cardDays(t,c){const ds=tripDays(t),u=cardUse(t,c),pl=u.plans.filter(p=>!MOVE_RX.test(String(p.title||'').trim())),dd=[...new Set((pl.length?pl:u.plans).map(p=>{const i=ds.indexOf(p.date);return i>=0?'D'+(i+1):md(p.date||'')}))];
  return dd.length?'<b class="dch">'+dd.join('·')+'</b>'+(dd.length===1&&pl[0]&&pl[0].time?' <small class="note">'+pl[0].time+'</small>':''):(u.res.length?'<span class="note">⏳ 예약</span>':'<span class="note">-</span>')}
function resAmt(t,c){const rs=cardResAll(t,c).filter(r=>r.status!=='취소'&&num(r.cost));return rs.length?'<div class="rsa">🔖 예약 '+won(sum(rs.map(r=>toKrw(t,r.cost,r.cur,r.rate))))+'</div>':''}
function schRes(t,c,d){const st=cardResSt(t,c);if(!st)return '';const rs=st.rs.filter(r=>!r.date||r.date===d||(r.end&&d>=r.date&&d<=r.end)),r=rs[0]||st.rs[0];return resBadge(t,c,1)+(r&&r.date&&r.date!==d&&!(r.end&&d>=r.date&&d<=r.end)?' <span class="chip warn" title="예약 날짜와 일정 날짜가 다릅니다">예약일 '+md(r.date)+'</span>':'')+(r?'<div class="sub">'+esc(r.type||'')+(r.time?' '+r.time:'')+(r.conf?' · 번호 '+esc(r.conf):'')+(num(r.cost)?' · '+money(t,r.cost,r.cur):'')+(num(r.cost)&&!r.paid?' <span class="chip bad">결제 필요</span>':'')+'</div>':'<div class="sub"><button class="lnk" data-act="resFromCard" data-v="'+c.id+'">예약 정보 입력</button></div>')}
/* 숙소: 카드 = 입실·퇴실 기본값(규칙), 예약 = 우리가 정한 시간(우선) */
function inOut(c){const h=String((c&&[c.hours,c.opNote,c.tip,c.memo].filter(Boolean).join(' '))||''),g=re=>{const m=re.exec(h);return m?pad(+m[1])+':'+m[2]:''};return{in:g(/(?:입실|체크인|check[- ]?in)[^\d]{0,6}(\d{1,2}):(\d{2})/i),out:g(/(?:퇴실|체크아웃|check[- ]?out)[^\d]{0,6}(\d{1,2}):(\d{2})/i)}}
function lodgeT(t,r){const c=r.card&&(t.places||{})[r.card],io=inOut(c),rt='_t0' in r?r._t0:r.time;return{ci:rt||io.in,co:r.endTime||io.out,ciDef:!rt&&!!io.in,coDef:!r.endTime&&!!io.out,io}}
function lodgeWarn(t,r,co){if(r.type!=='숙박')return'';const L=lodgeT(t,r),out=[];if(!co){const rt='_t0' in r?r._t0:r.time;if(L.ciDef)out.push('<span class="chip gray" title="예약에 시간을 넣으면 그 시간을 씁니다">카드 기준 입실</span>');else if(L.io.in&&rt&&rt<L.io.in)out.push('<span class="chip warn">얼리 체크인 확인 (기준 '+L.io.in+')</span>')}else{if(L.coDef)out.push('<span class="chip gray" title="예약 종료 시간을 넣으면 그 시간을 씁니다">카드 기준 퇴실</span>');else if(L.io.out&&r.endTime&&r.endTime>L.io.out)out.push('<span class="chip warn">레이트 체크아웃 확인 (기준 '+L.io.out+')</span>')}return out.join(' ')}
const RES_OF={'교통':'렌터카','숙소':'숙박','식당·카페':'식당','이동':'교통','놀이·체험':'체험·입장','명소':'체험·입장','물놀이':'체험·입장'};
const cardResAll=(t,c)=>lst(t,'res').filter(r=>r.card===c.id).sort((a,b)=>(a.status==='취소')-(b.status==='취소')||(a.date||'').localeCompare(b.date||''));
function cardResSt(t,c){const rs=cardResAll(t,c).filter(r=>r.status!=='취소');if(rs.length){const done=rs.every(r=>r.status==='예약완료');return{k:done?'done':'ing',rs,txt:done?'✅ 예약완료'+(rs[0].conf?' · '+rs[0].conf:''):'⏳ '+(rs.find(r=>r.status!=='예약완료').status||'예약필요')}}return c.needRes?{k:'need',rs:[],txt:'📞 예약 필요'}:null}
const resBadge=(t,c,btn)=>{const s=cardResSt(t,c);if(!s)return'';return '<span class="rsb '+s.k+'"'+(btn?' data-act="resFromCard" data-v="'+c.id+'" title="예약 정보 입력·수정"':'')+'>'+esc(s.txt)+'</span>'};
function addrLines(a){const w=String(a||'').trim().split(/\s+/);let i=/^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|충청|전북|전남|전라|경북|경남|경상|제주)/.test(w[0]||'')?1:0;while(i<w.length-1&&!/\d/.test(w[i])&&/(도|시|군|구|읍|면|동|리)$/.test(w[i]))i++;return i>0&&i<w.length?'<span class="al1">'+esc(w.slice(0,i).join(' '))+'</span>'+esc(w.slice(i).join(' ')):esc(a)}
const LINK_KINDS=['홈페이지','블로그','인스타','유튜브','예약','지도','기타'],LINK_FIX=['홈페이지','블로그','인스타','기타'],LINK_IC={'홈페이지':'🏠','블로그':'📝','인스타':'📸','유튜브':'▶️','예약':'🎫','지도':'🗺️','기타':'🔗'};
function linksToRows(x){const L=allLinks(x),out=[];LINK_FIX.forEach(k=>{const m=L.filter(l=>l.kind===k);out.push(...(m.length?m:[{kind:k,u:''}]))});L.filter(l=>LINK_FIX.indexOf(l.kind)<0).forEach(l=>out.push(l));return out}
function photosToRows(x){const o=Object.entries(x.photos||{}).filter(([,v])=>v).sort((a,b)=>num(a[1].t)-num(b[1].t)).map(([k,v])=>({u:v.u||'ph:'+k}));if(x.photo)o.unshift({u:x.photo});return o}
function rowsToPhotos(x,rows){const out={},old=x.photos||{};(rows||[]).forEach((r,i)=>{const u=r.u;if(u.startsWith('ph:'))out[u.slice(3)]={t:(old[u.slice(3)]||{}).t||Date.now()+i};else{const k=Object.keys(old).find(k=>old[k]&&old[k].u===u)||uid();out[k]={u,t:(old[k]||{}).t||Date.now()+i}}});return out}
const mediaSrc=u=>String(u||'').startsWith('ph:')?phSrc(u.slice(3)):u;
const isImgUrl=u=>String(u||'').startsWith('ph:')||/\.(jpe?g|png|gif|webp)(\?|$)/i.test(u||'');
function pstOk(t,x,v){v=v||ui.pst;if(v==='전체')return true;if(v==='고른 곳')return !!x.like;if(v==='내 우선순위')return num(x.my)>0;if(v==='예약필요'){const r=cardResSt(t,x);return !!r&&r.k!=='done'}return(x.status||'후보')===v}
function allLinks(x){const seen=new Set(),nu=u=>String(u||'').trim().replace(/\/+$/,'').replace(/^https?:\/\/(www\.)?/,'').toLowerCase();return(x.url?[{kind:'홈페이지',u:x.url}]:[]).concat(Array.isArray(x.links)?x.links.filter(l=>l&&l.u):[]).filter(l=>{const k=nu(l.u);if(seen.has(k))return false;seen.add(k);return true})}
function linkCell(x){const L=allLinks(x);if(!L.length)return'';if(L.length===1)return '<a href="'+esc(L[0].u)+'" target="_blank" rel="noopener" title="'+esc(L[0].kind+' '+L[0].u)+'">'+(LINK_IC[L[0].kind]||'🔗')+'</a>';return '<button class="lkb" data-act="lkMenu" data-v="'+x.id+'" title="링크 '+L.length+'개">🔗<small>'+L.length+'</small></button>'}
function linkChips(x){const L=allLinks(x);return L.length?'<div class="lkc">'+L.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener" title="'+esc(l.u)+'">'+(LINK_IC[l.kind]||'🔗')+' '+esc(l.kind||'링크')+'</a>').join('')+'</div>':''}
const asArr=v=>Array.isArray(v)?v.filter(Boolean):v&&typeof v==='object'?Object.values(v).filter(Boolean):[];
/* 가격표 이미지 주소에 확장자가 없어도(블로그·카페 이미지 등) 먼저 이미지로 띄워 보고, 안 열리면 링크로 바꾼다 */
function fmFail(im){const a=document.createElement('a');a.href=im.dataset.u;a.target='_blank';a.rel='noopener';a.textContent='🔗 가격표 링크';im.replaceWith(a)}
function feeMediaHtml(x){const M=asArr(x.feeMedia).filter(m=>m&&m.u);if(!M.length)return'';return '<div class="fmd"><b>🧾 가격표'+(M.length>1?' <small>'+M.length+'장 · 옆으로 넘기기</small>':'')+'</b><div class="fmdt">'+M.map(m=>{const src=mediaSrc(m.u);return String(m.u).startsWith('ph:')?(src?'<img src="'+esc(src)+'" alt="가격표" title="눌러서 크게 보기">':'<span class="note">불러오는 중</span>'):/^https?:/i.test(m.u)?'<img src="'+esc(m.u)+'" data-u="'+esc(m.u)+'" alt="가격표" title="눌러서 크게 보기" referrerpolicy="no-referrer" onerror="fmFail(this)">':'<a href="'+esc(m.u)+'" target="_blank" rel="noopener">🔗 가격표 링크</a>'}).join('')+'</div>'+(M.length>1?'<button type="button" class="fmn l" onclick="fmGo(this,-1)">‹</button><button type="button" class="fmn r" onclick="fmGo(this,1)">›</button>':'')+'</div>'}
/* 가격표 좌우 넘기기: 끝에서 처음으로 이어서 돈다 */
function fmGo(b,dir){const tr=b.parentNode.querySelector('.fmdt');if(!tr)return;const w=tr.clientWidth,n=tr.children.length,i=Math.round(tr.scrollLeft/w);tr.scrollTo({left:((i+dir+n)%n)*w,behavior:'smooth'})}
/* 가격표 이미지: 누르면 크게, 여러 장이면 좌우로 넘기기 */
document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('.fmd img');if(!im)return;e.preventDefault();e.stopPropagation();const imgs=[...im.closest('.fmd').querySelectorAll('img')];lbOpen(imgs.map(x=>x.currentSrc||x.src),imgs.indexOf(im))},true);
const cardDur=x=>x.dur||(x.type==='숙소'?'1박':'');
function feeGuess(f){f=String(f||'');const k=Math.max(f.lastIndexOf('→'),f.lastIndexOf('='));if(k<0)return 0;const m=f.slice(k+1).match(/(\d{1,3}(?:,\d{3})+|\d{4,})/);return m?num(m[1].replace(/,/g,'')):0}
function addrTxt(x){const a=String(x.addr||'').trim(),r=String(x.area||'').trim();if(!a)return esc(r);if(!r)return esc(a);const ws=r.split(/[\s·,]+/).filter(w=>w.length>=2);const inA=ws.filter(w=>a.indexOf(w)>=0||a.indexOf(w.replace(/(읍|면|동|리|군|시)$/,''))>=0).length;return inA>=Math.ceil(ws.length/2)?esc(a):esc(a)+'<div class="note">'+esc(r)+'</div>'}
function urlMig(t){if(t.urlMig)return;let n=0;lst(t,'places').forEach(c=>{if(c.url)return;for(const k of ['memo','tip','kids','fee','hours']){const m=String(c[k]||'').match(/https?:\/\/[^\s)\]>,]+/);if(m){put('trips/'+t.id+'/places/'+c.id+'/url',m[0],true);put('trips/'+t.id+'/places/'+c.id+'/'+k,String(c[k]).replace(m[0],'').replace(/\s*(홈페이지|공식)?\s*[:：]?\s*$/,'').trim(),true);n++;break}}});put('trips/'+t.id+'/urlMig',1,true);if(n)toast('메모 속 홈페이지 주소 '+n+'곳을 링크로 옮겼습니다')}
const planV=t=>{const L=lst(t,'plan').filter(x=>!x.opt);return L.map(x=>pv(t,x,L))};
const optItems=(t,d)=>lst(t,'plan').filter(x=>x.opt&&x.date===d);
function cardUse(t,c){const ds=tripDays(t),P=lst(t,'plan').filter(p=>cardOf(t,p)===c).sort((a,b)=>((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||''))),Rs=lst(t,'res').filter(r=>r.card===c.id);
  return{plans:P,res:Rs,txt:P.map(p=>{const i=ds.indexOf(p.date);return(i>=0?'D'+(i+1):md(p.date||''))+(p.time?' '+p.time:'')}).concat(Rs.map(r=>'예약 '+(r.status||''))).join(' · ')}}
/* 연결 점검: 하나의 데이터표(장소 카드 = 원본)에 묶이지 않은 일정·예약을 찾는다 */
const NOPLACE_RX=/^(휴식|자유시간|짐 ?정리|짐 ?싸기|기상|준비|정리|숙소 휴식)/;
function linkIssues(t){const P=lst(t,'places'),ds=new Set(tripDays(t)),plans=lst(t,'plan');
  const up=plans.filter(p=>!cardOf(t,p)&&p.from!=='home'&&!MOVE_RX.test(String(p.title||'').trim())&&!NOPLACE_RX.test(String(p.title||'').trim()));
  const ur=lst(t,'res').filter(r=>r.status!=='취소'&&!(r.card&&(t.places||{})[r.card])&&!/주차|요금|보증금|수수료|보험/.test(r.title||'')&&!/항공|렌터카|교통/.test(r.type||''));
  const dd=lst(t,'res').filter(r=>r.status!=='취소'&&r.card&&r.date&&r.type!=='숙박'&&(t.places||{})[r.card]).filter(r=>{const ps=plans.filter(p=>cardOf(t,p)&&cardOf(t,p).id===r.card);return ps.length&&!ps.some(p=>p.date===r.date)});
  const idle=P.filter(c=>c.status==='확정'&&!plans.some(p=>cardOf(t,p)===c)&&!lst(t,'res').some(r=>r.card===c.id));
  return{up,ur,dd,idle,n:up.length+ur.length+dd.length}}
function linkSheet(){const t=T(),L=linkIssues(t),P=lst(t,'places').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  const sug=p=>{const m=lnMatch(t,p.title,p.place);return m?'<button class="btn sm" data-act="lnLink2" data-id="'+p.id+'" data-v="'+m.id+'">「'+esc(m.name)+'」에 연결</button>':''};
  let h='<div class="note" style="margin-bottom:8px">장소 카드가 모든 정보의 원본입니다. 카드에 연결되지 않은 일정·예약은 카드의 주소·비용·예약 상태가 반영되지 않습니다.</div>';
  h+='<h4>📅 장소 카드에 연결 안 된 일정 '+L.up.length+'</h4>'+(L.up.length?L.up.map(p=>'<div class="lkr"><span class="grow"><small>'+md(p.date||'')+' '+(p.time||'')+'</small> '+esc(p.title)+'</span>'+sug(p)+'<select class="lksel" data-id="'+p.id+'"><option value="">카드 고르기…</option>'+P.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join('')+'</select><button class="btn ghost sm" data-act="lnMake2" data-id="'+p.id+'">새 카드</button>'+(/출발|귀가|도착|집/.test(p.title||'')?'<button class="btn ghost sm" data-act="lnHome" data-id="'+p.id+'">🏠 집으로</button>':'')+'</div>').join(''):'<div class="note">없음 ✓</div>');
  h+='<h4 style="margin-top:10px">🔖 장소 카드에 연결 안 된 예약 '+L.ur.length+'</h4>'+(L.ur.length?L.ur.map(r=>'<div class="lkr"><span class="grow">'+esc(r.title)+' <small>'+esc(r.type||'')+' '+(r.date?md(r.date):'')+'</small></span><button class="btn ghost sm" data-act="edit" data-k="res" data-id="'+r.id+'">열어서 카드 연결</button></div>').join(''):'<div class="note">없음 ✓</div>');
  h+='<h4 style="margin-top:10px">⚠ 예약 날짜와 일정 날짜가 다른 곳 '+L.dd.length+'</h4>'+(L.dd.length?L.dd.map(r=>{const c=t.places[r.card],ps=lst(t,'plan').filter(p=>cardOf(t,p)===c);return '<div class="lkr"><span class="grow">'+esc(c.name)+' <small>예약 '+md(r.date)+' · 일정 '+[...new Set(ps.map(p=>md(p.date)))].join(', ')+'</small></span><button class="btn ghost sm" data-act="edit" data-k="res" data-id="'+r.id+'">예약 열기</button></div>'}).join(''):'<div class="note">없음 ✓</div>');
  h+='<h4 style="margin-top:10px">💡 확정인데 일정·예약에 없는 카드 '+L.idle.length+'</h4>'+(L.idle.length?'<div class="note">'+L.idle.map(c=>esc(c.name)).join(' · ')+' — 일정에 넣거나 상태를 후보로 바꾸세요</div>':'<div class="note">없음 ✓</div>');
  openSheet('🩺 연결 점검',h,true)}
/* 상태는 일정이 정한다: 확정 일정(또는 예약)에 들어간 카드 = 확정, 빠지면 = 후보. 제외는 사람이 정한 그대로 둔다 */
function cardUsedSet(t){return new Set(lst(t,'plan').filter(p=>!p.opt&&!MOVE_RX.test(String(p.title||'').trim())).map(p=>cardOf(t,p)).filter(Boolean).map(c=>c.id).concat(lst(t,'res').filter(r=>r.card&&r.status!=='취소').map(r=>r.card)))}
function statusSync(t){if(t.model!==2)return;const used=cardUsedSet(t);let n=0;lst(t,'places').forEach(c=>{const cur=c.status||'후보';if(cur==='제외')return;const want=used.has(c.id)?'확정':'후보';if(cur!==want){put('trips/'+t.id+'/places/'+c.id+'/status',want,true);c.status=want;n++}});return n}
/* 「○○ 안 식당」 카드에 잘못 붙은 예약(숙박·체험 등)을 원래 장소 카드로 되돌린다 */
function resParentFix(t){if(t.model!==2||t.resPar)return;let n=0;const P=t.places||{};lst(t,'res').forEach(r=>{const c=r.card&&P[r.card];if(c&&c.parent&&P[c.parent]&&r.type!=='식당'&&!/식사|조식|중식|석식|점심|저녁|아침|식당|뷔페/.test(r.title||'')){put('trips/'+t.id+'/res/'+r.id+'/card',c.parent,true);r.card=c.parent;n++}});put('trips/'+t.id+'/resPar',1,true);if(n){statusSync(t);toast('예약 '+n+'건을 식당 카드에서 원래 장소 카드로 다시 연결했습니다')}}
function resLinkMig(t){resParentFix(t);if(t.model!==2||t.resLink)return;let n=0;lst(t,'res').filter(r=>!r.card&&r.status!=='취소'&&!/주차|요금|보증금|수수료|보험/.test(r.title||'')&&/숙박|체험|식당|기타/.test(r.type||'')).forEach(r=>{const m=lnMatch(t,String(r.title||'').replace(/\[.*?\]|\(.*?\)|\d+인|\d+박/g,' '));if(m){put('trips/'+t.id+'/res/'+r.id+'/card',m.id,true);n++}});put('trips/'+t.id+'/resLink',1,true);if(n)toast('예약 '+n+'건을 같은 장소 카드에 연결했습니다')}
/* '하카타역'처럼 역·공항 일정이 그 이름이 들어간 호텔·식당 카드에 잘못 묶인 것을 푼다 */
function stnFix(t){const R=/(역|공항|터미널)$/;lst(t,'plan').forEach(p=>{const f=String(p.from||''),c=f.startsWith('place:')&&(t.places||{})[f.slice(6)];if(!c||p.ovr)return;const a=_nk(lnCore(p.title)),n=_nk(c.name);if(a&&a!==n&&R.test(a)&&!R.test(n)&&n.indexOf(a)>=0)put('trips/'+t.id+'/plan/'+p.id+'/from',null,true)})}
function costMig(t){stnFix(t);if(t.model!==2||t.costMig)return;let n=0;try{lnAuto(t);t=S.trips[t.id]||t}catch(e){}
  lst(t,'places').forEach(c=>{const cc=cardCat(c),pr=cardPrim(t,c),ls=pr&&num(pr.cost)>0&&!pr.costOwn?[pr]:[];lst(t,'plan').filter(p=>cardOf(t,p)===c&&p!==pr&&num(p.cost)>0).forEach(p=>put('trips/'+t.id+'/plan/'+p.id+'/costOwn',1,true));if(!ls.length)return;
    let v=cardCostKrw(t,c);if(!v){v=num(ls[0].cost);put('trips/'+t.id+'/places/'+c.id+'/cost',v,true);put('trips/'+t.id+'/places/'+c.id+'/cur','KRW',true);if(!c.cat)put('trips/'+t.id+'/places/'+c.id+'/cat',cc,true)}
    ls.forEach(p=>{if(num(p.cost)===v){put('trips/'+t.id+'/plan/'+p.id+'/cost0',p.cost,true);put('trips/'+t.id+'/plan/'+p.id+'/cost','',true);n++}else put('trips/'+t.id+'/plan/'+p.id+'/costOwn',1,true)})});
  lst(t,'plan').forEach(p=>{const c=cardOf(t,p);if(!c||!p.memo)return;const segs=String(p.memo).split(/\s*\/\s*/),keep=segs.filter(g=>!((c.fee&&g==='요금: '+c.fee)||(c.hours&&g==='운영: '+c.hours)));if(keep.length!==segs.length)put('trips/'+t.id+'/plan/'+p.id+'/memo',keep.join(' / '),true)});
  put('trips/'+t.id+'/costMig',1,true);if(n)toast('일정 '+n+'줄의 예상 비용을 장소 카드로 모았습니다 (금액은 그대로)')}
function dayItems(t,date){
  const a=planV(t).filter(p=>p.date===date).map(p=>Object.assign({},p,{kind:'plan'}));
  const r=lst(t,'res').filter(r=>r.date===date&&r.status!=='취소').map(r=>Object.assign({},r,{kind:'res',_t0:r.time||'',time:r.type==='숙박'?lodgeT(t,r).ci:(r.time||''),title:r.type==='숙박'&&r.end&&r.end!==r.date?'체크인 — '+r.title:r.title})).concat(lst(t,'res').filter(r=>r.type==='숙박'&&r.status!=='취소'&&r.end&&r.end===date&&r.end!==r.date).map(r=>Object.assign({},r,{kind:'res',_co:1,cost:0,time:lodgeT(t,r).co,title:'체크아웃 — '+r.title})));
  return a.concat(r).sort((x,y)=>(x.time||'99:99').localeCompare(y.time||'99:99'));
}
/* 예약 줄과 같은 일을 가리키는 일정 줄(체크인·체크아웃·렌터카 인수·항공편)을 하나로 합쳐 보여 줌: 일정 줄을 남기고 예약 상태는 칩으로 붙임 */
function resLike(t,r,p){const pt=String(p.title||''),pc=cardOf(t,p),tm=(a,b)=>{const x=toMin(a),y=toMin(b);return x==null||y==null?0:Math.abs(x-y)};
  const nameHit=()=>{if(r.card&&pc&&r.card===pc.id)return true;const a=_nrm(String(r.title||'').replace(/^체크(인|아웃)\s*—\s*/,'').replace(/\(.*?\)/g,'')),b=_nrm(pt.split(/\s+[—–-]\s+/).slice(1).join('')||pt);if(a.length<2||b.length<2)return false;return b.indexOf(a.slice(0,6))>=0||a.indexOf(b.slice(0,6))>=0};
  if(r.type==='숙박')return (r._co?/체크아웃/:/체크인|입실/).test(pt)&&nameHit();
  if(r.type==='렌터카')return /렌터카|렌트/.test(pt)&&/인수|대여|픽업/.test(pt);
  if(r.type==='항공'){const fn=(String(r.title||'').match(/[A-Z0-9]{2}\s?\d{2,4}/)||[])[0];return !!(fn&&pt.replace(/\s/g,'').indexOf(fn.replace(/\s/g,''))>=0)||((p.cat==='항공')&&tm(p.time,r._t0!=null?r._t0:r.time)<=30)}
  return nameHit()&&tm(p.time,r.time)<=120}
function resMerge(t,its){const used=new Set(),drop=new Set();its.forEach(r=>{if(r.kind!=='res')return;const m=its.find(p=>p.kind==='plan'&&!used.has(p.id)&&resLike(t,r,p));if(m){used.add(m.id);m._res=r;drop.add(r)}});return its.filter(x=>!drop.has(x))}
const resChip=x=>x._res?'<small class="'+(x._res.status==='예약완료'?'ok':'need')+'">'+esc(x._res.status||'예약')+'</small>':'';
const stayOn=(t,d)=>lst(t,'res').find(r=>r.type==='숙박'&&r.status!=='취소'&&r.date<=d&&(r.end||r.date)>d);

/* ================= 외부 데이터 ================= */
async function cached(key,ttl,fn){const c=cache[key];if(c&&Date.now()-c.t<ttl)return c.v;try{const v=await fn();cache[key]={t:Date.now(),v};saveCache();return v}catch(e){if(c)return c.v;throw e}}
async function getJSON(u,o){o=o||{};if(!o.signal&&window.AbortSignal&&AbortSignal.timeout)o=Object.assign({},o,{signal:AbortSignal.timeout(10000)});const r=await fetch(u,o);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
function fxLatest(force){
  if(force&&cache.fx)cache.fx.t=0;
  return cached('fx',4*3600e3,async()=>{const j=await getJSON('https://open.er-api.com/v6/latest/KRW');if(j.result!=='success')throw new Error('fx');const rates={};for(const c in j.rates)rates[c]=1/j.rates[c];return{rates,upd:j.time_last_update_unix*1000,next:j.time_next_update_unix*1000}});
}
function fxSeries(cur,days){
  let base=cur,f=1;if(cur==='MOP'){base='HKD';f=1/1.032}
  if(['TWD','VND','KRW'].indexOf(cur)>=0)return Promise.reject(new Error('추이 데이터 미제공 통화'));
  const end=today(),start=addDays(end,-days);
  return cached('fxs_'+cur+'_'+days,12*3600e3,async()=>{let j;try{j=await getJSON('https://api.frankfurter.dev/v1/'+start+'..'+end+'?from=KRW&to='+base)}catch(e){j=await getJSON('https://api.frankfurter.app/'+start+'..'+end+'?from=KRW&to='+base)}return Object.keys(j.rates).sort().map(d=>[d,(1/j.rates[d][base])*f])});
}
const llk=t=>(+t.lat).toFixed(2)+'_'+(+t.lng).toFixed(2);
function wxForecast(lat,lng){return cached('wx_'+(+lat).toFixed(2)+'_'+(+lng).toFixed(2),3*3600e3,()=>getJSON('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lng+'&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16'))}
function wxPast(lat,lng,start,end){
  let s=addDays(start,-365),e=addDays(end,-365);
  while(s>addDays(today(),-6)){s=addDays(s,-365);e=addDays(e,-365)}
  if(e>addDays(today(),-6))e=addDays(today(),-6);
  return cached('wxp_'+(+lat).toFixed(2)+'_'+(+lng).toFixed(2)+'_'+s,30*864e5,async()=>{const j=await getJSON('https://archive-api.open-meteo.com/v1/archive?latitude='+lat+'&longitude='+lng+'&start_date='+s+'&end_date='+e+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto');j.from=s;return j});
}
const wxPastGet=t=>{const k=Object.keys(cache).find(k=>k.indexOf('wxp_'+llk(t))===0);return k&&cache[k].v};
function newsQ(t){return t.newsq||((t.dest||t.name).split(/[·,( ]/)[0]+' 지진 OR 태풍 OR 폭우 OR 폭설 OR 사고 OR 결항')}
function newsFetch(q){return cached('nw_'+q,90*60e3,async()=>{const rss='https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:14d')+'&hl=ko&gl=KR&ceid=KR:ko';try{const j=await getJSON('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss));if(j.status==='ok'&&Array.isArray(j.items))return j.items.slice(0,10).map(i=>({title:i.title,link:i.link,date:i.pubDate}))}catch(e){}
  /* rss2json이 구글 쪽 요청 제한(503)에 걸리면 RSS 원문을 중계 서비스로 받아 직접 읽음 */
  const via=['https://api.allorigins.win/raw?url=','https://api.allorigins.win/get?url='];let err;
  for(const v of via){try{const o=window.AbortSignal&&AbortSignal.timeout?{signal:AbortSignal.timeout(12000)}:{};const r=await fetch(v+encodeURIComponent(rss),o);if(!r.ok)throw new Error('HTTP '+r.status);let x=await r.text();if(v.indexOf('/get?')>0)x=(JSON.parse(x)||{}).contents||'';
    const d=new DOMParser().parseFromString(x,'text/xml');if(d.querySelector('parsererror'))throw new Error('RSS 해석 실패');const g=(e,k)=>((e.querySelector(k)||{}).textContent||'').trim();
    return [...d.querySelectorAll('item')].slice(0,10).map(e=>({title:g(e,'title'),link:g(e,'link'),date:g(e,'pubDate')}))}catch(e){err=e}}
  throw err||new Error('news')})}
/* ---- 위치 찾기 원칙(모든 여행 공통)
   1) 여행 지역: 목적지(dest)로 중심 좌표를 잡고, 국내 500km·해외 300km를 '여행 지역'으로 봄
   2) 검색처: 국내 여행=카카오 → 오픈스트리트맵, 해외 여행=오픈스트리트맵만(카카오는 한국 장소만 있어 해외 이름도 한국에서 찾아버림)
   3) 검색어 순서: 해외는 현지·영문 검색어(q) → 검색어+목적지 → 한국어 이름, 국내는 한국어 이름부터
   4) 해외 검색은 여행 지역 상자 안으로 제한하고, 결과가 여행 지역 밖이면 버림(틀린 핀보다 '위치 미확인'이 나음)
   5) 이미 찍힌 좌표도 여행 지역 밖이면 '⚠ 위치 확인 필요'로 표시하고 다시 찾기 대상에 넣음 ---- */
const isDom=t=>!t||(t.scope||'국내')==='국내';
const inKR=p=>{if(!p)return false;const a=+p.lat,o=+p.lng;return (a>33&&a<38.7&&o>124.5&&o<129.65)||(a>37.1&&a<37.7&&o>130.7&&o<132)};
const geoRad=t=>isDom(t)?500:300;
function tripCtr(t){if(!t||!num(t.lat)||!num(t.lng))return null;const c={lat:+t.lat,lng:+t.lng};if(!isDom(t)&&inKR(c))return null;return c}
function geoOut(t,p){if(!hasLL(p))return false;if(!isDom(t)&&inKR(p))return true;const c=tripCtr(t);return !!(c&&hav(c,p)>geoRad(t))}
async function tripCtrFix(t){let c=tripCtr(t);if(c)return c;if(!t||!t.dest)return null;try{const g=await osmGeocode(String(t.dest).replace(/[·,()]/g,' '),1);if(g[0]&&(isDom(t)||!inKR(g[0]))){put('trips/'+t.id+'/lat',g[0].lat,true);put('trips/'+t.id+'/lng',g[0].lng,true);return{lat:g[0].lat,lng:g[0].lng}}}catch(e){}return null}
/* Photon(오픈스트리트맵 기반, 브라우저 호출 허용·지역 상자 지원) — 해외 위치 찾기의 1순위. Nominatim은 호출이 몰리면 막혀서 보조로만 사용 */
async function photon(q,limit,c){const j=await getJSON('https://photon.komoot.io/api/?q='+encodeURIComponent(q)+'&limit='+(limit||5)+(c?'&lat='+c.lat+'&lon='+c.lng+'&bbox='+(c.lng-1.6)+','+(c.lat-1.6)+','+(c.lng+1.6)+','+(c.lat+1.6):''));
  return (j.features||[]).map(f=>{const p=f.properties||{},g=f.geometry.coordinates;return{lat:+g[1],lng:+g[0],name:[p.name,p.street,p.city||p.county,p.country].filter(Boolean).join(', '),nm:p.name||'',area:p.city||p.county||p.state||'',country:p.country||'',ok:p.osm_key,ov:p.osm_value}})}
const geoBox=c=>c?'&viewbox='+(c.lng-1.6)+','+(c.lat+1.6)+','+(c.lng+1.6)+','+(c.lat-1.6)+'&bounded=1':'';
async function osmGeocode(q,limit,box){const j=await getJSON('https://nominatim.openstreetmap.org/search?format=json&accept-language=ko&limit='+(limit||1)+(box||'')+'&q='+encodeURIComponent(q));return j.map(x=>({lat:+x.lat,lng:+x.lon,name:x.display_name}))}
/* ---- 카카오 장소 검색 (국내) — JavaScript 키는 등록 도메인(dazz9137.github.io)에서만 작동 ---- */
const KAKAO_JS='e2594ef2c037a9001d28f444168a808d';
let _kk=null;function kakaoReady(){if(_kk)return _kk;const key=cfg.kakaoKey||KAKAO_JS;if(!key)return Promise.reject(new Error('no key'));
  _kk=loadScript('https://dapi.kakao.com/v2/maps/sdk.js?appkey='+key+'&libraries=services&autoload=false').then(()=>new Promise((res,rej)=>{if(!window.kakao||!kakao.maps)return rej(new Error('kakao sdk'));kakao.maps.load(()=>res(kakao))})).catch(e=>{_kk=null;throw e});return _kk}
const hasHangul=q=>/[가-힣]/.test(q||'');
const useKakao=(q,t)=>{t=t||(typeof T==='function'&&T());return t?isDom(t):hasHangul(q)};
const kkType=c=>{c=c||'';return /워터파크|수영|해수욕|계곡/.test(c)?'물놀이':/음식점|카페|제과|술집/.test(c)?'식당·카페':/숙박|호텔|펜션|캠핑|휴양림/.test(c)?'숙소':/쇼핑|마트|시장|백화점|아울렛/.test(c)?'쇼핑':/테마파크|놀이|체험|동물원|아쿠아|키즈|스키|썰매|레저|스포츠/.test(c)?'놀이·체험':'명소'};
async function kakaoPlaces(q,limit){const k=await kakaoReady();return new Promise(res=>{try{new k.maps.services.Places().keywordSearch(q,(data,st)=>{if(st!==k.maps.services.Status.OK)return res([]);res(data.slice(0,limit||6).map(x=>({name:x.place_name,q:x.place_name,lat:+x.y,lng:+x.x,area:(x.road_address_name||x.address_name||'').split(' ').slice(0,2).join(' '),addr:x.road_address_name||x.address_name||'',type:kkType(x.category_name),hours:'',url:x.place_url||'',phone:x.phone||'',full:[x.category_name,x.road_address_name||x.address_name,x.phone].filter(Boolean).join(' · '),src:'kakao'})))})}catch(e){res([])}})}
async function geocode(q,limit,t){t=t||(typeof T==='function'&&T())||null;const c=tripCtr(t),ok=g=>(!c||hav(c,g)<=geoRad(t))&&(isDom(t)||!inKR(g));
  if(useKakao(q,t)){try{const r=(await kakaoPlaces(q,Math.max(limit||1,5))).filter(ok);if(r.length)return r.slice(0,limit||1).map(x=>({lat:x.lat,lng:x.lng,name:x.name+(x.addr?', '+x.addr:'')}))}catch(e){}}
  const qd=!isDom(t)&&t&&t.dest&&q.indexOf(t.dest)<0?q+' '+String(t.dest).replace(/[·()]/g,' '):null;
  const tries=[()=>photon(q,5,c),c?()=>osmGeocode(q,5,geoBox(c)):null,qd?()=>photon(qd,5,null):null,qd?()=>osmGeocode(qd,5):null,(isDom(t)||!c)?()=>osmGeocode(q,5):null].filter(Boolean);
  let tried=0,fail=0;for(const f of tries){tried++;try{const r=(await f()).filter(ok);if(r.length)return r.slice(0,limit||1)}catch(e){fail++}}
  if(fail===tried)throw new Error('net');return []}
function osmType(c,ty){
  if(['zoo','aquarium','theme_park'].indexOf(ty)>=0)return'놀이·체험';
  if(ty==='beach'||ty==='water_park'||ty==='swimming_pool')return'물놀이';
  if(c==='amenity'&&['restaurant','cafe','fast_food','food_court','bar','pub'].indexOf(ty)>=0)return'식당·카페';
  if(c==='shop'||ty==='marketplace'||ty==='mall')return'쇼핑';
  if(['hotel','hostel','guest_house','motel','resort'].indexOf(ty)>=0)return'숙소';
  return'명소';
}
async function placeLookup(q){
  const t=typeof T==='function'&&T(),c=tripCtr(t),ok=g=>!c||hav(c,g)<=geoRad(t);
  if(useKakao(q,t)){try{const r=(await kakaoPlaces(q,8)).filter(ok);if(r.length)return r.slice(0,6)}catch(e){}}
  const U='https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&namedetails=1&accept-language=ko&limit=8';
  if(t&&!isDom(t)){try{const ph=(await photon(q,8,c)).filter(g=>ok(g)&&!inKR(g));if(ph.length)return ph.slice(0,6).map(g=>({name:g.nm||g.name.split(',')[0],q:g.nm||q,lat:g.lat,lng:g.lng,area:g.area,type:osmType(g.ok,g.ov),hours:'',url:'',full:g.name}))}catch(e){}}
  let j=c?await getJSON(U+geoBox(c)+'&q='+encodeURIComponent(q)).catch(()=>[]):[];
  if(!j.length&&t&&!isDom(t)&&t.dest)j=await getJSON(U+'&q='+encodeURIComponent(q+' '+String(t.dest).replace(/[·()]/g,' '))).catch(()=>[]);
  if(!j.length)j=await getJSON(U+'&q='+encodeURIComponent(q)).catch(()=>[]);j=j.filter(x=>ok({lat:+x.lat,lng:+x.lon})&&(!t||isDom(t)||!inKR({lat:+x.lat,lng:+x.lon})));
  return j.map(x=>{const a=x.address||{},e=x.extratags||{},n=x.namedetails||{};return{name:n['name:ko']||n.name||x.display_name.split(',')[0],q:n['name:en']||n.name||x.display_name.split(',')[0],lat:+x.lat,lng:+x.lon,area:a.city||a.town||a.village||a.suburb||a.county||a.state||'',type:osmType(x.class,x.type),hours:e.opening_hours||'',url:e.website||e['contact:website']||'',full:x.display_name}});
}
function copyText(v){const fb=()=>{const ta=document.createElement('textarea');ta.value=v;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()};if(navigator.clipboard)navigator.clipboard.writeText(v).catch(fb);else fb();toast('복사했습니다')}
async function plFind(q){let rs=await placeLookup(q);if(rs.length)return{rs,used:q};const w=q.trim().split(/\s+/);for(let n=w.length-1;n>=1&&!rs.length;n--){const sub=w.slice(0,n).join(' ');try{rs=await placeLookup(sub)}catch(e){}if(rs.length)return{rs,used:sub}}
  if(w.length===1&&q.length>4){for(const cut of [q.slice(0,4),q.slice(0,3)]){try{rs=await placeLookup(cut)}catch(e){}if(rs.length)return{rs,used:cut}}}return{rs:[],used:q}}
function plFallback(q){const t=T();return '<div class="notebox" style="margin-top:8px"><b>다른 방법으로 넣기</b><div class="btns" style="margin:6px 0 0">'+mapLinks(t,q,q,'')+'<button class="btn ghost sm" data-act="plManual" data-v="'+esc(q)+'">✏️ 이 이름으로 직접 입력</button><button class="btn ghost sm" data-act="plPrompt" data-v="'+esc(q)+'">🤖 AI 프롬프트 복사(키 없이)</button></div><div class="note" style="margin-top:4px">네이버·카카오에서 장소·일정을 확인한 뒤 직접 입력하거나, 프롬프트를 Claude 앱에 붙여 정리 결과를 받아 넣을 수 있습니다.</div></div>'}
async function wikiMemo(name){
  try{const j=await getJSON('https://ko.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(name));if(j.type==='standard'&&j.extract){const s=j.extract.split(/(?<=[.다])\s/)[0];return s.length>140?s.slice(0,138)+'…':s}}catch(e){}
  return'';
}
const cleanKey=k=>String(k||'').replace(/[^A-Za-z0-9_\-]/g,'');
/* ===== 장소 AI 도우미: 컨텍스트·찾기·점검 ===== */
const SEASON=m=>[12,1,2].indexOf(m)>=0?'겨울':m<=5?'봄':m<=8?'여름':'가을';
const LANG_RULES='\n[언어 규칙 — 결과는 한국어로]\n- 이름·제목·설명·요금·영업시간·운영 메모·아이 정보·꿀팁·요약 등 모든 글은 한국어로 쓰세요. 현지어·영어 문장을 그대로 붙여 넣지 말고 한국어로 옮기세요.\n- 해외 장소는 name에 한국에서 통용되는 한국어 이름(예: "캐널시티 하카타"), place·q에는 지도 검색용 현지 정식 명칭(예: "Canal City Hakata")을 쓰세요. 이 두 칸만 예외입니다.\n- 주소(address)는 지도 검색이 되도록 현지 표기 그대로 두어도 됩니다.\n- 메뉴·요금표 항목은 한국어로 옮기고, 필요하면 괄호에 원문을 짧게 덧붙이세요.\n';
const PL_TRACK=['name','q','addr','area','type','cost','cur','cat','fee','hours','opNote','dur','kids','tip','url','memo','needRes'];
const FIX_FIELDS=[['addr','주소'],['hours','영업·휴무'],['opNote','여행 기간 운영'],['fee','가격 정보'],['cost','예상 비용'],['dur','소요'],['needRes','예약 필요'],['kids','아이 정보'],['tip','꿀팁'],['url','홈페이지'],['links','링크'],['q','지도 검색어']];
const fixVal=(c,k)=>k==='links'?(Array.isArray(c.links)?c.links.map(l=>l.kind+': '+l.u).join('\n'):''):k==='needRes'?(c.needRes?'예':''):k==='addr'?(c.addr||''):String(c[k]==null?'':c[k]);
const unvMark=v=>esc(v).replace(/확인 ?필요/g,'<mark class="unv">⚠ 확인 필요</mark>');
/* AI 바로 실행 실패 안내: 키가 없거나 틀리면 그 자리에서 이 기기에 키를 넣을 수 있게 */
function aiErrHtml(e,retry){const m=String(e&&e.message||e||''),nokey=/API 키|AI 키|401|403|authentication|invalid x-api-key/i.test(m);
  if(!nokey)return '<div class="note">실패: '+esc(m)+'</div>';
  return '<div class="notebox" style="margin-top:6px"><b>'+(cfg.aiKey?(cleanKey(cfg.aiKey).indexOf('sk-ant-')!==0?'이 기기에 저장된 키가 Anthropic API 키 형식이 아닙니다 (앞부분: '+esc(String(cfg.aiKey).trim().slice(0,6))+'… · sk-ant-로 시작해야 함)':'저장된 API 키가 거부되었습니다 (만료·삭제·오타 또는 크레딧 부족)'):'이 기기에는 Anthropic API 키가 없습니다')+'</b><div class="note">API 키는 보안상 <b>기기마다 따로</b> 저장되고, 다른 기기나 가족 공유로 넘어가지 않습니다. 다른 기기에서 넣었어도 이 기기에서는 한 번 더 넣어야 합니다.</div><div style="display:flex;gap:6px;margin:6px 0;flex-wrap:wrap"><input class="inp" id="aiKeyQ" type="password" autocomplete="off" placeholder="sk-ant-로 시작하는 키" style="flex:1;min-width:200px"><button class="btn sm" data-act="aiKeyQuick" data-v="'+(retry||'')+'">이 기기에 저장'+(retry?' 후 다시 실행':'')+'</button></div><div class="note">키 없이 쓰려면: <b>📋 프롬프트 복사</b> → <b>Claude 열기</b>에 붙여넣기 → 받은 JSON을 아래 칸에 붙여넣고 <b>비교하기</b></div></div>'}
/* AI 호출 전용: 웹 검색이 있어 오래 걸리므로 공용 10초 제한(getJSON)을 쓰지 않고 5분까지 기다림. 검색이 길어 중간에 멈추면(pause_turn) 이어서 받음 */
const AI_WAIT=300000;
async function aiMsg(key,body){const msgs=body.messages.slice();let txt='';
  for(let n=0;n<5;n++){let r,j;
    try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(AI_WAIT):undefined,headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(Object.assign({},body,{messages:msgs}))});j=await r.json().catch(e=>{if(r.ok)throw e;return null})}
    catch(e){throw new Error(e&&e.name==='TimeoutError'?'5분 안에 답이 오지 않아 멈췄습니다. 잠시 뒤 다시 시도해 주세요':'AI 서버와 연결이 끊겼습니다. 인터넷(사내망·보안 프로그램 차단 포함)을 확인해 주세요')}
    if(!r.ok){const m=String(j&&j.error&&j.error.message||'');throw new Error(/credit balance/i.test(m)?'Anthropic 크레딧이 부족합니다. Console에서 잔액을 확인해 주세요':'HTTP '+r.status+(m?' · '+m:''))}
    txt+=(txt?'\n':'')+(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');
    if(j.stop_reason==='max_tokens')throw new Error('답이 너무 길어 중간에 잘렸습니다. 장소 수를 줄여 다시 시도해 주세요');
    if(j.stop_reason!=='pause_turn')return txt;
    msgs.push({role:'assistant',content:j.content})}
  throw new Error('검색이 너무 길어져 멈췄습니다. 장소 수를 줄여 다시 시도해 주세요')}
async function aiCall(prompt,maxTok){const key=cleanKey(cfg.aiKey);if(!key||key.indexOf('sk-ant-')!==0)throw new Error('설정에서 Anthropic API 키를 확인해 주세요');
  return aiMsg(key,{model:cfg.aiModel||'claude-sonnet-5-5',max_tokens:maxTok||16000,tools:[{type:'web_search_20250305',name:'web_search',max_uses:12}],messages:[{role:'user',content:prompt}]})}
function dupOf(t,x){const m=lnMatch(t,x.name,x.q);if(m)return m;if(num(x.lat)&&num(x.lng)){const n=lst(t,'places').find(c=>hasLL(c)&&hav({lat:+c.lat,lng:+c.lng},{lat:+x.lat,lng:+x.lng})<0.15);if(n)return n}if(x.addr){const a=_nk(x.addr);const n=lst(t,'places').find(c=>c.addr&&_nk(c.addr)===a);if(n)return n}return null}
/* 방문 시기 사진 찾기 */
const SEASON_KW={겨울:['겨울','설경','눈','빙','윈터','winter','snow','빛','야경','light','night','오색별빛'],봄:['봄','벚꽃','꽃','spring','cherry'],여름:['여름','물놀이','summer','계곡','수영'],가을:['가을','단풍','autumn','fall','억새']};
async function seasonPhotos(t,c){const ss=SEASON(t.start?+t.start.slice(5,7):new Date().getMonth()+1),kw=SEASON_KW[ss],out=[],seen=new Set();const add=(u,th,name,cr,lic)=>{if(!u||seen.has(u))return;seen.add(u);const hit=kw.some(w=>String(name).toLowerCase().indexOf(w.toLowerCase())>=0);out.push({u,th:th||u,name:name||'',cr:cr||'',lic:lic||'',hit})};
  if(tourOn(t)){try{let cid=c.tid;if(!cid){const it=await tourCall('searchKeyword2','numOfRows=5&pageNo=1&arrange=A&keyword='+encodeURIComponent(c.q||c.name));const n=_nk(c.q||c.name),m=it.find(i=>_nk(i.title)===n||_nk(i.title).indexOf(n)>=0||n.indexOf(_nk(i.title))>=0)||it[0];if(m){cid=m.contentid;if(m.firstimage)add(m.firstimage,m.firstimage2,m.title+' 대표','한국관광공사','공공누리')}}
    if(cid){const im=await tourCall('detailImage2','contentId='+cid+'&imageYN=Y&numOfRows=30&pageNo=1');im.forEach(x=>add(x.originimgurl,x.smallimageurl,x.imgname,'한국관광공사','공공누리'))}}catch(e){}}
  const terms=[...new Set([(c.q||c.name),c.name])].map(q=>'filetype:bitmap '+q);
  for(const q of terms){try{const pg=await Promise.race([commonsQuery('generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch='+encodeURIComponent(q)),new Promise((_,r)=>setTimeout(()=>r(new Error('to')),7000))]);pg.forEach(p=>{const ii=(p.imageinfo||[])[0];if(!ii||!/image\/(jpeg|png|webp)/.test(ii.mime||''))return;const m=ii.extmetadata||{};add(ii.url,ii.thumburl,p.title.replace(/^File:/,''),stripHtml((m.Artist||{}).value).slice(0,40)||'Wikimedia',stripHtml((m.LicenseShortName||{}).value))})}catch(e){}}
  return{ss,list:out.sort((a,b)=>b.hit-a.hit)}}
function bulkParse(txt){txt=String(txt||'').replace(/```(json)?/gi,'');let o=null;const tries=[()=>JSON.parse(txt),()=>JSON.parse(/\{[\s\S]*\}/.exec(txt)[0]),()=>JSON.parse(/\[[\s\S]*\]/.exec(txt)[0]),()=>txt.split(/\n/).filter(l=>/^\s*\{.*\}\s*,?\s*$/.test(l)).map(l=>JSON.parse(l.trim().replace(/,$/,'')))];
  for(const f of tries){try{o=f();if(o)break}catch(e){}}if(!o)return null;let a=Array.isArray(o)?o:(o.places||o.items||o.list||(o.name?[o]:null));if(!Array.isArray(a))return null;
  return a.filter(x=>x&&typeof x==='object').map(x=>{const n=String(x.name||x.title||x['장소명']||'').trim();if(!n)return null;const r={name:n};['q','area','fee','hours','opNote','dur','kids','tip','memo','url','phone'].forEach(k=>{if(x[k]!=null&&String(x[k]).trim())r[k]=String(x[k]).trim()});if(num(String(x.cost||'').replace(/[^\d.]/g,''))){r.cost=num(String(x.cost).replace(/[^\d.]/g,''));r.cur=/^[A-Z]{3}$/.test(x.cur||'')?x.cur:'KRW'}if(x.needRes===true||x.needRes==='true')r.needRes=true;if(Array.isArray(x.links)){const L=x.links.filter(l=>l&&/^https?:\/\//.test(l.u||'')).map(l=>({kind:LINK_KINDS.indexOf(l.kind)>=0?l.kind:'기타',u:String(l.u).trim()}));if(L.length)r.links=L}if(r.url&&!/^https?:\/\//.test(r.url))delete r.url;if(Array.isArray(x.photos)){const P={};x.photos.filter(ph=>ph&&/^https?:\/\//.test(ph.u||'')).slice(0,6).forEach((ph,i)=>{P[uid()]={u:String(ph.u).trim(),t:Date.now()+i,cr:'AI 수집'+(ph.season&&ph.season!=='모름'?' · '+ph.season:'')+(ph.page?' · '+ph.page:'')}});if(Object.keys(P).length)r.photos=P}if(x.address&&String(x.address).trim())r.addr=String(x.address).trim();
    r.type=PLACE_TYPES.indexOf(x.type)>=0?x.type:(/식당|카페|맛집|음식/.test(x.type||'')?'식당·카페':/숙/.test(x.type||'')?'숙소':'명소');const pr=Math.max(0,Math.min(3,Math.round(num(x.pri))));if(pr)r.pri=String(pr);
    if(num(x.lat)&&num(x.lng)&&Math.abs(+x.lat)<=90&&Math.abs(+x.lng)<=180){r.lat=+x.lat;r.lng=+x.lng}return r}).filter(Boolean)}
const NAME_RULES='\n[장소 이름 규칙 — 지도 저장·동선이 정확하려면 꼭 지켜 주세요]\n- 장소 이름(places.name·q, schedule·options의 place)에는 네이버지도·카카오맵에 등록된 정식 명칭(지점명 포함)만 쓰세요. 예: "한촌설렁탕 가평설악점", "국립유명산자연휴양림".\n- 활동·설명·괄호·인원수·박수·지역 덧붙임을 이름에 넣지 마세요. 잘못된 예: "서락막국수 설악", "단풍나무 2박", "데크로드 산책(입실 대기)", "가평양떼목장 4인".\n- 해외는 place·q에 현지 정식 명칭(영문 또는 현지어), name에 한국에서 통용되는 이름을 쓰세요.\n- 같은 장소는 일정·장소·후보 어디서나 글자 하나까지 같은 명칭으로 쓰세요(오타·표기 흔들림 금지: 서락/설악 등).\n- 일정 title은 "활동 — 정식 명칭" 형식으로 쓰세요(예: "점심 — 한촌설렁탕 가평설악점"). 장소 없는 활동(취침·짐 정리·휴식)은 place에 숙소의 정식 명칭을 쓰세요.\n- 메뉴·객실명·프로그램·주의사항 같은 세부 내용은 이름이 아니라 memo에 쓰세요. 숙소 안의 객실·시설(예: 단풍나무 객실, 데크로드)은 place를 시설 전체의 정식 명칭으로 하고 memo에 적으세요.\n- 정식 명칭을 확인하지 못하면 가장 가까운 확인된 명칭을 쓰고 memo에 "명칭 확인 필요"라고 적으세요. 도로명 주소(address)와 lat·lng(소수 6자리)는 확인된 경우에만 쓰세요.\n- area(지역)에는 "강원 홍천군 서면"처럼 행정 지역만 쓰고, 거리·이동시간·비교 메모는 memo에 쓰세요.\n';
const placePrompt=(q,t)=>LANG_RULES.trim()+'\n\n여행지: '+(t.dest||'')+' / 일행: 어른 2, 초등생 2.\n장소 "'+q+'"를 웹 검색으로 확인해 아래 JSON 하나만 출력하세요. 확인하지 못한 값은 빈 문자열로 두고 추측하지 마세요.\n{"name":"한국어 이름","q":"영문 또는 현지어 지도 검색어","type":"'+PLACE_TYPES.join('|')+' 중 하나","area":"지역","fee":"요금(어른/아이)","hours":"운영시간·휴무","dur":"권장 소요시간","kids":"아이 동반 정보(키·나이 제한, 시설)","memo":"한 줄 소개","url":"공식 사이트 URL","lat":0,"lng":0}';
async function aiPlace(q,t){
  const key=cleanKey(cfg.aiKey);if(!key)throw new Error('AI 키 미설정');if(key!==String(cfg.aiKey).trim())throw new Error('저장된 API 키에 한글·공백 같은 다른 글자가 섞여 있습니다. 설정에서 키를 다시 붙여넣어 주세요');if(key.indexOf('sk-ant-')!==0)throw new Error('API 키 형식이 아닙니다(sk-ant-로 시작해야 함). 설정에서 확인해 주세요');
  const prompt=placePrompt(q,t);
  const txt=await aiMsg(key,{model:cfg.aiModel||'claude-sonnet-5-5',max_tokens:8000,tools:[{type:'web_search_20250305',name:'web_search',max_uses:3}],messages:[{role:'user',content:prompt}]});
  const m=/\{[\s\S]*\}/.exec(txt);if(!m)throw new Error('AI 응답 해석 실패');
  const o=JSON.parse(m[0]);if(PLACE_TYPES.indexOf(o.type)<0)o.type='명소';return o;
}
const WMO=c=>c==null?['❔','-']:c===0?['☀️','맑음']:c<=2?['🌤️','구름 조금']:c===3?['☁️','흐림']:c<=48?['🌫️','안개']:c<=57?['🌦️','이슬비']:c<=67?['🌧️','비']:c<=77?['🌨️','눈']:c<=82?['🌧️','소나기']:c<=86?['🌨️','눈 소나기']:['⛈️','뇌우'];
function refreshData(){
  const jobs=[fxLatest().catch(()=>{})];const nt=upcoming()[0];
  upcoming().slice(0,3).forEach(t=>{if(t.lat&&t.lng){jobs.push(wxForecast(t.lat,t.lng).catch(()=>{}));if(t.start)jobs.push(wxPast(t.lat,t.lng,t.start,t.end).catch(()=>{}))}});
  if(nt)jobs.push(newsFetch(newsQ(nt)).catch(()=>{}));
  (S.prefs.fxFocus||[]).slice(0,4).forEach(c=>jobs.push(fxSeries(c,30).catch(()=>{})));
  Promise.all(jobs).then(()=>{renderTicker();if(ui.menu==='home'||ui.menu==='rate'||(ui.menu==='plan'&&sub()==='ov')||(ui.menu==='prep'&&sub()==='fx')||ui.menu==='go')render()});
}

/* ================= 티커 ================= */
function fxDelta(c){const s=cache['fxs_'+c+'_30']&&cache['fxs_'+c+'_30'].v;if(!s||s.length<2)return'';const a=s[Math.max(0,s.length-6)][1],b=s[s.length-1][1],p=(b-a)/a*100;return ' <span class="'+(p>=0?'up':'dn')+'">'+(p>=0?'▲':'▼')+Math.abs(p).toFixed(2)+'%</span>'}
function tickerItems(){
  const it=[],f=cache.fx&&cache.fx.v,td=today();
  (S.prefs.fxFocus||[]).forEach(c=>{const r=f&&f.rates[c];it.push(['fx','💱 '+FX_NAME[c]+' '+c+(fxUnit(c)>1?' '+fxUnit(c):'')+' <b>'+(r?(r*fxUnit(c)).toLocaleString('ko-KR',{maximumFractionDigits:2})+'원':'조회 중')+'</b>'+fxDelta(c)])});
  upcoming().slice(0,3).forEach(t=>{
    let w='';const fc=t.lat&&cache['wx_'+llk(t)];
    if(fc&&fc.v&&fc.v.daily){const dl=fc.v.daily,i=dl.time.indexOf(t.start>td?t.start:td);if(i>=0)w=' · 예보 '+WMO(dl.weather_code[i])[0]+' '+Math.round(dl.temperature_2m_min[i])+'~'+Math.round(dl.temperature_2m_max[i])+'℃'}
    const ps=t.lat&&t.start&&wxPastGet(t);
    if(ps&&ps.daily&&diffDays(td,t.start)>15)w+=' · 작년 같은 기간 '+Math.round(Math.min(...ps.daily.temperature_2m_min))+'~'+Math.round(Math.max(...ps.daily.temperature_2m_max))+'℃ 강수 '+Math.round(sum(ps.daily.precipitation_sum.map(num)))+'mm';
    it.push(['trip:'+t.id,'🧳 <b>'+esc(t.name)+'</b> '+tripStatus(t).txt+' ('+md(t.start)+'~'+md(t.end)+')'+w]);
  });
  const nt=upcoming()[0],nw=nt&&cache['nw_'+newsQ(nt)];
  if(nw&&nw.v)nw.v.slice(0,4).forEach(n=>it.push(['news:'+nt.id,'📰 '+esc(n.title)]));
  upcoming().slice(0,3).forEach(t=>{
    lst(t,'todos').filter(x=>!x.done&&x.due&&diffDays(td,x.due)<=14).forEach(x=>it.push(['todo:'+t.id,'<span class="al">⚠️ '+esc(x.title)+' '+dday(x.due)+'</span> · '+esc(t.name)]));
    const need=lst(t,'res').filter(r=>r.status==='예약필요').length;if(need)it.push(['res:'+t.id,'📌 '+esc(t.name)+' 예약 필요 <b>'+need+'건</b>']);
    const dl=t.start?diffDays(td,t.start):999;
    if(dl>=0&&dl<=7){const p=packList(t).filter(x=>x.st.inc&&!x.st.packed).length;if(p)it.push(['pack:'+t.id,'🎒 '+esc(t.name)+' 안 챙긴 준비물 <b>'+p+'개</b>'])}
    const fp=t.fxp||{},lr=liveRate(t.cur);if(num(fp.target)&&lr&&lr*fxUnit(t.cur)<=num(fp.target))it.push(['fxp:'+t.id,'<span class="al">🎯 '+t.cur+' 목표 환율 도달 ('+(lr*fxUnit(t.cur)).toFixed(2)+'원)</span>']);
  });
  Object.values(S.events).filter(e=>e.date>=td&&diffDays(td,e.date)<=14).sort((a,b)=>a.date.localeCompare(b.date)).forEach(e=>it.push(['home','🗓️ '+md(e.date)+' '+esc(e.title)+' '+dday(e.date)]));
  if(!isJ()){const a=it.find(x=>x[0]==='fx'),b=it.find(x=>x[0].indexOf('trip:')===0),c=it.find(x=>/^(todo|res|pack|fxp):/.test(x[0]));return [a,b,c].filter(Boolean)}
  return it;
}
let lastTick='';
function renderTicker(){
  if(cfg.tickOff){$('#tick').innerHTML='';lastTick='';setTop();return}
  const html=tickerItems().map(x=>'<span class="tk-it" data-go="'+x[0]+'">'+x[1]+'</span>').join('');
  if(html===lastTick)return;lastTick=html;
  $('#tick').innerHTML='<div class="ticker" id="tkb"><span class="tk-lab">LIVE</span><div class="tk-in"><div class="tk-track" id="tkt">'+(html||'<span class="tk-it">핵심 정보를 불러오는 중…</span>')+(html||'')+'</div></div></div>';
  requestAnimationFrame(()=>{const tr=$('#tkt');if(tr)tr.style.animationDuration=Math.max(20,tr.scrollWidth/2/55)+'s';setTop()});
}
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');
  if(go){const v=go.dataset.go.split(':');if(v[1]&&S.trips[v[1]]){cfg.cur=v[1];saveCfg()}
    const map={fx:['rate'],news:['plan','ov'],trip:['plan','ov'],todo:['prep',isJ()?'todo':'easy'],res:['prep','res'],pack:['prep',isJ()?'chk':'easy'],fxp:['prep',isJ()?'fx':'easy'],home:['home']}[v[0]];
    if(v[0]==='pack'&&v[1]){ui.packTrip=v[1];cfg.cur=v[1]}
    if(map){ui.menu=map[0];if(map[1])ui.sub[map[0]]=map[1];render();window.scrollTo(0,0)}return}
  if(e.target.closest('#tkb'))e.target.closest('#tkb').classList.toggle('paused');
},true);
function setTop(){const h=$('#top').offsetHeight;document.documentElement.style.setProperty('--toph',h+'px')}
window.addEventListener('resize',()=>{setTop();if(ui._w!==(window.innerWidth>=1024)){render()}});

/* ================= 폼 ================= */
function openForm(o){
  const fields=o.fields,v=o.v||{};
  const body=fields.map(fd=>{
    const val=v[fd.k]!=null?v[fd.k]:(fd.k==='cur'&&num(v.cost)?'KRW':fd.def!=null?fd.def:'');let inp;
    if(fd.type==='select')inp='<select name="'+fd.k+'">'+fd.opts.map(op=>{const a=Array.isArray(op)?op:[op,op];return '<option value="'+esc(a[0])+'"'+(String(a[0])===String(val)?' selected':'')+'>'+esc(a[1])+'</option>'}).join('')+'</select>';
    else if(fd.type==='textarea')inp='<textarea class="agrow" name="'+fd.k+'" rows="'+(fd.rows||3)+'" placeholder="'+esc(fd.ph||'')+'">'+esc(val)+'</textarea>';
    else if(fd.type==='rows'){const arr=asArr(val);const row=r=>'<div class="rw">'+fd.cols.map(c=>c.opts?'<select data-c="'+c.k+'">'+c.opts.map(op=>'<option'+(String(op)===String(r[c.k]||c.def||'')?' selected':'')+'>'+esc(op)+'</option>').join('')+'</select>':(c.file&&String(r[c.k]||'').startsWith('ph:')?'<input data-c="'+c.k+'" type="hidden" value="'+esc(r[c.k])+'"><span class="rwf">'+(phSrc(r[c.k].slice(3))?'<img src="'+phSrc(r[c.k].slice(3))+'">':'')+'📎 올린 파일</span>':'<input data-c="'+c.k+'" value="'+esc(r[c.k]||'')+'" placeholder="'+esc(c.ph||'')+'" autocomplete="off">')).join('')+'<button type="button" class="ib sm rwdel" title="빼기">✕</button></div>';
      inp='<div class="rows" data-k="'+fd.k+'" data-tpl="'+esc(row({}))+'">'+arr.map(row).join('')+'</div><div class="rwbar"><button type="button" class="btn ghost sm rwadd" data-k="'+fd.k+'">＋ '+esc(fd.add||'추가')+'</button>'+(fd.file?'<button type="button" class="btn ghost sm rwfile" data-k="'+fd.k+'">📷 이미지 파일 올리기</button>':'')+'</div>'}
    else if(fd.type==='money'){const mv=val===''||val==null?'':num(val).toLocaleString('ko-KR',{maximumFractionDigits:2});inp='<input name="'+fd.k+'" type="text" inputmode="decimal" class="money" value="'+esc(mv)+'" placeholder="'+esc(fd.ph||'')+'" autocomplete="off">'}
    else if(fd.type==='sec')return '<div class="fsec">'+esc(fd.label)+'</div>';
    else if(fd.type==='check')inp='<label class="chk"><input type="checkbox" name="'+fd.k+'"'+(val?' checked':'')+'> '+esc(fd.text||'')+'</label>';
    else inp='<input name="'+fd.k+'" type="'+(fd.type||'text')+'"'+(fd.type==='number'?' inputmode="decimal" step="any"':'')+' value="'+esc(val)+'" placeholder="'+esc(fd.ph||'')+'" autocomplete="off">';
    return '<div class="fld'+(fd.full||fd.type==='rows'||(fd.type==='textarea'&&!fd.half)?' full':'')+'"><label>'+esc(fd.label)+'</label>'+(o.wide?'<div class="fin">'+inp+'</div>':inp)+'</div>';
  }).join('');
  $('#modal').innerHTML='<div class="bg" id="mbg"><form class="sheet'+(o.wide?' wide2':'')+'" id="frm"><div class="sh-h"><b>'+esc(o.title)+'</b><button type="button" class="x" id="mx">✕</button></div><div class="sh-b">'+(o.top||'')+(o.wide?'<div class="fgrid">'+body+'</div>':body)+(o.note?'<div class="note">'+o.note+'</div>':'')+'</div><div class="hint" id="hint"></div><div class="sh-f">'+(o.onDel?'<button type="button" class="btn danger" id="mdel" style="flex:.5">'+(o.delLabel||'삭제')+'</button>':'')+(o.onOut?'<button type="button" class="btn ghost" id="mout" style="flex:.7">'+esc(o.outLabel||'빼기')+'</button>':'')+'<button type="button" class="btn ghost" id="mclose" style="flex:.5">닫기</button><button type="submit" class="btn">저장</button></div></form></div>';
  const frm=$('#frm');
  const read=()=>{const r={};fields.forEach(fd=>{if(fd.type==='rows'){const box=frm.querySelector('.rows[data-k="'+fd.k+'"]');r[fd.k]=[...box.querySelectorAll('.rw')].map(w=>{const o={};w.querySelectorAll('[data-c]').forEach(e=>o[e.dataset.c]=e.value.trim());return o}).filter(o=>o[fd.need||'u']);return}const el=frm.elements[fd.k];if(!el||fd.type==='sec')return;r[fd.k]=fd.type==='check'?el.checked:fd.type==='money'?el.value.replace(/[^\d.]/g,''):el.value.trim()});return r};
  frm.addEventListener('input',e=>{const el=e.target;if(!el.classList||!el.classList.contains('money'))return;const raw=el.value.replace(/[^\d.]/g,''),pos=el.value.length-el.selectionStart;if(!raw){el.value='';return}const [a,b]=raw.split('.');el.value=num(a).toLocaleString('ko-KR')+(b!=null?'.'+b:'');const np=Math.max(0,el.value.length-pos);try{el.setSelectionRange(np,np)}catch(err){}});
  frm.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const w=e.target.closest&&e.target.closest('.rows .rw');if(!w)return;e.preventDefault();const box=w.closest('.rows'),rws=[...box.querySelectorAll('.rw')];
    if(w===rws[rws.length-1]){box.insertAdjacentHTML('beforeend',box.dataset.tpl);const ins=box.lastElementChild.querySelector('input:not([type=hidden])');if(ins)ins.focus()}else{const ins=w.nextElementSibling&&w.nextElementSibling.querySelector('input:not([type=hidden])');if(ins)ins.focus()}});
  frm.addEventListener('click',e=>{const a=e.target.closest('.rwadd'),d=e.target.closest('.rwdel'),f=e.target.closest('.rwfile');
    if(a){const box=frm.querySelector('.rows[data-k="'+a.dataset.k+'"]');box.insertAdjacentHTML('beforeend',box.dataset.tpl);const ins=box.lastElementChild.querySelector('input');if(ins)ins.focus()}
    if(d)d.closest('.rw').remove();
    if(f){const box=frm.querySelector('.rows[data-k="'+f.dataset.k+'"]'),fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.onchange=async()=>{for(const file of [...fi.files]){try{const dd=await shrinkImg(file),k=uid();_ph[k]=dd;await idbSet(k,dd);const rf=phRef(k);if(rf)await rf.set(dd);box.insertAdjacentHTML('beforeend','<div class="rw"><input data-c="u" type="hidden" value="ph:'+k+'"><span class="rwf"><img src="'+dd+'">📎 '+esc(file.name)+'</span><button type="button" class="ib sm rwdel" title="빼기">✕</button></div>')}catch(err){toast(file.name+': 이미지를 읽지 못했습니다')}}};fi.click()}});
  const grow=el=>{el.style.height='auto';el.style.height=Math.min(el.scrollHeight+2,window.innerHeight*.6)+'px'};frm.querySelectorAll('textarea.agrow').forEach(grow);frm.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('textarea.agrow'))grow(e.target)});
  const upd=()=>{if(o.onInput)$('#hint').textContent=o.onInput(read())||''};
  frm.addEventListener('input',upd);frm.addEventListener('change',upd);upd();
  let dirty=false;const edit=!!(o.v&&o.v.id)&&!o.closeOnSave;frm.addEventListener('input',()=>{dirty=true});frm.addEventListener('change',()=>{dirty=true});
  const tryClose=()=>{if(dirty&&!confirm('저장하지 않은 변경이 있습니다. 닫을까요?'))return;closeModal()};frm._tryClose=tryClose;
  $('#mx').onclick=tryClose;$('#mclose').onclick=tryClose;
  $('#mbg').addEventListener('mousedown',e=>{if(e.target.id==='mbg')tryClose()});
  if(o.onDel)$('#mdel').onclick=()=>{if(confirm(o.delAsk||'삭제할까요?')){closeModal();o.onDel()}};if(o.onOut)$('#mout').onclick=()=>{closeModal();o.onOut()};
  frm.addEventListener('submit',e=>{e.preventDefault();const r=read();for(const fd of fields){if(fd.req&&!r[fd.k]){toast(fd.label+' 입력이 필요합니다');return}}if(o.validate){const m=o.validate(r);if(m){toast(m);return}}if(!edit){closeModal();o.onSave(r);return}o.onSave(r);dirty=false;if($('#frm')===frm)toast('저장했습니다 · 계속 수정하거나 닫기(Esc)')});
}
function openSheet(title,html,wide){
  $('#modal').innerHTML='<div class="bg" id="mbg"><div class="sheet'+(wide?' wide':'')+'"><div class="sh-h"><b>'+esc(title)+'</b><button class="x" data-act="closeModal">✕</button></div><div class="sh-b">'+html+'</div></div></div>';
  $('#mbg').addEventListener('mousedown',e=>{if(e.target.id==='mbg')closeModal()});
}
function closeModal(){$('#modal').innerHTML=''}
function saveItem(t,kind,obj){const id=obj.id||uid();put('trips/'+t.id+'/'+kind+'/'+id,Object.assign({},obj,{id,ts:obj.ts||Date.now()}))}
const whoOpts=t=>['공통'].concat(members(t));
const tripDefaultDate=t=>{const td=today();return(t.start&&t.end&&td>=t.start&&td<=t.end)?td:(t.start||td)};
const delBtn=(t,k,x)=>x.id?()=>put('trips/'+t.id+'/'+k+'/'+x.id,null):null;
const dayOpts=t=>[['','미지정']].concat(tripDays(t).map((d,i)=>[d,'D'+(i+1)+' '+md(d)]));

function todoForm(t,x){x=x||{};openForm({title:x.id?'할 일 수정':'할 일 추가',v:x,fields:[{k:'title',label:'할 일',req:1},{k:'due',label:'기한',type:'date'},{k:'who',label:'담당',type:'select',opts:whoOpts(t),def:'공통'},{k:'memo',label:'메모',type:'textarea'}],onSave:r=>saveItem(t,'todos',Object.assign({},x,r)),onDel:x.id?()=>{if(x.auto)put('trips/'+t.id+'/autoSkip/'+x.auto,true,true);put('trips/'+t.id+'/todos/'+x.id,null)}:null,note:x.auto?'🔗 예약·일정과 연결된 자동 할 일입니다. 삭제하면 다시 자동으로 만들지 않습니다.':''})}
/* ---- 같은 장소 연결: 가볼곳(places) · 일정(plan) · 지도 핀(pins) 중 한 곳을 고치면 나머지도 함께 바뀜 ----
   공통 항목: 이름(일정은 "점심 — 식당명"의 식당명 부분), 지도 검색어, 링크, 위치(좌표·주소). 요금·영업시간·꿀팁 등 상세는 가볼곳 한 곳에 두고 일정에서 보여 줌. */
const lnCore=s=>{s=String(s||'').trim();const m=s.split(/\s+[—–-]\s+/);return (m.length>1?m[m.length-1]:s).trim()};
const lnSetCore=(s,c)=>{s=String(s||'');const m=s.match(/^(.*\s+[—–-]\s+)[^—–-]*$/);return m?m[1]+c:c};
function lnPlace(t,kind,o){if(!o)return null;const P=t.places||{};if(kind==='places')return o;
  if(kind==='plan'&&(o.from||'').startsWith('place:')&&P[o.from.slice(6)])return P[o.from.slice(6)];if(kind==='pins'&&o.place&&P[o.place])return P[o.place];
  const c=lnCore(kind==='plan'?o.title:o.name);if(!c)return null;return lst(t,'places').find(x=>(x.name||'').trim()===c)||null}
function lnGroup(t,kind,o,old){const pl=lnPlace(t,kind,old||o),c=pl?(pl.name||'').trim():lnCore(kind==='plan'?(old||o).title:(old||o).name),q=pl?pl.q:(kind==='plan'?(old||o).place:(old||o).q);
  const hit=(cc,qq,link)=>link||(c&&cc===c);
  return{place:pl,core:c,plans:lst(t,'plan').filter(p=>hit(lnCore(p.title),p.place,pl&&p.from==='place:'+pl.id)),pins:lst(t,'pins').filter(p=>hit(lnCore(p.name),p.q,pl&&p.place===pl.id))}}
function lnSync(t,kind,old,nw){if(!old||!nw||!nw.id)return 0;const g=lnGroup(t,kind,nw,old),oc=kind==='places'?(old.name||'').trim():lnCore(kind==='plan'?old.title:old.name),nc=kind==='places'?(nw.name||'').trim():lnCore(kind==='plan'?nw.title:nw.name);
  const oq=kind==='plan'?old.place:old.q,nq=kind==='plan'?nw.place:nw.q,ll=hasLL(nw)&&(+nw.lat!==+old.lat||+nw.lng!==+old.lng),urlCh=(nw.url||'')!==(old.url||'');let n=0;
  const B='trips/'+t.id+'/',set=(k,id,f,v)=>{put(B+k+'/'+id+'/'+f,v==null||v===''?null:v,true)};
  const apply=(k,x,nameF,qF)=>{if(k===kind&&x.id===nw.id)return;let ch=0;const byId=k==='places'||(g.place&&((k==='plan'&&x.from==='place:'+g.place.id)||(k==='pins'&&x.place===g.place.id)));
    if(nc&&oc!==nc&&(byId||lnCore(x[nameF])===oc)){set(k,x.id,nameF,lnSetCore(x[nameF],nc));ch=1}
    if((nq||'')!==(oq||'')&&(!x[qF]||x[qF]===oq)){set(k,x.id,qF,nq);ch=1}
    if(urlCh&&k!=='pins'&&(!x.url||x.url===old.url)){set(k,x.id,'url',nw.url);ch=1}
    if(ll){set(k,x.id,'lat',+nw.lat);set(k,x.id,'lng',+nw.lng);if(nw.addr)set(k,x.id,'addr',nw.addr);ch=1}
    if(g.place&&k==='plan'&&x.from!=='place:'+g.place.id){set(k,x.id,'from','place:'+g.place.id);}
    if(g.place&&k==='pins'&&x.place!==g.place.id)set(k,x.id,'place',g.place.id);
    n+=ch};
  if(g.place)apply('places',g.place,'name','q');g.plans.forEach(x=>apply('plan',x,'title','place'));g.pins.forEach(x=>apply('pins',x,'name','q'));
  if(kind==='plan'&&g.place&&nw.from!=='place:'+g.place.id)set('plan',nw.id,'from','place:'+g.place.id);
  if(seOn(t))Object.values(ui.se.plan).forEach(p=>{if(lnCore(p.title)===oc&&nc&&oc!==nc)p.title=lnSetCore(p.title,nc);if((nq||'')!==(oq||'')&&p.place===oq)p.place=nq});
  if(n)toast('연결된 '+n+'곳(가볼곳·일정·지도 핀)도 함께 바꿨습니다');return n}
function lnInfo(t,x){if(!x||!x.id)return '';const pl=lnPlace(t,'plan',x);
  if(!pl){const c=lnCore(x.title).replace(/\s/g,''),w=lnCore(x.title).split(/\s+/)[0],sim=c.length<2?[]:lst(t,'places').filter(p=>{const n=(p.name||'').replace(/\s/g,'');return n&&(n.indexOf(c)>=0||c.indexOf(n)>=0||(w.length>=2&&(p.name||'').indexOf(w)===0))}).slice(0,4);
    return '<div class="notebox" style="font-size:12.5px;margin-bottom:8px">🔗 가볼곳과 연결되어 있지 않습니다. '+sim.map(p=>'<button type="button" class="btn ghost sm" data-act="lnLink" data-id="'+x.id+'" data-v="'+p.id+'">「'+esc(p.name)+'」과 연결</button>').join(' ')+' <button type="button" class="btn ghost sm" data-act="lnMake" data-id="'+x.id+'">가볼곳에 새로 등록해 연결</button><div class="note">연결하면 식당 이름·검색어·링크·위치를 어디서 고쳐도 함께 바뀝니다.</div></div>'}
  const info=[['가격',pl.fee],['영업',pl.hours],['소요',durShow(pl.dur)],['아이',pl.kids],['꿀팁',pl.tip]].filter(a=>a[1]);
  const cu=cardUse(t,pl);if(num(pl.cost))info.unshift(['예상 비용',cardCostTxt(t,pl)+' ('+cardCat(pl)+')']);
  return '<div class="notebox ok" style="font-size:12.5px;margin-bottom:8px">📇 장소 카드 <b>「'+esc(pl.name)+'」</b>의 정보를 씁니다 <button type="button" class="btn ghost sm" data-act="edit" data-k="places" data-id="'+pl.id+'">카드 수정</button>'+(info.length?'<div style="margin-top:4px">'+info.map(a=>'<b>'+a[0]+'</b> '+esc(a[1])).join(' · ')+'</div>':'')+(cu.txt?'<div style="margin-top:2px"><b>쓰인 곳</b> '+esc(cu.txt)+'</div>':'')+'<div class="note">장소명·주소·영업시간·요금·예상 비용은 카드 값을 그대로 씁니다. 아래 칸은 이 일정에서만 다르게 할 때만 적으세요(비용을 비우면 카드 값).</div></div>'}
/* 가볼곳 ↔ 일정·지도 핀 자동 연결: 이름이 조금 달라도(지역·지점명 포함/생략) 같은 장소면 연결해 두고, 가볼곳을 고치면 연결된 곳에 반영 */
function lnMatch(t,txt,q){const a=_nk(lnCore(txt)),b=_nk(msName(txt)),qq=_nk(q||'');if(!a&&!qq)return null;const ps=lst(t,'places').filter(x=>x.status!=='제외'&&!(x.parent&&(t.places||{})[x.parent]&&!_nk(txt).includes(_nk(x.name))));
  const eq=ps.find(x=>{const n=_nk(x.name),xq=_nk(x.q||'');return n===a||n===b||(qq&&(xq===qq||n===qq))});if(eq)return eq;
  /* 역·공항·터미널 이름은 그 이름이 들어간 호텔·식당(예: '하카타역'과 'OO호텔 하카타역 앞')과 같은 곳으로 보지 않는다 */
  const ST=/(역|공항|터미널)$/,stn=ST.test(a||b);
  const cand=ps.filter(x=>{const n=_nk(x.name),xq=_nk(x.q||'');if(stn!==ST.test(n))return false;const c=(s1,s2)=>s1.length>=4&&s2.length>=4&&(s1.indexOf(s2)>=0||s2.indexOf(s1)>=0);return c(n,b)||c(n,a)||(qq&&(c(xq,qq)||c(n,qq)))});
  return cand.length===1?cand[0]:null}
function lnAuto(t){let n=0;const B='trips/'+t.id+'/';
  lst(t,'pins').forEach(p=>{if(p.place&&(t.places||{})[p.place])return;const m=lnMatch(t,p.name,p.q);if(m){put(B+'pins/'+p.id+'/place',m.id,true);n++}});
  lst(t,'plan').forEach(p=>{if((p.from||'').startsWith('place:')&&(t.places||{})[p.from.slice(6)])return;const m=lnMatch(t,p.title,p.place);if(m){put(B+'plan/'+p.id+'/from','place:'+m.id,true);n++}});return n}
/* 가볼곳 기준으로 연결된 일정·핀의 검색어·위치를 맞춤(가볼곳에 위치가 없으면 검색어로 먼저 찾음) */
async function lnAlign(t,onlyId){lnAuto(t);t=S.trips[t.id]||t;const B='trips/'+t.id+'/';let fixed=0,geo=0;
  for(const x of lst(t,'places').filter(x=>!onlyId||x.id===onlyId)){const pins=lst(t,'pins').filter(p=>p.place===x.id),plans=lst(t,'plan').filter(p=>p.from==='place:'+x.id);if(!pins.length&&!plans.length)continue;
    let c=hasLL(x)&&!geoOut(t,x)?{lat:+x.lat,lng:+x.lng}:null;
    if(!c&&(x.q||x.name)){try{const g=await geocode(x.q||x.name,1,t);if(g[0]){c={lat:+(+g[0].lat).toFixed(6),lng:+(+g[0].lng).toFixed(6)};put(B+'places/'+x.id+'/lat',c.lat,true);put(B+'places/'+x.id+'/lng',c.lng,true);geo++}}catch(e){}}
    const q=x.q||x.name;
    pins.forEach(p=>{let ch=0;if(q&&p.q!==q){put(B+'pins/'+p.id+'/q',q,true);ch=1}if(c&&(!hasLL(p)||hav(c,p)>0.3)){put(B+'pins/'+p.id+'/lat',c.lat,true);put(B+'pins/'+p.id+'/lng',c.lng,true);ch=1}fixed+=ch});
    plans.forEach(p=>{let ch=0;if(q&&p.place!==q){put(B+'plan/'+p.id+'/place',q,true);ch=1}if(c&&hasLL(p)&&hav(c,p)>0.3){put(B+'plan/'+p.id+'/lat',c.lat,true);put(B+'plan/'+p.id+'/lng',c.lng,true);ch=1}fixed+=ch})}
  return{fixed,geo}}
function placeForm(t,x){x=x||{};const cu=x.id?cardUse(t,x):null;openForm({title:x.id?'장소 카드 수정':'장소 카드 추가',v:Object.assign({cat:cardCat(x)},x,{dur:durShow(cardDur(x)),photos2:photosToRows(x),links2:linksToRows(x)}),top:(x.src?'<div class="notebox ok" style="font-size:12.5px">'+esc(x.src)+' — 내용을 확인한 뒤 저장하세요.</div>':'')+(cu&&(cu.plans.length||cu.res.length)?'<div class="notebox" style="font-size:12.5px;margin-bottom:8px">📇 이 카드가 쓰인 곳 — 여기서 고치면 모두 같이 바뀝니다'+cu.plans.map(p=>{const v=pv(t,p);return '<div>📅 '+md(p.date||'')+' '+(p.time||'')+' '+esc(v.title)+(num(v.cost)?' · '+won(num(v.cost))+(v._cs==='line'?' (이 일정만)':''):'')+(p.ovr?' · 이름 따로':'')+'</div>'}).join('')+cu.res.map(r=>'<div>🔖 예약 '+esc(r.title)+' · '+esc(r.status||'')+(num(r.cost)?' · '+money(t,r.cost,r.cur):'')+'</div>').join('')+'</div>':'')+(x.id?'<div class="btns" style="margin:0 0 8px"><button type="button" class="btn ghost sm" data-act="cardMerge" data-v="'+x.id+'">🔗 같은 장소 카드와 합치기</button>'+(x.type!=='식당·카페'?'<button type="button" class="btn ghost sm" data-act="toMeal" data-v="'+x.id+'">🍽 이 안 식당으로 복사</button>':'')+'</div>':'')+(x.parent&&t.places&&t.places[x.parent]?'<div class="note" style="margin:-4px 0 8px">📍 <b>'+esc(t.places[x.parent].name)+'</b> 안에 있는 식당 (주소·위치는 그 장소와 같음)</div>':'')+(x.id&&(x.needRes||cu.res.length)?'<div class="notebox '+(cardResSt(t,x)&&cardResSt(t,x).k==='done'?'ok':'')+'" style="font-size:12.5px;margin-bottom:8px">🔖 예약 '+resBadge(t,x)+' <button type="button" class="btn sm" data-act="resFromCard" data-v="'+x.id+'">'+(cu.res.length?'예약 정보 수정':'예약 정보 입력')+'</button>'+(cu.res.length>1?' <button type="button" class="btn ghost sm" data-act="resFromCard" data-v="'+x.id+'" data-new="1">＋ 예약 하나 더</button>':'')+'<div class="note">예약번호·날짜·금액·결제 여부는 예약 정보에 적습니다. 예약 탭과 할 일에 같은 정보가 나옵니다.</div></div>':''),
  wide:1,fields:[{type:'sec',label:'기본'},{k:'name',label:'장소명',req:1},{k:'q',label:'지도 검색어',ph:'지도앱에서 찾을 이름 (해외는 영문·현지어 권장)'},{k:'type',label:'유형',type:'select',opts:PLACE_TYPES,def:'명소'},(t.model===2?{k:'status',label:'상태 (확정=일정 반영 시 자동)',type:'select',opts:x.status==='확정'?['확정','제외']:['후보','제외'],def:'후보'}:{k:'status',label:'상태',type:'select',opts:PLACE_ST,def:'후보'}),{k:'needRes',label:'예약',type:'check',text:'예약이 필요한 곳'},{k:'my',label:'내 우선순위 (카드의 ☆을 눌러도 됩니다)',type:'select',opts:[['0','-'],['1','★'],['2','★★'],['3','★★★']],def:'0'},
    {type:'sec',label:'예산·가격'},{k:'cost',label:'예상 비용',type:'money',ph:ovs(t)?'우리 가족 기준 금액 (통화는 아래) — 예산 반영':'우리 가족 기준 금액(원) — 일정·예산 반영'}].concat(ovs(t)?[{k:'cur',label:'예상 비용 통화',type:'select',opts:curOpts(t),def:t.cur}]:[]).concat([{k:'cat',label:'예산 분류',type:'select',opts:CATS},{k:'fee',label:'가격 정보',type:'textarea',rows:2,ph:'인원·시간·나이별 요금 (참고용) 예: 대인 12,000 / 소인 10,000'},{k:'feeMedia',label:'가격표',type:'rows',add:'가격표 링크 추가',file:1,cols:[{k:'u',ph:'가격표 이미지 주소나 페이지 링크(https://…)'}]},
    {type:'sec',label:'운영·위치'},{k:'hours',label:'영업·휴무',type:'textarea',rows:2,half:1},{k:'opNote',label:'여행 기간 운영',type:'textarea',rows:2,half:1,ph:'예: 1/1 휴관, 1/2 정상 운영'},{k:'dur',label:'예상 소요시간',ph:'예: 2시간 · 숙소는 1박/2박'},{k:'addr',label:'주소(도로명)'},{k:'area',label:'지역'},{k:'kids',label:'아이 정보',type:'textarea',rows:2,half:1},{k:'tip',label:'꿀팁',type:'textarea',rows:2,half:1,ph:'예: 대기표 먼저 뽑기'},
    {type:'sec',label:'링크·사진'},{k:'links2',label:'링크',type:'rows',add:'링크 더 추가',cols:[{k:'kind',opts:LINK_KINDS,def:'기타'},{k:'u',ph:'https://…'}]},{k:'photos2',label:'사진',type:'rows',add:'사진 링크 추가',file:1,cols:[{k:'u',ph:'사진 주소(https://…)'}]},
    {k:'memo',label:'메모',type:'textarea'}]).concat(x.lat&&!x.id?[{k:'pin',label:'지도',type:'check',text:'지도 핀으로도 저장',def:true}]:[]),
  onInput:r=>ovs(t)&&num(r.cost)&&r.cur&&r.cur!=='KRW'?'예상 비용 ≈ '+won(toKrw(t,r.cost,r.cur))+' (현재 환율)':'',
  onSave:r=>{const pin=r.pin;delete r.pin;if(!ovs(t))r.cur='KRW';{const ue=Object.assign({},x.userEd||{});PL_TRACK.forEach(k=>{if(!(k in r))return;const nz=v=>v==null||v===false||v==='false'?'':String(v),a=nz(r[k]),b=nz(x[k]);if(x.id?a!==b:(!x.src&&a))ue[k]=Date.now()});if(Object.keys(ue).length)r.userEd=ue}r.photos=rowsToPhotos(x,r.photos2);delete r.photos2;r.photo=null;{const L=r.links2||[];delete r.links2;const hp=L.find(l=>l.kind==='홈페이지');r.url=hp?hp.u:'';r.links=L.filter(l=>l!==hp)}if(x.id)lnAuto(t);const o=Object.assign({},x,r);delete o.src;const id=o.id||uid();o.id=id;if(x.id&&((o.q||'')!==(x.q||'')||o.name!==x.name)&&!(+o.lat!==+x.lat)){delete o.lat;delete o.lng}saveItem(t,'places',o);if(x.id){lnSync(t,'places',x,o);setTimeout(()=>lnAlign(S.trips[t.id],id).then(r=>{if(r.fixed)toast('연결된 일정·지도 핀 '+r.fixed+'곳을 새 정보로 맞췄습니다');render()}),300)}if(pin&&x.lat){const pid=uid();put('trips/'+t.id+'/pins/'+pid,{id:pid,name:r.name,q:r.q||r.name,place:id,lat:x.lat,lng:x.lng,day:'',ord:99,ts:Date.now()})}},onDel:delBtn(t,'places',x)})}
function resForm(t,x){x=x||{};openForm({title:x.id?'예약 수정':'예약 추가',v:x,
  fields:[{k:'type',label:'종류',type:'select',opts:RES_TYPES,def:'숙박'},{k:'title',label:'예약명',req:1}].concat(lst(t,'places').length?[{k:'card',label:'연결할 장소 카드',type:'select',opts:[['','(연결 안 함)']].concat(lst(t,'places').filter(c=>c.status!=='제외'||c.id===x.card).sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(c=>[c.id,c.name]))}]:[]).concat([{k:'date',label:'일자(체크인·출발)',type:'date',def:t.start||''},{k:'time',label:'시간(체크인·출발)',type:'time'},{k:'end',label:'종료일(체크아웃·반납)',type:'date'},{k:'endTime',label:'종료 시간(체크아웃·반납)',type:'time'},{k:'status',label:'예약 상태',type:'select',opts:RES_ST,def:'예약필요'},{k:'conf',label:'예약·확인번호'},{k:'cost',label:'금액',type:'money'},{k:'cur',label:'통화',type:'select',opts:curOpts(t),def:'KRW'},{k:'paid',label:'결제',type:'check',text:'결제 완료'},{k:'url',label:'링크',type:'url'},{k:'memo',label:'메모',type:'textarea'}]),
  onInput:r=>{const c=r.card&&(t.places||{})[r.card],io=r.type==='숙박'?inOut(c):{};const h=io.in||io.out?'🏨 카드 기준 입실 '+(io.in||'?')+' / 퇴실 '+(io.out||'?')+' — 시간을 비우면 카드 기준을 쓰고, 적으면 우리 시간을 씁니다'+(r.time&&io.in&&r.time<io.in?' · ⚠ 얼리 체크인 확인':'')+(r.endTime&&io.out&&r.endTime>io.out?' · ⚠ 레이트 체크아웃 확인':''):'';const m=!num(r.cost)?'':(r.cur&&r.cur!=='KRW')?'≈ '+won(toKrw(t,r.cost,r.cur))+' (현재 환율 기준)':(locOf(t,r.cost)?'≈ '+locOf(t,r.cost):'');return [h,m].filter(Boolean).join(' · ')},
  onSave:r=>{if(!r.card)delete r.card;const o=Object.assign({},x,r);if(!r.card)delete o.card;saveItem(t,'res',o);if(o.card&&t.places&&t.places[o.card]&&!t.places[o.card].needRes)put('trips/'+t.id+'/places/'+o.card+'/needRes',true,true)},onDel:delBtn(t,'res',x)})}
function planForm(t,x){x=x||{};openForm({title:x.id?'일정 수정':'일정 추가',v:Object.assign({date:ui.day||tripDefaultDate(t)},x),top:seOn(t)?'':lnInfo(t,x),
  fields:[{k:'title',label:'일정',req:1},{k:'date',label:'날짜',type:'date',req:1},{k:'time',label:'시작 시간',type:'time'},{k:'etime',label:'종료 시간 (비우면 다음 일정 시작까지)',type:'time'},{k:'dur',label:'소요 시간 — 이 일정에만 적용'+(cardOf(t,x)&&cardOf(t,x).dur?' (비우면 장소 카드 값 「'+cardOf(t,x).dur+'」)':' (비우면 기본값)'),ph:'예: 30(분), 1시간 30분'},{k:'place',label:'장소(지도 검색용)'},{k:'cost',label:(cardOf(t,x)&&num(cardOf(t,x).cost)?'예상 비용(원) — 비우면 카드 값 '+cardCostTxt(t,cardOf(t,x)):'예상 비용(원)'),type:'money'},{k:'cat',label:'비용 분류',type:'select',opts:CATS,def:cardOf(t,x)?cardCat(cardOf(t,x)):'입장·체험'},{k:'dupOff',label:'예약과 중복',type:'check',text:'예약과 별개 비용으로 따로 계산 (체크 안 하면 같은 날·같은 분류 예약과 겹치는 비용은 한 번만 셈)'},{k:'chk',label:'체크할 내용',ph:'예: 정글버스 예약 확인, 물때 확인'},{k:'pick',label:'오늘의 PICK',type:'check',text:'이 날 꼭 할 것으로 표시 (가이드북에 사진과 함께 강조)'},{k:'photo',label:'사진 링크 (선택)',type:'url'},{k:'url',label:'링크',type:'url'},{k:'memo',label:'메모',type:'textarea'}],
  onInput:r=>locOf(t,r.cost)?'≈ '+locOf(t,r.cost)+' (현지 통화 환산)':'',
  onSave:r=>{ui.day=r.date;{const cd=cardOf(t,x);if(cd){const cv=String(r.cost==null?'':r.cost).trim();if(cv===''||num(cv)===cardCostKrw(t,cd)){r.cost='';r.costOwn=null}else r.costOwn=1}}if(seOn(t))seSet(Object.assign({},x,r));else{const o=Object.assign({},x,r),card=x.id&&lnPlace(t,'plan',x),chg=x.id&&card&&(lnCore(o.title)!==lnCore(x.title)||(o.place||'')!==(x.place||''));
  if(chg&&!confirm('가볼곳 카드 「'+card.name+'」의 정보도 함께 바꿀까요?\n\n[확인] 카드를 고쳐서 이 장소가 쓰인 모든 곳(다른 날 일정·후보·지도)에 반영\n[취소] 이 일정에서만 바꾸기(카드는 그대로)')){o.ovr=1;saveItem(t,'plan',o);toast('이 일정에서만 바꿨습니다');return}
  if(chg)delete o.ovr;saveItem(t,'plan',o);if(x.id)lnSync(t,'plan',x,o)}},onDel:seOn(t)?(x.id?()=>{delete ui.se.plan[x.id];seMark()}:null):delBtn(t,'plan',x),delLabel:'완전 삭제',delAsk:'이 일정을 완전히 삭제할까요? 되돌릴 수 없습니다.\n(가볼곳·일정 후보에 있는 같은 장소는 그대로 남습니다)',onOut:x.id&&!seOn(t)?()=>planOut(t,x.id):null,outLabel:'일정에서 빼기'})}
function planOut(t,id){const x=(t.plan||{})[id];if(!x)return;put('trips/'+t.id+'/planOut/'+id,Object.assign({},x,{outAt:Date.now()}),true);put('trips/'+t.id+'/plan/'+id,null);toast('일정에서 뺐습니다 · 아래 "빠진 일정"에서 다시 넣을 수 있습니다')}
function expForm(t,x){
  x=x||{};const last=cfg.last||{};const local=t.cur&&t.cur!=='KRW';const ms=members(t);
  const base=Object.assign({date:tripDefaultDate(t),cat:last.cat||'식비',cur:local?t.cur:'KRW',payer:last.payer||ms[0]||'',method:last.method||(local?'트래블카드':'카드'),rate:tripRate(t)?(Math.round(tripRate(t)*1e4)/1e4):''},x);
  Object.keys(base).forEach(k=>{if(base[k]===undefined)delete base[k]});if(!base.cur)base.cur=local?t.cur:'KRW';
  openForm({title:x.id?'지출 수정':'지출 기록'+(x.planTitle?' — '+x.planTitle:''),v:base,
    fields:[{k:'amount',label:'금액',type:'number',req:1},{k:'cur',label:'통화',type:'select',opts:curOpts(t)},{k:'title',label:'내용'},{k:'cat',label:'분류',type:'select',opts:CATS},{k:'date',label:'날짜',type:'date',req:1},{k:'payer',label:'결제자',type:'select',opts:ms.length?ms:['']},{k:'method',label:'결제수단',type:'select',opts:METHODS},{k:'rate',label:'적용 환율(현지 1단위 = 원)',type:'number'},{k:'memo',label:'메모'}],
    onInput:r=>(!r.amount)?'':r.cur==='KRW'?(locOf(t,r.amount)?'≈ '+locOf(t,r.amount):''):num(r.rate)?'≈ '+won(num(r.amount)*num(r.rate)):'환율을 입력하면 원화 환산됩니다',
    validate:r=>num(r.amount)<=0?'금액을 확인하세요':(r.cur!=='KRW'&&!num(r.rate)?'환율을 입력하세요':''),
    onSave:r=>{cfg.last={cat:r.cat,payer:r.payer,method:r.method};saveCfg();const o=Object.assign({},x,r);delete o.planTitle;if(r.cur==='KRW')o.rate='';saveItem(t,'exp',o)},onDel:delBtn(t,'exp',x)});
}
function depForm(t,x){x=x||{};openForm({title:x.id?'저축 수정':'저축 기록',v:Object.assign({date:today()},x),fields:[{k:'amt',label:'금액(원)',type:'number',req:1},{k:'date',label:'날짜',type:'date',req:1},{k:'who',label:'누가',type:'select',opts:whoOpts(t)},{k:'memo',label:'메모'}],onSave:r=>saveItem(t,'deps',Object.assign({},x,r)),onDel:delBtn(t,'deps',x)})}
function fxbForm(t,x){
  x=x||{};const lr=liveRate(t.cur),u=fxUnit(t.cur);
  openForm({title:x.id?'환전 수정':'환전 기록',v:Object.assign({date:today(),how:'트래블카드'},x),
    fields:[{k:'amt',label:'받은 외화 ('+t.cur+')',type:'number',req:1},{k:'krw',label:'지불한 원화(수수료 포함)',type:'number',req:1},{k:'how',label:'방식',type:'select',opts:['트래블카드','현찰(은행 앱)','현찰(공항)','현지 ATM','현지 환전소','기타']},{k:'date',label:'날짜',type:'date',req:1},{k:'where',label:'환전처·카드명'},{k:'memo',label:'메모'}],
    onInput:r=>{if(!num(r.amt)||!num(r.krw))return lr?'현재 환율 '+(lr*u).toFixed(2)+'원/'+u+t.cur:'';const rr=num(r.krw)/num(r.amt);return '적용 환율 '+(rr*u).toFixed(2)+'원'+(lr?' · 현재 대비 '+((rr/lr-1)*100).toFixed(2)+'%':'')},
    onSave:r=>saveItem(t,'fxb',Object.assign({},x,r,{cur:t.cur})),onDel:delBtn(t,'fxb',x)});
}
function pinForm(t,x){x=x||{};openForm({title:x.id?'핀 수정':'핀 저장',v:x,fields:[{k:'name',label:'이름',req:1},{k:'day',label:'방문일(동선)',type:'select',opts:dayOpts(t)},{k:'ord',label:'순서(숫자)',type:'number'},{k:'memo',label:'메모'}],note:x.lat?'좌표 '+(+x.lat).toFixed(5)+', '+(+x.lng).toFixed(5):'',onSave:r=>{if(r.ord==='')r.ord=lst(t,'pins').filter(p=>p.day===r.day).length+1;const o=Object.assign({},x,r);saveItem(t,'pins',o);if(x.id)lnSync(t,'pins',x,o)},onDel:delBtn(t,'pins',x)})}
function eventForm(x){x=x||{};openForm({title:x.id?'일정 수정':'우리 일정 추가',v:Object.assign({date:ui.calPick||today(),kind:'우리 일정'},x),fields:[{k:'title',label:'제목',req:1},{k:'date',label:'시작일',type:'date',req:1},{k:'end',label:'종료일',type:'date'},{k:'kind',label:'구분',type:'select',opts:['우리 일정','휴가·연차','기념일','마감·체크','기타']},{k:'memo',label:'메모'}],validate:r=>r.end&&r.end<r.date?'종료일이 시작일보다 빠릅니다':'',onSave:r=>{const id=x.id||uid();put('events/'+id,Object.assign({},x,r,{id}))},onDel:x.id?()=>put('events/'+x.id,null):null})}
const FORMS={todos:todoForm,places:placeForm,res:resForm,plan:planForm,exp:expForm,deps:depForm,fxb:fxbForm,pins:pinForm,phrases:phraseForm,notes:noteForm,shop:shopForm};
function tripForm(t){
  const isNew=!t;t=t||{};
  openForm({title:isNew?'새 여행':'여행 정보',v:Object.assign({members:'',cur:'KRW'},t),
    fields:[{k:'name',label:'여행 이름',req:1},{k:'dest',label:'여행지 (날씨·지도는 여기로 자동 검색)'},{k:'start',label:'출발일',type:'date'},{k:'end',label:'귀국일',type:'date'},{k:'cur',label:'현지 통화',type:'select',opts:CURS},{k:'members',label:'함께 가는 사람 (선택, 쉼표로 구분)'}].concat(isJ()?[{k:'rate',label:'기본 환율 (선택, 비우면 실시간)',type:'number'},{k:'miles',label:'항공·마일리지 메모 (선택)'},{k:'wxnote',label:'날씨·시기 메모 (선택)'},{k:'newsq',label:'뉴스 키워드 (선택, 비우면 자동)'}]:[]),
    validate:r=>(r.start&&r.end&&r.end<r.start)?'귀국일이 출발일보다 빠릅니다':'',
    onSave:async r=>{
      let id=t.id;r.scope=(!r.cur||r.cur==='KRW')?'국내':'해외';
      if(isNew){id=uid();cfg.cur=id;saveCfg();put('trips/'+id,Object.assign({id,ts:Date.now(),color:TRIP_COLORS[trips().length%TRIP_COLORS.length]},r))}
      else{Object.keys(r).forEach(k=>put('trips/'+id+'/'+k,r[k],true));render()}
      if(r.dest&&(isNew||!t.lat||r.dest!==t.dest)){try{const g=await geocode(r.dest,1,{scope:r.scope||t.scope||'국내'});if(g[0]){put('trips/'+id+'/lat',g[0].lat,true);put('trips/'+id+'/lng',g[0].lng);refreshData()}}catch(e){}}
    }});
}

/* ================= 준비물 ================= */
function packList(t){
  const pk=t.pk||{},sc=t.scope||'해외';
  const items=Object.values(S.master||{}).filter(m=>m.scope==='공통'||m.scope===sc).map(m=>Object.assign({src:'m'},m)).concat(lst(t,'pkx').map(x=>Object.assign({src:'x'},x)));
  return items.map(i=>({i,st:pk[i.id]||{}})).sort((a,b)=>(a.i.ord||0)-(b.i.ord||0));
}

/* ================= 공통 화면 요소 ================= */
const sub=()=>{const s=SUBSF()[ui.menu];if(!s)return null;const v=ui.sub[ui.menu];return s.some(x=>x[0]===v)?v:(ui.menu==='explore'?'ai':s[0][0])};
const subtabs=()=>{const s=SUBSF()[ui.menu];if(!s)return'';const c=sub();return '<div class="subtabs">'+s.map(x=>'<button class="'+(x[0]===c?'on':'')+'" data-act="sub" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'};
const empty=(msg,btn,act)=>'<div class="empty">'+msg+(btn?'<br><br><button class="btn" data-act="'+(act||'add')+'">'+btn+'</button>':'')+'</div>';
const prog=(a,b,over)=>b?'<div class="bar'+(over?' over':'')+'"><i style="width:'+Math.min(100,Math.max(0,a/b*100))+'%"></i></div>':'';
const noTrip=()=>IS_DALA?'<div class="empty">🧳<br>이 기기에는 아직 DALA 가족 데이터가 없습니다<br><br><button class="btn" data-act="importJson">백업 파일(JSON) 가져오기</button> <button class="btn ghost" data-act="settings">부부 공유 연결</button> <button class="btn ghost" data-act="newTrip">새 여행 만들기</button><div class="note" style="margin-top:10px">다른 기기에서 설정 → 백업 → JSON 내보내기로 받은 파일을 가져오거나, 공유 코드로 연결하세요.</div></div>':'<div class="empty">🧳<br>여행을 먼저 만들어 주세요<br><br><button class="btn" data-act="ntAI">✨ AI로 계획 세우기</button> <button class="btn ghost" data-act="ntManual">직접 만들기</button> <button class="btn ghost" data-act="loadSample">샘플 3개 여행 불러오기</button></div>';
const tripHead=t=>'<h2 class="pt"><span style="width:10px;height:10px;border-radius:50%;background:'+tColor(t)+';display:inline-block"></span>'+esc(t.name)+(t.src==='ai'?' <span class="chip">🤖 AI 계획</span>':'')+' <small>'+(t.start?md(t.start)+' ~ '+md(t.end)+' · '+tripStatus(t).txt:'날짜 미설정')+' · '+(t.scope||'')+'</small></h2>';
const TEDIT='<button class="tedit" data-act="tripEdit" title="여행 이름·순서·삭제·휴지통">✏️ 여행 편집</button>';
const tripChips=(cur,act,cls)=>'<div class="tbw '+(cls||'')+'"><div class="tripbar">'+tripsBy().map(g=>'<span class="tbsc">'+g[0]+'</span>'+g[1].map(x=>'<button class="'+(cur&&x.id===cur.id?'on':'')+'" data-act="'+act+'" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+'</button>').join('')).join('')+'<button data-act="newTrip">＋ 새 여행</button></div>'+TEDIT+'</div>';
const addBar=(label,act,extra)=>'<div class="btns" style="margin:0 0 10px">'+'<button class="btn" data-act="'+act+'">＋ '+label+'</button>'+(extra||'')+'</div>';

/* ---- 달력 ---- */
function calHtml(y,m,opt){
  opt=opt||{};const first=new Date(y,m,1),start=addDays(ymd(first),-first.getDay()),td=today();const evs=Object.values(S.events),vEnd=addDays(start,41),ts=homeTrips().filter(t=>t.start&&t.start<=vEnd&&t.end>=start);
  let h='<div class="cal">'+DOW.map((w,i)=>'<div class="w" style="color:'+(i===0?'var(--hol)':i===6?'var(--sat)':'')+'">'+w+'</div>').join('');
  for(let i=0;i<42;i++){
    const d=addDays(start,i),dt=parseD(d);if(i>=35&&dt.getMonth()!==m)break;
    const hn=HOL[d];let cls='d'+(dt.getMonth()!==m?' o':'')+(dt.getDay()===0?' su':'')+(dt.getDay()===6?' sa':'')+(hn?' h':'')+(d===td?' today':'');
    if(opt.mile){const MW=(S.mileplan||{}).win||[],MPK=(S.mileplan||{}).peak||[];if(MW.some(w=>d>=w[0]&&d<=w[1]))cls+=' mw';else if(MPK.some(w=>d>=w[0]&&d<=w[1]))cls+=' mp'}
    let inner='<span class="n">'+dt.getDate()+'</span>';
    const on=ts.map(t=>t.start<=d&&t.end>=d),last=on.lastIndexOf(true);
    for(let k=0;k<=last;k++){const t=ts[k];if(!on[k]){inner+='<span class="tb sp"></span>';continue}const s0=d===t.start,e0=d===t.end,ws=dt.getDay()===0,we=dt.getDay()===6;inner+='<span class="tb'+(s0?' s':'')+(e0?' e':'')+(ws&&!s0?' ws':'')+(we&&!e0?' we':'')+'" style="background:'+tColor(t)+'" title="'+esc(t.name)+'">'+(s0||ws?esc(t.name):'')+'</span>'}
    if(hn)inner+='<span class="hn">'+esc(hn)+'</span>';
    evs.filter(e=>e.date<=d&&(e.end||e.date)>=d).forEach(e=>inner+='<span class="ev"'+(e.kind==='휴가·연차'?' style="background:#fee2e2;color:#991b1b"':e.kind==='마감·체크'?' style="background:#ffedd5;color:#9a3412"':'')+'>'+esc(e.title)+'</span>');
    h+='<div class="'+cls+'" data-act="calDay" data-v="'+d+'">'+inner+'</div>';
  }
  return h+'</div>';
}
function yearAhead(){const n=new Date(),td=today();let h='';
  for(let k=1;k<=12;k++){const f=new Date(n.getFullYear(),n.getMonth()+k,1),y=f.getFullYear(),m=f.getMonth(),st=f.getDay(),dn=new Date(y,m+1,0).getDate();let g='';for(let q=0;q<st;q++)g+='<i></i>';
    for(let d=1;d<=dn;d++){const ds=y+'-'+pad(m+1)+'-'+pad(d),w=(st+d-1)%7,hn=HOL[ds],tr=homeTrips().find(t=>t.start&&t.start<=ds&&t.end>=ds),ev=Object.values(S.events||{}).some(e=>e.date<=ds&&(e.end||e.date)>=ds);g+='<i class="'+(hn?'h':w===0?'su':w===6?'sa':'')+(ev?' ev':'')+'" data-act="calDay" data-v="'+ds+'" title="'+esc([hn,tr&&tr.name].filter(Boolean).join(' · '))+'"'+(tr?' style="box-shadow:inset 0 -3px 0 '+tColor(tr)+'"':'')+'>'+d+'</i>'}
    const hs=Object.keys(HOL).filter(d=>d.slice(0,7)===y+'-'+pad(m+1)),trs=homeTrips().filter(t=>t.start&&t.start.slice(0,7)<=y+'-'+pad(m+1)&&t.end.slice(0,7)>=y+'-'+pad(m+1));
    h+='<div class="ym"><b>'+(m===0||k===1?y+'. ':'')+(m+1)+'월</b><div class="yg">'+'일월화수목금토'.split('').map((x,q)=>'<i class="w'+(q===0?' su':q===6?' sa':'')+'">'+x+'</i>').join('')+g+'</div><div class="yh">'+trs.map(t=>'<span style="color:'+tColor(t)+'">●</span>'+esc(t.name)).join(' ')+(trs.length&&hs.length?' · ':'')+(hs.length?hs.map(d=>parseD(d).getDate()+' '+HOL[d]).join(' · '):(trs.length?'':'&nbsp;'))+'</div></div>'}
  return '<div class="card"><h3>📆 앞으로 1년 <span class="note">공휴일·여행 기간을 한눈에 · 날짜를 누르면 그날 일정을 추가합니다</span></h3><div class="ycal y6">'+h+'</div></div>'}
function calCard(opt){
  opt=opt||{};const K=opt.mile?'m':'';const n=new Date();
  if(ui[K+'calY']==null){ui[K+'calY']=opt.mile&&n.getFullYear()<2027?2027:n.getFullYear();ui[K+'calM']=opt.mile&&n.getFullYear()<2027?3:n.getMonth()}
  const y=ui[K+'calY'],m=ui[K+'calM'],mm=y+'-'+pad(m+1);
  const hols=Object.keys(HOL).filter(d=>d.slice(0,7)===mm).map(d=>'<span class="chip bad">'+md(d)+' '+HOL[d]+'</span>').join('');
  const evl=Object.values(S.events).filter(e=>(e.date.slice(0,7)<=mm&&(e.end||e.date).slice(0,7)>=mm)).sort((a,b)=>a.date.localeCompare(b.date));
  const tl=homeTrips().filter(t=>t.start&&t.start.slice(0,7)<=mm&&t.end.slice(0,7)>=mm);
  return '<div class="card"><div class="calh"><button class="ib" data-act="calMove" data-k="'+K+'" data-v="-1">◀</button><b>'+y+'년 '+(m+1)+'월</b><button class="btn ghost sm" data-act="calToday" data-k="'+K+'">오늘</button><button class="ib" data-act="calMove" data-k="'+K+'" data-v="1">▶</button></div>'+calHtml(y,m,opt)+
   '<div class="legend"><span><i style="background:var(--hol)"></i>공휴일·일요일</span>'+homeTrips().slice(0,8).map(t=>'<span><i style="background:'+tColor(t)+'"></i>'+esc(t.name)+'</span>').join('')+(opt.mile?'<span><i style="background:var(--ac)"></i>마일 평수기 확인(금~월)</span><span><i style="background:#a855f7"></i>성수기·마일 불가</span>':'')+'</div>'+
   (opt.home?'':'<div style="margin-top:10px">'+(hols||'<span class="note">이 달 공휴일 없음</span>')+'</div>')+
   (!opt.mile&&!opt.home&&(evl.length||tl.length)?'<div style="margin-top:8px">'+tl.map(t=>'<div class="row" data-act="openTrip" data-v="'+t.id+'"><span class="chip" style="background:'+tColor(t)+';color:#fff">여행</span><div class="grow"><div class="ti">'+esc(t.name)+'</div><div class="sub">'+md(t.start)+' ~ '+md(t.end)+'</div></div></div>').join('')+evl.map(e=>'<div class="row" data-act="editEvent" data-v="'+e.id+'"><span class="chip">'+esc(e.kind||'일정')+'</span><div class="grow"><div class="ti">'+esc(e.title)+'</div><div class="sub">'+md(e.date)+(e.end&&e.end!==e.date?' ~ '+md(e.end):'')+' '+dday(e.date)+(e.memo?' · '+esc(e.memo):'')+'</div></div></div>').join('')+'</div>':'')+
   (opt.mile||opt.home?'':'<div class="btns"><button class="btn ghost sm" data-act="addEvent">＋ 우리 일정 추가</button></div>')+'<div class="note" style="margin-top:6px">공휴일: 2026·2027 법정공휴일(2027은 월력요항 보도 기준), 임시공휴일 미반영</div></div>';
}

/* ---- 홈 ---- */
function homeTripSum(t){const days=tripDays(t);let h='',g='';
  h+='<div class="card"><h3>📅 한눈에 보는 일정 <span class="note">'+esc(t.name)+'</span><button class="btn ghost sm" data-act="openTrip" data-v="'+t.id+'" style="margin-left:auto">자세히</button></h3>'+(days.length?'<div class="hsum" style="grid-template-columns:repeat('+Math.min(days.length,7)+',minmax(120px,1fr))">'+days.slice(0,14).map((d,i)=>{const its=dayItems(t,d);return '<div class="hsd"><b style="color:'+DAY_COLORS[i%8]+'">D'+(i+1)+' '+md(d)+'</b>'+(its.length?its.slice(0,8).map(x=>'<div class="hsi"><span>'+(x.time||'')+'</span>'+esc(lnCore(x.title).slice(0,16))+'</div>').join('')+(its.length>8?'<div class="note">+'+(its.length-8)+'개</div>':''):'<div class="note">비어 있음</div>')+'</div>'}).join('')+'</div>':'<div class="note">여행 날짜가 아직 없습니다.</div>')+'</div>';
  const res=lst(t,'res').filter(r=>r.status!=='취소'),plan=planV(t).filter(p=>num(p.cost)),b=budgetSum(t);
  const rows=CATS.map(c=>{const rv=res.filter(r=>(RES_CAT[r.type]||'기타')===c).reduce((a,r)=>a+toKrw(t,r.cost,r.cur,r.rate),0),pv=plan.filter(p=>(p.cat||'입장·체험')===c).reduce((a,p)=>a+(dupRes(t,p)?0:num(p.cost)),0);return [c,rv+pv]}).filter(r=>r[1]>0),est=sum(rows.map(r=>r[1]));
  g+='<div class="card"><h3>💰 예상 금액</h3><div class="hmon"><div><span class="note">일정·예약 기준 예상</span><b>'+won(est)+'</b></div><div><span class="note">세운 예산</span><b>'+(b.budget?won(b.budget):'—')+'</b></div><div><span class="note">지금까지 지출</span><b>'+won(b.spent)+'</b></div></div>'+(rows.length?'<div class="hbar">'+rows.map(r=>'<div class="srow"><span>'+r[0]+'</span><span><b style="color:var(--tx)">'+won(r[1])+'</b> <small class="note">'+Math.round(r[1]/est*100)+'%</small></span></div>').join('')+'</div>':'<div class="note">일정·예약에 금액을 넣으면 분류별로 보입니다.</div>')+(b.budget&&est>b.budget?'<div class="chip warn" style="margin-top:6px">예산보다 '+won(est-b.budget)+' 많음</div>':'')+'</div>';
  return [h,g]}
function viewHome(){
  const up=upcoming();
  let h='';
  h+=sampleBanner()+homeStageCards()+homeCta();
  if(!trips().length)return h+noTrip()+calCard();
  const f=ui.homeF||[],sel=homeTrips(),upS=up.filter(t=>sel.indexOf(t)>=0);
  h+='<div class="tbw"><div class="tripbar"><button class="'+(f.length?'':'on')+'" data-act="homeF" data-v="">전체 보기</button>'+tripsBy().map(g=>'<span class="tbsc">'+g[0]+'</span>'+g[1].map(x=>'<button class="'+(f.indexOf(x.id)>=0?'on':'')+'" data-act="homeF" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+'</button>').join('')).join('')+'<button data-act="newTrip">＋ 새 여행</button></div>'+TEDIT+'</div>';
  h+='<div class="cols c3">'+(upS.length?upS:sel).map(t=>{const b=budgetSum(t),st=tripStatus(t),todo=lst(t,'todos'),need=lst(t,'res').filter(r=>r.status==='예약필요').length;
    const on=f.length===1&&f[0]===t.id;return '<div class="card hero'+(on?' sel':'')+'" style="--tc:'+tColor(t)+'" data-act="homeCard" data-v="'+t.id+'"><span class="dd">'+st.txt+'</span><div class="sm">'+scopeB(t)+stageChip(t)+' '+esc(t.dest||'')+'</div><div class="big">'+esc(t.name)+(t.sample?'<em class="smpt">샘플</em>':'')+'</div><div class="sm">'+(t.start?md(t.start)+' ~ '+md(t.end)+' · '+(nDays(t)-1)+'박 '+nDays(t)+'일':'')+'</div><div class="sm" style="margin-top:8px">현재 예산 '+man(b.budget)+' · 준비 '+todo.filter(x=>x.done).length+'/'+todo.length+(need?' · 예약 필요 '+need+'건':'')+'</div>'+(t.miles?'<div class="sm">🎫 '+esc(t.miles)+'</div>':'')+'<button class="hgo" data-act="openTrip" data-v="'+t.id+'">들어가기 ›</button></div>'}).join('')+'</div><div class="hnote"><span class="note">카드를 누르면 아래 요약이 그 여행으로 바뀌고, 한 번 더 누르거나 "들어가기"를 누르면 들어갑니다.</span>'+(trips().length>1?'<button class="btn ghost sm" data-act="goMyCmp">📊 내 여행 비교</button>':'')+'</div>';
  const one=f.length===1&&S.trips[f[0]];
  const hs=one?homeTripSum(one):null,fx=cache.fx&&cache.fx.v,fl=S.prefs.fxFocus||[],td=today();
  if((!one||scopeOf(one)!=='국내')&&fl.length)h+='<div class="fxline"><b>💱 환율</b>'+fl.map(c=>'<span>'+(FX_NAME[c]?FX_NAME[c].split(' ')[0]+' ':'')+c+(fxUnit(c)>1?' '+fxUnit(c):'')+' <b>'+(fx&&fx.rates[c]?(fx.rates[c]*fxUnit(c)).toLocaleString('ko-KR',{maximumFractionDigits:2})+'원':'-')+'</b></span>').join('')+'<small>'+(fx?dtStr(fx.upd)+' 기준':'불러오는 중')+'</small><button class="btn ghost sm" data-act="goRate">전체 ›</button></div>';
  const chk=[];upS.forEach(t=>lst(t,'todos').filter(x=>!x.done).forEach(x=>chk.push([x.due||'9999',t,x])));chk.sort((a,b)=>a[0].localeCompare(b[0]));
  const todo='<div class="card hcmp"><h3>✅ 다가오는 할 일 <span class="note">'+chk.length+'개</span></h3>'+(chk.length?chk.slice(0,10).map(c=>{const d=c[2].due,od=d&&d<td;return '<div class="tdr"><button class="cb" data-act="tglT" data-t="'+c[1].id+'" data-k="todos" data-id="'+c[2].id+'" data-f="done">✓</button><span class="tdd'+(od?' od':'')+'">'+(d?md(d).replace(/\(.\)/,'')+' <small>'+dday(d)+'</small>':'기한 없음')+'</span><span class="grow tdt">'+esc(c[2].title)+'</span><i class="tdc" style="background:'+tColor(c[1])+'" title="'+esc(c[1].name)+'"></i></div>'}).join('')+(chk.length>10?'<div class="note" style="margin-top:4px">외 '+(chk.length-10)+'개 · 준비 › 할 일에서 모두 보기</div>':''):'<div class="note">남은 할 일이 없습니다</div>')+'</div>';
  const ups=[];homeTrips().filter(t=>t.start&&t.end>=td).forEach(t=>ups.push([t.start,'✈️','<b>'+esc(t.name)+'</b> 출발','openTrip',t.id,tColor(t)]));Object.keys(HOL).filter(d=>d>=td&&d<=addDays(td,90)).slice(0,4).forEach(d=>ups.push([d,'🎌',esc(HOL[d]),'calDay',d,'']));Object.values(S.events||{}).filter(e=>(e.end||e.date)>=td).forEach(e=>ups.push([e.date,'📌',esc(e.title),'editEvent',e.id,'']));ups.sort((a,b)=>a[0].localeCompare(b[0]));
  const upc='<div class="card hcmp"><h3>📅 다가오는 날</h3>'+(ups.length?ups.slice(0,7).map(u=>'<div class="tdr" data-act="'+u[3]+'" data-v="'+u[4]+'" style="cursor:pointer"><span class="tdi">'+u[1]+'</span><span class="tdd">'+md(u[0]).replace(/\(.\)/,'')+' <small>'+dday(u[0])+'</small></span><span class="grow tdt">'+u[2]+'</span>'+(u[5]?'<i class="tdc" style="background:'+u[5]+'"></i>':'')+'</div>').join(''):'<div class="note">예정된 날이 없습니다</div>')+'<div class="btns" style="margin-top:6px"><button class="btn ghost sm" data-act="addEvent">＋ 우리 일정 추가</button></div></div>';
  h+=one?hs[0]+'<div class="hgr"><div>'+hs[1]+'</div><div>'+todo+'</div></div>':'<div class="hgr"><div>'+calCard({home:1})+'</div><div>'+todo+upc+'</div></div>'+yearAhead();
  return h;
}

/* ---- 여행: 개요 ---- */
function wxBlock(t){
  if(!t.lat||!t.lng)return '<div class="note">여행 정보에 여행지(또는 좌표)를 입력하면 날씨가 표시됩니다.</div>';
  const fc=cache['wx_'+llk(t)];let h='';
  if(fc&&fc.v&&fc.v.daily){const d=fc.v.daily;h+='<div class="sub" style="margin-bottom:6px">현재 '+(fc.v.current?WMO(fc.v.current.weather_code).join(' ')+' '+Math.round(fc.v.current.temperature_2m)+'℃':'-')+' · 16일 예보 (여행일 강조)</div><div class="wxd">'+d.time.map((x,i)=>'<div class="'+(t.start<=x&&t.end>=x?'tr':'')+'">'+md(x)+'<b>'+WMO(d.weather_code[i])[0]+'</b>'+Math.round(d.temperature_2m_min[i])+'~'+Math.round(d.temperature_2m_max[i])+'℃<br><span class="note">☔'+(d.precipitation_probability_max[i]==null?'-':d.precipitation_probability_max[i])+'%</span></div>').join('')+'</div>'}
  else h+='<div class="note">예보를 불러오는 중이거나 네트워크 오류입니다.</div>';
  if(t.start&&diffDays(today(),t.start)>15){const p=wxPastGet(t);if(p&&p.daily){const d=p.daily;h+='<div class="sub" style="margin:10px 0 6px">여행일이 예보 범위 밖이라 <b>작년 같은 기간 실측</b>을 보여줍니다 ('+p.from+'~)</div><div class="wxd">'+d.time.map((x,i)=>'<div>'+md(x)+'<b>'+WMO(d.weather_code[i])[0]+'</b>'+Math.round(d.temperature_2m_min[i])+'~'+Math.round(d.temperature_2m_max[i])+'℃<br><span class="note">'+num(d.precipitation_sum[i]).toFixed(1)+'mm</span></div>').join('')+'</div>'}}
  return h+'<div class="note" style="margin-top:6px">출처: Open-Meteo'+(t.wxnote?' · 메모: '+esc(t.wxnote):'')+'</div>';
}
function overviewDays(t){
  return tripDays(t).map((d,i)=>{const its=resMerge(t,dayItems(t,d)),st=stayOn(t,d);
    return '<div class="ovd" data-act="goDay" data-v="'+d+'" style="cursor:pointer"><div class="dl" style="color:'+DAY_COLORS[i%8]+'">D'+(i+1)+'<small>'+md(d)+(HOL[d]?' · '+HOL[d]:'')+'</small></div><div>'+(its.length?its.slice(0,6).map(x=>(x.time?'<b style="color:var(--ac)">'+x.time+'</b> ':'')+esc(x.title)).join(' → '):'<span class="note">일정 없음</span>')+(st?'<div class="sub">🛏 '+esc(st.title)+'</div>':'')+'</div></div>'}).join('')||'<div class="note">날짜를 설정하세요</div>';
}
const EV_IC={'항공':'✈️','숙박':'🏨','렌터카':'🚗','교통':'🚆','식당':'🍽️','식비':'🍽️','체험·입장':'🎟️','입장·체험':'🎟️','쇼핑':'🛍️'};
/* 일정 한 줄의 분류(장소 카드 분류 기준) — 색으로 한눈에 */
const RES_TY={'숙박':'숙소','식당':'식당·카페','체험·입장':'놀이·체험','항공':'이동','렌터카':'이동','교통':'이동'};
function itemTy(t,x){if(x.kind==='res'){const c=x.card&&(t.places||{})[x.card];return c&&c.type||RES_TY[x.type]||'기타'}if(MOVE_RX.test(String(x.title||'').trim()))return '이동';const c=x._c||cardOf(t,x);return c&&c.type||(x.cat==='식비'?'식당·카페':x.cat==='숙박'?'숙소':x.cat==='교통'?'이동':'기타')}
const tyCol=ty=>TY_COL[ty]||'#94a3b8';
const tyTag=ty=>'<span class="tyt sm" style="--tc:'+tyCol(ty)+'">'+(TH_IC[ty]||(ty==='이동'?'🚗':'📌'))+' '+esc(ty)+'</span>';
function timelineDays(t){
  const ds=tripDays(t);if(!ds.length)return'<div class="note">날짜를 설정하세요</div>';
  return '<div class="tl" style="--n:'+ds.length+'">'+ds.map((d,i)=>{const its=resMerge(t,dayItems(t,d)),st=stayOn(t,d),c=DAY_COLORS[i%8],dw=new Date(d).getDay();
    return '<div class="tlc"><div class="tlh" data-act="goDay" data-v="'+d+'" style="--dc:'+c+'"><b>D'+(i+1)+'</b><span class="'+(dw===0||HOL[d]?'sun':dw===6?'sat':'')+'">'+md(d)+'</span>'+(HOL[d]?'<em>'+esc(HOL[d])+'</em>':'')+'</div><div class="tlb">'+
      (its.length?its.map(x=>{const ic=EV_IC[x.kind==='res'?x.type:x.cat]||'•';return '<div class="ev'+(x.kind==='res'?' rs':'')+(x.pick?' pk':'')+'" style="--tc:'+tyCol(itemTy(t,x))+'" data-act="edit" data-k="'+(x.kind==='res'?'res':'plan')+'" data-id="'+x.id+'"><span class="et">'+esc(x.time||'')+'</span><span class="ei">'+ic+'</span><span class="en">'+esc(x.title)+(x.pick?' <i>⭐</i>':'')+(x.kind==='res'?'<small class="'+(x.status==='예약완료'?'ok':'need')+'">'+esc(x.status||'')+'</small>':resChip(x))+'</span></div>'}).join(''):'<div class="note" style="padding:8px">일정 없음</div>')+
      '</div>'+(st?'<div class="tlf">🛏 '+esc(st.title)+'</div>':'')+'</div>'}).join('')+'</div>';
}
function viewTripOv(t){
  const b=budgetSum(t),st=tripStatus(t),todos=lst(t,'todos'),tdn=todos.filter(x=>x.done).length,pl=packList(t).filter(x=>x.st.inc),pkn=pl.filter(x=>x.st.packed).length,rs=lst(t,'res').filter(r=>r.status!=='취소');
  let h='<div class="card hero" style="--tc:'+tColor(t)+'"><span class="dd">'+st.txt+'</span><div class="sm">'+esc(t.dest||'')+' · '+esc(t.members||'')+'</div><div class="big">'+esc(t.name)+(t.sample?'<em class="smpt">샘플</em>':'')+'</div><div class="sm">'+(t.start?md(t.start)+' ~ '+md(t.end)+' · '+(nDays(t)-1)+'박 '+nDays(t)+'일':'날짜 미설정')+' · 통화 '+(t.cur||'KRW')+'</div>'+(t.miles?'<div class="sm" style="margin-top:6px">🎫 '+esc(t.miles)+'</div>':'')+'<div class="btns"><button class="btn sm" style="background:rgba(255,255,255,.2);color:#fff" data-act="editTrip">여행 정보 수정</button><button class="btn sm" style="background:rgba(255,255,255,.2);color:#fff" data-act="sub" data-v="alt">🧭 일정 비교·선택</button><button class="btn sm" style="background:rgba(255,255,255,.2);color:#fff" data-act="shareSheet">📤 HTML로 공유</button>'+pinFor(t).map(l=>pinA(l,'btn sm')).join('')+'</div></div>';
  const rd=rs.filter(r=>r.status==='예약완료').length,mini=(l,a,n)=>'<div class="ovm"><div class="srow"><span>'+l+'</span><span>'+a+' / '+n+'</span></div>'+prog(a,n)+'</div>';
  h+='<div class="card ovs"><div class="kv"><div class="k">최초 예산</div><div class="v">'+man(b.budget0)+'</div></div><div class="kv"><div class="k">현재 예산</div><div class="v">'+man(b.budget)+'</div></div><div class="kv"><div class="k">지출+예약 예정</div><div class="v">'+man(b.spent+b.pending)+'</div></div><div class="kv"><div class="k">잔여</div><div class="v '+(b.left<0?'neg':'')+'">'+man(b.left)+'</div></div>'+mini('할 일',tdn,todos.length)+mini('준비물',pkn,pl.length)+mini('예약 완료',rd,rs.length)+'</div>';
  h+='<div class="card"><h3>🗓️ 전체 일정 한눈에 <span class="note">날짜를 누르면 그날 일정표로, 항목을 누르면 수정</span><button class="btn ghost sm" style="margin-left:auto" data-act="sub" data-v="sch">일정표</button></h3>'+timelineDays(t)+(routeSummary(t)?'<div class="note" style="margin:8px 0 4px">🚗 날짜별 동선 점검 (누르면 그날 상세)</div>'+routeSummary(t):'')+'</div><div style="height:4px"></div>';
  const nw=cache['nw_'+newsQ(t)];
  h+='<div class="cols c2"><div class="card"><h3>🌤️ 여행지 날씨</h3>'+wxBlock(t)+'</div><div class="card"><h3>📰 현지 안전 뉴스 <span class="note">최근 14일</span></h3><div class="nw">'+(nw&&nw.v?(nw.v.length?nw.v.map(n=>'<a href="'+esc(n.link)+'" target="_blank" rel="noopener">'+esc(n.title)+'<small>'+esc(n.date||'')+'</small></a>').join(''):'<div class="note">관련 뉴스가 없습니다</div>'):'<div class="note">뉴스를 불러오는 중이거나 네트워크 오류입니다</div>')+'</div><div class="btns"><button class="btn ghost sm" data-act="loadNews">새로고침</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://news.google.com/search?q='+encodeURIComponent(newsQ(t))+'&hl=ko&gl=KR&ceid=KR:ko">구글 뉴스</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.0404.go.kr/">외교부 해외안전여행</a></div></div></div>';
  return h;
}

/* ---- 여행: 일정 ---- */
/* ---- 일정 편집기: 초안(편집본)에서 고치고 '적용'해야 실제 일정이 바뀜. 이 기기에는 자동 보관, '임시저장'은 가족 공유 ---- */
const seKey=id=>KP+'se_'+id,planSig=t=>lst(t,'plan').map(p=>p.id+(p.date||'')+(p.time||'')+(p.title||'')).sort().join('|').length+':'+lst(t,'plan').length+':'+lst(t,'plan').map(p=>p.id).sort().join(',').slice(0,400),seClear=t=>{try{localStorage.removeItem(seKey(t.id))}catch(e){}if(t.planDraft)put('trips/'+t.id+'/planDraft',null,true)},seOn=t=>!!(ui.se&&t&&ui.se.tid===t.id);
const seClone=o=>JSON.parse(JSON.stringify(o||{}));
function seKeep(){if(!ui.se)return;try{localStorage.setItem(seKey(ui.se.tid),JSON.stringify(ui.se))}catch(e){}}
function seDrop(id){try{localStorage.removeItem(seKey(id))}catch(e){}}
function seView(t){return seOn(t)?Object.assign({},t,{plan:ui.se.plan},ui.se.start?{start:ui.se.start,end:ui.se.end}:{}):t}
/* 날짜·기간 편집(초안): 날짜 재배치 함수 f(원래 날짜→새 날짜, null=삭제)를 일정 초안에 바로 적용하고, 지도 핀·예약은 '적용' 때 같은 규칙으로 반영 */
function seRemap(t,f,ns,ne,msg){const se=ui.se;se.map=se.map||{};const keys=new Set([...tripDays(seView(t)),...lst(t,'plan').map(x=>x.date),...lst(t,'pins').map(x=>x.day),...lst(t,'res').flatMap(x=>[x.date,x.end])].filter(Boolean));
  keys.forEach(k=>{if(!(k in se.map))se.map[k]=k});Object.keys(se.map).forEach(k=>{if(se.map[k]!=null)se.map[k]=f(se.map[k])});
  Object.values(se.plan).forEach(p=>{if(!p.date)return;const n=f(p.date);if(n==null)delete se.plan[p.id];else p.date=n});
  se.start=ns;se.end=ne;if(ui.day){const n=f(ui.day);ui.day=n||ns}if(msg)toast(msg);seMark()}
const seRange=t=>{const v=seView(t);return [v.start,v.end]};
function seShift(t,n){const [s,e]=seRange(t);seRemap(t,d=>addDays(d,n),addDays(s,n),addDays(e,n),'전체 일정을 '+Math.abs(n)+'일 '+(n<0?'앞당겼습니다':'미뤘습니다'))}
function seDatesView(t){const v=seView(t),days=tripDays(v),se=ui.se,cnt=d=>Object.values(se.plan).filter(p=>p.date===d).length;
  const moved=se.map?Object.keys(se.map).filter(k=>se.map[k]!==k):[];
  const rs=lst(t,'res').filter(r=>r.date&&se.map&&se.map[r.date]!==undefined&&se.map[r.date]!==r.date);
  let h='<div class="sdtop"><b>'+md(v.start)+' ~ '+md(v.end)+'</b> <span class="note">'+days.length+'일'+(v.start!==t.start||v.end!==t.end?' (원래 '+md(t.start)+' ~ '+md(t.end)+')':'')+'</span></div>';
  h+='<div class="btns" style="gap:6px;margin:6px 0"><button class="btn ghost sm" data-act="sdShift" data-v="-1">◀ 전체 하루 앞당기기</button><button class="btn ghost sm" data-act="sdShift" data-v="1">전체 하루 미루기 ▶</button><label class="note" style="display:inline-flex;gap:4px;align-items:center">시작일 지정 <input type="date" id="sdStart" value="'+v.start+'" style="width:auto;padding:3px 6px"></label><button class="btn ghost sm" data-act="sdStart">이동</button></div>';
  h+='<div class="btns" style="gap:6px;margin-bottom:8px"><button class="btn ghost sm" data-act="sdEdge" data-v="-1">＋ 앞에 빈 날 ('+md(addDays(v.start,-1))+')</button><button class="btn ghost sm" data-act="sdEdge" data-v="1">＋ 뒤에 빈 날 ('+md(addDays(v.end,1))+')</button></div>';
  h+=days.map((d,i)=>'<div class="sdrow"><span class="mpn" style="background:'+DAY_COLORS[i%8]+'">D'+(i+1)+'</span><b style="min-width:76px">'+md(d)+'</b><span class="note grow">일정 '+cnt(d)+'개</span>'+
    (i>0?'<button class="ib sm" data-act="sdSwap" data-v="'+d+'" title="앞 날짜와 일정 맞바꾸기">↑</button>':'')+(i<days.length-1?'<button class="ib sm" data-act="sdSwap" data-v="'+days[i+1]+'" title="뒤 날짜와 일정 맞바꾸기">↓</button>':'')+
    (i<days.length-1?'<button class="btn ghost sm" data-act="sdIns" data-v="'+d+'" title="이 날 뒤에 빈 날을 넣고 이후 일정을 하루씩 미룸">＋ 뒤에 빈 날</button>':'')+(days.length>1?'<button class="btn ghost sm" data-act="sdDel" data-v="'+d+'">이 날 삭제</button>':'')+'</div>').join('');
  h+='<label class="chk" style="margin-top:10px"><input type="checkbox" data-act="sdRes"'+(se.resMove?' checked':'')+'> 예약 날짜도 함께 옮기기 (앱에 적힌 날짜를 바꾸고, 업체 변경 요청 할 일을 만듭니다)</label>';
  if(rs.length)h+='<div class="notebox warn" style="margin-top:6px;font-size:12.5px">📌 날짜가 바뀌는 예약 '+rs.length+'건: '+rs.map(r=>esc(r.title)+' '+md(r.date)+'→'+(se.map[r.date]?md(se.map[r.date]):'삭제된 날')).join(', ')+'<br>'+(se.resMove?'적용하면 예약 날짜를 바꾸고, 업체에 날짜 변경을 요청하라는 할 일을 준비 단계에 만듭니다.':'예약 날짜는 그대로 두고, "예약 날짜 확인" 할 일을 준비 단계에 만듭니다.')+'</div>';
  if(moved.length)h+='<div class="note" style="margin-top:6px">적용하면 일정·지도 핀·여행 기간'+(se.resMove?'·예약':'')+'에 함께 반영됩니다. 삭제한 날의 일정은 "빠진 일정"으로 보관됩니다.</div>';
  return h}

function seStartAlt(t,id){const a=(t.alts||{})[id];if(!a)return;if(!ui.day||!tripDays(t).includes(ui.day))ui.day=t.start;ui.se={tid:t.id,alt:id,plan:seClone(a.items),dirty:false,start:t.start,end:t.end,map:{}};ui.seTab='put';ui.sePick=null;seKeep();render()}
function seStart(t){let loc=null;try{loc=JSON.parse(localStorage.getItem(seKey(t.id))||'null')}catch(e){}const sh=t.planDraft;
  if(loc&&(loc.alt||(loc.base&&loc.base!==planSig(t))))loc=null;
  if(loc&&loc.dirty&&loc.plan&&(loc.base||confirm('이 기기에 저장 안 된 예전 편집본이 남아 있습니다.\n이어서 편집할까요?\n[취소]를 누르면 지금 확정 일정으로 새로 시작합니다.'))){ui.se=loc;toast('이 기기에 남아 있던 편집본을 이어서 엽니다')}
  else if(sh&&sh.plan&&confirm('임시저장된 편집본이 있습니다('+new Date(sh.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+').\n이어서 편집할까요?\n[취소]를 누르면 현재 일정으로 새로 시작합니다.'))ui.se={tid:t.id,base:planSig(t),plan:seClone(sh.plan),dirty:false,savedAt:sh.at,start:sh.start||t.start,end:sh.end||t.end,map:sh.map||{},resMove:!!sh.resMove};
  else ui.se={tid:t.id,base:planSig(t),plan:seClone(t.plan),dirty:false,start:t.start,end:t.end,map:{}};
  ui.sePick=null;seKeep();render()}
function seMark(){ui.se.dirty=true;seKeep();render()}
function seSet(obj){const id=obj.id||uid();ui.se.plan[id]=Object.assign({},obj,{id,ts:obj.ts||Date.now()});seMark()}
const toMin=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(s||'');return m?(+m[1])*60+(+m[2]):null},mm2=n=>{n=Math.max(0,Math.min(23*60+59,Math.round(n/5)*5));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
function seSlot(items,i){const pv=i>0?toMin(items[i-1].time):null,nx=i<items.length?toMin(items[i].time):null;
  if(pv!=null&&nx!=null)return mm2(nx-pv>=90?pv+60:(pv+nx)/2);if(pv!=null)return mm2(pv+60);if(nx!=null)return mm2(nx-60);return '10:00'}
function seInsert(t,src,i){const tv=seView(t);if(src.startsWith('it:')&&i!=null){const oi=dayItems(tv,ui.day).findIndex(x=>x.id===src.slice(3));if(oi>=0&&oi<i)i--}const its=dayItems(tv,ui.day).filter(x=>!(src.startsWith('it:')&&x.id===src.slice(3)));if(i==null||i>its.length)i=its.length;const tm=seSlot(its,i);
  if(src.startsWith('pl:')){const x=(t.places||{})[src.slice(3)];if(!x)return;seSet({title:x.name,date:ui.day,time:tm,cat:cardCat(x),from:'place:'+x.id});toast('"'+x.name+'"을(를) '+tm+'에 넣었습니다')}
  else if(src.startsWith('it:')){const p=ui.se.plan[src.slice(3)];if(!p)return;p.date=ui.day;p.time=tm;seMark()}
  ui.sePick=null}
function seEditor(t){const tv=seView(t),days=tripDays(tv),its=dayItems(tv,ui.day),pl=ui.se.plan,inDraft={};
  Object.values(pl).forEach(p=>{const k=(p.from||'').startsWith('place:')?p.from.slice(6):null;const di=days.indexOf(p.date);(lst(t,'places').filter(x=>x.id===k||x.name===p.title)).forEach(x=>{(inDraft[x.id]=inDraft[x.id]||[]).push('D'+(di+1))})});
  const pick=ui.sePick,gap=i=>'<div class="sgap'+(pick?' show':'')+'" data-segap="'+i+'"'+(pick?' data-act="seGap" data-v="'+i+'"':'')+'>'+(pick?'＋ 여기에 넣기':'')+'</div>';
  let L='<div class="chips" style="margin-bottom:6px">'+days.map((d,i)=>'<button class="dchip '+(d===ui.day?'on':'')+'" data-act="day" data-v="'+d+'"><b>D'+(i+1)+'</b><span>'+md(d)+'</span></button>').join('')+'</div>';
  L+=its.map((x,i)=>gap(i)+(x.kind==='res'?'<div class="sit res"><span class="stm">'+(x.time||'—')+'</span><span class="grow">🔖 '+esc(x.title)+' <small class="note">예약</small></span></div>'
    :'<div class="sit" draggable="true" data-sedrag="it:'+x.id+'"><span class="sgrip" title="끌어서 옮기기">⠿</span><input type="time" class="setime" data-id="'+x.id+'" value="'+esc(x.time||'')+'"><span class="grow" data-act="edit" data-k="plan" data-id="'+x.id+'">'+esc(x.title)+(num(x.cost)?' <small class="note">'+won(num(x.cost))+'</small>':'')+'</span><button class="ib sm" data-act="seMove" data-id="'+x.id+'" data-v="'+(pick?'':'pick')+'" title="옮길 위치 고르기">↕</button><button class="ib sm" data-act="seDel" data-id="'+x.id+'" title="편집본에서 빼기">✕</button></div>')).join('')+gap(its.length);
  if(!its.length)L+='<div class="empty" style="padding:14px">이 날은 비어 있습니다. 아래 장소 카드에서 골라 넣으세요.</div>';
  L+='<div class="btns" style="margin-top:6px"><button class="btn ghost sm" data-act="addPlan">＋ 직접 입력</button></div>';
  const ty=ui.seTy||'',xs=lst(t,'places').filter(x=>x.status!=='제외'&&(!ty||x.type===ty)).sort((a,b)=>num(b.my)-num(a.my)||num(b.pri)-num(a.pri)||(a.name||'').localeCompare(b.name||''));
  let R='<div class="serh"><h4>📍 장소 카드 '+xs.length+' <span class="note">끌어서 위 일정에 놓거나, 눌러 고른 뒤 넣을 위치를 누르세요</span></h4><input class="inp" id="seq" placeholder="장소 검색" style="max-width:320px" value="'+esc(ui.seq||'')+'" autocomplete="off"><div class="chips" style="margin:6px 0">'+['',...PLACE_TYPES].map(v=>'<button class="fc sm '+(ty===v?'on':'')+'" data-act="seTy" data-v="'+v+'">'+(v?(TH_IC[v]||'')+' '+v:'전체')+'</button>').join('')+'</div></div><div class="sepl">';
  R+=xs.length?xs.map(x=>'<div class="spl'+(pick==='pl:'+x.id?' on':'')+'" draggable="true" data-sedrag="pl:'+x.id+'" data-nm="'+esc((x.name+' '+(x.area||'')+' '+(x.type||'')).toLowerCase())+'"'+(ui.seq&&(x.name+' '+(x.area||'')+' '+(x.type||'')).toLowerCase().indexOf(ui.seq.toLowerCase())<0?' style="display:none"':'')+'><span class="grow" data-act="sePick" data-v="pl:'+x.id+'"><b>'+esc(x.name)+'</b><small>'+esc([x.type,x.area,cardDur(x)].filter(Boolean).join(' · '))+'</small>'+(inDraft[x.id]?'<span class="chip ok">✓ '+[...new Set(inDraft[x.id])].join('·')+'</span>':'')+'</span><button class="btn sm" data-act="seAddEnd" data-v="pl:'+x.id+'" title="이 날 끝에 넣기">＋</button></div>').join(''):'<div class="empty">장소 카드가 없습니다. "① 장소 모으기"에서 먼저 모아 주세요.</div>';R+='</div>';
  const st=ui.se.dirty?'<span class="chip warn">변경 있음 · 아직 적용 안 됨</span>':'<span class="chip gray">변경 없음</span>';
  const AM=!!ui.se.alt,an=AM?((t.alts||{})[ui.se.alt]||{}).name||'후보':'';
  if(AM)return '<div class="card seb"><div class="sebar"><b>🧩 후보 편집 중 — '+esc(an)+'</b>'+st+'<span class="sp"></span><button class="btn sm" data-act="seApply">💾 후보 저장</button><button class="btn ghost sm" data-act="seCancel">닫기</button></div><div class="note" style="margin:2px 0 8px">아래 장소 카드를 위 일정에 끌어 넣거나 골라 넣어 후보를 조립하세요. 저장해도 확정 일정은 바뀌지 않습니다.</div><div class="sew"><div class="sedl"><h4>📅 '+esc(an)+' · D'+(days.indexOf(ui.day)+1)+' '+md(ui.day)+'</h4>'+L+'</div><div class="sedr">'+R+'</div></div></div>';
  return '<div class="card seb"><div class="sebar"><b>🧩 일정 편집 중</b>'+st+(ui.se.savedAt?'<span class="note">임시저장 '+new Date(ui.se.savedAt).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})+'</span>':'')+'<span class="sp"></span><button class="btn ghost sm" data-act="seSave">💾 임시저장</button><button class="btn sm" data-act="seApply">✅ 일정에 적용</button><button class="btn ghost sm" data-act="seCancel">닫기</button></div>'+
    '<div class="note" style="margin:2px 0 8px">'+(pick?'👉 위 일정에서 넣을 위치(＋ 여기에 넣기)를 누르세요 · <button class="btn ghost sm" data-act="sePick" data-v="">선택 취소</button>':'아래 장소 카드를 위 일정으로 끌어 놓거나, 눌러서 고른 뒤 넣을 위치를 누르세요. ＋는 이 날 맨 끝에 넣습니다. 시간은 앞뒤 일정 사이로 자동 배정되고 바로 고칠 수 있습니다.')+'</div>'+
    '<div class="chips" style="margin:0 0 8px"><button class="fc '+(ui.seTab==='date'?'':'on')+'" data-act="seTab" data-v="put">🧩 일정 넣기</button><button class="fc '+(ui.seTab==='date'?'on':'')+'" data-act="seTab" data-v="date">📆 날짜·기간</button></div>'+(ui.seTab==='date'?'<div class="sedl" style="max-height:none">'+seDatesView(t)+'</div></div>':'<div class="sew"><div class="sedl"><h4>📅 만들고 있는 일정 · D'+(days.indexOf(ui.day)+1)+' '+md(ui.day)+'</h4>'+L+'</div><div class="sedr">'+R+'</div></div></div>')}
function seApply(t){if(ui.se&&ui.se.alt){put('trips/'+t.id+'/alts/'+ui.se.alt+'/items',seClone(ui.se.plan));put('trips/'+t.id+'/alts/'+ui.se.alt+'/review',null,true);seDrop(t.id);ui.se=null;ui.sePick=null;toast('후보를 저장했습니다');render();return}const cur=t.plan||{},nw=ui.se.plan,gone=Object.keys(cur).filter(k=>!nw[k]),se=ui.se,mp=se.map||{},mv=d=>d&&(d in mp)?mp[d]:d;
  if(!confirm('편집본을 실제 일정에 적용할까요?'+(gone.length?'\n편집본에서 뺀 '+gone.length+'개는 "빠진 일정"으로 옮겨 둡니다.':'')))return;
  gone.forEach(k=>put('trips/'+t.id+'/planOut/'+k,Object.assign({},cur[k],{outAt:Date.now()}),true));
  put('trips/'+t.id+'/plan',seClone(nw),true);
  let extra=[];if(se.start&&(se.start!==t.start||se.end!==t.end)){put('trips/'+t.id+'/start',se.start,true);put('trips/'+t.id+'/end',se.end,true);extra.push('여행 기간')}
  let np=0;lst(t,'pins').forEach(p=>{if(!p.day||!(p.day in mp)||mp[p.day]===p.day)return;put('trips/'+t.id+'/pins/'+p.id+'/day',mp[p.day]||'',true);np++});if(np)extra.push('지도 핀 '+np+'개');
  let nr=0;lst(t,'res').forEach(r=>{const od=r.date,oe=r.end,nd=mv(od),ne=mv(oe);if(!od||(nd===od&&ne===oe))return;const id=uid(),inf=[r.conf&&'확인번호 '+r.conf,r.url].filter(Boolean).join(' / ');
    const rg=(a,b)=>(a?md(a):'삭제된 날')+(oe?'~'+(b?md(b):'삭제된 날'):''),from=rg(od,oe),to=rg(nd,ne);
    if(se.resMove&&nd){put('trips/'+t.id+'/res/'+r.id+'/date',nd,true);if(oe&&ne)put('trips/'+t.id+'/res/'+r.id+'/end',ne,true);put('trips/'+t.id+'/todos/'+id,{id,title:'📞 예약 날짜 변경 요청: '+r.title+' ('+from+' → '+to+')',due:today(),who:'공통',memo:'앱의 예약 날짜는 바꿔 두었습니다. 업체(사이트·전화)에서 실제 날짜 변경이 필요합니다.'+(inf?'\n'+inf:''),ts:Date.now()+nr},true)}
    else put('trips/'+t.id+'/todos/'+id,{id,title:'⚠ 예약 날짜 확인: '+r.title+' (예약 '+from+' / 바뀐 일정 기준 '+to+')',due:today(),who:'공통',memo:'일정 날짜를 바꿨지만 예약 날짜는 그대로입니다. 업체 예약을 바꿀지 확인하세요.'+(inf?'\n'+inf:''),ts:Date.now()+nr},true);nr++});
  if(nr)extra.push('예약 할 일 '+nr+'건');
  Object.values(nw).forEach(p=>{const k=(p.from||'').startsWith('place:')?p.from.slice(6):null,x=k&&(t.places||{})[k];if(x&&(!x.status||x.status==='후보'))put('trips/'+t.id+'/places/'+k+'/status','확정',true)});
  put('trips/'+t.id+'/planDraft',null);seDrop(t.id);ui.se=null;ui.sePick=null;toast('일정에 적용했습니다'+(extra.length?' · '+extra.join(', ')+' 반영':''));render()}
function viewSch(t){costMig(t);resLinkMig(t);statusSync(t);
  if(!t.start||!t.end)return empty('여행 날짜를 먼저 설정하세요','여행 정보 수정','editTrip');
  const T0=t;t=seView(t);const days=tripDays(t),td=today();
  if(!ui.day||ui.day<t.start||ui.day>t.end)ui.day=(td>=t.start&&td<=t.end)?td:t.start;
  const t0=T0;const ed=seOn(t0);
  let h=ed?'':addBar('일정 추가','addPlan','<button class="btn ghost" data-act="addRes">＋ 예약 추가</button><button class="btn ghost" data-act="flowOpen">🧭 동선 맞추기</button><button class="btn ghost" data-act="linkCheck">🩺 연결 점검'+(t.model===2&&linkIssues(t).n?' ('+linkIssues(t).n+')':'')+'</button><button class="btn ghost" data-act="seOpen">✏️ 한꺼번에 편집</button>'+(t.model===2&&altLive(t)?'<button class="btn ghost" data-act="altEdit" data-v="'+altLive(t)+'">🧩 카드 배치로 편집</button>':'')+''+(t.model===2?'':'<button class="btn ghost" data-act="migView">🧩 장소 카드로 합치기</button>')+'');
  if(!ed&&t0.planDraft&&t0.planDraft.plan)h+='<div class="bsel" style="margin-bottom:10px">💾 임시저장된 편집본이 있습니다 ('+new Date(t0.planDraft.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+') <button class="btn sm" data-act="seOpen">이어서 편집</button></div>';
  h+='<div class="card"><h3>📅 전체 일정표 <span class="note">'+(ed?'편집본 미리보기 · 적용 전':'요일별 · 항목을 누르면 수정')+'</span></h3>'+'<div class="wk">'+days.map((d,i)=>{const its=dayItems(t,d);return '<div class="wd '+(d===ui.day?'on':'')+'"><h4 data-act="day" data-v="'+d+'" style="cursor:pointer"><span style="color:'+DAY_COLORS[i%8]+'">D'+(i+1)+' '+md(d)+'</span>'+(HOL[d]?'<span class="chip bad">'+HOL[d]+'</span>':'')+'</h4>'+its.map(x=>'<div class="wi '+(x.kind==='res'?'r':'')+'" style="--tc:'+tyCol(itemTy(t,x))+'" data-act="edit" data-k="'+(x.kind==='res'?'res':'plan')+'" data-id="'+x.id+'">'+(x.time?'<b>'+x.time+'</b>':'')+esc(x.title)+'</div>').join('')+(stayOn(t,d)?'<div class="note">🛏 '+esc(stayOn(t,d).title)+'</div>':'')+'</div>'}).join('')+'</div></div>';
  if(ed)return h+seEditor(t0);
  h+='<div class="chips">'+days.map((d,i)=>'<button class="dchip '+(d===ui.day?'on':'')+'" data-act="day" data-v="'+d+'"><b>D'+(i+1)+'</b><span>'+md(d)+'</span></button>').join('')+'</div>';
  const d=ui.day,its0=resMerge(t,dayItems(t,d)),pc=new Set(its0.filter(x=>x.kind==='plan'&&x._c).map(x=>x._c.id)),its=its0.filter(x=>!(x.kind==='res'&&!x._co&&x.card&&x.type!=='숙박'&&pc.has(x.card)));
  const nxt={};{const tm=its.filter(x=>x.time&&!x._co).concat(optItems(t,d).filter(o=>o.time).map(o=>({time:o.time,kind:'o',id:o.id}))).sort((a,b)=>a.time.localeCompare(b.time));tm.forEach((x,i)=>{const n=tm.slice(i+1).find(y=>y.time>x.time);if(n)nxt[x.kind+x.id]=n.time})}
  const tmCell=x=>x.time?(x.time+(x.etime?'<span class="te">~'+x.etime+'</span>':(x.kind==='res'&&x.endTime&&!x.end?'<span class="te">~'+x.endTime+'</span>':nxt[x.kind+x.id]?'<span class="te im" title="종료 시간 미입력 — 다음 일정 시작까지">~'+nxt[x.kind+x.id]+'</span>':''))):'-';
  const rows=its.map(x=>{
    if(x.kind==='res'&&x._co)return '<tr class="r" data-act="edit" data-k="res" data-id="'+x.id+'" style="cursor:pointer"><td class="tm2">'+(x.time||'-')+'</td><td class="tyc">'+tyTag(itemTy(t,x))+'</td><td><b>'+esc(x.title)+'</b>'+(x.time?'<div class="sub">'+lodgeWarn(t,x,1)+'</div>':'<div class="sub">체크아웃 시간을 예약 정보나 숙소 카드(퇴실 시간)에 넣어 주세요</div>')+'</td><td><span class="chip">숙박</span></td><td></td><td></td><td></td></tr>';
    if(x.kind==='res'){const cost=num(x.cost)>0;return '<tr class="r" data-act="edit" data-k="res" data-id="'+x.id+'" style="cursor:pointer"><td class="tm2">'+(x.time||'-')+'</td><td class="tyc">'+tyTag(itemTy(t,x))+'</td><td><b>'+esc(x.title)+'</b>'+(x.type==='숙박'?' '+lodgeWarn(t,x):'')+(x.card&&(t.places||{})[x.card]?'<div class="sub">📇 '+esc(t.places[x.card].name)+'</div>':'')+(x.memo?'<div class="sub">'+esc(x.memo)+'</div>':'')+'</td><td><span class="chip">'+esc(x.type)+'</span><span class="chip '+(x.status==='예약완료'?'ok':'warn')+'">'+esc(x.status)+'</span>'+(x.conf?'<div class="sub">번호 '+esc(x.conf)+'</div>':'')+'</td><td class="n">'+(cost?money(t,x.cost,x.cur):'')+'</td><td>'+(cost&&!x.paid?'<span class="chip bad">결제 필요</span>':'')+(x.status!=='예약완료'?'<span class="chip warn">예약 확인</span>':'')+'</td><td></td></tr>'}
    const spent=sum(lst(t,'exp').filter(e=>e.planId===x.id).map(e=>expKrw(t,e)));
    return '<tr><td class="tm2">'+tmCell(x)+'</td><td class="tyc">'+tyTag(itemTy(t,x))+'</td><td data-act="edit" data-k="plan" data-id="'+x.id+'" style="cursor:pointer"><b>'+esc(x.title)+'</b>'+(x._res?' <span class="chip '+(x._res.status==='예약완료'?'ok':'warn')+'" data-act="edit" data-k="res" data-id="'+x._res.id+'" title="연결된 예약 열기">🔖 '+esc(x._res.status||'예약')+'</span>':'')+(x.place?'<div class="sub">📍 <a target="_blank" rel="noopener" href="'+esc(placeLink(t,x))+'">'+esc(x.place)+'</a></div>':'')+(x._c?'<div class="sub crdi">📇 '+esc([x.hours&&'영업 '+x.hours,x.fee&&'요금 '+x.fee,(function(){const raw=((t.plan||{})[x.id]||{}).dur,own=raw!=null&&raw!=='',v=own?raw:x.dur;if(!v||(!own&&x._c&&x._c.type==='숙소'))return '';return '소요 '+durShow(v)+(own?'(이 일정 값)':'')})()].filter(Boolean).join(' · ')||'장소 카드 연결됨')+' <button class="lnk" data-act="edit" data-k="places" data-id="'+x._c.id+'" title="영업·요금·소요는 장소 카드 값입니다. 눌러서 수정">카드에서 수정</button></div>':'')+(x.memo?'<div class="sub">'+esc(x.memo)+'</div>':'')+'</td><td>'+(x._c&&!MOVE_RX.test(String(x.title||'').trim())&&((cardPrim(t,x._c)||lst(t,'plan').filter(p=>cardOf(t,p)===x._c&&!MOVE_RX.test(String(p.title||'').trim()))[0]||{}).id===x.id)?schRes(t,x._c,d):'')+'</td><td class="n">'+(num(x.cost)?(dupRes(t,x)?'<span class="dupc" title="예약과 같은 비용이라 합계에서 뺌">'+dual(t,x.cost)+'</span><div class="sub">↔ 예약과 중복</div>':dual(t,x.cost))+(x._cs==='card'?'<div class="sub">📇 카드 값</div>':''):'')+(spent?'<div class="sub">지출 '+won(spent)+'</div>':'')+'</td><td>'+(x.pick?'<span class="chip ok">⭐ PICK</span>':'')+(x.chk?'<span class="chip warn">'+esc(x.chk)+'</span>':'')+'</td><td><button class="cb '+(x.done?'on':'')+'" data-act="tgl" data-k="plan" data-id="'+x.id+'" data-f="done">✓</button></td></tr>';
  });
  {const op=optItems(t,d);const bySl={};op.forEach(x=>{(bySl[x.slot||slotGuess(x)]=bySl[x.slot||slotGuess(x)]||[]).push(x)});Object.entries(bySl).sort((a,b)=>(a[1][0].time||'99').localeCompare(b[1][0].time||'99')).forEach(([sl,xs])=>{const T0=xs.map(x=>x.time).filter(Boolean).sort()[0]||((ASLOTS.find(a=>a[0]===sl)||[])[1])||'';let at=T0?its.findIndex(x=>x.time&&x.time>T0):-1;if(at<0)at=its.length;rows.splice(at,0,'<tr class="c"><td class="tm2">'+(T0?T0+'<span class="te im">'+esc(sl)+'</span>':esc(sl))+'</td><td><b>🍽 '+esc(sl)+' 후보</b><div class="sub">'+xs.map(x=>'<button class="btn ghost sm" data-act="optPick" data-id="'+x.id+'">★ '+esc(itemTitle(t,x))+'</button>').join(' ')+'</div><div class="note">하나를 누르면 그 식당으로 확정되고 나머지는 후보로 남습니다</div></td><td></td><td></td><td></td><td></td></tr>');its.splice(at,0,{time:T0,_ins:1})})}
  lst(t,'todos').filter(x=>x.due===d).forEach(x=>rows.push('<tr class="c"><td class="tm2">할 일</td><td data-act="edit" data-k="todos" data-id="'+x.id+'"><b>'+esc(x.title)+'</b></td><td></td><td></td><td><span class="chip">'+esc(x.who||'공통')+'</span></td><td><button class="cb '+(x.done?'on':'')+'" data-act="tgl" data-k="todos" data-id="'+x.id+'" data-f="done">✓</button></td></tr>'));
  if(d===t.start){const dc=packList(t).filter(x=>x.st.inc&&x.i.day);if(dc.length)rows.push('<tr class="c"><td class="tm2">출발 전</td><td><b>당일 확인 준비물</b><div class="sub">'+dc.map(x=>(x.st.dchk?'✅':'⬜')+esc(x.i.name)).join(' · ')+'</div></td><td></td><td></td><td><span class="chip">'+dc.filter(x=>x.st.dchk).length+'/'+dc.length+'</span></td><td></td></tr>')}
  const est=sum(its.map(x=>x.kind==='res'?toKrw(t,x.cost,x.cur,x.rate):(x._res?toKrw(t,x._res.cost,x._res.cur,x._res.rate):0)+(dupRes(t,x)?0:num(x.cost))));
  const st=stayOn(t,d);
  h+='<div class="card"><h3>'+md(d)+(HOL[d]?' <span class="chip bad">'+HOL[d]+'</span>':'')+' <span class="note">예상 비용 '+won(est)+(st?' · 🛏 '+esc(st.title):'')+'</span><button class="btn ghost sm" style="margin-left:auto" data-act="addPlan">＋ 이 날 일정</button></h3>'+(rows.length?tbl(['시간','분류','일정·장소','예약',['예상 비용','n'],'체크','완료'],rows.map(r=>r.indexOf('class="tyc"')>=0?r:r.replace('</td>','</td><td></td>')),'dt sch2'):'<div class="note">일정이 없습니다. 가볼곳에서 "일정에 추가"를 눌러도 됩니다.</div>')+'</div>';
  h+=routeCard(t,d);
  const cd=lst(t,'cands').filter(c=>!c.used).sort((a,b)=>(b.date===d?1:0)-(a.date===d?1:0)||(!a.date?0:1)-(!b.date?0:1)||(b.fit?1:0)-(a.fit?1:0)).slice(0,6);
  if(false&&cd.length)h+='<div class="card"><h3>💡 이 날 넣을 만한 후보 <button class="btn ghost sm" style="margin-left:auto" data-act="sub" data-v="alt">후보 전체·일정안 비교</button></h3>'+cd.map(c=>candRow(t,c,d)).join('')+'</div>';
  return h;
}

/* ---- 여행: 지도 ---- */
let lmap=null;
function loadCss(h){if(document.querySelector('link[href="'+h+'"]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href=h;document.head.appendChild(l)}
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]')&&(src.indexOf('leaflet')<0||window.L))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('스크립트 로드 실패(네트워크 확인)'));document.head.appendChild(s)})}
const dayIdx=(t,d)=>d&&t.start?diffDays(t.start,d):-1;
const pinsSorted=t=>t.model===2?pinsDerived(t):lst(t,'pins').sort((a,b)=>(a.day||'9').localeCompare(b.day||'9')||num(a.ord)-num(b.ord));
const hasLL=p=>p.lat!=null&&p.lat!=='';
function gDirUrl(ps){if(!ps.length)return'';const ll=p=>p.lat+','+p.lng;if(ps.length===1)return mapUrl(ll(ps[0]));return 'https://www.google.com/maps/dir/?api=1&origin='+ll(ps[0])+'&destination='+ll(ps[ps.length-1])+(ps.length>2?'&waypoints='+encodeURIComponent(ps.slice(1,-1).map(ll).join('|')):'')+'&travelmode=driving'}
function myMapEmbed(u){if(!u)return'';const m=/[?&]mid=([^&#]+)/.exec(u);return m?'https://www.google.com/maps/d/embed?mid='+m[1]:''}
function gEmbed(t,ps){
  const ll=p=>p.lat+','+p.lng;
  if(cfg.gkey){if(ps.length>1)return 'https://www.google.com/maps/embed/v1/directions?key='+encodeURIComponent(cfg.gkey)+'&origin='+ll(ps[0])+'&destination='+ll(ps[ps.length-1])+(ps.length>2?'&waypoints='+ps.slice(1,-1).slice(0,20).map(ll).join('|'):'')+'&mode=driving';const c=ps[0];return 'https://www.google.com/maps/embed/v1/place?key='+encodeURIComponent(cfg.gkey)+'&q='+(c?ll(c):encodeURIComponent(t.dest||''))}
  if(ps.length>1)return 'https://maps.google.com/maps?saddr='+ll(ps[0])+'&daddr='+ps.slice(1).map(ll).join('+to:')+'&output=embed';
  const c=ps[0]||{lat:t.lat,lng:t.lng};return 'https://maps.google.com/maps?q='+(c.lat?ll(c):encodeURIComponent(t.dest||''))+'&z=11&output=embed';
}
/* ---- 지도·동선: 오른쪽 칸(전체=날짜 요약 / 날짜=순서·구간) + 아래 전체 흐름 ---- */
function pinLegs(t,ps){let tot=0,warn=0;const legs=ps.map((p,k)=>{if(!k)return null;const a=ps[k-1];if(!hasLL(a)||!hasLL(p))return null;const pl=q=>(t.plan||{})[q._pid]||{date:q.day,time:'99',title:q.name},l=legOf(t,{lat:+a.lat,lng:+a.lng},{lat:+p.lat,lng:+p.lng},pl(a),pl(p));tot+=l.m;if(l.m>=60)warn++;return l});return{legs,tot,warn,miss:ps.filter(p=>!hasLL(p)).length}}
const hm=m=>m>=60?Math.floor(m/60)+'시간 '+(m%60)+'분':m+'분';
function mapSide(t,sel,days,all){const by={};all.forEach(p=>{(by[p.day||'']=by[p.day||'']||[]).push(p)});
  if(sel==='all'){const ks=days.filter(d=>by[d]).concat(by['']?['']:[]);if(!ks.length)return '<div class="empty">아직 핀이 없습니다</div>';
    return ks.map(d=>{const ps=by[d],i=dayIdx(t,d),c=i>=0?DAY_COLORS[i%8]:'#64748b',r=pinLegs(t,ps),w=r.warn+r.miss;
      return '<div class="msc" data-act="mapDay" data-v="'+(d||'none')+'"><div class="msh" style="border-color:'+c+'"><b style="color:'+c+'">'+(d?'D'+(i+1)+' '+md(d):'미지정')+'</b><span>'+ps.length+'곳'+(r.tot?' · 🚗 '+hm(r.tot):'')+'</span>'+(w?'<span class="w">⚠ '+w+'</span>':'<span class="okc">✓</span>')+'<span class="go">이 날 보기 ›</span></div><div class="msf">'+esc(ps[0].name)+(ps.length>1?' → '+(ps.length>2?'… → ':'')+esc(ps[ps.length-1].name):'')+'</div></div>'}).join('')}
  const key=sel==='none'?'':sel,ps=by[key]||[],i=dayIdx(t,key),c=i>=0?DAY_COLORS[i%8]:'#64748b';if(!ps.length)return '<div class="empty">이 날 핀이 없습니다</div>';const r=pinLegs(t,ps);
  const off=ui.kOff||{},inc=ps.filter(p=>hasLL(p)&&!off[p.id]),lk=ui.kLeg,lg=lk>0&&lk<inc.length?[inc[lk-1],inc[lk]]:null,nOf={};ps.forEach((p,k)=>nOf[p.id]=k+1);
  const ctl='<div class="lgbar">'+(lg?'<button class="btn ghost sm" data-act="kLegGo" data-v="-1"'+(lk<=1?' disabled':'')+'>‹ 이전</button><b>구간 '+nOf[lg[0].id]+' → '+nOf[lg[1].id]+'</b><span class="note">'+esc(lg[0].name.slice(0,10))+' → '+esc(lg[1].name.slice(0,10))+'</span><button class="btn sm" data-act="kLegGo" data-v="1"'+(lk>=inc.length-1?' disabled':'')+'>다음 ›</button><button class="btn ghost sm" data-act="kLegOff">전체 보기</button>':(inc.length>1?'<button class="btn sm" data-act="kLegGo" data-v="1">🧭 구간별로 보기 (1→2부터)</button>':'')+'<button class="btn ghost sm" data-act="kOffAll" data-v="'+key+'" data-on="1">모두 선택</button><button class="btn ghost sm" data-act="kOffAll" data-v="'+key+'">모두 해제</button>')+'</div><div class="note" style="margin:-2px 0 6px">체크를 끄면 그 장소를 빼고 동선을 그립니다 · 구간(↓ 줄)을 누르면 그 구간만 봅니다</div>';
  return '<div class="msd"><b style="color:'+c+'">'+(key?'D'+(i+1)+' '+md(key):'미지정')+'</b> <span class="note">'+ps.length+'곳'+(r.tot?' · 이동 약 '+hm(r.tot):'')+(r.miss?' · 위치 미확인 '+r.miss:'')+'</span></div>'+(key&&(t.scope||'국내')==='국내'&&isMob()?'<div class="btns" style="margin:4px 0">'+naverDayBtns(t,key)+'</div>':'')+ctl+
    ps.map((p,k)=>{const li=inc.indexOf(p),onL=lg&&lg[1]===p,lgOk=li>0&&inc[li-1]===ps[k-1];return (r.legs[k]?'<div class="mleg'+(onL?' on':'')+(lgOk?' pick':'')+'"'+(lgOk?' data-act="kLegSet" data-v="'+li+'"':'')+'>↓ '+r.legs[k].how+' 약 '+r.legs[k].m+'분 · '+r.legs[k].km.toFixed(1)+'km'+((t.scope||'국내')==='국내'?' <a class="klink" target="_blank" rel="noopener" href="'+esc(kakaoLeg({lat:+ps[k-1].lat,lng:+ps[k-1].lng,name:ps[k-1].name},{lat:+p.lat,lng:+p.lng,name:p.name}))+'">🟡 카카오</a>':'')+'</div>':(k?'<div class="mleg">↓</div>':''))+
      '<div class="mli'+(off[p.id]?' off':'')+(lg&&lg.indexOf(p)>=0?' hl':'')+'"><input type="checkbox" class="kchk" data-act="kOff" data-id="'+p.id+'"'+(off[p.id]?'':' checked')+' title="동선에 포함"><span class="mpn" style="background:'+c+'">'+(k+1)+'</span><span class="grow" data-act="edit" data-k="pins" data-id="'+p.id+'">'+esc(p.name)+(key?'':nodayWhy(t,p))+(hasLL(p)&&!geoOut(t,p)?'':' <button class="chip warn tchg" data-act="locFix" data-id="'+p.id+'">'+(hasLL(p)?'⚠ 위치 확인 필요':'📍 위치 지정')+'</button>')+(p.addr?'<small class="maddr">'+esc(p.addr)+'</small>':'')+'</span><span class="mpbt">'+(hasLL(p)?'<button class="ib sm" data-act="locFix" data-id="'+p.id+'" title="위치(주소) 수정">📍</button>':'')+'<button class="ib sm" data-act="pinMove" data-id="'+p.id+'" data-v="-1">↑</button><button class="ib sm" data-act="pinMove" data-id="'+p.id+'" data-v="1">↓</button></span></div>'}).join('')}
function mapFlow(t,sel,all){const by={};all.forEach(p=>{(by[p.day||'']=by[p.day||'']||[]).push(p)});const ks=Object.keys(by).sort((a,b)=>(a||'9').localeCompare(b||'9'));if(!ks.length)return'';
  return '<div class="card"><h3>📋 전체 일정 흐름 <span class="note">날짜를 누르면 위에서 그 날을 크게 봅니다 · 장소를 누르면 수정</span></h3>'+ks.map(d=>{const ps=by[d],i=dayIdx(t,d),c=i>=0?DAY_COLORS[i%8]:'#64748b',on=(sel==='none'&&!d)||sel===d;
    return '<div class="mfr'+(on?' sel':'')+'"><div class="mfh" style="background:'+c+'" data-act="mapDay" data-v="'+(d||'none')+'">'+(d?'D'+(i+1):'미지정')+'<small>'+(d?md(d)+' · ':'')+ps.length+'곳</small></div><div class="mff">'+ps.map((p,k)=>'<span class="mfc'+(hasLL(p)?'':' m')+'" data-act="edit" data-k="pins" data-id="'+p.id+'"><span class="mpn" style="background:'+c+'">'+(k+1)+'</span>'+esc(p.name)+'</span>').join('<span class="arr">→</span>')+'</div></div>'}).join('')+'</div>'}
/* ---- 지도 앱에 저장하기: 여행 장소를 카카오맵·네이버지도(해외는 구글 지도)에서 바로 열어 즐겨찾기 폴더에 저장, 저장 여부를 체크 ---- */
const MS_SKIP=/^(출발|귀가|취침|이동|휴식|기상|숙소 (휴식|복귀|저녁)|조식|체크아웃|체크인|입실|퇴실|짐 정리)|출발$|귀가$|이동$/;
function msName(n){const ps=String(n||'').split(/\s+[—–-]\s+/).map(x=>x.trim()).filter(Boolean);let x=ps.length>1&&!(MEALW.test(ps[0].replace(/\s/g,''))||/^(입실|체크인|숙소)/.test(ps[0]))?ps[0]:ps[ps.length-1]||'';
  return x.replace(/\[[^\]]*\]|\([^)]*\)/g,' ').replace(/\s+\d+\s*(인|박|매|명|일)(\s.*)?$/,'').replace(/\s+(매표·?입장|관람|입장)$/,'').replace(/\s+/g,' ').trim()}
function msItems(t){const seen={},out=[],add=(name,q,date,time,src)=>{const nm=msName(name),qq=(q&&String(q).trim())||'';const disp=qq||nm;if(!disp||disp.length<2||MS_SKIP.test(nm)||/주차료|요금|입장권|티켓|예약금/.test(nm))return;
    const k=_nk(disp);const ex=seen[k]||out.find(o=>_nk(o.name)===_nk(nm)||_nk(o.q)===_nk(nm)||(qq&&_nk(o.name)===_nk(qq)));
    if(ex){if(nm!==ex.name&&ex.also.indexOf(nm)<0&&ex.also.length<3)ex.also.push(nm);if(date&&(!ex.date||date<ex.date)){ex.date=date;ex.time=time}return}
    seen[k]={k,name:disp,q:disp,also:nm!==disp?[nm]:[],date:date||'',time:time||'',src};out.push(seen[k])};
  lst(t,'plan').forEach(p=>{const pl=lnPlace(t,'plan',p);add(pl?pl.name:p.title,(pl&&pl.q)||(p.place&&msName(p.place)),p.date,p.time,'일정')});
  lst(t,'res').filter(r=>/숙|호텔|펜션|리조트|휴양림/.test((r.type||'')+(r.title||''))).forEach(r=>add(r.title,r.place?msName(r.place):'',r.date,'','숙소'));
  lst(t,'places').filter(x=>x.status!=='제외').forEach(x=>add(x.name,x.q,'','','가볼곳'));
  return out.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'').localeCompare(b.time||''))}
function msLinks(t,it){const f=pkInfo(t,it),L=mapSearch(it.q,f.lat?{lat:f.lat,lng:f.lng}:null);
  return isDom(t)?[['k','🟡 카카오맵',L.k],['n','🟢 네이버지도',L.n]]:[['g','🔵 구글 지도',L.g],['n','🟢 네이버지도',L.n]]}
function pkInfo(t,x){const nk=_nk(x.name),hit=o=>o&&(_nk(o.name||o.title||'')===nk||_nk(o.q||o.place||'')===nk||_nk(msName(o.name||o.title||''))===nk);
  const pl=lst(t,'places').find(hit),pn=lst(t,'pins').find(p=>hit(p)&&hasLL(p)),pp=lst(t,'plan').find(p=>hit(p)&&hasLL(p)),c=(pl&&hasLL(pl)&&pl)||pn||pp||null,ty=(pl&&pl.type)||'';
  const cat=x.src==='숙소'||ty==='숙소'?'숙소':ty==='식당·카페'?(/카페|커피|베이커리|빵/.test(x.name)?'카페':'식당'):/놀이|체험|물놀이/.test(ty)?'실내체험':/식당|막국수|설렁탕|국밥|순대|닭갈비|돌솥|식당|맛집/.test(x.name)?'식당':/카페|커피/.test(x.name)?'카페':'관광지';
  return{addr:(pl&&pl.addr)||(c&&c.addr)||'',lat:c?(+c.lat).toFixed(6):'',lng:c?(+c.lng).toFixed(6):'',cat,memo:(pl&&(pl.memo||pl.tip))||''}}
function pkText(t){const its=msItems(t);return PK_RULES+'(여행: '+(t.name||'')+(t.dest?' / 지역: '+t.dest:'')+' — 즐겨찾기 폴더 이름은 "'+(t.name||'여행')+'"로 해 줘)\n'+its.map((x,i)=>{const f=pkInfo(t,x);return (i+1)+'. '+x.name+[f.addr&&'주소: '+f.addr,f.lat&&'좌표: '+f.lat+','+f.lng,'분류(추정): '+f.cat,x.also.length&&'관련 일정: '+x.also.join(', '),x.date&&'방문: '+md(x.date)+(x.time?' '+x.time:'')].filter(Boolean).map(v=>' | '+v).join('')}).join('\n')}
function viewMapSave(t){const its=msItems(t),sv=t.mapSave||{},dom=isDom(t),apps=dom?['k','n']:['g','n'],an={k:'카카오',n:'네이버',g:'구글'},app=ui.msApp||apps[0],done=its.filter(x=>(sv[x.k]||{})[app]).length;
  let h='<div class="card"><h3>⭐ 지도 앱에 저장하기 <span class="note">'+esc(t.name)+' · '+its.length+'곳</span></h3>'+
    '<div class="chips" style="margin-bottom:8px">'+apps.map(a=>'<button class="fc '+(app===a?'on':'')+'" data-act="msApp" data-v="'+a+'">'+an[a]+' 저장 현황 '+its.filter(x=>(sv[x.k]||{})[a]).length+'/'+its.length+'</button>').join('')+(done<its.length?'<button class="fc" data-act="msNext">▶ 다음 장소 열기</button>':'')+'</div>'+
    '<div class="notebox" style="margin-bottom:8px;font-size:12.5px"><b>🥒 피클 AI로 한 번에 저장</b> — 규칙과 장소 목록(주소·좌표·분류 포함)을 복사해 피클 AI에 붙여넣으면 네이버·카카오 즐겨찾기에 한꺼번에 담아 줍니다.<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="pkCopy">📋 피클 AI용 목록 복사 ('+its.length+'곳)</button><button class="btn ghost sm" data-act="pkView">내용 미리보기</button></div>'+(ui.pkView?'<pre class="mono" style="white-space:pre-wrap;max-height:240px;overflow:auto;font-size:11.5px;margin-top:6px">'+esc(pkText(t))+'</pre>':'')+'</div>'+
    '<details class="note" style="margin-bottom:8px"'+(Object.keys(sv).length?'':' open')+'><summary style="cursor:pointer">하나씩 직접 저장하는 방법</summary><ol style="margin:4px 0;padding-left:18px"><li>'+an[app]+' 지도 앱에서 이 여행용 폴더(예: "'+esc(t.name)+'")를 하나 만들어 두세요.</li><li>장소 옆 버튼을 누르면 그 지도 앱에서 장소가 검색된 화면이 열립니다. 맞는 장소를 눌러 ☆저장 → 만든 폴더를 고르세요.</li><li>이 화면으로 돌아오면 방금 연 장소가 자동으로 "저장함"으로 바뀝니다. 잘못 체크됐으면 눌러서 해제하세요.</li></ol>지도 앱의 즐겨찾기 폴더는 바깥에서 한 번에 넣는 공식 기능이 없어, 한 곳씩 여는 방식입니다.</details>'+
    (its.length?its.map((x,i)=>{const s=sv[x.k]||{},L=msLinks(t,x);return '<div class="msr'+(s[app]?' ok':'')+(ui.msLast===x.k?' last':'')+'"><button class="msck" data-act="msTgl" data-v="'+x.k+'" title="저장 여부">'+(s[app]?'✓':'')+'</button><div class="grow"><b>'+esc(x.name)+'</b><small>'+[x.date?md(x.date)+(x.time?' '+x.time:''):'',x.src,x.also.length?'일정: '+x.also.join(', '):''].filter(Boolean).map(esc).join(' · ')+'</small></div><span class="msb">'+L.map(l=>'<a class="btn ghost sm'+(l[0]===app?'':' dim')+'" href="'+esc(l[2])+'" target="tcmap_'+l[0]+'" data-ms="'+x.k+'" data-app="'+l[0]+'">'+l[1]+'</a>').join('')+'</span></div>'}).join(''):'<div class="empty">일정이나 가볼곳에 장소를 넣으면 여기에 나옵니다.</div>')+'</div>';
  return h}
/* ---- 구조 단순화(장소 카드) — 1단계: 백업 + 합치기 미리보기(데이터 변경 없음) ---- */
function migPlan(t){const cards=[],byId={},byNk={},act=[],dup=[],pinAuto=[];
  const card=(pl,name,isNew)=>{const k=pl?pl.id:'n:'+_nk(name);if(byId[k])return byId[k];const c={k,id:pl?pl.id:null,name:pl?pl.name:name,isNew:!pl,plans:[],res:[],pins:[],cost:0};byId[k]=c;byNk[_nk(c.name)]=c;if(pl&&pl.q)byNk[_nk(pl.q)]=c;cards.push(c);return c};
  lst(t,'places').forEach(x=>card(x));
  const find=(txt,q)=>{const m=lnMatch(t,txt,q);if(m)return card(m);const a=_nk(msName(q||'')),b=_nk(msName(txt));return byNk[a]||byNk[b]||null};
  lst(t,'plan').forEach(p=>{const pl=(p.from||'').startsWith('place:')&&(t.places||{})[p.from.slice(6)];let c=pl?card(pl):find(p.title,p.place);
    if(!c){const nm=msName(p.place)||(MS_SKIP.test(msName(p.title))?'':msName(p.title));if(!nm||nm.length<2){act.push(p);return}c=card(null,nm,true)}c.plans.push(p)});
  lst(t,'res').filter(r=>r.status!=='취소').forEach(r=>{let c=find(r.title,r.place);if(!c)c=card(null,msName(r.title)||r.title,true);c.res.push(r)});
  cards.forEach(c=>{c.res.forEach(r=>{c.plans.filter(p=>p.date===r.date&&(!num(p.cost)||dupRes(t,p))&&/숙박|숙소|입실|체크인/.test(p.title+(p.cat||''))).forEach(p=>{if(dup.indexOf(p)<0)dup.push(p)})});
    c.cost=c.res.reduce((a,r)=>a+toKrw(t,r.cost,r.cur,r.rate),0)+c.plans.filter(p=>dup.indexOf(p)<0).reduce((a,p)=>a+(dupRes(t,p)?0:num(p.cost)),0)});
  lst(t,'pins').forEach(n=>{const sameP=lst(t,'plan').find(p=>(p.date||'')===(n.day||'')&&(p.title===n.name||(n.q&&p.place===n.q)));if(sameP){n._plan=sameP.id;pinAuto.push(n);return}
    let c=(n.place&&byId[n.place])||(hasLL(n)?(()=>{let best=null,bd=0.3;lst(t,'places').forEach(x=>{if(hasLL(x)){const dd=hav(x,n);if(dd<bd){bd=dd;best=x}}});return best?card(best):null})():null)||find(n.name,n.q);if(!c){const nm=msName(n.q||n.name);if(!nm||nm.length<2||MS_SKIP.test(nm)){pinAuto.push(n);return}c=card(null,nm,true)}c.pins.push(n)});
  const nowCost=sum(lst(t,'res').filter(r=>r.status!=='취소').map(r=>toKrw(t,r.cost,r.cur,r.rate)))+sum(planV(t).map(p=>dupRes(t,p)?0:num(p.cost)));
  return{cards:cards.filter(c=>c.plans.length||c.res.length||c.pins.length||!c.isNew),act,dup,pinAuto,nowCost,newCost:sum(cards.map(c=>c.cost))+sum(act.map(p=>num(p.cost)))}}
function migSuggest(t,c){if(!c.isNew)return'';if(c.res.length&&!c.plans.length&&c.res.every(r=>/항공|렌터카|교통/.test(r.type||'')))return'skip';const tt=c.plans.map(p=>p.title).join(' ');if(c.plans.length&&c.plans.every(p=>/출발|귀가|도착|집/.test(p.title))&&!c.res.length)return'home';
  if(c.res.length&&!c.plans.length&&/주차|요금|입장권|티켓|보증금|수수료/.test(c.name)){const lodge=lst(t,'res').find(r=>/숙/.test(r.type||'')&&r.card&&t.places[r.card]);const lp=lodge?lodge.card:(lst(t,'places').find(x=>/휴양림|호텔|리조트|펜션|숙소/.test(x.name+(x.type||'')))||{}).id;return lp||''}
  const bg=x=>{x=_nk(x);const o=new Set();for(let i=0;i<x.length-1;i++)o.add(x.slice(i,i+2));return o},a=bg(c.name);let best=null,bn=0;lst(t,'places').forEach(x=>{const b=bg(x.name);let n=0;a.forEach(y=>{if(b.has(y))n++});if(n>bn){bn=n;best=x}});return bn>=3?best.id:'new'}
function migSheet(t){if(t.model===2)return openSheet('🧩 장소 카드 구조','<div class="notebox ok">이 여행은 이미 장소 카드 구조로 바뀌었습니다. 지도 핀은 일정·카드 위치로 자동 표시됩니다.</div>',true);const m=migPlan(t),used=m.cards.filter(c=>c.plans.length||c.res.length),idle=m.cards.filter(c=>!c.plans.length&&!c.res.length),nw=m.cards.filter(c=>c.isNew);
  const opts=c=>{const sg=migSugg[c.k];return '<select class="migsel" data-k="'+esc(c.k)+'" style="margin-top:4px;width:100%"><option value="new"'+(sg==='new'?' selected':'')+'>새 카드로 만들기</option><option value="home"'+(sg==='home'?' selected':'')+'>🏠 집(출발·도착지)으로</option><option value="skip"'+(sg==='skip'?' selected':'')+'>카드 없이 두기(항공·교통)</option>'+lst(t,'places').sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(x=>'<option value="'+x.id+'"'+(sg===x.id?' selected':'')+'>'+(/주차|요금|입장권|티켓/.test(c.name)?'비용으로 붙이기 → ':'기존 카드와 합치기 → ')+esc(x.name)+'</option>').join('')+'</select>'};
  const migSugg={};m.cards.forEach(c=>migSugg[c.k]=migSuggest(t,c));ui.migKeys=m.cards.filter(c=>c.isNew).map(c=>c.k);
  const row=c=>'<div class="mgr"><b>'+esc(c.name)+'</b>'+(c.isNew?' <span class="chip warn">새 카드</span>':'')+'<small>'+[c.plans.length&&'일정 '+c.plans.length+'('+[...new Set(c.plans.map(p=>md(p.date||'')))].join(', ')+')',c.res.length&&'예약 '+c.res.length+'('+c.res.map(r=>r.status||'').join(',')+')',c.pins.length&&'핀 '+c.pins.length,c.cost&&won(c.cost)].filter(Boolean).join(' · ')+'</small>'+(c.isNew?opts(c):'')+'</div>';
  openSheet('🧩 장소 카드로 합치기 — 미리보기','<div class="notebox ok" style="font-size:12.5px">아직 아무것도 바뀌지 않았습니다. 아래처럼 합쳐질 예정입니다.</div>'+
    '<div class="hmon" style="margin:8px 0"><div><span class="note">장소 카드</span><b>'+m.cards.length+'장</b><span class="note">새로 생김 '+nw.length+'</span></div><div><span class="note">사라지는 중복</span><b>'+(m.dup.length+m.pinAuto.length)+'개</b><span class="note">일정 '+m.dup.length+' · 핀 '+m.pinAuto.length+'</span></div><div><span class="note">예산 합계</span><b>'+won(m.newCost)+'</b><span class="note">지금 '+won(m.nowCost)+'</span></div></div>'+
    '<h4 style="margin:10px 0 4px">📅 일정·예약이 있는 카드 '+used.length+'</h4>'+used.map(row).join('')+
    (m.dup.length?'<h4 style="margin:10px 0 4px">🗑 예약과 겹쳐 없어질 일정 '+m.dup.length+'</h4>'+m.dup.map(p=>'<div class="mgr"><small>'+md(p.date||'')+' '+(p.time||'')+' '+esc(p.title)+'</small></div>').join(''):'')+
    (m.act.length?'<h4 style="margin:10px 0 4px">🕒 장소 없는 활동 '+m.act.length+' <span class="note">(카드 없이 일정에만 남음)</span></h4><div class="note">'+m.act.map(p=>esc(p.title)).join(' · ')+'</div>':'')+
    '<h4 style="margin:10px 0 4px">📍 지도 핀 <span class="note">따로 저장하지 않고 일정·카드 위치로 자동 표시</span></h4><div class="note">일정과 같은 핀 '+m.pinAuto.length+'개는 자동 표시로 바뀌고, 나머지 '+sum(m.cards.map(c=>c.pins.length))+'개는 카드 위치로 들어갑니다.</div>'+
    (idle.length?'<h4 style="margin:10px 0 4px">💡 아직 일정에 없는 가볼곳 카드 '+idle.length+'</h4><div class="note">'+idle.map(c=>esc(c.name)).join(' · ')+'</div>':'')+
    '<div class="btns" style="margin-top:12px"><button class="btn ghost" data-act="migBackup">💾 지금 전체 백업</button><button class="btn" data-act="migGo">✅ 이대로 합치기 실행</button></div><div class="note">실행하면 먼저 전체 백업(파일+클라우드)을 만든 뒤 이 여행만 합칩니다. 다른 여행은 그 여행을 열고 따로 실행합니다.</div>',true)}
async function migBackup(){const at=new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='tripcrew-backup-'+at+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  let cloud=false;if(db&&cfg.room){try{await db.ref('rooms/'+cfg.room+'_bak/'+at).set(JSON.parse(JSON.stringify({at:Date.now(),ver:APP_VER,trips:S.trips||{},prefs:S.prefs||{},trash:S.trash||{}})));cloud=true}catch(e){}}
  toast('백업했습니다 · 파일 다운로드'+(cloud?' + 클라우드 스냅샷('+at+')':''))}
/* ---- 장소 카드 구조(model 2): 지도 핀은 저장하지 않고 일정·카드·집 위치에서 자동으로 만든다 ---- */
const homeLoc=()=>{const h=S.prefs&&S.prefs.home;return h&&hasLL(h)?h:null};
function pinsDerived(t){const out=[],P=t.places||{},home=homeLoc(),ord={};let last=null;
  const ents=lst(t,'plan').filter(p=>p.date).slice();lst(t,'res').filter(r=>r.status!=='취소'&&r.card&&P[r.card]&&r.date&&!/숙|교통|항공/.test(r.type||'')&&!/주차|요금|보증금|수수료/.test(r.title||'')).forEach(r=>{if(!ents.some(p=>p.date===r.date&&p.from==='place:'+r.card))ents.push({id:'R:'+r.id,_res:r.id,date:r.date,time:r.time||'',title:r.title,from:'place:'+r.card})});
  ents.sort((a,b)=>(a.date+(a.time||'99:99')).localeCompare(b.date+(b.time||'99:99'))),void 0;ents.forEach(p=>{
    const card=(p.from||'').startsWith('place:')?P[p.from.slice(6)]:null,isHome=p.from==='home';if(!card&&!isHome&&!p.place&&!hasLL(p))return;
    const loc=isHome?home:(card&&hasLL(card)?card:(hasLL(p)?p:null)),key=isHome?'home':card?'c'+card.id:'p'+p.id;
    if(last&&last.day===p.date&&last._key===key){last.names.push(p.title);return}
    ord[p.date]=(ord[p.date]||0)+1;last={id:'v:'+p.id,_pid:p.id,_key:key,_card:card?card.id:null,_home:isHome,name:p.title,names:[p.title],q:isHome?(home?home.q||'집':'집'):card?(card.q||card.name):(p.place||lnCore(p.title)),lat:loc?+loc.lat:null,lng:loc?+loc.lng:null,addr:(loc&&loc.addr)||'',day:p.date,ord:ord[p.date],place:card?card.id:null};out.push(last)});
  out.forEach(x=>{if(x.names.length>1)x.name=(x._home?'🏠 집':x._card?P[x._card].name:lnCore(x.names[0]))+' · '+x.names.map(n=>String(n).split(/\s+[—–-]\s+/)[0]).join('·')});
  const used=new Set(out.map(x=>x._card).filter(Boolean));
  lst(t,'places').filter(x=>x.status==='확정'&&!used.has(x.id)&&hasLL(x)).forEach((x,i)=>out.push({id:'c:'+x.id,_card:x.id,name:x.name,names:[x.name],q:x.q||x.name,lat:+x.lat,lng:+x.lng,addr:x.addr||'',day:'',ord:i+1,place:x.id}));
  lst(t,'pins').forEach(p=>out.push(p));
  return out.sort((a,b)=>(a.day||'9').localeCompare(b.day||'9')||num(a.ord)-num(b.ord))}
function pinRef(t,id){id=String(id||'');if(id.startsWith('v:R:')){const r=(t.res||{})[id.slice(4)];return r&&r.card?{k:'places',id:r.card}:null}if(id.startsWith('v:')){const p=(t.plan||{})[id.slice(2)];if(!p)return null;if(p.from==='home')return{k:'home'};if((p.from||'').startsWith('place:')&&(t.places||{})[p.from.slice(6)])return{k:'places',id:p.from.slice(6)};return{k:'plan',id:p.id}}
  if(id.startsWith('c:'))return{k:'places',id:id.slice(2)};return (t.pins||{})[id]?{k:'pins',id}:null}
function refObj(t,r){return !r?null:r.k==='home'?(S.prefs.home||{name:'집'}):(t[r.k]||{})[r.id]}
function writeLoc(t,r,lat,lng,addr){if(!r)return;lat=+(+lat).toFixed(6);lng=+(+lng).toFixed(6);if(r.k==='home'){put('prefs/home/lat',lat,true);put('prefs/home/lng',lng,true);put('prefs/home/addr',addr||null);return}
  const old=refObj(t,r);if(old&&r.k!=='plan')lnSync(t,r.k,old,Object.assign({},old,{lat,lng,addr:addr||''}));const B='trips/'+t.id+'/'+r.k+'/'+r.id+'/';put(B+'lat',lat,true);put(B+'lng',lng,true);put(B+'addr',addr||null)}
/* 기존 데이터를 장소 카드 구조로 합치기(실행 전 자동 백업) */
async function migRun(t,ch){ch=ch||{};await migBackup();t=S.trips[t.id];lnAuto(t);t=S.trips[t.id];const B='trips/'+t.id+'/',m=migPlan(t),stat={card:0,link:0,out:0,pin:0,home:0};
  const firstLL=c=>[...c.pins,...c.plans].find(hasLL);
  for(const c of m.cards){const pick=ch[c.k]||'';let id=c.id;
    if(c.isNew&&pick==='skip')continue;
    if(c.isNew){if(pick==='home'){const ll=firstLL(c);if(!homeLoc()&&ll)put('prefs/home',{name:'집',q:c.name,lat:+ll.lat,lng:+ll.lng},true);c.plans.forEach(p=>{put(B+'plan/'+p.id+'/from','home',true);stat.home++});continue}
      if(pick&&pick!=='new'&&(t.places||{})[pick])id=pick;
      else{id=uid();const ll=firstLL(c),isFood=c.plans.concat(c.res).some(x=>(x.cat||'')==='식비'||/점심|저녁|아침|식당|막국수|국밥|설렁탕|갈비|카페/.test(x.title||''));
        if(c.res.length&&!c.plans.length&&/주차|요금|입장권|티켓|보증금|수수료/.test(c.name)){/* 비용만 있는 항목: 고른 카드에 비용으로 붙임 */const to=pick&&(t.places||{})[pick]?pick:null;c.res.forEach(r=>put(B+'res/'+r.id+'/card',to,true));continue}
        put(B+'places/'+id,Object.assign({id,name:c.name,q:c.name,type:isFood?'식당·카페':'명소',status:c.plans.length||c.res.length?'확정':'후보',ts:Date.now()},ll?{lat:+ll.lat,lng:+ll.lng}:{}),true);stat.card++}}
    c.plans.forEach(p=>{if(p.from!=='place:'+id){put(B+'plan/'+p.id+'/from','place:'+id,true);stat.link++}});c.res.forEach(r=>{put(B+'res/'+r.id+'/card',id,true);stat.link++});
    const cur=(S.trips[t.id].places||{})[id];if(cur&&!hasLL(cur)){const ll=firstLL(c);if(ll){put(B+'places/'+id+'/lat',+ll.lat,true);put(B+'places/'+id+'/lng',+ll.lng,true)}}}
  m.pinAuto.forEach(n=>{if(!n._plan||!hasLL(n))return;const T2=S.trips[t.id],p=(T2.plan||{})[n._plan];if(!p)return;const cid=(p.from||'').startsWith('place:')?p.from.slice(6):null,c=cid&&(T2.places||{})[cid];
    if(c&&!hasLL(c)){put(B+'places/'+cid+'/lat',+n.lat,true);put(B+'places/'+cid+'/lng',+n.lng,true)}else if(!c&&p.from!=='home'&&!hasLL(p)){put(B+'plan/'+p.id+'/lat',+n.lat,true);put(B+'plan/'+p.id+'/lng',+n.lng,true)}});
  m.dup.forEach(p=>{planOut(S.trips[t.id],p.id);stat.out++});
  lst(S.trips[t.id],'pins').forEach(p=>{put(B+'pins/'+p.id,null,true);stat.pin++});
  put(B+'model',2);return stat}
/* 동선에 없는 가볼곳(후보 등): 지도에만 흐리게 표시 — 현장에서 대체처를 고를 때 참고(동선·리스트에는 넣지 않음) */
function mapCands(t){const ps=pinsSorted(t),used=new Set(ps.map(p=>p.place||p._card).filter(Boolean)),nm=new Set(ps.map(p=>_nk(lnCore(p.name||''))));lst(t,'plan').forEach(p=>{if((p.from||'').startsWith('place:'))used.add(p.from.slice(6))});ps.forEach(p=>{if(!p.place&&!p._card){const m=lnMatch(t,p.name||'',p.q);if(m)used.add(m.id)}});
  const all=lst(t,'places').filter(x=>x.status!=='제외'&&!used.has(x.id)&&!nm.has(_nk(x.name)));return{on:all.filter(hasLL),miss:all.filter(x=>!hasLL(x))}}
/* 미지정 핀이 왜 생겼는지와 없애는 방법 */
function nodayWhy(t,p){const c=p._card&&(t.places||{})[p._card];if(!c)return '<small class="maddr">직접 저장한 핀 · <button class="lnk" data-act="pinDel" data-id="'+p.id+'">🗑 핀 지우기</button></small>';
  const rs=lst(t,'res').filter(r=>r.card===c.id&&r.status!=='취소'),nd=lst(t,'plan').filter(x=>!x.date&&cardOf(t,x)===c);
  return '<small class="maddr">'+(rs.length?'예약 「'+esc(rs[0].title||rs[0].type)+'」'+(rs.length>1?' 외 '+(rs.length-1)+'건':'')+'에 연결돼 확정 · ':'')+(nd.length?'날짜 없는 일정 '+nd.length+'줄 · ':'')+(!rs.length&&!nd.length?'확정 일정에 날짜 있는 줄이 없음 · ':'')+'<button class="lnk" data-act="toPlan" data-id="'+c.id+'">📅 일정에 넣기</button>'+(rs.length?' · <button class="lnk" data-act="noDayUnres" data-v="'+c.id+'">🔗 예약 연결 풀기</button>':'')+'</small>'}
function viewMap(t){if(t.model===2){resLinkMig(t);statusSync(t)}
  const all=pinsSorted(t),days=tripDays(t),sel=ui.mapDay;
  const shown=all.filter(p=>sel==='all'||(sel==='none'?!p.day:p.day===sel)),located=shown.filter(p=>hasLL(p)&&!geoOut(t,p)),pending=all.filter(p=>!hasLL(p)||geoOut(t,p));
  const mm=myMapEmbed(t.mymap);
  const dom=(t.scope||'국내')==='국내';if(!ui.mapModeSet)ui.mapMode=dom?'k':(ui.mapMode==='k'?'g':ui.mapMode);
  let h='<div class="subtabs l2">'+(dom?[['k','카카오 지도']]:[]).concat([['g','구글 지도'],['my','내 구글 지도'+(mm?'':' (미연동)')],['osm','핀 편집 지도']]).map(x=>'<button class="'+(ui.mapMode===x[0]?'on':'')+'" data-act="mapMode" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'<button class="'+(ui.mapMode==='save'?'on':'')+'" data-act="mapMode" data-v="save">⭐ 지도 앱에 저장</button><button data-act="lnAlignAll" title="가볼곳에서 고친 이름·검색어·위치를 지도 핀과 일정에 반영">🔄 가볼곳 정보로 맞추기</button><button data-act="gsetToggle">⚙️ 구글 지도 연동 설정</button></div>';
  if(ui.mapMode==='save')return h+viewMapSave(t);
  if(ui.gset)h+='<div class="gset"><b>내 구글 지도(My Maps) 연동</b><div class="note">Google 내 지도(mymaps.google.com)에서 이 여행 지도를 만들고 공유 → "링크가 있는 모든 사용자" 보기로 설정한 뒤 링크를 붙여넣으세요. 이 여행에 저장되고 공유 기기에서도 보입니다.</div><div style="display:flex;gap:6px;margin:6px 0 10px"><input class="inp" id="mymapUrl" value="'+esc(t.mymap||'')+'" placeholder="https://www.google.com/maps/d/edit?mid=…" style="flex:1"><button class="btn" data-act="mymapSave">저장</button></div><b>Google Maps API 키 (선택)</b><div class="note">Maps Embed API 키가 있으면 구글 지도 탭에 날짜별 경로가 정확히 그려집니다. 이 기기에만 저장되며, 리퍼러를 dazz9137.github.io로 제한해 발급하세요.</div><div style="display:flex;gap:6px;margin-top:6px"><input class="inp" id="gkeyIn" value="'+esc(cfg.gkey||'')+'" placeholder="AIza…" style="flex:1" autocomplete="off"><button class="btn" data-act="gkeySave">저장</button></div></div>';
  h+='<div class="chips"><button class="fc '+(sel==='all'?'on':'')+'" data-act="mapDay" data-v="all">전체 동선</button>'+days.map((d,i)=>'<button class="fc '+(sel===d?'on':'')+'" data-act="mapDay" data-v="'+d+'" style="'+(sel===d?'':'border-color:'+DAY_COLORS[i%8])+'">D'+(i+1)+' '+md(d)+'</button>').join('')+'<button class="fc '+(sel==='none'?'on':'')+'" data-act="mapDay" data-v="none">미지정</button></div>';
  h+='<div class="card" style="padding:10px"><div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap"><input class="inp" id="geoq" placeholder="장소 검색 후 핀 저장 (예: Yufuin Station)" style="flex:1;min-width:180px;font-size:15px"><button class="btn" data-act="geoSearch">검색</button>'+(ui.mapMode==='osm'?'<button class="btn '+(ui.mapAdd?'':'ghost')+'" data-act="mapAddMode">'+(ui.mapAdd?'지도 탭하여 추가 중…':'지도 탭으로 추가')+'</button>':'')+'</div><div id="geores"></div>';
  h+='<div class="mvw"><div class="mvmap">';
  if(ui.mapMode==='k')h+=(ui.locFor?'<div class="bsel" style="margin-bottom:8px">📍 <b>'+esc(ui.locFor.name)+'</b> — 지도에서 위치를 누르세요 <button class="btn ghost sm" data-act="locCancel">취소</button></div>':'')+'<div class="kbar">'+(ui.mapDay==='all'?tripDays(t).map((d,i)=>'<span><i style="background:'+DAY_COLORS[i%8]+'"></i>D'+(i+1)+'</span>').join(''):'')+'<span class="sp" id="kroad"></span>'+(()=>{const c=mapCands(t);return (c.on.length||c.miss.length)?'<button class="fc sm '+(ui.kCand!==false?'on':'')+'" data-act="kCand" title="동선에 없는 가볼곳을 지도에만 흐리게 표시">☆ 가볼곳 '+c.on.length+'</button>'+(c.miss.length?'<button class="fc sm" data-act="candGeo" title="위치가 없는 가볼곳의 위치를 찾습니다">위치 찾기 '+c.miss.length+'</button>':''):''})()+(ui.mapDay!=='all'?'<button class="fc sm '+(ui.kNames!==false?'on':'')+'" data-act="kNames">이름</button>':'')+'<button id="kfar" class="fc sm '+(ui.kHome?'on':'')+'" data-act="kHome">먼 곳(집 등) 포함</button></div><div id="kmap"'+(ui.locFor?' class="locmode"':'')+'></div><div class="note" style="margin-top:6px">전체 동선에서 번호를 누르면 그 날짜를 크게 봅니다. 같은 곳에 여러 번 가면 번호가 한 핀에 모입니다. 도로 경로는 오픈스트리트맵 도로망 기준의 참고용이며, 실제 길안내는 아래 🟡 카카오 버튼을 쓰세요.</div><div id="ktip" class="note"></div>';
  else if(ui.mapMode==='my')h+=mm?'<iframe class="gframe" src="'+esc(mm)+'" loading="lazy"></iframe>':'<div class="empty">내 구글 지도가 아직 연동되지 않았습니다.<br><br><button class="btn" data-act="gsetToggle">연동 설정 열기</button></div>';
  else if(ui.mapMode==='osm')h+=(ui.locFor?'<div class="bsel" style="margin-bottom:8px">📍 <b>'+esc(ui.locFor.name)+'</b> — 지도에서 위치를 누르세요 <button class="btn ghost sm" data-act="locCancel">취소</button></div>':'<div class="note" style="margin-bottom:6px">핀을 끌어서 위치를 옮길 수 있습니다.</div>')+'<div id="lmap"'+(ui.locFor?' class="locmode"':'')+'></div>';
  else h+=(dom?'<div class="notebox warn" style="margin-bottom:6px;font-size:12.5px">🚗 국내에서는 구글 지도가 아직 자동차 길찾기를 제공하지 않아, 경로가 <b>대중교통 기준</b>으로 그려집니다(구간마다 색이 다른 이유). 도로 경로는 <button class="btn sm" data-act="mapMode" data-v="k">카카오 지도</button>에서 확인하세요.</div>':'')+'<iframe class="gframe" src="'+esc(gEmbed(t,located))+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="note" style="margin-top:6px">'+(cfg.gkey?'Google Maps Embed API로 표시합니다.':'API 키 없이 표시하는 구글 지도입니다. 경로가 보이지 않으면 아래 "구글 지도 앱에서 열기"를 쓰거나 연동 설정에서 키·내 지도를 등록하세요.')+'</div>';
  h+='</div><div class="mvside">'+mapSide(t,sel,days,all)+'</div></div>';
  const pp=lst(t,'plan').filter(p=>!coordOf(t,p)&&!/^(이동|휴식|취침|귀가|숙소 휴식)/.test(p.title||'')).length;
  h+='<div class="btns">'+(located.length&&(t.scope||'국내')!=='국내'?'<a class="btn ghost sm" target="_blank" rel="noopener" href="'+gDirUrl(located)+'">구글 지도 앱에서 '+(sel==='all'?'전체':'이 날')+' 경로 열기</a>':'')+(pending.length+pp?'<button class="btn ghost sm" data-act="geoPending">위치 확인 필요 '+(pending.length?'핀 '+pending.length+'개':'')+(pending.length&&pp?' · ':'')+(pp?'일정 '+pp+'개':'')+' 다시 찾기</button>':'')+((t.scope||'국내')==='국내'&&!isMob()?'<span class="note">🟢 네이버지도 하루 동선은 휴대폰(네이버지도 앱)에서 열립니다</span>':'')+(ui.geoMiss&&ui.geoMiss.length?'<div class="note" style="width:100%">못 찾은 곳: '+ui.geoMiss.map(esc).join(', ')+' — 목록의 "📍 위치 지정"으로 지도에서 직접 찍어 주세요</div>':'')+'</div></div>';
  h+=mapFlow(t,sel,all);
  return h;
}
/* ---- 카카오 지도 (국내 기본): 날짜별 색 번호 핀 + 날짜별 동선선 ---- */
let kmap=null;
// 도로 경로: OSRM 공개 서버(키 없음, 오픈스트리트맵 도로망). 기기에 30일 캐시, 1초 간격 순차 조회
const ROAD_URL='https://router.project-osrm.org/route/v1/driving/';
function roadCache(){try{return JSON.parse(localStorage.getItem(KP+'roadc')||'{}')}catch(e){return {}}}
async function roadPath(pts){const key=pts.map(p=>(+p.lng).toFixed(4)+','+(+p.lat).toFixed(4)).join(';'),c=roadCache(),hit=c[key];
  if(hit&&Date.now()-hit.t<30*864e5)return hit;
  const wait=Math.max(0,(roadPath.last||0)+1100-Date.now());if(wait)await new Promise(r=>setTimeout(r,wait));roadPath.last=Date.now();
  const r=await fetch(ROAD_URL+key+'?overview=full&geometries=geojson');if(!r.ok)throw new Error('route '+r.status);const j=await r.json();
  if(j.code!=='Ok'||!j.routes||!j.routes[0])throw new Error(j.code||'noroute');const rt=j.routes[0];
  const step=Math.max(1,Math.ceil(rt.geometry.coordinates.length/400)),line=rt.geometry.coordinates.filter((x,i,a)=>i%step===0||i===a.length-1).map(x=>[+x[1].toFixed(5),+x[0].toFixed(5)]);
  const v={t:Date.now(),line,km:Math.round(rt.distance/100)/10,min:Math.round(rt.duration/60)},c2=roadCache();c2[key]=v;
  const ks=Object.keys(c2);if(ks.length>80)ks.sort((a,b)=>c2[a].t-c2[b].t).slice(0,ks.length-80).forEach(k=>delete c2[k]);
  try{localStorage.setItem(KP+'roadc',JSON.stringify(c2))}catch(e){}return v}
async function mountKakao(t){const el=$('#kmap');if(!el)return;let k;try{k=await kakaoReady()}catch(e){el.innerHTML='<div class="empty">카카오 지도를 불러오지 못했습니다. 잠시 뒤 다시 시도하거나 "핀 편집 지도"를 쓰세요.</div>';return}
  if(!$('#kmap'))return;const sel=ui.mapDay,off=ui.kOff||{},allDay=pinsSorted(t).filter(p=>sel==='all'||(sel==='none'?!p.day:p.day===sel)),nOf={};{const c={};allDay.forEach(p=>{const d=p.day||'';c[d]=(c[d]||0)+1;nOf[p.id]=c[d]})}
  const ps=allDay.filter(p=>hasLL(p)&&(sel==='all'||!off[p.id]));
  const map=kmap=new k.maps.Map(el,{center:new k.maps.LatLng(+t.lat||37.6,+t.lng||127.4),level:9});map.addControl(new k.maps.ZoomControl(),k.maps.ControlPosition.RIGHT);
  const LL=p=>new k.maps.LatLng(+p.lat,+p.lng);
  // 같은 위치(150m 이내) 핀은 하나로 묶기
  const groups={};ps.forEach(p=>{(groups[p.day||'']=groups[p.day||'']||[]).push(p)});
  const spots=[];Object.keys(groups).forEach(d=>{const i=dayIdx(t,d),col=i>=0?DAY_COLORS[i%8]:'#64748b';groups[d].forEach((p,n)=>{
    let s=spots.find(s=>hav(s.p,p)<0.15);if(!s){s={p,items:[]};spots.push(s)}s.items.push({p,d,n:nOf[p.id],i,col})})});
  // 시작 범위: 여행지 중심에서 30km 넘게 떨어진 곳(집 출발·귀가 등)은 제외 — 버튼으로 포함 가능
  const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]},cen=spots.length?{lat:med(spots.map(s=>+s.p.lat)),lng:med(spots.map(s=>+s.p.lng))}:null;
  const near=cen?spots.filter(s=>hav(s.p,cen)<30):[];let fit=ui.kHome||!near.length?spots:near,far=spots.length-near.length;
  const lk=ui.kLeg,inc=sel==='all'?[]:(groups[sel==='none'?'':sel]||[]),leg=sel!=='all'&&lk>0&&lk<inc.length?[inc[lk-1],inc[lk]]:null;
  if(leg)fit=spots.filter(s=>s.items.some(o=>leg.indexOf(o.p)>=0));
  const fb=$('#kfar');if(fb)fb.style.display=far?'':'none';
  const bounds=new k.maps.LatLngBounds();fit.forEach(s=>bounds.extend(LL(s.p)));
  if(fit.length>1)map.setBounds(bounds,50,50,50,50);else if(fit.length)map.setCenter(LL(fit[0].p));
  // 마커: 작은 번호 원. 이름은 날짜를 고른 경우에만(이름 표시 켜짐)
  const showName=sel!=='all'&&ui.kNames!==false;
  spots.forEach(s=>{const div=document.createElement('div');div.className='kmk2'+(leg&&!s.items.some(o=>leg.indexOf(o.p)>=0)?' dim':'');
    const its=sel==='all'&&s.items.length>2?s.items.slice(0,1):s.items,more=s.items.length-its.length;const nums=its.map(o=>'<i style="background:'+o.col+'">'+(sel==='all'&&o.d?'D'+(o.i+1)+'·':'')+o.n+'</i>').join('')+(more?'<i style="background:#334155">+'+more+'</i>':'');
    const names=[...new Set(s.items.map(o=>o.p.name))],nm=names[0].length>14?names[0].slice(0,14)+'…':names[0];
    div.innerHTML=nums+(showName?'<span>'+esc(nm)+(names.length>1?' 외 '+(names.length-1):'')+'</span>':'');
    div.title=s.items.map(o=>(o.d?'D'+(o.i+1)+'·':'')+o.n+' '+o.p.name).join('\n');
    div.onclick=ev=>{ev.stopPropagation();if(sel==='all'){ui.mapDay=s.items[0].d||'none';render();return}
      const tip=$('#ktip');if(tip)tip.innerHTML=s.items.map(o=>'<b style="color:'+o.col+'">'+o.n+'</b> '+esc(o.p.name)).join(' · ')};
    new k.maps.CustomOverlay({map,position:LL(s.p),content:div,yAnchor:.5,xAnchor:.5,zIndex:3})});
  k.maps.event.addListener(map,'click',e=>{if(!ui.locFor)return;const f=ui.locFor,ll=e.latLng;ui.locFor=null;{const old=(t[f.k]||{})[f.id];if(old)lnSync(t,f.k,old,Object.assign({},old,{lat:+ll.getLat().toFixed(6),lng:+ll.getLng().toFixed(6),addr:''}))}put('trips/'+t.id+'/'+f.k+'/'+f.id+'/lat',+ll.getLat().toFixed(6),true);put('trips/'+t.id+'/'+f.k+'/'+f.id+'/lng',+ll.getLng().toFixed(6),true);put('trips/'+t.id+'/'+f.k+'/'+f.id+'/addr',null,true);toast('"'+f.name+'" 위치를 지정했습니다');if(f.back){ui.sub.plan='sch';ui.schV='list';ui.day=f.back}render()})
  if(ui.kCand!==false)mapCands(t).on.forEach(x=>{const div=document.createElement('div');div.className='kcand';div.innerHTML='☆ '+esc((x.name||'').slice(0,10));div.title=x.name+' (가볼곳 '+(x.status||'후보')+')';
    div.onclick=ev=>{ev.stopPropagation();const tip=$('#ktip');if(tip)tip.innerHTML='☆ <b>'+esc(x.name)+'</b> <span class="note">'+esc([x.type,x.status||'후보'].filter(Boolean).join(' · '))+'</span> <button class="btn ghost sm" data-act="toPlan" data-id="'+x.id+'">일정에 넣기</button> <button class="btn ghost sm" data-act="edit" data-k="places" data-id="'+x.id+'">가볼곳 보기</button>'};
    new k.maps.CustomOverlay({map,position:new k.maps.LatLng(+x.lat,+x.lng),content:div,yAnchor:.5,xAnchor:.5,zIndex:1})});
  // 동선선: 우선 옅은 점선(직선)으로 그리고, 도로 경로를 받으면 도로를 따라 다시 그림
  const LG=leg?{[leg[0].day||'']:leg}:groups,st=$('#kroad'),days=Object.keys(LG).filter(d=>d&&LG[d].length>1);let ok=0,fail=0,km=0,mins=0;
  const draw=()=>{if(st)st.textContent=days.length?(fail&&!ok?'도로 경로를 받지 못해 직선으로 표시 중':(leg?'구간 '+nOf[leg[0].id]+'→'+nOf[leg[1].id]:'도로 경로 '+ok+'/'+days.length+'일')+(fail?' (일부 직선)':'')+(ok&&sel!=='all'?' · 약 '+km+'km, '+Math.floor(mins/60)+'시간 '+mins%60+'분':'')):''};draw();
  for(const d of days){const i=dayIdx(t,d),col=DAY_COLORS[i%8],g=LG[d],w=sel==='all'?4:6,op=sel==='all'?.7:.9;
    const tmp=new k.maps.Polyline({map,path:g.map(LL),strokeWeight:2,strokeColor:col,strokeOpacity:.45,strokeStyle:'shortdash'});
    try{const r=await roadPath(g);if(kmap!==map)return;tmp.setMap(null);
      new k.maps.Polyline({map,path:r.line.map(x=>new k.maps.LatLng(x[0],x[1])),strokeWeight:w+3,strokeColor:'#ffffff',strokeOpacity:.9});
      new k.maps.Polyline({map,path:r.line.map(x=>new k.maps.LatLng(x[0],x[1])),strokeWeight:w,strokeColor:col,strokeOpacity:op});ok++;km+=r.km;mins+=r.min}
    catch(e){if(kmap!==map)return;fail++}
    draw()}
}
async function mountMap(t){
  if(lmap){try{lmap.remove()}catch(e){}lmap=null}
  const el=$('#lmap');if(!el)return;
  loadCss('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css');
  try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js')}catch(e){el.innerHTML='<div class="empty">지도 라이브러리를 불러오지 못했습니다</div>';return}
  if(!$('#lmap')||!window.L)return;
  const sel=ui.mapDay,ps=pinsSorted(t).filter(p=>hasLL(p)&&(sel==='all'||(sel==='none'?!p.day:p.day===sel)));
  lmap=L.map('lmap').setView([+t.lat||36.5,+t.lng||127.8],t.lat?10:6);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(lmap);
  const groups={},bounds=[];ps.forEach(p=>{(groups[p.day||'']=groups[p.day||'']||[]).push(p)});
  Object.keys(groups).forEach(d=>{const i=dayIdx(t,d),col=i>=0?DAY_COLORS[i%8]:'#64748b',g=groups[d];
    g.forEach((p,k)=>{L.marker([p.lat,p.lng],{draggable:true,icon:L.divIcon({className:'',html:'<div class="mk" style="background:'+col+'"><b>'+(k+1)+'</b></div>',iconSize:[26,26],iconAnchor:[13,26]})}).addTo(lmap).on('dragend',ev=>{const ll=ev.target.getLatLng();writeLoc(t,pinRef(t,p.id)||{k:'pins',id:p.id},ll.lat,ll.lng,'');toast('"'+p.name+'" 위치를 옮겼습니다')}).bindPopup('<b>'+esc(p.name)+'</b><br>'+(d?'D'+(i+1)+' · '+(k+1)+'번째':'미지정'));bounds.push([p.lat,p.lng])});
    if(d&&g.length>1)L.polyline(g.map(p=>[p.lat,p.lng]),{color:col,weight:4,opacity:.8,dashArray:'6 6'}).addTo(lmap)});
  if(ui.kCand!==false)mapCands(t).on.forEach(x=>L.circleMarker([+x.lat,+x.lng],{radius:6,color:'#94a3b8',weight:2,fillColor:'#fff',fillOpacity:.9}).addTo(lmap).bindTooltip('☆ '+x.name,{direction:'top'}).bindPopup('☆ <b>'+esc(x.name)+'</b><br>가볼곳 '+esc(x.status||'후보')));
  if(bounds.length>1)lmap.fitBounds(bounds,{padding:[30,30]});else if(bounds.length)lmap.setView(bounds[0],13);
  lmap.on('click',e=>{if(ui.locFor){const f=ui.locFor;ui.locFor=null;put('trips/'+t.id+'/'+f.k+'/'+f.id+'/lat',+e.latlng.lat.toFixed(6),true);put('trips/'+t.id+'/'+f.k+'/'+f.id+'/lng',+e.latlng.lng.toFixed(6),true);toast('"'+f.name+'" 위치를 지정했습니다');if(f.back){ui.sub.plan='sch';ui.schV='list';ui.day=f.back}render();return}if(ui.mapAdd)pinForm(t,{lat:e.latlng.lat,lng:e.latlng.lng,day:sel!=='all'&&sel!=='none'?sel:''})});
}

/* ---- 여행: 예약/가볼곳/할 일 ---- */
const rowRes=t=>x=>{const stc=x.status==='예약완료'?'ok':x.status==='취소'?'gray':'warn',hasExp=t.exp&&t.exp[x.expId],cost=num(x.cost)>0;
  return '<div class="row" style="align-items:flex-start"><div class="grow" data-act="edit" data-k="res" data-id="'+x.id+'" style="cursor:pointer"><div class="ti">'+esc(x.title)+'</div>'+(x.card&&(t.places||{})[x.card]?'<div class="note">🔗 장소 카드: '+esc(t.places[x.card].name)+'</div>':'')+'<div><span class="chip">'+esc(x.type)+'</span><span class="chip '+stc+'">'+esc(x.status)+'</span>'+(x.paid?'<span class="chip ok">결제완료</span>':cost?'<span class="chip bad">미결제</span>':'')+'</div><div class="sub">'+(x.date?md(x.date)+(x.time?' '+x.time:''):'')+(x.end?' ~ '+md(x.end)+(x.endTime?' '+x.endTime:''):'')+(x.conf?' · 번호 '+esc(x.conf):'')+'</div>'+(x.memo?'<div class="sub">'+esc(x.memo)+'</div>':'')+'</div><div class="amt">'+(cost?'<b>'+money(t,x.cost,x.cur)+'</b>':'')+(cost&&x.cur&&x.cur!=='KRW'?'<small>≈ '+won(toKrw(t,x.cost,x.cur,x.rate))+'</small>':'')+(cost&&!hasExp&&x.status!=='취소'?'<button class="btn ghost sm" data-act="resExp" data-id="'+x.id+'" style="margin-top:4px">지출 기록</button>':'')+(hasExp?'<small>지출 기록됨</small>':'')+'</div></div>'};
function viewRes(t){
  const xs=lst(t,'res').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||(a.time||'').localeCompare(b.time||''));
  let h=addBar('예약 추가','addRes');
  if(!xs.length)return h+empty('항공·숙박·렌터카·식당 예약을 한곳에 모아 보세요');
  h+='<div class="card"><div class="srow"><span><b>예약 합계(취소 제외)</b></span><span>'+won(sum(xs.filter(x=>x.status!=='취소'&&num(x.cost)>0).map(x=>toKrw(t,x.cost,x.cur,x.rate))))+'</span></div><div class="note">예약을 누르면 수정할 수 있고, 금액은 예산 계획의 "예약 확정액"에 반영됩니다.</div></div><div class="cols c2">';
  RES_TYPES.forEach(ty=>{const g=xs.filter(x=>x.type===ty);if(g.length)h+='<div class="card"><h3>'+ty+'</h3>'+g.map(rowRes(t)).join('')+'</div>'});
  return h+'</div>';
}
/* 주소 → 지역 3단계: 시·도 / 시·군·구(1단계 필터) / 읍·면·동(2단계 필터). 해외 주소는 쉼표 앞뒤로 도시 단위만 */
const SD_SHORT={'서울특별시':'서울','부산광역시':'부산','대구광역시':'대구','인천광역시':'인천','광주광역시':'광주','대전광역시':'대전','울산광역시':'울산','세종특별자치시':'세종','경기도':'경기','강원도':'강원','강원특별자치도':'강원','충청북도':'충북','충청남도':'충남','전라북도':'전북','전북특별자치도':'전북','전라남도':'전남','경상북도':'경북','경상남도':'경남','제주특별자치도':'제주'};
/* 일본 주소(일본어·한국어·도시 이름만 적힌 것)를 한국어 지역으로 묶는다. [찾을 말, 지역, 동네] — 표에 없는 시는 현 이름으로 묶는다 */
const JP_PF={'北海道':'홋카이도','東京都':'도쿄도','京都府':'교토부','大阪府':'오사카부','青森県':'아오모리현','岩手県':'이와테현','宮城県':'미야기현','秋田県':'아키타현','山形県':'야마가타현','福島県':'후쿠시마현','茨城県':'이바라키현','栃木県':'도치기현','群馬県':'군마현','埼玉県':'사이타마현','千葉県':'지바현','神奈川県':'가나가와현','新潟県':'니가타현','富山県':'도야마현','石川県':'이시카와현','福井県':'후쿠이현','山梨県':'야마나시현','長野県':'나가노현','岐阜県':'기후현','静岡県':'시즈오카현','愛知県':'아이치현','三重県':'미에현','滋賀県':'시가현','兵庫県':'효고현','奈良県':'나라현','和歌山県':'와카야마현','鳥取県':'돗토리현','島根県':'시마네현','岡山県':'오카야마현','広島県':'히로시마현','山口県':'야마구치현','徳島県':'도쿠시마현','香川県':'가가와현','愛媛県':'에히메현','高知県':'고치현','福岡県':'후쿠오카현','佐賀県':'사가현','長崎県':'나가사키현','熊本県':'구마모토현','大分県':'오이타현','宮崎県':'미야자키현','鹿児島県':'가고시마현','沖縄県':'오키나와현'};
const JP_CT=[[/福岡市博多区|하카타|나카스|中洲|후쿠오카공항/,'후쿠오카시 하카타구'],[/福岡市東区|후쿠오카시 히가시구|西戸崎|우미노나카미치/,'후쿠오카시 히가시구'],[/福岡市中央区|후쿠오카시 주오구|天神|텐진/,'후쿠오카시 주오구'],[/福岡市西区|후쿠오카시 니시구/,'후쿠오카시 니시구'],[/福岡市早良区|후쿠오카시 사와라구/,'후쿠오카시 사와라구'],[/福岡市南区|후쿠오카시 미나미구/,'후쿠오카시 미나미구'],[/福岡市城南区/,'후쿠오카시 조난구'],[/太宰府市|다자이후/,'다자이후시'],[/糸島市|이토시마/,'이토시마시'],[/北九州市|기타큐슈/,'기타큐슈시'],[/由布市|湯布院|由布院|유후시|유후인/,'유후시 유후인'],[/宇佐市|安心院|우사시/,'우사시'],[/別府市|벳푸/,'벳푸시'],[/大分市|오이타시/,'오이타시'],[/那覇市|나하/,'나하시'],[/名護市|나고시/,'나고시'],[/恩納村|온나/,'온나손'],[/本部町|모토부/,'모토부초'],[/北谷町|차탄/,'차탄초'],[/宜野湾市|기노완/,'기노완시'],[/浦添市|우라소에/,'우라소에시'],[/糸満市|이토만/,'이토만시'],[/豊見城市|도미구스쿠/,'도미구스쿠시'],[/読谷村|요미탄/,'요미탄손'],[/うるま市|우루마/,'우루마시'],[/沖縄市|오키나와시/,'오키나와시'],[/今帰仁村|나키진/,'나키진손'],[/南城市|난조시/,'난조시'],[/石垣市|이시가키/,'이시가키시'],[/宮古島市|미야코지마/,'미야코지마시'],[/^福岡市|福岡県福岡市|^후쿠오카(시)?$/,'후쿠오카시 (구 미확인)']];
const JP_TW=[['博多駅前','하카타역 앞'],['博多駅','하카타역'],['祇園','기온'],['住吉','스미요시'],['中洲','나카스'],['上川端','가미카와바타'],['西戸崎','사이토자키'],['湯布院町川上','가와카미'],['湯布院町川北','가와키타'],['湯布院町川南','가와미나미'],['安心院町','아지무마치']];
function jpRg(x){const raw=String(x.addr||''),a=(raw+' '+(x.area||'')).trim();if(!a)return null;const pk=Object.keys(JP_PF).find(k=>a.indexOf(k)>=0),pv=Object.values(JP_PF).find(k=>a.indexOf(k)>=0),t=T&&T(),jp=pk||pv||/[ぁ-んァ-ヶ]/.test(a)||(t&&t.cur==='JPY'&&!isDom(t));if(!jp)return null;
  const ad=x.addr&&JP_CT.find(c=>c[0].test(raw))||JP_CT.find(c=>c[0].test(String(x.area||'').trim()))||JP_CT.find(c=>c[0].test(a)),tw=JP_TW.find(v=>raw.indexOf(v[0])>=0);if(ad)return{sd:'',sgg:ad[1],emd:tw?tw[1]:''};
  if(pk||pv)return{sd:'',sgg:pk?JP_PF[pk]:pv,emd:''};return null}
function rgOf(x){const jr=jpRg(x);if(jr)return jr;const a=String(x.addr||x.area||'').replace(/\(.*?\)/g,' ').trim();if(!a)return{sd:'',sgg:'',emd:''};const w=a.split(/\s+/);
  if(!/[가-힣]/.test(w[0])){const p=a.split(',').map(v=>v.trim()).filter(Boolean);return{sd:'',sgg:p.length>1?p[p.length-2].replace(/\d+/g,'').trim():p[0],emd:''}}
  let i=0,sd='';if(SD_SHORT[w[0]]||/(도|시)$/.test(w[0])&&w.length>2&&/(시|군|구)$/.test(w[1])){sd=SD_SHORT[w[0]]||w[0];i=1}else if(/^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)$/.test(w[0])){sd=w[0];i=1}
  let sgg=w[i]||'';if(/시$/.test(sgg)&&/구$/.test(w[i+1]||'')){sgg+=' '+w[i+1];i++}
  const nx=w[i+1]||'',emd=/(읍|면|동|가|리)$/.test(nx)&&!/\d/.test(nx)?nx:'';
  if(sd==='세종'&&!/(시|군|구)$/.test(sgg))return{sd,sgg:'세종',emd:/(읍|면|동)$/.test(w[1]||'')?w[1]:''};
  return{sd,sgg:/(시|군|구)$/.test(sgg)?sgg:(sd||sgg),emd}}
const rgKey=x=>{const jr=jpRg(x);if(jr)return jr.sgg;const r=rgOf(x);if(!r.sgg)return '';const k=(r.sd&&r.sd!==r.sgg?r.sd+' ':'')+r.sgg;
  /* 「가평 설악면」처럼 시·군 글자가 빠진 지역 이름은 같은 여행의 「경기 가평군」에 맞춘다 */
  if(!r.sd&&!/(시|군|구)$/.test(r.sgg)&&/[가-힣]/.test(r.sgg)){const t=T&&T(),hit=t&&lst(t,'places').map(y=>rgOf(y)).find(y=>y.sd&&(y.sgg===r.sgg+'군'||y.sgg===r.sgg+'시'||y.sgg.startsWith(r.sgg+'시 ')));if(hit)return hit.sd+' '+hit.sgg}return k};
/* 추천 순위(숙소 비교 웹보드에서 패치로 받은 값, x.rk)와 내 우선순위(x.pri, 사용자가 별로 직접 고름) */
const rkN=x=>(x&&x.rk&&num(x.rk.n))||0;
const plCmp=(a,b)=>{const m=ui.plRk,r=(rkN(a)||999)-(rkN(b)||999),p=num(b.my)-num(a.my),q=num(b.pri)-num(a.pri),o=(a.ts||0)-(b.ts||0);return m==='rk'?r||p||q||o:m==='my'?p||r||q||o:p||q||o};
const RK_TAG={'AI 추천':'rk-ai','카페 추천':'rk-cafe'};
function rkBadge(x,sm){const r=x.rk;if(!r||!num(r.n))return '';return '<span class="rkb" title="숙소 비교 웹보드 추천도 '+num(r.s)+'점 · '+(r.of||'')+'곳 중 '+r.n+'위'+(r.at?' ('+esc(r.at)+' 기준)':'')+'">🏅 '+r.n+'위'+(sm?'<small>'+num(r.s)+'점</small>':' · '+num(r.s)+'점')+'</span>'+(r.tag?'<span class="rkt '+(RK_TAG[r.tag]||'')+'">'+esc(r.tag)+'</span>':'')+(r.lv&&!sm?'<span class="rkl">'+esc(r.lv)+'</span>':'')}
function myStars(x){const p=num(x.my);return '<span class="mys" title="내 우선순위: 별을 눌러 정하고, 같은 별을 다시 누르면 지웁니다">'+[1,2,3].map(i=>'<button type="button" class="'+(i<=p?'on':'')+'" data-act="plMy" data-v="'+x.id+'" data-n="'+i+'" aria-label="내 우선순위 '+i+'단계" aria-pressed="'+(i<=p)+'">'+(i<=p?'★':'☆')+'</button>').join('')+'</span>'}
function viewPlace(t){return viewPlace0(t)+candBox(t)}
/* AI가 추천했지만 아직 장소 카드가 아닌 후보 */
function candBox(t){const cl=lst(t,'cands').filter(c=>!c.used);if(!cl.length)return '';return '<div class="card"><h3>💡 AI 추천 후보 <span class="note">'+cl.length+'곳 · 아직 장소 카드에 넣지 않은 곳</span>'+(t.model===2?'<button class="btn sm" style="margin-left:auto" data-act="candMove">📥 장소 카드로 옮기기</button>':'')+'</h3>'+cl.sort((a,b)=>(b.fit?1:0)-(a.fit?1:0)||(a.date||'9').localeCompare(b.date||'9')).map(c=>candRow(t,c)).join('')+'</div>'}
function viewPlace0(t){costMig(t);resLinkMig(t);statusSync(t);urlMig(t);
  const all=lst(t,'places');
  let h='<div class="card"><h3>🔎 장소 검색 → 자동 정리</h3><div style="display:flex;gap:6px;flex-wrap:wrap"><input class="inp" id="plq" placeholder="예: 규슈 아프리칸 사파리, Churaumi Aquarium" style="flex:1;min-width:200px;font-size:15px"><button class="btn" data-act="plSearch">🔎 빠른 검색</button><button class="btn ghost" data-act="addPlace">✏️ 직접 입력</button>'+(t.model===2?'<button class="btn ghost" data-act="linkCheck">🩺 연결 점검'+(linkIssues(t).n?' ('+linkIssues(t).n+')':' ✓')+'</button>':'')+''+(t.plUndo?'<button class="btn ghost" data-act="plUndo" title="'+esc(new Date(t.plUndo.at).toLocaleString('ko-KR'))+'">↩ 방금 변경 되돌리기</button>':'')+'</div><div id="plres" style="margin-top:8px"></div>'+(tourOn(t)?'<div class="note">📷 '+tourStatus()+'</div>':'')+'<div class="note"><b>빠른 검색</b> 이름으로 지도에서 찾아 주소·위치를 채움(무료) · 조건으로 찾거나 카드의 빈 칸을 채우려면 위의 <b>AI에게 부탁하기</b>를 쓰세요</div></div>';
  if(!all.length)return h+empty('가고 싶은 놀이시설·명소·식당을 모아 보세요');
  const xs0=all.filter(x=>(ui.plf==='전체'||x.type===ui.plf)&&pstOk(t,x)).sort(plCmp);
  /* 지역 필터: 1단계 시·군·구 → 고르면 2단계 읍·면·동 */
  const RG=ui.plRg||'',RE=ui.plRe||'',rgc={};xs0.forEach(x=>{const k=rgKey(x)||'주소 없음';rgc[k]=(rgc[k]||0)+1});
  const xs=xs0.filter(x=>!RG||(rgKey(x)||'주소 없음')===RG).filter(x=>!RE||rgOf(x).emd===RE);
  const emc={};if(RG)xs0.filter(x=>(rgKey(x)||'주소 없음')===RG).forEach(x=>{const e=rgOf(x).emd||'기타';emc[e]=(emc[e]||0)+1});
  const addrCmp=(a,b)=>{const ra=rgOf(a),rb=rgOf(b),ka=rgKey(a),kb=rgKey(b);return(!ka)-(!kb)||ka.localeCompare(kb)||(ra.emd||'힣').localeCompare(rb.emd||'힣')||String(a.addr||'').localeCompare(String(b.addr||''),'ko',{numeric:true})||(a.name||'').localeCompare(b.name||'')};
  const stc=v=>v==='확정'?'warn':v==='제외'?'gray':'ok',tyN=v=>all.filter(x=>v==='전체'||x.type===v).length,stN=v=>all.filter(x=>(ui.plf==='전체'||x.type===ui.plf)&&pstOk(t,x,v)).length;
  h+='<div class="plbar"><div class="plfg"><span class="plfl">분류</span>'+['전체'].concat(PLACE_TYPES).filter(p=>p==='전체'||p===ui.plf||tyN(p)).map(p=>'<button class="fc '+(p===ui.plf?'on':'')+'" data-act="plf" data-v="'+esc(p)+'">'+(p==='전체'?'전체':(TH_IC[p]||'📌')+' '+esc(p))+' <small>'+tyN(p)+'</small></button>').join('')+'</div><div class="plfg"><span class="plfl">상태</span>'+['전체'].concat(PLACE_ST,['예약필요','고른 곳','내 우선순위']).map(p=>'<button class="fc stf '+(p==='전체'||p==='고른 곳'||p==='내 우선순위'?'':p==='예약필요'?'s-rs':'s-'+stc(p))+' '+(p===ui.pst?'on':'')+'" data-act="pst" data-v="'+esc(p)+'">'+(p==='고른 곳'?'♥ ':p==='내 우선순위'?'★ ':'')+esc(p)+' <small>'+stN(p)+'</small></button>').join('')+'</div><div class="plfg"><span class="plfl">순서</span>'+[['','기본'],['rk','🏅 추천 순위'],['my','★ 내 우선순위']].filter(o=>o[0]!=='rk'||all.some(rkN)).map(o=>'<button class="fc '+((ui.plRk||'')===o[0]&&ui.plOrd!=='addr'&&!ui.plSort?'on':'')+'" data-act="plRk" data-v="'+o[0]+'">'+o[1]+'</button>').join('')+'</div><div class="plfg plv"><button class="fc '+(ui.plSelOn?'on':'')+'" data-act="plSelOn">☑ 여러 개 선택</button><button class="fc '+(ui.plTable?'':'on')+'" data-act="plTable" data-v="">🗂 카드</button><button class="fc '+(ui.plTable?'on':'')+'" data-act="plTable" data-v="1">📋 표</button></div></div>';
  if(Object.keys(rgc).length>1||RG)h+='<div class="plbar plrg"><div class="plfg"><span class="plfl">지역</span><button class="fc '+(RG?'':'on')+'" data-act="plRg" data-v="">전체</button>'+Object.entries(rgc).sort((a,b)=>(a[0]==='주소 없음')-(b[0]==='주소 없음')||b[1]-a[1]).map(([k,n])=>'<button class="fc '+(RG===k?'on':'')+'" data-act="plRg" data-v="'+esc(k)+'">'+esc(k)+' <small>'+n+'</small></button>').join('')+'</div><div class="plfg plv"><button class="fc '+(ui.plOrd==='addr'?'on':'')+'" data-act="plOrd">📍 주소순'+(ui.plOrd==='addr'?' ✓':'')+'</button></div>'+(RG&&Object.keys(emc).length>1?'<div class="plfg plem"><span class="plfl">└ 읍·면·동</span><button class="fc '+(RE?'':'on')+'" data-act="plRe" data-v="">전체</button>'+Object.entries(emc).sort((a,b)=>(a[0]==='기타')-(b[0]==='기타')||b[1]-a[1]).map(([k,n])=>'<button class="fc '+(RE===k?'on':'')+'" data-act="plRe" data-v="'+esc(k==='기타'?'':k)+'"'+(k==='기타'?' disabled title="읍·면·동이 주소에 없는 곳(도로명만 있는 주소)"':'')+'>'+esc(k)+' <small>'+n+'</small></button>').join('')+'</div>':'')+'</div>';
  if(!xs.length)return h+'<div class="empty">조건에 맞는 장소가 없습니다</div>';
  const SO=ui.plSelOn,SEL=ui.plSel||(ui.plSel=new Set());if(SO){[...SEL].forEach(id=>{if(!t.places||!t.places[id])SEL.delete(id)});const n=SEL.size,allOn=xs.every(x=>SEL.has(x.id));h+='<div class="plselbar"><b>'+n+'곳 선택</b><button class="btn ghost sm" data-act="plSelAll">'+(allOn?'선택 해제':'보이는 '+xs.length+'곳 모두 선택')+'</button><span class="plsg">상태 '+(t.model===2?['후보','제외']:PLACE_ST).map(v=>'<button class="btn ghost sm" data-act="plSelSt" data-v="'+v+'"'+(n?'':' disabled')+'>'+v+'</button>').join('')+'</span><button class="btn danger sm" data-act="plSelDel"'+(n?'':' disabled')+'>🗑 '+n+'곳 삭제</button><button class="btn ghost sm" data-act="plSelOn">닫기</button></div>'}
  const ck=x=>'<span class="plck'+(SEL.has(x.id)?' on':'')+'" data-act="plPick" data-v="'+x.id+'">'+(SEL.has(x.id)?'☑':'☐')+'</span>';
  if(ui.plTable){const so=ui.plSort||'',W=[['<button class="ths" data-act="plSort">분류 '+(so==='ty'?'▲':so==='-ty'?'▼':'↕')+'</button>',96],['장소명',180],['<button class="ths" data-act="plRk" data-v="rk">추천 순위 '+(ui.plRk==='rk'&&!so&&ui.plOrd!=='addr'?'▲':'↕')+'</button>',100],['<button class="ths" data-act="plRk" data-v="my">내 우선순위 '+(ui.plRk==='my'&&!so&&ui.plOrd!=='addr'?'▼':'↕')+'</button>',96],['상태',112],['일정',110],['예상 비용<small>우리 가족 · 예산 반영</small>',128],['가격 정보<small>인원·시간·나이별</small>',210],['소요',76],['영업·휴무',180],['<button class="ths" data-act="plOrd">주소 '+(ui.plOrd==='addr'?'▲':'↕')+'</button><small>누르면 복사</small>',176],['메모',260],['링크<small>(홈페이지 등)</small>',84]];
    const ys=ui.plOrd==='addr'?xs.slice().sort(addrCmp):so?xs.slice().sort((a,b)=>{const ia=PLACE_TYPES.indexOf(a.type),ib=PLACE_TYPES.indexOf(b.type);return(so==='ty'?1:-1)*((ia<0?99:ia)-(ib<0?99:ib))||(a.name||'').localeCompare(b.name||'')}):xs,miss=xs.filter(x=>!x.addr).length;
    return h+(miss&&isDom(t)?'<div class="btns" style="margin:0 0 6px"><button class="btn ghost sm" data-act="addrFill">📍 비어 있는 도로명 주소 '+miss+'곳 채우기 (카카오맵)</button></div>':'')+'<div class="card pltw"><table class="dt pltab'+(SO?' sel':'')+'"><colgroup>'+(SO?'<col style="width:36px">':'')+W.map(w=>'<col style="width:'+w[1]+'px">').join('')+'</colgroup><thead><tr>'+(SO?'<th><span class="plck" data-act="plSelAll">'+(xs.every(x=>SEL.has(x.id))?'☑':'☐')+'</span></th>':'')+W.map(w=>'<th>'+w[0]+'</th>').join('')+'</tr></thead><tbody>'+ys.map(x=>{const fg=!num(x.cost)&&feeGuess(x.fee);return '<tr '+(SO?'data-act="plPick" data-v="'+x.id+'"':'data-act="edit" data-k="places" data-id="'+x.id+'"')+' class="'+(x.status==='제외'?'off':'')+(SO&&SEL.has(x.id)?' picked':'')+'">'+(SO?'<td>'+ck(x)+'</td>':'')+'<td><span class="tyt" style="--tc:'+(TY_COL[x.type]||'#94a3b8')+'">'+(TH_IC[x.type]||'📌')+' '+esc(x.type||'기타')+'</span></td><td><b>'+esc(x.name)+'</b>'+(x.q&&x.q!==x.name?'<div class="note">'+esc(x.q)+'</div>':'')+'</td><td class="rkc">'+(rkN(x)?rkBadge(x,1):'<span class="note">-</span>')+'</td><td>'+myStars(x)+'</td><td><span class="chip '+stc(x.status)+'">'+esc(x.status||'후보')+'</span>'+(cardResSt(t,x)?'<div style="margin-top:3px">'+resBadge(t,x,1)+'</div>':'')+'</td><td>'+cardDays(t,x)+'</td><td class="n">'+(num(x.cost)?(x.cur&&x.cur!=='KRW'?'<b>'+num(x.cost).toLocaleString('ko-KR',{maximumFractionDigits:2})+' '+esc(x.cur)+'</b><div>≈ '+fmt(cardCostKrw(t,x))+'원</div>':'<b>'+fmt(num(x.cost))+'</b>')+'<div class="note">'+esc(cardCat(x))+'</div>'+resAmt(t,x):resAmt(t,x)?resAmt(t,x):fg?'<button class="btn ghost sm" data-act="feeUse" data-v="'+x.id+'" data-n="'+fg+'" title="가격 정보에서 찾은 금액을 예상 비용으로">추정 '+fmt(fg)+' 넣기</button>':'<span class="note">-</span>')+'</td><td><div class="clp">'+unvMark(x.fee||'')+'</div>'+(asArr(x.feeMedia).length?'<div class="note">🧾 가격표 '+asArr(x.feeMedia).length+'</div>':'')+'</td><td>'+esc(cardDur(x))+'</td><td><div class="clp">'+unvMark(x.hours||'')+(x.opNote?'<div class="opn">📅 '+unvMark(x.opNote)+'</div>':'')+'</div></td><td>'+(x.addr?'<span class="cpa" data-act="cpAddr" data-v="'+esc(x.addr)+'" title="눌러서 주소 복사">'+addrLines(x.addr)+'</span>':'<span class="note">'+(x.area?esc(x.area)+' (도로명 없음)':'-')+'</span>')+'</td><td><div class="clp">'+esc([x.kids,x.tip,x.memo].filter(Boolean).join(' / '))+'</div></td><td style="text-align:center">'+linkCell(x)+'</td></tr>'}).join('')+'</tbody></table></div><div class="note" style="margin:-4px 0 8px">행을 누르면 전체 내용을 보고 수정할 수 있습니다. <b>예상 비용</b>은 우리 가족 기준 금액으로 일정·예산에 그대로 쓰이고, <b>가격 정보</b>는 요금표 참고용입니다. 일정 칸은 확정 일정에 들어간 날(⏳는 예약)입니다.</div>'}
  const card=x=>{const cu=cardUse(t,x),info=[['예상 비용',num(x.cost)?cardCostTxt(t,x)+' · '+cardCat(x):''],['일정',(cu.plans.length||cu.res.length)?stripHtml(cardDays(t,x)).replace('-',''):''],['가격 정보',x.fee],['영업',x.hours],['여행 기간',x.opNote],['소요',durShow(cardDur(x))],['아이',x.kids],['꿀팁',x.tip]].filter(a=>a[1]).map(a=>'<div class="sub"><b>'+a[0]+'</b> '+unvMark(a[1])+'</div>').join(''),hasPin=lst(t,'pins').some(p=>p.place===x.id);
    const pi=placeImg(x);return '<div class="card plc'+(SO&&SEL.has(x.id)?' picked':'')+'" style="--tc:'+(TY_COL[x.type]||'#94a3b8')+(x.status==='제외'?';opacity:.55':'')+'">'+(SO?ck(x):'')+'<div class="plw'+(pi?' hasimg':'')+'"><div style="min-width:0"><div data-act="edit" data-k="places" data-id="'+x.id+'" style="cursor:pointer"><div class="ti">'+(SO?ck(x)+' ':'')+esc(x.name)+'</div><div class="rkrow">'+rkBadge(x)+myStars(x)+'</div><div class="pltags">'+resBadge(t,x)+'<span class="tyt tchg" data-act="plType" data-v="'+x.id+'" title="눌러서 분류 바꾸기">'+(TH_IC[x.type]||'📌')+' '+esc(x.type||'분류')+'</span><span class="chip '+stc(x.status)+'">'+esc(x.status||'후보')+'</span>'+(x.area?'<span class="ara">'+esc(x.area)+'</span>':'')+(x.parent&&t.places&&t.places[x.parent]?'<span class="ara">🏷 '+esc(t.places[x.parent].name)+' 안</span>':'')+'</div><div style="margin-top:6px">'+info+'</div></div>'+(x.memo?'<div class="sub">'+esc(x.memo)+'</div>':'')+linkChips(x)+'</div>'+(pi?'<div class="plside">'+pi+feeMediaHtml(x)+'<div class="btns pla"><button class="btn sm" data-act="toPlan" data-id="'+x.id+'">＋ 일정에 추가</button>'+(x.needRes||cardResAll(t,x).length?'<button class="btn ghost sm" data-act="resFromCard" data-v="'+x.id+'">🔖 '+(cardResAll(t,x).length?'예약 정보':'예약 정보 입력')+'</button>':'')+'</div></div>':feeMediaHtml(x)+'<div class="btns pla"><button class="btn sm" data-act="toPlan" data-id="'+x.id+'">＋ 일정에 추가</button>'+(x.needRes||cardResAll(t,x).length?'<button class="btn ghost sm" data-act="resFromCard" data-v="'+x.id+'">🔖 '+(cardResAll(t,x).length?'예약 정보':'예약 정보 입력')+'</button>':'')+'</div>')+'</div><div class="btns"><button class="btn sm '+(x.like?'':'ghost')+'" data-act="tbLike" data-k="places" data-v="'+x.id+'" aria-pressed="'+!!x.like+'">'+(x.like?'♥ 골랐어요':'♡ 가고 싶어요')+'</button><button class="btn ghost sm" data-act="aiFix" data-v="'+x.id+'" title="이 장소를 AI에게 확인 부탁" aria-label="이 장소를 AI에게 확인 부탁">🤖</button>'+(x.type!=='식당·카페'?'<button class="btn ghost sm" data-act="toMeal" data-v="'+x.id+'" title="이 장소 안에서 식사 — 식당 카드로 복사">🍽</button>':'')+'<button class="btn ghost sm" data-act="toPin" data-id="'+x.id+'">'+(t.model===2?(hasLL(x)?'📍 지도에 표시':'📍 위치 찾기'):(hasPin?'핀 있음':'핀 저장'))+'</button>'+mapLinks(t,x.name,x.q||x.name,'',undefined,x)+'</div></div>'};
  if(ui.plOrd==='addr'){const ks=[...new Set(xs.slice().sort(addrCmp).map(x=>rgKey(x)||'주소 없음'))];return h+ks.map(k=>{const g=xs.filter(x=>(rgKey(x)||'주소 없음')===k).sort(addrCmp);return '<div class="plsec" style="--tc:#0f766e"><b>📍 '+esc(k)+'</b><small>'+g.length+'곳</small>'+[...new Set(g.map(x=>rgOf(x).emd).filter(Boolean))].slice(0,6).map(e=>'<span class="ara">'+esc(e)+'</span>').join('')+'</div><div class="cols c3 plgrid">'+g.map(card).join('')+'</div>'}).join('')}
  const gs=PLACE_TYPES.concat(['']).map(ty=>[ty,xs.filter(x=>ty?x.type===ty:PLACE_TYPES.indexOf(x.type)<0)]).filter(g=>g[1].length);
  h+=gs.map(g=>{const ty=g[0]||'기타',n=g[1].length,c={};g[1].forEach(x=>{const k=x.status||'후보';c[k]=(c[k]||0)+1});return '<div class="plsec" style="--tc:'+(TY_COL[ty]||'#94a3b8')+'"><b>'+(TH_IC[ty]||'📌')+' '+esc(ty)+'</b><small>'+n+'곳</small>'+PLACE_ST.filter(k=>c[k]).map(k=>'<span class="chip '+stc(k)+'">'+k+' '+c[k]+'</span>').join('')+'</div><div class="cols c3 plgrid">'+g[1].map(card).join('')+'</div>'}).join('');
  return h;
}
/* ---- 장소 대표 사진: 위키미디어 공용(Wikimedia Commons, 자유 라이선스)에서 자동으로 찾기 ---- */
const _imgTried=new Set();let _imgRun=false;
const stripHtml=x=>String(x||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
async function commonsQuery(params){const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=480&'+params;const j=await getJSON(u);return Object.values((j.query||{}).pages||{}).sort((a,b)=>(a.index||0)-(b.index||0))}
function pickImg(pages,skip){for(const p of pages){const ii=(p.imageinfo||[])[0];if(!ii||!/image\/(jpeg|png|webp)/.test(ii.mime||'')||skip.indexOf(p.title)>=0)continue;const m=ii.extmetadata||{};
  return{title:p.title,thumb:ii.thumburl||ii.url,page:ii.descriptionurl,credit:stripHtml((m.Artist||{}).value).slice(0,60)||'작자 미상',lic:stripHtml((m.LicenseShortName||{}).value)||'자유 라이선스'}}return null}
/* v2: 위키백과에 '그 장소 이름의 문서'가 있을 때만, 그 문서의 자유 라이선스 대표 사진을 씀 (엉뚱한 사진 방지) */
async function commonsImage(x,skip){skip=skip||[];const terms=geoTerms(x.name,'',x.q).slice(0,3);if(!terms.length)return null;
  // 한·영 위키백과를 동시에, 후보 이름 여러 개를 한 번에 조회(장소당 2회 요청)
  const js=await Promise.all(['ko','en'].map(lang=>getJSON('https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=name|thumbnail&pithumbsize=480&pilicense=free&titles='+encodeURIComponent(terms.join('|')),{signal:AbortSignal.timeout(8000)}).then(j=>({lang,j})).catch(()=>null)));
  if(!js[0]&&!js[1])throw new Error('net');
  for(const o of js){if(!o||!o.j.query)continue;const q=o.j.query,pages=Object.values(q.pages||{});
    for(const term of terms){let tt=term;const nm=(q.normalized||[]).find(n=>n.from===tt);if(nm)tt=nm.to;const rd=(q.redirects||[]).find(n=>n.from===tt);if(rd)tt=rd.to;
      const pg=pages.find(p=>p.title===tt&&p.pageimage&&p.thumbnail);if(!pg)continue;const ft='File:'+pg.pageimage;if(skip.indexOf(ft)>=0)continue;
      let m={};try{m=pickImg(await Promise.race([commonsQuery('titles='+encodeURIComponent(ft)),new Promise((_,r)=>setTimeout(()=>r(new Error('to')),5000))]),[])||{}}catch(e){}
      return{title:ft,thumb:pg.thumbnail.source,page:m.page||('https://commons.wikimedia.org/wiki/'+encodeURIComponent(ft)),credit:m.credit||'위키미디어 공용',lic:m.lic||'자유 라이선스',how:o.lang+' 위키백과 「'+pg.title+'」',v:2}}}
  return null}
/* ---- 한국관광공사 TourAPI (DALA 전용) — 일일 트래픽 절대 보호 ----
   공식 한도: 기능별 하루 1,000건. 우리 상한: 가족 전체 하루 250건(공유 카운터), 이 기기 하루 150건, 한 번 화면에 최대 20곳.
   상한·오류(한도 초과) 시 그날은 더 이상 호출하지 않음. 결과는 30일 캐시, 장소별 결과는 데이터에 저장해 다시 묻지 않음. */
const TOUR_KEY='7e8606eaac6120c313ea894349f928598053ecfe47bda7a9788fbd0f7b63a5d3',TOUR_BASE='https://apis.data.go.kr/B551011/KorService2/',TOUR_CAP=250,TOUR_DEV_CAP=150,TOUR_BATCH=20;
const tourOn=t=>IS_DALA&&t&&(t.scope||'국내')==='국내';
function tourQ(){let q={};try{q=JSON.parse(localStorage.getItem(KP+'tourq')||'{}')}catch(e){}if(q.d!==today())q={d:today(),n:0,stop:0};return q}
function tourQSave(q){try{localStorage.setItem(KP+'tourq',JSON.stringify(q))}catch(e){}}
function tourShared(){const m=(S.meta||{}).tourq||{};return num(m[today()])}
let _tourRes={d:'',n:0};
async function tourTake(){const q=tourQ();if(q.stop||q.n>=TOUR_DEV_CAP)return false;if(_tourRes.d!==today())_tourRes={d:today(),n:0};
  if(_tourRes.n>0){_tourRes.n--;q.n++;tourQSave(q);return true}
  if(tourShared()>=TOUR_CAP)return false;
  if(db&&cfg.room){let got=0;try{const r=await db.ref('rooms/'+cfg.room+'/meta/tourq/'+today()).transaction(v=>{v=num(v);if(v>=TOUR_CAP)return;got=Math.min(5,TOUR_CAP-v);return v+got});if(!r.committed||!got)return false}catch(e){return false}
    if(_tourRes.d!==today())_tourRes={d:today(),n:0};_tourRes.n+=got-1}
  q.n++;tourQSave(q);return true}
function tourCache(){try{return JSON.parse(localStorage.getItem(KP+'tourc')||'{}')}catch(e){return{}}}
async function tourCall(op,params){const ck=op+'?'+params,c=tourCache(),hit=c[ck];if(hit&&Date.now()-hit.t<30*864e5)return hit.v;
  if(!(await tourTake()))throw new Error('quota');
  const r=await fetch(TOUR_BASE+op+'?MobileOS=ETC&MobileApp=tripcrew&_type=json&serviceKey='+TOUR_KEY+'&'+params,{signal:AbortSignal.timeout(8000)});const txt=await r.text();
  if(r.status===429||/LIMITED_NUMBER|EXCEEDS|\"22\"/.test(txt)){const q=tourQ();q.stop=1;tourQSave(q);throw new Error('quota')}
  let j;try{j=JSON.parse(txt)}catch(e){throw new Error('tour '+r.status)}const h=((j.response||{}).header)||{};if(h.resultCode&&h.resultCode!=='0000')throw new Error('tour '+h.resultCode);
  let it=(((j.response||{}).body||{}).items||{}).item||[];if(!Array.isArray(it))it=[it];
  const c2=tourCache();c2[ck]={t:Date.now(),v:it};const ks=Object.keys(c2);if(ks.length>400)ks.sort((a,b)=>c2[a].t-c2[b].t).slice(0,ks.length-400).forEach(k=>delete c2[k]);try{localStorage.setItem(KP+'tourc',JSON.stringify(c2))}catch(e){}
  return it}
const _nk=x=>String(x||'').replace(/\s|[()\[\]·,.\-—]/g,'');
async function tourImage(x){for(const term of geoTerms(x.name,'',x.q).slice(0,2)){const it=await tourCall('searchKeyword2','numOfRows=5&pageNo=1&arrange=A&keyword='+encodeURIComponent(term));
  const n=_nk(term),m=it.find(i=>i.firstimage&&(_nk(i.title)===n||_nk(i.title).indexOf(n)>=0||n.indexOf(_nk(i.title))>=0))||(it.length===1&&it[0].firstimage?it[0]:null);
  if(m){const ty=m.cpyrhtDivCd==='Type3'?3:1;return{title:'tour:'+m.contentid,thumb:m.firstimage2||m.firstimage,full:m.firstimage,page:'https://korean.visitkorea.or.kr/search/search_list.do?keyword='+encodeURIComponent(m.title),credit:'한국관광공사',lic:'공공누리 제'+ty+'유형'+(ty===3?'(변경금지)':''),ty,how:'관광공사 「'+m.title+'」',addr:m.addr1||'',tid:m.contentid,v:3}}}return null}
function tourStatus(){const q=tourQ(),t=T();return '관광공사 사진 조회 오늘 '+Math.max(q.n,tourShared())+'회 / 상한 '+TOUR_CAP+'회'+(q.stop?' · 오늘은 한도 보호로 중지':'')+(t&&tourOn(t)?(tourDayDone(t)?' · 자동 조회 오늘 완료(내일 다시)':' · 자동 조회 하루 1회'):'')}
/* 자동 사진 조회는 여행별 하루 1회(가족 공유). 새로 채울 장소가 있을 때만 그날 1회분을 씀. 다음 사진·다시 찾기 버튼은 예외 */
const _imgForce=new Set();
function tourDayDone(t){const m=((S.meta||{}).tourday)||{};if(m[t.id]===today())return true;try{return localStorage.getItem(KP+'tourday.'+t.id)===today()}catch(e){return false}}
async function tourDayClaim(t){if(tourDayDone(t))return false;try{localStorage.setItem(KP+'tourday.'+t.id,today())}catch(e){}
  if(db&&cfg.room){try{const r=await db.ref('rooms/'+cfg.room+'/meta/tourday/'+t.id).transaction(v=>v===today()?undefined:today());if(!r.committed)return false}catch(e){}}return true}
async function photoQueue(t){if(_imgRun||!t)return;const tOn=tourOn(t),gate=tOn&&tourDayDone(t);if(!gate)lst(t,'places').forEach(x=>{if((x.img&&!x.img.v)||(x.imgNone&&!x.imgV2)||(tourOn(t)&&x.imgNone&&!x.imgV3&&!x.imgHid)){put('trips/'+t.id+'/places/'+x.id+'/img',null,true);put('trips/'+t.id+'/places/'+x.id+'/imgNone',null,true);x.img=null;x.imgNone=null}});
  const todo=lst(t,'places').filter(x=>!x.photo&&!x.img&&!x.imgNone&&!_imgTried.has(t.id+x.id)&&(!gate||_imgForce.has(t.id+x.id))).slice(0,TOUR_BATCH);if(!todo.length)return;
  if(tOn&&!gate&&todo.some(x=>!_imgForce.has(t.id+x.id))){_imgRun=true;let ok=false;try{ok=await tourDayClaim(t)}finally{_imgRun=false}if(!ok)return}
  todo.forEach(x=>_imgForce.delete(t.id+x.id));_imgRun=true;let quota=false;
  let rq=0;const rr=()=>{if(rq)return;rq=setTimeout(()=>{rq=0;if(ui.menu==='plan'&&sub()==='place'&&!$('#modal').innerHTML)render()},350)};
  const one=async x=>{_imgTried.add(t.id+x.id);let r=null;if(tourOn(t)&&!quota){try{r=await tourImage(x);if(r&&(x.imgSkip||[]).indexOf(r.title)>=0)r=null}catch(e){if(e.message==='quota')quota=true}}if(!r){try{r=await commonsImage(x,x.imgSkip||[])}catch(e){return}}if(!r&&quota)return;if(!S.trips[t.id]||!(S.trips[t.id].places||{})[x.id])return;if(r)put('trips/'+t.id+'/places/'+x.id+'/img',r,true);else{put('trips/'+t.id+'/places/'+x.id+'/imgNone',Date.now(),true);put('trips/'+t.id+'/places/'+x.id+'/imgV2',1,true);if(tourOn(t))put('trips/'+t.id+'/places/'+x.id+'/imgV3',1,true)}rr()};
  const q=todo.slice();try{await Promise.all(Array.from({length:Math.min(4,q.length)},async()=>{while(q.length){try{await one(q.shift())}catch(e){}}}))}finally{_imgRun=false}}
/* ---- 내 사진(장소별 여러 장) — 목록은 여행 데이터에, 이미지 본문은 별도 경로(rooms/{방}_ph)와 기기 IndexedDB에 보관 ---- */
const _ph={},_phWait=new Set();let _phIdb=null,_phR=0;
function phIdb(){if(_phIdb)return _phIdb;_phIdb=new Promise((res,rej)=>{const o=indexedDB.open(KP+'photos',1);o.onupgradeneeded=()=>o.result.createObjectStore('p');o.onsuccess=()=>res(o.result);o.onerror=()=>rej(o.error)});return _phIdb}
async function idbGet(k){try{const d=await phIdb();return await new Promise(r=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}}
async function idbSet(k,v){try{const d=await phIdb();await new Promise(r=>{const tx=d.transaction('p','readwrite');v==null?tx.objectStore('p').delete(k):tx.objectStore('p').put(v,k);tx.oncomplete=r;tx.onerror=r})}catch(e){}}
const phRef=pid=>db&&cfg.room?db.ref('rooms/'+cfg.room+'_ph/'+pid):null;
function phRerender(){if(_phR)return;_phR=setTimeout(()=>{_phR=0;if(!$('#modal').innerHTML)render()},250)}
function phSrc(pid){if(_ph[pid])return _ph[pid];if(!_phWait.has(pid)){_phWait.add(pid);(async()=>{let v=await idbGet(pid);if(!v){const r=phRef(pid);if(r){try{v=(await r.once('value')).val()}catch(e){}if(v)idbSet(pid,v)}}if(v){_ph[pid]=v;phRerender()}else setTimeout(()=>_phWait.delete(pid),30000)})()}return null}
function shrinkImg(f){return new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);let [w,h]=[im.naturalWidth,im.naturalHeight];const mx=1000,s=Math.min(1,mx/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);let d=c.toDataURL('image/jpeg',.75);if(d.length>260000)d=c.toDataURL('image/jpeg',.55);res(d)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
function phPick(pid){let f=$('#phf');if(!f){f=document.createElement('input');f.type='file';f.id='phf';f.accept='image/*';f.multiple=true;f.hidden=true;document.body.appendChild(f);
  f.addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';const id=f.dataset.pl,t=T();if(!t||!fs.length)return;toast('사진 '+fs.length+'장 넣는 중…');let n=0;
    for(const file of fs){try{const d=await shrinkImg(file),k=uid();_ph[k]=d;await idbSet(k,d);const r=phRef(k);if(r)await r.set(d);put('trips/'+t.id+'/places/'+id+'/photos/'+k,{t:Date.now()+n},true);n++}catch(err){toast(file.name+': 사진을 읽지 못했습니다')}}
    if(n){toast('사진 '+n+'장을 넣었습니다');render()}})}
  f.dataset.pl=pid;f.click()}
function placeImg(x){const own=Object.entries(x.photos||{}).filter(([,v])=>v).sort((a,b)=>num(a[1].t)-num(b[1].t)),sl=[];
  if(x.photo)sl.push('<div class="gs"><img src="'+esc(x.photo)+'" alt="" loading="lazy" referrerpolicy="no-referrer"></div>');
  own.forEach(([k,v])=>{const src=v.u||phSrc(k);sl.push('<div class="gs">'+(src?'<img src="'+esc(src)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'<div class="gph">불러오는 중…</div>')+'<div class="plcr">📷 내 사진</div><div class="plpb"><button class="ib sm" data-act="phDel" data-id="'+x.id+'" data-v="'+k+'" title="이 사진 삭제">✕</button></div></div>')});
  if(x.img){const m=x.img;sl.push('<div class="gs'+(m.ty===3?' t3':'')+'"><a href="'+esc(m.page)+'" target="_blank" rel="noopener"><img src="'+esc(m.thumb)+'" alt="'+esc(x.name)+'" loading="lazy" referrerpolicy="no-referrer"></a><div class="plcr">📷 '+esc(m.credit)+' · '+esc(m.lic)+' · <a href="'+esc(m.page)+'" target="_blank" rel="noopener">'+(m.v===3?'출처':'Commons')+'</a></div><div class="plpb"><button class="ib sm" data-act="imgNext" data-id="'+x.id+'" title="다른 사진">↻</button><button class="ib sm" data-act="imgHide" data-id="'+x.id+'" title="자동 사진 숨기기">✕</button></div></div>')}
  else if(!x.imgNone&&!own.length&&!x.photo)sl.push('<div class="gs"><div class="gph">📷 사진 찾는 중…</div></div>');
  sl.push('<div class="gs"><div class="gph add"><b>'+(sl.length?'사진 더 넣기':'사진 없음')+'</b><button class="btn ghost sm" data-act="phAdd" data-id="'+x.id+'">📷 사진 넣기</button><button class="btn ghost sm" data-act="phUrl" data-id="'+x.id+'">🔗 주소로</button><button class="btn ghost sm" data-act="phSeason" data-id="'+x.id+'">🗓 방문 시기 사진</button>'+(x.imgNone?'<button class="btn ghost sm" data-act="imgRetry" data-id="'+x.id+'">↻ 자동 다시 찾기</button>':'')+'<small>여러 장 선택 가능</small></div></div>');
  const n=sl.length;return '<div class="plph gal"><div class="gtrack" onscroll="galScroll(this)">'+sl.join('')+'</div>'+(n>1?'<button class="gnav l" onclick="galGo(this,-1)">‹</button><button class="gnav r" onclick="galGo(this,1)">›</button><span class="gcnt">1/'+n+'</span>':'')+'</div>'}
/* 사진 크게 보기: 카드 사진을 누르면 조금 크게, 좌우로 무한 순환 */
let _lb=null;
function lbOpen(srcs,i){_lb={srcs,i};let o=document.getElementById('lbx');if(!o){o=document.createElement('div');o.id='lbx';o.innerHTML='<button class="lbc" aria-label="닫기">✕</button><button class="lbn l" aria-label="이전">‹</button><img alt=""><button class="lbn r" aria-label="다음">›</button><span class="lbi"></span>';document.body.appendChild(o);
  o.addEventListener('click',e=>{if(e.target.closest('.lbn'))return lbGo(e.target.closest('.lbn').classList.contains('l')?-1:1);if(e.target.tagName!=='IMG')lbClose()});
  let sx=null;o.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40)lbGo(dx<0?1:-1)})}
  o.classList.add('on');lbShow()}
function lbShow(){const o=document.getElementById('lbx');if(!o||!_lb)return;o.querySelector('img').src=_lb.srcs[_lb.i];const n=_lb.srcs.length;o.querySelector('.lbi').textContent=n>1?(_lb.i+1)+' / '+n:'';o.querySelectorAll('.lbn').forEach(b=>b.style.display=n>1?'':'none')}
function lbGo(d){if(!_lb)return;const n=_lb.srcs.length;_lb.i=((_lb.i+d)%n+n)%n;lbShow()}
function lbClose(){const o=document.getElementById('lbx');if(o)o.classList.remove('on');_lb=null}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||_lb||e.isComposing||!$('#modal').innerHTML)return;e.preventDefault();const f=$('#frm');if(f&&f._tryClose)f._tryClose();else closeModal()});
document.addEventListener('keydown',e=>{if(!_lb)return;if(e.key==='Escape')lbClose();else if(e.key==='ArrowLeft')lbGo(-1);else if(e.key==='ArrowRight')lbGo(1)});
document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('.gtrack img');if(!im)return;e.preventDefault();e.stopPropagation();const imgs=[...im.closest('.gtrack').querySelectorAll('img')];lbOpen(imgs.map(x=>{const u=x.currentSrc||x.src;return /upload\.wikimedia\.org/.test(u)?u.replace(/\/(\d+)px-/,'/1280px-'):u}),imgs.indexOf(im))},true);
function galScroll(el){const i=Math.round(el.scrollLeft/el.clientWidth),c=el.parentNode.querySelector('.gcnt');if(c)c.textContent=(i+1)+'/'+el.children.length}
function galGo(b,d){const el=b.parentNode.querySelector('.gtrack'),n=el.children.length,w=el.clientWidth;if(!n||!w)return;const i=Math.round(el.scrollLeft/w),j=((i+d)%n+n)%n;el.scrollTo({left:j*w,behavior:Math.abs(j-i)>1?'auto':'smooth'})}
/* 할 일 묶음: 지금(기한 지남·오늘) → 7일 이내 → 그 이후(출발 전) → 여행 중(출발일부터) → 기한 없음. 완료는 따로 접어 둔다 */
function todoGroups(t){
  const td=today(),wk=addDays(td,7),g={now:[],week:[],later:[],trip:[],none:[],done:[]};
  lst(t,'todos').sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')||(a.ts||0)-(b.ts||0)).forEach(x=>g[x.done?'done':!x.due?'none':x.due<=td?'now':t.start&&x.due>=t.start?'trip':x.due<=wk?'week':'later'].push(x));
  return g}
const TD_G={now:['지금 할 일','기한 지남·오늘'],week:['7일 이내','곧 챙길 일'],later:['그 이후','출발 전까지'],trip:['여행 중','출발일부터'],none:['기한 없음','날짜를 정하면 위로 올라갑니다']};
const TD_TEL=/(^|[^\d-])(0\d{1,2}-\d{3,4}-\d{4}|1[568]\d{2}-\d{4})(?![\d-]|\s*(?:원|년))/;
function todoRow(t,x){
  const at='data-t="'+t.id+'" data-k="todos" data-id="'+x.id+'"',n=x.due?diffDays(today(),x.due):0,mt=TD_TEL.exec(x.title||''),m=mt||TD_TEL.exec(x.memo||''),tel=m&&m[2];
  let ti=String(x.title||'');if(mt&&ti.trim().endsWith(tel))ti=ti.trim().slice(0,-tel.length).replace(/[\s—–:·,-]+$/,'')||ti;
  const memo=x.auto&&/자동 할 일/.test(x.memo||'')?'':x.memo||'';
  const sub=(x.auto?'<span class="chip auto">🔗 '+(x.auto[0]==='r'?'예약':'일정')+' 연동</span>':'')+(x.who&&x.who!=='공통'?'<span class="chip">'+esc(x.who)+'</span>':'')+esc(memo);
  const call=tel&&!x.done?'<a class="tdtel" href="tel:'+tel.replace(/-/g,'')+'" aria-label="'+tel+' 전화 걸기">📞 '+tel+'</a>':'';
  return '<div class="tdi2'+(x.done?' done':'')+'"><button class="cb'+(x.done?' on':'')+'" data-act="tglT" '+at+' data-f="done" aria-label="'+(x.done?'완료 취소: ':'완료: ')+esc(x.title)+'">✓</button><div class="grow"><div class="tdm" data-act="editT" '+at+'>'+
    (x.due||call?'<div class="tdh">':'')+(x.due?'<span class="tdw'+(x.done?'':n<0?' od':n===0?' td':'')+'"><b>'+md(x.due)+'</b>'+(x.done?'':' '+(n<0?-n+'일 지남':n===0?'오늘':'D-'+n))+'</span>':'')+call+(x.due||call?'</div>':'')+'<div class="ti">'+esc(ti)+'</div>'+(sub?'<div class="sub">'+sub+'</div>':'')+'</div></div></div>'}
const todoGrp=(t,k,L)=>L.length?'<section class="tdg '+k+'"><h3>'+TD_G[k][0]+' <em>'+L.length+'</em><small>'+TD_G[k][1]+'</small></h3><div class="tdl">'+L.map(x=>todoRow(t,x)).join('')+'</div></section>':'';
const todoDone=(t,L)=>L.length?'<section class="tdg fin"><button class="tdf" data-act="tdDone" aria-expanded="'+!!ui.tdDone+'"><b>완료</b> <em>'+L.length+'</em><small>'+(ui.tdDone?'접기 ▴':'펼치기 ▾')+'</small></button>'+(ui.tdDone?'<div class="tdl">'+L.map(x=>todoRow(t,x)).join('')+'</div>':'')+'</section>':'';
function viewTodo(t){
  const g=todoGroups(t),n=g.done.length,all=lst(t,'todos').length,od=g.now.filter(x=>x.due<today()).length;
  const h='<div class="card tdsum"><div class="tdp"><div class="tdpn"><b>'+(all?'남은 할 일 '+(all-n)+'건':'할 일')+'</b>'+(od?'<span class="chip bad">기한 지남 '+od+'</span>':'')+(all?'<span class="note">완료 '+n+' / '+all+'</span>':'')+'</div>'+prog(n,all)+'</div><div class="addrow tdadd"><input class="inp" placeholder="할 일 입력 후 Enter" aria-label="할 일 빠른 추가" data-todoadd="'+t.id+'"><button class="btn" data-act="addTodo">＋ 기한 넣어 추가</button></div></div>';
  const foot='<div class="note tdnote">🔗 예약 탭의 "예약필요" 항목과 일정의 "체크할 내용"은 자동으로 올라오고, 일정이 바뀌면 함께 바뀝니다.</div>';
  if(!all)return h+empty('여행 전 준비할 일을 정리해 보세요')+foot;
  const rest=['later','trip','none'].map(k=>todoGrp(t,k,g[k])).join('')+todoDone(t,g.done);
  return h+'<div class="tdcols">'+[todoGrp(t,'now',g.now),todoGrp(t,'week',g.week),rest].filter(Boolean).map(c=>'<div>'+c+'</div>').join('')+'</div>'+foot;
}

/* ---- 예산·지출 ---- */
function flowNote(n){const st=['예산 계획','저축 계획','환전 계획','지출 입력','예산 vs 지출'];return '<div class="note" style="margin:-4px 0 10px">진행 흐름: '+st.map((s,i)=>i===n?'<b style="color:var(--ac)">'+s+'</b>':s).join(' → ')+'</div>'}
/* 일정 ↔ 예약 중복 비용 판별: 같은 날(예약 기간 안)·같은 분류이면서 이름이 겹치거나 금액이 같으면 같은 지출로 봄 */
const _nrm=x=>String(x||'').replace(/\s|[—\-–·,.()\[\]]/g,'').replace(/\d+인|\d+박|\d+명/g,'');
const _toks=x=>String(x||'').split(/[\s—\-–·,()]+/).map(_nrm).filter(w=>w.length>=3);
function dupRes(t,p){if(!num(p.cost)||p.dupOff)return null;if(p.dupOf&&(t.res||{})[p.dupOf])return t.res[p.dupOf];{const c=cardOf(t,p);if(c){const r=cardRes(t,c).find(r=>num(r.cost)&&(RES_CAT[r.type]||'기타')===(p.cat||cardCat(c)));if(r)return r}}const pc=p.cat||'입장·체험',pn=_nrm(p.title);
  return lst(t,'res').find(r=>{if(r.status==='취소'||!num(r.cost)||(RES_CAT[r.type]||'기타')!==pc)return false;const inDay=!p.date||!r.date||p.date===r.date||(r.end&&p.date>=r.date&&p.date<=r.end);if(!inDay)return false;
    const rn=_nrm(r.title);if(rn&&pn&&(rn===pn||rn.indexOf(pn)>=0||pn.indexOf(rn)>=0))return true;if(_toks(r.title).some(w=>pn.indexOf(w)>=0)||_toks(p.title).some(w=>rn.indexOf(w)>=0))return true;
    return Math.round(toKrw(t,r.cost,r.cur,r.rate))===Math.round(num(p.cost))})||null}
const budSw=t=>'<div class="chips" style="margin:4px 0 8px"><button class="fc '+(ui.budV==='cat'?'':'on')+'" data-act="budV" data-v="day">📅 일자별로 보기</button><button class="fc '+(ui.budV==='cat'?'on':'')+'" data-act="budV" data-v="cat">🗂 분류별로 보기</button></div>'+(ui.budV==='cat'?budBreak(t):budDays(t));
function budBreak(t){
  const b=t.bud||{},res=lst(t,'res').filter(r=>r.status!=='취소'),plan=planV(t).filter(p=>num(p.cost));
  const rows=CATS.map(c=>{const rs=res.filter(r=>(RES_CAT[r.type]||'기타')===c&&num(r.cost)),ps=plan.filter(p=>(p.cat||'입장·체험')===c),
    rv=rs.reduce((a,r)=>a+toKrw(t,r.cost,r.cur,r.rate),0),pv=ps.reduce((a,p)=>a+(dupRes(t,p)?0:num(p.cost)),0),bv=num(b[c]),rest=bv-rv-pv;
    if(!bv&&!rs.length&&!ps.length)return'';
    const items=rs.map(r=>'<div class="bbi" data-act="edit" data-k="res" data-id="'+r.id+'"><span class="chip gray">예약</span><span class="grow">'+esc(r.title)+' <small>'+(r.date?md(r.date):'')+' · '+esc(r.status||'')+'</small></span><b>'+won(toKrw(t,r.cost,r.cur,r.rate))+(r.cur&&r.cur!=='KRW'?'<small> ('+num(r.cost).toLocaleString('ko-KR')+' '+r.cur+')</small>':'')+'</b></div>').join('')+
      ps.sort((a,c2)=>(a.date+(a.time||'')).localeCompare(c2.date+(c2.time||''))).map(p=>{const dr=dupRes(t,p);return '<div class="bbi'+(dr?' dup':'')+'" data-act="edit" data-k="plan" data-id="'+p.id+'"><span class="chip">일정</span><span class="grow">'+esc(p.title)+' <small>'+md(p.date)+'</small>'+(dr?'<small class="dupt">↔ 예약 "'+esc(dr.title)+'"과 같은 비용 · 합계 제외</small>':'')+'</span><b>'+dual(t,p.cost)+'</b></div>'}).join('')+
      (bv&&Math.round(rest)!==0?'<div class="bbi rest"><span class="chip warn">여유</span><span class="grow">'+(rest<0?'근거 합계가 예산보다 큼 (초과)':'근거 없이 잡아 둔 금액')+'</span><b class="'+(rest<0?'neg':'')+'">'+won(rest)+'</b></div>':'');
    return '<details class="bbd"'+(rs.length||ps.length?' open':'')+'><summary><b>'+c+'</b><span class="grow"></span><span class="note">근거 '+won(rv+pv)+' / 예산 '+won(bv)+'</span></summary>'+(items||'<div class="note">근거 항목이 없습니다</div>')+'</details>'}).join('');
  return '<div class="card"><h3>🔍 분류별 예산 내역 <span class="note">이 금액이 어디서 나왔는지</span></h3><div class="note" style="margin-bottom:6px">예약 탭의 금액(취소 제외)과 일정의 예상 비용을 분류별로 모아 보여줍니다. <b>예약과 같은 날·같은 분류의 일정이 이름이나 금액이 겹치면 같은 지출로 보고 한 번만 셉니다</b>(일정 수정 창에서 따로 셀 수 있음). 항목을 누르면 수정할 수 있고, "여유"는 현재 예산에서 근거 항목을 뺀 나머지입니다.</div>'+(rows?'<div class="bbw">'+rows+'</div>':'<div class="note">아직 예산이나 근거 항목이 없습니다</div>')+'</div>';
}
/* 일정·예약 예상 비용(분류별): ③ 확정 일정 줄 × 카드 비용 + 예약 금액. ⑤ 일자별 표와 같은 계산 */
function estByCat(t){const o={};lst(t,'res').filter(r=>r.status!=='취소'&&num(r.cost)).forEach(r=>{const c=RES_CAT[r.type]||'기타';o[c]=(o[c]||0)+toKrw(t,r.cost,r.cur,r.rate)});planV(t).filter(p=>num(p.cost)&&!dupRes(t,p)).forEach(p=>{const c=CATS.indexOf(p.cat)>=0?p.cat:(p.cat?'기타':'입장·체험');o[c]=(o[c]||0)+num(p.cost)});return o}
function budDays(t){
  const ds=tripDays(t),b=t.bud||{},PRE='_pre',rows={};const add=(k,o)=>(rows[k]=rows[k]||[]).push(o);
  lst(t,'res').filter(r=>r.status!=='취소'&&num(r.cost)).forEach(r=>{const k=r.date&&ds.indexOf(r.date)>=0?r.date:PRE,nt=r.type==='숙박'&&r.end&&r.date?diffDays(r.date,r.end):0;add(k,{src:'res',id:r.id,time:r.time||'',title:r.title+(nt>0?' ('+nt+'박)':''),cat:RES_CAT[r.type]||'기타',amt:toKrw(t,r.cost,r.cur,r.rate),st:r.status,card:r.card&&(t.places||{})[r.card]})});
  planV(t).filter(p=>num(p.cost)&&!dupRes(t,p)).forEach(p=>{const k=p.date&&ds.indexOf(p.date)>=0?p.date:PRE,c=(p.from||'').startsWith('place:')&&(t.places||{})[p.from.slice(6)];add(k,{src:'plan',id:p.id,time:p.time||'',title:itemTitle(t,p),cat:p.cat||'입장·체험',amt:num(p.cost),card:c})});
  const keys=(rows[PRE]?[PRE]:[]).concat(ds.filter(d=>rows[d]||true));
  const cats=CATS.filter(c=>keys.some(k=>(rows[k]||[]).some(x=>x.cat===c)));
  if(!cats.length)return '<div class="card"><h3>📅 일자별 예산 내역</h3><div class="note">일정에 예상 비용을 넣거나 예약 금액을 입력하면 날짜별로 모아 보여드립니다.</div></div>';
  const tot=k=>sum((rows[k]||[]).map(x=>x.amt)),ct=(k,c)=>sum((rows[k]||[]).filter(x=>x.cat===c).map(x=>x.amt)),all=sum(keys.map(tot)),bs=budTot(b);
  const lab=k=>k===PRE?'<b>여행 전·날짜 없음</b><small>항공·사전 결제 등</small>':'<b style="color:'+DAY_COLORS[ds.indexOf(k)%8]+'">D'+(ds.indexOf(k)+1)+'</b> '+md(k);
  const max=Math.max(1,...keys.map(tot));
  let h='<div class="card"><h3>📅 일자별 예산 내역 <span class="note">언제·어디서·얼마가 드는지</span></h3><div class="grid4" style="margin-bottom:8px"><div class="kv"><div class="k">일정·예약 근거 합계</div><div class="v">'+won(all)+'</div></div><div class="kv"><div class="k">현재 예산</div><div class="v">'+won(bs)+'</div></div><div class="kv"><div class="k">'+(bs-all>=0?'근거 없이 잡아 둔 여유':'예산 초과')+'</div><div class="v '+(bs-all<0?'neg':'')+'">'+won(Math.abs(bs-all))+'</div></div><div class="kv"><div class="k">하루 평균(여행 중)</div><div class="v">'+won(sum(ds.map(tot))/Math.max(1,ds.length))+'</div></div></div>';
  h+='<div class="tw"><table class="t bdt"><thead><tr><th>날짜</th>'+cats.map(c=>'<th class="n">'+c+'</th>').join('')+'<th class="n">합계</th><th class="bdbar"></th></tr></thead><tbody>'+keys.map(k=>'<tr data-act="budDay" data-v="'+k+'" class="'+(ui.budDay===k?'on':'')+'"><td class="bdl">'+lab(k)+'</td>'+cats.map(c=>{const v=ct(k,c);return '<td class="n'+(v?'':' z')+'">'+(v?fmt(v):'-')+'</td>'}).join('')+'<td class="n"><b>'+(tot(k)?fmt(tot(k)):'-')+'</b></td><td class="bdbar"><i style="width:'+Math.round(tot(k)/max*100)+'%"></i></td></tr>').join('')+'<tr class="tot"><td>합계</td>'+cats.map(c=>'<td class="n">'+fmt(sum(keys.map(k=>ct(k,c))))+'</td>').join('')+'<td class="n">'+fmt(all)+'</td><td></td></tr></tbody></table></div><div class="note" style="margin-top:4px">날짜를 누르면 그날 항목이 펼쳐집니다. 숙박 예약은 체크인 날짜에, 날짜가 여행 기간 밖이거나 없는 예약(항공 등)은 "여행 전"에 모읍니다. 예약과 겹치는 일정 비용은 한 번만 셉니다.</div>';
  const open=ui.budDay===undefined?null:ui.budDay;
  keys.forEach(k=>{const xs=(rows[k]||[]).sort((a,c)=>(a.time||'99').localeCompare(c.time||'99'));if(open!=='all'&&open!==k)return;
    h+='<div class="bdd"><div class="bddh">'+lab(k)+'<span class="grow"></span><b>'+won(tot(k))+'</b></div>'+(xs.length?xs.map(x=>'<div class="bbi" data-act="edit" data-k="'+x.src+'" data-id="'+x.id+'"><span class="note bdt1">'+(x.time||'')+'</span><span class="chip '+(x.src==='res'?'gray':'')+'">'+(x.src==='res'?'예약':'일정')+'</span><span class="grow">'+esc(x.title)+' <small>'+esc(x.cat)+(x.card&&x.card.name&&x.title.indexOf(x.card.name)<0?' · 📍 '+esc(x.card.name):'')+(x.src==='res'&&x.st?' · '+esc(x.st):'')+'</small></span><b>'+won(x.amt)+'</b></div>').join(''):'<div class="note">이 날은 비용이 잡힌 항목이 없습니다</div>')+'</div>'});
  if(open!=='all')h+='<div class="btns"><button class="btn ghost sm" data-act="budDay" data-v="all">모든 날짜 펼치기</button></div>';else h+='<div class="btns"><button class="btn ghost sm" data-act="budDay" data-v="">접기</button></div>';
  return h+'</div>';
}
function viewBud(t){costMig(t);
  const b0=t.bud0||{},b=t.bud||{},rs=resSum(t),es=estByCat(t);
  const rows=CATS.map(c=>{const v0=num(b0[c]),v=num(b[c]),r=rs[c],dv=v-v0,e=Math.round(es[c]||0);
    return '<tr><td>'+c+'</td><td class="n gL">'+(ui.bud0Edit?'<input class="ci b0" data-bud0="'+c+'" type="number" inputmode="numeric" value="'+(v0||'')+'">':fmt(v0))+'</td><td class="n"><input class="ci" data-bud="'+c+'" type="number" inputmode="numeric" value="'+(v||'')+'"></td><td class="n '+(dv>0?'neg':dv<0?'pos':'')+'">'+(dv?(dv>0?'+':'')+fmt(dv):'-')+'</td><td class="n gR">'+(r?fmt(r):'-')+'</td><td class="n">'+(e?'<b class="'+(e>v?'neg':'')+'">'+fmt(e)+'</b>':'-')+'</td><td>'+(e&&e!==v?'<button class="btn ghost sm" data-act="budEst" data-v="'+c+'" title="현재 예산을 일정·예약 예상으로">예상 반영</button>':'')+(r&&Math.round(r)!==v&&Math.round(r)!==e?'<button class="btn ghost sm" data-act="budApply" data-v="'+c+'">예약액 적용</button>':'')+'</td></tr>'});
  const se=Math.round(sum(Object.values(es)));
  const s0=budTot(b0),s=budTot(b),sr=sum(Object.values(rs));
  let h=flowNote(0)+'<div class="card"><h3>① 예산 계획 <span class="note">최초 예산(계획 수립 단계)은 고정, 현재 예산은 예약·새 정보로 갱신</span></h3>'+tbl(['분류',['최초 예산','n gL'],['현재 예산','n'],['변동','n'],['예약 확정액','n gR'],['일정·예약 예상','n'],''],rows.concat(['<tr class="tot"><td>합계</td><td class="n gL">'+fmt(s0)+'</td><td class="n">'+fmt(s)+'</td><td class="n '+(s-s0>0?'neg':'pos')+'">'+(s-s0>=0?'+':'')+fmt(s-s0)+'</td><td class="n gR">'+fmt(sr)+'</td><td class="n"><b class="'+(se>s?'neg':'')+'">'+fmt(se)+'</b></td><td></td></tr>']))+(se&&se!==s?'<div class="notebox'+(se>s?'':' ok')+'" style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:200px">③ 확정 일정과 예약으로 계산한 예상 비용이 현재 예산보다 <b>'+won(Math.abs(se-s))+' '+(se>s?'많습니다':'적습니다')+'</b>. 반영하면 ⑤ 저축 목표(현재 예산 기준)도 같이 바뀝니다.</span><button class="btn sm" data-act="budEstAll">예상 비용으로 현재 예산 맞추기</button></div>':'')+
   (ui.bud0Edit?'<div class="notebox" style="margin-top:8px">✏️ <b>최초 예산 직접 수정 중</b> — 왼쪽 칸의 금액을 고친 뒤 저장하세요. 현재 예산·지출·일정·메모는 바뀌지 않습니다.</div><div class="btns"><button class="btn" data-act="bud0Save">최초 예산 저장</button><button class="btn ghost" data-act="bud0Edit">취소</button></div>':'<div class="btns"><button class="btn" data-act="budSave">현재 예산 저장</button><button class="btn ghost" data-act="budApplyAll">예약 확정액 일괄 반영</button><button class="btn ghost" data-act="bud0Edit">✏️ 최초 예산 직접 수정</button><button class="btn ghost" data-act="bud0Set">↺ 현재 예산으로 최초 예산 다시 잡기</button></div>')+'<div class="note" style="margin-top:6px">'+(t.bud0at?'최초 예산 기준일 '+t.bud0at+(t.bud0src?' ('+esc(t.bud0src)+')':'')+' · ':'')+'예약 확정액은 예약 탭의 금액(취소 제외)을 분류별로 합산한 값입니다. 숙박·항공처럼 예약으로 확정되는 분류는 "예약액 적용"을 누르면 현재 예산이 그 금액으로 바뀝니다.</div></div>';
  h+='<div class="card"><h3>계획 수립에서 본 큰 틀</h3><div class="grid4"><div class="kv"><div class="k">최초 예산</div><div class="v">'+won(s0)+'</div></div><div class="kv"><div class="k">현재 예산</div><div class="v">'+won(s)+'</div></div><div class="kv"><div class="k">1인당(현재)</div><div class="v">'+won(s/Math.max(1,members(t).length))+'</div></div><div class="kv"><div class="k">1박당(현재)</div><div class="v">'+won(s/Math.max(1,nDays(t)-1))+'</div></div></div>'+(t.miles?'<div class="note" style="margin-top:8px">🎫 '+esc(t.miles)+'</div>':'')+'</div>';
  h+=budSw(t);
  h+=fuelCard(t);
  return h;
}
function viewSave(t){
  const sv=t.save||{},bs=budgetSum(t),basis=sv.basis||'현재';
  const goal=num(sv.goal)||(basis==='최초'?bs.budget0:bs.budget),due=sv.due||(t.start?addDays(t.start,-7):'');
  const deps=lst(t,'deps').sort((a,b)=>b.date.localeCompare(a.date)),saved=sum(deps.map(d=>num(d.amt))),left=Math.max(0,goal-saved);
  const months=due?Math.max(1,Math.ceil(diffDays(today(),due)/30.4)):0,mp=num(sv.monthly)||(months?Math.ceil(left/months/10000)*10000:0);
  const se=Math.round(sum(Object.values(estByCat(t))));
  let h=flowNote(1)+(se>goal&&!num(sv.goal)?'<div class="notebox">③ 확정 일정·예약 예상 비용 <b>'+won(se)+'</b>이 저축 목표보다 <b>'+won(se-goal)+'</b> 많습니다. <button class="btn ghost sm" data-act="sub" data-v="bud">④ 예산에서 맞추기</button></div>':'')+'<div class="card"><h3>② 저축 계획 <span class="note">기준: '+(num(sv.goal)?'직접 입력':basis+' 예산')+'</span></h3><div class="chips">'+['현재','최초'].map(x=>'<button class="fc '+(basis===x&&!num(sv.goal)?'on':'')+'" data-act="saveBasis" data-v="'+x+'">'+x+' 예산 기준 ('+man(x==='최초'?bs.budget0:bs.budget)+')</button>').join('')+'</div><div class="grid4"><div class="kv"><div class="k">목표 금액</div><div class="v">'+won(goal)+'</div></div><div class="kv"><div class="k">모은 금액</div><div class="v">'+won(saved)+'</div></div><div class="kv"><div class="k">남은 금액</div><div class="v">'+won(left)+'</div></div><div class="kv"><div class="k">월 저축액</div><div class="v">'+won(mp)+'</div></div></div><div style="margin-top:10px">'+prog(saved,goal)+'</div><div class="note" style="margin-top:6px">목표일 '+(due?md(due)+' ('+dday(due)+', 약 '+months+'개월)':'미설정')+' · 월 '+won(mp)+' 저축 시 '+(saved+mp*months>=goal?'목표 달성':'<b class="neg">'+won(goal-saved-mp*months)+' 부족</b>')+'</div><div class="btns"><button class="btn ghost sm" data-act="saveSet">목표일·월 저축액 설정</button><button class="btn sm" data-act="addDep">＋ 저축 기록</button></div></div>';
  if(months){const m0=new Date();let cum=saved;const rows=[];for(let i=0;i<Math.min(months,24);i++){const d=new Date(m0.getFullYear(),m0.getMonth()+i+1,1);cum+=mp;rows.push('<tr><td>'+d.getFullYear()+'.'+pad(d.getMonth()+1)+'</td><td class="n">'+fmt(mp)+'</td><td class="n">'+fmt(cum)+'</td><td style="min-width:100px">'+prog(cum,goal)+'</td></tr>')}h+='<div class="card"><h3>월별 저축 계획</h3>'+tbl(['월',['저축','n'],['누적','n'],'달성'],rows)+'</div>'}
  h+='<div class="card"><h3>저축 기록</h3>'+(deps.length?deps.map(d=>'<div class="row" data-act="edit" data-k="deps" data-id="'+d.id+'"><div class="grow"><div class="ti">'+won(num(d.amt))+'</div><div class="sub">'+md(d.date)+(d.who&&d.who!=='공통'?' · '+esc(d.who):'')+(d.memo?' · '+esc(d.memo):'')+'</div></div></div>').join(''):'<div class="note">아직 기록이 없습니다</div>')+'</div>';
  return h;
}
function fxNeed(t){
  const b=t.bud||{};let krw=sum(ONSITE.map(c=>num(b[c])));
  const pre=lst(t,'res').filter(r=>r.status!=='취소'&&(RES_CAT[r.type]&&ONSITE.indexOf(RES_CAT[r.type])>=0)&&(!r.cur||r.cur==='KRW')).map(r=>num(r.cost));
  krw=Math.max(0,krw-sum(pre));
  const rate=tripRate(t);return{krw,local:rate?krw/rate:0,rate};
}
function viewFxPrep(t){
  if(!t.cur||t.cur==='KRW')return flowNote(2)+'<div class="empty">원화를 쓰는 국내 여행이라 환전이 필요 없습니다.</div>';
  const c=t.cur,u=fxUnit(c),lr=liveRate(c),fp=t.fxp||{},nd=fxNeed(t);
  const pct=fp.cashPct!=null&&fp.cashPct!==''?num(fp.cashPct):(CASH_PCT[c]||30);
  const need=num(fp.need)||Math.ceil(nd.local/1000)*1000,cash=Math.ceil(need*pct/100/1000)*1000,card=Math.max(0,need-cash);
  const xs=lst(t,'fxb').sort((a,b)=>b.date.localeCompare(a.date)),amt=sum(xs.map(x=>num(x.amt))),krw=sum(xs.map(x=>num(x.krw))),avg=amt?krw/amt:0,remain=Math.max(0,need-amt);
  const cashDone=sum(xs.filter(x=>/현찰|환전소/.test(x.how||'')).map(x=>num(x.amt))),cardDone=amt-cashDone;
  let h=flowNote(2)+'<div class="card"><h3>③ 얼마나 — 현재 예산 기준 현지 지출액</h3><div class="grid4"><div class="kv"><div class="k">현지 지출 예산(원)</div><div class="v">'+won(nd.krw)+'</div></div><div class="kv"><div class="k">필요 외화</div><div class="v">'+need.toLocaleString('ko-KR')+' '+c+'</div></div><div class="kv"><div class="k">현금 '+pct+'%</div><div class="v">'+cash.toLocaleString('ko-KR')+' '+c+'</div></div><div class="kv"><div class="k">트래블카드 충전</div><div class="v">'+card.toLocaleString('ko-KR')+' '+c+'</div></div></div><div class="note" style="margin-top:6px">현지 지출 예산 = 현재 예산의 '+ONSITE.join('·')+' 합계 − 한국에서 원화로 미리 결제하는 예약. 환산 '+(nd.rate?(nd.rate*u).toFixed(2)+'원/'+u+c:'환율 없음')+(num(fp.need)?' · 필요 외화는 직접 입력값':'')+'</div><div style="margin-top:10px"><div class="srow"><span>준비 진행 (현금 '+cashDone.toLocaleString('ko-KR')+' / 카드 '+cardDone.toLocaleString('ko-KR')+' '+c+')</span><span>남은 '+remain.toLocaleString('ko-KR')+' '+c+(lr?' ≈ '+won(remain*lr):'')+'</span></div>'+prog(amt,need)+'</div><div class="btns"><button class="btn ghost sm" data-act="fxpSet">현금 비율·필요액·목표 환율 설정</button><button class="btn sm" data-act="addFxb">＋ 환전 기록</button></div></div>';
  h+='<div class="card exg"><h3>어떻게·어디서</h3><b>'+FX_NAME[c]+' ('+c+')</b><ul>'+(EXG[c]||EXG.other).map(x=>'<li>'+x+'</li>').join('')+'</ul><b>공통</b><ul>'+EXG.common.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="note">2026년 공개 자료(카드고릴라·트립스토어·마카오 환율 가이드 등) 기준 요약이며 카드사 조건은 수시로 바뀝니다. 발급·충전 전 각 앱에서 지원 통화와 수수료를 확인하세요.</div></div>';
  h+='<div class="card"><h3>언제 — 목표 환율과 분할 환전</h3><div class="grid4"><div class="kv"><div class="k">현재 환율</div><div class="v">'+(lr?(lr*u).toFixed(2)+'원':'-')+'</div></div><div class="kv"><div class="k">목표 환율</div><div class="v">'+(num(fp.target)?fp.target+'원':'미설정')+'</div></div><div class="kv"><div class="k">평균 환전 환율</div><div class="v">'+(avg?(avg*u).toFixed(2)+'원':'-')+'</div></div><div class="kv"><div class="k">현재 대비 손익</div><div class="v '+(lr&&amt&&amt*lr-krw<0?'neg':'pos')+'">'+(lr&&amt?won(amt*lr-krw):'-')+'</div></div></div>';
  if(remain&&t.start){const n=Math.min(6,Math.max(1,Math.floor(diffDays(today(),t.start)/21)));h+='<div style="margin-top:10px"><b style="font-size:13px">분할 제안 ('+n+'회)</b>'+Array.from({length:n},(_,i)=>{const d=addDays(today(),Math.round((i+1)*diffDays(today(),addDays(t.start,-5))/n));return '<div class="srow"><span>'+md(d)+'</span><span>'+Math.ceil(remain/n).toLocaleString('ko-KR')+' '+c+(lr?' ≈ '+won(Math.ceil(remain/n)*lr):'')+'</span></div>'}).join('')+'<div class="note">목표 환율 이하로 내려오면 상단 티커에 알림이 뜹니다. 트래블카드는 수시 충전이 가능해 분할 환전에 편합니다.</div></div>'}
  h+='<div id="fxprepChart" class="note" style="margin-top:10px">추이 불러오는 중…</div><div class="btns">'+(avg?'<button class="btn ghost sm" data-act="rateAvg">평균 환전 환율을 지출 환산에 적용</button>':'')+(lr?'<button class="btn ghost sm" data-act="rateLive">현재 환율을 기본 환율로</button>':'')+'</div></div>';
  h+='<div class="card"><h3>환전 기록</h3>'+(xs.length?xs.map(x=>{const r=num(x.krw)/Math.max(1e-9,num(x.amt));return '<div class="row" data-act="edit" data-k="fxb" data-id="'+x.id+'"><div class="grow"><div class="ti">'+num(x.amt).toLocaleString('ko-KR')+' '+c+' ← '+won(num(x.krw))+'</div><div class="sub">'+md(x.date)+' · '+esc(x.how||'')+' · '+(r*u).toFixed(2)+'원/'+u+c+(x.where?' · '+esc(x.where):'')+'</div></div>'+(lr?'<div class="amt"><b class="'+(r<=lr?'pos':'neg')+'">'+(r<=lr?'유리':'불리')+'</b><small>'+((r/lr-1)*100).toFixed(2)+'%</small></div>':'')+'</div>'}).join(''):'<div class="note">아직 기록이 없습니다</div>')+'</div>';
  return h;
}
const expRow=t=>e=>{const fo=e.cur&&e.cur!=='KRW';return '<div class="row" data-act="edit" data-k="exp" data-id="'+e.id+'" style="cursor:pointer"><div class="grow"><div class="ti">'+esc(e.title||e.cat)+'</div><div><span class="chip">'+esc(e.cat)+'</span>'+(e.payer?'<span class="chip gray">'+esc(e.payer)+'</span>':'')+'<span class="chip gray">'+esc(e.method||'')+'</span>'+(e.date?'<span class="note">'+md(e.date)+'</span>':'')+'</div></div><div class="amt"><b>'+(fo?money(t,e.amount,e.cur):won(num(e.amount)))+'</b>'+(fo?'<small>≈ '+won(expKrw(t,e))+'</small>':'')+'</div></div>'};
function viewExp(t){
  const days=tripDays(t);
  if(!ui.eday||(ui.eday!=='etc'&&days.indexOf(ui.eday)<0))ui.eday=days.indexOf(today())>=0?today():(days[0]||'etc');
  const d=ui.eday,ex=lst(t,'exp'),b=budgetSum(t);
  const perDay=(b.budget-sum(lst(t,'res').filter(r=>r.status!=='취소').map(r=>toKrw(t,r.cost,r.cur,r.rate))))/Math.max(1,nDays(t));
  let h=flowNote(3)+'<div class="chips">'+days.map((x,i)=>{const s=sum(ex.filter(e=>e.date===x).map(e=>expKrw(t,e)));return '<button class="dchip '+(x===d?'on':'')+'" data-act="eday" data-v="'+x+'"><b>D'+(i+1)+'</b><span>'+md(x)+(s?' · '+man(s):'')+'</span></button>'}).join('')+'<button class="dchip '+(d==='etc'?'on':'')+'" data-act="eday" data-v="etc"><b>기타</b><span>여행 전·후</span></button></div>';
  if(d!=='etc'){
    const its=dayItems(t,d),dayEx=ex.filter(e=>e.date===d);
    const rows=its.map(x=>{const exp=x.kind==='res'?(t.exp&&t.exp[x.expId]?[t.exp[x.expId]]:[]):dayEx.filter(e=>e.planId===x.id);const spent=sum(exp.map(e=>expKrw(t,e)));const est=x.kind==='res'?toKrw(t,x.cost,x.cur,x.rate):num(x.cost);
      return '<tr class="'+(x.kind==='res'?'r':'')+'"><td class="tm2">'+(x.time||'-')+'</td><td><b>'+esc(x.title)+'</b>'+(x.kind==='res'?'<div class="sub">'+esc(x.type)+' 예약</div>':'')+'</td><td class="n">'+(est?won(est):'')+'</td><td class="n">'+(spent?'<b>'+won(spent)+'</b>':'')+'</td><td>'+(x.kind==='res'?(num(x.cost)&&!(t.exp&&t.exp[x.expId])?'<button class="btn sm" data-act="resExp" data-id="'+x.id+'">지출 기록</button>':''):'<button class="btn sm" data-act="expFor" data-id="'+x.id+'">＋ 지출</button>')+'</td></tr>'});
    const tot=sum(dayEx.map(e=>expKrw(t,e)));
    h+='<div class="card"><h3>④ '+md(d)+' 지출 입력 <span class="note">일정 순서대로 · 하루 가용 '+won(perDay)+' / 지출 '+won(tot)+'</span></h3>'+prog(tot,perDay,tot>perDay)+'<div style="height:8px"></div>'+(rows.length?tbl(['시간','일정',['예상','n'],['지출','n'],''],rows,'dt'):'<div class="note">이 날 일정이 없습니다.</div>')+'<div class="btns"><button class="btn" data-act="expFree">＋ 일정 외 지출(식비·간식 등)</button></div></div>';
    h+='<div class="card"><h3>이 날 기록된 지출</h3>'+(dayEx.length?dayEx.sort((a,b)=>(b.ts||0)-(a.ts||0)).map(expRow(t)).join(''):'<div class="note">아직 없습니다</div>')+'</div>';
  }else{
    const out=ex.filter(e=>days.indexOf(e.date)<0);
    h+='<div class="card"><h3>여행 전·후 지출 <span class="note">항공권·숙소 선결제, 준비물 구매 등</span></h3>'+(out.length?out.sort((a,b)=>b.date.localeCompare(a.date)).map(expRow(t)).join(''):'<div class="note">없습니다</div>')+'<div class="btns"><button class="btn" data-act="expFree">＋ 지출 기록</button></div></div>';
  }
  return h;
}
function catActual(t){const a={},p={};CATS.forEach(c=>{a[c]=0;p[c]=0});lst(t,'exp').forEach(e=>{a[e.cat]=(a[e.cat]||0)+expKrw(t,e)});pendRes(t).forEach(r=>{const c=RES_CAT[r.type]||'기타';p[c]=(p[c]||0)+toKrw(t,r.cost,r.cur,r.rate)});return{a,p}}
function viewCmp(t){
  const b=budgetSum(t),ca=catActual(t),b0=t.bud0||{},bc=t.bud||{},ip=ui.incPend;
  const rows=CATS.map(c=>{const v0=num(b0[c]),v=num(bc[c]),av=ca.a[c],pv=ip?ca.p[c]:0,tt=av+pv,df=v-tt;if(!v0&&!v&&!av&&!pv)return'';
    return '<tr><td><b>'+c+'</b></td><td class="n gL">'+fmt(v0)+'</td><td class="n">'+fmt(v)+'</td><td class="n gR">'+fmt(av)+'</td>'+(ip?'<td class="n">'+fmt(pv)+'</td>':'')+'<td class="n">'+fmt(tt)+'</td><td class="n '+(df<0?'neg':'pos')+'">'+(df>=0?'+':'')+fmt(df)+'</td><td style="min-width:90px">'+prog(tt,v||tt,v&&tt>v)+'<span class="note">'+(v?Math.round(tt/v*100)+'%':'-')+'</span></td></tr>'}).join('');
  const tp=ip?b.pending:0,tt=b.spent+tp;
  let h=flowNote(4)+'<div class="split2"><div class="card" style="border-top:4px solid var(--ac)"><h3>예산 계획</h3><div class="grid4"><div class="kv"><div class="k">최초</div><div class="v">'+man(b.budget0)+'</div></div><div class="kv"><div class="k">현재</div><div class="v">'+man(b.budget)+'</div></div></div></div><div class="card" style="border-top:4px solid #f59e0b"><h3>실제 지출</h3><div class="grid4"><div class="kv"><div class="k">지출</div><div class="v">'+man(b.spent)+'</div></div><div class="kv"><div class="k">예약 예정</div><div class="v">'+man(b.pending)+'</div></div><div class="kv"><div class="k">현재 예산 대비</div><div class="v '+(b.budget-tt<0?'neg':'pos')+'">'+(b.budget-tt>=0?'+':'')+man(b.budget-tt)+'</div></div><div class="kv"><div class="k">최초 예산 대비</div><div class="v '+(b.budget0-tt<0?'neg':'pos')+'">'+(b.budget0-tt>=0?'+':'')+man(b.budget0-tt)+'</div></div></div></div></div><div style="height:12px"></div>';
  h+='<div class="card"><h3>⑤ 분류별 좌우 비교 <span class="note">왼쪽 예산 ↔ 오른쪽 실제 · 기록할 때마다 바로 갱신</span></h3><label class="chk" style="font-size:13px!important;margin-bottom:8px"><input type="checkbox" data-act="incPend"'+(ip?' checked':'')+'> 아직 지출로 기록하지 않은 예약 금액 포함</label>'+tbl(['분류',['최초 예산','n gL'],['현재 예산','n'],['실제 지출','n gR']].concat(ip?[['예약 예정','n']]:[]).concat([['합계','n'],['차이(현재-합계)','n'],'진행']),[rows,'<tr class="tot"><td>합계</td><td class="n gL">'+fmt(b.budget0)+'</td><td class="n">'+fmt(b.budget)+'</td><td class="n gR">'+fmt(b.spent)+'</td>'+(ip?'<td class="n">'+fmt(tp)+'</td>':'')+'<td class="n">'+fmt(tt)+'</td><td class="n '+(b.budget-tt<0?'neg':'pos')+'">'+(b.budget-tt>=0?'+':'')+fmt(b.budget-tt)+'</td><td></td></tr>'])+'</div>';
  if(t.start&&b.budget){const per=(b.budget-sum(lst(t,'res').filter(r=>r.status!=='취소').map(r=>toKrw(t,r.cost,r.cur,r.rate))))/Math.max(1,nDays(t));h+='<div class="card"><h3>일자별 가용액 vs 실제 <span class="note">예약 제외 후 균등 '+won(per)+'/일</span></h3>'+tripDays(t).map(d=>{const v=sum(lst(t,'exp').filter(e=>e.date===d).map(e=>expKrw(t,e)));return '<div style="margin-bottom:8px"><div class="srow"><span>'+md(d)+'</span><span>'+won(v)+' / '+won(per)+'</span></div>'+prog(v,per,v>per)+'</div>'}).join('')+'</div>'}
  return h;
}
function barRow(label,val,max,sb,over){return '<div style="margin-bottom:9px"><div class="srow"><span>'+esc(label)+'</span><span>'+sb+'</span></div>'+prog(val,max||1,over)+'</div>'}
function viewStat(t){
  const ex=lst(t,'exp'),b=budgetSum(t);if(!ex.length)return '<div class="empty">지출을 기록하면 통계가 표시됩니다</div>';
  const grp=k=>{const m={};ex.forEach(e=>{const x=e[k]||'-';m[x]=(m[x]||0)+expKrw(t,e)});return Object.keys(m).map(x=>({k:x,v:m[x]})).sort((a,b)=>b.v-a.v)};
  const ds=[...new Set(ex.map(e=>e.date))].sort().map(d=>({k:md(d),v:sum(ex.filter(e=>e.date===d).map(e=>expKrw(t,e)))}));
  const box=(title,arr,max)=>'<div class="card"><h3>'+title+'</h3>'+arr.map(x=>barRow(x.k,x.v,max,won(x.v)+' ('+Math.round(x.v/Math.max(1,b.spent)*100)+'%)')).join('')+'</div>';
  return '<div class="cols c2">'+box('분류별',grp('cat'),b.spent)+box('일자별',ds,Math.max(...ds.map(x=>x.v)))+box('결제자별',grp('payer'),b.spent)+box('결제수단별',grp('method'),b.spent)+'</div>';
}

/* ---- 준비물 ---- */
const tgb=(on,label,act,id,f,cls,dis)=>'<button class="tg kg '+(on?'on ':'')+(cls||'')+'" data-act="'+act+'" data-id="'+id+'" data-f="'+f+'"'+(dis?' disabled':'')+'>'+label+'</button>';
function viewMaster(){
  const items=Object.values(S.master||{}).sort((a,b)=>(a.ord||0)-(b.ord||0));
  let h='<div class="note" style="margin-bottom:10px">모든 여행이 함께 쓰는 원본 목록입니다. 품목·수량 칸을 눌러 바로 고치고(자동 저장), 각 분류 맨 아래 칸에서 Enter로 추가합니다. 필요 없는 항목은 ✕로 지우세요.</div>';
  SCOPES.forEach(sc=>{
    h+='<div class="pscope">'+(sc==='공통'?'공통 (국내·해외 모두)':sc==='국내'?'국내 여행 전용 (차량·물놀이·캠핑형)':'해외 여행 전용')+'</div><div class="pgrid">';
    PACK_CATS[sc].forEach(c=>{
      const g=items.filter(x=>x.scope===sc&&x.cat===c);
      h+='<div class="pcard"><div class="pch">'+c+' <span class="note">'+g.length+'</span></div><table class="pt pm"><thead><tr><th>품목</th><th>수량</th><th>당일</th><th></th></tr></thead><tbody>'+g.map(x=>'<tr><td class="nm"><input value="'+esc(x.name)+'" data-mf="name" data-id="'+x.id+'" aria-label="품목">'+'</td><td class="tc"><input class="qi" value="'+esc(x.qty||'')+'" data-mf="qty" data-id="'+x.id+'" aria-label="수량" placeholder="-"></td><td class="tc">'+tgb(x.day,'당일','mDay',x.id,'day','d')+'</td><td class="tc"><button class="xbtn" data-act="mDel" data-id="'+x.id+'" aria-label="삭제">✕</button></td></tr>').join('')+'<tr class="addrow"><td class="nm" colspan="4"><input placeholder="＋ 추가 후 Enter" data-madd="'+sc+'|'+c+'"></td></tr></tbody></table></div>';
    });
    h+='</div>';
  });
  return h+'<div class="btns"><button class="btn ghost" data-act="masterReset">기본 목록 초기값 복원</button></div>';
}
function viewPackChk(){
  const ts=trips();if(!ts.length)return noTrip();
  const t=S.trips[ui.packTrip]||T();ui.packTrip=t.id;
  let h=ui.menu==='prep'?'':('<div class="tripbar">'+ts.map(x=>'<button class="'+(x.id===t.id?'on':'')+'" data-act="packTrip" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+(x.pkInit?'':' <span class="note">(미작성)</span>')+'</button>').join('')+'<button data-act="packNew">＋ 새 체크리스트</button></div>');
  if(!t.pkInit)return h+'<div class="empty">🎒 "'+esc(t.name)+'"의 준비물 체크리스트가 아직 없습니다.<br><br><button class="btn" data-act="packNew" data-v="'+t.id+'">이 여행으로 새로 만들기</button></div>';
  const items=packList(t),inc=items.filter(x=>x.st.inc);
  const F=['전체','포함','미포함','구매필요','미챙김','당일확인'];
  const flt=x=>ui.pkf==='전체'||(ui.pkf==='포함'&&x.st.inc)||(ui.pkf==='미포함'&&!x.st.inc)||(ui.pkf==='구매필요'&&x.st.inc&&x.st.buy&&!x.st.bought)||(ui.pkf==='미챙김'&&x.st.inc&&!x.st.packed)||(ui.pkf==='당일확인'&&x.st.inc&&x.i.day);
  const cnt={buy:inc.filter(x=>x.st.buy&&!x.st.bought).length,packed:inc.filter(x=>x.st.packed).length,day:inc.filter(x=>x.i.day).length,dok:inc.filter(x=>x.i.day&&x.st.dchk).length};
  h+='<div class="card"><div class="grid4"><div class="kv"><div class="k">포함</div><div class="v">'+inc.length+' / '+items.length+'</div></div><div class="kv"><div class="k">챙김</div><div class="v">'+cnt.packed+' / '+inc.length+'</div></div><div class="kv"><div class="k">구매 필요</div><div class="v '+(cnt.buy?'neg':'')+'">'+cnt.buy+'</div></div><div class="kv"><div class="k">당일 확인</div><div class="v">'+cnt.dok+' / '+cnt.day+'</div></div></div><div style="margin-top:10px">'+prog(cnt.packed,inc.length)+'</div><div class="note" style="margin-top:6px">범위: <b>공통 + '+esc(t.scope)+'</b> <button class="btn ghost sm" data-act="packScope">범위 변경</button> <button class="btn ghost sm" data-act="pkReset" data-v="dchk">당일확인 초기화</button> <button class="btn ghost sm" data-act="pkReset" data-v="packed">챙김 초기화</button></div></div>';
  h+='<div class="chips">'+F.map(f=>'<button class="fc '+(f===ui.pkf?'on':'')+'" data-act="pkf" data-v="'+f+'">'+f+'</button>').join('')+'</div>';
  const ms=members(t);
  ['공통',t.scope].forEach(sc=>{
    const cats=PACK_CATS[sc]||[];let cards='';
    cats.forEach(c=>{
      const all=items.filter(x=>(x.i.scope||'공통')===sc&&x.i.cat===c),g=all.filter(flt);
      if(!g.length&&ui.pkf!=='전체')return;
      const gi=all.filter(x=>x.st.inc);
      cards+='<div class="pcard"><div class="pch">'+c+' <span class="note">'+gi.filter(x=>x.st.packed).length+'/'+gi.length+'</span><button class="btn ghost sm" style="margin-left:auto" data-act="pkCat" data-v="'+sc+'|'+c+'">'+(all.length&&gi.length===all.length?'전체 제외':'전체 포함')+'</button></div><table class="pt pm pc"><thead><tr><th>품목</th><th>포함</th><th>구매</th><th>구매완</th><th>챙김</th><th>당일</th></tr></thead><tbody>'+
      g.map(x=>{const s=x.st,id=x.i.id,dis=!s.inc;return '<tr class="'+(s.inc?'':'excl')+'"><td class="nm"><div class="pn">'+esc(x.i.name)+(x.src==='x'?' <button class="xbtn" data-act="pkxDel" data-id="'+id+'" aria-label="삭제">✕</button>':'')+'</div><div class="pq qtd"><input class="qi" value="'+esc(s.qty!=null?s.qty:(x.i.qty||''))+'" data-pq="qty" data-id="'+id+'" placeholder="수량" aria-label="수량"><input class="qi wi2" list="whoList" value="'+esc(s.who||'')+'" data-pq="who" data-id="'+id+'" placeholder="담당" aria-label="담당"></div></td><td class="tc">'+tgb(s.inc,'포함','pk',id,'inc')+'</td><td class="tc">'+tgb(s.buy,'구매','pk',id,'buy','b',dis)+'</td><td class="tc">'+tgb(s.bought,'완료','pk',id,'bought','',dis||!s.buy)+'</td><td class="tc">'+tgb(s.packed,'챙김','pk',id,'packed','',dis)+'</td><td class="tc">'+(x.i.day?tgb(s.dchk,'당일','pk',id,'dchk','d',dis):'')+'</td></tr>'}).join('')+
      (ui.pkf==='전체'?'<tr class="addrow"><td class="nm" colspan="6"><input placeholder="＋ 이번 여행 전용 추가 후 Enter" data-padd="'+sc+'|'+c+'"></td></tr>':'')+'</tbody></table></div>';
    });
    if(cards)h+='<div class="pscope">'+(sc==='공통'?'공통':sc+' 전용')+'</div><div class="pgrid pg2">'+cards+'</div>';
  });
  h+='<datalist id="whoList">'+['공통'].concat(ms).map(m=>'<option value="'+esc(m)+'">').join('')+'</datalist><div class="note" style="margin-top:6px">구매 = 구매 필요, 완료 = 구매 완료, 당일 = 출발 당일 확인. Tab·방향키로 칸 이동, Space·Enter로 체크. 기본 목록 품목은 "포함"을 끄면 이번 여행에서 빠지고, 이번 여행 전용 품목은 ✕로 지웁니다.</div>';
  return h;
}
document.addEventListener('keydown',e=>{
  const b=e.target.closest&&e.target.closest('.kg');if(!b)return;
  const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(k)<0)return;
  e.preventDefault();
  const td=b.closest('td'),tr=td.parentElement,ci=[...tr.children].indexOf(td);
  if(k==='ArrowLeft'||k==='ArrowRight'){let c=td;do{c=k==='ArrowLeft'?c.previousElementSibling:c.nextElementSibling}while(c&&!c.querySelector('.kg:not(:disabled)'));if(c)c.querySelector('.kg:not(:disabled)').focus();return}
  let r=tr;do{r=k==='ArrowUp'?r.previousElementSibling:r.nextElementSibling}while(r&&!(r.children[ci]&&r.children[ci].querySelector('.kg')));
  if(r){const x=r.children[ci].querySelector('.kg');if(x)x.focus()}
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.brief){put('brief/'+el.dataset.brief,el.value.trim(),true);return}
  if(el.dataset&&el.dataset.mf){put('master/'+el.dataset.id+'/'+el.dataset.mf,el.value.trim(),true);return}
  if(el.dataset&&el.dataset.pq){const t=S.trips[ui.packTrip];if(t)put('trips/'+t.id+'/pk/'+el.dataset.id+'/'+el.dataset.pq,el.value.trim(),true);return}
  if(el.id==='tripSel'){}
});
document.addEventListener('keydown',e=>{
  const el=e.target;if(e.key!=='Enter'||!el.dataset||e.isComposing)return;
  if(el.dataset.madd&&el.value.trim()){const [sc,c]=el.dataset.madd.split('|');const id='p'+uid();const ord=Math.max(0,...Object.values(S.master).filter(x=>x.scope===sc&&x.cat===c).map(x=>x.ord||0))+0.01;put('master/'+id,{id,scope:sc,cat:c,name:el.value.trim(),qty:'',day:false,ord});focusAdd('[data-madd="'+el.dataset.madd+'"]')}
  else if(el.dataset.padd&&el.value.trim()){const [sc,c]=el.dataset.padd.split('|');const t=S.trips[ui.packTrip];const id='x'+uid();put('trips/'+t.id+'/pkx/'+id,{id,scope:sc,cat:c,name:el.value.trim(),day:false,ord:9999},true);put('trips/'+t.id+'/pk/'+id,{inc:true});focusAdd('[data-padd="'+el.dataset.padd+'"]')}
  else if(el.dataset.shopadd&&el.value.trim()){const id=uid();put('trips/'+el.dataset.shopadd+'/shop/'+id,{id,name:el.value.trim(),ts:Date.now()});focusAdd('[data-shopadd]')}
  else if(el.dataset.todoadd&&el.value.trim()){const id=uid();put('trips/'+el.dataset.todoadd+'/todos/'+id,{id,title:el.value.trim(),who:'공통',ts:Date.now()});focusAdd('[data-todoadd]')}
  else if(el.id==='plq'){A.plSearch()}else if(el.id==='geoq'){A.geoSearch()}
});
function focusAdd(sel){setTimeout(()=>{const x=document.querySelector(sel);if(x)x.focus()},30)}

/* ---- 계획 수립 ---- */
function pickBar(){const b=briefOf(),fx=fixOf(b),dt=fx.date&&b.dstart?md(b.dstart)+'~'+md(b.dend||b.dstart):(b.pfrom&&b.pto&&b.pfrom.slice(0,7)===b.pto.slice(0,7)?(+b.pfrom.slice(5,7))+'월 중 (날짜 미정)':b.pfrom?md(b.pfrom)+'~'+md(b.pto||b.pfrom)+' 중':''),pl=fx.place&&(b.area||b.country)?[b.country,b.area].filter(Boolean).join(' '):'';
  return '<div class="pickbar"><span>🧺 AI 계획에 담은 것</span><b class="'+(dt?'':'off')+'">📅 '+(dt||'날짜 미정')+'</b><b class="'+(pl?'':'off')+'">📍 '+esc(pl||'장소 미정')+'</b><b class="'+(fx.concept&&conceptStr(b)?'':'off')+'">🎯 '+esc(fx.concept&&conceptStr(b)?conceptStr(b).slice(0,24):'컨셉 미정')+'</b><button class="btn sm" data-act="goAI">AI로 계획 →</button></div>'}
function viewMonth(){
  const cm=new Date().getMonth()+1,SEA={12:'❄️',1:'❄️',2:'❄️',3:'🌸',4:'🌸',5:'🌸',6:'☀️',7:'☀️',8:'☀️',9:'🍁',10:'🍁',11:'🍁'},f=ui.mReg||[];
  const on=r=>!f.length||f.indexOf(r)>=0;
  let h='<div class="chips wrap mregf"><button class="fc '+(f.length?'':'on')+'" data-act="mReg" data-v="">전체</button>'+MREG.map(r=>'<button class="fc '+(f.indexOf(r)>=0?'on':'')+'" data-act="mReg" data-v="'+r+'" style="--rc:'+MREGC[r]+'"><i></i>'+r+'</button>').join('')+'</div>';
  h+=pickBar()+'<div class="note" style="margin:6px 0 10px">👆 마음에 드는 곳을 누르면 AI 계획의 <b>장소</b>로 담깁니다 · ★ 연중 갈 수 있지만 이 달이 가장 좋은 곳 · 권역은 여러 개 골라 볼 수 있어요 · 일반적인 기후·시즌 경향 기준이므로 확정 전 예보와 항공 가격을 확인하세요.</div>';
  return h+'<div class="mrec">'+MONTHREC.map(r=>{const ps=r[1].filter(p=>on(p[0]));return '<div class="mc'+(r[0]===cm?' now':'')+'"><div class="mh"><b>'+SEA[r[0]]+' '+r[0]+'월</b>'+(r[0]===cm?'<span class="chip">이번 달</span>':'')+'</div>'+(ps.length?ps.map(p=>'<div class="mp2 pk" data-act="pickPlace" data-v="'+esc(p[1])+'" data-r="'+esc(p[0])+'" data-m="'+r[0]+'" title="눌러서 이 곳으로 AI 계획 · '+p[0]+' · '+p[1]+' · '+p[2]+'"><em style="--rc:'+MREGC[p[0]]+'">'+p[0]+'</em><b>'+(p[3]?'★ ':'')+p[1]+'</b><span>'+p[2]+'</span></div>').join(''):'<div class="note">이 달은 해당 권역 추천이 없어요</div>')+'<div class="mw" title="'+r[2]+'">⚠ '+r[2]+'</div></div>'}).join('')+'</div>';
}
function viewTripsCmp(){
  const all=trips();if(!all.length)return noTrip();const sel=ui.cmpSel||all.slice(0,3).map(t=>t.id),ts=all.filter(t=>sel.indexOf(t.id)>=0);
  const pick='<div class="note" style="margin-bottom:6px">비교할 여행을 고르세요 (AI 추천안끼리는 탐색 › AI 추천안 비교)</div><div class="chips wrap">'+all.map(t=>'<button class="fc '+(sel.indexOf(t.id)>=0?'on':'')+'" data-act="cmpSel" data-v="'+t.id+'"><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:'+tColor(t)+'"></i> '+esc(t.name)+'</button>').join('')+'</div>';
  if(ts.length<1)return pick+'<div class="empty">비교할 여행을 하나 이상 고르세요</div>';
  const rows=[['여행지',t=>esc(t.dest||'')],['일정',t=>t.start?md(t.start)+' ~ '+md(t.end):'-'],['기간',t=>t.start?(nDays(t)-1)+'박 '+nDays(t)+'일':'-'],['D-day',t=>tripStatus(t).txt],['쉬는 날',t=>{if(!t.start)return'-';const h=tripDays(t).filter(d=>HOL[d]||[0,6].indexOf(parseD(d).getDay())>=0).length;return h+'일 · 연차 '+Math.max(0,nDays(t)-h)+'일'}],['최초 예산',t=>won(budgetSum(t).budget0)],['현재 예산',t=>won(budgetSum(t).budget)],['1인당',t=>won(budgetSum(t).budget/Math.max(1,members(t).length))],['추천 이유',t=>esc(t.why||'-')],['마일리지·특이사항',t=>esc(t.miles||'-')],['날씨·시기',t=>esc(t.wxnote||'-')],['예약 필요',t=>lst(t,'res').filter(r=>r.status==='예약필요').length+'건']];
  return pick+'<div class="note" style="margin:8px 0">계획 단계에서 잡은 큰 틀의 예산(최초)과 현재 예산을 나란히 봅니다. 열 머리글을 누르면 해당 여행으로 이동합니다.</div>'+tbl(['항목'].concat(ts.map(t=>'<span data-act="openTrip" data-v="'+t.id+'" style="cursor:pointer;color:'+tColor(t)+'">'+esc(t.name)+'</span>')),rows.map(r=>'<tr><td><b>'+r[0]+'</b></td>'+ts.map(t=>'<td>'+r[1](t)+'</td>').join('')+'</tr>'));
}
function viewHolList(){
  const y0=new Date().getFullYear(),yrs=[y0,y0+1,y0+2],lab=['올해','내년','내후년'];if(yrs.indexOf(ui.holY)<0)ui.holY=y0;const y=ui.holY,td=today();
  const off=d=>!!HOL[d]||[0,6].indexOf(parseD(d).getDay())>=0;
  let h='<div class="chips">'+yrs.map((v,k)=>'<button class="fc '+(v===y?'on':'')+'" data-act="holY" data-v="'+v+'">'+lab[k]+' '+v+' <span class="note">'+Object.keys(HOL).filter(d=>d.slice(0,4)==String(v)).length+'일</span></button>').join('')+'</div>';
  h+='<div class="ycal">'+Array.from({length:12},(_,m)=>{const f=new Date(y,m,1),st=f.getDay(),dn=new Date(y,m+1,0).getDate();let g='';for(let k=0;k<st;k++)g+='<i></i>';
    for(let d=1;d<=dn;d++){const ds=y+'-'+pad(m+1)+'-'+pad(d),w=(st+d-1)%7,hn=HOL[ds],tr=trips().find(t=>t.start&&t.start<=ds&&t.end>=ds);g+='<i class="'+(hn?'h':w===0?'su':w===6?'sa':'')+(ds===td?' td':'')+'" data-act="calDay" data-v="'+ds+'" title="'+(hn||'')+(tr?(hn?' · ':'')+tr.name:'')+'"'+(tr?' style="box-shadow:inset 0 -3px 0 '+tColor(tr)+'"':'')+'>'+d+'</i>'}
    const hs=Object.keys(HOL).filter(d=>d.slice(0,7)===y+'-'+pad(m+1));
    return '<div class="ym"><b>'+(m+1)+'월</b><div class="yg">'+'일월화수목금토'.split('').map((x,k)=>'<i class="w'+(k===0?' su':k===6?' sa':'')+'">'+x+'</i>').join('')+g+'</div><div class="yh">'+(hs.length?hs.map(d=>parseD(d).getDate()+' '+HOL[d]).join(' · '):'&nbsp;')+'</div></div>'}).join('')+'</div>';
  // 연휴 묶음과 연차 활용
  const runs=[];let cur=null;for(let d=y+'-01-01';d<=y+'-12-31';d=addDays(d,1)){if(off(d)){if(cur&&addDays(cur.e,1)===d)cur.e=d;else{cur={s:d,e:d};runs.push(cur)}}}
  const len=r=>diffDays(r.s,r.e)+1,hasH=r=>{for(let d=r.s;d<=r.e;d=addDays(d,1))if(HOL[d])return true;return false};
  const long=runs.filter(r=>len(r)>=3&&hasH(r));
  const brid=[];for(let k=0;k<runs.length-1;k++){const a=runs[k],b=runs[k+1],gap=diffDays(a.e,b.s)-1;if(gap>=1&&gap<=2&&(hasH(a)||hasH(b))&&len(a)+len(b)+gap>=5)brid.push({s:a.s,e:b.e,leave:gap,tot:len(a)+len(b)+gap})}
  const nm=r=>{const n=[];for(let d=r.s;d<=r.e;d=addDays(d,1))if(HOL[d]&&n.indexOf(HOL[d].replace(/ (연휴|대체.*)$/,''))<0)n.push(HOL[d].replace(/ (연휴|대체.*)$/,''));return n.join('·')};
  h=pickBar()+h;
  h+='<div class="note" style="margin-top:10px">👆 아래 연휴를 누르면 AI 계획의 <b>날짜</b>로 담깁니다</div><div class="cols c2" style="margin-top:6px"><div class="card"><h3>'+y+'년 3일 이상 연휴</h3>'+(long.length?long.map(r=>'<div class="srow pk" data-act="pickDate" data-s="'+r.s+'" data-e="'+r.e+'" title="눌러서 이 날짜로 AI 계획"><span>'+md(r.s)+' ~ '+md(r.e)+' <span class="note">'+nm(r)+'</span></span><span><b style="color:var(--tx)">'+len(r)+'일</b></span></div>').join(''):'<div class="note">없음</div>')+'</div><div class="card"><h3>연차로 늘리는 연휴</h3>'+(brid.length?brid.map(r=>'<div class="srow pk" data-act="pickDate" data-s="'+r.s+'" data-e="'+r.e+'" title="눌러서 이 날짜로 AI 계획"><span>'+md(r.s)+' ~ '+md(r.e)+'</span><span>연차 <b style="color:var(--ac)">'+r.leave+'일</b> → '+r.tot+'일</span></div>').join(''):'<div class="note">없음</div>')+'</div></div>';
  return h+'<div class="note">빨강 = 공휴일·일요일, 파랑 = 토요일, 밑줄 = 등록된 여행. 날짜를 누르면 그 날 일정을 보거나 추가합니다. 2027년은 월력요항 보도 기준, 2028년은 규정으로 계산한 추정이며 임시공휴일 미반영.</div>';
}

/* ================= AI 여행 설계 (기초 정보 → 프롬프트 → 결과 반영) ================= */
const BRIEF_FIELDS=[['adults','어른 수','number'],['kids','아이(연령대·학년)','text'],['from','출발지','text'],['pfrom','가능 기간 시작','date'],['pto','가능 기간 끝','date'],['nights','여행 길이','text'],['dateRule','날짜 조건(연휴·연차 등)','textarea'],['avoid','피하고 싶은 것','text'],['budget','예산 수준','text'],['transport','이동 수단','text'],['region','지역 범위','text'],['cand','후보지·희망 사항','textarea'],['lodging','숙소 선호','text'],['special','특이사항·추가 조건 (마일리지, 항공 분리 조건 등)','textarea'],['count','받을 후보 수','number']];
const STYLES=['자연·동물','물놀이','온천','휴양·호캉스','도시 관광','맛집','쇼핑','체험·액티비티','역사·문화','캠핑·차박'];
const CONCEPTS=['숲속 힐링·쉬엄쉬엄','아이 체험 위주','자연·동물','물놀이','맛집 탐방','체험·액티비티','온천·휴양','도시 구경','사진·감성','역사·문화','쇼핑','캠핑·차박'];
const BRIEF_SAMPLE={adults:'2',kids:'초등 저학년 1명',from:'서울(인천·김포)',pfrom:'2027-03-01',pto:'2027-12-31',nights:'3박 4일',dateRule:'여름휴가·가을 연휴 위주, 연차는 1~3일까지',styles:['자연·동물','물놀이','도시 구경','역사·문화'],avoid:'너무 빡빡한 일정',budget:'표준',transport:'국내는 렌터카, 해외는 대중교통',region:'상관없음',cand:'제주, 일본 도쿄, 유럽(이탈리아)',lodging:'3인 1실, 해외 도시는 역 근처',special:'',count:'3'};
function briefOf(){return S.brief||{}}
const fixOf=b=>Object.assign({date:false,place:false,concept:false},(b&&b.fix)||{});
const isDraft=b=>{const f=fixOf(b);return f.date&&f.place};
const conceptStr=b=>[].concat(b.styles||[]).concat(b.conceptTxt?[b.conceptTxt]:[]).join(', ');
function buildPrompt(b){
  const L=(k,v)=>v?'- '+k+': '+v+'\n':'',fx=fixOf(b),draft=isDraft(b),tg=ui.aiTarget&&S.trips[ui.aiTarget],n=num(b.count)||3;
  let fixed='',open='';
  if(fx.date)fixed+=L('날짜',(b.dstart||'?')+' ~ '+(b.dend||'?'));else open+='- 날짜: 미정'+(b.pfrom||b.pto?' (가능 기간 '+(b.pfrom||'')+' ~ '+(b.pto||'')+')':'')+(b.nights?' · 길이 '+b.nights:'')+'\n';
  if(fx.place)fixed+=L('장소',[b.country,b.area].filter(Boolean).join(' ')||'?')+L('숙소(이 숙소를 기준으로 동선을 짜세요)',b.stay);else open+='- 장소: 미정'+(b.region?' (범위 '+b.region+')':'')+(b.cand?' · 희망: '+b.cand:'')+'\n';
  if(fx.concept)fixed+=L('여행 컨셉',conceptStr(b));else open+='- 컨셉: 미정'+(conceptStr(b)?' (참고 선호: '+conceptStr(b)+')':'')+'\n';
  let resv='';if(tg){const rs=lst(tg,'res').filter(r=>r.status!=='취소');if(rs.length)resv='\n[이미 잡힌 예약 — 이 시간은 비워 두세요]\n'+rs.map(r=>'- '+r.type+' '+r.title+' '+(r.date||'')+(r.time?' '+r.time:'')+(r.end?' ~ '+r.end:'')).join('\n')+'\n'}
  const one={name:'여행 이름',dest:'여행지',cur:'KRW',start:'YYYY-MM-DD',end:'YYYY-MM-DD',lat:37.5,lng:127.5,planName:'A안 · 기본안 한 줄 요약',why:'이 안을 추천하는 이유',wxnote:'시기·날씨 메모',miles:'',budget:{'항공':0,'숙박':0,'교통':0,'식비':0,'입장·체험':0,'쇼핑':0,'기타':0},reservations:[{type:RES_TYPES.join('|'),title:'',date:'',time:'HH:MM',end:'',cost:0,cur:'KRW',memo:''}],places:[{name:'정식 명칭',q:'지도 검색어(정식 명칭)',address:'도로명 주소(확인된 경우만)',url:'공식 홈페이지(확인된 경우만)',lat:0,lng:0,type:PLACE_TYPES.join('|'),area:'',fee:'',hours:'',dur:'',kids:'아이 동반 정보',tip:'꿀팁',memo:'',pri:3}],schedule:[{date:'',time:'HH:MM',title:'활동 — 정식 명칭',place:'정식 명칭',lat:0,lng:0,dur:90,cost:0,cat:CATS.join('|'),chk:'체크할 내용',memo:'세부 내용',pick:false}],alts:[{name:'B안 · 한 줄 요약',why:'A안과 다른 점',schedule:['(schedule과 같은 형식)']}],options:[{title:'후보 장소·활동',theme:THEMES.join('|'),place:'정식 명칭',lat:0,lng:0,date:'추천 날짜(선택)',slot:'오전|오후|저녁|종일',dur:90,cost:0,cat:CATS.join('|'),hours:'운영 시간',fee:'요금',url:'공식 홈페이지(확인된 경우만)',kids:'아이 동반 정보',why:'추천 이유',fit:true}],info:{visa:'',volt:'',flight:'',tz:'',climate:'',lang:'',sos:'',tips:''},phrases:[{sit:'숙소|식당|쇼핑|교통|긴급',ko:'',local:'',pron:''}],shopping:[{name:'',where:'',price:'',memo:''}],todos:[{title:'',due:'YYYY-MM-DD'}],packingScope:'국내|해외',packingExtra:['이 여행에만 필요한 준비물']};
  if(!draft)delete one.alts;
  return '당신은 가족 여행 플래너입니다. 아래 조건으로 '+(draft?'여행 1개의 일정안을 설계':'서로 다른 여행 후보 '+n+'개를 설계')+'하고, 결과를 "여행크루 J&P" 앱에 바로 넣을 수 있는 JSON 하나로만 답하세요.\n\n'+
  '[확정 조건 — 절대 바꾸지 마세요]\n'+(fixed||'- 없음\n')+'\n[미정 — 이 부분만 제안하세요]\n'+(open||'- 없음 (확정 조건 안에서 일정만 설계)\n')+resv+
  '\n[기초 정보]\n'+L('인원',b.adults||b.kids?('어른 '+(b.adults||'?')+'명'+(b.kids?' + 아이 '+b.kids:'')):'')+L('출발지',b.from)+L('날짜 조건',b.dateRule)+L('피하고 싶은 것',b.avoid)+L('예산 수준',b.budget)+L('이동 수단',b.transport)+L('숙소 선호',b.lodging)+L('특이사항·추가 조건',b.special)+
  NAME_RULES+LANG_RULES+'\n[작성 규칙]\n'+
  (draft?'- trips 배열에는 여행 1개만 넣으세요. schedule은 가장 추천하는 기본안(A안)입니다.\n- alts에 동선이나 컨셉이 A안과 분명히 다른 대안 2개(B안·C안)를 각각 전체 일정(schedule)으로 넣으세요. 확정 조건(날짜·장소·숙소'+(fx.concept?'·컨셉':'')+')은 모든 안에서 같아야 합니다.\n':'- 후보끼리 미정인 부분(날짜·장소·컨셉 중)이 서로 달라 비교할 수 있게 하세요. 확정 조건은 모든 후보에서 지키세요. alts는 쓰지 마세요.\n')+
  '- options에 일정에 넣거나 바꿀 수 있는 후보 장소·활동을 '+(draft?'8~15':'5~10')+'개 넣으세요. 컨셉에 맞으면 fit:true, 아니면 false.\n'+
  '- 비어 있는 항목은 일반적인 가족 여행 기준으로 가정하고, 가정한 내용을 summary 첫 줄에 "가정: …" 형식으로 밝히세요.\n- 웹 검색이 가능하면 최신 정보(운영 시간·요금·휴무)를 확인하고, 확인하지 못한 값은 "검증 불가"로 쓰거나 비워 두세요. 추측한 금액은 memo에 "(추정)"을 붙이세요.\n- 날짜는 실제 요일·공휴일을 확인해 YYYY-MM-DD로, 금액은 원화 정수로 쓰세요. 현지 통화로만 아는 금액은 cur에 통화코드를 쓰세요.\n- 국내 여행이면 info는 tips·sos 정도만, phrases는 생략하세요. 해외면 info·phrases(8~12개)·shopping을 채우세요.\n- schedule 중 하루 1~3개를 pick:true로 표시하세요.\n- 모든 일정·장소·후보 활동에 lat·lng(소수 4자리)와 dur(예상 소요 시간, 분 단위 숫자)를 넣으세요. 앱이 카드 배치와 동선·이동 시간 검토에 씁니다. options에는 theme(분류)도 넣고, 놀이·맛집·쇼핑 등 테마가 고루 섞이게 하세요.\n- 특이사항(마일리지 등)이 없으면 mileage는 생략하세요.\n- JSON 외의 설명 문장은 쓰지 마세요.\n\n[JSON 형식]\n'+
  JSON.stringify({version:'tripcrew-2',mode:draft?'draft':'compare',summary:['핵심 결론 1','핵심 결론 2','핵심 결론 3'],trips:[one],mileage:{total:0,special:0,verdict:['결론'],travel:[['순위','소진안','사용','잔여','얻는 것','제한·유의']],mall:[],scn:[],win:[],peak:[],warn:[]}},null,1);
}
function parseAI(txt){
  if(!txt)throw new Error('결과를 붙여넣어 주세요');
  let s=txt.replace(/```(?:json)?/gi,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');
  if(a<0||b<a)throw new Error('JSON을 찾지 못했습니다');
  const o=JSON.parse(s.slice(a,b+1));
  if(!Array.isArray(o.trips)||!o.trips.length)throw new Error('trips 항목이 없습니다');
  return o;
}
const aiPlanItem=p=>({memo:p.memo||'',date:p.date||'',time:p.time||'',title:p.title||'',place:p.place||'',cost:num(p.cost)||'',cat:CATS.indexOf(p.cat)>=0?p.cat:'입장·체험',chk:p.chk||'',pick:!!p.pick,dur:p.cat==='숙박'?'':(parseDur(p.dur)||''),lat:num(p.lat)||'',lng:num(p.lng)||''});
const aiPlaceM=p=>({addr:p.address||p.addr||'',lat:num(p.lat)||'',lng:num(p.lng)||'',name:p.name||'',q:p.q||(p.name&&!/[가-힣]/.test(p.name)?p.name:''),type:PLACE_TYPES.indexOf(p.type)>=0?p.type:'명소',area:p.area||'',fee:p.fee||'',hours:p.hours||'',dur:durShow(p.dur),kids:p.kids||'',tip:p.tip||'',memo:p.memo||'',url:/^https?:/.test(p.url||'')?p.url:'',pri:String(Math.min(3,num(p.pri))),status:num(p.pri)>=2?'확정':'후보'});
const aiCand=c=>({title:c.title||c.name||'',place:c.place||c.q||'',date:c.date&&/^\d{4}-\d\d-\d\d$/.test(c.date)?c.date:'',slot:c.slot||'',dur:durShow(c.dur),cost:num(c.cost)||'',cat:CATS.indexOf(c.cat)>=0?c.cat:'입장·체험',kids:c.kids||'',why:c.why||'',fit:c.fit!==false,src:c.src||'AI 추천',theme:c.theme||'',lat:num(c.lat)||'',lng:num(c.lng)||'',hours:c.hours||'',fee:c.fee||'',url:/^https?:/.test(c.url||'')?c.url:''});
const stripId=x=>{const y=clean(x);delete y.id;delete y.ts;delete y.done;return y};
function addAltRaw(t,a){t.alts=t.alts||{};if(!a.items||!a.items.length)return;const id='a'+uid();t.alts[id]={id,name:a.name||'후보 '+(Object.keys(t.alts).length+1),why:a.why||'',ord:Date.now()+Object.keys(t.alts).length,items:mk(a.items,x=>Object.assign({},x))}}
/* AI 일정 줄·후보 활동의 장소를 장소 카드에 연결(없으면 후보 카드로 만듦) — 장소 카드 하나를 기준으로 */
function aiPlaceName(it){const t=String(it.title||'').trim();if(MOVE_RX.test(t))return '';const p=String(it.place||'').trim(),af=t.split(/\s+[—–-]\s+/).slice(1).join(' ').trim();
  /* 해외: place가 현지 명칭이고 제목에 한국어 이름이 있으면 카드 이름은 한국어, 검색어는 현지 명칭 */
  const n=(p&&!/[가-힣]/.test(p)&&/[가-힣]/.test(af))?af:(p||af||(/[—–-]/.test(t)?'':t));return NOPLACE_RX.test(n)?'':lnCore(n)}
function aiCardFor(t,it,name){const P=t.places=t.places||{};const nk=_nk(name);let c=Object.values(P).find(x=>_nk(x.name||'')===nk||(x.q&&_nk(x.q)===nk));if(!c){try{c=lnMatch(t,name,it.place)}catch(e){c=null}}if(c)return c;
  const id='p'+uid(),han=/[가-힣]/.test(name),cat=it.cat||'';c={id,name,q:han?(it.place&&!/[가-힣]/.test(it.place)?String(it.place).trim():''):name,type:cat==='식비'?'식당·카페':cat==='숙박'?'숙소':cat==='쇼핑'?'쇼핑':'명소',status:'후보',cost:num(it.cost)||'',cat:cat||'',dur:it.dur?durShow(it.dur):'',memo:it.why||it.memo||'',lat:num(it.lat)||'',lng:num(it.lng)||'',src:'AI 일정',ts:Date.now()};if(!c.lat){delete c.lat;delete c.lng}P[id]=c;return c}
function aiLinkCards(t,keepPlan){let n=0;const link=it=>{if(!it||it.from)return;const nm=aiPlaceName(it);if(!nm)return;const c=aiCardFor(t,it,nm);if(c){it.from='place:'+c.id;n++}};
  lst(t,'alts').forEach(a=>Object.values(a.items||{}).forEach(link));if(!keepPlan)Object.values(t.plan||{}).forEach(link);
  Object.values(t.cands||{}).forEach(x=>{const nm=lnCore(x.place||x.title||'');if(nm&&!NOPLACE_RX.test(nm))aiCardFor(t,{title:x.title,place:x.place,cat:x.cat,cost:x.cost,dur:x.dur,why:x.why},nm)});return n}
function foldAI(t,o,name){const hadPlan=lst(t,'plan').length>0;
  t.cands=t.cands||{};t.places=t.places||{};
  addAltRaw(t,{name:name||o.planName||o.name,why:o.why,items:(o.schedule||[]).map(aiPlanItem)});
  (o.alts||[]).forEach(a=>addAltRaw(t,{name:a.name,why:a.why,items:(a.schedule||[]).filter(x=>x&&typeof x==='object').map(aiPlanItem)}));
  Object.assign(t.cands,mk(o.options||[],aiCand));
  const have=new Set(lst(t,'places').map(p=>(p.name||'').trim()));
  Object.values(mk(o.places||[],aiPlaceM)).forEach(p=>{const k=p.name.trim();if(k&&!have.has(k)){p.status='후보';t.places[p.id]=p;have.add(k)}});
  if(!lst(t,'plan').length&&(o.schedule||[]).length)t.plan=mk(o.schedule,aiPlanItem);
  if(!t.info&&o.info){const inf={};INFO_F.forEach(f=>{if(o.info[f[0]])inf[f[0]]=String(o.info[f[0]])});t.info=inf}
  if(t.model===2)aiLinkCards(t,hadPlan)
}
function foldTrip(base,o){
  addAltRaw(base,{name:o.name,why:o.why||'',items:lst(o,'plan').map(stripId)});
  lst(o,'alts').forEach(a=>addAltRaw(base,{name:o.name+' · '+a.name,why:a.why,items:lst(a,'items').map(stripId)}));
  base.cands=base.cands||{};lst(o,'cands').forEach(c=>{const x=stripId(c);x.src=o.name;Object.assign(base.cands,mk([x],y=>y))});
  base.places=base.places||{};const have=new Set(lst(base,'places').map(p=>(p.name||'').trim()));
  lst(o,'places').forEach(p=>{const k=(p.name||'').trim();if(k&&!have.has(k)){const x=stripId(p);x.status='후보';Object.assign(base.places,mk([x],y=>y));have.add(k)}});
}
function aiToTrip(o,runId){
  const b=briefOf(),id=uid(),cur=(o.cur||'KRW').toUpperCase();
  const t={id,src:'ai',run:runId,name:o.name||o.dest||'새 여행',dest:o.dest||'',start:o.start||'',end:o.end||'',cur,scope:o.packingScope||(cur==='KRW'?'국내':'해외'),members:S.prefs.members||'어른1,어른2,아이1,아이2',color:TRIP_COLORS[(trips().length)%TRIP_COLORS.length],lat:o.lat||'',lng:o.lng||'',miles:o.miles||'',wxnote:o.wxnote||'',why:o.why||'',concept:fixOf(b).concept?conceptStr(b):'',ts:Date.now()};
  const bud={};CATS.forEach(c=>{const v=num((o.budget||{})[c]);if(v)bud[c]=v});t.bud0=bud;t.bud=Object.assign({},bud);t.bud0at=today();t.bud0src='AI 계획 예산';
  t.res=mk(o.reservations||[],r=>({type:RES_TYPES.indexOf(r.type)>=0?r.type:'기타',title:r.title||'',date:r.date||'',time:r.time||'',end:r.end||'',status:'예약필요',cost:num(r.cost)||'',cur:(r.cur||'KRW').toUpperCase(),memo:r.memo||''}));
  t.places=mk(o.places||[],aiPlaceM);
  t.plan=mk(o.schedule||[],aiPlanItem);
  t.cands=mk(o.options||[],aiCand);t.alts={};
  if((o.alts||[]).length){addAltRaw(t,{name:o.planName||'A안 · AI 기본안',why:o.why,items:(o.schedule||[]).map(aiPlanItem)});o.alts.forEach(a=>addAltRaw(t,{name:a.name,why:a.why,items:(a.schedule||[]).filter(x=>x&&typeof x==='object').map(aiPlanItem)}))}
  if(o.info){const inf={};INFO_F.forEach(f=>{if(o.info[f[0]])inf[f[0]]=String(o.info[f[0]])});t.info=inf}
  t.phrases=mk(o.phrases||[],x=>({sit:x.sit||'기타',ko:x.ko||'',local:x.local||'',pron:x.pron||''}));
  t.shop=mk(o.shopping||[],x=>({name:x.name||'',where:x.where||'',price:x.price||'',memo:x.memo||''}));
  t.todos=mk(o.todos||[],x=>({title:x.title||'',due:x.due||'',who:'공통'}));
  const ords={};t.pins=mk((o.schedule||[]).filter(p=>p.place),p=>{ords[p.date]=(ords[p.date]||0)+1;return{name:p.title||p.place,q:p.place,day:p.date||'',ord:ords[p.date]}});
  t.pk={};Object.values(S.master||{}).filter(m=>m.scope==='공통'||m.scope===t.scope).forEach(m=>{t.pk[m.id]={inc:true}});
  t.pkx={};(o.packingExtra||[]).forEach(n=>{const x='x'+uid();t.pkx[x]={id:x,scope:'공통',cat:'기타',name:n,day:false,ord:9999};t.pk[x]={inc:true}});t.pkInit=true;
  return t;
}
const PICKS={nights:['당일','1박 2일','2박 3일','3박 4일','4박 5일','1주일 이상'],region:['국내','가까운 해외','먼 해외','상관없음'],budget:['절약형','표준','여유있게']};
function aiStep1(b){
  const pick=(k,label)=>'<div class="q-row"><div class="q-l">'+label+'</div><div class="chips wrap">'+PICKS[k].map(v=>'<button class="fc '+(b[k]===v?'on':'')+'" data-act="briefPick" data-k="'+k+'" data-v="'+v+'">'+v+'</button>').join('')+'</div></div>';
  const inp=(k,ph,type,cls)=>'<input class="inp '+(cls||'')+'" type="'+(type||'text')+'" data-brief="'+k+'" value="'+esc(b[k]||'')+'" placeholder="'+ph+'">';
  const fx=fixOf(b),draft=isDraft(b),tg=ui.aiTarget&&S.trips[ui.aiTarget],tag=on=>on?'<span class="fixt">확정</span>':'<span class="note">미정</span>';
  const filled=['adults','kids','pfrom','pto','dstart','dend','nights','region','cand','country','area','stay','conceptTxt','budget','from','dateRule','avoid','transport','lodging','special'].filter(k=>b[k]).length+((b.styles||[]).length?1:0);
  const cs=CONCEPTS.concat((b.styles||[]).filter(s=>CONCEPTS.indexOf(s)<0));
  let h='<div class="card aiq"><h3>✨ AI로 계획 세우기 <span class="note">입력 '+filled+'개 · 자동 저장</span></h3>';
  if(tg)h+='<div class="notebox ok" style="margin-bottom:10px">🎯 <b>'+esc(tg.name)+'</b> 여행의 일정 후보를 받습니다. 결과는 새 여행이 아니라 이 여행의 <b>일정 후보·후보 활동</b>으로 들어갑니다. <button class="btn ghost sm" data-act="aiTargetOff">대상 해제</button></div>';
  h+='<div class="q-sec"><div class="q-t"><b>0</b> 무엇이 정해졌나요? <span class="note">정한 것은 AI가 바꾸지 않습니다 · 여러 개 선택</span></div><div class="fixrow">'+[['date','📅 날짜'],['place','📍 장소'],['concept','🎯 컨셉']].map(x=>'<button class="fixb '+(fx[x[0]]?'on':'')+'" data-act="briefFix" data-v="'+x[0]+'">'+(fx[x[0]]?'✓ ':'')+x[1]+'</button>').join('')+'</div><div class="ai-mode">'+(draft?'➡️ 결과: <b>여행 초안 1개</b> + 일정 후보(A·B·C안) + 후보 장소·활동 → 계획 › 일정 후보에서 비교하며 고릅니다':'➡️ 결과: <b>후보 '+(num(b.count)||3)+'개</b>를 나란히 비교한 뒤 <b>하나만</b> 여행 초안으로 만듭니다 (나머지는 후보 비교함에 보관)')+'</div></div>';
  h+='<div class="q-sec"><div class="q-t"><b>1</b> 누가 가나요?</div><div class="q-grid"><label>어른 '+inp('adults','2','number','sm')+'</label><label class="grow">아이 '+inp('kids','예: 초등 1명, 5살 1명 (없으면 비움)')+'</label></div></div>';
  h+='<div class="q-sec"><div class="q-t"><b>2</b> 언제? '+tag(fx.date)+'</div>'+(fx.date?'<div class="q-grid"><label>출발 '+inp('dstart','','date')+'</label><span class="q-sep">~</span><label>도착 '+inp('dend','','date')+'</label></div>':'<div class="q-grid"><label>가능 기간 '+inp('pfrom','','date')+'</label><span class="q-sep">~</span><label>'+inp('pto','','date')+'</label></div>'+pick('nights','여행 길이'))+'</div>';
  h+='<div class="q-sec"><div class="q-t"><b>3</b> 어디로? '+tag(fx.place)+'</div>'+(fx.place?'<div class="q-grid"><label>나라 '+inp('country','한국','text','sm2')+'</label><label class="grow">지역·장소 '+inp('area','예: 가평 유명산')+'</label></div><div class="q-row"><div class="q-l">숙소</div>'+inp('stay','예: 유명산자연휴양림 (정해졌으면)')+'</div>':pick('region','지역')+'<div class="q-row"><div class="q-l">가고 싶은 곳</div>'+inp('cand','예: 제주, 오사카 (아직 없으면 비움)')+'</div>')+'</div>';
  h+='<div class="q-sec"><div class="q-t"><b>4</b> 여행 컨셉 '+(fx.concept?'<span class="fixt">확정</span>':'<span class="note">미정 · 고르면 참고용 선호로만 전달</span>')+'</div><div class="chips wrap">'+cs.map(s=>'<button class="fc '+((b.styles||[]).indexOf(s)>=0?'on':'')+'" data-act="briefStyle" data-v="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div><div class="q-row"><div class="q-l">한 줄 설명</div>'+inp('conceptTxt','예: 아이들과 숲에서 느긋하게, 하루 이동 1시간 이내')+'</div>'+pick('budget','예산')+'</div>';
  h+='<details class="q-more"'+(['from','dateRule','avoid','transport','lodging','special'].some(k=>b[k])?' open':'')+'><summary>더 자세히 적기 <span class="note">선택 · 꼼꼼하게 정하고 싶을 때</span></summary><div class="bform">'+
      [['from','출발지','예: 서울(인천·김포)'],['dateRule','날짜 조건','예: 연휴 우선, 연차 2일까지'],['avoid','피하고 싶은 것','예: 긴 이동, 놀이기구'],['transport','이동 수단','예: 자가용'],['lodging','숙소 선호','예: 수영장 있는 호텔'],['special','특이사항','예: 마일리지 사용, 항공 분리 조건'],['count','받을 후보 수 (후보 비교일 때)','기본 3']].map(f=>'<div class="fld"><label>'+f[1]+'</label>'+inp(f[0],f[2],f[0]==='count'?'number':'text')+'</div>').join('')+
    '</div></details>'+
    '<div class="btns"><button class="btn" data-act="aiStep" data-v="2">프롬프트 만들기 →</button><button class="btn ghost" data-act="briefSample">예시로 채워보기</button><button class="btn ghost" data-act="briefClear">비우기</button></div></div>';
  return h;
}
function viewAI(){
  const b=briefOf(),st=ui.aiStep||1;
  let h='<div class="aisteps">'+[['1','조건 고르기'],['2','프롬프트 복사'],['3','결과 비교·반영'],['4','카드로 일정 짜기']].map(x=>'<button class="'+(String(st)===x[0]?'on':'')+'" data-act="aiStep" data-v="'+x[0]+'"><b>'+x[0]+'</b>'+x[1]+'</button>').join('')+'</div>';
  if(st==1){
    h+=aiStep1(b);
  }else if(st==2){
    const p=buildPrompt(b);
    h+='<div class="card"><h3>② 프롬프트 <span class="note">복사해서 쓰는 AI(Claude·ChatGPT·Gemini 등)에 붙여넣으세요 · 웹 검색 기능을 켜면 더 정확합니다</span></h3><div class="ai-mode" style="margin-bottom:8px">'+(isDraft(b)?'여행 초안 1개 + 일정 후보 A·B·C안':'후보 '+(num(b.count)||3)+'개 비교')+' 형식으로 요청합니다</div><textarea class="inp mono" id="aiPrompt" rows="16" readonly>'+esc(p)+'</textarea><div class="btns"><button class="btn" data-act="aiCopy">프롬프트 복사</button><a class="btn ghost" href="https://claude.ai/new" target="_blank" rel="noopener">Claude 열기</a><a class="btn ghost" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT 열기</a><button class="btn ghost" data-act="aiStep" data-v="3">결과 붙여넣기 →</button></div></div>';
  }else if(st==4){
    return h+viewBoard();
  }else{
    h+='<div class="card"><h3>③ AI 결과 붙여넣기</h3><textarea class="inp mono" id="aiResult" rows="8" placeholder="AI가 준 JSON을 그대로 붙여넣으세요 (```json 블록 포함해도 됩니다)">'+esc(ui.aiText||'')+'</textarea><div class="btns"><button class="btn" data-act="aiParse">내용 확인</button><button class="btn ghost" data-act="aiExample">우리 계획 결과 예시 보기</button></div><div id="aiPrev">'+(ui.aiParsed?aiPreview(ui.aiParsed):'')+'</div></div>';
  }
  const runs=(S.aiRuns?Object.values(S.aiRuns):[]).sort((a,b)=>(b.ts||'').localeCompare(a.ts||''));
  h+='<div class="card"><h3>🗂️ 후보 비교함 · 반영 기록 <span class="note">고르지 않은 후보도 여기서 다시 볼 수 있습니다</span></h3>'+(runs.length?runs.map(r=>'<div class="row"><span class="chip">🤖 AI</span><div class="grow"><div class="ti">'+esc(r.title)+'</div><div class="sub">'+esc(r.ts)+(r.raw?' · 후보 '+r.raw.length+'개':'')+' · 반영 '+(r.trips||[]).length+'개'+(r.mileage?' · 마일리지 검토':'')+(r.note?' · '+esc(r.note):'')+'</div>'+(r.summary?'<div class="sub">'+[].concat(r.summary||[]).map(esc).join(' / ')+'</div>':'')+'</div>'+(r.raw&&r.raw.length?'<button class="btn ghost sm" data-act="runOpen" data-v="'+r.id+'">후보 다시 보기</button>':'')+'</div>').join(''):'<div class="note">아직 반영한 결과가 없습니다</div>')+'</div>';
  return h;
}
function aiPreview(o){
  const tg=ui.aiTarget&&S.trips[ui.aiTarget],n=o.trips.length;
  const days=t=>{const by={};(t.schedule||[]).forEach(p=>{(by[p.date||'']=by[p.date||'']||[]).push(p)});return Object.keys(by).sort().slice(0,4).map((d,i)=>'<div class="aid"><b>'+(d?md(d):'날짜 미정')+'</b> '+by[d].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')).map(p=>esc(p.title)).join(' → ')+'</div>').join('')};
  let h='<div class="notebox ok" style="margin-top:10px"><b>'+(n>1?'후보 '+n+'개를 비교하고 하나를 고르세요':'결과 확인')+'</b>'+(o.summary?'<ul>'+[].concat(o.summary).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</div>';
  h+='<div class="aicmp" style="--n:'+n+'">'+o.trips.map((t,i)=>'<label class="aic"><div class="aich"><input type="radio" name="aiSel" class="aiSel" data-i="'+i+'"'+(i===0?' checked':'')+'><b>'+esc(t.name||t.dest||'후보 '+(i+1))+'</b><span class="chip">'+esc(t.cur||'KRW')+'</span></div><div class="sub">'+esc(t.dest||'')+' · '+esc(t.start||'')+' ~ '+esc(t.end||'')+'</div>'+(t.why?'<div class="aiwhy">'+esc(t.why)+'</div>':'')+'<div class="aik"><span>예산 <b>'+won(sum(Object.values(t.budget||{}).map(num)))+'</b></span><span>일정 '+(t.schedule||[]).length+'</span><span>일정 대안 '+(t.alts||[]).length+'</span><span>후보 활동 '+(t.options||[]).length+'</span><span>장소 '+(t.places||[]).length+'</span><span>예약 '+(t.reservations||[]).length+'</span></div><div class="aisch">'+days(t)+'</div>'+((t.alts||[]).length?'<div class="sub" style="margin-top:4px">대안: '+t.alts.map(a=>esc(a.name||'')).join(' / ')+'</div>':'')+'</label>').join('')+'</div>';
  if(o.mileage)h+='<label class="row"><input type="checkbox" id="aiMile" checked style="width:20px;height:20px"><div class="grow"><div class="ti">마일리지 검토 반영</div><div class="sub">탐색 → 마일리지 검토에 표시</div></div></label>';
  h+='<div class="btns">'+(tg?'<button class="btn" data-act="aiBoard">🧩 카드로 직접 짜기</button><button class="btn ghost" data-act="aiApply" data-v="target">"'+esc(tg.name)+'"에 일정 후보로 넣기</button>'+(n>1?'<button class="btn ghost" data-act="aiApply" data-v="targetAll">후보 '+n+'개 모두 넣기</button>':''):'<button class="btn" data-act="aiBoard">🧩 카드로 직접 짜기</button><button class="btn ghost" data-act="aiApply" data-v="new">'+(n>1?'선택한 후보로 새 여행 만들기':'새 여행으로 만들기')+'</button>'+(n>1?'<button class="btn ghost" data-act="aiApply" data-v="merge">같은 여행지라면: 선택 후보를 기본으로, 나머지는 일정 후보로 합치기</button>':''))+'</div>'+(!tg&&trips().length?'<div class="notebox" style="margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>이미 만든 여행에 비교용으로 넣기</b><select class="inp" id="aiTgtSel" style="width:auto;min-width:180px">'+trips().map(x=>'<option value="'+x.id+'"'+(x.id===cfg.cur?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><button class="btn sm" data-act="aiApply" data-v="target">선택한 후보 넣기</button>'+(n>1?'<button class="btn ghost sm" data-act="aiApply" data-v="targetAll">후보 '+n+'개 모두 넣기</button>':'')+'<span class="note" style="flex-basis:100%">지금 일정은 그대로 두고 ② 일정 비교·선택에 AI 안으로 추가됩니다. 나란히 비교해 보고 「이 안으로 확정」하거나 편집하세요. 장소는 장소 모으기에 후보 카드로 들어갑니다.</span></div>':'');
  return h+'<div class="note" style="margin-top:6px"><b>카드로 직접 짜기</b>: 장소·활동을 테마별 카드로 펼쳐 날짜·시간대에 배치합니다. <b>추천안 그대로 적용</b>: AI 일정을 그대로 초안으로 씁니다. 여행은 하나만 만들어지고, 고르지 않은 후보는 아래 "후보 비교함"에 남아 나중에 다시 고를 수 있습니다.</div>';
}

/* ================= v0.7 카드 보드 · 동선 검토 · 단계 확정 ================= */
const THEMES=['놀이·체험','물놀이','명소','식당·카페','쇼핑','숙소','이동','교통','기타'];
const TY_COL={'놀이·체험':'#8b5cf6','물놀이':'#0ea5e9','명소':'#10b981','식당·카페':'#f97316','쇼핑':'#ec4899','숙소':'#6366f1','이동':'#64748b','교통':'#0284c7','기타':'#94a3b8'};
const TH_IC={'놀이·체험':'🎡','물놀이':'🏊','명소':'📸','식당·카페':'🍽️','쇼핑':'🛍️','숙소':'🏨','이동':'🚗','교통':'🚙','기타':'📌'};
const SLOTS=[['오전','09:30',180],['오후','13:00',300],['저녁','18:00',180]];
function parseDur(v){if(v==null||v==='')return 0;if(typeof v==='number')return v;const s=String(v);let m=0;const h=/(\d+(?:\.\d+)?)\s*시간/.exec(s),mi=/(\d+)\s*분/.exec(s);if(h)m+=parseFloat(h[1])*60;if(mi)m+=+mi[1];if(!m&&/^\d+$/.test(s.trim()))m=+s.trim();return Math.round(m)}
function themeOf(o){if(THEMES.indexOf(o.theme)>=0)return o.theme;if(PLACE_TYPES.indexOf(o.type)>=0)return o.type;const tx=(o.title||o.name||'')+' '+(o.place||'');
  if(/물놀이|수영|계곡|워터|해수욕|비치/.test(tx))return'물놀이';if(/체크인|체크아웃|귀가|출발|이동|공항|역$/.test(tx))return'이동';
  return({'식비':'식당·카페','쇼핑':'쇼핑','숙박':'숙소','교통':'이동','항공':'이동','입장·체험':'놀이·체험'})[o.cat]||'명소'}
const defDur=o=>({'식당·카페':70,'숙소':30,'이동':40,'쇼핑':60,'물놀이':120,'놀이·체험':100,'명소':80})[themeOf(o)]||60;
const slotOf=tm=>!tm?'':tm<'12:00'?'오전':tm<'17:00'?'오후':'저녁';
const durShow=v=>{if(v==null||v==='')return '';const t=String(v).trim();return /^\d+(\.\d+)?$/.test(t)?durTxt(Math.round(+t)):t};
const durTxt=m=>!m?'':m>=60?(Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':'')):m+'분';
function dateRange(a,b){const r=[];if(!a)return r;for(let d=a;d<=(b||a)&&r.length<21;d=addDays(d,1))r.push(d);return r}
/* 카드 보드: 같은 장소는 카드 하나로 — 활동(체험·관람·점심…)이 달라도 장소 기준으로 묶고, 이동·출발·귀가는 카드로 만들지 않는다 */
const ACT_RX=/^(체험|관람|점심|저녁|조식|중식|석식|아침|산책|숙박|입실|체크인|체크아웃|취침|휴식|간식|쇼핑|장보기|식사|야경|구경|놀이|매표|입장)/;
function boardKey(o,places){if(MOVE_RX.test(String(o.title||'').trim()))return null;
  const P=places||[],find=nm=>{const raw=String(nm||'').replace(/\(.*?\)/g,' ');const core=raw.split(/\s+/).filter(w=>w&&!ACT_RX.test(w)&&!/^(점등|약|교차|실내|야외)/.test(w)).join(' ');for(const v of [raw,core]){const r=find1(v);if(r)return r}return null},find1=nm=>{const n=_nk(nm);if(n.length<2)return null;return P.find(p=>_nk(p.name)===n||_nk(p.q)===n)||P.find(p=>{const a=_nk(p.name);return a.length>=3&&n.length>=3&&(a.indexOf(n)>=0||n.indexOf(a)>=0)})};
  if(o.from&&String(o.from).startsWith('place:')){const c=P.find(p=>p.id===o.from.slice(6));if(c)return{k:_nk(c.name),name:c.name,pl:c}}
  if(o.name&&!o.title){const c=find(o.name);return{k:_nk(c?c.name:o.name),name:c?c.name:o.name,pl:c||o}}
  const segs=String(o.title||'').split(/\s+[—–-]\s+/).map(x=>x.trim()).filter(Boolean);
  for(const cand of [o.place].concat(segs)){if(!cand)continue;const c=find(cand);if(c)return{k:_nk(c.name),name:c.name,pl:c}}
  const seg=segs.find(x=>!ACT_RX.test(x))||o.place||segs[segs.length-1];if(!seg)return null;const nm=seg.replace(/\((교차|가칭|약[^)]*)\)/g,'').trim();return{k:_nk(nm),name:nm,pl:null}}
function boardFrom(x,target){
  const cards={},seen={},P=x.places||[];
  const add=(o,from)=>{const r=boardKey(o,P);if(!r||!r.k)return;const pl=r.pl||{},act=String(o.title||'').split(/\s+[—–-]\s+/)[0];
    if(seen[r.k]){const c=cards[seen[r.k]];if(o.date&&!c.rec){c.rec=o.date;c.recSlot=o.slot||slotOf(o.time)}['url','hours','fee','kids','lat','lng'].forEach(f=>{if(!c[f]&&o[f])c[f]=o[f]});if(act&&ACT_RX.test(act)&&c.acts.indexOf(act)<0)c.acts.push(act);return}
    const id='c'+uid();seen[r.k]=id;const src=Object.assign({},o,pl);
    cards[id]={id,title:r.name,place:pl.q||pl.name||o.place||r.name,url:/^https?:/.test(src.url||'')?src.url:'',theme:themeOf(src),dur:parseDur(pl.dur||o.dur)||defDur(src),cost:num(pl.cost)||num(o.cost)||'',kids:src.kids||'',why:o.why||pl.tip||pl.memo||o.tip||o.memo||'',hours:src.hours||'',fee:src.fee||'',lat:src.lat||'',lng:src.lng||'',rec:o.date||'',recSlot:o.slot||slotOf(o.time),from,pid:pl.id||'',acts:act&&ACT_RX.test(act)?[act]:[]}};
  (x.places||[]).filter(p=>p.status!=='제외').forEach(p=>add(p,'장소 카드'));(x.schedule||[]).forEach(p=>add(p,'확정 일정'));(x.alts||[]).forEach(a=>(a.schedule||[]).forEach(p=>p&&typeof p==='object'&&add(p,a.name||'대안')));
  (x.options||[]).forEach(o=>add(o,'후보 활동'));
  const b=briefOf();let ds=dateRange(x.start,x.end);if(!ds.length)ds=dateRange(b.dstart,b.dend);
  return{src:clean(x),target:target||null,dates:ds,cards,slots:{},ts:Date.now()};
}
function boardFillRec(bd){const sl={},byK={},P=bd.src.places||[];Object.values(bd.cards).forEach(c=>byK[_nk(c.title)]=c.id);
  (bd.src.schedule||[]).forEach(p=>{const r=boardKey(p,P);const id=r&&byK[r.k];if(!id||bd.dates.indexOf(p.date)<0)return;const k=p.date+'|'+(slotOf(p.time)||'오후');(sl[k]=sl[k]||[]).indexOf(id)<0&&sl[k].push(id)});return sl}
function boardFromTrip(t){const x={name:t.name,dest:t.dest,start:t.start,end:t.end,schedule:lst(t,'plan'),alts:lst(t,'alts').map(a=>({name:a.name,schedule:lst(a,'items')})),options:lst(t,'cands').filter(c=>!c.used),places:lst(t,'places')};
  const bd=boardFrom(x,t.id);bd.dates=tripDays(t);bd.slots=boardFillRec(bd);return bd}
const placedWhere=(bd,id)=>{for(const k in bd.slots)if((bd.slots[k]||[]).indexOf(id)>=0)return k;return''};
/* 동기화(Firebase)를 거치면 빈 배열은 사라지고, 중간이 빠진 배열은 객체로 바뀐다 → 보드 값을 다시 배열로 맞춘다 */
function bdNorm(bd){if(!bd)return bd;bd.dates=asArr(bd.dates);bd.cards=bd.cards||{};const sl={};Object.entries(bd.slots||{}).forEach(([k,v])=>{const a=asArr(v);if(a.length)sl[k]=a});bd.slots=sl;Object.values(bd.cards).forEach(c=>{if(c&&c.acts&&!Array.isArray(c.acts)&&typeof c.acts==='object')c.acts=asArr(c.acts)});bd.src=bd.src||{};return bd}
function viewBoard(){
  const bd=bdNorm(S.board);if(!bd||!bd.cards)return '<div class="empty">🧩 아직 펼쳐 둔 카드가 없습니다.<br>③ 결과 비교·반영에서 후보를 고른 뒤 <b>"카드로 직접 짜기"</b>를 누르세요.<br>이미 만든 여행은 계획 › ② 일정 비교·선택의 <b>"카드로 다시 짜기"</b>로 그 화면에서 바로 고칠 수 있습니다.</div>';
  const cs=Object.values(bd.cards),f=ui.bTheme||'전체',sel=ui.bSel&&bd.cards[ui.bSel],tg=bd.target&&S.trips[bd.target];
  const th=THEMES.filter(x=>cs.some(c=>c.theme===x));
  let h='<div class="card bhd"><div class="bht"><b>🧩 카드로 일정 짜기</b><span class="note">'+esc(bd.src.name||bd.src.dest||'')+(tg?' · "'+esc(tg.name)+'" 다시 짜기':'')+'</span></div><div class="note">카드 <b>제목을 끌어다</b> 날짜·시간대 칸에 놓거나, <b>제목을 누른 뒤 칸을 누르면</b> 들어갑니다. ▾로 자세한 정보를 펼쳐 보세요. 다 짜면 <b>적용</b>을 누르세요 — 계획에서 동선·이동 시간을 검토합니다.</div>';
  if(!bd.dates.length)h+='<div class="q-grid" style="margin-top:8px"><label>출발 <input class="inp" type="date" id="bS"></label><label>도착 <input class="inp" type="date" id="bE"></label><button class="btn sm" data-act="bDates">날짜 정하기</button></div>';
  h+='<div class="btns"><button class="btn" data-act="bApply">✅ 적용 → 계획으로</button><button class="btn ghost" data-act="bFillRec">AI 추천안으로 채우기</button><button class="btn ghost" data-act="bClear">칸 비우기</button><button class="btn ghost" data-act="bClose">보드 닫기</button></div>'+(sel?'<div class="bsel">👉 <b>'+esc(sel.title)+'</b> 선택됨 — 넣을 칸을 누르세요 <button class="btn ghost sm" data-act="bPick" data-v="'+sel.id+'">선택 취소</button>'+(placedWhere(bd,sel.id)?' <button class="btn ghost sm" data-act="bRemove" data-v="'+sel.id+'">칸에서 빼기</button>':'')+'</div>':'')+'</div>';
  const card=c=>{const w=placedWhere(bd,c.id),wa=placedAll(bd,c.id),op=(ui.bOpen||{})[c.id];return '<div class="bc'+(w?' placed':'')+(ui.bSel===c.id&&!ui.bSelFrom?' on':'')+'"><div class="bct"><span class="bci">'+(TH_IC[c.theme]||'📌')+'</span><b draggable="true" data-card="'+c.id+'" data-act="bPick" data-v="'+c.id+'">'+esc(c.title)+'</b><span class="chip gray">'+durTxt(c.dur)+'</span><button class="ib sm" data-act="bOpen" data-v="'+c.id+'" aria-label="자세히">'+(op?'▴':'▾')+'</button></div>'+(wa.length?'<div class="bpw">📍 '+wa.map(k=>md(k.split('|')[0]).replace(/\(.\)/,'')+' '+k.split('|')[1]).join(' · ')+(wa.length>1?' <b>('+wa.length+'번)</b>':'')+'</div>':'')+
    (op?'<div class="bcd">'+[['분류',c.theme],['할 것',(c.acts||[]).join(', ')],['출처',c.from],['AI 추천',(c.rec?md(c.rec):'')+(c.recSlot?' '+c.recSlot:'')],['소요',durTxt(c.dur)],['비용',num(c.cost)?dual(tg||{cur:bd.src.cur,rate:0},c.cost):''],['요금',c.fee],['운영',c.hours],['아이',c.kids],['장소',c.place]].filter(r=>r[1]).map(r=>'<div><span>'+r[0]+'</span>'+(r[0]==='비용'?r[1]:esc(r[1]))+'</div>').join('')+(c.why?'<p>'+esc(c.why)+'</p>':'')+'<div class="bth"><span>분류</span>'+THEMES.map(x=>'<button class="fc '+(x===c.theme?'on':'')+'" data-act="bTh" data-v="'+c.id+'" data-t="'+x+'">'+TH_IC[x]+' '+x+'</button>').join('')+'</div><div class="btns" style="margin-top:4px">'+mapLinks(tg||{scope:(bd.src.cur||'KRW')==='KRW'?'국내':'해외'},c.title,c.place,c.url)+'</div></div>':'')+'</div>'};
  const pool=cs.filter(c=>f==='전체'||c.theme===f).sort((a,b)=>(placedWhere(bd,a.id)?1:0)-(placedWhere(bd,b.id)?1:0));
  let P='<div class="bpool" data-k=""><div class="bph"><b>📦 장소 후보 '+cs.length+'</b><span class="note">끌어서 위 일정 칸에 놓거나, 눌러 고른 뒤 칸을 누르세요</span><button class="btn ghost sm" data-act="bPoolMin">'+(ui.bPoolMin?'▴ 펼치기':'▾ 접기')+'</button></div><div class="chips wrap">'+['전체'].concat(th).map(x=>'<button class="fc '+(x===f?'on':'')+'" data-act="bTheme" data-v="'+x+'">'+(x==='전체'?'전체':TH_IC[x]+' '+x)+' <span class="note">'+(x==='전체'?cs.length:cs.filter(c=>c.theme===x).length)+'</span></button>').join('')+'</div><div class="bplist">'+pool.map(card).join('')+'</div></div>';
  h+='<div class="bwrap'+(ui.bPoolMin?' pmin':'')+'"><div class="bgrid" style="--n:'+Math.max(1,bd.dates.length)+'">'+bd.dates.map((d,i)=>'<div class="bday"><div class="bdh" style="--dc:'+DAY_COLORS[i%8]+'"><b>D'+(i+1)+'</b> '+md(d)+'</div>'+SLOTS.map(s=>{const k=d+'|'+s[0],ids=(bd.slots[k]||[]).filter(id=>bd.cards[id]),tot=ids.reduce((a,id)=>a+num(bd.cards[id].dur),0)+Math.max(0,ids.length-1)*20,over=tot>s[2];
    return '<div class="bs'+(over?' over2':'')+(sel?' tgt':'')+'" data-k="'+k+'" data-act="bDrop"><div class="bsl">'+s[0]+(tot?'<span class="'+(over?'neg':'')+'">'+durTxt(tot)+(over?' · 빡빡함':'')+'</span>':'')+'</div>'+ids.map(id=>{const c=bd.cards[id];return '<div class="bpc'+(ui.bSel===id&&ui.bSelFrom===k?' on':'')+(placedAll(bd,id).length>1?' multi':'')+'" draggable="true" data-card="'+id+'" data-act="bPick" data-v="'+id+'" data-k="'+k+'"><span>'+(TH_IC[c.theme]||'📌')+'</span>'+esc(c.title)+'<button class="bx" data-act="bRemove" data-v="'+id+'" data-k="'+k+'" aria-label="이 칸에서 빼기">✕</button></div>'}).join('')+(ids.length?'':'<div class="bemp">'+(sel?'여기에 넣기':'비어 있음')+'</div>')+'</div>'}).join('')+'</div>').join('')+'</div>'+P+'</div>';
  return h;
}
function boardPlace(id,k,from,before){const bd=bdNorm(S.board);if(!bd)return;const sl=clean(bd.slots||{});const rm=x=>{sl[x]=(sl[x]||[]).filter(y=>y!==id);if(!sl[x].length)delete sl[x]};if(from)rm(from);else if(!k)Object.keys(sl).forEach(rm);
  if(k&&(sl[k]||[]).indexOf(id)<0){const a=sl[k]=sl[k]||[],i=before&&before!==id?a.indexOf(before):-1;if(i>=0)a.splice(i,0,id);else a.push(id)}ui.bSel=null;ui.bSelFrom='';put('board/slots',sl)}
const placedAll=(bd,id)=>Object.keys(bd.slots||{}).filter(k=>(bd.slots[k]||[]).indexOf(id)>=0).sort();
function boardPlanItems(bd){const out=[];bd.dates.forEach(d=>SLOTS.forEach(s=>{let tm=s[1];(bd.slots[d+'|'+s[0]]||[]).forEach(id=>{const c=bd.cards[id];if(!c)return;out.push(Object.assign({date:d,time:tm,title:((c.acts||[])[0]?c.acts[0]+' — ':'')+c.title,place:c.place||'',cost:c.pid?'':(c.cost||''),cat:({'식당·카페':'식비','쇼핑':'쇼핑','숙소':'숙박','이동':'교통'})[c.theme]||'입장·체험',dur:c.dur||'',lat:c.lat||'',lng:c.lng||'',memo:c.pid?'':(c.why||'')},c.pid?{from:'place:'+c.pid}:{}));const m=+tm.slice(0,2)*60+ +tm.slice(3)+num(c.dur||60)+20;tm=pad(Math.floor(m/60)%24)+':'+pad(m%60)})}));return out}

/* ---- 동선 검토 ---- */
const hav=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lng-a.lng),x=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
function coordOf(t,x){if(num(x.lat)&&num(x.lng))return{lat:+x.lat,lng:+x.lng};{const pl=lnPlace(t,'plan',x);if(pl&&hasLL(pl))return{lat:+pl.lat,lng:+pl.lng}}const nm=(x.title||'').trim(),q=(x.place||'').trim(),m=p=>p&&hasLL(p)&&((p.name||'').trim()===nm||(q&&(p.q||'').trim()===q));const pn=lst(t,'pins').find(m)||lst(t,'places').find(m);return pn?{lat:+pn.lat,lng:+pn.lng}:null}
function legMin(t,km){if(km<1)return{m:Math.round(km*15)+3,how:'도보'};const dom=(t.scope||'국내')==='국내';const sp=dom?45:28;return{m:Math.round(km*1.35/sp*60)+10,how:dom?'차':'대중교통'}}
/* 해외 일정의 이동 추정: ② 비교 화면과 같은 계산(렌터카 기간·택시·직접 고친 시간 반영) */
function legOf(t,a,b,x,y){const km=hav(a,b),o={km};if(isDom(t)&&!(t.legFix||{})[tbKey(a,b)])return Object.assign(o,legMin(t,km));const tx=z=>/택시/.test(String((z&&z.title)||'')+((z&&z.memo)||'')),l=tbLeg(t,{c:a,taxi:tx(x)},{c:b,taxi:tx(y)},carAt(t,x));return Object.assign(o,l?{m:l.m,how:l.how}:{m:0,how:'도보'})}
function carAt(t,x){if(!x||!x.date)return false;let c=false;for(const p of lst(t,'plan').filter(p=>p.date).sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')))){if((p.date+(p.time||'99')).localeCompare(x.date+(x.time||'99'))>0)break;const s=String(p.title||'');if(/렌터카|렌트카/.test(s)){if(/반납/.test(s))c=false;else if(/인수|수령|대여|픽업/.test(s))c=true}}return c}
const toM=s=>s?+s.slice(0,2)*60+ +s.slice(3,5):null,toT=m=>pad(Math.floor(m/60)%24)+':'+pad(Math.round(m%60));
/* ===== 날짜별 출발지·도착지 (동선 맞추기·동선 검토·네이버 길찾기 공통) =====
   저장: t.dayPts[날짜] = {s, e} — 'home'(집) · 'none'(없음) · 'place:카드id'. 값이 없으면 자동:
   출발 자동 = 첫날 집 / 이후 전날 '숙소' 칸 장소(없으면 숙박 예약) · 도착 자동 = 마지막 날 집 / 그 외 숙박 예약(일정에 숙소 칸이 없을 때) */
function dpPt(t,v){if(!v||v==='none')return null;if(v==='home'){const h=homeLoc();return h&&hasLL(h)?{name:'🏠 집',lat:+h.lat,lng:+h.lng,home:1}:null}
  if(v.startsWith('place:')){const c=(t.places||{})[v.slice(6)];return c&&hasLL(c)?{name:c.name,lat:+c.lat,lng:+c.lng}:null}return null}
function dpResPt(t,r){if(!r)return null;const cd=r.card&&(t.places||{})[r.card];const c=cd&&hasLL(cd)?{lat:+cd.lat,lng:+cd.lng}:coordOf(t,{title:r.title,place:r.place||''});return c?{name:cd?cd.name:r.title,lat:c.lat,lng:c.lng}:null}
function dayEndsAuto(t,d){const ds=tripDays(t),di=ds.indexOf(d),raw=lst(t,'plan'),out={s:null,e:null};
  if(di===0)out.s=dpPt(t,'home');else if(di>0){const ly=raw.filter(p=>p.date===ds[di-1]&&!p.opt&&(p.slot||slotGuess(p))==='숙소');const x=ly[ly.length-1],c=x&&coordOf(t,x);
    if(c){const cd=cardOf(t,x);out.s={name:cd?cd.name:itemTitle(t,x),lat:c.lat,lng:c.lng}}else out.s=dpResPt(t,lodgeOn(t,d,'start'))}
  if(di===ds.length-1)out.e=dpPt(t,'home');else{const has=raw.some(p=>p.date===d&&!p.opt&&(p.slot||slotGuess(p))==='숙소');if(!has)out.e=dpResPt(t,lodgeOn(t,d,'end'))}
  return out}
function dayEnds(t,d){const a=dayEndsAuto(t,d),st=((t.dayPts||{})[d])||{};return{s:st.s?dpPt(t,st.s):a.s,e:st.e?dpPt(t,st.e):a.e,auto:a,set:st}}
const dpNear=(a,b)=>!!(a&&b&&hav(a,b)<0.5);
function isHomeCard(t,c){if(!c)return false;if(/^\s*(home|집|우리\s*집)\b/i.test(String(c.name||'')))return true;const h=homeLoc();return !!(h&&hasLL(c)&&c.type==='숙소'&&hav({lat:+h.lat,lng:+h.lng},{lat:+c.lat,lng:+c.lng})<1)}
/* 일정의 첫(마지막) 장소가 출발(도착)지와 같은 곳이거나, 자동일 때 집·숙소 카드면 그 장소를 출발(도착)점으로 쓰고 따로 구간을 만들지 않는다 */
function dpSame(t,pt,x,c,auto){if(!pt||!x)return true;if(x.from==='home')return !!pt.home||auto;if(c&&dpNear(pt,c))return true;const cd=cardOf(t,x);if(pt.home&&isHomeCard(t,cd))return true;if(auto&&cd&&(cd.type==='숙소'||isHomeCard(t,cd)))return true;return false}
function dayEndsUI(t,d){const de=dayEnds(t,d),h=homeLoc(),pl=lst(t,'places').filter(hasLL).sort((a,b)=>(a.type==='숙소'?0:1)-(b.type==='숙소'?0:1)||String(a.name).localeCompare(String(b.name),'ko'));
  const sel=w=>{const cur=de.set[w]||'',an=de.auto[w]?de.auto[w].name:'없음';return '<select class="inp sm dpsel" data-d="'+d+'" data-w="'+w+'"><option value=""'+(cur?'':' selected')+'>자동 ('+esc(an)+')</option>'+(h&&hasLL(h)?'<option value="home"'+(cur==='home'?' selected':'')+'>🏠 집</option>':'')+'<option value="none"'+(cur==='none'?' selected':'')+'>없음</option>'+pl.map(c=>'<option value="place:'+c.id+'"'+(cur==='place:'+c.id?' selected':'')+'>'+(c.type==='숙소'?'🏨 ':'')+esc(c.name)+'</option>').join('')+'</select>'};
  return '<div class="dprow"><label>🚩 출발 '+sel('s')+'</label><label>🏁 도착 '+sel('e')+'</label></div>'}
function routeDay(t,d){
  const its=resMerge(t,dayItems(t,d)).filter(x=>x.kind==='plan'||(x.type!=='숙박'||x.date===d)).map(x=>Object.assign({},x,{c:coordOf(t,x),dm:(x.kind==='plan'&&parseDur(((t.plan||{})[x.id]||{}).dur))||(x.kind==='plan'&&/^체크(인|아웃)/.test(String(x.title||''))?20:0)||parseDur(x.dur)||(x.kind==='res'?(x.type==='숙박'?20:60):defDur(x))}));
  let cur=null,prev=null,tot=0,warn=[];const rows=its.map(x=>{let leg=null;if(prev&&prev.c&&x.c){leg=legOf(t,prev.c,x.c,prev,x);tot+=leg.m;if(leg.m>=60)warn.push('🚗 '+prev.title+' → '+x.title+' 이동 약 '+leg.m+'분')}
    const pl=toM(x.time);const gap=leg?leg.m:(prev&&(MOVE_RX.test(String(prev.title||'').trim())||MOVE_RX.test(String(x.title||'').trim())||(prev._c&&x._c&&prev._c===x._c))?0:15);let arr=cur==null?(pl!=null?pl:570):cur+gap;const late=pl!=null&&arr>pl+15;if(late)warn.push('⏰ '+x.title+': 예정 '+x.time+'보다 늦은 약 '+toT(arr)+' 도착 예상');
    const st=Math.max(arr,pl!=null?pl:arr);cur=st+x.dm;prev=x;return{x,leg,arr,late,st}});
  const de=dayEnds(t,d),fi=rows.findIndex(o=>o.x.c);
  if(de.s&&fi>=0&&!dpSame(t,de.s,rows[fi].x,rows[fi].x.c,!de.set.s)){const lg=Object.assign({ep:de.s.home?1:0},legOf(t,de.s,rows[fi].x.c,Object.assign({},rows[fi].x,{time:'00:00',title:'',memo:''}),null));rows[fi].leg=lg;tot+=lg.m;if(lg.m>=60)warn.unshift('🚗 '+de.s.name+' → '+rows[fi].x.title+' 이동 약 '+lg.m+'분');
    rows.unshift({x:{title:'🚩 출발 — '+de.s.name,time:'',c:{lat:de.s.lat,lng:de.s.lng},kind:'ep'},leg:null,arr:rows[fi].st-lg.m,late:false,st:rows[fi].st-lg.m,ep:1})}
  const lo=[...rows].reverse().find(o=>o.x.c&&!o.ep);
  if(de.e&&lo&&!dpSame(t,de.e,lo.x,lo.x.c,!de.set.e)){const lg=Object.assign({ep:de.e.home?1:0},legOf(t,lo.x.c,de.e,lo.x,null));tot+=lg.m;if(lg.m>=60)warn.push('🚗 '+lo.x.title+' → '+de.e.name+' 이동 약 '+lg.m+'분');cur=(cur==null?570:cur)+lg.m;
    rows.push({x:{title:'🏁 도착 — '+de.e.name,time:'',c:{lat:de.e.lat,lng:de.e.lng},kind:'ep'},leg:lg,arr:cur,late:false,st:cur,ep:1})}
  const miss=its.filter(x=>!x.c).length;if(tot>=180)warn.push('🧭 이날 이동 합계 약 '+Math.round(tot/6)/10+'시간 — 일정을 줄이거나 동선을 묶어 보세요');
  let better=null;const pc=its.filter(x=>x.c&&x.kind==='plan');if(pc.length>=3){const len=a=>a.reduce((s,x,i)=>i?s+hav(a[i-1].c,x.c):0,0),cur0=len(pc),rest=pc.slice(1),nn=[pc[0]];while(rest.length){const l=nn[nn.length-1];let bi=0;rest.forEach((x,i)=>{if(hav(l.c,x.c)<hav(l.c,rest[bi].c))bi=i});nn.push(rest.splice(bi,1)[0])}const nl=len(nn);if(nl<cur0*0.8&&cur0-nl>3)better={order:nn,save:Math.round((cur0-nl)*1.35/((t.scope||'국내')==='국내'?45:28)*60)}}
  return{rows,tot,warn,miss,better,end:cur};
}
/* ---- 국내 길찾기: 네이버(하루 동선, 경유지) · 카카오(구간) ---- */
const isMob=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
function lodgeOn(t,d,which){return lst(t,'res').find(r=>r.type==='숙박'&&r.status!=='취소'&&r.date&&(which==='start'?(r.date<d&&(r.end||r.date)>=d):(r.date<=d&&(r.end||r.date)>d)))}
function dayPoints(t,d){const r=routeDay(t,d),pts=r.rows.filter(o=>o.x.c).map(o=>({name:o.x.title,lat:o.x.c.lat,lng:o.x.c.lng}));
  const near=(a,b)=>a&&b&&hav(a,b)<0.05;const add=(r0,pos)=>{if(!r0)return;const c=coordOf(t,{title:r0.title,place:r0.place||''});if(!c)return;const p={name:r0.title,lat:c.lat,lng:c.lng};if(pos==='s'){if(!near(pts[0],p))pts.unshift(p)}else{if(!near(pts[pts.length-1],p))pts.push(p)}};
  void add;return pts.filter((p,i)=>!i||!near(pts[i-1],p))}
function naverUrls(pts){const out=[],e=encodeURIComponent;for(let i=0;i<pts.length-1;i+=6){const seg=pts.slice(i,i+7);if(seg.length<2)break;const s=seg[0],g=seg[seg.length-1],w=seg.slice(1,-1);
  out.push('nmap://route/car?slat='+s.lat+'&slng='+s.lng+'&sname='+e(s.name)+'&dlat='+g.lat+'&dlng='+g.lng+'&dname='+e(g.name)+w.map((p,k)=>'&v'+(k+1)+'lat='+p.lat+'&v'+(k+1)+'lng='+p.lng+'&v'+(k+1)+'name='+e(p.name)).join('')+'&appname='+e(location.hostname||'tripcrew'))}return out}
function kakaoLeg(a,b){return isMob()?'https://m.map.kakao.com/scheme/route?sp='+a.lat+','+a.lng+'&ep='+b.lat+','+b.lng+'&by=car':'https://map.kakao.com/link/to/'+encodeURIComponent(b.name||'도착')+','+b.lat+','+b.lng}
function naverDayBtns(t,d,label){if((t.scope||'국내')!=='국내')return'';const pts=dayPoints(t,d);if(pts.length<2)return '<span class="note">네이버 길찾기: 위치가 확인된 곳이 2곳 이상 필요합니다</span>';
  if(!isMob())return '<span class="note">🟢 네이버지도 하루 동선은 휴대폰(네이버지도 앱)에서 열립니다</span>';const us=naverUrls(pts);
  return us.map((u,i)=>'<a class="btn sm nv" href="'+esc(u)+'">🟢 '+(label||'네이버지도로 이 날 동선')+(us.length>1?' ('+(i+1)+'/'+us.length+')':'')+'</a>').join('')}
function routeCard(t,d){const r=routeDay(t,d);if(!r.rows.length)return'';
  return '<div class="card rcard"><h3>🚗 동선 검토 <span class="note">'+md(d)+' · 이동 합계 약 '+r.tot+'분'+(function(){const km=r.rows.reduce((a,o)=>a+(o.leg&&o.leg.how==='차'?o.leg.km*1.35:0),0),c=carOf(),pr=num(c.price)||num(FUEL_P[c.fuel]);return km?' · 차 '+Math.round(km)+'km'+(isDom(t)&&num(c.eff)&&pr?' · ⛽ 약 '+won(Math.round(km/num(c.eff)*pr/100)*100):''):''})()+(r.end!=null?' · 예상 종료 '+toT(r.end):'')+'</span></h3>'+dayEndsUI(t,d)+(r.warn.length?'<div class="notebox warn">'+r.warn.map(esc).join('<br>')+'</div>':'<div class="notebox ok">✅ 이날 동선은 무리가 없어 보입니다'+(r.miss?' (위치 미확인 '+r.miss+'곳 제외)':'')+'</div>')+
  '<div class="btns" style="margin:6px 0 0">'+naverDayBtns(t,d)+'</div><div class="rlist">'+r.rows.map((o,ix)=>{const pv=ix?r.rows.slice(0,ix).reverse().find(q=>q.x.c):null;return (o.leg?'<div class="rleg">↓ '+o.leg.how+' 약 '+o.leg.m+'분 · '+o.leg.km.toFixed(1)+'km'+((t.scope||'국내')==='국내'&&pv&&o.x.c?' <a class="klink" target="_blank" rel="noopener" href="'+esc(kakaoLeg({lat:pv.x.c.lat,lng:pv.x.c.lng,name:pv.x.title},{lat:o.x.c.lat,lng:o.x.c.lng,name:o.x.title}))+'">🟡 카카오 길찾기</a>':'')+'</div>':'')+'<div class="rit'+(o.late?' late':'')+'"><span class="rt">'+(o.x.time||'--:--')+'</span><span class="ra">예상 '+toT(o.arr)+'</span><b>'+esc(o.x.title)+'</b>'+(o.x.c?'':(o.x.kind==='plan'?' <button class="chip warn tchg" data-act="locPick" data-k="plan" data-id="'+o.x.id+'" data-d="'+d+'">📍 위치 지정</button>':' <span class="chip warn">위치 미확인</span>'))+'</div>'}).join('')+'</div>'+
  (r.better?'<div class="notebox" style="margin-top:8px">💡 순서를 <b>'+r.better.order.map(x=>esc(x.title)).join(' → ')+'</b>로 바꾸면 이동이 약 '+r.better.save+'분 줄어듭니다. <button class="btn sm" data-act="routeReorder" data-v="'+d+'">이 순서로 시간 다시 배치</button></div>':'')+
  (r.miss?'<div class="note" style="margin-top:6px">위치를 모르는 일정은 이동 시간을 계산하지 못했습니다. 지도 › "위치 미확인 핀 자동 검색"으로 핀 위치를 찾으면 정확해집니다.</div>':'')+'</div>'}
function routeSummary(t){const ds=tripDays(t);if(!ds.length)return'';const rs=ds.map(d=>({d,r:routeDay(t,d)})).filter(o=>o.r.rows.length);if(!rs.length)return'';
  return '<div class="rsum">'+rs.map((o,i)=>'<button class="rsb'+(o.r.warn.length?' w':'')+'" data-act="goDay" data-v="'+o.d+'"><b>'+md(o.d)+'</b><span>🚗 '+o.r.tot+'분</span>'+(o.r.warn.length?'<em>⚠ '+o.r.warn.length+'</em>':'<em class="ok">✓</em>')+'</button>').join('')+'</div>'}

/* ---- 주유비 ---- */
const FUEL_P={'휘발유':1850,'하이브리드(휘발유)':1850,'경유':1840,'LPG':'','전기':''};
const FUEL_NOTE='기본 유가는 2026년 12월 첫째 주 오피넷 전국 평균(휘발유 1,853원·경유 1,841원)을 반올림한 값입니다. 주유할 곳 가격으로 고쳐 쓰세요.';
const carOf=()=>Object.assign({name:'',fuel:'휘발유',eff:'',price:''},(S.prefs||{}).car||{});
function driveKm(t){if(!isDom(t))return 0;let km=0;tripDays(t).forEach(d=>{const r=routeDay(t,d);r.rows.forEach(o=>{if(o.leg&&o.leg.how==='차'&&!o.leg.ep)km+=o.leg.km*1.35})});return km}
function fuelCalc(t){const c=carOf(),dv=t.drive||{},eff=num(c.eff),pr=num(c.price)||num(FUEL_P[c.fuel]),local=Math.round(driveKm(t)),round=num(dv.roundKm),km=local+round,ev=c.fuel==='전기';
  const qty=eff?km/eff:0,cost=Math.round(qty*pr/100)*100,toll=num(dv.toll);return{c,eff,pr,local,round,km,qty,cost,toll,total:cost+toll,ev,ok:!!(eff&&pr)}}
function fuelCard(t){const f=fuelCalc(t),c=f.c,bt=num((t.bud||{})['교통']);
  return '<div class="card"><h3>⛽ 주유비 계산 <span class="note">차량 연비 × 이동 거리 · 추정치</span></h3>'+
  '<div class="fuelg"><div class="kv"><div class="k">차량</div><div class="v sm">'+(c.name?esc(c.name)+' · ':'')+esc(c.fuel)+(f.eff?' · '+f.eff+(f.ev?'km/kWh':'km/L'):' · 연비 미입력')+'</div></div><div class="kv"><div class="k">'+(f.ev?'전기 요금':'유가')+'</div><div class="v sm">'+(f.pr?fmt(f.pr)+(f.ev?'원/kWh':'원/L'):'미입력')+'</div></div><div class="kv"><div class="k">이동 거리</div><div class="v sm">'+fmt(f.km)+'km <small class="krw">왕복 '+fmt(f.round)+' + 현지 '+fmt(f.local)+'</small></div></div><div class="kv"><div class="k">예상 '+(f.ev?'충전비':'주유비')+(f.toll?' + 통행료':'')+'</div><div class="v">'+(f.ok?won(f.total):'-')+'</div></div></div>'+
  (f.ok?'<div class="note" style="margin-top:6px">'+fmt(f.km)+'km ÷ '+f.eff+' = 약 '+f.qty.toFixed(1)+(f.ev?'kWh':'L')+' × '+fmt(f.pr)+'원 = '+won(f.cost)+(f.toll?' · 통행료 '+won(f.toll):'')+'</div>':'<div class="notebox warn" style="margin-top:6px">차량 연비'+(f.pr?'':'와 유가')+'를 넣으면 계산됩니다.</div>')+
  '<div class="btns"><button class="btn ghost sm" data-act="carEdit">🚗 차량·연비·유가</button><button class="btn ghost sm" data-act="driveEdit">🛣️ 왕복 거리·통행료</button>'+(f.ok?'<button class="btn sm" data-act="fuelToBud">교통 예산에 반영'+(bt?' (지금 '+won(bt)+')':'')+'</button>':'')+'</div>'+
  '<div class="note" style="margin-top:6px">현지 이동은 일정의 위치(좌표)로 계산한 차량 구간 합계에 도로 보정(×1.35)을 곱한 값입니다. 집↔여행지 왕복 거리는 네이버·카카오 길찾기 거리를 넣어 주세요. '+FUEL_NOTE+'</div></div>'}

/* ---- 단계 확정 ---- */
const planHash=t=>{const a=lst(t,'plan').map(p=>(p.date||'')+(p.time||'')+(p.title||'')).sort().join('|');let h=0;for(let i=0;i<a.length;i++)h=(h*31+a.charCodeAt(i))|0;return String(h)};
const PACK_RULES=[[/물놀이|수영|계곡|워터|해수욕|해변|비치|스노클/,'물놀이',['수영복','아쿠아슈즈','방수팩','비치타월']],[/눈썰매|스키|보드|눈놀이|썰매|얼음/,'의류',['방한장갑','방수바지','핫팩','여벌 양말']],[/등산|숲길|트레킹|둘레길|오름|산책로|수목원/,'의류',['편한 운동화·등산화','모자','물병']],[/캠핑|글램핑|바비큐|BBQ|차박/,'기타',['랜턴','모기 기피제','바비큐 도구·숯 확인']],[/천문대|별보기|별 관측|은하수|야경/,'의류',['담요','따뜻한 외투','손전등']],[/온천|스파|사우나|찜질/,'세면·위생',['갈아입을 속옷','작은 수건']],[/놀이공원|테마파크|유니버설|디즈니|에버랜드|롯데월드/,'전자기기',['보조배터리']],[/박물관|미술관|전시|과학관/,'서류·결제',['학생증·할인 증빙']],[/자전거|바이크|레일바이크/,'의류',['편한 바지','장갑']]];
function packAuto(t){
  const tx=[t.concept,t.wxnote,t.dest].concat(lst(t,'plan').map(p=>p.title+' '+(p.place||'')+' '+(p.memo||''))).join(' ');const m=t.start?+t.start.slice(5,7):0,want={};
  PACK_RULES.forEach(r=>{const mm=r[0].exec(tx);if(mm)r[2].forEach(n=>want[n]={cat:r[1],why:mm[0]})});
  if([12,1,2].indexOf(m)>=0)['핫팩','목도리·넥워머'].forEach(n=>want[n]=want[n]||{cat:'의류',why:'겨울 여행'});
  if([6,7,8].indexOf(m)>=0)['선크림','모기 기피제'].forEach(n=>want[n]=want[n]||{cat:'세면·위생',why:'여름 여행'});
  const have=lst(t,'pkx').filter(x=>x.auto),names=new Set(packList(t).map(x=>x.i.name));let add=0;
  Object.keys(want).forEach(n=>{if(names.has(n))return;const id='pa'+Math.abs(n.split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7));put('trips/'+t.id+'/pkx/'+id,{id,scope:'공통',cat:want[n].cat,name:n,day:false,ord:9000,auto:true,why:want[n].why},true);put('trips/'+t.id+'/pk/'+id,{inc:true},true);add++});
  have.forEach(x=>{if(!want[x.name]&&!((t.pk||{})[x.id]||{}).packed){put('trips/'+t.id+'/pkx/'+x.id,null,true);put('trips/'+t.id+'/pk/'+x.id,null,true)}});
  if(!t.pkInit)put('trips/'+t.id+'/pkInit',true,true);return add;
}
const STEPS=[['draft','초안'],['plan','계획'],['prep','준비'],['go','여행'],['done','정리']];
function stageBar(t){
  const s=t.stages||{},k=tripStatus(t).kind,dirty=s.plan&&s.plan.hash!==planHash(t);
  const done={draft:true,plan:!!s.plan,prep:!!s.prep,go:k==='post'||!!s.done,done:!!s.done};
  const cur=k==='on'?'go':(STEPS.find(x=>!done[x[0]])||['done'])[0];
  const msg={plan:'📝 계획 검토 중 — 일정·동선·예약·예산을 정리하고 확정하면 준비 단계로 넘어갑니다',prep:'🎒 준비 중 — 할 일·예약·준비물을 마치면 준비 완료를 누르세요',go:k==='on'?'✈️ 여행 중':'⏳ 출발을 기다리는 중',done:'📒 다녀온 뒤 — 지출과 기록을 정리하세요'}[cur]||'';
  let act='';
  if(ui.menu==='plan')act=!s.plan?'<button class="btn sm" data-act="stConfirm" data-v="plan">✅ 계획 확정 → 준비로</button>':dirty?'<button class="btn sm warnb" data-act="stConfirm" data-v="plan">🔄 수정 사항 다시 적용</button>':'<span class="note">✓ '+md(s.plan.at)+' 확정 · 고치면 다시 적용 버튼이 나옵니다</span>';
  else if(ui.menu==='prep')act=!s.plan?'<button class="btn ghost sm" data-act="stGo" data-v="plan">계획부터 확정하기</button>':!s.prep?'<button class="btn sm" data-act="stConfirm" data-v="prep">✅ 준비 완료</button>':'<span class="note">✓ '+md(s.prep.at)+' 준비 완료</span>';
  else if(ui.menu==='review')act=!s.done?'<button class="btn sm" data-act="stConfirm" data-v="done">✅ 정리 완료</button>':'<span class="note">✓ 정리 완료</span>';
  return '<div class="stbar"><div class="stp">'+STEPS.map((x,i)=>'<span class="'+(done[x[0]]&&x[0]!==cur?'d':'')+(x[0]===cur?' c':'')+'">'+(done[x[0]]&&x[0]!==cur?'✓ ':(i+1)+' ')+x[1]+((s[x[0]]||{}).at?'<small>'+md(s[x[0]].at)+'</small>':'')+'</span>').join('<i>›</i>')+'</div><div class="stm"><span>'+msg+(dirty&&ui.menu!=='plan'?' · <b class="neg">계획이 확정 후 수정됨</b>':'')+'</span>'+act+'</div></div>';
}

/* ---- 비교 화면 ---- */
function viewAICmp(){
  const runs=(S.aiRuns?Object.values(S.aiRuns):[]).filter(r=>r.raw&&r.raw.length).sort((a,b)=>(b.ts||'').localeCompare(a.ts||'')||(b.id>a.id?1:-1));
  if(!runs.length)return '<div class="empty">🤖 AI 추천안이 아직 없습니다.<br>③ AI로 계획 세우기에서 결과를 반영하면, 같은 조건으로 받은 A·B·C안을 여기서 나란히 비교합니다.<br><br><button class="btn" data-act="goAI">AI로 계획 세우기</button></div>';
  const r=runs.find(x=>x.id===ui.aiCmpRun)||runs[0],ts=r.raw;
  let h='<div class="note" style="margin-bottom:8px">같은 조건으로 AI가 뽑은 추천안끼리 비교합니다. 이미 만든 여행끼리는 정리 › <b>내 여행 비교</b>에서 봅니다.</div><div class="chips">'+runs.map(x=>'<button class="fc '+(x.id===r.id?'on':'')+'" data-act="aiCmpRun" data-v="'+x.id+'">'+esc(x.ts)+' · '+esc((x.title||'').slice(0,16))+' ('+x.raw.length+')</button>').join('')+'</div>';
  const days=t=>{const by={};(t.schedule||[]).forEach(p=>{(by[p.date||'']=by[p.date||'']||[]).push(p)});return Object.keys(by).sort().map(d=>'<div class="aid"><b>'+(d?md(d):'-')+'</b> '+by[d].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')).map(p=>esc(p.title)).join(' → ')+'</div>').join('')};
  const rows=[['여행지',t=>esc(t.dest||'')],['날짜',t=>t.start?md(t.start)+' ~ '+md(t.end):'-'],['예산',t=>won(sum(Object.values(t.budget||{}).map(num)))],['추천 이유',t=>esc(t.why||'-')],['시기·날씨',t=>esc(t.wxnote||'-')],['일정',days],['대안·후보',t=>'대안 '+(t.alts||[]).length+' · 후보 활동 '+(t.options||[]).length+' · 장소 '+(t.places||[]).length],['',(t,i)=>'<div class="btns" style="margin:0"><button class="btn sm" data-act="aiRunPick" data-v="'+r.id+'" data-i="'+i+'">이 안으로 초안</button><button class="btn ghost sm" data-act="aiBoard" data-v="'+r.id+'" data-i="'+i+'">🧩 카드로 짜기</button></div>']];
  return h+'<div class="card" style="overflow-x:auto">'+tbl(['항목'].concat(ts.map((t,i)=>'<b>'+String.fromCharCode(65+i)+'안</b> '+esc(t.name||''))),rows.map(rw=>'<tr><td><b>'+rw[0]+'</b></td>'+ts.map((t,i)=>'<td style="vertical-align:top;min-width:200px">'+rw[1](t,i)+'</td>').join('')+'</tr>'))+'</div>';
}

/* ---- 계획: 일정 후보 비교 ---- */
const SLOT_T={'오전':'10:00','오후':'14:00','저녁':'18:00'};
function candRow(t,c,d){return '<div class="row cnd'+(c.used?' used':'')+'"><span class="chip tchg" data-act="cTh" data-v="'+c.id+'" title="눌러서 분류 바꾸기">'+(TH_IC[c.theme]||'📌')+' '+esc(c.theme||'분류')+'</span>'+(c.fit?'<span class="chip ok">🎯</span>':'')+'<div class="grow"><div class="ti">'+esc(c.title)+(c.used?' <span class="chip">일정에 넣음</span>':'')+'</div><div class="sub">'+[c.date?'추천 '+md(c.date):'',c.slot,durTxt(parseDur(c.dur))||c.dur,num(c.cost)?won(num(c.cost)):'',c.kids,c.src&&c.src!=='AI 추천'?'출처 '+c.src:''].filter(Boolean).map(esc).join(' · ')+'</div>'+(c.why?'<div class="sub">'+esc(c.why)+'</div>':'')+'<div class="btns" style="margin:4px 0 0">'+mapLinks(t,c.place||c.title,c.place||c.title,c.url,undefined,c)+'</div></div>'+(d?'<button class="btn ghost sm" data-act="candAdd" data-v="'+c.id+'" data-d="'+d+'">＋ 이 날</button><button class="ib" data-act="candAdd" data-v="'+c.id+'" title="다른 날짜 고르기">📅</button>':'<button class="btn ghost sm" data-act="candAdd" data-v="'+c.id+'">＋ 날짜 골라 넣기</button>')+'<button class="ib" data-act="candDel" data-v="'+c.id+'" aria-label="후보 삭제">✕</button></div>'}
function itemTitle(t,x){if(x.ovr)return x.title||'';const c=(x.from||'').startsWith('place:')&&(t.places||{})[x.from.slice(6)];if(!c)return x.title||'';const ps=String(x.title||'').split(/\s+[—–-]\s+/);return ps.length>1?ps[0]+' — '+c.name:c.name}
/* ===== ② 일정 비교·선택: 카드 배치판 (날짜 × 아침·오전·점심·오후·저녁·밤·숙소) ===== */
const ASLOTS=[['아침','08:00'],['오전','10:00'],['점심','12:00'],['오후','14:00'],['저녁','18:00'],['밤','20:00'],['숙소','22:00']],MEALS=new Set(['아침','점심','저녁']);
function slotGuess(p){if(p.slot&&ASLOTS.some(a=>a[0]===p.slot))return p.slot;const ti=String(p.title||'').split(/\s+[—–-]\s+/)[0];if(/^(조식|아침)/.test(ti))return'아침';if(/^(점심|중식)/.test(ti))return'점심';if(/^(저녁|석식)/.test(ti))return'저녁';if(/^(취침|숙박|입실|체크인|숙소)/.test(ti))return'숙소';const tm=p.time||'';if(!tm)return'오후';return tm<'09:00'?'아침':tm<'11:30'?'오전':tm<'13:30'?'점심':tm<'17:30'?'오후':tm<'19:30'?'저녁':tm<'21:30'?'밤':'숙소'}
/* ===== 하나의 정보: ③ 확정 일정 = 지금 반영 중인 안(altCur)의 실제 내용 =====
   - 반영 중인 안은 따로 사본을 두지 않고 ③ 확정 일정(t.plan)을 그대로 읽고 쓴다.
   - 그래서 ②에서 그 안을 고치면 ③이, ③·동선 맞추기에서 고치면 그 안이 같이 바뀐다.
   - 다른 안으로 바꿀 때만 지금 내용을 그 안에 사본으로 남긴다. */
const altLive=t=>t&&t.altCur&&(t.alts||{})[t.altCur]?t.altCur:null;
function altItemsOf(t,a){return a&&a.id===altLive(t)?lst(t,'plan'):lst(a,'items')}
const _ak=(t,x)=>{const c=cardOf(t,x);return (x.date||'')+'|'+(c?'c:'+c.id:'x:'+String(x.title||'').trim())};
function altCurInit(t){if(t.model!==2||altLive(t))return;const pl=lst(t,'plan').filter(p=>!MOVE_RX.test(String(p.title||'').trim()));if(!pl.length)return;
  const ks=new Set(pl.map(p=>_ak(t,p)));let best=null,bs=0;lst(t,'alts').filter(a=>a.id!=='bk').forEach(a=>{const L=lst(a,'items').filter(x=>!MOVE_RX.test(String(x.title||'').trim()));if(!L.length)return;const hit=L.filter(x=>ks.has(_ak(t,x))).length,sc=hit/Math.max(L.length,ks.size);if(sc>bs){bs=sc;best=a}});
  if(best&&bs>=0.6){put('trips/'+t.id+'/altCur',best.id,true);t.altCur=best.id;return}
  const id='live';put('trips/'+t.id+'/alts/'+id,{id,name:'확정안',why:'지금 확정 일정',ord:0,items:{}},true);put('trips/'+t.id+'/altCur',id,true);t.alts=t.alts||{};t.alts[id]={id,name:'확정안',ord:0};t.altCur=id}
function altFreeze(t){const lv=altLive(t);if(lv)put('trips/'+t.id+'/alts/'+lv+'/items',mk(lst(t,'plan').map(stripId),x=>x),true)}
/* 다른 안을 ③에 넣을 때: 같은 날·같은 카드 줄은 기존 줄의 번호(지출 연결)·체크·메모·종료 시간·일정 전용 값을 이어받는다 */
function carryOver(t,items,oldL){const used=new Set();return items.map(it=>{const k=_ak(t,it);const o=oldL.find(p=>!used.has(p.id)&&_ak(t,p)===k&&!MOVE_RX.test(String(p.title||'').trim()));if(!o)return it;used.add(o.id);const n=Object.assign({},it,{id:o.id});
  ['chk','memo'].forEach(f=>{if(!n[f]&&o[f])n[f]=o[f]});if(o.etime&&o.time===n.time&&!n.etime)n.etime=o.etime;if(o.costOwn){n.costOwn=o.costOwn;n.cost=o.cost}if(o.ovr){n.ovr=o.ovr;n.title=o.title}return n})}
function abOpen(t,aid){const a=(t.alts||{})[aid];if(!a)return;const cells={},shown=new Set();altItemsOf(t,a).sort((x,y)=>(x.time||'99').localeCompare(y.time||'99')).forEach(it=>{if(MOVE_RX.test(String(it.title||'').trim()))return;if(!it.date)return;const c=cardOf(t,it),sg=String(it.title||'').split(/\s+[—–-]\s+/).map(x=>x.trim()).filter(Boolean),k=c?'c:'+c.id:'x:'+(sg.length>1&&ACT_RX.test(sg[0])?sg.slice(1).join(' — '):sg.join(' — '));if(k==='x:')return;const ck=it.date+'|'+(ASLOTS.some(s=>s[0]===it.slot)?it.slot:slotGuess(it));const L=cells[ck]=cells[ck]||[];if(L.some(e=>e.k===k))return;L.push({k,star:!it.opt,keep:it});shown.add(it)});
  Object.values(cells).forEach(L=>{if(!L.some(e=>e.keep&&e.keep.opt))L.forEach(e=>e.star=false)});ui.ab={tid:t.id,aid,cells,dirty:false,sel:null,hidden:altItemsOf(t,a).filter(it=>!shown.has(it)).map(clean)};ui.abTy=ui.abTy||'';render()}
const abName=(t,k)=>k.startsWith('c:')?(((t.places||{})[k.slice(2)]||{}).name||'(지운 카드)'):k.slice(2);
const abCard=(t,k)=>k.startsWith('c:')?(t.places||{})[k.slice(2)]:null;
const abIsFood=(t,k)=>{const c=abCard(t,k);return c?c.type==='식당·카페':/식|밥|국수|카페|식당/.test(k)};
function abPlace(k,to,from,at){const ab=ui.ab;if(!ab)return;let moved=null,same=false;if(from){const fk=from.slice(0,from.lastIndexOf('#')),fi=+from.slice(from.lastIndexOf('#')+1);const L=ab.cells[fk]||[];if(L[fi]&&L[fi].k===k&&!(fk!==to&&(ab.cells[to]||[]).some(e=>e.k===k))){same=fk===to;moved=L.splice(fi,1)[0];if(same&&at!=null&&at>fi)at--;if(!L.length&&!same)delete ab.cells[fk]}}
  if(to){const L=ab.cells[to]=ab.cells[to]||[];if(!L.some(e=>e.k===k)){const e=moved&&moved.k===k?(same?moved:Object.assign(moved,{star:false})):{k,star:false,keep:moved?moved.keep:null};if(at==null||at>L.length)L.push(e);else L.splice(Math.max(0,at),0,e)}}ab.sel=null;ab.dirty=true;render()}
function altBoardView(t){const ab=ui.ab,a=(t.alts||{})[ab.aid]||{},ds=tripDays(t),ty=ui.abTy||'',q=(ui.abQ||'').toLowerCase();
  const placed={};Object.entries(ab.cells).forEach(([ck,L])=>L.forEach(e=>{(placed[e.k]=placed[e.k]||[]).push(ck)}));
  const chip=(ck,e,i)=>{const c=abCard(t,e.k),meal=MEALS.has(ck.split('|')[1]),L=ab.cells[ck],foods=L.filter(x=>abIsFood(t,x.k)),multi=meal&&foods.length>1&&abIsFood(t,e.k),cand=multi&&!e.star;const fr=ck+'#'+i,on=ab.sel&&ab.sel.from===fr;
    return '<div class="abc'+(on?' on':'')+(cand?' cand':'')+(e.star&&multi?' star':'')+((placed[e.k]||[]).length>1?' multi':'')+'" draggable="true" data-ab="'+esc(e.k)+'" data-from="'+esc(fr)+'" data-act="abSel" data-v="'+esc(e.k)+'" data-f="'+esc(fr)+'"><span>'+(c?(TH_IC[c.type]||'📌'):'📝')+'</span><b>'+esc(abName(t,e.k))+'</b>'+(multi?'<button class="abst" data-act="abStar" data-v="'+esc(fr)+'" title="이 식당으로 확정">'+(e.star?'★':'☆')+'</button>':'')+'<button class="bx" data-act="abDel" data-v="'+esc(fr)+'" aria-label="빼기">✕</button></div>'};
  let g='<div class="abg" style="--n:'+ds.length+'"><div class="abh0"></div>'+ds.map((d,i)=>'<div class="abh" style="--dc:'+DAY_COLORS[i%8]+'"><b>D'+(i+1)+'</b> '+md(d)+'</div>').join('');
  ASLOTS.forEach(([sl])=>{g+='<div class="abl'+(MEALS.has(sl)?' meal':'')+'">'+sl+(MEALS.has(sl)?'<small>후보 여러 곳 → ★ 확정</small>':'')+'</div>'+ds.map(d=>{const ck=d+'|'+sl,L=ab.cells[ck]||[];return '<div class="abs'+(ab.sel?' tgt':'')+(MEALS.has(sl)?' meal':'')+'" data-k="'+ck+'" data-act="abDrop" data-v="'+ck+'">'+L.map((e,i)=>chip(ck,e,i)).join('')+(L.length?'':'<span class="bemp">'+(ab.sel?'여기에 넣기':'')+'</span>')+'</div>'}).join('')});
  g+='</div>';
  const cs=lst(t,'places').filter(c=>c.status!=='제외'&&(!ty||c.type===ty)&&(!q||(c.name+' '+(c.area||'')).toLowerCase().indexOf(q)>=0)).sort((x,y)=>(placed['c:'+x.id]?1:0)-(placed['c:'+y.id]?1:0)||PLACE_TYPES.indexOf(x.type)-PLACE_TYPES.indexOf(y.type)||(x.name||'').localeCompare(y.name||''));
  const pool='<div class="bpool"><div class="bph"><b>📦 장소 카드 '+cs.length+'</b><span class="note">끌어서 위 칸에 놓거나, 눌러 고른 뒤 칸을 누르세요 · 같은 카드를 여러 번 넣을 수 있습니다</span><button class="btn ghost sm" data-act="abMemo">＋ 메모 칸</button><button class="btn ghost sm" data-act="bPoolMin">'+(ui.bPoolMin?'▴ 펼치기':'▾ 접기')+'</button></div><div class="chips wrap"><input class="inp" id="abq" placeholder="장소 검색" value="'+esc(ui.abQ||'')+'" style="max-width:200px;padding:4px 8px">'+['',...PLACE_TYPES].filter(v=>!v||lst(t,'places').some(c=>c.type===v)).map(v=>'<button class="fc '+(ty===v?'on':'')+'" data-act="abTy" data-v="'+v+'">'+(v?(TH_IC[v]||'')+' '+v:'전체')+'</button>').join('')+'</div><div class="bplist">'+cs.map(c=>{const k='c:'+c.id,w=placed[k]||[];return '<div class="bc'+(w.length?' placed':'')+(ab.sel&&ab.sel.k===k&&!ab.sel.from?' on':'')+'"><div class="bct"><span class="bci">'+(TH_IC[c.type]||'📌')+'</span><b draggable="true" data-ab="'+k+'" data-act="abSel" data-v="'+k+'">'+esc(c.name)+'</b><span class="chip gray">'+esc(cardDur(c)||'')+'</span></div>'+(w.length?'<div class="bpw">📍 '+w.map(ck=>md(ck.split('|')[0]).replace(/\(.\)/,'')+' '+ck.split('|')[1]).join(' · ')+'</div>':'')+'</div>'}).join('')+'</div></div>';
  return '<div class="card seb"><div class="sebar"><b>🧩 '+esc(a.name||'후보')+' — 카드 배치</b>'+(ab.dirty?'<span class="chip warn">변경 있음 · 저장 전</span>':'<span class="chip gray">변경 없음</span>')+'<span class="sp"></span><button class="btn sm" data-act="abSave">'+(ab.aid===altLive(t)?'💾 저장 (③ 확정 일정에 반영)':'💾 후보 저장')+'</button><button class="btn ghost sm" data-act="abClose">닫기</button></div><div class="note" style="margin:2px 0 8px">큰 틀만 잡는 단계입니다. 장소 카드를 날짜·시간대 칸에 넣으세요. 정확한 시간과 이동은 이 안을 확정한 뒤 ③ 확정 일정에서 다듬습니다. 식사 칸에는 식당을 여러 곳 넣고 ☆를 눌러 하나를 확정하세요.'+(ab.sel?' <b>👉 「'+esc(abName(t,ab.sel.k))+'」 선택됨 — 넣을 칸을 누르세요</b> <button class="btn ghost sm" data-act="abSel" data-v="">선택 취소</button>':'')+'</div><div class="bwrap'+(ui.bPoolMin?' pmin':'')+'">'+g+pool+'</div></div>'}
/* ③ 동선 맞추기: 칸 순서 + 카드 소요시간 + 이동시간(직선거리 기준 추정)으로 시간을 다시 잡는다 */
const SL_IDX=s=>{const i=ASLOTS.findIndex(a=>a[0]===s);return i<0?3:i},SL_FLOOR={점심:'11:30',저녁:'17:30',밤:'19:30'};
function flowCalc(t,days,startT,keep){const ds=tripDays(t),home=homeLoc(),out=[],mdone=new Set();const raw=lst(t,'plan'),V={};planV(t).forEach(x=>V[x.id]=x);
  days.forEach(d=>{const di=ds.indexOf(d);const all=raw.filter(p=>p.date===d);const moves=all.filter(p=>MOVE_RX.test(String(p.title||'').trim())&&p.from!=='home');
    const seq0=all.filter(p=>!p.opt&&moves.indexOf(p)<0).map(p=>Object.assign({},V[p.id]||p,{_sl:p.slot||slotGuess(p)}));
    /* 식사 칸에 확정된 식당이 없고 후보만 있으면, 그 식사 시간을 비워 두는 자리(_ph)를 넣는다 */
    MEALS.forEach(sl=>{if(seq0.some(x=>x._sl===sl))return;const op=all.filter(p=>p.opt&&(p.slot||slotGuess(p))===sl);if(op.length)seq0.push({id:'_ph'+sl,_ph:1,_sl:sl,title:sl+' (후보 '+op.length+'곳)',time:op[0].time||''})});
    const seq=seq0.sort((a,b)=>SL_IDX(a._sl)-SL_IDX(b._sl)||(a.time||'99').localeCompare(b.time||'99'));
    const de=dayEnds(t,d),f0=seq.find(x=>!x._ph),fH=!!(f0&&dpSame(t,de.s,f0,coordOf(t,f0),!de.set.s));let prev=fH?(coordOf(t,f0)||(de.s?{lat:de.s.lat,lng:de.s.lng}:null)):(de.s?{lat:de.s.lat,lng:de.s.lng}:null);void di;
    const l00=[...seq].reverse().find(x=>!x._ph),lH0=!!(l00&&l00!==f0&&dpSame(t,de.e,l00,coordOf(t,l00),!de.set.e));
    let cur=toM(startT||'09:00'),prevCard=fH?cardOf(t,f0):null;if(de.s&&!fH&&seq.length)out.push({id:'_s'+d,d,old:'',nt:toT(cur),title:'🚩 출발 — '+de.s.name,ep:1});
    seq.forEach(x=>{if(x._ph){let arr=cur;const fl=SL_FLOOR[x._sl]||(x._sl==='아침'?'07:30':'');if(fl&&arr<toM(fl))arr=toM(fl);if(keep&&x.time&&toM(x.time)>arr)arr=toM(x.time);raw.filter(p=>p.opt&&p.date===d&&(p.slot||slotGuess(p))===x._sl).forEach(o=>out.push({id:o.id,d,old:o.time||'',nt:toT(arr),title:itemTitle(t,o)+' (후보)',opt:1}));cur=arr+(x._sl==='아침'?50:70);return}
      if(x.from==='home'){out.push({id:x.id,d,old:x.time||'',nt:toT(cur),title:x.title,leg:null});return}
      const c=coordOf(t,x),card=cardOf(t,x),same=card&&prevCard&&card===prevCard;let leg=null,mv=0;if(!same&&prev&&c){const km=hav(prev,c);leg=Object.assign({km},legMin(t,km));mv=leg.m}else if(!same&&prev&&!c)mv=15;
      let arr=cur+mv;const fl=SL_FLOOR[x._sl];if(fl&&arr<toM(fl))arr=toM(fl);if(card&&card.type==='숙소'&&(x._sl==='숙소'||x._sl==='저녁'||x._sl==='오후')){const lr=lst(t,'res').find(r=>r.type==='숙박'&&r.status!=='취소'&&r.card===card.id&&r.date===d);if(lr){const ci=lodgeT(t,lr).ci;if(ci&&arr<toM(ci))arr=toM(ci)}}if(keep&&x.time&&toM(x.time)>arr)arr=toM(x.time);
      /* 머무름(그곳에서 보내는 시간) — 정한 순서: 종료 시간 > 출발·도착지 0 > 숙소 칸 0 > 이 일정 값 > 장소 카드 값 > 숙소 조식 50 > 식사 70 > 유형별 기본값 */
      const rawD=((t.plan||{})[x.id]||{}).dur,isS=fH&&x===f0,isE=lH0&&x===l00;let dur,ds='';
      if(x.etime&&x.time&&toM(x.etime)>toM(x.time)){dur=toM(x.etime)-toM(x.time);ds='종료 시간'}else if(isS||isE){dur=0;ds=isS?'출발지':'도착지'}else if(x._sl==='숙소'){dur=0}
      else if(parseDur(rawD)){dur=parseDur(rawD);ds='이 일정 값'}else if(parseDur(card&&card.dur)){dur=parseDur(card.dur);ds='장소 카드'}
      else if(x._sl==='아침'&&card&&card.type==='숙소'){dur=50;ds='숙소 조식 기본값'}else if(x._sl==='점심'||x._sl==='저녁'||x._sl==='아침'){dur=70;ds='식사 기본값'}else{dur=defDur(Object.assign({},x,card||{}));ds=(themeOf(Object.assign({},x,card||{}))||'기타')+' 기본값'}
      const warn=[];if(arr>=toM('21:30')&&x._sl!=='숙소')warn.push('늦은 시간');if(mv>=60)warn.push('이동 '+mv+'분');if(card&&card.opNote&&/휴관|휴무|휴장|미개장/.test(card.opNote)&&card.opNote.indexOf(md(d).replace(/\(.\)/,''))>=0)warn.push('운영 확인');
      out.push({id:x.id,d,old:x.time||'',nt:toT(arr),title:itemTitle(t,x),leg,mv,dur,ds,warn,et:x.etime?toT(arr+dur):''});
      moves.filter(m=>card&&cardOf(t,m)===card&&!mdone.has(m.id)).forEach(m=>{mdone.add(m.id);out.push({id:m.id,d,old:m.time||'',nt:toT(Math.max(cur,arr-mv)),title:itemTitle(t,m),move:1})});
      raw.filter(p=>p.opt&&p.date===d&&(p.slot||slotGuess(p))===x._sl).forEach(o=>out.push({id:o.id,d,old:o.time||'',nt:toT(arr),title:itemTitle(t,o)+' (후보)',opt:1}));
      cur=arr+dur;prev=c||prev;prevCard=card||prevCard});
    const l0=[...seq].reverse().find(x=>!x._ph),lH=!!(l0&&dpSame(t,de.e,l0,coordOf(t,l0),!de.set.e));if(de.e&&!lH&&seq.length&&prev&&!dpNear(prev,de.e)){const km=hav(prev,de.e),leg=Object.assign({km},legMin(t,km)),mv=leg.m;
      out.push({id:'_e'+d,d,old:'',nt:toT(cur+mv),title:'🏁 도착 — '+de.e.name,leg,mv,ep:1,warn:mv>=60?['이동 '+mv+'분']:[]})}});
  return out}
function flowSheet(){const t=T(),ds=tripDays(t),sel=ui.flowDays||[ui.day||ds[0]],st=ui.flowStart||'09:00';const kp=ui.flowKeep!==false,r=flowCalc(t,sel,st,kp);ui.flowRes=r;
  const rows=r.map(x=>'<tr class="'+(x.move||x.opt?'sub':'')+(x.ep?' ep':'')+'"><td>'+md(x.d).replace(/\(.\)/,'')+'</td><td>'+esc(x.title)+'</td><td class="n">'+(x.old||'-')+'</td><td class="n"><b'+(x.old!==x.nt?' class="chg"':'')+'>'+x.nt+'</b>'+(x.et?'<small>~'+x.et+'</small>':'')+'</td><td class="note">'+(x.leg?'🚗 '+x.leg.how+' 약 '+x.mv+'분 ('+x.leg.km.toFixed(1)+'km)':x.mv?'이동 약 '+x.mv+'분(위치 미확인)':'')+(x.dur?' · 머무름 '+durTxt(x.dur)+(x.ds?' <span class="note">('+x.ds+')</span>':''):x.ds==='출발지'||x.ds==='도착지'?' · '+x.ds:'')+((x.warn||[]).length?' <span class="chip warn">⚠ '+x.warn.join(', ')+'</span>':'')+'</td></tr>').join('');
  openSheet('🧭 동선 맞추기','<div class="note" style="margin-bottom:6px">칸 순서(아침→숙소)대로 장소 카드의 소요시간과 이동시간(직선거리로 추정)을 더해 시간을 다시 잡습니다. 점심은 11:30, 저녁은 17:30 이후로 맞춥니다. <b>미리보기를 보고 적용</b>하세요. <b>머무름</b>은 그곳에서 보내는 시간으로, 다음 장소 도착 시간을 계산할 때 씁니다(이 일정 값 → 장소 카드 값 → 기본값 순). 바꾸려면 일정 편집의 「소요 시간」을 고치세요.</div><div class="chips" style="margin-bottom:6px"><button class="fc '+(sel.length===ds.length?'on':'')+'" data-act="flowDay" data-v="all">전체 날짜</button>'+ds.map((d,i)=>'<button class="fc '+(sel.length===1&&sel[0]===d?'on':'')+'" data-act="flowDay" data-v="'+d+'">D'+(i+1)+' '+md(d)+'</button>').join('')+'<label class="note" style="margin-left:8px">하루 시작 <input type="time" id="flowSt" value="'+st+'" style="width:110px"></label><label class="chk note" style="margin-left:8px"><input type="checkbox" id="flowKeep"'+(kp?' checked':'')+'> 지금 시간보다 앞당기지 않기(점등·공연처럼 시간이 정해진 일정 보호)</label></div>'+(sel.length===1?dayEndsUI(t,sel[0]):'<div class="note" style="margin-bottom:6px">출발·도착지는 날짜 하나를 고르면 바꿀 수 있습니다(기본: 첫날 집 출발, 둘째 날부터 전날 숙소 출발, 마지막 날 집 도착).</div>')+'<div class="tw"><table class="t flt"><thead><tr><th>날짜</th><th>일정</th><th class="n">지금</th><th class="n">새 시간</th><th>근거</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="btns" style="margin-top:8px"><button class="btn" data-act="flowApply">✅ 이 시간으로 적용</button></div><div class="note">이동시간은 직선거리 기준 추정이라 실제와 다를 수 있습니다. 적용 후 ③ 확정 일정 편집의 지도에서 도로 경로로 다시 확인하세요. 적용 전 일정은 "적용 전 일정" 후보로 보관됩니다.</div>',true)}
function abSave(t){const ab=ui.ab;if(!ab)return;const live=ab.aid===altLive(t),items=[],ds=tripDays(t);ds.forEach(d=>ASLOTS.forEach(([sl,base])=>{const L=(ab.cells[d+'|'+sl]||[]).filter(e=>!(e.k.startsWith('c:')&&!abCard(t,e.k)));let m=+base.slice(0,2)*60+ +base.slice(3),pt=-1;const meal=MEALS.has(sl),foods=L.filter(e=>abIsFood(t,e.k)),hasStar=foods.some(e=>e.star);
    L.forEach(e=>{const c=abCard(t,e.k),opt=meal&&foods.length>1&&abIsFood(t,e.k)&&(hasStar?!e.star:true);const kp=e.keep&&cardOf(t,e.keep)===c?e.keep:{};const o=Object.assign({},kp);delete o.ts;delete o.opt;if(!live)delete o.id;
      /* 같은 날·같은 칸에 그대로 있으면 ③에서 다듬은 시간을 유지, 칸을 옮기면 칸 기준 시간부터 다시 매김 */
      const stay=kp.date===d&&(kp.slot||slotGuess(kp))===sl&&kp.time&&toM(kp.time)>=pt;if(stay)m=toM(kp.time);else{delete o.etime}pt=m;
      Object.assign(o,{date:d,slot:sl,time:pad(Math.floor(m/60)%24)+':'+pad(m%60),title:c?(kp.title||c.name):e.k.slice(2)},c?{from:'place:'+c.id}:{from:kp.from==='home'?'home':null},opt?{opt:true}:{});if(c){delete o.place;if(!kp.ovr)delete o.ovr}items.push(o);if(!opt||!foods.length)m+=Math.max(60,parseDur(c&&c.dur)||60)}),void 0}));
  /* 보드에 안 보이는 줄(이동·출발·귀가, 같은 칸의 같은 카드 두 번째 줄 등)은 그날 그 카드가 남아 있으면(카드 없는 줄은 항상) 그대로 둔다 */
  (ab.hidden||[]).forEach(p=>{if(!ds.includes(p.date)){items.push(live?Object.assign({},p):stripId(p));return}const c=cardOf(t,p);if(!c||items.some(x=>x.date===p.date&&x.from==='place:'+c.id))items.push(live?Object.assign({},p):stripId(p))});
  if(live){altBackup(t);put('trips/'+t.id+'/plan',mk(items,x=>x));ab.dirty=false;toast('저장 · ③ 확정 일정에도 그대로 반영했습니다');return}
  put('trips/'+t.id+'/alts/'+ab.aid+'/items',mk(items,x=>x));put('trips/'+t.id+'/alts/'+ab.aid+'/review',null,true);ab.dirty=false;toast('후보를 저장했습니다 · '+items.length+'곳')}
function viewAlt(t){altCurInit(t);costMig(t);
  const alts=lst(t,'alts').sort((a,b)=>num(a.ord)-num(b.ord)),cands=lst(t,'cands').sort((a,b)=>(a.used?1:0)-(b.used?1:0)||(b.fit?1:0)-(a.fit?1:0)||(a.date||'9').localeCompare(b.date||'9'));
  let h=(t.planDraft&&t.planDraft.plan?'<div class="bsel" style="margin-bottom:10px">💾 확정 일정의 임시저장된 편집본이 있습니다 ('+new Date(t.planDraft.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+') <button class="btn sm" data-act="seOpen">이어서 편집</button></div>':'')+'<div class="card"><h3>🧩 후보 만들기·날짜별 섞기 <span class="note">새 안을 만들거나, 마음에 드는 날짜만 골라 확정 일정에 넣습니다</span></h3>'+(t.concept?'<div class="sub" style="margin-bottom:6px">🎯 컨셉: '+esc(t.concept)+'</div>':'')+'<div class="btns" style="margin-top:0"><button class="btn" data-act="altNew" data-v="blank">＋ 빈 후보 만들기</button><button class="btn ghost" data-act="altNew" data-v="copy">＋ 확정 일정 복사해 후보 만들기</button><button class="btn ghost" data-act="bFromTrip">🧩 카드로 다시 짜기</button><button class="btn ghost" data-act="askOpen" data-v="alt" data-q="지금 일정과 분명히 다른 새 안 2개를 전체 일정으로 만들어 줘">🤖 새 안 만들어 달라고 하기</button>'+(trips().length>1?'<button class="btn ghost" data-act="tripMerge">🔗 다른 여행을 후보로 합치기</button>':'')+'</div></div>';
  if(!alts.length)h+='<div class="empty">아직 일정 후보가 없습니다.<br>"새 안 만들어 달라고 하기"로 안을 받거나,<br>따로 만든 여행들을 "합치기"로 이 여행의 후보로 묶을 수 있습니다.</div>';
  else{
    const LV=altLive(t),alts2=LV?[t.alts[LV]].concat(alts.filter(a=>a.id!==LV)):alts;
    const cols=(LV?[]:[{id:'_cur',name:'확정 일정',items:(L=>L.map(x=>pv(t,x,L)))(lst(t,'plan'))}]).concat(alts2.map(a=>({id:a.id,live:a.id===LV,name:a.name,why:a.why,items:(L=>L.map(x=>pv(t,x,L)))(altItemsOf(t,a)),rv:a.review})));
    let ds=tripDays(t);if(!ds.length)ds=[...new Set(cols.flatMap(c=>c.items.map(x=>x.date).filter(Boolean)))].sort();
    h+='<div class="card" style="padding:10px"><div class="altg" style="--n:'+cols.length+'"><div class="alth corner"></div>'+cols.map(c=>'<div class="alth'+(c.id==='_cur'||c.live?' cur':'')+'"><b>'+esc(c.name)+'</b>'+(c.live?'<span class="chip ok">③ 확정 일정에 반영 중</span>':'')+(c.why?'<small>'+esc(c.why)+'</small>':'')+'<span class="note">'+c.items.length+'개 · '+won(sum(c.items.map(x=>num(x.cost))))+'</span>'+(c.id==='_cur'?'':c.live?'<div class="altb"><button class="btn ghost sm" data-act="goSch">✏️ ③에서 편집</button><button class="btn ghost sm" data-act="altRev" data-v="'+c.id+'">🤖 AI에게 검토 부탁</button></div>':'<div class="altb"><button class="btn ghost sm" data-act="altEdit" data-v="'+c.id+'">✏️ 편집</button><button class="btn ghost sm" data-act="altRev" data-v="'+c.id+'">🤖 AI에게 검토 부탁</button><button class="btn sm" data-act="altApply" data-v="'+c.id+'">✅ 이 안으로 확정</button><button class="ib" data-act="altDel" data-v="'+c.id+'" aria-label="후보 삭제">✕</button></div>')+'</div>').join('');
    ds.forEach((d,i)=>{h+='<div class="altd" style="color:'+DAY_COLORS[i%8]+'"><b>D'+(i+1)+'</b><span>'+md(d)+'</span></div>'+cols.map(c=>{const its=c.items.filter(x=>x.date===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));return '<div class="altc'+(c.id==='_cur'||c.live?' cur':'')+'">'+(its.length?its.map(x=>{const rv=c.rv&&c.rv.items&&c.rv.items.find(r=>r.id===x.id);return '<div class="alti'+(rv&&rv.warn?' wrn':'')+(x.opt?' opt':'')+'">'+(x.slot?'<b>'+esc(x.slot)+'</b> ':x.time?'<b>'+esc(x.time)+'</b> ':'')+(x.opt?'<small>후보</small> ':'')+esc(itemTitle(t,x))+(x.pick?' ⭐':'')+(rv?'<small class="arv">'+esc([rv.move&&'이동 '+rv.move,rv.stay&&'체류 '+rv.stay,rv.time&&rv.time!==x.time&&'제안 '+rv.time].filter(Boolean).join(' · '))+(rv.warn?'<br>⚠ '+esc(rv.warn):'')+'</small>':'')+'</div>'}).join(''):'<span class="note">-</span>')+(c.rv&&c.rv.days?(()=>{const dv=c.rv.days.find(z=>z.date===d);return dv?'<div class="arvd">'+(dv.total?'⏱ '+esc(dv.total)+'<br>':'')+(dv.warn||[]).map(w=>'⚠ '+esc(w)).join('<br>')+((dv.warn||[]).length&&(dv.notes||[]).length?'<br>':'')+(dv.notes||[]).map(w=>'💬 '+esc(w)).join('<br>')+'</div>':''})():'')+(c.id!=='_cur'&&!c.live&&its.length?'<button class="btn ghost sm" data-act="altDay" data-v="'+c.id+'" data-d="'+d+'">이 날만 적용</button>':'')+'</div>'}).join('')});
    h+='</div>'+alts.filter(a=>a.review&&a.review.summary).map(a=>'<div class="notebox ok" style="margin-top:6px;font-size:12.5px">🤖 <b>'+esc(a.name)+'</b> 검토: '+esc(a.review.summary)+'</div>').join('')+'<div class="note" style="margin-top:6px">확정하면 바뀌기 전 일정은 "적용 전 일정" 후보로 보관되어 되돌릴 수 있습니다.</div></div>';
  }
  const outs=lst(t,'planOut').sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||''));
  const cl=cands.filter(c=>!c.used);
  if(false)h+='<div class="notebox" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:200px">💡 AI가 추천한 후보 <b>'+cl.length+'곳</b>이 아직 장소 카드 밖에 따로 있습니다. 옮기면 <b>① 장소 모으기</b>에 "후보" 카드로 들어가고, 후보 편집 화면에서 바로 끌어 넣을 수 있습니다. 같은 곳이 이미 있으면 빈 정보만 채웁니다.</span><button class="btn sm" data-act="candMove">📥 장소 카드로 옮기기</button></div>';
  if(outs.length)h+='<details class="card outbox"><summary><b>🗂 보관함</b> <span class="note">일정에서 뺀 항목 '+outs.length+'개 · 지워지지 않고 보관 중 — 펼쳐서 다시 넣거나 삭제</span></summary><div class="note" style="margin:6px 0">일정 편집·확정·장소 카드 정리 과정에서 뺀 일정입니다. "다시 넣기"를 누르면 원래 날짜·시간으로 확정 일정에 돌아갑니다.</div>'+outs.map(x=>'<div class="obr"><span class="note">'+md(x.date||'')+' '+(x.time||'')+'</span><span class="grow">'+esc(x.title)+(num(x.cost)?' <small class="note">'+won(num(x.cost))+'</small>':'')+'</span><button class="btn ghost sm" data-act="planIn" data-id="'+x.id+'">다시 넣기</button><button class="ib sm" data-act="planGone" data-id="'+x.id+'" aria-label="완전히 삭제">✕</button></div>').join('')+'</details>';
  return h;
}
function altBackup(t){put('trips/'+t.id+'/alts/bk',{id:'bk',name:'적용 전 일정 ('+md(today())+' '+new Date().toTimeString().slice(0,5)+')',why:'',ord:-1,items:mk(lst(t,'plan').map(stripId),x=>x)},true)}
function tripMergeSheet(){
  const ts=trips(),cur=T();
  openSheet('🔗 여행 합치기','<div class="note" style="margin-bottom:8px">같은 곳으로 따로 만든 안(A·B·C안 등)을 하나의 여행으로 묶습니다. <b>기본 여행</b>의 일정·예약은 그대로 두고, 나머지 여행의 일정은 <b>일정 후보</b>로, 가볼곳·후보 활동은 <b>후보</b>로 들어갑니다. 합쳐진 여행은 휴지통으로 옮겨집니다(복구 가능).</div>'+ts.map(t=>'<div class="ter"><i style="background:'+tColor(t)+'"></i><label class="grow" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" class="mgChk" data-v="'+t.id+'"'+(cur&&t.id===cur.id?' checked':'')+' style="width:18px;height:18px"><span><b>'+esc(t.name)+'</b><span class="sub" style="display:block">'+(t.start?md(t.start)+' ~ '+md(t.end):'날짜 미정')+' · 일정 '+lst(t,'plan').length+'</span></span></label><label class="mgb"><input type="radio" name="mgBase" class="mgBase" data-v="'+t.id+'"'+(cur&&t.id===cur.id?' checked':'')+'> 기본</label></div>').join('')+'<div class="btns" style="margin-top:10px"><button class="btn" data-act="tripMergeGo">합치기</button><button class="btn ghost" data-act="closeModal">취소</button></div>');
}
function tripToAI(t){
  return{name:t.name,dest:t.dest,cur:t.cur,start:t.start,end:t.end,lat:t.lat,lng:t.lng,why:t.why||'',wxnote:t.wxnote,miles:t.miles,budget:t.bud0||t.bud||{},reservations:lst(t,'res').map(r=>({type:r.type,title:r.title,date:r.date,time:r.time,end:r.end,cost:r.cost,cur:r.cur,memo:r.memo})),places:lst(t,'places').map(p=>({name:p.name,q:p.q,type:p.type,area:p.area,fee:p.fee,hours:p.hours,dur:p.dur,kids:p.kids,memo:p.memo,pri:num(p.pri)})),schedule:lst(t,'plan').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(p=>({date:p.date,time:p.time,title:p.title,place:p.place,cost:p.cost,cat:p.cat,chk:p.chk})),todos:lst(t,'todos').map(x=>({title:x.title,due:x.due})),packingScope:t.scope};
}

const mileTotal=()=>num(S.prefs.mileTotal)||num((S.mileplan||{}).total)||0;
const mileSpecial=()=>S.prefs.mileSpecial!=null&&S.prefs.mileSpecial!==''?num(S.prefs.mileSpecial):num((S.mileplan||{}).special);
function viewMile(){
  const M=S.mileplan;
  if(!M)return '<div class="empty">마일리지 검토 결과가 없습니다.<br>"AI로 계획 세우기"의 기초 정보 특이사항에 마일리지 조건을 넣고 결과를 반영하면 여기 표시됩니다.<br><br><button class="btn" data-act="sub" data-v="ai">AI로 계획 세우기</button></div>';
  const s=ui.msub,av=k=>Array.isArray(M[k])&&M[k].length;
  let h='<div class="notebox ok">기초 정보의 특이사항(마일리지 조건)을 반영한 AI 계획 결과입니다'+(M.asof?' · '+M.asof+' 기준':'')+'. 좌석·가격·공제는 발권 전 재확인하세요.</div><div class="subtabs l2">'+MSUB.map(x=>'<button class="'+(x[0]===s?'on':'')+'" data-act="msub" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  const tt=rows=>tbl(['순위','소진안',['사용','n'],['잔여','n'],'얻는 것','제한·유의'],rows.map(r=>'<tr><td class="rk">'+r[0]+'</td><td><b>'+r[1]+'</b></td><td class="n">'+r[2]+'</td><td class="n">'+r[3]+'</td><td>'+(r[4]||'')+'</td><td class="note">'+(r[5]||'')+'</td></tr>'));
  if(s==='sum'){
    const tot=mileTotal(),sp=mileSpecial();
    h+='<div class="card"><h3>보유 마일 '+(M.people?'<span class="note">'+M.people+'</span>':'')+'<button class="btn ghost sm" style="margin-left:auto" data-act="mileSet">수정</button></h3><div class="grid4"><div class="kv"><div class="k">합계</div><div class="v">'+fmt(tot)+'</div></div><div class="kv"><div class="k">특별 마일</div><div class="v">'+fmt(sp)+'</div></div><div class="kv"><div class="k">특별 제외</div><div class="v">'+fmt(tot-sp)+'</div></div></div></div>';
    if(av('verdict'))h+='<div class="card"><h3>결론</h3><ol style="margin:0;padding-left:20px">'+M.verdict.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>';
    h+='<div class="split2">'+(av('travel')?'<div class="card"><h3>Ⅰ. 여행으로 사용</h3>'+tt(M.travel)+'</div>':'')+(av('mall')?'<div class="card"><h3>Ⅱ. 마일리지몰로 사용</h3>'+tt(M.mall)+'</div>':'')+'</div><div style="height:12px"></div>';
    if(av('warn'))h+='<div class="notebox"><b>마감·확인 필요</b><ul>'+M.warn.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>';
  }else if(s==='scn'){
    if(av('unit'))h+='<div class="card"><h3>공제 단위 (일반석)</h3>'+tbl(['구분',['평수기','n'],['성수기','n']],M.unit.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+r[1]+'</td><td class="n">'+r[2]+'</td></tr>'))+'</div>';
    if(av('scn'))h+='<div class="card"><h3>소진 시나리오</h3>'+tbl(['구성',['사용','n'],['잔여','n'],'특별 마일','비고'],M.scn.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+r[1]+'</td><td class="n">'+r[2]+'</td><td>'+(r[3]==='필수'?'<span class="chip warn">포함 필수</span>':'<span class="chip ok">불필요</span>')+'</td><td class="note">'+(r[4]||'')+'</td></tr>'))+'</div>';
  }else if(s==='when'){
    if(av('wx'))h+='<div class="card"><h3>일정별 날씨 · 적합도 · 마일 가능 날짜</h3>'+tbl(['지역'].concat(M.wxCols||[]),M.wx.map(r=>'<tr><td><b>'+r[0]+'</b></td>'+r[1].map(c=>'<td style="min-width:120px;'+(c[0]==='◎'?'background:var(--ac2)':c[0]==='△'?'background:rgba(234,88,12,.1)':'')+'">'+c+'</td>').join('')+'</tr>'))+(M.wxNote?'<div class="note" style="margin-top:6px">'+M.wxNote+'</div>':'')+'</div>';
    h+=calCard({mile:true});
  }else{
    if(av('tax'))h+='<div class="card"><h3>마일 외 세금·수수료</h3>'+tbl(['지역',['1인','n'],['4인','n'],'비고'],M.tax.map(x=>'<tr><td>'+x[0]+'</td><td class="n">'+fmt(x[1])+'</td><td class="n">'+fmt(x[1]*4)+'</td><td class="note">'+(x[2]||'')+'</td></tr>'))+'</div>';
    if(av('ret'))h+='<div class="card"><h3>귀국편 실측 + 4인 현금 합계 <span class="note">싼 순서</span></h3>'+tbl(['지역','출발→귀국','귀국편',['귀국 4인','n'],['4인 세금','n'],['합계','n']],M.ret.slice().sort((a,b)=>(a[3]+a[4])-(b[3]+b[4])).map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td class="n">'+(r[3]?fmt(r[3]):'—')+'</td><td class="n">'+fmt(r[4])+'</td><td class="n"><b>'+fmt(r[3]+r[4])+'</b></td></tr>'))+(av('retNote')?'<ul class="note" style="padding-left:18px">'+M.retNote.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+'</div>';
    if(av('cmp')){const off=S.prefs.cmpOff||{},tot=M.cmpCols.map((_,i)=>sum(M.cmp.filter((r,k)=>!off[k]).map(r=>r[1][i]))),mn=Math.min(...tot);
    h+='<div class="card"><h3>항목별 총비용 비교 <span class="note">만 원 · 체크 해제 항목은 합계 제외</span></h3><div class="btns" style="margin:0 0 8px"><button class="btn ghost sm" data-act="cmpAll" data-v="1">전체 선택</button><button class="btn ghost sm" data-act="cmpAll" data-v="0">전체 해제</button></div>'+tbl(['포함','항목'].concat(M.cmpCols.map(c=>[c,'n'])),M.cmp.map((r,k)=>'<tr class="'+(off[k]?'off':'')+'"><td class="ck"><input type="checkbox" data-act="cmpTgl" data-v="'+k+'"'+(off[k]?'':' checked')+' style="width:20px;height:20px"></td><td>'+r[0]+'</td>'+r[1].map(v=>'<td class="n">'+v+'</td>').join('')+'</tr>').concat(['<tr class="tot"><td></td><td>합계 (선택 항목)</td>'+tot.map(v=>'<td class="n '+(v===mn?'min':'')+'">'+v+'</td>').join('')+'</tr>']))+(M.cmpNote?'<div class="note" style="margin-top:6px">'+M.cmpNote+'</div>':'')+'</div>'}
    if(!av('tax')&&!av('ret')&&!av('cmp'))h+='<div class="note">비용 자료가 없습니다.</div>';
  }
  return h;
}

/* ---- 환율 ---- */
function lineChart(pts,w,h){
  if(!pts||pts.length<2)return '<div class="note">데이터가 부족합니다</div>';
  const vs=pts.map(p=>p[1]),mn=Math.min(...vs),mx=Math.max(...vs),rg=(mx-mn)||1,pl=44,pr=8,pt=10,pb=22;
  const X=i=>pl+(w-pl-pr)*i/(pts.length-1),Y=v=>pt+(h-pt-pb)*(1-(v-mn)/rg);
  const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
  const col=vs[vs.length-1]>=vs[0]?'#dc2626':'#2563eb',f=v=>v>=100?v.toFixed(1):v.toFixed(2);
  return '<svg class="chart" viewBox="0 0 '+w+' '+h+'"><line x1="'+pl+'" x2="'+(w-pr)+'" y1="'+Y(mx)+'" y2="'+Y(mx)+'" stroke="var(--line)"/><line x1="'+pl+'" x2="'+(w-pr)+'" y1="'+Y(mn)+'" y2="'+Y(mn)+'" stroke="var(--line)"/><text x="2" y="'+(Y(mx)+4)+'">'+f(mx)+'</text><text x="2" y="'+(Y(mn)+4)+'">'+f(mn)+'</text><path d="'+d+' L'+X(pts.length-1)+' '+(h-pb)+' L'+pl+' '+(h-pb)+'Z" fill="'+col+'" opacity=".08"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2"/><circle cx="'+X(pts.length-1)+'" cy="'+Y(vs[vs.length-1])+'" r="3.5" fill="'+col+'"/><text x="'+pl+'" y="'+(h-6)+'">'+pts[0][0]+'</text><text x="'+(w-pr)+'" y="'+(h-6)+'" text-anchor="end">'+pts[pts.length-1][0]+'</text></svg>';
}
const CUR_INFO={
JPY:{b:'1,000 · 2,000 · 5,000 · 10,000엔',c:'1 · 5 · 10 · 50 · 100 · 500엔',t:['2024년 7월부터 새 지폐(1만엔 시부사와 에이이치 등)가 나왔고 구권도 그대로 쓸 수 있습니다.','2,000엔권은 거의 쓰이지 않습니다. 동전을 많이 쓰니 동전지갑이 편합니다.','현금만 받는 식당·신사·버스가 아직 있어 일정액 현금을 준비하는 편이 안전합니다.']},
MOP:{b:'10 · 20 · 50 · 100 · 500 · 1,000파타카',c:'10 · 20 · 50아보, 1 · 2 · 5 · 10파타카 (100아보 = 1파타카)',t:['지폐는 BNU(대서양은행)와 중국은행 두 곳에서 발행해 그림이 두 종류입니다.','마카오에서는 홍콩달러가 1:1로 대부분 통하지만, 거스름돈은 파타카로 받는 경우가 많습니다.','파타카는 홍콩에서 거의 쓸 수 없으니 남은 돈은 마카오에서 쓰고 나오는 편이 좋습니다.']},
USD:{b:'1 · 2 · 5 · 10 · 20 · 50 · 100달러',c:'1 · 5 · 10 · 25센트 (페니 · 니켈 · 다임 · 쿼터)',t:['2달러권은 드물게만 쓰입니다. 지폐 색이 모두 비슷하니 금액을 꼭 확인하세요.','팁 문화가 있어 1·5달러 소액권이 자주 필요합니다.','1센트 동전은 2025년에 생산이 중단됐지만 계속 쓸 수 있습니다.']},
EUR:{b:'5 · 10 · 20 · 50 · 100 · 200유로',c:'1 · 2 · 5 · 10 · 20 · 50센트, 1 · 2유로',t:['500유로권은 발행이 중단됐지만 법적으로는 통용되며, 상점에서는 거의 받지 않습니다.','100·200유로 고액권은 작은 가게에서 거절할 수 있어 50유로 이하가 편합니다.','동전 뒷면 그림은 나라마다 다르지만 유로존 어디서나 쓸 수 있습니다.']},
CNY:{b:'1 · 5 · 10 · 20 · 50 · 100위안',c:'1 · 5자오, 1위안 (10자오 = 1위안)',t:['현금보다 알리페이·위챗페이가 압도적으로 많이 쓰이고, 외국 카드를 연결해 쓸 수 있습니다.','현금을 받지 않는 곳은 드물지만 거스름돈이 없을 수 있어 소액권이 유용합니다.']},
HKD:{b:'10 · 20 · 50 · 100 · 500 · 1,000홍콩달러',c:'10 · 20 · 50센트, 1 · 2 · 5 · 10홍콩달러',t:['지폐는 HSBC·스탠다드차타드·중국은행 세 곳이 발행해 같은 금액도 그림이 다릅니다.','교통·편의점은 옥토퍼스 카드가 편합니다. 홍콩달러는 마카오에서도 1:1로 통합니다.']},
TWD:{b:'100 · 200 · 500 · 1,000 · 2,000대만달러',c:'1 · 5 · 10 · 20 · 50대만달러',t:['200·2,000권과 20달러 동전은 거의 쓰이지 않습니다.','야시장·노점은 현금 위주이고, 교통은 이지카드(悠遊卡)가 편합니다.']},
THB:{b:'20 · 50 · 100 · 500 · 1,000바트',c:'25 · 50사땅, 1 · 2 · 5 · 10바트 (100사땅 = 1바트)',t:['노점·택시·툭툭은 현금 위주라 20·100바트 소액권을 챙기세요.','현지 ATM은 출금 1회마다 수수료(보통 220~250바트)가 붙어 한 번에 넉넉히 뽑는 편이 낫습니다.']},
VND:{b:'1,000 · 2,000 · 5,000 · 10,000 · 20,000 · 50,000 · 100,000 · 200,000 · 500,000동',c:'동전은 사실상 쓰이지 않습니다',t:['0이 많아 헷갈리기 쉽습니다. 특히 20,000동과 500,000동은 색이 비슷해 실수가 잦습니다.','10,000동 이상은 플라스틱(폴리머) 지폐입니다. 계산할 때 0을 3개 지우고 보면 편합니다.']},
PHP:{b:'20 · 50 · 100 · 200 · 500 · 1,000페소',c:'1 · 5 · 25센티모, 1 · 5 · 10 · 20페소',t:['1,000페소는 플라스틱(폴리머) 신권과 종이 구권이 함께 쓰입니다.','지프니·트라이시클·작은 가게는 거스름돈이 부족해 20·50·100페소가 유용합니다.']},
SGD:{b:'2 · 5 · 10 · 50 · 100 · 1,000싱가포르달러',c:'5 · 10 · 20 · 50센트, 1싱가포르달러',t:['카드·간편결제가 거의 모든 곳에서 되고, 호커센터 일부만 현금 위주입니다.','1,000달러권은 일상에서 거의 쓰이지 않습니다.']},
GBP:{b:'5 · 10 · 20 · 50파운드',c:'1 · 2 · 5 · 10 · 20 · 50펜스, 1 · 2파운드',t:['찰스 3세 초상 신권(2024~)과 엘리자베스 2세 구권이 함께 통용됩니다.','스코틀랜드·북아일랜드 은행권은 잉글랜드에서 거절될 수 있습니다.','대부분 카드·컨택리스 결제가 되어 현금 필요성이 낮습니다.']},
AUD:{b:'5 · 10 · 20 · 50 · 100호주달러',c:'5 · 10 · 20 · 50센트, 1 · 2호주달러',t:['모든 지폐가 플라스틱(폴리머)입니다.','1·2센트 동전이 없어 현금 결제는 5센트 단위로 반올림됩니다.','카드 결제 시 소액 수수료(surcharge)가 붙는 가게가 있습니다.']}
};
const DEN_RARE={JPY:[2000],USD:[2],TWD:[200,2000],SGD:[1000],HKD:[1000],MOP:[1000],EUR:[200]};
const DEN_COL=['#64748b','#0d9488','#ca8a04','#c026d3','#7c3aed','#15803d','#b45309','#0284c7','#be185d'];
const denList=c=>{const ci=CUR_INFO[c];if(!ci)return[];return ci.b.replace(/[^0-9,·]/g,'').split('·').map(x=>+x.replace(/,/g,'')).filter(Boolean)};
const denLab=v=>v>=10000?(v/10000).toLocaleString('ko-KR')+'만':v.toLocaleString('ko-KR');
function denSplit(tg,sd){const P={};sd=sd.slice().sort((x,y)=>y-x);if(!sd.length)return{P,left:tg};
  const fill=(amt,list)=>{list.forEach(v=>{const n=Math.floor(amt/v);if(n){P[v]=(P[v]||0)+n;amt-=n*v}});return amt};
  const top=sd[0],oth=sd.slice(1);let bigAmt=oth.length?Math.floor(tg*0.85/top)*top:tg,left=fill(bigAmt,[top]),rest=tg-bigAmt+left;
  if(oth.length){const asc=oth.slice().reverse(),sv=asc.find(v=>rest*0.4/v<=10)||asc[asc.length-1],sp=Math.floor(rest*0.4/sv)*sv;left=fill(sp,[sv]);left=fill(rest-sp+left,oth)}else left=rest;
  return{P,left}}
const denQuick=c=>{const r=liveRate(c)||0;return r>500?[50,100,500,1000]:r>50?[500,1000,5000,10000]:r>1?[5000,10000,50000,100000]:[500000,1000000,5000000,10000000]};
function noteSvg(v,i){const col=DEN_COL[i%DEN_COL.length],t=denLab(v);return '<svg class="note-ic" viewBox="0 0 56 30" aria-label="'+v+'"><rect x=".5" y=".5" width="55" height="29" rx="4" fill="'+col+'"/><rect x="3.5" y="3.5" width="49" height="23" rx="2.5" fill="none" stroke="#fff" stroke-opacity=".45"/><circle cx="12" cy="15" r="6" fill="#fff" fill-opacity=".25"/><text x="34" y="19.5" text-anchor="middle" font-size="'+(t.length>5?10:12)+'" font-weight="800" fill="#fff">'+t+'</text></svg>'}
function denomCard(c){
  const ds=denList(c);if(!ds.length)return'';const D=((S.prefs.denom||{})[c])||{},P=D.p||{},R=D.r||{},r=liveRate(c);
  const rows=ds.slice().sort((a,b)=>b-a).map(v=>{const i=ds.indexOf(v);return '<tr data-den="'+v+'"><td class="ic">'+noteSvg(v,i)+'</td><td><input class="qi" type="number" inputmode="numeric" min="0" data-dn="p" value="'+(P[v]||'')+'" placeholder="0"></td><td class="am" data-o="p"></td><td><input class="qi" type="number" inputmode="numeric" min="0" data-dn="r" value="'+(R[v]||'')+'" placeholder="0"></td><td class="am" data-o="r"></td><td class="df"></td></tr>'}).join('');
  return '<div class="card dncard"><h3>🧾 지폐 단위별 환전 계획·수령 확인 <span class="note">'+c+'</span></h3><div class="dnt"><span>환전할 금액</span><input class="inp" id="dnT" type="text" inputmode="numeric" value="'+(D.tg?Number(D.tg).toLocaleString('ko-KR'):'')+'" placeholder="예: 50,000"><span>'+c+'</span></div><div class="chips dnq"><button class="fc rs" data-dnq="0">초기화</button>'+denQuick(c).map(v=>'<button class="fc" data-dnq="'+v+'">+'+denLab(v)+'</button>').join('')+'</div><div class="btns dnb"><button class="btn sm" data-dnact="auto">자동 배분</button><button class="btn sm j2" data-dnact="semi">반자동 배분</button><button class="btn ghost sm" data-dnact="copy">계획 → 수령 복사</button><button class="btn ghost sm" data-dnact="reset" style="color:var(--bad)">표 초기화</button></div><div class="tw"><table class="pt dnt2"><thead><tr><th>지폐</th><th>계획 매수</th><th>계획 금액</th><th>받은 매수</th><th>받은 금액</th><th>차이</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr><td>합계</td><td id="dnPc"></td><td id="dnPa"></td><td id="dnRc"></td><td id="dnRa"></td><td id="dnD"></td></tr></tfoot></table></div><div class="dnsum" id="dnSum"></div><div class="note"><b>자동 배분</b>: 약 85%를 가장 큰 지폐로, 나머지를 중간·작은 지폐로 나눕니다(잘 안 쓰는 지폐 제외). <b>반자동 배분</b>: 원하는 지폐 몇 종류에 매수를 먼저 넣고 누르면, 그 매수는 그대로 두고 남은 금액을 나머지 지폐로 나눕니다. 은행·환전소에서 받은 뒤 매수를 세어 "받은 매수"에 넣으면 차이를 바로 확인할 수 있습니다.</div></div>';
}
function mountDenom(c){
  const card=$('.dncard');if(!card)return;const ds=denList(c),r=liveRate(c),f=v=>v.toLocaleString('ko-KR');
  const get=()=>{const D=((S.prefs.denom||{})[c])||{};return D};
  const calc=()=>{let pc=0,pa=0,rc=0,ra=0;const anyR=[...card.querySelectorAll('[data-dn=r]')].some(x=>num(x.value)>0);card.querySelectorAll('tbody tr').forEach(tr=>{const v=+tr.dataset.den,p=num(tr.querySelector('[data-dn=p]').value),q=num(tr.querySelector('[data-dn=r]').value);pc+=p;pa+=p*v;rc+=q;ra+=q*v;tr.querySelector('[data-o=p]').textContent=p?f(p*v):'';tr.querySelector('[data-o=r]').textContent=q?f(q*v):'';const d=q-p,el=tr.querySelector('.df');el.innerHTML=anyR&&(p||q)?(d===0?'<span class="pos">✔</span>':'<span class="neg">'+(d>0?'+':'')+d+'장</span>'):''});
    $('#dnPc').textContent=pc+'장';$('#dnPa').textContent=f(pa);$('#dnRc').textContent=rc+'장';$('#dnRa').textContent=f(ra);const d=ra-pa;$('#dnD').innerHTML=anyR?(d===0?'<span class="pos">일치</span>':'<span class="neg">'+(d>0?'+':'')+f(d)+'</span>'):'';
    const tg=num($('#dnT').value);$('#dnSum').innerHTML=(tg?'<span>목표 <b>'+f(tg)+'</b> '+c+(pa?' · 계획 '+(pa===tg?'<b class="pos">일치</b>':'<b class="neg">'+(pa>tg?'+':'')+f(pa-tg)+'</b>'):'')+'</span>':'')+(ra?'<span>받은 금액 <b>'+f(ra)+'</b> '+c+(r?' ≈ '+won(ra*r):'')+'</span>':'')};
  const save=(k,v,n)=>put('prefs/denom/'+c+'/'+k+'/'+v,n||null,true);
  card.querySelectorAll('[data-dn]').forEach(inp=>inp.oninput=()=>{save(inp.dataset.dn,inp.closest('tr').dataset.den,Math.max(0,Math.floor(num(inp.value))));calc()});
  const setT=v=>{const el=$('#dnT');el.value=v?Number(v).toLocaleString('ko-KR'):'';put('prefs/denom/'+c+'/tg',v||null,true);calc()};
  card.querySelectorAll('[data-dnq]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=+b.dataset.dnq;setT(a?num($('#dnT').value)+a:0)});
  $('#dnT').oninput=e=>{const el=e.target,raw=el.value.replace(/[^0-9]/g,'');el.value=raw?Number(raw).toLocaleString('ko-KR'):'';put('prefs/denom/'+c+'/tg',raw?+raw:null,true);calc()};
  card.querySelectorAll('[data-dnact]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.dnact;
    if(a==='reset'){put('prefs/denom/'+c,null,true);render();return}
    if(a==='copy'){const P=get().p||{};put('prefs/denom/'+c+'/r',Object.assign({},P),true);render();return}
    if(a==='auto'||a==='semi'){const tg=num($('#dnT').value);if(!tg){toast('환전할 금액을 먼저 넣으세요');return}const rare=DEN_RARE[c]||[];
      let lock={},lockSum=0;if(a==='semi'){card.querySelectorAll('tbody tr').forEach(tr=>{const v=+tr.dataset.den,n=Math.floor(num(tr.querySelector('[data-dn=p]').value));if(n>0){lock[v]=n;lockSum+=n*v}});if(!lockSum){toast('원하는 지폐 몇 종류에 계획 매수를 먼저 넣으세요');return}}
      const remain=tg-lockSum;if(remain<0){toast('직접 넣은 매수 합계가 환전 금액보다 '+f(-remain)+' '+c+' 많습니다');return}
      const sd=ds.filter(v=>rare.indexOf(v)<0&&!(v in lock)),res=denSplit(remain,sd),P=Object.assign({},lock);Object.keys(res.P).forEach(k=>P[k]=(P[k]||0)+res.P[k]);
      if(res.left>0)toast('지폐로 나눌 수 없는 '+f(res.left)+' '+c+'는 동전 또는 카드로 준비하세요');else toast(a==='semi'?'직접 넣은 '+Object.keys(lock).length+'종류는 그대로 두고 나머지를 배분했습니다':'자동 배분했습니다');
      put('prefs/denom/'+c+'/p',P,true);render()}});
  calc();
}
function viewFx(){
  const f=cache.fx&&cache.fx.v,focus=S.prefs.fxFocus||[];if(!ui.fxCur)ui.fxCur=focus[0]||'JPY';
  const order=focus.concat(FX_LIST.filter(c=>focus.indexOf(c)<0));
  const row=c=>{const r=f&&f.rates[c],u=fxUnit(c),dl=fxDelta(c),fo=focus.indexOf(c)>=0;return '<div class="fxb'+(fo?' fo':'')+(c===ui.fxCur?' sel':'')+'" data-act="fxPick" data-v="'+c+'"><div class="t"><b>'+FX_NAME[c]+'</b><span>'+c+(u>1?' '+u:'')+'</span><button class="star '+(fo?'on':'')+'" data-act="fxStar" data-v="'+c+'" aria-label="관심 통화">★</button></div><div class="vl">'+(r?(r*u).toLocaleString('ko-KR',{maximumFractionDigits:2}):'-')+'<small>원</small></div><div class="dl">'+(dl?'1주 '+dl.replace(/class="up"/,'class="neg"').replace(/class="dn"/,'class="pos"'):'&nbsp;')+'</div><div class="spk" id="spk-'+c+'"></div></div>'};
  let h='<div class="card"><h3>주요국 환율 <span class="note">'+(f?'기준 '+dtStr(f.upd):'불러오는 중')+' · 원 기준 · 그래프는 1년 흐름</span><button class="btn ghost sm" data-act="fxRefresh" style="margin-left:auto">새로고침</button></h3><div class="fxg">'+order.map(row).join('')+'</div><div class="note" style="margin-top:6px">★ 관심 통화는 맨 위와 상단 티커에 먼저 표시됩니다. 칸을 누르면 아래에 큰 추이 그래프가 나옵니다.</div></div>';
  h+='<div class="card"><div class="fxch"><h3>'+FX_NAME[ui.fxCur]+' '+ui.fxCur+' 추이 <span class="note">원/'+fxUnit(ui.fxCur)+ui.fxCur+'</span></h3><div class="seg">'+[[30,'1개월'],[90,'3개월'],[180,'6개월'],[365,'1년'],[1095,'3년'],[1825,'5년']].map(x=>'<button class="'+(x[0]===ui.fxDays?'on':'')+'" data-act="fxDays" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div><div id="fxChart" class="note">불러오는 중…</div></div>';
  const qk=c=>{const r=liveRate(c)||0;return r>500?[10,50,100,500]:r>50?[100,500,1000,5000]:r>1?[1000,5000,10000,50000]:[100000,500000,1000000,5000000]};
  h+='<div class="card"><h3>환율 계산기 <select class="inp" id="cvC" style="max-width:150px;margin-left:auto;padding:4px 8px">'+FX_LIST.map(c=>'<option value="'+c+'"'+(c===ui.fxCur?' selected':'')+'>'+FX_NAME[c]+' '+c+'</option>').join('')+'</select></h3><div class="cv2"><div class="cvp"><div class="cvl">원화 → <span class="cvc">'+ui.fxCur+'</span></div><div class="cvi"><input class="inp" id="cvK" type="text" inputmode="decimal" value="10,000"><span>원</span><span class="eq">=</span><span class="cvo" id="cvKo">-</span></div><div class="chips"><button class="fc rs" data-cvk="0">초기화</button>'+[10000,50000,100000,1000000].map(v=>'<button class="fc" data-cvk="'+v+'">+'+(v>=10000?v/10000+'만':v)+'</button>').join('')+'</div></div><div class="cvp"><div class="cvl"><span class="cvc">'+ui.fxCur+'</span> → 원화</div><div class="cvi"><input class="inp" id="cvF" type="text" inputmode="decimal" value="'+qk(ui.fxCur)[2].toLocaleString('ko-KR')+'"><span class="cvc">'+ui.fxCur+'</span><span class="eq">=</span><span class="cvo" id="cvFo">-</span></div><div class="chips" id="cvFq"><button class="fc rs" data-cvf="0">초기화</button>'+qk(ui.fxCur).map(v=>'<button class="fc" data-cvf="'+v+'">+'+(v>=10000?(v/10000).toLocaleString('ko-KR')+'만':v.toLocaleString('ko-KR'))+'</button>').join('')+'</div></div></div><div class="note" style="margin-top:6px" id="cvR2"></div></div>';
  const ci=CUR_INFO[ui.fxCur];if(ci)h+='<div class="card cinfo"><h3>💵 '+FX_NAME[ui.fxCur]+' '+ui.fxCur+' 화폐 종류</h3><div class="ci2"><div><b>지폐</b><div class="nrow">'+denList(ui.fxCur).map((v,i)=>noteSvg(v,i)).join('')+'</div><span>'+ci.b+'</span></div><div><b>동전</b><span>'+ci.c+'</span></div></div><ul>'+ci.t.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="note">2026년 기준 일반 정보입니다. 지폐 그림은 금액 구분용 아이콘이며 실제 지폐 색·도안과 다릅니다. 신권 발행·수수료는 바뀔 수 있으니 출국 전 확인하세요.</div></div>'+denomCard(ui.fxCur);
  h+='<div class="note">현재 환율: open.er-api.com(하루 1회 갱신 근사치) · 추이: Frankfurter(유럽중앙은행 고시). MOP 추이는 HKD 고정환율(100:103.2)로 환산, TWD·VND 추이 미제공. 장중 시세는 <a href="https://finance.naver.com/marketindex/" target="_blank" rel="noopener">네이버 환율</a>에서 확인하세요.</div>';
  return h;
}
function chartHover(box,pts,w,h,cur){
  if(!box||!pts||pts.length<2)return;const svg=box.querySelector('svg'),vs=pts.map(x=>x[1]),mn=Math.min(...vs),mx=Math.max(...vs),rg=(mx-mn)||1,pl=44,pr=8,pt=10,pb=22,last=vs[vs.length-1];
  const hi=vs.indexOf(mx),V=box.querySelector('.chv'),D=box.querySelector('.chd'),T=box.querySelector('.cht'),f=v=>v.toLocaleString('ko-KR',{maximumFractionDigits:2});
  const diff=(a,b)=>{const d=a-b,pc=d/b*100;return '<b class="'+(d>0?'neg':d<0?'pos':'')+'">'+(d>0?'+':'')+f(d)+'원 ('+(d>0?'+':'')+pc.toFixed(2)+'%)</b>'};
  const show=e=>{const r=svg.getBoundingClientRect(),sx=r.width/w,x=(e.clientX-r.left)/sx;let i=Math.round((x-pl)/(w-pl-pr)*(pts.length-1));i=Math.max(0,Math.min(pts.length-1,i));
    const px=(pl+(w-pl-pr)*i/(pts.length-1))*sx,py=(pt+(h-pt-pb)*(1-(vs[i]-mn)/rg))*(r.height/h);
    V.style.cssText='display:block;left:'+px+'px;top:'+(pt*r.height/h)+'px;height:'+((h-pt-pb)*r.height/h)+'px';D.style.cssText='display:block;left:'+px+'px;top:'+py+'px';
    T.innerHTML='<div class="d">'+pts[i][0]+'</div><div class="v">'+f(vs[i])+'원</div><div>현재보다 '+diff(vs[i],last)+'</div><div>기간 고점('+pts[hi][0].slice(2)+')보다 '+diff(vs[i],mx)+'</div>';
    T.style.display='block';const tw=T.offsetWidth;T.style.left=Math.max(0,Math.min(r.width-tw,px+(px>r.width/2?-tw-12:12)))+'px';T.style.top=Math.max(0,py-40)+'px'};
  const hide=()=>{V.style.display=D.style.display=T.style.display='none'};
  box.addEventListener('pointermove',show);box.addEventListener('pointerdown',show);box.addEventListener('pointerleave',hide);
}
function sparkSvg(p){if(!p||p.length<2)return '';const vs=p.map(x=>x[1]),mn=Math.min(...vs),mx=Math.max(...vs),rg=(mx-mn)||1,w=120,h=30,st=Math.max(1,Math.floor(p.length/60));const q=p.filter((x,i)=>i%st===0||i===p.length-1);const d=q.map((x,i)=>(i?'L':'M')+(w*i/(q.length-1)).toFixed(1)+' '+(2+(h-4)*(1-(x[1]-mn)/rg)).toFixed(1)).join(' ');const col=vs[vs.length-1]>=vs[0]?'#dc2626':'#2563eb',ch=(vs[vs.length-1]-vs[0])/vs[0]*100;return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><i class="'+(ch>=0?'neg':'pos')+'">'+(ch>=0?'+':'')+ch.toFixed(1)+'%</i>'}
function mountFx(){
  FX_LIST.forEach(c=>{const el=$('#spk-'+c);if(el)fxSeries(c,365).then(p=>{const e=$('#spk-'+c);if(e)e.innerHTML=sparkSvg(p)}).catch(()=>{const e=$('#spk-'+c);if(e)e.innerHTML='<span class="note">-</span>'})});
  const ch=$('#fxChart');
  if(ch)fxSeries(ui.fxCur,ui.fxDays).then(pts=>{const u=fxUnit(ui.fxCur),p=pts.map(x=>[x[0],x[1]*u]),a=p[0][1],b=p[p.length-1][1];const pp=p.length>500?p.filter((x,i)=>i%Math.ceil(p.length/500)===0||i===p.length-1):p,cw=Math.max(320,Math.min(1100,ch.clientWidth||640));ch.innerHTML='<div class="chw">'+lineChart(pp,cw,220)+'<div class="chv"></div><div class="chd"></div><div class="cht"></div></div>';chartHover(ch.querySelector('.chw'),pp,cw,220,ui.fxCur);const mxv=Math.max(...p.map(x=>x[1])),mnv=Math.min(...p.map(x=>x[1]));ch.insertAdjacentHTML('beforeend','<div class="srow" style="margin-top:6px"><span>기간 변동 <span class="note">고점 '+mxv.toLocaleString('ko-KR',{maximumFractionDigits:2})+' · 저점 '+mnv.toLocaleString('ko-KR',{maximumFractionDigits:2})+'</span></span><span class="'+(b>=a?'neg':'pos')+'">'+(b>=a?'▲ 원화 약세 ':'▼ 원화 강세 ')+((b-a)/a*100).toFixed(2)+'%</span></div><div class="note">그래프에 마우스를 올리거나 손가락으로 누르면 그 날짜의 환율과 차이가 나옵니다.</div>')}).catch(e=>{ch.textContent='추이를 불러오지 못했습니다: '+(e.message||'네트워크 오류')});
  const c=$('#cvC');if(c){const fmt=(v,d)=>v.toLocaleString('ko-KR',{maximumFractionDigits:d});const up=()=>{const cu=c.value,r=liveRate(cu),k=num($('#cvK').value),f=num($('#cvF').value);document.querySelectorAll('.cvc').forEach(e=>e.textContent=cu);$('#cvKo').innerHTML=r?'<b>'+fmt(k/r,2)+'</b> '+cu:'환율 없음';$('#cvFo').innerHTML=r?'<b>'+fmt(f*r,0)+'</b> 원':'환율 없음';$('#cvR2').textContent=r?'1 '+cu+' = '+fmt(r,4)+'원 · 1,000원 = '+fmt(1000/r,3)+' '+cu+' (근사치, 실제 환전·카드 결제는 수수료 별도)':''};
    const cm=el=>{const raw=el.value.replace(/[^0-9.]/g,''),pts=raw.split('.'),ip=pts[0].replace(/^0+(?=\d)/,''),fm=(ip?Number(ip).toLocaleString('ko-KR'):'')+(pts.length>1?'.'+pts.slice(1).join('').slice(0,2):'');if(el.value!==fm){const back=el.value.length-el.selectionStart;el.value=fm;const pos=Math.max(0,fm.length-back);el.setSelectionRange(pos,pos)}};
    $('#cvK').oninput=e=>{cm(e.target);up()};$('#cvF').oninput=e=>{cm(e.target);up()};const setv=(el,v)=>{el.value=v?Number(v).toLocaleString('ko-KR',{maximumFractionDigits:2}):'';up()};c.onchange=()=>{ui.fxCur=c.value;const v=$('#cvK').value;render();$('#cvK').value=v;$('#cvK').dispatchEvent(new Event('input'))};
    document.querySelectorAll('[data-cvk]').forEach(b=>b.onclick=e=>{e.stopPropagation();const el=$('#cvK'),a=+b.dataset.cvk;setv(el,a?num(el.value)+a:0)});document.querySelectorAll('[data-cvf]').forEach(b=>b.onclick=e=>{e.stopPropagation();const el=$('#cvF'),a=+b.dataset.cvf;setv(el,a?num(el.value)+a:0)});up()}
}

/* ---- 1회 적용 업데이트 패키지: patches.js 의 window.TC_PATCHES 를 대상 여행에 한 번만 반영 ---- */
const PATCH_BAK='tripcrew.patchbak.';
const patchList=()=>Array.isArray(window.TC_PATCHES)?window.TC_PATCHES:[];
function patchTarget(pt){return trips().filter(t=>{try{return pt.match(t)}catch(e){return false}}).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]||null}
function patchPending(){const g={};patchList().forEach(pt=>{if(pt.review)return;const t=patchTarget(pt);if(!t||(t.patches||{})[pt.id])return;(g[t.id]=g[t.id]||{t,L:[]}).L.push(pt)});return g}
function patchBanner(){let h='';const PG=patchPending(),bund=new Set();Object.values(PG).forEach(({t,L})=>{if(L.length<2)return;L.forEach(p=>bund.add(p.id));
  h+='<div class="card ptb"><h3>📦 업데이트 '+L.length+'건 한 번에 적용</h3><div class="note">대상 여행: <b>'+esc(t.name)+'</b> · 아직 적용하지 않은 업데이트를 순서대로 모두 반영합니다(앞의 것이 뒤의 것에 덮이면 마지막 내용이 남습니다)</div>'+L.map(pt=>'<details class="ptl"><summary><b>'+esc(pt.title)+'</b></summary><ul>'+pt.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>').join('')+'<div class="btns"><button class="btn" data-act="patchApplyAll" data-v="'+esc(t.id)+'">✅ '+L.length+'건 한 번에 적용하기</button><span class="note" style="align-self:center">적용 전 내용은 이 기기에 백업되어 한 번에 되돌릴 수 있습니다'+(db&&cfg.room?' · 부부 공유로 함께 반영됩니다':'')+'</span></div></div>'});
  patchList().forEach(pt=>{const t=patchTarget(pt);if(!t)return;const done=(t.patches||{})[pt.id];if(!done&&bund.has(pt.id))return;let bak=null;try{bak=JSON.parse(localStorage.getItem(PATCH_BAK+pt.id)||'null')}catch(e){}
  if(!done&&pt.review)h+='<div class="card ptb"><h3>📦 '+esc(pt.title)+'</h3><div class="note">대상 여행: <b>'+esc(t.name)+'</b></div><ul class="ptl">'+pt.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="btns"><button class="btn" data-act="patchReview" data-v="'+esc(pt.id)+'">🔍 바뀔 내용 보고 반영하기</button><span class="note" style="align-self:center">한 줄씩 보고 뺄 것은 체크를 풀 수 있습니다. 같은 예약·일정·장소는 앱이 자동으로 막고, 반영 뒤 AI 부탁하기 화면에서 되돌릴 수 있습니다</span></div></div>';
  else if(!done)h+='<div class="card ptb"><h3>📦 '+esc(pt.title)+'</h3><div class="note">대상 여행: <b>'+esc(t.name)+'</b></div><ul class="ptl">'+pt.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="btns"><button class="btn" data-act="patchApply" data-v="'+esc(pt.id)+'">✅ 한 번에 적용하기</button><span class="note" style="align-self:center">적용 전 내용은 이 기기에 백업되어 되돌릴 수 있습니다'+(db&&cfg.room?' · 부부 공유로 함께 반영됩니다':'')+'</span></div></div>';
  else if(bak&&bak.tid===t.id&&Date.now()-bak.at<3*864e5&&!ui['ptHide_'+pt.id])h+='<div class="notebox ok ptd">✅ '+esc(pt.title)+(bak.all&&bak.all.length>1?' 외 '+(bak.all.length-1)+'건':'')+' 적용 완료 ('+esc(new Date(done).toLocaleString('ko-KR'))+') <button class="btn ghost sm" data-act="patchUndo" data-v="'+esc(pt.id)+'">↩ 적용 전으로 되돌리기</button><button class="btn ghost sm" data-act="patchHide" data-v="'+esc(pt.id)+'">닫기</button></div>'});return h}
function patchApplyAll(tid){const t0=trips().find(x=>x.id===tid);if(!t0)return toast('대상 여행을 찾지 못했습니다');const pre=clean(t0);let t2=clean(t0),done=[],last='',msgs=[];
  const H={lnMatch,foldAI,aiLinkCards,clean,uid,lst,_nk,lnCore,num,durShow,parseDur,today};
  for(let pass=0;pass<5;pass++){let any=false;for(const pt of patchList()){if(pt.review)continue;t2.patches=t2.patches||{};if(t2.patches[pt.id])continue;let ok=false;try{ok=pt.match(t2)}catch(e){}if(!ok)continue;
    try{const m=pt.apply(t2,H);if(m)msgs.push(m)}catch(e){console.error(e);return toast('적용 중 오류('+pt.title+'): '+e.message+' — 아무것도 바뀌지 않았습니다')}t2.patches=Object.assign({},t2.patches,{[pt.id]:Date.now()});done.push(pt.id);last=pt.id;any=true}if(!any)break}
  if(!done.length)return toast('적용할 업데이트가 없습니다');
  try{localStorage.setItem(PATCH_BAK+last,JSON.stringify({tid,at:Date.now(),trip:pre,all:done}))}catch(e){if(!confirm('백업 저장 공간이 부족합니다. 백업 없이 적용할까요?'))return}
  put('trips/'+tid,t2,true);cfg.cur=tid;saveCfg();render();toast('업데이트 '+done.length+'건 적용했습니다')}
function patchApply(id){const pt=patchList().find(x=>x.id===id),t=pt&&patchTarget(pt);if(!t)return toast('대상 여행을 찾지 못했습니다');
  try{localStorage.setItem(PATCH_BAK+id,JSON.stringify({tid:t.id,at:Date.now(),trip:clean(t)}))}catch(e){if(!confirm('백업 저장 공간이 부족합니다. 백업 없이 적용할까요?'))return}
  const t2=clean(t);let msg='';try{msg=pt.apply(t2,{lnMatch,foldAI,aiLinkCards,clean,uid,lst,_nk,lnCore,num,durShow,parseDur,today})||''}catch(e){console.error(e);return toast('적용 중 오류: '+e.message)}
  t2.patches=Object.assign({},t2.patches,{[id]:Date.now()});put('trips/'+t.id,t2,true);cfg.cur=t.id;saveCfg();render();toast('적용했습니다 '+msg)}
/* ---- 고정 바로가기: 누르면 새 창(새 탭)으로 열림 ---- */
const APP_BASE=((document.currentScript&&document.currentScript.src)||location.href).replace(/[^/]*$/,'');
const PIN_LINKS=[{name:'후쿠오카·유후인 가족여행 일정',ic:'🗾',url:APP_BASE+'board/fukuoka-plan.html',rx:/후쿠오카|유후인/},{name:'후쿠오카·유후인 숙소·온천 비교',ic:'♨️',url:APP_BASE+'board/fukuoka-stay.html',rx:/후쿠오카|유후인/},{name:'유명산 자연휴양림 가족여행 웹보드',ic:'🌲',url:IS_DALA?APP_BASE+'board/yumyeongsan.html':'https://claude.ai/artifact/8aNWbrYawfgfPb5Gi9w7am',live:IS_DALA,rx:/유명산/}];
/* 함께 편집하는 웹보드: 이 기기의 방 연결 정보를 # 뒤에 붙여 열어 준다(# 뒤는 서버로 전송되지 않음) */
const boardTok=()=>{const m=/^https:\/\/([a-z0-9-]+)-default-rtdb\.(?:([a-z0-9-]+)\.firebasedatabase\.app|firebaseio\.com)\/*$/.exec((cfg.fb&&cfg.fb.databaseURL)||'');return m&&cfg.room?'#b='+m[1]+'.'+(m[2]||'us')+'.'+cfg.room:''};
const pinA=(l,c)=>'<a class="'+(c||'fc pin')+'" href="'+esc(l.url+(l.live?boardTok():''))+'" target="_blank" rel="noopener" title="새 창으로 열기">'+l.ic+' '+esc(l.name)+' ↗</a>';
const pinFor=t=>PIN_LINKS.filter(l=>l.rx&&l.rx.test(String((t&&t.dest)||'')+' '+String((t&&t.name)||'')));
/* ---- 자료함 ---- */
function viewDocs(){
  const ds=Object.values(S.docs).sort((a,b)=>(a.ts||0)-(b.ts||0)),cur=S.docs[ui.doc]||ds[0];
  let h='<h2 class="pt">📂 자료함 <small>여행 계획 HTML을 올려 앱 안에서 봅니다</small></h2><div class="chips wrap">'+PIN_LINKS.map(l=>pinA(l)).join('')+ds.map(d=>'<button class="fc '+(cur&&d.id===cur.id?'on':'')+'" data-act="docPick" data-v="'+d.id+'">'+esc(d.name)+'</button>').join('')+'<button class="fc" data-act="docUp">＋ HTML 업로드</button><button class="fc" data-act="docUrl">＋ 링크 추가</button></div>';
  if(!cur)return h+'<div class="empty">아직 자료가 없습니다.<br>마일리지 계획안 등 HTML 파일을 올리면 이 화면에서 바로 볼 수 있고, 부부 공유가 켜져 있으면 함께 보입니다.<br><br><button class="btn" data-act="docUp">HTML 업로드</button></div>';
  h+='<div class="btns" style="margin:0 0 8px"><button class="btn ghost sm" data-act="docFull" data-v="'+cur.id+'">새 창으로 크게 보기</button><button class="btn ghost sm" data-act="docRen" data-v="'+cur.id+'">이름 변경</button><button class="btn danger sm" data-act="docDel" data-v="'+cur.id+'">삭제</button><span class="note" style="align-self:center">'+(cur.html?Math.round(cur.html.length/1024)+'KB · ':'')+dtStr(cur.ts)+'</span></div>';
  return h+(cur.html?'<iframe class="docv" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" id="docv"></iframe>':'<iframe class="docv" src="'+esc(cur.url)+'" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>');
}


/* ================= 간편P모드 화면 ================= */
function nextActions(only){
  const out=[],td=today();
  (only?[only]:upcoming().slice(0,3)).forEach(t=>{
    lst(t,'todos').filter(x=>!x.done).forEach(x=>out.push({d:x.due||'9999',t,txt:x.title,act:'tglT',k:'todos',id:x.id}));
    lst(t,'res').filter(r=>r.status==='예약필요').forEach(r=>out.push({d:r.date?addDays(r.date,-30):'9998',t,txt:r.title+' 예약',act:'openRes',id:r.id}));
    const dl=t.start?diffDays(td,t.start):999;
    if(dl<=14&&t.pkInit){const n=packList(t).filter(x=>x.st.inc&&!x.st.packed).length;if(n)out.push({d:addDays(t.start,-2),t,txt:'짐 싸기 ('+n+'개 남음)',act:'goPack'})}
    if(dl<=30&&t.cur&&t.cur!=='KRW'&&!lst(t,'fxb').length)out.push({d:addDays(t.start,-7),t,txt:t.cur+' 환전·트래블카드 충전',act:'goMoney'});
  });
  return out.sort((a,b)=>a.d.localeCompare(b.d));
}
function homeCta(){return '<div class="homecta"><b title="정해진 게 없어도 AI가 후보부터 일정·예산까지 잡아 줍니다">✨ 새 여행</b><span class="btns"><button class="btn sm" data-act="ntAI">AI로 계획 세우기</button><button class="btn ghost sm" data-act="ntManual">직접 만들기</button></span></div>'}
function sampleBanner(){const ss=Object.values(S.trips||{}).filter(t=>t.sample),n=ss.length;if(!n)return'';if(cfg.sampleTip)return '<button class="smpmini" data-act="showSampleTip">👀 샘플 '+n+'개 관리 ▸</button>';return '<div class="smpb"><b title="둘러보기용 샘플입니다. 필요한 것만 남기고 ✕로 지우세요.">👀 샘플</b>'+ss.map(t=>'<span class="smpc"><i style="background:'+tColor(t)+'"></i>'+esc(t.name)+'<button data-act="delOneSample" data-v="'+t.id+'" aria-label="'+esc(t.name)+' 샘플 지우기">✕</button></span>').join('')+'<span class="smpa">'+(n>1?'<button data-act="delSample">모두 지우기</button>':'')+'<button data-act="hideSampleTip">접기 ▴</button></span></div>'}
/* ================= v0.5.0 단계형 메뉴: 오늘·정리·단계 ================= */
function tripStage(t){const st=tripStatus(t);if(st.kind==='on')return['여행 중','on'];if(st.kind==='post')return['다녀옴','post'];const s=t.stages||{};if(s.prep)return['출발 대기','prep'];if(s.plan)return['준비 중','prep'];return['계획 중','plan']}
const stageChip=t=>{const s=tripStage(t);return '<span class="stg stg-'+s[1]+'">'+s[0]+'</span>'};
function todayDate(t){const td=today();if(t.start&&td>=t.start&&td<=t.end)return td;return ui.tday&&t.start&&ui.tday>=t.start&&ui.tday<=t.end?ui.tday:(t.start||td)}
function viewToday(t){
  const live=t.start&&today()>=t.start&&today()<=t.end,d=live&&!ui.tday?today():todayDate(t),ds=tripDays(t);
  const plan=planV(t).filter(p=>p.date===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  const res=lst(t,'res').filter(r=>r.status!=='취소'&&(r.date===d||r.end===d));
  const now=new Date().toTimeString().slice(0,5),nextI=live&&d===today()?plan.findIndex(p=>(p.time||'99')>=now):-1;
  const ex=lst(t,'exp').filter(e=>e.date===d),spent=ex.reduce((a,e)=>a+expKrw(t,e),0),b=budgetSum(t);
  const nd=addDays(d,1),tom=planV(t).filter(p=>p.date===nd).sort((a,c)=>(a.time||'99').localeCompare(c.time||'99')).slice(0,4);
  let h=(live?'':'<div class="note" style="margin-bottom:8px">여행 전이라 미리보기로 보여드려요. 여행 기간에는 이 화면이 자동으로 오늘 날짜를 보여줍니다.</div>');
  h+='<div class="chips">'+ds.map((x,i)=>'<button class="fc '+(x===d?'on':'')+'" data-act="tday" data-v="'+x+'">'+(i+1)+'일차 '+md(x)+'</button>').join('')+'</div>';
  h+='<div class="grid4" style="margin-bottom:12px"><div class="kv"><div class="k">오늘 쓴 돈</div><div class="v">'+won(spent)+'</div></div><div class="kv"><div class="k">남은 예산</div><div class="v '+(b.left<0?'neg':'pos')+'">'+won(b.left)+'</div></div></div>';
  h+='<div class="btns" style="margin-bottom:12px"><button class="btn" data-act="todayExp">💸 지출 기록</button><button class="btn ghost" data-act="goRate">💱 환율</button><button class="btn ghost" data-act="goSub" data-m="go" data-v="guide">🗣️ 회화·가이드</button></div>';
  h+='<div class="card"><h3>🗓️ '+md(d)+' 일정</h3>'+(res.length?res.map(r=>'<div class="row"><span class="chip warn">'+esc(r.type)+'</span><div class="grow" data-act="edit" data-k="res" data-id="'+r.id+'" style="cursor:pointer"><div class="ti">'+esc(r.title)+'</div><div class="sub">'+(r.date===d?(r.time||'')+' 시작':'종료·반납')+(r.conf?' · 예약번호 '+esc(r.conf):'')+'</div></div></div>').join(''):'')+
    (plan.length?plan.map((p,i)=>'<div class="row tdy'+(i===nextI?' nx':'')+'"><span class="tm">'+esc(p.time||'')+'</span><div class="grow" data-act="edit" data-k="plan" data-id="'+p.id+'" style="cursor:pointer"><div class="ti">'+(i===nextI?'<span class="chip ok">다음</span> ':'')+esc(p.title)+(p.pick?' <span class="chip ok">⭐ PICK</span>':'')+'</div>'+(p.chk?'<div class="sub">✔ '+esc(p.chk)+'</div>':'')+'</div>'+(p.place?'<a class="btn ghost sm" target="_blank" rel="noopener" href="'+esc(placeLink(t,p))+'">길찾기</a>':'')+'<button class="btn ghost sm" data-act="expFor" data-id="'+p.id+'">지출</button></div>').join(''):'<div class="note">이 날 일정이 없어요. 계획 → 일정에서 추가하세요.</div>')+'</div>';
  if(ex.length)h+='<div class="card"><h3>💸 '+md(d)+' 지출</h3>'+ex.sort((a,c)=>(c.ts||0)-(a.ts||0)).map(expRow(t)).join('')+'</div>';
  h+='<div class="card"><h3>➡️ 내일 '+md(nd)+'</h3>'+(tom.length?tom.map(p=>'<div class="sub" style="padding:3px 0">'+esc(p.time||'')+' '+esc(p.title)+'</div>').join(''):'<div class="note">내일 일정이 없거나 마지막 날이에요.</div>')+'</div>';
  return h;
}
function viewShare(t){
  const nt=lst(t,'notes').length,b=budgetSum(t);
  return '<div class="card"><h3>📤 가이드북·공유</h3><div class="note" style="margin-bottom:8px">일정·예약·예산·가볼곳·할 일·준비물·회화를 HTML 파일 하나로 만들어 보관하거나 카톡·메일로 보냅니다. 받은 사람은 자기 여행크루로 복사할 수도 있습니다.</div><div class="btns"><button class="btn" data-act="shareSheet">📤 HTML로 만들기·공유</button></div></div>'+
    '<div class="card"><h3>📊 한눈에</h3><div class="grid4"><div class="kv"><div class="k">예산</div><div class="v">'+won(b.budget)+'</div></div><div class="kv"><div class="k">쓴 돈</div><div class="v">'+won(b.spent)+'</div></div><div class="kv"><div class="k">차이</div><div class="v '+(b.left<0?'neg':'pos')+'">'+won(b.left)+'</div></div><div class="kv"><div class="k">여행 노트</div><div class="v">'+nt+'개</div></div></div><div class="btns" style="margin-top:8px"><button class="btn ghost sm" data-act="goSub" data-m="go" data-v="guide">노트 쓰기·보기</button></div></div>';
}
function homeStageCards(){
  const ts=trips();let h='';
  const on=ts.find(t=>tripStage(t)[1]==='on');
  if(on){const d=today(),pl=lst(on,'plan').filter(p=>p.date===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')),now=new Date().toTimeString().slice(0,5),nx=pl.find(p=>(p.time||'99')>=now);
    h+='<div class="card stc" style="--tc:'+tColor(on)+'"><h3>✈️ 여행 중 · '+esc(on.name)+' <span class="note">'+tripStatus(on).txt+'</span></h3><div class="sub">'+(nx?'다음: '+esc(nx.time||'')+' '+esc(nx.title):'오늘 남은 일정이 없어요')+'</div><div class="btns" style="margin-top:8px"><button class="btn" data-act="goToday" data-v="'+on.id+'">오늘 화면 열기</button><button class="btn ghost" data-act="todayExp" data-t="'+on.id+'">💸 지출 기록</button></div></div>'}
  const post=ts.filter(t=>tripStage(t)[1]==='post'&&diffDays(t.end,today())<=30);
  post.forEach(t=>{h+='<div class="card stc" style="--tc:'+tColor(t)+'"><h3>📒 '+esc(t.name)+' 다녀오셨네요</h3><div class="sub">예산 대비 지출을 확인하고 노트·가이드북으로 정리해 보세요.</div><div class="btns" style="margin-top:8px"><button class="btn" data-act="goReview" data-v="'+t.id+'">여행 정리하기</button></div></div>'});
  return h;
}
function startScreen(){return '<div class="start"><div class="st-h">'+PLANE+'<div><b>여행크루 J&amp;P</b><span>어디 갈지부터 다녀온 뒤 정리까지</span></div></div><button class="stb ai" data-act="ntAI"><span>✨</span><b>어디 갈지 정하기</b><small>인원·기간·스타일만 고르면 AI가 후보와 일정·예산까지</small></button><button class="stb" data-act="ntManual"><span>✏️</span><b>이미 정했어요</b><small>여행지와 날짜를 바로 입력</small></button>'+(IS_DALA?'<button class="stb" data-act="importJson"><span>📥</span><b>백업 파일 가져오기</b><small>다른 기기에서 내보낸 JSON</small></button>':'<button class="stb" data-act="loadSample"><span>👀</span><b>샘플 둘러보기</b><small>제주·도쿄·이탈리아 예시</small></button>')+'</div>'}
function tripEditSheet(){
  const ts=trips(),tr=Object.values(S.trash||{}).sort((a,b)=>(b.delAt||0)-(a.delAt||0)),tab=ui.teTab==='trash'?'trash':'list';
  let h='<div class="tetab"><button class="'+(tab==='list'?'on':'')+'" data-act="teTab" data-v="list">여행 목록 '+ts.length+'</button><button class="'+(tab==='trash'?'on':'')+'" data-act="teTab" data-v="trash">🗑 휴지통 '+tr.length+'</button></div>';
  if(tab==='list'){
    h+='<div class="note" style="margin-bottom:6px">이름을 누르면 바꿀 수 있습니다. ▲▼로 순서를 바꾸고, 🗑를 누르면 휴지통으로 옮겨집니다(언제든 복구 가능).</div>'+(ts.length?ts.map((t,i)=>'<div class="ter"><i style="background:'+tColor(t)+'"></i><div class="grow"><button class="tnm" data-act="tripRename" data-v="'+t.id+'">'+esc(t.name)+'</button>'+(t.sample?' <em class="smpt2">샘플</em>':'')+'<div class="sub">'+(t.start?md(t.start)+' ~ '+md(t.end):'날짜 미정')+' · '+tripStage(t)[0]+'</div></div><button class="btn ghost sm" data-act="tripMove" data-v="'+t.id+'" data-d="-1"'+(i===0?' disabled':'')+' aria-label="위로">▲</button><button class="btn ghost sm" data-act="tripMove" data-v="'+t.id+'" data-d="1"'+(i===ts.length-1?' disabled':'')+' aria-label="아래로">▼</button><button class="btn ghost sm" data-act="tripDel" data-v="'+t.id+'" aria-label="휴지통으로">🗑</button></div>').join(''):'<div class="empty">여행이 없습니다</div>')+'<div class="btns" style="margin-top:10px"><button class="btn ghost" data-act="tripOrdReset">출발 날짜순으로 되돌리기</button>'+(ts.length>1?'<button class="btn ghost" data-act="tripMerge">🔗 여행 합치기</button>':'')+'<button class="btn" data-act="closeModal">완료</button></div>';
  }else{
    h+='<div class="note" style="margin-bottom:6px">휴지통의 여행은 홈·메뉴에 보이지 않습니다. ↩ 복구로 되살리거나, 비우기로 완전히 지울 수 있습니다. <b>휴지통에 넣은 지 90일이 지나면 자동으로 완전히 삭제됩니다.</b></div>'+(tr.length?tr.map(t=>'<div class="ter"><i style="background:'+tColor(t)+'"></i><div class="grow"><b>'+esc(t.name)+'</b><div class="sub">'+(t.start?md(t.start)+' ~ '+md(t.end)+' · ':'')+'삭제 '+new Date(t.delAt||0).toLocaleDateString('ko-KR')+' · '+Math.max(0,90-Math.floor((Date.now()-(t.delAt||0))/864e5))+'일 후 자동 삭제</div></div><button class="btn ghost sm" data-act="trashRestore" data-v="'+t.id+'">↩ 복구</button><button class="btn ghost sm" data-act="trashDel" data-v="'+t.id+'" style="color:var(--bad)" aria-label="완전 삭제">✕</button></div>').join(''):'<div class="empty">휴지통이 비어 있습니다</div>')+'<div class="btns" style="margin-top:10px">'+(tr.length?'<button class="btn danger" data-act="trashEmpty">휴지통 비우기</button>':'')+'<button class="btn" data-act="closeModal">완료</button></div>';
  }
  openSheet('✏️ 여행 편집',h);
}
function viewHomeP(){
  const t=T();
  let h='';
  h+=sampleBanner()+homeStageCards()+homeCta();
  if(!t&&IS_DALA)return h+noTrip();
  if(!t)return h+'<div class="empty">🧳<br>아직 여행이 없어요. 위의 <b>AI로 계획 세우기</b>로 시작해 보세요.<br><br><button class="btn ghost sm" data-act="loadSample">샘플 3개 여행 둘러보기</button></div>';
  h+='<div class="cols c3 hgrid">'+trips().map(x=>{const b=budgetSum(x),st=tripStatus(x),todo=lst(x,'todos'),need=lst(x,'res').filter(r=>r.status==='예약필요').length,on=x.id===t.id;
    return '<div class="card hero'+(on?' sel':'')+'" style="--tc:'+tColor(x)+'" data-act="homeCard" data-v="'+x.id+'"><span class="dd">'+st.txt+'</span><div class="sm">'+scopeB(x)+stageChip(x)+' '+esc(x.dest||'')+'</div><div class="big">'+esc(x.name)+(x.sample?'<em class="smpt">샘플</em>':'')+'</div><div class="sm">'+(x.start?md(x.start)+' ~ '+md(x.end)+' · '+(nDays(x)-1)+'박 '+nDays(x)+'일':'')+'</div><div class="sm" style="margin-top:8px">남은 예산 '+man(b.left)+' · 할 일 '+todo.filter(y=>y.done).length+'/'+todo.length+(need?' · 예약 필요 '+need+'건':'')+'</div><button class="hgo" data-act="openTrip" data-v="'+x.id+'">들어가기 ›</button></div>'}).join('')+'</div><div class="hnote"><span class="note">카드를 누르면 아래가 그 여행으로 바뀌고, 한 번 더 누르면 들어갑니다.</span><span style="display:flex;gap:6px">'+(trips().length>1?'<button class="btn ghost sm" data-act="goMyCmp">📊 내 여행 비교</button>':'')+'<button class="tedit" data-act="tripEdit">✏️ 여행 편집</button></span></div>';
  const acts=nextActions(t).slice(0,3);
  h+='<div class="card"><h3>✅ 지금 할 일 <span class="note">'+esc(t.name)+'</span></h3>'+(acts.length?acts.map(a=>'<div class="row"><button class="cb" data-act="'+a.act+'" data-t="'+a.t.id+'" data-k="'+(a.k||'')+'" data-id="'+(a.id||'')+'" data-f="done">✓</button><div class="grow"><div class="ti">'+esc(a.txt)+'</div><div class="sub">'+esc(a.t.name)+(a.d<'9990'?' · '+md(a.d)+' '+dday(a.d):'')+'</div></div></div>').join(''):'<div class="note">급한 일이 없어요. 여유롭게!</div>')+'</div>';
  h+='<div class="qgrid" style="grid-template-columns:repeat(4,1fr)"><button data-act="quickExp">💸<b>지출 기록</b></button><button data-act="goSch">🗓️<b>일정 보기</b></button><button data-act="goPack">🎒<b>준비 체크</b></button><button data-act="askOpen" data-v="all">🤖<b>부탁하기</b></button></div>';
  const f=cache.fx&&cache.fx.v,c=(t.cur&&t.cur!=='KRW')?t.cur:(S.prefs.fxFocus||[])[0];
  if(c&&f&&f.rates[c])h+='<div class="note" style="margin-top:10px">💱 '+FX_NAME[c]+' '+c+(fxUnit(c)>1?' '+fxUnit(c):'')+' = <b style="color:var(--tx)">'+(f.rates[c]*fxUnit(c)).toLocaleString('ko-KR',{maximumFractionDigits:2})+'원</b></div>';
  return h;
}
function viewQuick(t){
  const b=budgetSum(t),hasCat=budTot(t.bud)>0;
  let h='<div class="card"><div class="grid4"><div class="kv"><div class="k">예산</div><div class="v">'+won(b.budget)+'</div></div><div class="kv"><div class="k">쓴 돈</div><div class="v">'+won(b.spent)+'</div></div><div class="kv"><div class="k">예약 예정</div><div class="v">'+won(b.pending)+'</div></div><div class="kv"><div class="k">남은 돈</div><div class="v '+(b.left<0?'neg':'pos')+'">'+won(b.left)+'</div></div></div><div style="margin-top:10px">'+prog(b.spent+b.pending,b.budget,b.spent+b.pending>b.budget)+'</div>'+(hasCat?'<div class="note" style="margin-top:6px">분류별 예산 합계로 표시합니다. 분류별 수정은 꼼꼼J모드에서.</div>':'<div style="display:flex;gap:6px;margin-top:10px"><input class="inp" id="qBud" type="number" inputmode="numeric" placeholder="총예산(원)" value="'+esc(t.budget||'')+'"><button class="btn" data-act="qBudSave">저장</button></div>')+'</div>';
  h+='<div class="card"><h3>💸 바로 기록 <span class="note">분류를 누르고 금액만 넣으세요</span></h3><div class="qgrid">'+[['식비','🍜'],['교통','🚕'],['입장·체험','🎟️'],['쇼핑','🛍️'],['숙박','🏨'],['기타','💳']].map(c=>'<button data-act="qExp" data-v="'+c[0]+'">'+c[1]+'<b>'+c[0]+'</b></button>').join('')+'</div></div>';
  const ex=lst(t,'exp').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,12);
  h+='<div class="card"><h3>최근 지출</h3>'+(ex.length?ex.map(expRow(t)).join(''):'<div class="note">아직 없어요</div>')+'</div>';
  h+='<details class="card"><summary><b>어디에 얼마가 드는지 보기</b></summary>'+budSw(t)+'</details><button class="pask" data-act="askOpen" data-v="exp">🤖 지출 기록이나 예산을 AI에게 부탁하기</button>';
  return h;
}
function viewPrepEasy(){
  const ts=trips();if(!ts.length)return noTrip();
  const t=S.trips[ui.packTrip]||T();ui.packTrip=t.id;
  let h=ui.menu==='prep'?'':('<div class="tripbar">'+ts.map(x=>'<button class="'+(x.id===t.id?'on':'')+'" data-act="packTrip" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+'</button>').join('')+'</div>');
  const tg=todoGroups(t),tn=lst(t,'todos').length;
  h+='<div class="card tdp1"><h3>📝 할 일 <span class="note">'+tg.done.length+'/'+tn+'</span></h3>'+['now','week','later','trip','none'].map(k=>todoGrp(t,k,tg[k])).join('')+todoDone(t,tg.done)+'<div class="addrow" style="margin-top:6px"><input class="inp" placeholder="＋ 할 일 추가 후 Enter" data-todoadd="'+t.id+'"></div></div>';
  if(!t.pkInit){h+='<div class="card"><h3>🎒 짐</h3><div class="note" style="margin-bottom:8px">준비물 목록을 골라서 시작하세요</div><div class="btns"><button class="btn" data-act="pkStart" data-v="해외|all">해외 + 물놀이</button><button class="btn" data-act="pkStart" data-v="해외|nowater">해외</button><button class="btn ghost" data-act="pkStart" data-v="국내|all">국내 + 물놀이</button><button class="btn ghost" data-act="pkStart" data-v="국내|nowater">국내</button></div></div>';return h}
  const items=packList(t).filter(x=>x.st.inc),n=items.filter(x=>x.st.packed).length;
  h+='<div class="card"><h3>🎒 짐 <span class="note">'+n+'/'+items.length+' · 누르면 챙김</span></h3>'+prog(n,items.length)+'<div style="height:8px"></div>';
  const cats=[];items.forEach(x=>{const k=x.i.cat;if(cats.indexOf(k)<0)cats.push(k)});
  h+=cats.map(c=>'<div class="pk-e"><b>'+c+'</b><div class="chips wrap">'+items.filter(x=>x.i.cat===c).map(x=>'<button class="fc pkp '+(x.st.packed?'on':'')+'" data-act="pk" data-id="'+x.i.id+'" data-f="packed">'+(x.st.packed?'✓ ':'')+esc(x.i.name)+'</button>').join('')+'</div></div>').join('');
  h+='<div class="addrow" style="margin-top:6px"><input class="inp" placeholder="＋ 이번 여행 짐 추가 후 Enter" data-padd="공통|기타"></div><div class="note" style="margin-top:6px">세부 체크는 꼼꼼J모드에서 합니다.</div></div>';
  return h;
}

/* ================= 🤖 AI에게 부탁하기 (모든 단계 공통) =================
   1) 지금 여행에 들어 있는 모든 정보가 배경으로 자동으로 들어가고, 사용자는 바라는 것만 적는다.
   2) AI는 '바꿀 것 목록'(changes)만 돌려준다 → 지금 값과 나란히 비교하고 고른 것만 반영한다.
   3) 반영 전에 사본으로 미리 계산해, 새로 생기는 어긋남(이동 시간·예약·날짜·숙소·예산)을 알려 준다. 반영 뒤에는 한 번에 되돌릴 수 있다.
   예약번호·링크·담당자 이름은 프롬프트에 넣지 않는다. */
const AK={
  plan:{ic:'🗓️',l:'일정',k:'plan',f:{date:'날짜',time:'시작',etime:'종료',title:'내용',place:'장소',dur:'소요',cost:'비용',cat:'비용 분류',chk:'확인할 것',memo:'메모',pick:'오늘의 핵심'}},
  place:{ic:'📍',l:'장소',k:'places',f:{name:'이름',q:'지도 검색어',addr:'주소',type:'유형',area:'지역',cost:'예상 비용',fee:'요금',hours:'영업·휴무',opNote:'여행 기간 운영',dur:'소요',needRes:'예약 필요',kids:'아이 정보',tip:'꿀팁',memo:'메모',url:'홈페이지',status:'상태',links:'링크',photos:'사진',lat:'위치',lng:'위치'}},
  res:{ic:'🔖',l:'예약',k:'res',f:{type:'종류',title:'예약명',date:'날짜',time:'시간',end:'종료일',endTime:'종료 시간',cost:'금액',cur:'통화',status:'상태',memo:'메모'}},
  todo:{ic:'✅',l:'할 일',k:'todos',f:{title:'할 일',due:'기한',memo:'메모'}},
  pack:{ic:'🎒',l:'준비물',k:'pkx',f:{name:'이름',cat:'분류'}},
  shop:{ic:'🛍️',l:'쇼핑',k:'shop',f:{name:'물건',where:'살 곳',price:'예상 가격',memo:'메모'}},
  budget:{ic:'💰',l:'예산',f:{}},
  save:{ic:'🏦',l:'저축 계획',f:{goal:'목표 금액',monthly:'월 저축액',due:'목표일'}},
  fx:{ic:'💱',l:'환전 계획',f:{need:'필요 외화',cashPct:'현금 비율(%)',target:'목표 환율'}},
  exp:{ic:'💸',l:'지출 기록',k:'exp',f:{date:'날짜',title:'내용',amount:'금액',cur:'통화',cat:'분류',method:'결제수단',memo:'메모'}},
  phrase:{ic:'🗣️',l:'회화',k:'phrases',f:{sit:'상황',ko:'한국어',local:'현지어',pron:'발음'}},
  alt:{ic:'🧭',l:'일정 안',f:{name:'이름',why:'특징'}},
  trip:{ic:'✈️',l:'여행 기간',f:{start:'시작일',end:'종료일'}}};
/* 단계별 중점과 예시 */
const ASK={
  all:{t:'이 여행',fo:'부탁한 내용에 따라 일정·장소·예약·준비·예산 중 필요한 곳만 바꾸세요.',ex:['둘째 날을 더 여유롭게 바꿔 줘','비 올 때 대신 갈 곳을 알려 줘','지금 일정에서 빠졌거나 무리한 곳을 찾아 고쳐 줘']},
  ov:{t:'여행 전체',fo:'여행 전체를 훑어보고 앞뒤가 맞지 않는 곳, 빠진 준비, 무리한 일정을 찾으세요.',ex:['전체를 점검해서 빠진 것과 무리한 곳을 알려 줘','출발 전까지 할 일을 순서대로 정리해 줘']},
  place:{t:'장소 모으기',fo:'장소 카드(what:"place")를 새로 찾거나 채우는 단계입니다. 이미 있는 장소와 같은 곳은 새로 만들지 말고 기존 id를 고치세요. 🔒 표시 칸은 우리가 직접 고친 값이니 그대로 두세요. 일정은 부탁하지 않았으면 건드리지 마세요.',ex:['아이들과 갈 만한 실내 체험 5곳 찾아 줘','지금 일정의 숙소 근처 저녁 식당 5곳 찾아 줘','장소 카드의 빈 칸을 확인해서 채우고 바뀐 정보를 고쳐 줘']},
  alt:{t:'일정 비교·선택',fo:'여러 일정 안을 견주어 장단점을 설명하거나, 안을 고치거나, 새 안(what:"alt")을 만드는 단계입니다. 확정 일정이 아닌 안을 고칠 때는 plan 변경에 "alt":"그 안의 id"를 넣으세요. 견줄 때는 이동 시간·비용·아이 체력·날씨 변수를 기준으로 answer에 정리하세요.',ex:['각 안의 장단점을 비교하고 우리 가족에 맞는 안을 추천해 줘','이동이 적은 새 안을 하나 만들어 줘','이대로 다닐 수 있는지 소요·이동·휴무를 검토해 줘']},
  sch:{t:'확정 일정 편집',fo:'확정 일정(what:"plan")을 고치는 단계입니다. 한 곳을 바꾸면 같은 날 앞뒤 시간까지 함께 맞추세요.',ex:['둘째 날 점심을 아이가 먹기 쉬운 곳으로 바꿔 줘','이동 시간이 모자란 곳을 고쳐 줘','마지막 날을 여유롭게 조정해 줘']},
  bud:{t:'예산',fo:'분류별 예산(what:"budget")과 일정·예약 비용이 현실적인지 따지는 단계입니다. 근거를 why에 적으세요.',ex:['빠진 비용이 있는지 점검해 줘','식비를 현지 물가에 맞게 다시 잡아 줘','총예산을 30만 원 줄일 방법을 찾아 줘']},
  save:{t:'저축 계획',fo:'여행 비용을 언제까지 얼마씩 모을지(what:"save") 정하는 단계입니다. 예약금처럼 먼저 나가는 돈의 시기도 고려하세요.',ex:['결제 시기를 고려해 월 저축액을 정해 줘','출발 두 달 전까지 모으는 계획으로 바꿔 줘']},
  res:{t:'예약',fo:'예약(what:"res")을 빠짐없이 챙기는 단계입니다. 예약 개시일과 마감, 취소 조건을 확인하고 기한이 있는 것은 할 일(what:"todo")로도 넣으세요.',ex:['일정을 보고 예약해야 할 것을 빠짐없이 정리해 줘','예약을 언제부터 할 수 있는지 확인해서 할 일로 넣어 줘']},
  todo:{t:'할 일',fo:'출발 전 할 일(what:"todo")을 기한과 함께 정리하는 단계입니다. 이미 있는 할 일과 겹치지 않게 하세요.',ex:['출발 전에 해야 할 일을 기한과 함께 정리해 줘','아이 동반이라 더 챙겨야 할 일을 알려 줘']},
  chk:{t:'준비물',fo:'일정·날씨·아이 나이에 맞는 준비물(what:"pack")을 챙기는 단계입니다. 이미 있는 것은 빼고 빠진 것만 추가하세요.',ex:['일정과 날씨를 보고 빠진 준비물을 추가해 줘','필요 없는 준비물을 빼 줘']},
  shop:{t:'쇼핑',fo:'살 것(what:"shop")을 일정에서 들르는 곳 기준으로 정리하는 단계입니다.',ex:['선물로 살 만한 것을 가격과 파는 곳까지 추천해 줘','아이들이 좋아할 간식을 골라 줘']},
  fx:{t:'환전',fo:'필요한 외화와 현금·카드 비율(what:"fx")을 정하는 단계입니다.',ex:['현금이 얼마나 필요한지 일정 기준으로 계산해 줘']},
  today:{t:'오늘 일정',fo:'여행 중입니다. 지금 시각 이후의 일정만 다루고, 짧고 바로 쓸 수 있게 답하세요.',ex:['비가 와요. 오늘 오후를 실내로 바꿔 줘','한 시간 늦어졌어. 남은 일정을 다시 맞춰 줘']},
  exp:{t:'지출',fo:'말한 지출을 기록(what:"exp")으로 바꾸거나 지출을 분석하는 단계입니다. 금액은 쓴 통화 그대로 적으세요.',ex:['점심 4,800엔 카드, 택시 2,100엔 현금 기록해 줘','남은 예산으로 하루에 얼마씩 쓸 수 있는지 알려 줘']},
  guide:{t:'회화·가이드',fo:'일정에서 실제로 쓸 회화(what:"phrase")와 현지 안내를 챙기는 단계입니다.',ex:['우리 일정에서 쓸 회화 8개를 만들어 줘','아이가 아플 때 쓸 표현을 추가해 줘']},
  cmp:{t:'예산과 지출',fo:'예산과 실제 지출의 차이를 설명하는 단계입니다.',ex:['예산보다 많이 쓴 곳과 이유를 정리해 줘']}};
const askScope=s=>ASK[s]?s:({easy:'all',quick:'exp',stat:'cmp',mycmp:'cmp',share:'cmp',master:'chk'})[s]||'all';
const akMask=s=>String(s||'').replace(/\n/g,' ').replace(/[\d-]{9,}/g,m=>/^\d{4}-\d{2}-\d{2}$/.test(m)?m:'(번호 생략)').trim();
const akJ=a=>a.filter(Boolean).join(' | ');
const akPlanLn=x=>'- [id:'+x.id+'] '+(x.time||'--:--')+(x.etime?'~'+x.etime:'')+' '+akJ([x.title,x.place&&'장소:'+x.place,parseDur(x.dur)&&'소요:'+durShow(x.dur),num(x.cost)&&'비용:'+Math.round(num(x.cost))+'원('+(x.cat||'기타')+')',x.chk&&'확인할 것:'+x.chk,x.memo&&'메모:'+akMask(x.memo)]);
function akDaysTxt(t,L){const ds=tripDays(t),S2=a=>a.sort((x,y)=>(x.time||'99').localeCompare(y.time||'99'));return ds.map((d,i)=>'D'+(i+1)+' '+d+' '+md(d).replace(/^[^(]*/,'')+(HOL[d]?' '+HOL[d]:'')+'\n'+(S2(L.filter(x=>x.date===d)).map(akPlanLn).join('\n')||'- (비어 있음)')).join('\n')+(L.some(x=>ds.indexOf(x.date)<0)?'\n(날짜 밖)\n'+L.filter(x=>ds.indexOf(x.date)<0).map(x=>akPlanLn(x)+' | 날짜:'+(x.date||'미정')).join('\n'):'')}
/* '확인 필요'·'검증 불가' 같은 말만 있는 값은 빈 칸으로 본다(칸 값으로 저장하지 않음) */
const AK_UNV_RX=/^\s*[(\[（]?\s*(확인\s*(이\s*)?(필요|불가|못\s*함|못\s*했음|안\s*됨)|검증\s*불가|미확인|정보\s*없음|알\s*수\s*없음|모름|unknown|n\/?a|tbd|-|—)\s*[)\]）]?\s*[.。]?\s*$/i;
const akUnv=v=>typeof v==='string'&&(AK_UNV_RX.test(v)||(v.length<40&&/^\s*(확인\s*필요|검증\s*불가|확인\s*못\s*함|미확인)\s*[(（]/.test(v)));
const AK_LIM=10,akTryKey=t=>KP+'akTry_'+t.id;
function akTried(t){try{return JSON.parse(localStorage.getItem(akTryKey(t))||'{}')}catch(e){return{}}}
function akTryMark(t,ids){const o=akTried(t),now=Date.now();ids.forEach(i=>o[i]=now);try{localStorage.setItem(akTryKey(t),JSON.stringify(o))}catch(e){}}
const akBlank=c=>FIX_FIELDS.filter(f=>['links','q','needRes'].indexOf(f[0])<0).filter(([k])=>{const v=fixVal(c,k);return !v||akUnv(v)}).length;
/* 앱에서 바로 받을 때 한 번에 다룰 장소 카드: 일정에 있는 곳 → 빈 칸 많은 곳, 최근 3일 안에 맡긴 카드는 뒤로 */
function akPickCards(t,L,use,lim){const tr=akTried(t),now=Date.now(),old=i=>tr[i]&&now-tr[i]<3*864e5?1:0;return L.slice().sort((a,b)=>old(a.id)-old(b.id)||(use.has(b.id)?1:0)-(use.has(a.id)?1:0)||akBlank(b)-akBlank(a)).slice(0,lim)}
/* 배경정보: 여행에 들어 있는 것을 전부 담는다(단계에 따라 자세한 정도만 다름) */
function askCtx(t,sc,o){o=o||{};const b=budgetSum(t),bud=t.bud||{},es=estByCat(t),lv=altLive(t),out=[],sec=(h,x)=>{if(x&&String(x).trim())out.push('['+h+']\n'+x)};
  const hm=homeLoc(),n=members(t).length;
  sec('여행','이름: '+(t.name||'')+'\n목적지: '+(t.dest||'')+'\n기간: '+(t.start?t.start+' ~ '+t.end+' ('+nDays(t)+'일, '+SEASON(+t.start.slice(5,7))+')':'미정')+'\n가족 구성: '+(t.party||(IS_DALA||!n?'어른 2, 아이 2(초등)':n+'명'))+'\n현지 통화: '+(t.cur||'KRW')+(tripRate(t)&&ovs(t)?' (1'+t.cur+' ≈ '+(Math.round(tripRate(t)*100)/100)+'원)':'')+(hm&&hm.q?'\n출발지: '+String(hm.q).split(/\s+/).slice(0,2).join(' '):'')+(t.concept?'\n컨셉: '+t.concept:'')+(t.miles?'\n항공·마일리지: '+akMask(t.miles):'')+(t.wxnote?'\n날씨 메모: '+t.wxnote:'')+'\n오늘: '+today()+' ('+tripStatus(t).txt+')');
  sec('예약 — 🔒는 이미 확정되어 바꿀 수 없음',lst(t,'res').filter(r=>r.status!=='취소').sort((x,y)=>((x.date||'')+(x.time||'')).localeCompare((y.date||'')+(y.time||''))).map(r=>'- [id:'+r.id+'] '+(r.status==='예약완료'?'🔒 ':'')+akJ([r.type+' '+akMask(r.title),(r.date||'날짜 미정')+(r.time?' '+r.time:'')+(r.end||r.endTime?' ~ '+(r.end||'')+(r.endTime?' '+r.endTime:''):''),r.status,num(r.cost)&&num(r.cost)+' '+(r.cur||'KRW')+(r.paid?'(결제함)':''),r.memo&&'메모:'+akMask(r.memo)])).join('\n'));
  sec('확정 일정'+(lv?' — '+t.alts[lv].name:''),t.start?akDaysTxt(t,planV(t)):'');
  if(t.start){const D=tbDays(t,tbLive(t));sec('앱이 계산한 이동 시간(어림값)',D.map(o=>'D'+(o.i+1)+' '+o.legs.map((l,k)=>l&&o.st[k].name+'→'+o.st[k+1].name+' '+l.how+' 약 '+l.m+'분'+(l.free<0?' ⚠'+-l.free+'분 모자람':'')).filter(Boolean).join(', ')).filter(x=>x.length>4).join('\n'))}
  const al=lst(t,'alts').filter(a=>a.id!=='bk'&&a.id!==lv).sort((x,y)=>num(x.ord)-num(y.ord));
  sec('다른 일정 안(확정 아님)',al.map(a=>{const L=lst(a,'items');const V=L.map(x=>pv(t,x,L)).filter(x=>!x.opt);return '■ [alt id:'+a.id+'] '+a.name+(a.why?' — '+a.why:'')+' · 일정 비용 '+Math.round(sum(V.map(x=>num(x.cost))))+'원\n'+(sc==='alt'?akDaysTxt(t,V):tripDays(t).map((d,i)=>'D'+(i+1)+': '+V.filter(x=>x.date===d).sort((x,y)=>(x.time||'99').localeCompare(y.time||'99')).map(x=>x.title).join(' → ')).join('\n'))}).join('\n'));
  const use=new Set(lst(t,'plan').map(x=>(x.from||'').replace('place:','')));
  const PL=lst(t,'places').filter(c=>c.status!=='제외'),pk=sc==='place'&&o.lim&&PL.length>o.lim?akPickCards(t,PL,use,o.lim):null,pks=pk&&new Set(pk.map(c=>c.id));o.picked=pk?pk.map(c=>c.id):null;
  const pfv=(c,k)=>{let v=fixVal(c,k).replace(/\n/g,' / ');if(!v||akUnv(v))return '(빈 칸)';if(k==='cost')v=num(c.cost).toLocaleString('ko-KR')+(c.cur&&c.cur!=='KRW'?' '+c.cur:'원')+' (가족 전체)';return v};
  sec(pk?'장소 카드 — 이번에 다룰 '+pk.length+'장 (나머지 '+(PL.length-pk.length)+'장은 다음 차례)':'장소 카드',PL.filter(c=>!pks||pks.has(c.id)).map(c=>{const ue=c.userEd||{};return '- [id:'+c.id+'] '+c.name+(c.q&&c.q!==c.name?' ('+c.q+')':'')+' | '+akJ([c.type,c.area,use.has(c.id)?'일정에 있음':'후보']
    .concat(sc==='place'?FIX_FIELDS.filter(f=>['links','q'].indexOf(f[0])<0).map(([k,l])=>(ue[k]?'🔒':'')+l+':'+pfv(c,k)):[num(c.cost)&&'비용:'+num(c.cost)+(c.cur||'KRW'),c.hours&&'영업:'+String(c.hours).replace(/\n/g,' '),c.opNote&&'여행 기간:'+String(c.opNote).replace(/\n/g,' '),c.dur&&'소요:'+durShow(c.dur),c.kids&&'아이:'+String(c.kids).replace(/\n/g,' ').slice(0,80),c.needRes&&'예약 필요']))}).join('\n'));
  if(pk)sec('그 밖의 장소 카드 — 이번에는 고치지 말고, 같은 곳을 새로 만들지도 마세요',PL.filter(c=>!pks.has(c.id)).map(c=>c.name).join(', '));
  const no=lst(t,'places').filter(c=>c.status==='제외').map(c=>c.name);sec('제외한 곳 — 다시 추천하지 않기',no.join(', '));
  sec('예산(원)',CATS.filter(c=>num(bud[c])||es[c]).map(c=>'- '+c+': 예산 '+num(bud[c])+' / 일정·예약 예상 '+Math.round(es[c]||0)).join('\n')+'\n합계 예산 '+Math.round(b.budget)+' (최초 '+Math.round(b.budget0)+') · 쓴 돈 '+Math.round(b.spent)+' · 남은 돈 '+Math.round(b.left));
  const ex=lst(t,'exp').sort((x,y)=>(x.date||'').localeCompare(y.date||''));sec('지출 기록',ex.slice(-60).map(e=>'- [id:'+e.id+'] '+akJ([e.date,e.title||e.cat,num(e.amount)+' '+(e.cur||'KRW'),e.cat])).join('\n'));
  const sv=t.save||{},dp=sum(lst(t,'deps').map(d=>num(d.amt)));if(dp||Object.keys(sv).length||sc==='save')sec('저축','목표 '+(num(sv.goal)||Math.round(b.budget))+'원 · 모은 돈 '+dp+'원 · 목표일 '+(sv.due||'미정')+' · 월 '+(num(sv.monthly)||'미정'));
  sec('할 일',lst(t,'todos').map(x=>'- '+(x.auto?'(예약·일정에서 자동) ':'[id:'+x.id+'] ')+(x.done?'✔ ':'')+x.title+(x.due?' | 기한 '+x.due:'')+(x.memo&&!x.auto?' | '+akMask(x.memo):'')).join('\n'));
  if(t.pkInit){const pk=packList(t).filter(x=>x.st.inc);sec('준비물(챙기기로 한 것)',sc==='chk'||sc==='all'?pk.map(x=>'[id:'+x.i.id+']'+x.i.name).join(', '):pk.map(x=>x.i.name).join(', '))}
  sec('살 것',lst(t,'shop').map(x=>'- [id:'+x.id+'] '+(x.done?'✔ ':'')+akJ([x.name,x.where,x.price])).join('\n'));
  if(ovs(t)){const f=t.fxp||{},a=sum(lst(t,'fxb').map(x=>num(x.amt)));if(sc==='fx'||a||Object.keys(f).length)sec('환전','필요 '+(num(f.need)||Math.round(fxNeed(t).local))+' '+t.cur+' · 현금 비율 '+(f.cashPct||CASH_PCT[t.cur]||30)+'% · 환전한 돈 '+a+' '+t.cur)}
  if(sc==='guide')sec('이미 있는 회화',lst(t,'phrases').map(x=>x.ko).join(', '));
  return out.join('\n\n')}
const AK_PLACE_LN=()=>' · place 장소: name, q(지도 검색용 현지 정식 명칭), address, type('+PLACE_TYPES.join('|')+'), area, cost(가족 전체, 원), fee(요금 설명), hours, opNote(여행 기간 운영 여부), dur, needRes(true/false), kids, tip, memo, url, lat, lng, links([{"kind":"블로그|인스타|유튜브|예약|기타","u":""}]), photos([{"u":"이미지 주소","page":"출처","season":""}])';
const AK_OUT=sc=>'[출력 형식]\n설명은 모두 answer에 쓰고, 아래 모양의 JSON 하나만 코드블록으로 출력하세요. 바꿀 것이 없고 질문에 답만 하면 되면 changes를 []로 두세요.\n'+(sc==='place'?'{"answer":"무엇을 왜 바꿨는지, 확인하지 못한 것(한국어, 짧게)","changes":[{"what":"place","do":"edit","id":"위에 적힌 id","set":{"hours":"09:30~17:30"},"why":"이유 한 줄"}]}\n- do: add(새 장소, id는 "") | edit(고치기, set에는 바뀌는 칸만) | del(같은 곳을 가리키는 중복 카드 빼기. 일정에 있는 카드는 빼지 않음)\n- set에 쓸 수 있는 칸\n'+AK_PLACE_LN():'{"answer":"질문에 대한 답이나 무엇을 왜 바꿨는지(한국어, 짧게)","changes":[{"what":"plan","do":"edit","id":"위에 적힌 id","set":{"time":"11:30"},"why":"이유 한 줄"}]}\n- do: add(새로 넣기, id는 "") | edit(고치기, set에는 바뀌는 칸만) | del(빼기)\n- what별 set에 쓸 수 있는 칸\n'+
  ' · plan 일정: date, time(HH:MM), etime, title("활동 — 정식 명칭"), place, dur(분), cost(가족 전체, 원), cat('+CATS.join('|')+'), chk(미리 확인할 것), memo, pick(true면 그날의 핵심). 확정 일정이 아닌 다른 안이면 "alt":"안 id"를 what 옆에 추가\n'+
  AK_PLACE_LN()+'\n'+
  ' · res 예약: type('+RES_TYPES.join('|')+'), title, date, time, end, endTime, cost, cur, memo · todo 할 일: title, due, memo · pack 준비물: name, cat · shop 살 것: name, where, price, memo\n'+
  ' · budget 예산: set에 {"식비":300000}처럼 분류와 원 단위 금액 · save 저축: goal, monthly, due · fx 환전: need(외화), cashPct, target · exp 지출: date, title, amount, cur, cat, method · phrase 회화: sit, ko, local, pron\n'+
  ' · alt 새 일정 안: name, why, items([plan과 같은 칸의 전체 일정]) · trip 여행 기간: start, end');
function askPrompt(t,sc,req,o){o=o||{};const s=ASK[sc]||ASK.all;
  return (req?'아래 가족 여행에서 제가 부탁한 것만 처리해 주세요.\n\n[부탁 — '+s.t+']\n'+req:'아래는 우리 가족 여행의 지금 상태입니다. 부탁할 내용은 이어서 말할게요. 지금은 "무엇을 도와드릴까요?"라고만 답하고, 제 부탁을 들은 뒤 아래 형식으로 답해 주세요.')+'\n\n[이번 작업의 중점]\n'+s.fo+
  '\n\n=== 지금까지 정해진 모든 내용(배경정보) ===\n'+askCtx(t,sc,o)+'\n=== 배경정보 끝 ===\n\n[지킬 것]\n- 부탁과 관계없는 것은 바꾸지 마세요. 부탁이 애매하면 먼저 짧게 되물어 주세요.\n- 🔒 확정 예약(항공편 등)의 날짜와 시간은 고정입니다. 일정은 그 앞뒤로 맞추세요.\n- 전체가 어긋나지 않게 하세요. 하나를 바꾸면 그 때문에 함께 바뀌어야 하는 앞뒤 시간, 이동, 예약, 할 일도 같은 changes에 넣으세요. 이동 시간, 영업시간·휴무, 식사 시간, 매일 밤 숙소, 아이 체력을 확인하세요.\n- 새 장소를 일정에 넣을 때는 place add도 함께 넣고 이름을 똑같이 쓰세요. 장소 카드에 이미 있으면 그 이름을 쓰세요.\n- 일정·예약 비용이 바뀌어도 budget은 넣지 마세요. 앱이 차액을 계산합니다. 예산 자체를 바꿔 달라고 했을 때만 넣으세요.\n- 영업시간·요금·이동 시간은 웹 검색으로 확인하세요. 확인하지 못한 값은 추측해서 채우지 말고 set에서 빼세요. 칸 값으로 "확인 필요", "검증 불가" 같은 말만 넣지 말고, 확인하지 못한 것은 answer에 모아 적으세요. url·links·photos는 직접 열어 본 주소만 쓰세요.\n- 글은 한국어로 쓰세요. q와 address만 현지 표기를 씁니다.\n- 장소 이름에는 지도에 등록된 정식 명칭만 쓰고, 활동·인원·설명은 넣지 마세요.\n\n'+(sc==='place'?'\n[장소 단계에서 더 지킬 것]\n- (빈 칸)을 채우고, 이미 적힌 값이 지금 정보와 다르면 고치세요. 지금 값과 같으면 넣지 마세요.\n- 같은 곳을 가리키는 카드가 두 장이면 정보가 많은 카드나 일정에 있는 카드를 고치고, 다른 카드는 do:"del"로 빼세요.\n- 예상 비용(cost)은 우리 가족 전체를 원으로 바꾼 값입니다.\n- 다룰 카드가 많으면 일정에 있는 곳부터 처리하고, JSON은 반드시 끝까지 닫으세요.\n':'')+'\n'+AK_OUT(sc)}

/* ---- 받은 답 읽기 → 바꿀 것 목록 ---- */
const akT=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(v||'').trim());return m&&+m[1]<24&&+m[2]<60?m[1].padStart(2,'0')+':'+m[2]:''},akD=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||'').trim())?String(v).trim():'',akN=v=>{const s=String(v==null?'':v).replace(/[^\d.]/g,'');return s?num(s):''};
const akSame=(a,b)=>{const z=v=>v==null||v===false?'':typeof v==='object'?JSON.stringify(v):String(v).trim();return z(a)===z(b)};
function akRead(txt){txt=String(txt||'').trim();const cl=txt.replace(/```(json)?/gi,'');for(const f of [()=>JSON.parse(cl),()=>JSON.parse(/\{[\s\S]*\}/.exec(cl)[0]),()=>JSON.parse(/\[[\s\S]*\]/.exec(cl)[0])]){try{const o=f();if(o&&typeof o==='object')return Array.isArray(o)?{changes:o}:o}catch(e){}}return null}
function akFields(what,s){const r={};if(!s||typeof s!=='object')return r;
  if(what==='place'){const x=Object.assign({},s);if(x.addr&&!x.address)x.address=x.addr;const nm=x.name;const p=(bulkParse(JSON.stringify({places:[Object.assign({},x,{name:nm||'_'})]}))||[])[0]||{};if(!nm)delete p.name;if(!s.type)delete p.type;delete p.pri;delete p.phone;if(p.cur&&p.cost==null)delete p.cur;if(s.needRes===false)p.needRes=false;if(s.status==='제외'||s.status==='후보')p.status=s.status;return p}
  const D=['date','end','due','start'],TM=['time','etime','endTime'],NU=['cost','amount','goal','monthly','need','cashPct','target'];
  Object.keys(AK[what].f).forEach(k=>{if(s[k]==null)return;let v=s[k];if(D.indexOf(k)>=0){if(v!==''&&!akD(v))return;v=akD(v)}else if(TM.indexOf(k)>=0){if(v!==''&&!akT(v))return;v=akT(v)}else if(NU.indexOf(k)>=0)v=akN(v);else if(k==='pick')v=v===true||v==='true';else v=String(v).trim();r[k]=v});
  if(r.cat&&what!=='pack'&&CATS.indexOf(r.cat)<0)r.cat='기타';if(what==='res'){if(r.type&&RES_TYPES.indexOf(r.type)<0)r.type='기타';if(r.status&&['예약필요','취소'].indexOf(r.status)<0)delete r.status;if(r.cur&&!/^[A-Z]{3}$/.test(r.cur))r.cur='KRW'}
  return r}
/* 같은 예약·같은 일정이 두 번 잡히지 않게 */
const akFlt=s=>(/\b([A-Z0-9]{2})\s?(\d{2,4})\b/.exec(String(s||'').toUpperCase())||[]).slice(1).join('');
const akNm6=s=>_nk(lnCore(String(s||'').replace(/\([^)]*\)/g,''))).slice(0,6);
function akResDup(t,r,skip){if(!r||!r.date)return null;return lst(t,'res').find(x=>x.id!==skip&&x.status!=='취소'&&x.date===r.date&&(!r.type||!x.type||x.type===r.type)&&((r.type==='항공'||x.type==='항공')?akFlt(x.title)&&akFlt(x.title)===akFlt(r.title):akNm6(x.title)&&akNm6(x.title)===akNm6(r.title)||(r.card&&x.card===r.card)))}
function akPlanDup(L,r,skip){if(!r||!r.date)return null;const k=_nk(r.title||''),pl=_nk(r.place||''),m=toM(r.time);return L.find(x=>x.id!==skip&&x.date===r.date&&((k&&_nk(x.title||'')===k)||(pl&&_nk(x.place||'')===pl&&_nk(String(x.title||'').split(/\s+[—–-]\s+/)[0])===_nk(String(r.title||'').split(/\s+[—–-]\s+/)[0])))&&(m==null||toM(x.time)==null||Math.abs(toM(x.time)-m)<=60))}
function akOps(t,o){const ops=[],add=x=>{x.i=ops.length;if(x.on==null)x.on=!x.err;ops.push(x);return x},P=t.places||{},seenR=[],seenP=[];
  let L=Array.isArray(o.changes)?o.changes:[];if(!L.length&&Array.isArray(o.places))L=o.places.filter(Boolean).map(p=>p.id&&p.fields?{what:'place',do:'edit',id:p.id,set:p.fields,why:p.notes}:{what:'place',do:'add',set:p});
  L.forEach(c=>{if(!c||typeof c!=='object')return;const what=({places:'place',schedule:'plan',todos:'todo',reservation:'res',packing:'pack',phrases:'phrase'})[c.what]||c.what,K=AK[what];if(!K)return;let d=({update:'edit',delete:'del',remove:'del'})[c.do]||c.do||'edit';const why=String(c.why||''),s=c.set||{};
    if(what==='budget'){Object.keys(s).forEach(k=>{const v=akN(s[k]);if(CATS.indexOf(k)<0||v===''||v===num((t.bud||{})[k]))return;add({what,do:'edit',id:k,why,set:{v},cur:{v:num((t.bud||{})[k])},name:k})});return}
    const r=akFields(what,s);Object.keys(r).forEach(k=>{if(akUnv(r[k]))delete r[k]});
    if(what==='save'||what==='fx'||what==='trip'){const cur=what==='save'?t.save||{}:what==='fx'?t.fxp||{}:{start:t.start,end:t.end};Object.keys(r).forEach(k=>{if(akSame(cur[k],r[k])||r[k]==='')delete r[k]});if(!Object.keys(r).length)return;const bad=what==='trip'&&(r.start||t.start)>(r.end||t.end),fx=what==='trip'&&lst(t,'res').some(x=>x.status==='예약완료');return add({what,do:'edit',id:'',why,set:r,cur,name:K.l,err:bad?'종료일이 시작일보다 빠릅니다':'',on:!bad&&!fx,lock:fx?'확정된 예약이 있어 기본으로 빼 두었습니다':''})}
    if(what==='alt'){if(d!=='add')return;const its=(Array.isArray(s.items)?s.items:[]).map(x=>akFields('plan',x)).filter(x=>x.title&&x.date);its.forEach(x=>x.id='s'+uid());return add({what,do:'add',id:'a'+uid(),why,set:{name:r.name||'AI 안',why:r.why||why,items:its},name:r.name||'AI 안',err:its.length?'':'일정이 비어 있습니다'})}
    if(what==='pack'){if(d==='del'){const x=packList(t).find(x=>x.st.inc&&(x.i.id===c.id||x.i.name===r.name));return x&&add({what,do:'del',id:x.i.id,why,set:{},cur:x.i,name:x.i.name})}if(!r.name)return;const x=packList(t).find(x=>_nk(x.i.name)===_nk(r.name));if(x&&x.st.inc)return;return add({what,do:'add',id:x?x.i.id:'x'+uid(),have:!!x,why,set:r,name:r.name})}
    const alt=what==='plan'&&c.alt&&c.alt!==altLive(t)?(t.alts||{})[c.alt]:null;if(what==='plan'&&c.alt&&c.alt!==altLive(t)&&!alt)return add({what,do:d,id:'',why,set:r,name:r.title||'일정',err:'그 일정 안을 찾지 못했습니다'});
    const src=alt?alt.items||{}:t[K.k]||{};let cur=d==='add'?null:src[c.id];
    if(d!=='add'&&!cur)return add({what,do:d,id:'',why,set:r,name:r.title||r.name||'(이름 없음)',err:'지금은 없는 항목입니다'});
    if(what==='todo'&&cur&&cur.auto)return add({what,do:d,id:c.id,why,set:r,cur,name:cur.title,err:'예약·일정과 연결된 자동 할 일입니다. 예약이나 일정을 고치면 같이 바뀝니다'});
    if(what==='place'&&d==='add'){if(!r.name)return;const m=lnMatch(t,r.name,r.q)||lst(t,'places').find(x=>_nk(x.name)===_nk(r.name)||(r.addr&&/\d/.test(r.addr)&&_nk(x.addr||'')===_nk(r.addr)&&x.type===r.type));if(m){d='edit';cur=m;Object.keys(r).forEach(k=>{if(k==='name'||!akSame(m[k],'')&&m[k]!=null)delete r[k]});if(!Object.keys(r).length)return;c=Object.assign({},c,{id:m.id})}}
    if(d==='add'){const nm=r.title||r.name||r.ko;if(!nm)return;if(what==='plan'&&!r.date)return add({what,do:d,id:'',why,set:r,name:nm,err:'날짜가 없습니다'});if(what==='exp'&&!num(r.amount))return;if(what==='todo'&&lst(t,'todos').some(x=>_nk(x.title)===_nk(nm)))return;if(what==='shop'&&lst(t,'shop').some(x=>_nk(x.name)===_nk(nm)))return;
      if(what==='res'){const ex=akResDup(t,r);if(ex){if(ex.status==='예약완료')return add({what,do:d,id:'',why,set:r,name:nm,err:'이미 확정된 같은 예약이 있습니다: '+ex.title});const df={};Object.keys(r).forEach(k=>{if(k!=='status'&&k!=='title'&&k!=='type'&&!akSame(ex[k],r[k]))df[k]=r[k]});if(!Object.keys(df).length)return;return add({what,do:'edit',id:ex.id,why:(why?why+' · ':'')+'같은 예약이 이미 있어 새로 만들지 않고 그 예약을 고칩니다',set:df,cur:ex,name:ex.title})}
        if(akResDup({res:Object.fromEntries(seenR.map((x,i)=>['_'+i,Object.assign({id:'_'+i},x)]))},r))return add({what,do:d,id:'',why,set:r,name:nm,err:'같은 답 안에 같은 예약이 두 번 있습니다'});seenR.push(r)}
      if(what==='plan'){const L=alt?Object.values(alt.items||{}):planV(t),ex=akPlanDup(L,r);if(ex)return add({what,do:d,id:'',alt:alt&&alt.id,why,set:r,name:nm,err:'같은 날 같은 일정이 이미 있습니다: '+(ex.time||'')+' '+ex.title});const ex2=akPlanDup(seenP.filter(x=>x._a===(alt&&alt.id)),r);if(ex2)return add({what,do:d,id:'',alt:alt&&alt.id,why,set:r,name:nm,err:'같은 답 안에 같은 일정이 두 번 있습니다'});seenP.push(Object.assign({_a:alt&&alt.id,id:'_'+seenP.length},r))}
      return add({what,do:d,id:uid(),alt:alt&&alt.id,why,set:r,name:nm})}
    const lock=what==='res'&&cur.status==='예약완료'?'이미 확정한 예약입니다. 업체에서 바꾼 뒤에만 고르세요':'',nm=what==='plan'?itemTitle(t,cur):cur.title||cur.name||cur.ko||'';
    if(d==='del'&&what==='place'&&(lst(t,'plan').some(x=>x.from==='place:'+c.id)||lst(t,'res').some(x=>x.status!=='취소'&&x.card===c.id)||lst(t,'alts').some(a=>a.id!=='bk'&&lst(a,'items').some(x=>x.from==='place:'+c.id))))return add({what,do:d,id:c.id,why,set:{},cur,name:nm,lock:'일정이나 예약에 연결된 카드라 기본으로 빼 두었습니다',on:false});
    if(d==='del')return add({what,do:d,id:c.id,alt:alt&&alt.id,why,set:{},cur,name:nm,lock,on:!lock});
    const vis=what==='plan'?pv(t,cur,Object.values(src)):cur;Object.keys(r).forEach(k=>{if(k==='photos'||k==='links')return;if(akSame(vis[k],r[k])||(k==='dur'&&parseDur(vis.dur)===parseDur(r.dur))||(k==='cost'&&num(vis.cost)===num(r.cost)&&(what!=='place'||(vis.cur||'KRW')===(r.cur||'KRW'))))delete r[k]});if(what==='place'&&r.cost==null)delete r.cur;
    if(what==='place'&&r.links){const h=new Set((cur.links||[]).map(x=>x.u));r.links=r.links.filter(x=>!h.has(x.u));if(!r.links.length)delete r.links}
    const base={what,do:d,id:c.id,alt:alt&&alt.id,why,cur:vis,name:nm,lock,on:!lock};
    if(what==='place'){const ue=cur.userEd||{},lk={};Object.keys(r).forEach(k=>{if(ue[k]){lk[k]=r[k];delete r[k]}});if(Object.keys(r).filter(k=>k!=='cur').length)add(Object.assign({},base,{set:r}));if(Object.keys(lk).length)add(Object.assign({},base,{set:lk,lock:'직접 고쳐 둔 값입니다',on:false}));return}
    if(Object.keys(r).length)add(Object.assign(base,{set:r}))});
  return ops}

/* ---- 고른 것을 사본에 적용해 보고, 실제로 쓸 값(W)을 만든다 ---- */
function akBuild(t,ops,autoBud){const t2=clean(t),W=[],w=(p,v)=>{v=v===undefined||v===''?null:clean(v);W.push({p,v});const a=p.split('/');let o=t2;for(let i=0;i<a.length-1;i++){if(!o[a[i]]||typeof o[a[i]]!=='object')o[a[i]]={};o=o[a[i]]}if(v===null)delete o[a[a.length-1]];else o[a[a.length-1]]=v};
  const on=ops.filter(x=>x.on&&!x.err),of=k=>on.filter(x=>x.what===k),now=Date.now();let n=0;
  of('trip').forEach(x=>Object.keys(x.set).forEach(k=>w(k,x.set[k])));
  of('place').forEach(x=>{const r=Object.assign({},x.set);if(num(r.lat)&&geoOut(t,r)){delete r.lat;delete r.lng}
    if(x.do==='add')w('places/'+x.id,Object.assign({status:'후보'},r,{id:x.id,src:'AI 추천',ts:now+n++}));
    else if(x.do==='del')w('places/'+x.id+'/status','제외');
    else{const c=t.places[x.id];if(r.q&&!num(r.lat)&&r.q!==c.q){w('places/'+x.id+'/lat',null);w('places/'+x.id+'/lng',null)}Object.keys(r).forEach(k=>w('places/'+x.id+'/'+k,k==='links'?(c.links||[]).concat(r.links):k==='photos'?Object.assign({},c.photos||{},r.photos):r[k]))}});
  const link=r=>{const m=lnMatch(t2,r.title||'',r.place||'');return m&&m.status!=='제외'?'place:'+m.id:null};
  on.filter(x=>x.what==='alt').forEach(x=>{const it={};x.set.items.forEach((y,i)=>{const o=Object.assign({},y,{ts:now+i}),f=link(y);if(f){o.from=f;if(num(o.cost))o.costOwn=1}it[y.id]=o});w('alts/'+x.id,{id:x.id,name:x.set.name,why:x.set.why,ord:now+n++,items:it})});
  of('plan').forEach(x=>{const B=x.alt?'alts/'+x.alt+'/items/':'plan/',src=x.alt?t.alts[x.alt].items:t.plan||{},r=Object.assign({},x.set);
    if(x.do==='del'){if(!x.alt)w('planOut/'+x.id,Object.assign({},src[x.id],{outAt:now}));return w(B+x.id,null)}
    if(x.do==='add'){const f=link(r),o=Object.assign({},r,{id:x.id,ts:now+n++});if(f){o.from=f;if(num(o.cost))o.costOwn=1}Object.keys(o).forEach(k=>{if(o[k]===''||o[k]===false)delete o[k]});return w(B+x.id,o)}
    const c0=src[x.id],card=cardOf(t2,c0),core=r.title!=null&&/\s[—–-]\s/.test(r.title)?lnCore(r.title):'',isC=s=>{const a=_nk(s);return card&&(a===_nk(card.name)||a===_nk(card.q||''))};
    const mv=(r.place!=null&&!akSame(r.place,c0.place)&&!isC(r.place))||(core&&(card?!isC(core):core!==lnCore(c0.title)));
    if(mv){const f=link({title:r.title||r.place,place:r.place});if(f!==((card&&c0.from)||null)){['lat','lng','addr','url','photo','ovr','dur'].forEach(k=>{if(c0[k]!=null&&r[k]==null)w(B+x.id+'/'+k,null)});w(B+x.id+'/from',f);if(r.place==null&&c0.place)w(B+x.id+'/place',null);if(r.title==null){const a=String(itemTitle(t,c0)).split(/\s+[—–-]\s+/);r.title=(a.length>1?a[0]+' — ':'')+r.place}if(r.cost==null){w(B+x.id+'/cost',null);w(B+x.id+'/costOwn',null)}}}
    else if(card&&r.title!=null&&!core&&!isC(r.title))r.title=r.title+' — '+card.name;
    Object.keys(r).forEach(k=>w(B+x.id+'/'+k,r[k]===false?null:r[k]));if(r.cost!=null&&num(r.cost)&&(t2.plan&&!x.alt?cardOf(t2,t2.plan[x.id]):card))w(B+x.id+'/costOwn',1)});
  of('res').forEach(x=>{if(x.do==='del')return w('res/'+x.id+'/status','취소');if(x.do==='add'){const m=lnMatch(t2,x.set.title,'');return w('res/'+x.id,Object.assign({type:'기타',cur:'KRW'},x.set,{id:x.id,status:'예약필요',ts:now+n++},m&&x.set.type!=='항공'?{card:m.id}:{}))}/* 금액이 바뀌어도 같은 지출로 묶여 있던 일정과 두 번 세지 않게 */if(x.set.cost!=null)planV(t).filter(p=>t2.plan&&t2.plan[p.id]&&dupRes(t,p)===t.res[x.id]).forEach(p=>w('plan/'+p.id+'/dupOf',x.id));Object.keys(x.set).forEach(k=>w('res/'+x.id+'/'+k,x.set[k]))});
  [['todo','todos',{who:'공통'}],['shop','shop',{}],['phrase','phrases',{}]].forEach(([k,p,d])=>of(k).forEach(x=>{if(x.do==='del')w(p+'/'+x.id,null);else if(x.do==='add')w(p+'/'+x.id,Object.assign({},d,x.set,{id:x.id,ts:now+n++}));else Object.keys(x.set).forEach(f=>w(p+'/'+x.id+'/'+f,x.set[f]))}));
  of('exp').forEach(x=>{if(x.do==='del')w('exp/'+x.id,null);else if(x.do==='add'){const c=x.set.cur&&/^[A-Z]{3}$/.test(x.set.cur)?x.set.cur:'KRW';w('exp/'+x.id,Object.assign({date:todayDate(t),cat:'기타',method:'카드',payer:members(t)[0]||''},x.set,{cur:c,rate:c==='KRW'?null:tripRate(t)||null,id:x.id,ts:now+n++}))}else Object.keys(x.set).forEach(f=>w('exp/'+x.id+'/'+f,x.set[f]))});
  of('pack').forEach(x=>{if(x.do==='del')return w('pk/'+x.id+'/inc',false);if(!x.have)w('pkx/'+x.id,{id:x.id,scope:'공통',cat:(PACK_CATS['공통']||[]).indexOf(x.set.cat)>=0?x.set.cat:'기타',name:x.set.name,day:false,ord:9999});w('pk/'+x.id+'/inc',true);if(!t2.pkInit)w('pkInit',true)});
  of('save').forEach(x=>Object.keys(x.set).forEach(k=>w('save/'+k,x.set[k])));of('fx').forEach(x=>Object.keys(x.set).forEach(k=>w('fxp/'+k,x.set[k])));
  const bs=new Set();of('budget').forEach(x=>{bs.add(x.id);w('bud/'+x.id,x.set.v)});
  /* 비용이 바뀌면 예산도 그 차액만큼 같이 맞춘다 */
  const bd=[];if(budTot(t.bud)>0){const a=estByCat(t),b=estByCat(t2);CATS.forEach(c=>{const d=Math.round((b[c]||0)-(a[c]||0));if(!d||bs.has(c))return;const v=Math.max(0,num((t.bud||{})[c])+d);bd.push({c,a:num((t.bud||{})[c]),b:v});if(autoBud)w('bud/'+c,v)})}
  return{t2,W,bd,n:on.length}}
/* ---- 어긋남 검사: 반영 전후를 같은 기준으로 비교해 새로 생긴 것만 알린다 ---- */
function akIssues(t){const out={},ds=tripDays(t),ad=(k,m)=>out[k]=m;if(!ds.length)return out;const V=planV(t),dn=d=>'D'+(ds.indexOf(d)+1);
  V.forEach(x=>{if(x.date&&ds.indexOf(x.date)<0)ad('o'+x.id,'「'+x.title+'」 날짜('+md(x.date)+')가 여행 기간 밖입니다');const c=x._c;if(c&&c.opNote&&x.date&&/휴관|휴무|휴장|미개장/.test(c.opNote)&&String(c.opNote).indexOf(md(x.date).replace(/\(.\)/,''))>=0)ad('h'+c.id+x.date,dn(x.date)+' 「'+c.name+'」 휴무인지 확인하세요: '+String(c.opNote).slice(0,60))});
  tbDays(t,tbLive(t)).forEach(o=>o.legs.forEach((l,k)=>{if(l&&l.free<=-5)ad('m'+o.d+o.st[k].name+o.st[k+1].name,dn(o.d)+' '+o.st[k].name+' → '+o.st[k+1].name+' 이동 시간이 약 '+-l.free+'분 모자랍니다 ('+l.how+' 약 '+durTxt(l.m)+')')}));
  ds.forEach(d=>{const L=V.filter(x=>x.date===d&&toM(x.time)!=null).sort((a,b)=>a.time.localeCompare(b.time));L.forEach((x,i)=>{const y=L[i+1];if(!y)return;const own=((t.plan||{})[x.id]||{}).dur,e=x.etime&&x.etime>x.time?toM(x.etime):parseDur(own)&&x.cat!=='숙박'?toM(x.time)+parseDur(own):null;if(e!=null&&e>toM(y.time)+5)ad('t'+d+x.id+y.id,dn(d)+' 「'+x.title+'」('+toT(e)+' 끝)과 「'+y.title+'」('+y.time+' 시작) 시간이 겹칩니다')})});
  lst(t,'res').filter(r=>r.status!=='취소').forEach(r=>{if(r.date&&r.status!=='예약완료'&&r.type!=='항공'&&r.type!=='기타'&&ds.indexOf(r.date)<0)ad('r'+r.id,'예약 「'+r.title+'」 날짜('+md(r.date)+')가 여행 기간 밖입니다');if(r.status!=='예약완료'||!r.date||ds.indexOf(r.date)<0)return;const s=toM(r.time);
    if(r.card&&(t.places||{})[r.card]&&r.type!=='숙박'){const p=V.filter(x=>x.date===r.date&&x._c&&x._c.id===r.card);if(!p.length)ad('c'+r.id,dn(r.date)+' 확정한 예약 「'+r.title+'」이(가) 일정에 없습니다');else if(s!=null&&p.every(x=>toM(x.time)!=null&&Math.abs(toM(x.time)-s)>30))ad('c'+r.id,dn(r.date)+' 「'+r.title+'」 예약은 '+r.time+'인데 일정은 '+p[0].time+'입니다')}
    if(r.type==='항공'&&s!=null){const e=r.endTime&&(!r.end||r.end===r.date)&&toM(r.endTime)>s?toM(r.endTime):s+60;V.filter(x=>x.date===r.date&&toM(x.time)!=null&&toM(x.time)>s+5&&toM(x.time)<e-5&&x.cat!=='항공'&&!/공항|항공|탑승|비행|입국|출국|도착/.test(x.title)).forEach(x=>ad('f'+r.id+x.id,dn(r.date)+' 「'+x.title+'」('+x.time+')이(가) 항공편 시간과 겹칩니다'))}});
  ds.forEach(d=>{const L=V.filter(x=>x.date===d);L.forEach((x,i)=>{const y=L.slice(i+1).find(y=>_nk(y.title)===_nk(x.title)&&(toM(x.time)==null||toM(y.time)==null||Math.abs(toM(x.time)-toM(y.time))<=30));if(y)ad('d'+d+_nk(x.title),dn(d)+' 「'+x.title+'」이(가) 두 번 들어 있습니다')})});
  {const R=lst(t,'res').filter(r=>r.status!=='취소');R.forEach((r,i)=>{const y=akResDup({res:Object.fromEntries(R.slice(i+1).map(x=>[x.id,x]))},r);if(y)ad('rd'+r.id+y.id,'예약 「'+r.title+'」과(와) 「'+y.title+'」이(가) 같은 날 두 번 잡혀 있습니다')})}
  ds.slice(0,-1).forEach(d=>{if(!stayOn(t,d)&&!V.some(x=>x.date===d&&(x.cat==='숙박'||tbBedRx.test(x.title)||(x._c&&x._c.type==='숙소'))))ad('s'+d,dn(d)+' 밤에 묵을 숙소가 없습니다')});
  return out}
const akDayList=(t,d)=>planV(t).filter(x=>x.date===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
/* 하루 일정 두 벌을 나란히(달라진 줄 표시) — AI 비교와 P모드 안 비교가 함께 쓴다 */
function dayPair(A,B,la,lb){const sg=x=>(x.time||'')+'|'+x.title,sa=new Set(A.map(sg)),sb=new Set(B.map(sg)),col=(L,o,c)=>L.length?L.map(x=>'<li class="'+(o.has(sg(x))?'':c)+'"><time>'+esc(x.time||'')+'</time><span>'+esc(x.title)+'</span></li>').join(''):'<li><span class="note">일정 없음</span></li>';return '<div class="dpr"><div><b>'+esc(la)+'</b><ul>'+col(A,sb,'out')+'</ul></div><div><b>'+esc(lb)+'</b><ul>'+col(B,sa,'in')+'</ul></div></div>'}
/* ---- 화면 ---- */
const akKey=()=>KP+'ask_'+((T()||{}).id||'');
function askSt(){const t=T(),id=t?t.id:'';if(!ui.ask||ui.ask.tid!==id){let o={};try{o=JSON.parse(localStorage.getItem(akKey())||'{}')}catch(e){}ui.ask={tid:id,sc:ASK[o.sc]?o.sc:'all',req:o.req||'',json:o.json||'',ops:null,ans:'',bud:true}}return ui.ask}
function askKeep(){const a=ui.ask;if(a)try{localStorage.setItem(akKey(),JSON.stringify({sc:a.sc,req:a.req,json:a.json}))}catch(e){}}
const akVal=(t,x,k,v)=>{if(v==null||v===''||v===false)return '<i>비어 있음</i>';if(k==='cost'||k==='goal'||k==='monthly')return x.what==='res'||x.what==='place'?num(v).toLocaleString('ko-KR')+' '+esc((x.set.cur||(x.cur||{}).cur||'KRW').replace('KRW','원')):won(num(v));if(k==='amount')return num(v).toLocaleString('ko-KR')+' '+esc(x.set.cur||'KRW');if(v===true)return '예';if(k==='dur')return esc(durShow(v)||v);if(k==='links')return v.map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener">'+esc(l.kind)+'</a>').join(', ');if(k==='photos')return Object.keys(v).length+'장';if(/^(date|end|due|start)$/.test(k)&&akD(v))return md(v);return unvMark(String(v)).replace(/\n/g,'<br>')};
function akRow(t,x){const K=AK[x.what],fs=Object.keys(x.set).filter(k=>k!=='lng'&&k!=='cur'&&!(k==='lat')&&x.what!=='alt'&&x.what!=='budget');const tg=x.do==='add'?['새로','add']:x.do==='del'?['빼기','del']:['바꿈','mod'];let b='';
  if(x.what==='budget')b='<div class="akf"><span class="o">'+won(x.cur.v)+'</span> → <b>'+won(x.set.v)+'</b></div>';
  else if(x.what==='alt')b='<div class="akf">'+tripDays(t).map((d,i)=>'<div><em>D'+(i+1)+'</em> '+x.set.items.filter(y=>y.date===d).sort((p,q)=>(p.time||'').localeCompare(q.time||'')).map(y=>esc(y.title)).join(' → ')+'</div>').join('')+'</div>';
  else if(x.do==='edit')b='<div class="akf">'+fs.map(k=>'<div><em>'+K.f[k]+'</em> <span class="o">'+akVal(t,x,k,k==='links'||k==='photos'?'':(x.cur||{})[k])+'</span> → <b>'+akVal(t,x,k,x.set[k])+'</b></div>').join('')+(x.set.lat?'<div><em>위치</em> 새 위치로 맞춤</div>':'')+'</div>';
  else if(x.do==='add'){const hd=['title','name','date','time','etime','ko'];b='<div class="akf">'+fs.filter(k=>hd.indexOf(k)<0&&x.set[k]!==''&&x.set[k]!==false).map(k=>'<div><em>'+K.f[k]+'</em> '+akVal(t,x,k,x.set[k])+'</div>').join('')+'</div>'}
  const z=x.do==='add'?x.set:x.cur||{},when=(x.what==='plan'||x.what==='res'||x.what==='exp')&&z.date?md(z.date)+' '+(z.time||'')+' ':'';
  return '<label class="akr '+tg[1]+(x.err?' err':'')+'"><input type="checkbox" data-ak="'+x.i+'"'+(x.on&&!x.err?' checked':'')+(x.err?' disabled':'')+'><div><div class="akh"><span class="akt">'+tg[0]+'</span> '+(x.alt?'<span class="note">'+esc((t.alts[x.alt]||{}).name)+'</span> ':'')+when+'<b>'+esc(x.name)+'</b></div>'+b+(x.why?'<div class="akw">'+esc(x.why)+'</div>':'')+(x.lock?'<div class="aklk">🔒 '+esc(x.lock)+'</div>':'')+(x.err?'<div class="aklk">반영할 수 없음: '+esc(x.err)+'</div>':'')+'</div></label>'}
function akChkHtml(t){const a=ui.ask,r=akBuild(t,a.ops,a.bud),b0=akIssues(t),b1=akIssues(r.t2),nw=Object.keys(b1).filter(k=>!b0[k]||b0[k]!==b1[k]&&k[0]==='m'&&!b0[k]),fx=Object.keys(b0).filter(k=>!b1[k]);a.nw=nw.map(k=>b1[k]);
  const days=[...new Set(a.ops.filter(x=>x.on&&!x.err&&x.what==='plan'&&!x.alt).flatMap(x=>[(x.cur||{}).date,x.set.date]).filter(Boolean))].sort();let h='';
  if(days.length)h+='<details class="akd" open><summary>하루 일정으로 비교</summary>'+days.map(d=>'<h4>'+md(d)+'</h4>'+dayPair(akDayList(t,d),akDayList(r.t2,d),'지금','반영한 뒤')).join('')+'</details>';
  if(r.bd.length){const s=sum(r.bd.map(x=>x.b-x.a));h+='<label class="akb"><input type="checkbox" data-akbud="1"'+(a.bud?' checked':'')+'><span><b>예산도 함께 맞추기</b> '+r.bd.map(x=>x.c+' '+won(x.a)+' → '+won(x.b)).join(', ')+' <span class="note">(합계 '+(s>=0?'+':'−')+won(Math.abs(s))+')</span></span></label>'}
  if(r.n)h+=nw.length?'<div class="akx bad"><b>⚠ 이대로 반영하면 새로 어긋나는 곳 '+nw.length+'개</b><ul>'+nw.map(k=>'<li>'+esc(b1[k])+'</li>').join('')+'</ul><button class="btn ghost sm" data-act="akMore">이 문제까지 고쳐 달라는 말 복사</button></div>':'<div class="akx ok"><b>✓ 새로 어긋나는 곳이 없습니다</b> <span class="note">이동 시간, 겹치는 시간, 확정 예약, 여행 기간, 숙소를 확인했습니다'+(fx.length?' · 문제 '+fx.length+'개가 풀립니다':'')+'</span></div>';
  return h+'<div class="btns akgo"><button class="btn" data-act="akApply"'+(r.n?'':' disabled')+'>'+(r.n?'고른 '+r.n+'개 반영하기':'반영할 것을 고르세요')+'</button><button class="btn ghost" data-act="akBack">‹ 다시 부탁하기</button></div>'}
function askHtml(t){const a=askSt(),s=ASK[a.sc]||ASK.all,un=t.aiUndo;let h='';
  if(a.ops){h+=(a.req?'<div class="akq">🙋 '+esc(a.req)+'</div>':'')+(a.ans?'<div class="akans">'+unvMark(a.ans).replace(/\n/g,'<br>')+'</div>':'');
    if(!a.ops.length)return h+'<div class="note" style="margin:10px 0">'+(a.raw?'앱에 넣을 수 있는 형식이 아닌 답입니다. 일정 등에 반영하려면 Claude에게 "처음에 알려 준 JSON 형식으로 다시 정리해 줘"라고 한 뒤 그 답을 붙여넣으세요.':'바꿀 내용이 없는 답입니다.')+'</div><div class="btns"><button class="btn" data-act="akBack">‹ 다시 부탁하기</button></div>';
    const ks=Object.keys(AK).filter(k=>a.ops.some(x=>x.what===k));
    return h+'<div class="aks"><b>바뀔 내용 '+a.ops.length+'개</b><span><button class="btn ghost sm" data-act="akAll" data-v="1">모두 고르기</button><button class="btn ghost sm" data-act="akAll" data-v="">모두 빼기</button></span></div>'+ks.map(k=>'<h4 class="akg">'+AK[k].ic+' '+AK[k].l+'</h4>'+a.ops.filter(x=>x.what===k).map(x=>akRow(t,x)).join('')).join('')+'<div id="akChk">'+akChkHtml(t)+'</div>'}
  const cn=[['일정',lst(t,'plan').length],['예약',lst(t,'res').length],['장소',lst(t,'places').length],['할 일',lst(t,'todos').length]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]).join(' · ');
  if(un)h+='<div class="akun"><span>↩ '+dtStr(un.at).slice(5)+'에 AI 제안 '+un.n+'개를 반영했습니다</span><button class="btn ghost sm" data-act="akUndo">되돌리기</button></div>';
  h+='<div class="akst"><i>1</i><label for="akReq">무엇을 부탁할까요?</label></div><textarea id="akReq" rows="3" placeholder="예: '+esc(s.ex[0])+'">'+esc(a.req)+'</textarea><div class="chips wrap akex">'+s.ex.map(x=>'<button class="fc" data-act="akEx" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
    '<div class="note akbg">지금 여행 내용('+(cn||'기본 정보')+', 예산·준비 상황)은 앱이 모두 넣어 보냅니다. 바라는 것만 적으세요. <button data-act="akSee">보내는 내용 보기</button></div>'+
    '<div class="akst"><i>2</i><span>Claude에게 보내기</span></div><div class="btns">'+(cfg.aiKey?'<button class="btn" data-act="akRun">⚡ 여기서 바로 답 받기'+(a.sc==='place'?' ('+AK_LIM+'장씩)':'')+'</button><button class="btn ghost" data-act="akCopy" data-v="1">📋 복사하고 Claude 열기</button>':'<button class="btn" data-act="akCopy" data-v="1">📋 복사하고 Claude 열기</button><button class="btn ghost" data-act="akCopy">복사만</button>')+'</div><div class="note">Claude에 붙여넣고 보내세요. 칸을 비우고 복사하면 Claude에서 말로 부탁할 수 있습니다.</div>'+
    '<div class="akst"><i>3</i><label for="akJson">받은 답 붙여넣기</label></div><textarea id="akJson" rows="3" class="mono" placeholder="Claude가 준 답을 그대로 붙여넣으세요">'+esc(a.json)+'</textarea><div class="btns"><button class="btn" data-act="akCmp">지금 내용과 비교하기</button><button class="btn ghost" data-act="akPaste">📥 붙여넣고 바로 비교</button></div><div id="akMsg"></div>';
  return h}
function askDraw(){const b=$('#askBox'),t=T();if(b&&t)b.innerHTML=askHtml(t)}
function askOpen(sc,req){const t=T();if(!t)return toast('여행을 먼저 고르세요');const a=askSt();sc=askScope(sc);if(a.sc!==sc||req){a.sc=sc;a.ops=null;if(req!=null){a.req=req;a.json=''}}askKeep();
  if(!isJ()){closeModal();ui.menu='ask';render();window.scrollTo(0,0);return}
  openSheet('🤖 AI에게 부탁하기 · '+ASK[sc].t,'<div id="askBox">'+askHtml(t)+'</div>',true)}
/* J모드: 메뉴마다 그 단계에 맞는 부탁 줄 */
function askBar(t,s){if(seOn(t)||(ui.ab&&ui.ab.tid===t.id)||s==='share')return '';const k=askScope(s),c=ASK[k];return '<div class="askb'+(s==='todo'?' slim':'')+'"><button class="askm" data-act="askOpen" data-v="'+k+'"><span>🤖</span><b>'+c.t+', AI에게 부탁하기</b><em>지금 내용은 자동으로 들어갑니다</em></button><div class="chips">'+c.ex.map(x=>'<button class="fc" data-act="askOpen" data-v="'+k+'" data-q="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div></div>'}
function akCompare(txt){const t=T(),a=askSt();if(!String(txt).trim())return toast('Claude가 준 답을 먼저 붙여넣으세요');if(String(txt).indexOf('=== 지금까지 정해진 모든 내용')>=0)return toast('보내는 내용이 붙었습니다. Claude가 준 답을 복사해 붙여넣으세요');a.json=txt;askKeep();
  const o=akRead(txt);a.raw=!o||!(Array.isArray(o.changes)||Array.isArray(o.places)||o.answer);a.ans=a.raw?String(txt).slice(0,3000):String(o.answer||o.notes||o.summary||'');a.bud=true;a.ops=a.raw?[]:akOps(t,o);askDraw();const b=$('#askBox');if(b)(b.closest('.sh-b')||{scrollTo:(x,y)=>window.scrollTo(x,y)}).scrollTo(0,0)}
const AKA={
  askOpen(d){askOpen(d.v,d.q)},
  pAdd(){planForm(T(),{date:pDay(T())})},
  akEx(d){const a=askSt();a.req=d.v;askKeep();const e=$('#akReq');e.value=d.v;e.focus()},
  akSee(){const t=T(),a=askSt(),p=askPrompt(t,a.sc,a.req.trim()),m=$('#akMsg');if(m.dataset.o){m.dataset.o='';m.innerHTML='';return}m.dataset.o=1;m.innerHTML='<div class="note" style="margin:12px 0 4px">Claude에게 보내는 전체 내용 · 예약번호, 예약 링크, 담당자 이름은 넣지 않습니다</div><pre class="akpre">'+esc(p)+'</pre>';m.scrollIntoView({block:'nearest'})},
  akCopy(d){const t=T(),a=askSt();copyText(askPrompt(t,a.sc,a.req.trim()));toast('복사했습니다 · Claude에 붙여넣으세요');if(d.v)setTimeout(()=>window.open('https://claude.ai/new','_blank','noopener'),150)},
  async akRun(d){const t=T(),a=askSt();if(!a.req.trim())return toast('부탁할 내용을 적어 주세요');const m=$('#akMsg');m.innerHTML='<div class="notebox">답을 받는 중입니다. 확인할 것이 많으면 몇 분 걸립니다.</div>';m.scrollIntoView({block:'nearest'});try{const o={lim:a.sc==='place'?AK_LIM:0},x=await aiCall(askPrompt(t,a.sc,a.req.trim(),o));if(o.picked)akTryMark(t,o.picked);if(ui.ask===a)akCompare(x)}catch(e){const n=$('#akMsg');if(n)n.innerHTML=aiErrHtml(e,'akRun')}},
  akCmp(){akCompare($('#akJson').value)},
  async akPaste(){let x='';try{x=await navigator.clipboard.readText()}catch(e){$('#akJson').focus();return toast('자동으로 붙일 수 없습니다. 칸을 길게 눌러 붙여넣어 주세요')}akCompare(x)},
  akBack(){const a=askSt();a.ops=null;askDraw()},
  akAll(d){const a=askSt();a.ops.forEach(x=>{if(!x.err)x.on=!!d.v&&!x.lock});askDraw()},
  akMore(){const a=askSt();copyText('방금 제안대로 반영하면 아래 문제가 새로 생깁니다. 이 문제까지 해결해서 같은 JSON 형식으로 전체 changes를 다시 주세요.\n'+a.nw.map(x=>'- '+x).join('\n'));toast('복사했습니다 · 같은 Claude 대화에 붙여넣고 새 답을 받아 오세요')},
  akApply(){const t=T(),a=askSt();if(!a.ops)return;if((seOn(t)||(ui.ab&&ui.ab.tid===t.id&&ui.ab.dirty))&&a.ops.some(x=>x.on&&x.what==='plan'))return toast('편집 중인 일정이 있습니다. 먼저 저장하거나 닫아 주세요');
    const r=akBuild(t,a.ops,a.bud),B='trips/'+t.id+'/',get=p=>p.split('/').reduce((o,k)=>o==null?null:o[k],t),u={};r.W.forEach(x=>{if(!(x.p in u)){const v=get(x.p);u[x.p]={p:x.p,v:v==null?null:clean(v)}}u[x.p].n=x.v});
    const L=Object.values(u),pid=a.patch;r.W.forEach(x=>put(B+x.p,x.v,true));if(pid){put(B+'patches/'+pid,Date.now(),true);a.patch=null}put(B+'aiUndo',{at:Date.now(),n:r.n,d:JSON.stringify(L)},true);a.ops=null;a.req='';a.json='';a.ans='';askKeep();
    const pl=[...new Set(r.W.map(x=>(/^places\/([^/]+)/.exec(x.p)||[])[1]).filter(Boolean))];if(isJ())closeModal();render();toast(r.n+'개를 반영했습니다 · 부탁하기 화면에서 되돌릴 수 있습니다');
    (async()=>{let k=0;for(const id of pl){const c=(S.trips[t.id]||{}).places;if(c&&c[id]&&!hasLL(c[id])){try{await lnAlign(S.trips[t.id],id);k++}catch(e){}}}if(k)render()})()},
  akUndo(){const t=T(),u=t&&t.aiUndo;if(!u)return;let L=[];try{L=JSON.parse(u.d)}catch(e){return}const get=p=>p.split('/').reduce((o,k)=>o==null?null:o[k],t),ch=L.filter(x=>{if(x.v==null)return false;const c=get(x.p);return JSON.stringify(c==null?null:c)!==JSON.stringify(x.n==null?null:x.n)}).length;
    if(!confirm('AI 제안 '+u.n+'개를 반영하기 전으로 되돌릴까요?'+(ch?'\n그 뒤에 직접 고친 값 '+ch+'개도 함께 예전 값으로 돌아갑니다.':'')))return;L.slice().reverse().forEach(x=>put('trips/'+t.id+'/'+x.p,x.v==null?null:x.v,true));put('trips/'+t.id+'/aiUndo',null,true);render();askDraw();toast('반영하기 전으로 되돌렸습니다')}};
document.addEventListener('input',e=>{const i=e.target.id;if(i==='akReq'||i==='akJson'){const a=askSt();a[i==='akReq'?'req':'json']=e.target.value;askKeep()}});
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.ak==null&&!d.akbud)return;const a=askSt(),t=T();if(!a.ops||!t)return;if(d.akbud)a.bud=e.target.checked;else a.ops[+d.ak].on=e.target.checked;const c=$('#akChk');if(c)c.innerHTML=akChkHtml(t)});

/* ================= P모드: 일정 · 준비 · 돈 · 부탁하기 네 화면 ================= */
const MENUS_P=[['home','홈','🏠'],['plan','일정','🗓️'],['prep','준비','🎒'],['money','돈','💰'],['ask','부탁하기','🤖']];
const MENUSF=()=>isJ()?MENUS:MENUS_P;
/* 다른 모드에서 쓰던 화면 이름을 지금 모드의 화면으로 옮긴다 */
function modeNorm(){const m=ui.menu,s=ui.sub[m];if(isJ()){if(m==='money'){ui.menu='plan';ui.sub.plan='bud'}else if(m==='ask'){ui.menu='plan';ui.sub.plan='ov'}if(ui.schV==='alt')ui.schV='list';return}
  if(m==='plan'){if(s==='bud'||s==='save')ui.menu='money';else if(s==='alt'||s==='tb')ui.schV='alt';ui.sub.plan='sch';if(ui.schV==='pin')ui.schV='list'}
  else if(m==='go'&&s!=='guide'){ui.menu=s==='quick'||s==='exp'?'money':'plan';if(ui.menu==='plan'){ui.sub.plan='sch';ui.schV='list';const t=T();if(t)ui.tbDay=todayDate(t)}}
  else if(m==='review'&&s!=='share')ui.menu='money';
  else if(m==='prep'&&s!=='shop')ui.sub.prep='easy'}
function pDay(t){const ds=tripDays(t);if(ui.tbDay==='all'||ds.indexOf(ui.tbDay)<0)ui.tbDay=ds.indexOf(today())>=0?today():ds[0];return ui.tbDay}
const pRes=(t,r,L)=>L.some(p=>(r.card&&p._c&&p._c.id===r.card)||dupRes(t,p)===r||(toM(p.time)!=null&&toM(r.time)!=null&&Math.abs(toM(p.time)-toM(r.time))<=30&&(p.cat===(RES_CAT[r.type]||'기타')||r.type==='항공'&&/항공|공항|출국|귀국|비행|탑승/.test(p.title))));
function viewPPlan(t){if(!t.start||!t.end)return empty('여행 날짜를 먼저 정하세요','여행 정보 수정','editTrip');if(seOn(t)||(ui.ab&&ui.ab.tid===t.id))return '<div class="bsel">✏️ 꼼꼼J모드에서 일정을 편집하던 중입니다 <button class="btn sm" data-act="setMode" data-v="J">J모드에서 이어서</button></div>';
  altCurInit(t);const v=ui.schV==='map'||ui.schV==='alt'?ui.schV:'list',n=lst(t,'plan').length,al=tbPlans(t).length>1;
  let h='<div class="pseg" role="group" aria-label="보기">'+[['list','하루씩'],['map','지도']].concat(al?[['alt','다른 안']]:[]).map(x=>'<button class="'+(v===x[0]?'on':'')+'" data-act="schV" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  if(v==='alt')return h+pAlt(t);
  if(!n)return h+'<div class="empty">아직 일정이 없습니다.<br>AI에게 부탁하면 일정을 짜서 보여 드립니다.<br><br><button class="btn" data-act="askOpen" data-v="all" data-q="우리 가족에 맞는 전체 일정을 짜 줘">🤖 일정 짜 달라고 하기</button></div>';
  const D=tbDays(t,tbLive(t));if(v==='map')return h+tbMapHtml(t,D);
  const d=pDay(t),ds=tripDays(t),o=D.find(x=>x.d===d),L=akDayList(t,d),rs=lst(t,'res').filter(r=>r.status!=='취소'&&r.type!=='숙박'&&r.date===d&&!pRes(t,r,L)),st=stayOn(t,d),now=d===today()?new Date().toTimeString().slice(0,5):'';
  h+='<div class="pdays">'+ds.map((x,i)=>'<button class="'+(x===d?'on':'')+'" data-act="tbDay" data-v="'+x+'"><b>'+(i+1)+'일차</b><span>'+md(x)+'</span></button>').join('')+'</div>';
  const A=L.map(x=>({x})).concat(rs.map(r=>({r,x:{time:r.time,title:r.type+' — '+r.title}}))).sort((a,b)=>(a.x.time||'99').localeCompare(b.x.time||'99'));let nx=now?A.findIndex(a=>(a.x.time||'')>=now):-1;
  h+=A.length?'<ol class="pl">'+A.map((a,i)=>{const x=a.x,[act,pl]=tbSplit(x),k=o.st.findIndex(s=>s.t===x.time&&s.name===tbPlace(x)),l=k>0?o.legs[k-1]:null,c=x._c,im=x.pick?tbSrc(c):'',rv=c&&cardRes(t,c).find(r=>r.status==='예약필요'&&r.type!=='숙박');
    return (l&&l.m?'<li class="plg'+(l.free<=-5?' bad':'')+'">'+TB_IC[l.how]+' '+(k===1&&o.st[0].bed?'숙소에서 ':'')+l.how+' 약 '+durTxt(l.m)+(l.free<=-5?' · '+-l.free+'분 모자람':'')+'</li>':'')+'<li class="pli'+(x.pick?' pk':'')+(i===nx?' nx':'')+'"><time>'+esc(x.time||'')+'</time><button data-act="edit" data-k="'+(a.r?'res':'plan')+'" data-id="'+(a.r||x).id+'"><b>'+esc(act)+'</b>'+(pl?'<span>'+esc(pl)+'</span>':'')+(x.chk||rv?'<em>'+esc(rv?'예약이 필요합니다':'확인: '+x.chk)+'</em>':'')+'</button>'+(!a.r&&(c||x.place)?'<a href="'+esc(placeLink(t,x))+'" target="_blank" rel="noopener">지도</a>':'')+(im?'<img src="'+esc(im)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'</li>'}).join('')+'</ol>':'<div class="empty">이 날은 아직 비어 있습니다</div>';
  if(st)h+='<div class="pst">🛏 오늘 밤 <b>'+esc(st.title)+'</b></div>';
  return h+'<button class="pask" data-act="askOpen" data-v="sch" data-q="'+esc(md(d)+' 일정을 ')+'">🤖 '+(ds.indexOf(d)+1)+'일차를 바꿔 달라고 하기</button><button class="padd" data-act="pAdd">＋ 일정 직접 넣기</button>'}
/* 다른 안: 지금 일정과 하루씩 나란히 */
function pAlt(t){const ps=tbPlans(t),cur=ps[0],rest=ps.slice(1),a=rest.find(p=>p.id===ui.tbAlt)||rest[0];if(!a)return empty('비교할 다른 안이 없습니다');const A=tbItems(t,cur),B=tbItems(t,a),c=L=>sum(L.map(x=>num(x.cost))),df=c(B)-c(A);
  return (rest.length>1?'<div class="chips wrap pac">'+rest.map(p=>'<button class="fc '+(p.id===a.id?'on':'')+'" data-act="tbAlt" data-v="'+esc(p.id)+'">'+esc(p.name)+'</button>').join('')+'</div>':'')+'<div class="pah"><b>'+esc(a.name)+'</b>'+(a.why?'<p>'+esc(a.why)+'</p>':'')+'<p>일정 비용 '+won(c(B))+' · 지금보다 '+(df?won(Math.abs(df))+(df<0?' 적음':' 많음'):'차이 없음')+'</p><div class="btns"><button class="btn" data-act="altApply" data-v="'+a.id+'">이 안으로 바꾸기</button><button class="btn ghost" data-act="askOpen" data-v="alt" data-q="지금 확정한 일정과 「'+esc(a.name)+'」을(를) 비교해서 우리 가족에게 어느 쪽이 나은지 알려 줘">🤖 AI에게 비교 부탁</button></div></div>'+tripDays(t).map((d,i)=>'<h3 class="pad">'+(i+1)+'일차 '+md(d)+'</h3>'+dayPair(A.filter(x=>x.date===d),B.filter(x=>x.date===d),'지금 일정','이 안')).join('')}
function viewPPrep(t){const rs=lst(t,'res').filter(r=>r.status!=='취소').sort((a,b)=>(a.status==='예약완료'?1:0)-(b.status==='예약완료'?1:0)||((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||''))),dn=rs.filter(r=>r.status==='예약완료').length;
  return '<div class="card"><h3>🔖 예약 <span class="note">'+dn+'/'+rs.length+' 완료</span></h3>'+(rs.length?rs.map(r=>'<div class="row"><span class="chip '+(r.status==='예약완료'?'ok':'warn')+'">'+(r.status==='예약완료'?'완료':'필요')+'</span><div class="grow" data-act="edit" data-k="res" data-id="'+r.id+'" style="cursor:pointer"><div class="ti">'+esc(r.title)+'</div><div class="sub">'+[r.date&&md(r.date)+' '+(r.time||''),num(r.cost)&&won(toKrw(t,r.cost,r.cur,r.rate))].filter(Boolean).join(' · ')+'</div></div></div>').join(''):'<div class="note">아직 예약이 없습니다</div>')+'<button class="btn ghost sm" style="margin-top:8px" data-act="addRes">＋ 예약 추가</button></div>'+viewPrepEasy()+
  '<div class="pmore"><button data-act="goSub" data-m="prep" data-v="shop">🛍️ 쇼핑 목록</button><button data-act="goSub" data-m="go" data-v="guide">🗣️ 회화·가이드</button><button data-act="goSub" data-m="review" data-v="share">📤 가이드북 공유</button></div>'}

/* ================= 렌더 ================= */
function headerHtml(){const dark=document.documentElement.dataset.theme==='dark';return '<div class="hrow"><a class="logo" href="#" data-act="menu" data-v="home"><i>'+PLANE+'</i><span>여행크루 <b><span class="j">J</span>&amp;<span class="p">P</span></b></span>'+(IS_DALA?'<em class="edb">DALA</em>':'')+'</a><span class="sp"></span><div class="mode" role="group" aria-label="모드"><button class="'+(isJ()?'on':'')+' j" data-act="setMode" data-v="J"><small>꼼꼼</small>J<small>모드</small></button><button class="'+(isJ()?'':'on')+' p" data-act="setMode" data-v="P"><small>간편</small>P<small>모드</small></button></div><span class="dot '+sync.state+'" id="sdot" title="'+esc(sync.msg)+'"></span><button class="ib'+(ui.menu==='rate'?' on':'')+'" data-act="goRate" aria-label="환율" title="환율">💱<small class="ibl">환율</small></button><button class="ib" data-act="theme" aria-label="화면 모드: '+(dark?'어둡게':'밝게')+'" title="지금: '+(dark?'어둡게':'밝게')+' (누르면 전환)">'+(dark?'🌙':'☀️')+'</button><button class="ib" data-act="settings" aria-label="설정">⚙️</button></div>'}
/* ================= 여행 보드: 일정 후보(A·B·C안)를 일정·지도·후보지로 한눈에 =================
   앱에 저장된 여행 데이터만 읽어 그린다(여행 내용은 이 파일에 넣지 않음). 저장하는 값: t.legFix(직접 고친 이동 시간), places·cands의 like */
let tbmap=null;
const TB_HOW=['도보','차','택시','대중교통'],TB_COL={'도보':'#7c3aed','차':'#dc2626','택시':'#b45309','대중교통':'#0f766e'},TB_IC={'도보':'🚶','차':'🚗','택시':'🚕','대중교통':'🚆','항공':'✈️'};
const tbPlans=t=>{const lv=altLive(t),a=lst(t,'alts').filter(x=>x.id!=='bk').sort((x,y)=>num(x.ord)-num(y.ord));if(lv)return[t.alts[lv]].concat(a.filter(x=>x.id!==lv));return lst(t,'plan').length?[{id:'_cur',name:'확정 일정',why:'',items:t.plan}].concat(a):a};
const tbItems=(t,a)=>{const L=a.id==='_cur'?lst(t,'plan'):altItemsOf(t,a);return L.map(x=>pv(t,x,L)).filter(x=>x.date&&!x.opt).sort((x,y)=>(x.date+(x.time||'99')).localeCompare(y.date+(y.time||'99')))};
const tbSplit=x=>{const p=String(x.title||'').split(/\s+[—–]\s+/);return p.length>1?[p[0],p.slice(1).join(' — ')]:[p[0],x._c?'':(x.place||'')]};
const tbPlace=x=>(x._c&&x._c.name)||tbSplit(x)[1]||x.place||tbSplit(x)[0];
const tbKey=(a,b)=>{const k=c=>Math.round(c.lat*1000)+'_'+Math.round(c.lng*1000);return[k(a),k(b)].sort().join('__')};
/* 도로 경로: 차·택시·도보 구간은 OpenStreetMap 길찾기 서버에서 실제 도로를 받아 이 기기에 보관한다. 받기 전이나 실패하면 직선 추정을 쓴다. 전철·버스 경로는 무료로 주는 곳이 없어 직선 그대로 */
const rtProf=h=>h==='차'||h==='택시'?'car':h==='도보'?'foot':'',rtKey=(a,b,h)=>'rt_'+rtProf(h)+'_'+[a.lat,a.lng,b.lat,b.lng].map(x=>(+x).toFixed(4)).join('_');
const rtOf=(a,b,h)=>{if(!rtProf(h))return null;const c=cache[rtKey(a,b,h)];return c&&c.v||null};
const rtBad={};let rtBusy=false;
async function rtGet(a,b,h){const pf=rtProf(h),q='/'+a.lng+','+a.lat+';'+b.lng+','+b.lat+'?overview=simplified&geometries=polyline',U=['https://routing.openstreetmap.de/routed-'+pf+'/route/v1/driving'+q].concat(pf==='car'?['https://router.project-osrm.org/route/v1/driving'+q]:[]);
  for(const u of U){try{const j=await getJSON(u),r=j&&j.code==='Ok'&&j.routes&&j.routes[0];if(r&&r.geometry)return{g:r.geometry,s:Math.round(r.duration),m:Math.round(r.distance)}}catch(e){}}return null}
/* 화면에 보이는 구간을 하나씩 받아 두고, 새로 받은 것이 있으면 지도와 시간을 다시 그린다 */
async function rtFill(L){if(rtBusy)return;const todo=L.filter(x=>rtProf(x.h)&&!rtOf(x.a,x.b,x.h)&&!rtBad[rtKey(x.a,x.b,x.h)]);if(!todo.length)return;rtBusy=true;let n=0;
  try{for(const x of todo){const k=rtKey(x.a,x.b,x.h);if(cache[k])continue;const v=await rtGet(x.a,x.b,x.h);if(v){cache[k]={t:Date.now(),v};n++}else rtBad[k]=1;await new Promise(r=>setTimeout(r,350))}}finally{rtBusy=false}
  if(n)saveCache();if(tbMapOn()&&!$('#modal').innerHTML)render()}
function rtLine(g){const o=[];let i=0,y=0,x=0;const n=()=>{let r=0,s=0,b;do{b=g.charCodeAt(i++)-63;r|=(b&31)<<s;s+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<g.length){y+=n();x+=n();o.push([y/1e5,x/1e5])}return o}
/* 이동 추정: 직선거리에 도로 보정을 곱한 값. 렌터카를 빌린 동안과 국내는 차, 일정에 '택시'가 있으면 택시, 그 외 해외는 대중교통 */
function tbLeg(t,a,b,car){const km=hav(a.c,b.c),fx=(t.legFix||{})[tbKey(a.c,b.c)];if(km>300)return{how:'항공',m:0,km};if(fx)return{how:fx.how,m:num(fx.m),km,fix:1};if(km<.06)return null;
  const r=m=>m<15?Math.max(1,Math.round(m)):Math.round(m/5)*5;let o;if(km<1.2)o={how:'도보',m:r(km*1.3/4*60+1),km};
  else if(a.taxi||b.taxi)o={how:'택시',m:r(km*1.35/22*60+8),km};else if(car||isDom(t))o={how:'차',m:r(km>30?km*1.3/75*60+10:km*1.5/45*60+6),km};else return{how:'대중교통',m:r(km*1.35/30*60+20),km};
  /* 도로 경로를 받았으면 그 거리·시간으로(도보는 아이 걸음 시속 4km, 차는 정체·주차, 택시는 승하차 여유를 더함) */
  const v=rtOf(a.c,b.c,o.how);if(v){o.rd=1;o.km=v.m/1000;o.m=r(o.how==='도보'?o.km/4*60+1:v.s/60*1.15+(o.how==='택시'?8:6))}return o}
const tbBedRx=/숙박|체크인|입실/,tbNoBed=/체크아웃|퇴실/;
/* 여행 기간 밖(앞뒤 3일 이내) 날짜를 쓰는 안(예: 하루 일찍 출발하는 안)도 비교 화면에 그 날짜를 보여 준다 */
const tbExtDays=(t,its)=>{const ds=tripDays(t);if(!ds.length)return[...new Set(its.map(x=>x.date))].sort();const lo=addDays(t.start,-3),hi=addDays(t.end,3),s=new Set(ds);its.forEach(x=>{if(x.date&&x.date>=lo&&x.date<=hi)s.add(x.date)});return[...s].sort()};
function tbDays(t,a){const its=tbItems(t,a),days=tbExtDays(t,its);let car=false,bed=null;
  return days.map((d,i)=>{const L=its.filter(x=>x.date===d),st=[];if(bed)st.push({name:bed.name,c:bed.c,act:'숙소에서 출발',bed:1,car});
    L.forEach(x=>{const c=coordOf(t,x),nm=tbPlace(x),[act]=tbSplit(x),ti=String(x.title||''),s=toM(x.time),dm=parseDur(x.dur)||defDur(x),mv=/이동/.test(act),tr=/(열차|버스|전철|지하철|기차)\s*이동/.test(act),taxi=/택시/.test(ti+(x.memo||''));
      if(/렌터카|렌트카/.test(ti)&&/인수|수령|대여|픽업/.test(ti))car=true;const ret=/반납/.test(ti);let z=st[st.length-1];
      if(z&&((z.c&&c&&hav(z.c,c)<.06)||(!c&&z.name===nm))){if(z.bed){z.bed=0;z.act=act;z.t=x.time;z.s=s;z.mv=0}else z.act+=', '+act}else{z={name:nm,c,act,t:x.time,s,mv:mv&&!tr,taxi};st.push(z)}
      z.e=s==null?null:s+dm;z.out=tr?s:null;if(ret)car=false;z.car=car;if((x.cat==='숙박'||tbBedRx.test(act))&&!tbNoBed.test(act)&&c)bed={name:nm,c}});
    const z=st[st.length-1];if(bed&&z&&i<days.length-1&&!(z.c&&hav(z.c,bed.c)<.06))st.push({name:bed.name,c:bed.c,act:'숙소로 복귀',bed:1,car});
    const legs=st.slice(1).map((b,k)=>{const p=st[k];if(!p.c||!b.c)return null;const l=tbLeg(t,p,b,p.car);if(!l)return null;const isBed=p.bed||b.bed||tbBedRx.test(p.act),from=p.out!=null?p.out:p.e,to=b.mv?b.e:b.s;if(l.how!=='항공'&&!p.bed&&!b.bed&&from!=null&&to!=null){const f=to-from-l.m;if(!(isBed&&f<10))l.free=f}return l});
    return{d,i,items:L,st,legs}})}
const tbSum=legs=>{const o={};legs.forEach(l=>{if(l&&l.m)o[l.how]=(o[l.how]||0)+l.m});return TB_HOW.filter(k=>o[k]).map(k=>TB_IC[k]+' '+k+' 약 '+durTxt(o[k])).join(' · ')};
const tbSrc=x=>{if(!x)return'';if(x.photo)return x.photo;const o=Object.entries(x.photos||{}).filter(([,v])=>v).sort((a,b)=>num(a[1].t)-num(b[1].t))[0];if(o)return o[1].u||phSrc(o[0])||'';return x.img&&x.img.thumb||''};
const tbDir=(t,a,b,l)=>isDom(t)&&l.how!=='도보'?kakaoLeg({lat:a.c.lat,lng:a.c.lng,name:a.name},{lat:b.c.lat,lng:b.c.lng,name:b.name}):'https://www.google.com/maps/dir/?api=1&origin='+a.c.lat+','+a.c.lng+'&destination='+b.c.lat+','+b.c.lng+'&travelmode='+({'도보':'walking','대중교통':'transit'}[l.how]||'driving');
const tbCur=t=>{const ps=tbPlans(t);return ps.find(p=>p.id===ui.tbAlt)||ps[0]};
function tbDaySel(t){const ta=tbAct(t),ds=tbExtDays(t,ta?tbItems(t,ta):[]);return ui.tbDay==='all'||ds.indexOf(ui.tbDay)>=0?ui.tbDay:ds[0]}
const tbLive=t=>{const lv=altLive(t);return lv?t.alts[lv]:{id:'_cur',name:'확정 일정',why:''}};
const tbAct=t=>sub()==='sch'?tbLive(t):tbCur(t);
/* ② 일정 비교·선택: 비교 → 지도 → (필요하면) 후보 만들기·섞기. 확정한 안의 편집은 ③에서만 */
function viewAltTab(t){if(ui.ab&&ui.ab.tid===t.id&&ui.ab.aid!==altLive(t)&&(t.alts||{})[ui.ab.aid])return altBoardView(t);if(seOn(t)&&ui.se.alt)return seEditor(t);
  stnFix(t);altCurInit(t);const has=tbPlans(t).length,v=has?(ui.tbV||'plan'):'mix';
  return (seOn(t)?'<div class="bsel" style="margin-bottom:10px">✏️ 확정 일정을 편집하던 중입니다 <button class="btn sm" data-act="goSch">③에서 이어서 편집</button></div>':'')+(has?'<div class="subtabs l2">'+[['all','📊 전체 안 한눈에 비교'],['plan','🗓️ 안별 일정 비교'],['map','🗺️ 안별 지도·이동 시간'],['mix','🧩 후보 만들기·날짜별 섞기']].map(x=>'<button class="'+(v===x[0]?'on':'')+'" data-act="tbV" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>':'')+(v==='mix'?viewAlt(t):v==='all'?viewTBAll(t):viewTB(t))}
/* ③ 확정 일정 편집: 일정표 · 지도·이동 시간 · 지도 앱·핀을 한 단계 안에서 전환 */
function viewSchTab(t){if(ui.ab&&ui.ab.tid===t.id&&ui.ab.aid===altLive(t)&&(t.alts||{})[ui.ab.aid])return altBoardView(t);if(seOn(t)&&!ui.se.alt)return viewSch(t);
  const v=ui.schV||'list',lv=altLive(t),n=lst(t,'plan').length;let h='';
  if(seOn(t))h+='<div class="bsel" style="margin-bottom:10px">🧩 다른 후보를 편집하던 중입니다 <button class="btn sm" data-act="sub" data-v="alt">②에서 이어서 편집</button></div>';
  h+='<div class="tbcur"><span>지금 확정한 일정</span><b>'+(lv?esc(t.alts[lv].name):n?'직접 만든 일정':'아직 없음')+'</b><button class="btn ghost sm" data-act="sub" data-v="alt">‹ 다른 안과 비교</button></div>';
  h+='<div class="subtabs l2">'+[['list','📅 일정표'],['map','🗺️ 지도·이동 시간'],['pin','📍 지도 앱·핀']].map(x=>'<button class="'+(v===x[0]?'on':'')+'" data-act="schV" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  if(v==='pin')return h+viewMap(t);if(v==='map')return h+(n?tbMapHtml(t,tbDays(t,tbLive(t))):empty('아직 확정한 일정이 없습니다'));
  const sv=seOn(t)?ui.se:null;if(sv)ui.se=null;try{return h+viewSch(t)}finally{if(sv)ui.se=sv}}
/* 단계 이동: 이전·다음 + 앞뒤 단계에서 손볼 것 */
function flowNav(t,s){if(seOn(t)||(ui.ab&&ui.ab.tid===t.id&&(s==='alt'||s==='sch')))return '';const st=SUBSF().plan,i=st.findIndex(x=>x[0]===s),pv=i>0?st[i-1]:null,nx=st[i+1],w=[],n=lst(t,'plan').length,go=(v,l,x)=>'<button class="btn ghost sm" data-act="'+(x?'schV':'sub')+'" data-v="'+v+'">'+l+'</button>';
  if(s!=='ov'&&s!=='place'&&!n)w.push(['아직 확정한 일정이 없습니다',s==='alt'?'':go('alt','② 일정 비교·선택으로')]);
  if((s==='sch'||s==='alt')&&n){const D=tbDays(t,tbLive(t)),k=sum(D.map(o=>o.legs.filter(l=>l&&l.free<0).length));if(k)w.push(['확정 일정에서 이동 시간이 모자란 곳이 '+k+'곳 있습니다',s==='sch'?(ui.schV==='map'?'':go('map','🗺️ 지도·이동 시간에서 보기',1)):go('sch','③ 확정 일정 편집으로')])}
  if(s==='sch'&&n){const e=estByCat(t),b=t.bud||{},d=sum(CATS.map(c=>e[c]?Math.round(e[c])-num(b[c]):0));if(Math.abs(d)>=1000)w.push(['일정 비용이 지금 예산보다 '+won(Math.abs(d))+' '+(d>0?'많습니다':'적습니다'),go('bud','④ 예산에서 맞추기')])}
  if(s==='bud'||s==='save')w.push(['금액이 맞지 않으면 일정부터 고치세요',go('sch','③ 확정 일정 편집으로')+(s==='save'?go('bud','④ 예산으로'):'')]);
  return '<div class="flnav">'+(w.length?'<div class="flw">'+w.map(x=>'<div><span>↩ '+x[0]+'</span>'+(x[1]||'')+'</div>').join('')+'</div>':'')+'<div class="flb">'+(pv?'<button class="btn ghost" data-act="sub" data-v="'+pv[0]+'">‹ 이전: '+pv[1]+'</button>':'<span></span>')+(nx?'<button class="btn" data-act="sub" data-v="'+nx[0]+'">다음: '+nx[1]+' ›</button>':'<button class="btn" data-act="menu" data-v="prep">다음: 준비 단계로 ›</button>')+'</div></div>'}
function tbMapHtml(t,D){const sel=tbDaySel(t);return '<div class="chips wrap tbd"><button class="fc '+(sel==='all'?'on':'')+'" data-act="tbDay" data-v="all">전체</button>'+D.map(o=>'<button class="fc '+(sel===o.d?'on':'')+'" data-act="tbDay" data-v="'+o.d+'">D'+(o.i+1)+' '+md(o.d)+'</button>').join('')+'</div><div class="tbm"><div id="tbmap" role="img" aria-label="선택한 날짜의 이동 경로 지도"></div><div class="tbl">'+
      (sel==='all'?D.map(o=>'<div class="card tbs" data-act="tbDay" data-v="'+o.d+'"><h3 style="color:'+DAY_COLORS[o.i%8]+'">D'+(o.i+1)+' '+md(o.d)+'</h3><div>'+o.st.map(s=>esc(s.name)).join(' → ')+'</div><div class="note">'+(tbSum(o.legs)||'이동 정보 없음')+'</div></div>').join(''):tbList(t,D.find(o=>o.d===sel)))+'</div></div>'+
      '<div class="note" style="margin-top:8px">이동 시간은 추정값이고 교통 상황은 반영하지 않습니다. 차·택시·도보 선은 실제 도로를 따라 그립니다. 전철·버스는 노선을 받아 올 수 없어 점선으로 곧게 이었으니 구간의 <b>길찾기</b>를 눌러 확인하세요. 실제 시간을 확인했으면 구간의 ✏️를 눌러 고치세요. 고친 값은 이 여행을 함께 쓰는 기기에도 보입니다.</div>'}

/* ② 전체 안 한눈에 비교: 날짜별 핵심 일정 + 분류별 예산을 안끼리 나란히 */
const TBA_CATS=['항공','숙박','교통','식비','입장·체험','쇼핑','기타'];
function tbaCost(t,p){const o={};TBA_CATS.forEach(c=>o[c]=0);tbItems(t,p).forEach(x=>{const v=num(x.cost);if(!v)return;const c=TBA_CATS.indexOf(x.cat)>=0?x.cat:'기타';o[c]+=v});return o}
function viewTBAll(t){
  const all=tbPlans(t);if(!ui.tbaHide||ui.tbaHide._tid!==t.id){const ds=new Set(tripDays(t));ui.tbaHide={_tid:t.id};all.forEach(p=>{if(!tbItems(t,p).some(x=>ds.has(x.date)))ui.tbaHide[p.id]=true})}const hide=ui.tbaHide,ps=all.filter(p=>!hide[p.id]),lv=altLive(t),days=tbExtDays(t,ps.flatMap(p=>tbItems(t,p)));
  let h='<div class="card tba"><h3>👀 비교할 안 고르기 <span class="note">누르면 표에서 빼거나 넣습니다</span></h3><div class="chips wrap">'+all.map(p=>'<button class="fc '+(hide[p.id]?'':'on')+'" data-act="tbaTg" data-v="'+esc(p.id)+'">'+esc(p.name)+'</button>').join('')+'</div></div>';
  if(!ps.length)return h+'<div class="empty">비교할 안을 하나 이상 골라 주세요</div>';
  /* 공통 항공(예약 탭) — 일정에 항공 비용이 없으면 모든 안에 같은 금액으로 더함 */
  const air=sum(lst(t,'res').filter(r=>r.type==='항공'&&r.status!=='취소'&&(r.cur||'KRW')==='KRW').map(r=>num(r.cost)));
  const C=ps.map(p=>{const o=tbaCost(t,p);if(!o['항공']&&air)o['항공']=air;o._tot=sum(TBA_CATS.map(c=>o[c]));return o});
  const th='<tr><th class="tbh0"></th>'+ps.map(p=>'<th>'+esc(p.name)+(p.id===lv||p.id==='_cur'?'<div><span class="chip ok">확정</span></div>':(t.alts||{})[p.id]?'<div><button class="btn ghost sm" data-act="altDel" data-v="'+esc(p.id)+'" title="이 안을 비교에서 지웁니다">🗑️ 안 삭제</button></div>':'')+'</th>').join('')+'</tr>';
  /* 1) 일정 나란히 */
  const items=ps.map(p=>tbItems(t,p));
  const brief=x=>{const [a,pl]=tbSplit(x);return '<div class="tbai'+(x.pick?' pk':'')+'"><time>'+esc(x.time||'')+'</time><span><b>'+esc(a)+'</b>'+(pl?' '+esc(pl):'')+'</span></div>'};
  const key=x=>!MOVE_RX.test(String(x.title||'').trim())&&x.cat!=='항공';
  let rows='<tr><th class="tbh0">한 줄 요약</th>'+ps.map(p=>'<td class="note">'+esc(p.why||'')+'</td>').join('')+'</tr>';
  rows+='<tr><th class="tbh0">숙소</th>'+items.map(L=>'<td>'+[...new Set(L.filter(x=>x.cat==='숙박').map(x=>tbSplit(x)[1]||x.place).filter(Boolean))].map(esc).join('<br>')+'</td>').join('')+'</tr>';
  rows+='<tr><th class="tbh0">렌터카</th>'+items.map(L=>{const ds=[...new Set(L.filter(x=>/렌터카/.test(x.title||'')).map(x=>x.date))];return '<td>'+(ds.length?'🚙 '+ds.map(md).join(' ~ '):'없음 (대중교통·택시)')+'</td>'}).join('')+'</tr>';
  days.forEach((d,i)=>{rows+='<tr><th class="tbh0" style="--dc:'+DAY_COLORS[i%8]+'"><b>D'+(i+1)+'</b><br>'+md(d)+'</th>'+items.map(L=>'<td>'+L.filter(x=>x.date===d&&key(x)).map(brief).join('')+'</td>').join('')+'</tr>'});
  h+='<div class="card tba"><h3>🗓️ 날짜별 일정 나란히 보기 <span class="note">이동·항공 줄은 빼고, ⭐ 핵심 일정은 굵게 표시</span></h3><div class="tbaw"><table class="tbat"><thead>'+th+'</thead><tbody>'+rows+'</tbody></table></div></div>';
  /* 2) 분류별 예산 */
  const cell=(v,arr)=>{const nz=arr.filter(x=>x>0),mn=Math.min(...arr),mx=Math.max(...arr),cls=arr.length>1&&mn!==mx?(v===mn?'lo':v===mx?'hi':''):'';return '<td class="n '+cls+'">'+(v?won(v):'-')+'</td>'};
  let br='';TBA_CATS.forEach(c=>{const arr=C.map(o=>o[c]);if(!arr.some(x=>x))return;br+='<tr><th class="tbh0">'+c+(c==='항공'&&air?'<div class="note">예약 탭 공통</div>':'')+'</th>'+arr.map(v=>cell(v,arr)).join('')+'</tr>'});
  const tots=C.map(o=>o._tot),mn=Math.min(...tots);
  br+='<tr class="tot"><th class="tbh0">합계</th>'+tots.map(v=>cell(v,tots)).join('')+'</tr>';
  br+='<tr><th class="tbh0">가장 싼 안과 차이</th>'+tots.map(v=>'<td class="n">'+(v===mn?'<span class="chip ok">최저</span>':'+'+won(v-mn))+'</td>').join('')+'</tr>';
  const mx=Math.max(1,...tots),COL={'항공':'#64748b','숙박':'#6366f1','교통':'#0284c7','식비':'#f97316','입장·체험':'#8b5cf6','쇼핑':'#ec4899','기타':'#94a3b8'};
  const bars='<div class="tbab">'+ps.map((p,k)=>'<div class="tbabr"><span>'+esc(p.name)+'</span><div class="tbabt" style="width:'+Math.round(C[k]._tot/mx*100)+'%">'+TBA_CATS.filter(c=>C[k][c]).map(c=>'<i title="'+c+' '+won(C[k][c])+'" style="flex:'+C[k][c]+';background:'+COL[c]+'"></i>').join('')+'</div><b>'+man(C[k]._tot)+'</b></div>').join('')+'<div class="tbabl">'+TBA_CATS.map(c=>'<span><i style="background:'+COL[c]+'"></i>'+c+'</span>').join('')+'</div></div>';
  h+='<div class="card tba"><h3>💰 분류별 예산 비교 <span class="note">일정에 적은 비용 합계 · 초록=가장 적음, 빨강=가장 많음</span></h3>'+bars+'<div class="tbaw"><table class="tbat"><thead>'+th+'</thead><tbody>'+br+'</tbody></table></div><div class="note" style="margin-top:6px">숙박 비용은 숙박 일정 줄(체크인)에 적은 금액, 항공은 예약 탭의 금액입니다. 추정 금액이 섞여 있으니 예약 전에 다시 확인하세요.</div></div>';
  return h}
function viewTB(t){const ps=tbPlans(t),v=ui.tbV||'plan';let h='';
  const a=tbCur(t),lv=altLive(t),cost=p=>sum(tbItems(t,p).map(x=>num(x.cost))),mx=Math.max(1,...ps.map(cost));
  h+='<div class="tbp">'+ps.map(p=>'<button class="'+(p.id===a.id?'on':'')+'" data-act="tbAlt" data-v="'+esc(p.id)+'"><b>'+esc(p.name)+'</b>'+(p.id===lv||p.id==='_cur'?'<em>확정 일정</em>':'')+'<span>일정 비용 '+won(cost(p))+'</span><i style="width:'+Math.round(cost(p)/mx*100)+'%"></i></button>').join('')+'</div>'+'<div class="tbact"><div>'+(a.why?esc(a.why):'')+'</div><div class="btns">'+(a.id===lv||a.id==='_cur'?'<span class="chip ok">✓ 지금 확정한 안</span><button class="btn sm" data-act="goSch">③에서 편집 ›</button>':'<button class="btn sm" data-act="altApply" data-v="'+a.id+'">✅ 이 안으로 확정</button><button class="btn ghost sm" data-act="altEdit" data-v="'+a.id+'">✏️ 이 안 고치기</button>')+(a.id==='_cur'?'':'<button class="btn ghost sm" data-act="altRev" data-v="'+a.id+'">🤖 AI에게 검토 부탁</button>')+'</div></div>';
  const D=tbDays(t,a);
  if(v==='map')return h+tbMapHtml(t,D);
  h+='<div class="tbg">'+D.map(o=>'<section><h3 style="--dc:'+DAY_COLORS[o.i%8]+'">D'+(o.i+1)+' '+md(o.d)+'<button class="btn ghost sm" data-act="tbGo" data-v="'+o.d+'">🗺️ 동선</button></h3><div class="note">'+(tbSum(o.legs)||'&nbsp;')+'</div>'+(o.items.length?o.items.map(x=>{const [act,pl]=tbSplit(x),c=x._c||lnPlace(t,'plan',x),im=x.pick?tbSrc(c):'';return '<div class="tbi'+(x.pick?' pk':'')+'"><time>'+esc(x.time||'')+'</time><div>'+(x.pick?'<em>오늘의 핵심</em>':'')+'<b>'+esc(act)+'</b>'+(pl?'<div>'+esc(pl)+'</div>':'')+(im?'<img src="'+esc(im)+'" alt="'+esc(tbPlace(x))+'" loading="lazy" referrerpolicy="no-referrer">':'')+(x.memo?'<div class="note">'+esc(x.memo)+'</div>':'')+(x.chk?'<div class="note">☑ 확인: '+esc(x.chk)+'</div>':'')+'<div class="tbk"><a href="'+esc(placeLink(t,x))+'" target="_blank" rel="noopener">지도</a>'+(num(x.cost)?'<span>'+won(num(x.cost))+'</span>':'')+'</div></div></div>'}).join(''):'<div class="note" style="padding:14px 0">일정이 없습니다</div>')+'</section>').join('')+'</div><div class="note" style="margin-top:10px">일정 비용은 예약 탭에만 적은 금액(항공 등)을 포함하지 않습니다. 전체 예산은 예산 계획에서 확인하세요.</div>';
  return h}
function tbList(t,o){if(!o)return'';return '<div class="card"><h3>D'+(o.i+1)+' '+md(o.d)+'</h3><div class="tbt">'+(tbSum(o.legs)||'이동 정보 없음')+'</div>'+(o.st.length?o.st.map((s,k)=>{const l=o.legs[k],n=o.st[k+1];
  return '<div class="tbr"><span class="mpn" style="background:'+DAY_COLORS[o.i%8]+'">'+(k+1)+'</span><div><b>'+esc(s.name)+'</b><div class="note">'+esc(s.act)+(s.c?'':' · 위치 미확인')+'</div></div><time>'+esc(s.t||'')+'</time></div>'+
  (l?'<div class="tbv" style="--c:'+(TB_COL[l.how]||'#64748b')+'"><b>'+TB_IC[l.how]+' '+l.how+(l.m?' 약 '+durTxt(l.m):'')+'</b>'+(l.how==='항공'?'':'<span class="note"> '+(l.km<1?Math.round(l.km*1000)+'m':l.km.toFixed(1)+'km')+(l.rd?' 도로 기준':' 직선')+(l.fix?' · 직접 고침':'')+'</span><button class="ib sm" data-act="tbLeg" data-v="'+tbKey(s.c,n.c)+'" data-m="'+l.m+'" data-h="'+l.how+'" data-n="'+esc(s.name+' → '+n.name)+'" aria-label="이동 시간 고치기">✏️</button>'+(l.free==null?'':l.free<0?'<div class="bad">다음 일정에 약 '+durTxt(-l.free)+' 늦을 수 있습니다</div>':l.free<10?'<div>여유 '+l.free+'분, 빠듯합니다</div>':'<div class="note">여유 약 '+durTxt(l.free)+'</div>')+'<a href="'+esc(tbDir(t,s,n,l))+'" target="_blank" rel="noopener">길찾기</a>')+'</div>':n?'<div class="tbv" style="--c:var(--line)"><span class="note">'+(s.c&&n.c?'같은 장소':'위치를 지정하면 이동 시간이 나옵니다')+'</span></div>':'')}).join(''):'<div class="note">일정이 없습니다</div>')+'</div>'}
async function mountTB(t){const el0=$('#tbmap');if(!el0)return;loadCss('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css');
  try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js')}catch(e){el0.innerHTML='<div class="empty">지도를 불러오지 못했습니다. 오른쪽(아래) 이동 목록은 그대로 쓸 수 있습니다.</div>';return}
  const el=$('#tbmap');if(!el||!window.L||el._leaflet_id)return;const a=tbAct(t);if(!a)return;const sel=tbDaySel(t),D=tbDays(t,a).filter(o=>sel==='all'||o.d===sel),ctr=num(t.lat)?{lat:+t.lat,lng:+t.lng}:null,ok=s=>s.c&&!(ctr&&!isDom(t)&&hav(ctr,s.c)>300);
  tbmap=L.map(el,{zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView(ctr?[ctr.lat,ctr.lng]:[36.5,127.8],ctr?10:6);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(tbmap);
  const pins=[],bd=[],want=[];D.forEach(o=>{o.legs.forEach((l,k)=>{const p=o.st[k],n=o.st[k+1];if(!l||!ok(p)||!ok(n))return;const v=rtOf(p.c,n.c,l.how),A=[p.c.lat,p.c.lng],Z=[n.c.lat,n.c.lng],pts=v?[A].concat(rtLine(v.g),[Z]):[A,Z];want.push({a:p.c,b:n.c,h:l.how});if(v)pts.forEach(x=>bd.push(x));const line=L.polyline(pts,{color:sel==='all'?DAY_COLORS[o.i%8]:TB_COL[l.how],weight:5,opacity:.85,dashArray:l.how==='도보'?'1 9':l.how==='대중교통'?'12 8':null}).addTo(tbmap);
      if(sel!=='all')line.bindTooltip(TB_IC[l.how]+' '+l.how+' 약 '+durTxt(l.m),{permanent:l.m>=15,direction:'center',className:'tbtip'})});
    o.st.forEach((s,k)=>{if(!ok(s))return;bd.push([s.c.lat,s.c.lng]);const z=pins.find(z=>hav(z.c,s.c)<.06),lb=sel==='all'?'D'+(o.i+1):k+1;if(z){if(z.l.indexOf(lb)<0)z.l.push(lb)}else pins.push({c:s.c,n:s.name,l:[lb],i:o.i})})});
  pins.forEach(z=>{const tx=z.l.join('·'),w=Math.max(28,tx.length*8+14);L.marker([z.c.lat,z.c.lng],{icon:L.divIcon({className:'',html:'<div class="tbpin" style="background:'+DAY_COLORS[z.i%8]+'">'+tx+'</div>',iconSize:[w,28],iconAnchor:[w/2,14]}),title:z.n}).addTo(tbmap).bindPopup('<b>'+esc(z.n)+'</b>')});
  if(bd.length>1)tbmap.fitBounds(bd,{padding:[46,46],maxZoom:16,animate:false});else if(bd.length)tbmap.setView(bd[0],14);rtFill(want)}
function tbStop(){if(tbmap){try{tbmap.stop();tbmap.remove()}catch(e){}tbmap=null}}

function navOpen(m){const o=(ui.navOpen||{})[m];return o!=null?o:(ui.menu===m)}
function navHtml(){const t=T();return MENUSF().map(m=>{const sb=SUBSF()[m[0]],hasSub=isJ()&&sb&&sb.length>1,canOpen=hasSub,op=canOpen&&navOpen(m[0]);
  let h='<button class="nm '+(ui.menu===m[0]?'on':'')+'" data-act="navMenu" data-v="'+m[0]+'"><span>'+m[2]+'</span>'+m[1]+(canOpen?'<i class="car'+(op?' op':'')+'" data-act="navTog" data-v="'+m[0]+'" role="button" aria-label="'+(op?'접기':'펼치기')+'">▸</i>':'')+'</button>';
  if(op&&hasSub)h+='<div class="navtrips navsub">'+sb.map(x=>'<button class="'+(ui.menu===m[0]&&sub()===x[0]?'on':'')+'" data-act="navSub" data-m="'+m[0]+'" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  if(m[0]==='home'&&trips().length)h+='<div class="navtrips"><div class="navlab">여행 선택</div>'+tripsBy().map(g=>'<div class="navsc">'+g[0]+'</div>'+g[1].map(x=>'<button class="'+(t&&x.id===t.id&&TRIP_MENUS.indexOf(ui.menu)>=0?'on':'')+'" data-act="openTrip" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+'</button>').join('')).join('')+'<button data-act="newTrip">＋ 새 여행</button></div>';
  return h}).join('')}
function footHtml(){return '여행크루 J&amp;P'+(IS_DALA?' · DALA 가족용':' · 공개용')+' <b>v'+APP_VER+'</b> ('+APP_BUILD+' 빌드) · '+(isJ()?'꼼꼼J모드':'간편P모드')+' · 데이터 최종 업데이트 <b>'+dtStr(S.meta.updated)+'</b> · '+esc(sync.msg)+'<br><span>환율 open.er-api·Frankfurter · 날씨 Open-Meteo · 지도 Google·OpenStreetMap · 뉴스 Google News</span>'}
const FAB={money:{_:'exp'},plan:{sch:'plan',place:'places',save:'deps'},prep:{res:'res',todo:'todos',fx:'fxb'},go:{today:'exp',exp:'exp',quick:'exp'},home:{_:'event'},explore:{docs:'doc'}};
/* 예전 화면 이름(지도·여행 보드)으로 들어오면 합쳐진 새 화면으로 보낸다 */
function planNorm(){const v=ui.sub.plan;if(v==='map'){ui.sub.plan='sch';ui.schV='pin'}else if(v==='tb'&&isJ()){ui.sub.plan='alt'}if(ui.tbV==='cand')ui.tbV='plan'}
const onPin=()=>ui.menu==='plan'&&sub()==='sch'&&ui.schV==='pin'&&!seOn(T());
const tbMapOn=()=>ui.menu==='plan'&&!seOn(T())&&(sub()==='sch'?ui.schV==='map':sub()==='alt'&&ui.tbV==='map'&&!(ui.ab&&T()&&ui.ab.tid===T().id));
function render(){
  modeNorm();planNorm();
  if(lmap&&!(onPin()&&ui.mapMode==='osm')){try{lmap.remove()}catch(e){}lmap=null}
  tbStop();ui._w=window.innerWidth>=1024;
  const t=T();if(t)cfg.cur=t.id;
  $('#hdr').innerHTML=headerHtml();$('#nav').innerHTML=navHtml();
  let h='',s=sub();try{
  if(ui.menu==='home')h=!trips().length?startScreen():(isJ()?viewHome():viewHomeP());
  else if(ui.menu==='rate')h='<div class="pgback"><button class="btn ghost sm" data-act="back">‹ 돌아가기</button><b>💱 환율</b></div>'+viewFx();
  else if(ui.menu==='explore')h=(isJ()?'':'<div class="pgback"><button class="btn ghost sm" data-act="menu" data-v="home">‹ 홈으로</button><b>새 여행 계획</b></div>')+subtabs()+({month:viewMonth,aicmp:viewAICmp,mile:viewMile,hol:viewHolList,ai:viewAI,docs:viewDocs}[s])();
  else if(ui.menu==='prep'&&s==='master')h=subtabs()+viewMaster();
  else if(!t)h=noTrip();
  else{
    ui.packTrip=t.id;
    const J=isJ();h=(J?tripChips(t,'openTripKeep','mob'):'')+tripHead(t)+(J?'<div class="tbar">'+stageBar(t)+'<div class="tbar2">'+subtabs()+askBar(t,s)+'</div></div>':'');
    if(!J){const bk='<div class="pgback"><button class="btn ghost sm" data-act="menu" data-v="prep">‹ 준비로</button></div>';
      h+=ui.menu==='plan'?viewPPlan(t):ui.menu==='money'?viewQuick(t):ui.menu==='ask'?'<div id="askBox" class="card askp">'+askHtml(t)+'</div>':ui.menu==='prep'&&s!=='shop'?(ui.sub.prep='easy',viewPPrep(t)):bk+(ui.menu==='prep'?viewShop(t):ui.menu==='go'?viewGuide(t):viewShare(t))}
    else
    if(ui.menu==='plan')h+=({ov:viewTripOv,sch:viewSchTab,alt:viewAltTab,place:viewPlace,bud:viewBud,save:viewSave}[s])(t)+flowNav(t,s);
    else if(ui.menu==='prep')h+=({res:viewRes,todo:viewTodo,chk:viewPackChk,shop:viewShop,fx:viewFxPrep}[s])(t);
    else if(ui.menu==='go')h+=({today:viewToday,exp:viewExp,guide:viewGuide}[s])(t);
    else if(ui.menu==='review')h+=({cmp:viewCmp,stat:viewStat,mycmp:viewTripsCmp,share:viewShare}[s])(t);
  }
  }catch(e){console.error(e);/* 한 화면에서 오류가 나도 메뉴 이동은 되게: 오류 내용과 복구 버튼을 보여 준다 */
    h=(ui.menu==='explore'||ui.menu==='home'||ui.menu==='rate'||!t?subtabs():tripHead(t)+(isJ()?subtabs():''))+'<div class="card"><h3>⚠️ 이 화면을 여는 중 오류가 났습니다</h3><div class="note">다른 메뉴는 그대로 쓸 수 있습니다. 아래 내용을 알려 주시면 고치겠습니다.</div><pre class="mono" style="white-space:pre-wrap;font-size:12px;background:var(--bg2,#f3f4f6);padding:8px;border-radius:8px">'+esc(String(e&&e.message||e))+'\n'+esc(String(e&&e.stack||'').split('\n').slice(1,4).join('\n'))+'</pre><div class="btns">'+(ui.menu==='explore'?'<button class="btn" data-act="aiReset">🧭 AI 탐색 1단계부터 다시 보기</button>':'')+'<button class="btn ghost" data-act="menu" data-v="home">🏠 홈으로</button></div></div>'}
  const fb=FAB[ui.menu]&&(FAB[ui.menu][s]||FAB[ui.menu]._);
  if(fb&&(isJ()||ui.menu==='money')&&(t||(ui.menu==='home'&&trips().length)||s==='docs'))h+='<button class="fab" data-act="fab" data-v="'+fb+'" aria-label="추가">＋</button>';
  const keep=window.scrollY,ae=document.activeElement,af=ae&&ae.classList&&ae.classList.contains('kg')?{id:ae.dataset.id,f:ae.dataset.f}:null,ak=ae&&/^ak(Req|Json)$/.test(ae.id)?[ae.id,ae.selectionStart,ae.selectionEnd]:null;
  try{h=patchBanner()+h}catch(e){console.error(e)}
  $('#main').innerHTML=h;$('#foot').innerHTML=footHtml();window.scrollTo(0,keep);
  if(ak){const x=$('#'+ak[0]);if(x&&x!==ae){x.focus({preventScroll:true});x.setSelectionRange(ak[1],ak[2])}}
  if(af){const x=document.querySelector('.kg[data-id="'+af.id+'"][data-f="'+af.f+'"]');if(x)x.focus({preventScroll:true})}
  const on=$('#nav > button.on');if(on&&!ui._w)on.scrollIntoView({inline:'nearest',block:'nearest'});
  if(t&&onPin()&&ui.mapMode==='osm')mountMap(t);
  if(t&&onPin()&&ui.mapMode==='k')mountKakao(t);
  if(t&&tbMapOn())mountTB(t);
  if(ui.menu==='plan'&&s==='place'&&t)setTimeout(()=>photoQueue(t),50);
  if(ui.menu==='rate'){mountFx();mountDenom(ui.fxCur)}
  if(ui.menu==='prep'&&s==='fx'&&t&&t.cur&&t.cur!=='KRW'){const el=$('#fxprepChart');fxSeries(t.cur,90).then(p=>{if(el)el.innerHTML=lineChart(p.map(x=>[x[0],x[1]*fxUnit(t.cur)]),640,180)}).catch(e=>{if(el)el.textContent='추이를 불러오지 못했습니다: '+(e.message||'')})}
  if(ui.menu==='explore'&&s==='docs'){const d=S.docs[ui.doc]||Object.values(S.docs).sort((a,b)=>(a.ts||0)-(b.ts||0))[0];const f=$('#docv');if(f&&d&&d.html)f.srcdoc=d.html}
  renderTicker();setTop();saveCfg();
}

/* ================= 액션 ================= */
/* 검색어 후보: '점심 — 금수강산막국수' → 금수강산막국수, '가평양떼목장 — 양 먹이주기' → 가평양떼목장, 괄호·소요시간 제거 */
const MEALW=/^(아침|점심|저녁|간식|브런치|야식|입실|퇴실|체크인|체크아웃|장보기|카페|휴식|숙소|출발|도착|이동)$/;
function geoTerms(name,place,q){const out=[],add=x=>{x=String(x||'').replace(/\(.*?\)|\[.*?\]/g,' ').replace(/\s+/g,' ').trim();if(x&&x.length>=2&&out.indexOf(x)<0)out.push(x)};
  add(place);const parts=String(name||'').split(/\s*[—–\-:·|]\s*/).map(x=>x.trim()).filter(Boolean);parts.filter(x=>!MEALW.test(x.replace(/\s/g,''))).forEach(add);add(name);const w=String(name||'').replace(/\(.*?\)|\[.*?\]/g,' ').trim().split(/\s+/);if(w.length>1&&w[0].length>=3&&!MEALW.test(w[0]))add(w[0]);if(hasHangul(name)||!q)return out;add(q);return out}
async function geoFind(name,place,q,t){t=t||T();const ts=geoTerms(name,place,q);if(!isDom(t)&&q){const i=ts.indexOf(q);if(i>0)ts.splice(i,1);if(i!==0)ts.unshift(q)}let net=0;for(const term of ts){try{const g=await geocode(term,1,t);if(g[0])return Object.assign({term},g[0])}catch(e){if(e.message==='net'&&++net>=2)return{net:true}}}return null}
async function geoPendingRun(t){await tripCtrFix(t);t=S.trips[t.id]||t;const ps=(t.model===2?pinsSorted(t).map(p=>Object.assign({},p,{_r:pinRef(t,p.id)})).filter(p=>p._r&&p._r.k!=='home'):lst(t,'pins').map(p=>Object.assign({},p,{_r:{k:'pins',id:p.id}}))).filter(p=>!hasLL(p)||geoOut(t,p)).map(p=>({k:p._r.k,x:{id:p._r.id},name:p._card?(t.places[p._card]||{}).name||p.name:p.name,place:'',q:p.q,out:hasLL(p)})),pl=t.model===2?[]:lst(t,'plan').filter(p=>(!coordOf(t,p)||(hasLL(p)&&geoOut(t,p)))&&!/^(이동|휴식|취침|귀가|숙소 휴식)/.test(p.title||'')).map(p=>({k:'plan',x:p,name:p.title,place:p.place,q:''})),all=ps.concat(pl);
  if(!all.length)return toast('위치 미확인 항목이 없습니다');toast('위치 미확인 '+all.length+'곳 검색 중…');let i=0,ok=0;const miss=[];
  const step=()=>{if(i>=all.length){ui.geoMiss=miss;toast('위치 확인 '+ok+' / '+all.length+(miss.length?' · 남은 곳은 "지도에서 위치 지정"으로':''));render();return}const it=all[i++];
    geoFind(it.name,it.place,it.q,t).then(g=>{const B='trips/'+t.id+'/'+it.k+'/'+it.x.id+'/';if(g&&g.net){i=all.length;ui.geoMiss=miss;toast('위치 검색 서비스에 연결하지 못했습니다. 잠시 뒤 다시 눌러 주세요 ('+ok+'곳 완료)');render();return 'stop'}if(g){ok++;put(B+'lat',g.lat,true);put(B+'lng',g.lng,true);put(B+'addr',null,true)}else{miss.push(it.name);if(it.out&&!isDom(t)){put(B+'lat',null,true);put(B+'lng',null,true)}}}).catch(()=>miss.push(it.name)).then(x=>{if(x!=='stop')setTimeout(step,useKakao(it.name,t)?200:1100)})};step()}
const A={
  menu(d){ui.menu=d.v;render();window.scrollTo(0,0)},
  aiReset(){ui.aiStep=1;ui.aiParsed=null;ui.sub.explore='ai';render();window.scrollTo(0,0)},
  navMenu(d){const m=d.v;ui.navOpen=ui.navOpen||{};if(ui.menu===m&&matchMedia('(min-width:1024px)').matches){ui.navOpen[m]=!navOpen(m);render();return}ui.navOpen[m]=true;A.menu(d)},
  navTog(d){ui.navOpen=ui.navOpen||{};ui.navOpen[d.v]=!navOpen(d.v);render()},
  navSub(d){ui.menu=d.m;ui.sub[d.m]=d.v;render();window.scrollTo(0,0)},
  sub(d){ui.sub[ui.menu]=d.v;render();window.scrollTo(0,0)},
  msub(d){ui.msub=d.v;render()},
  tbV(d){ui.tbV=d.v;render()},tbaTg(d){ui.tbaHide=ui.tbaHide||{};ui.tbaHide[d.v]=!ui.tbaHide[d.v];render()},tbAlt(d){ui.tbAlt=d.v;render()},tbDay(d){ui.tbDay=d.v;render()},schV(d){ui.schV=d.v;render();window.scrollTo(0,0)},goSch(){ui.menu='plan';ui.sub.plan='sch';ui.schV='list';render();window.scrollTo(0,0)},
  tbGo(d){ui.tbV='map';ui.tbDay=d.v;render();window.scrollTo(0,0)},
  tbLike(d){const t=T(),x=((t||{})[d.k]||{})[d.v];if(x)put('trips/'+t.id+'/'+d.k+'/'+x.id+'/like',x.like?null:true)},
  tbLeg(d){ui.tbLk=d.v;openSheet('이동 시간 고치기','<div style="margin-bottom:10px"><b>'+esc(d.n)+'</b></div><label class="note" for="tbh">이동 방법</label><select class="inp" id="tbh">'+TB_HOW.map(x=>'<option'+(x===d.h?' selected':'')+'>'+x+'</option>').join('')+'</select><label class="note" for="tbmi" style="display:block;margin-top:10px">걸리는 시간(분)</label><input class="inp" id="tbmi" type="number" inputmode="numeric" min="1" max="1440" value="'+num(d.m)+'"><div class="note" style="margin-top:8px">같은 두 장소 사이의 이동은 모든 안에 함께 적용됩니다.</div><div class="btns" style="margin-top:12px"><button class="btn" data-act="tbLegSave">저장</button><button class="btn ghost" data-act="tbLegReset">추정값으로 되돌리기</button></div>')},
  tbLegSave(){const t=T(),m=Math.round(num($('#tbmi').value));if(!t||!ui.tbLk)return;if(m<1||m>1440)return toast('1~1440분 사이로 입력해 주세요');const how=$('#tbh').value;closeModal();put('trips/'+t.id+'/legFix/'+ui.tbLk,{m,how});toast('이동 시간을 저장했습니다')},
  tbLegReset(){const t=T();if(!t||!ui.tbLk)return;closeModal();put('trips/'+t.id+'/legFix/'+ui.tbLk,null);toast('추정값으로 되돌렸습니다')},
  openTrip(d){cfg.cur=d.v;const st=tripStage(S.trips[d.v]||{})[1];ui.menu=st==='on'?'go':st==='post'?'review':st==='prep'?'prep':'plan';ui.day=null;ui.eday=null;ui.mapDay='all';render();window.scrollTo(0,0)},
  goMyCmp(){ui.menu='review';ui.sub.review='mycmp';render();window.scrollTo(0,0)},
  pkCopy(){const t=T();copyText(pkText(t));toast('피클 AI용 목록을 복사했습니다 · 피클 AI 대화창에 붙여넣으세요')},pkView(){ui.pkView=!ui.pkView;render()},
  async lnAlignAll(){const t=T();toast('가볼곳 정보로 맞추는 중…');const r=await lnAlign(t);toast(r.fixed?'지도 핀·일정 '+r.fixed+'곳을 가볼곳 정보로 맞췄습니다'+(r.geo?' (위치 새로 찾음 '+r.geo+'곳)':''):'바꿀 곳이 없습니다');render()},
  async homeFind(){const q=(($('#homeQ')||{}).value||'').trim();if(!q)return;const box=$('#homeRes');box.innerHTML='<div class="note">검색 중…</div>';let rs=[];try{rs=await placeLookup(q)}catch(e){}ui.homeRes=rs;box.innerHTML=rs.length?rs.slice(0,5).map((r,i)=>'<div class="msc" data-act="homeSet" data-v="'+i+'"><b>'+esc(r.name)+'</b><div class="note">'+esc(r.addr||r.full||r.area||'')+'</div></div>').join(''):'<div class="note">결과가 없습니다</div>'},
  homeSet(d){const r=(ui.homeRes||[])[+d.v];if(!r)return;put('prefs/home',{name:'집',q:(($('#homeQ')||{}).value||r.name).trim(),lat:+(+r.lat).toFixed(6),lng:+(+r.lng).toFixed(6),addr:r.addr||r.full||''});toast('집 위치를 저장했습니다');openSettings()},
  migView(){migSheet(T())},
  async migGo(){const t=T();const ch={};document.querySelectorAll('.migsel').forEach(x=>ch[x.dataset.k]=x.value);if(!confirm('"'+t.name+'"을(를) 장소 카드 구조로 합칠까요?\n실행 전에 전체 백업을 자동으로 만듭니다.'))return;closeModal();toast('백업 후 합치는 중…');try{const r=await migRun(t,ch);toast('합치기 완료 · 새 카드 '+r.card+' · 연결 '+r.link+' · 중복 일정 '+r.out+'개 보관 · 핀 '+r.pin+'개 정리'+(r.home?' · 집 '+r.home+'줄':''));lnAlign(S.trips[t.id]).then(()=>render())}catch(e){toast('합치기 중 오류: '+e.message+' — 백업으로 되돌릴 수 있습니다')}render()},migBackup(){migBackup()},
  kCand(){ui.kCand=ui.kCand===false;render()},
  async candGeo(){const t=T(),ms=mapCands(t).miss;if(!ms.length)return;toast('가볼곳 '+ms.length+'곳 위치 찾는 중…');let ok=0;for(const x of ms){try{const g=await geocode(x.q||x.name,1,t);if(g[0]){writeLoc(S.trips[t.id],{k:'places',id:x.id},g[0].lat,g[0].lng,'');ok++}}catch(e){if(e.message==='net')break}if(!isDom(t))await new Promise(r=>setTimeout(r,1100))}toast('가볼곳 '+ok+'/'+ms.length+'곳 위치를 찾았습니다');render()},
  msApp(d){ui.msApp=d.v;render()},
  msTgl(d){const t=T(),app=ui.msApp||(isDom(t)?'k':'g'),cur=((t.mapSave||{})[d.v]||{})[app];put('trips/'+t.id+'/mapSave/'+d.v+'/'+app,cur?null:1)},
  msNext(){const t=T(),app=ui.msApp||(isDom(t)?'k':'g'),sv=t.mapSave||{},x=msItems(t).find(i=>!(sv[i.k]||{})[app]);if(!x)return toast('모두 저장했습니다');const l=msLinks(t,x).find(l=>l[0]===app)||msLinks(t,x)[0];msOpened(x.k,l[0]);window.open(l[2],'tcmap_'+l[0])},
  homeCard(d){if(!isJ()){if(cfg.cur===d.v)return A.openTrip(d);return A.openTripKeep(d)}const f=ui.homeF||[];if(f.length===1&&f[0]===d.v)return A.openTrip(d);ui.homeF=[d.v];render()},
  openTripKeep(d){cfg.cur=d.v;ui.day=null;ui.eday=null;ui.mapDay='all';render()},
  goDay(d){ui.day=d.v;ui.menu='plan';ui.sub.plan='sch';ui.schV='list';render();window.scrollTo(0,0)},
  theme(){cfg.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme();saveCfg();render()},
  newTrip(){openSheet('새 여행 만들기','<div class="ntc"><button class="ntb ai" data-act="ntAI"><span>✨</span><b>AI로 계획 세우기 <em>추천</em></b><small>인원·기간·스타일 몇 가지만 고르면 여행 후보와 일정·예산·준비물까지 한 번에 만들어 줍니다. 정하지 않은 건 비워도 됩니다.</small></button><button class="ntb" data-act="ntManual"><span>✏️</span><b>직접 만들기</b><small>이미 여행지와 날짜를 정했다면 바로 입력하세요.</small></button></div>')},
  shareSheet(){shareSheet()},
  shareGo(d){const ids=[...document.querySelectorAll('.shck:checked')].map(x=>x.value);if(!ids.length)return toast('여행을 하나 이상 고르세요');const html=shareHtml(ids,$('#shMoney').checked),nm=(ids.length===1?S.trips[ids[0]].name:'여행계획'+ids.length+'개').replace(/[^0-9A-Za-z가-힣 _.-]/g,' ').trim()+' '+today()+'.html',file=new File([html],nm,{type:'text/html'});
    const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=nm;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast('파일을 저장했습니다. 카톡·메일로 보내세요')};
    if(d.v==='share'&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:nm}).then(()=>closeModal()).catch(e=>{if(e&&e.name!=='AbortError')dl()})}else{dl();closeModal()}},
  infoEdit(){infoForm(T())},
  infoDef(){const t=T(),d=INFO_DEF[t.cur];if(d)put('trips/'+t.id+'/info',Object.assign({},d,t.info||{}))},
  phPack(d){const t=T(),have=lst(t,'phrases').map(p=>p.ko);let n=0;PHRASE_PACK[d.v].forEach(p=>{if(have.indexOf(p[1])>=0)return;const id=uid();put('trips/'+t.id+'/phrases/'+id,{id,sit:p[0],ko:p[1],local:p[2],pron:p[3],ts:Date.now()+n++},true)});render();toast(d.v+' 회화 '+n+'개를 넣었습니다')},
  phAdd(){phraseForm(T())},noteAdd(){noteForm(T())},
  phSay(d,e){if(e)e.stopPropagation();const t=T(),p=t&&(t.phrases||{})[d.id];if(p&&p.local)phSay(t,p.local,d.s==='1',e&&e.target)},
  editT(d){const t=S.trips[d.t],x=t&&t[d.k]&&t[d.k][d.id];if(x)FORMS[d.k](t,x)},
  tripEdit(){ui.teTab='list';tripEditSheet()},
  teTab(d){ui.teTab=d.v;tripEditSheet()},
  tripRename(d){const t=S.trips[d.v];if(!t)return;const n=prompt('여행 이름',t.name);if(n==null)return;const v=n.trim();if(!v){toast('이름을 입력해 주세요');return}put('trips/'+t.id+'/name',v,true);render();tripEditSheet();toast('이름을 바꿨습니다')},
  tripMove(d){const ts=trips(),i=ts.findIndex(t=>t.id===d.v),j=i+(+d.d);if(i<0||j<0||j>=ts.length)return;const a=ts.slice();[a[i],a[j]]=[a[j],a[i]];a.forEach((t,k)=>put('trips/'+t.id+'/ord',k,true));render();tripEditSheet()},
  tripDel(d){const t=S.trips[d.v];if(!t)return;put('trash/'+t.id,Object.assign(clean(t),{delAt:Date.now()}),true);put('trips/'+t.id,null,true);if(cfg.cur===t.id)cfg.cur=null;ui.homeF=(ui.homeF||[]).filter(x=>x!==t.id);saveCfg();render();tripEditSheet();toast('"'+t.name+'"을(를) 휴지통으로 옮겼습니다')},
  trashRestore(d){const t=(S.trash||{})[d.v];if(!t)return;const r=clean(t);delete r.delAt;put('trips/'+t.id,r,true);put('trash/'+t.id,null,true);render();tripEditSheet();toast('"'+t.name+'"을(를) 복구했습니다')},
  trashDel(d){const t=(S.trash||{})[d.v];if(!t||!confirm('"'+t.name+'"을(를) 완전히 삭제할까요? 되돌릴 수 없습니다.'))return;put('trash/'+t.id,null,true);render();tripEditSheet()},
  trashEmpty(){const n=Object.keys(S.trash||{}).length;if(!n||!confirm('휴지통의 여행 '+n+'개를 완전히 삭제할까요? 되돌릴 수 없습니다.'))return;Object.keys(S.trash).forEach(id=>put('trash/'+id,null,true));render();tripEditSheet();toast('휴지통을 비웠습니다')},
  tripOrdReset(){trips().forEach(t=>put('trips/'+t.id+'/ord',null,true));render();tripEditSheet();toast('출발 날짜순으로 되돌렸습니다')},
  ntAI(){closeModal();ui.menu='explore';ui.sub.explore='ai';ui.aiStep=1;render();window.scrollTo(0,0)},ntManual(){closeModal();tripForm()},editTrip(){closeModal();tripForm(T())},
  day(d){ui.day=d.v;render()},eday(d){ui.eday=d.v;render()},
  plf(d){ui.plf=d.v;render()},
  plRg(d){ui.plRg=d.v;ui.plRe='';render()},
  plRe(d){ui.plRe=d.v;render()},
  plOrd(){ui.plOrd=ui.plOrd==='addr'?'':'addr';if(ui.plOrd)ui.plSort='';render()},pst(d){ui.pst=d.v;render()},pkf(d){ui.pkf=d.v;render()},
  fab(d){const t=T();if(d.v==='event')return eventForm();if(d.v==='doc')return A.docUp();if(t&&FORMS[d.v])FORMS[d.v](t)},
  add(){const k=FAB[ui.menu]&&FAB[ui.menu][sub()];if(k)A.fab({v:k})},
  addPlan(){planForm(T())},addRes(){resForm(T())},addTodo(){const q=document.querySelector('.tdadd input');todoForm(T(),{title:q?q.value.trim():''})},tdDone(){ui.tdDone=!ui.tdDone;render()},addDep(){depForm(T())},addFxb(){fxbForm(T())},addPlace(){placeForm(T())},
  edit(d){if(d.k==='pins'&&/^v:R:/.test(d.id)){const t=T(),x=(t.res||{})[d.id.slice(4)];if(x)FORMS.res(t,x);return}if(d.k==='pins'&&/^[vc]:/.test(d.id)){const t=T(),r=pinRef(t,d.id);if(!r)return;if(r.k==='home')return openSettings();const id=String(d.id).startsWith('v:')?d.id.slice(2):r.id,k=String(d.id).startsWith('v:')?'plan':'places';const x=(t[k]||{})[id];if(x)FORMS[k](t,x);return}const t=T(),src=d.k==='plan'&&seOn(t)?ui.se.plan:t[d.k];const x=src&&src[d.id];if(x)FORMS[d.k](t,x)},
  seOpen(){const t=T();ui.menu='plan';ui.sub.plan='sch';ui.schV='list';seStart(t)},
  seSave(){const t=T();if(!seOn(t))return;const at=Date.now();put('trips/'+t.id+'/planDraft',{plan:seClone(ui.se.plan),at,start:ui.se.start||t.start,end:ui.se.end||t.end,map:seClone(ui.se.map||{}),resMove:!!ui.se.resMove},true);ui.se.dirty=false;ui.se.savedAt=at;seKeep();toast('임시저장했습니다 · 다른 기기에서도 이어서 편집할 수 있습니다');render()},
  seApply(){const t=T();if(seOn(t))seApply(t)},
  seCancel(){if(!ui.se)return;if(ui.se.dirty&&!confirm('임시저장하지 않은 변경이 있습니다. 버리고 닫을까요?\n(남기려면 [취소] 후 💾 임시저장)'))return;seDrop(ui.se.tid);ui.se=null;ui.sePick=null;render()},
  sePick(d,e){if(e)e.preventDefault();ui.sePick=ui.sePick===d.v?null:(d.v||null);render()},
  seMove(d){ui.sePick=d.v?'it:'+d.id:null;render()},
  seGap(d){const t=T();if(ui.sePick)seInsert(t,ui.sePick,+d.v)},
  seAddEnd(d){const t=T();seInsert(t,d.v,null)},
  seDel(d){if(!ui.se)return;delete ui.se.plan[d.id];seMark()},
  seTy(d){ui.seTy=d.v;render()},
  tgl(d){const t=T(),x=t[d.k][d.id];if(x)put('trips/'+t.id+'/'+d.k+'/'+d.id,Object.assign({},x,{[d.f]:!x[d.f]}))},
  tglT(d){const t=S.trips[d.t],x=t&&t[d.k][d.id];if(x)put('trips/'+t.id+'/'+d.k+'/'+d.id,Object.assign({},x,{[d.f]:!x[d.f]}))},
  toPlan(d){const t=T(),x=t.places[d.id];if(x)planForm(t,{from:'place:'+x.id,title:x.name,date:ui.day||tripDefaultDate(t),cat:cardCat(x)})},
  toPin(d){const t=T(),x=t.places[d.id];if(!x)return;if(t.model===2){if(x.status!=='확정')put('trips/'+t.id+'/places/'+x.id+'/status','확정',true);if(!hasLL(x))geocode(x.q||x.name,1,t).then(g=>{if(g[0])writeLoc(S.trips[t.id],{k:'places',id:x.id},g[0].lat,g[0].lng,'');render()}).catch(()=>{});ui.menu='plan';ui.sub.plan='map';ui.mapDay='none';render();return toast('지도에 표시합니다')}if(lst(t,'pins').some(p=>p.place===x.id)){ui.menu='plan';ui.sub.plan='map';render();return}
    const id=uid(),o={id,name:x.name,q:x.q||x.name,place:x.id,day:'',ord:99,ts:Date.now()};
    if(x.lat){o.lat=x.lat;o.lng=x.lng;put('trips/'+t.id+'/pins/'+id,o);toast('핀을 저장했습니다');return}
    put('trips/'+t.id+'/pins/'+id,o,true);geocode(o.q).then(g=>{if(g[0]){put('trips/'+t.id+'/pins/'+id+'/lat',g[0].lat,true);put('trips/'+t.id+'/pins/'+id+'/lng',g[0].lng);toast('핀을 저장했습니다')}else{render();toast('위치를 찾지 못했습니다')}}).catch(()=>{render();toast('위치 검색 실패')})},
  resExp(d){const t=T(),r=t.res[d.id];if(!r)return;const eid=uid();put('trips/'+t.id+'/exp/'+eid,{id:eid,ts:Date.now(),amount:r.cost,cur:r.cur||'KRW',rate:(r.cur&&r.cur!=='KRW')?(r.rate||tripRate(t)||''):'',title:r.title,cat:RES_CAT[r.type]||'기타',date:r.date||today(),payer:(cfg.last&&cfg.last.payer)||members(t)[0]||'',method:(cfg.last&&cfg.last.method)||'카드',memo:'예약에서 기록'},true);put('trips/'+t.id+'/res/'+r.id,Object.assign({},r,{expId:eid,paid:true}));toast('지출로 기록했습니다')},
  expFor(d){const t=T(),p=t.plan[d.id];if(p)expForm(t,{planId:p.id,planTitle:itemTitle(t,p),title:itemTitle(t,p),date:p.date,cat:p.cat||'입장·체험'})},
  expFree(){const t=T();const o={date:ui.eday&&ui.eday!=='etc'?ui.eday:today()};if(ui.eday==='etc')o.cur='KRW';expForm(t,o)},
  calMove(d){const K=d.k||'';let m=ui[K+'calM']+(+d.v),y=ui[K+'calY'];if(m<0){m=11;y--}if(m>11){m=0;y++}ui[K+'calY']=y;ui[K+'calM']=m;render()},
  calToday(d){const K=d.k||'';const n=new Date();ui[K+'calY']=n.getFullYear();ui[K+'calM']=n.getMonth();render()},
  calDay(d){const dt=d.v;ui.calPick=dt;const ts=trips().filter(t=>t.start&&t.start<=dt&&t.end>=dt),ev=Object.values(S.events).filter(e=>e.date<=dt&&(e.end||e.date)>=dt),mw=((S.mileplan||{}).win||[]).some(w=>dt>=w[0]&&dt<=w[1]);
    openSheet(md(dt)+' '+dt.slice(0,4),(HOL[dt]?'<div class="chip bad">'+HOL[dt]+'</div>':'')+(mw?'<div class="chip">마일 평수기 확인 구간</div>':'')+ts.map(t=>'<div class="row" data-act="openTrip" data-v="'+t.id+'"><span class="chip" style="background:'+tColor(t)+';color:#fff">여행</span><div class="grow"><div class="ti">'+esc(t.name)+'</div><div class="sub">'+dayItems(t,dt).map(i=>(i.time?i.time+' ':'')+esc(i.title)).join(' · ')+'</div></div></div>').join('')+ev.map(e=>'<div class="row" data-act="editEvent" data-v="'+e.id+'"><span class="chip">'+esc(e.kind||'일정')+'</span><div class="grow"><div class="ti">'+esc(e.title)+'</div><div class="sub">'+esc(e.memo||'')+'</div></div></div>').join('')+(!ts.length&&!ev.length?'<div class="note">일정이 없습니다</div>':'')+'<div class="btns"><button class="btn" data-act="addEvent">＋ 이 날 우리 일정 추가</button></div>')},
  addEvent(){closeModal();eventForm()},editEvent(d){closeModal();eventForm(S.events[d.v])},
  loadNews(){const t=T();const k='nw_'+newsQ(t);if(cache[k])cache[k].t=0;newsFetch(newsQ(t)).then(()=>{render()}).catch(()=>toast('뉴스를 불러오지 못했습니다'))},
  mapDay(d){ui.mapDay=d.v;ui.kLeg=null;render()},mapMode(d){ui.mapMode=d.v;ui.mapModeSet=1;ui.mapAdd=false;render()},gsetToggle(){ui.gset=!ui.gset;render()},
  mapAddMode(){ui.mapAdd=!ui.mapAdd;render();toast(ui.mapAdd?'지도를 탭하면 그 위치에 핀을 저장합니다':'추가 모드 해제')},
  mymapSave(){const t=T(),v=($('#mymapUrl').value||'').trim();if(v&&!myMapEmbed(v))return toast('mid= 가 포함된 내 지도 링크를 넣어주세요');put('trips/'+t.id+'/mymap',v||null,true);ui.mapMode=v?'my':'g';render();toast(v?'내 구글 지도를 연동했습니다':'연동을 해제했습니다')},
  gkeySave(){const el=$('#gkeyIn')||$('#gkey');cfg.gkey=(el.value||'').trim();saveCfg();toast('저장했습니다');closeModal();render()},
  geoSearch(){const q=($('#geoq')||{}).value;if(!q)return toast('검색어를 입력하세요');const box=$('#geores');box.innerHTML='<div class="note">검색 중…</div>';geocode(q,5).then(rs=>{ui.geoRes=rs;ui.geoQ=q;box.innerHTML=rs.length?rs.map((r,i)=>'<div class="row"><div class="grow"><div class="sub">'+esc(r.name)+'</div></div><button class="btn sm" data-act="geoPick" data-i="'+i+'">핀 저장</button></div>').join(''):'<div class="note">결과가 없습니다. 영문·현지어로 검색해 보세요.</div>'}).catch(()=>box.innerHTML='<div class="note">검색 실패(네트워크)</div>')},
  geoPick(d){const r=ui.geoRes[+d.i];pinForm(T(),{name:ui.geoQ,q:ui.geoQ,lat:r.lat,lng:r.lng,day:ui.mapDay!=='all'&&ui.mapDay!=='none'?ui.mapDay:''})},
  geoPending(){geoPendingRun(T())},
  pinMove(d){const t=T();if(/^v:/.test(d.id)){const g=pinsSorted(t),a=g.find(x=>x.id===d.id);if(!a)return;const dg=g.filter(x=>x.day===a.day&&x._pid&&!String(x._pid).startsWith('R:')),i=dg.indexOf(a),b=dg[i+(+d.v)];if(!b)return;const pa=t.plan[a._pid],pb=t.plan[b._pid];if(!pa||!pb)return;if(!pa.time||!pb.time)return toast('시간이 있는 일정끼리만 순서를 바꿀 수 있습니다');put('trips/'+t.id+'/plan/'+pa.id+'/time',pb.time,true);put('trips/'+t.id+'/plan/'+pb.id+'/time',pa.time);return}const p=t.pins[d.id];if(!p)return;const g=pinsSorted(t).filter(x=>(x.day||'')===(p.day||''));const i=g.findIndex(x=>x.id===p.id),j=i+(+d.v);if(j<0||j>=g.length)return;[g[i],g[j]]=[g[j],g[i]];g.forEach((x,k)=>put('trips/'+t.id+'/pins/'+x.id+'/ord',k+1,true));render()},
  plSearch(){const q=($('#plq')||{}).value;if(!q)return toast('장소 이름을 입력하세요');const box=$('#plres');box.innerHTML='<div class="note">검색 중…</div>';plFind(q).then(({rs,used})=>{ui.plRes=rs;box.innerHTML=(rs.length&&used!==q?'<div class="note">"'+esc(q)+'" 그대로는 지도 데이터에 없어 "'+esc(used)+'"(으)로 찾은 결과입니다. 축제·행사·작은 가게는 지도 데이터에 없는 경우가 많습니다.</div>':'')+(rs.length?rs.map((r,i)=>'<div class="row"><div class="grow"><div class="ti">'+esc(r.name)+' <span class="chip">'+r.type+'</span></div><div class="sub">'+esc(r.full)+'</div></div><button class="btn sm" data-act="plPick" data-i="'+i+'">정리해서 넣기</button></div>').join(''):'<div class="note">카카오맵·지도 데이터에서 "'+esc(q)+'"을(를) 찾지 못했습니다. 축제·행사·작은 가게는 없는 경우가 많습니다.</div>')+plFallback(q)}).catch(()=>box.innerHTML='<div class="note">검색 실패(네트워크)</div>'+plFallback(q))},
  plManual(d){placeForm(T(),{name:d.v,status:'후보',pri:'0'})},
  plPrompt(d){const t=T(),q=d.v||($('#plq')||{}).value||'';if(!q)return toast('장소 이름을 입력하세요');const pr=placePrompt(q,t);copyText(pr);const box=$('#plres');box.innerHTML='<textarea class="inp mono" rows="3" readonly style="font-size:11px">'+esc(pr)+'</textarea><div class="notebox ok">📋 프롬프트를 복사했습니다(안 되면 위 칸을 길게 눌러 복사). Claude 앱(웹 검색 켜기)에 붙여넣고, 받은 JSON을 아래에 붙여넣으세요. <a class="btn ghost sm" href="https://claude.ai/new" target="_blank" rel="noopener">Claude 열기</a></div><textarea class="inp mono" id="plJson" rows="5" placeholder="AI가 준 JSON"></textarea><div class="btns"><button class="btn sm" data-act="plJsonGo">내용 확인 → 가볼곳에 넣기</button></div>'},
  plJsonGo(){const t=T();try{const txt=$('#plJson').value,m=/\{[\s\S]*\}/.exec(txt);if(!m)throw 0;const o=JSON.parse(m[0]);if(PLACE_TYPES.indexOf(o.type)<0)o.type='명소';const ll=num(o.lat)&&num(o.lng)?{lat:+o.lat,lng:+o.lng}:{};delete o.lat;delete o.lng;placeForm(t,Object.assign({status:'후보',pri:'0',src:'AI 정리 결과 붙여넣기 — 사실 여부를 확인하세요'},o,ll))}catch(e){toast('JSON을 찾지 못했습니다')}},
  plPick(d){const r=ui.plRes[+d.i],t=T(),dup=dupOf(t,{name:r.name,q:r.q,lat:r.lat,lng:r.lng,addr:r.addr});if(dup&&confirm('이미 「'+dup.name+'」 카드가 있습니다. 새로 만들지 않고 그 카드의 빈 칸만 채울까요?\n[취소]를 누르면 새 카드로 만듭니다.')){const B='trips/'+t.id+'/places/'+dup.id+'/';if(!dup.addr&&r.addr)put(B+'addr',r.addr,true);if(!hasLL(dup)&&r.lat){put(B+'lat',r.lat,true);put(B+'lng',r.lng,true)}if(r.url&&!(dup.links||[]).some(l=>l.u===r.url))put(B+'links',(dup.links||[]).concat([{kind:'지도',u:r.url}]),true);render();return toast('「'+dup.name+'」 카드에 빈 칸을 채웠습니다')}
    if(r.src==='kakao')return placeForm(t,{name:r.name,q:r.q,type:r.type,area:r.area,addr:r.addr||'',links:r.url?[{kind:'지도',u:r.url}]:[],memo:r.phone?'☎ '+r.phone:'',lat:r.lat,lng:r.lng,status:'후보',pri:'0',src:'카카오맵에서 찾은 정보입니다. 저장 후 AI에게 부탁해 요금·운영 정보를 채울 수 있습니다'});wikiMemo(r.name).then(memo=>placeForm(T(),{name:r.name,q:r.q,type:r.type,area:r.area,hours:r.hours,url:r.url,memo,lat:r.lat,lng:r.lng,status:'후보',pri:'0',src:'지도 데이터·위키백과에서 자동 정리'+(memo?'':' (소개 없음)')}))},
  plAI(){if(!cfg.aiKey){openSettings();return toast('설정 → AI 장소 정리에 Anthropic API 키를 넣어주세요')}const q=($('#plq')||{}).value;if(!q)return toast('장소 이름을 입력하세요');const box=$('#plres');box.innerHTML='<div class="note">Claude가 웹 검색으로 정리하는 중… (10~30초)</div>';const t=T();aiPlace(q,t).then(async o=>{box.innerHTML='';let ll={};try{const g=await geocode(o.q||o.name);if(g[0])ll={lat:g[0].lat,lng:g[0].lng}}catch(e){}placeForm(t,Object.assign({status:'후보',pri:'0',src:'AI(Claude) 웹 검색 정리 — 사실 여부를 확인하세요'},o,ll))}).catch(e=>box.innerHTML='<div class="note">AI 정리 실패: '+esc(e.message||'')+'</div>')},
  incPend(){ui.incPend=!ui.incPend;render()},
  budSave(){const t=T(),b={};document.querySelectorAll('[data-bud]').forEach(el=>{const v=num(el.value);if(v)b[el.dataset.bud]=v});put('trips/'+t.id+'/bud',Object.keys(b).length?b:null,true);if(!t.bud0&&Object.keys(b).length){put('trips/'+t.id+'/bud0',b,true);put('trips/'+t.id+'/bud0at',today(),true);put('trips/'+t.id+'/bud0src','첫 현재 예산 저장',true)}render();toast('현재 예산을 저장했습니다')},
  budEst(d){const t=T(),e=estByCat(t);put('trips/'+t.id+'/bud/'+d.v,Math.round(e[d.v]||0));toast(d.v+' 현재 예산을 예상 비용으로 맞췄습니다')},
  budEstAll(){const t=T(),e=estByCat(t),b=Object.assign({},t.bud||{});if(!confirm('현재 예산을 ③ 확정 일정·예약 기준 예상 비용으로 맞출까요?\n(예상 비용이 없는 분류(항공·기타 등)는 지금 금액을 그대로 둡니다. 최초 예산은 바뀌지 않습니다)'))return;CATS.forEach(c=>{if(e[c])b[c]=Math.round(e[c])});put('trips/'+t.id+'/bud',b);toast('현재 예산을 예상 비용으로 맞췄습니다')},
  budApply(d){const t=T(),rs=resSum(t);put('trips/'+t.id+'/bud/'+d.v,Math.round(rs[d.v]))},
  budApplyAll(){const t=T(),rs=resSum(t),c=CATS.filter(k=>rs[k]);if(!c.length)return toast('예약 금액이 없습니다');if(!confirm(c.join(', ')+' 분류의 현재 예산을 예약 확정액으로 바꿀까요? 최초 예산은 그대로 남습니다.'))return;c.forEach(k=>put('trips/'+t.id+'/bud/'+k,Math.round(rs[k]),true));render()},
  bud0Set(){const t=T(),b={};const ins=document.querySelectorAll('[data-bud]');if(ins.length)ins.forEach(el=>{const v=num(el.value);if(v)b[el.dataset.bud]=v});else Object.assign(b,t.bud||{});
    if(!Object.keys(b).length)return toast('현재 예산이 비어 있습니다');if(!confirm('최초 예산을 지금 화면의 현재 예산('+won(budTot(b))+')으로 다시 잡을까요?\n현재 예산도 이 값으로 저장되며, 지출·일정·메모는 그대로입니다.'))return;
    put('trips/'+t.id+'/bud',b,true);put('trips/'+t.id+'/bud0',Object.assign({},b),true);put('trips/'+t.id+'/bud0at',today(),true);put('trips/'+t.id+'/bud0src','현재 예산으로 다시 잡음',true);render();toast('최초 예산을 '+won(budTot(b))+'으로 다시 잡았습니다')},
  carEdit(){const c=carOf();openForm({title:'🚗 차량·연비·유가',v:c,top:'<div class="note">가족 차량 정보는 모든 여행에 함께 쓰입니다. '+FUEL_NOTE+'</div>',fields:[{k:'name',label:'차량 이름 (선택)',ph:'예: 카니발 9인승'},{k:'fuel',label:'연료',type:'select',opts:Object.keys(FUEL_P)},{k:'eff',label:'연비 (km/L, 전기차는 km/kWh)',type:'number',ph:'예: 10.5'},{k:'price',label:'유가 (원/L, 전기차는 원/kWh) — 비우면 기본값',type:'number',ph:'휘발유 1850 · 경유 1840'}],
    onSave:r=>{put('prefs/car',{name:r.name||'',fuel:r.fuel||'휘발유',eff:num(r.eff)||'',price:num(r.price)||''})}})},
  driveEdit(){const t=T(),dv=t.drive||{};openForm({title:'🛣️ 집↔여행지 왕복 거리·통행료',v:dv,top:'<div class="note">네이버·카카오 지도 길찾기의 편도 거리 × 2를 넣으세요.</div><div class="btns" style="margin:4px 0"><a class="btn ghost sm" target="_blank" rel="noopener" href="https://map.naver.com/p/directions/-/-/-/car">네이버 길찾기</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://map.kakao.com/">카카오 길찾기</a></div>',fields:[{k:'roundKm',label:'왕복 거리 (km)',type:'number',ph:'예: 130'},{k:'toll',label:'통행료·주차비 합계 (원, 선택)',type:'number',ph:'예: 12000'}],
    onSave:r=>{put('trips/'+t.id+'/drive',{roundKm:num(r.roundKm)||'',toll:num(r.toll)||''})}})},
  fuelToBud(){const t=T(),f=fuelCalc(t),cur=num((t.bud||{})['교통']);if(!confirm('현재 교통 예산을 '+won(cur)+' → '+won(f.total)+'(주유비'+(f.toll?'+통행료':'')+')으로 바꿀까요?\n최초 예산과 지출은 그대로입니다.'))return;put('trips/'+t.id+'/bud/교통',f.total);toast('교통 예산을 '+won(f.total)+'으로 바꿨습니다')},
  locPick(d){const t=T();if(d.k==='pins'&&/^[vc]:/.test(d.id)){const r=pinRef(t,d.id);if(!r)return;if(r.k==='home')return openSettings();d=Object.assign({},d,r)}const x=(t[d.k]||{})[d.id];if(!x)return;ui.locFor={k:d.k,id:d.id,name:x.title||x.name,back:d.k==='plan'?d.d:''};ui.menu='plan';ui.sub.plan='map';ui.mapMode=(t.scope||'국내')==='국내'?'k':'osm';ui.mapModeSet=1;if(d.d)ui.mapDay=d.d;render();window.scrollTo(0,0);toast('지도에서 "'+(x.title||x.name)+'" 위치를 누르세요')},
  locCancel(){ui.locFor=null;render()},
  imgNext(d){const t=T(),x=(t.places||{})[d.id];if(!x)return;const sk=(x.imgSkip||[]).concat(x.img?[x.img.title]:[]);put('trips/'+t.id+'/places/'+x.id+'/imgSkip',sk,true);put('trips/'+t.id+'/places/'+x.id+'/img',null,true);put('trips/'+t.id+'/places/'+x.id+'/imgNone',null,true);_imgTried.delete(t.id+x.id);_imgForce.add(t.id+x.id);render()},
  kOff(d,e){ui.kOff=ui.kOff||{};if(ui.kOff[d.id])delete ui.kOff[d.id];else ui.kOff[d.id]=1;ui.kLeg=null;render()},
  kOffAll(d){const t=T();ui.kOff=ui.kOff||{};pinsSorted(t).filter(p=>(p.day||'')===d.v).forEach(p=>{if(d.on)delete ui.kOff[p.id];else ui.kOff[p.id]=1});ui.kLeg=null;render()},
  kLegGo(d){ui.kLeg=Math.max(1,(ui.kLeg||0)+(+d.v));render()},kLegSet(d){ui.kLeg=+d.v;render()},kLegOff(){ui.kLeg=null;render()},
  locFix(d){const t=T(),p=(t.pins||{})[d.id]||pinsSorted(t).find(x=>x.id===d.id);if(!p)return;ui.lfId=d.id;ui.lfRes=[];const q=(geoTerms(p.name,'',p.q)[0]||p.name);
    openSheet('📍 위치 수정 — '+p.name,'<div class="note" style="margin-bottom:6px">현재: '+(hasLL(p)?esc(p.addr||(' 위도 '+(+p.lat).toFixed(4)+', 경도 '+(+p.lng).toFixed(4)))+' · <a target="_blank" rel="noopener" href="https://map.kakao.com/link/map/'+encodeURIComponent(p.name)+','+p.lat+','+p.lng+'">카카오맵에서 확인</a>':'위치 없음')+'</div><div style="display:flex;gap:6px"><input id="lfq" value="'+esc(q)+'" placeholder="장소 이름이나 주소" style="flex:1"><button class="btn" data-act="lfGo">검색</button></div><div id="lfr" style="margin-top:8px"></div><div class="btns" style="margin-top:8px"><button class="btn ghost" data-act="lfMap">🗺 지도에서 직접 찍기</button></div>'+(lst(t,'places').length?'<div class="fld" style="margin-top:10px"><label>🔗 가볼곳과 연결 <span class="note">연결하면 가볼곳에서 고친 이름·검색어·위치가 이 핀에 반영됩니다</span></label><div style="display:flex;gap:6px"><select id="lfPl" style="flex:1"><option value="">(연결 안 함)</option>'+lst(t,'places').sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(x=>'<option value="'+x.id+'"'+(p.place===x.id||(!p.place&&lnMatch(t,p.name,p.q)===x)?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><button class="btn" data-act="lfLink">연결·맞추기</button></div></div>':''));
    const i=$('#lfq');i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();A.lfGo()}});A.lfGo()},
  async lfGo(){const q=($('#lfq')||{}).value||'';if(!q.trim())return;const box=$('#lfr');box.innerHTML='<div class="note">검색 중…</div>';let rs=[];try{rs=await placeLookup(q.trim())}catch(e){}ui.lfRes=rs;if(!$('#lfr'))return;
    box.innerHTML=rs.length?rs.map((r,i)=>'<div class="msc" data-act="lfSet" data-v="'+i+'"><b>'+esc(r.name)+'</b><div class="note">'+esc(r.addr||r.full||r.area||'')+'</div></div>').join(''):'<div class="empty">결과가 없습니다. 이름을 줄이거나 주소로 검색해 보세요.</div>'},
  lfSet(d){const t=T(),r=(ui.lfRes||[])[+d.v],id=ui.lfId;if(r&&/^[vc]:/.test(id)){writeLoc(t,pinRef(t,id),r.lat,r.lng,r.addr||r.full||r.area||'');closeModal();toast('위치를 "'+r.name+'"(으)로 바꿨습니다');render();return}if(!r||!t.pins[id])return;{const old=t.pins[id];lnSync(t,'pins',old,Object.assign({},old,{lat:+(+r.lat).toFixed(6),lng:+(+r.lng).toFixed(6),addr:r.addr||r.full||r.area||''}))}const b='trips/'+t.id+'/pins/'+id+'/';put(b+'lat',+(+r.lat).toFixed(6),true);put(b+'lng',+(+r.lng).toFixed(6),true);put(b+'addr',r.addr||r.full||r.area||'');closeModal();toast('위치를 "'+r.name+'"(으)로 바꿨습니다');render()},
  async lfLink(){const t=T(),id=ui.lfId,v=($('#lfPl')||{}).value;if(/^v:/.test(id)){put('trips/'+t.id+'/plan/'+id.slice(2)+'/from',v?'place:'+v:null);closeModal();toast(v?'가볼곳과 연결했습니다':'연결을 풀었습니다');render();return}if(!t.pins[id])return;put('trips/'+t.id+'/pins/'+id+'/place',v||null,true);closeModal();if(!v)return toast('연결을 풀었습니다');toast('가볼곳과 연결하고 위치를 맞추는 중…');const r=await lnAlign(S.trips[t.id],v);toast(r.fixed?'가볼곳 정보로 맞췄습니다':'연결했습니다');render()},
  lfMap(){const t=T(),p=(t.pins||{})[ui.lfId]||pinsSorted(t).find(x=>x.id===ui.lfId);closeModal();if(p)A.locPick({k:'pins',id:p.id,d:p.day||''})},
  planIn(d){const t=T(),x=(t.planOut||{})[d.id];if(!x)return;const o=Object.assign({},x);delete o.outAt;put('trips/'+t.id+'/plan/'+d.id,o,true);put('trips/'+t.id+'/planOut/'+d.id,null);toast('일정에 다시 넣었습니다')},
  planGone(d){const t=T();if(!confirm('빠진 일정에서 완전히 삭제할까요? 되돌릴 수 없습니다.'))return;put('trips/'+t.id+'/planOut/'+d.id,null)},
  lnLink(d){const t=T();if(!(t.plan||{})[d.id]||!(t.places||{})[d.v])return;put('trips/'+t.id+'/plan/'+d.id+'/from','place:'+d.v);closeModal();toast('가볼곳과 연결했습니다');planForm(T(),T().plan[d.id])},
  lnMake(d){const t=T(),x=(t.plan||{})[d.id];if(!x)return;const id=uid(),nm=lnCore(x.title);const c=coordOf(t,x);put('trips/'+t.id+'/places/'+id,Object.assign({id,name:nm,q:x.place||nm,type:x.cat==='식비'?'식당·카페':'명소',status:'확정',url:x.url||'',ts:Date.now()},c?{lat:c.lat,lng:c.lng}:{}),true);put('trips/'+t.id+'/plan/'+x.id+'/from','place:'+id);closeModal();toast('가볼곳에 "'+nm+'"을(를) 등록하고 연결했습니다');planForm(T(),T().plan[x.id])},
  aiFix(d){const t=T(),c=d&&(t.places||{})[d.v];askOpen('place',c?'「'+c.name+'」 카드의 빈 칸을 채우고 틀리거나 바뀐 정보를 고쳐 줘':null)},
  plUndo(){const t=T(),u=t.plUndo;if(!u)return;if(!confirm((u.del?'삭제한 '+Object.keys(u.cards).length+'곳을 되살릴까요?':'AI 업데이트를 적용하기 전 상태('+Object.keys(u.cards).length+'곳)로 되돌릴까요?')))return;(u.restore||[]).forEach(r=>{const B='trips/'+t.id+'/'+r.k+'/';if('from' in r){put(B+'from',r.from,true);put(B+'title',r.title,true)}if('card' in r)put(B+'card',r.card,true)});Object.entries(u.cards).forEach(([id,c])=>put('trips/'+t.id+'/places/'+id,c,true));if(u.links){(u.links.plan||[]).forEach(pid=>put('trips/'+t.id+'/plan/'+pid+'/from','place:'+u.links.from,true));(u.links.res||[]).forEach(rid=>put('trips/'+t.id+'/res/'+rid+'/card',u.links.from,true))}put('trips/'+t.id+'/plUndo',null);toast('되돌렸습니다')},
  async phSeason(d){const t=T(),c=t&&(t.places||{})[d.id];if(!c)return;openSheet('🗓 '+c.name+' — 방문 시기 사진','<div id="psOut"><div class="note">사진 찾는 중… (관광공사·위키미디어)</div></div>',true);const r=await seasonPhotos(t,c);ui.ps={id:c.id,list:r.list};const box=$('#psOut');if(!box)return;
    if(!r.list.length){box.innerHTML='<div class="empty">찾은 사진이 없습니다. 카드에서 📷 사진 넣기로 직접 올리거나 사진 주소를 넣어 주세요.</div>';return}let pre=0;
    box.innerHTML='<div class="note" style="margin-bottom:6px">여행 시기(<b>'+r.ss+'</b>)에 맞는 사진(🗓 표시)을 앞에 놓고 몇 장 미리 골라 두었습니다. 넣을 사진을 체크하세요.</div><div class="psg">'+r.list.map((p,i)=>{const on=p.hit&&pre<4;if(on)pre++;return '<label class="psi'+(p.hit?' hit':'')+'"><input type="checkbox" data-ps="'+i+'"'+(on?' checked':'')+'><img src="'+esc(p.th)+'" loading="lazy" referrerpolicy="no-referrer" alt="" onerror="this.closest(\'.psi\').remove()"><small>'+(p.hit?'🗓 '+r.ss+' · ':'')+esc(p.cr)+'</small></label>'}).join('')+'</div><div class="btns" style="margin-top:8px"><button class="btn" data-act="phSeasonAdd">선택한 사진 넣기</button></div><div class="note">관광공사 사진은 공공누리, 위키미디어 사진은 각 라이선스에 따라 출처가 함께 저장됩니다.</div>'},
  phSeasonAdd(){const t=T(),ps=ui.ps;if(!ps)return;const sel=[...document.querySelectorAll('[data-ps]:checked')].map(b=>ps.list[+b.dataset.ps]);if(!sel.length)return toast('사진을 골라 주세요');const c=t.places[ps.id],have=new Set(Object.values(c.photos||{}).map(v=>v&&v.u));let n=0;sel.forEach((p,i)=>{if(have.has(p.u))return;put('trips/'+t.id+'/places/'+ps.id+'/photos/'+uid(),{u:p.u,t:Date.now()+i,cr:p.cr+(p.lic?' · '+p.lic:'')},true);n++});closeModal();render();toast('사진 '+n+'장을 넣었습니다')},
  altNew(d){const t=T(),id='a'+uid(),n=lst(t,'alts').filter(a=>a.id!=='bk').length+1,items=d.v==='copy'?mk(lst(t,'plan').map(x=>{const o=Object.assign({},x);delete o.id;return o}),x=>x):{};put('trips/'+t.id+'/alts/'+id,{id,name:n+'안',why:d.v==='copy'?'확정 일정에서 시작':'',ord:Date.now(),items});t.model===2?abOpen(S.trips[t.id],id):seStartAlt(S.trips[t.id],id)},
  altEdit(d){const t=T();if(t.model===2)return abOpen(t,d.v);ui.day=ui.day&&tripDays(t).includes(ui.day)?ui.day:t.start;seStartAlt(t,d.v)},
  flowOpen(){ui.flowDays=[ui.day||tripDays(T())[0]];flowSheet()},
  flowDay(d){const ds=tripDays(T());ui.flowDays=d.v==='all'?ds:[d.v];const st=$('#flowSt');if(st)ui.flowStart=st.value;flowSheet()},
  flowApply(){const t=T(),r=ui.flowRes||[];const ch=r.filter(x=>!x.ep&&x.old!==x.nt);if(!ch.length){closeModal();return toast('바뀔 시간이 없습니다')}altBackup(t);seClear(t);ch.forEach(x=>{put('trips/'+t.id+'/plan/'+x.id+'/time',x.nt,true);if(x.et)put('trips/'+t.id+'/plan/'+x.id+'/etime',x.et,true)});closeModal();render();toast(ch.length+'개 일정의 시간을 맞췄습니다')},
  optPick(d){const t=T(),x=(t.plan||{})[d.id];if(!x)return;const sl=x.slot||slotGuess(x),B='trips/'+t.id+'/plan/';lst(t,'plan').filter(p=>p.date===x.date&&(p.slot||slotGuess(p))===sl&&p.id!==x.id&&(p.opt||abIsFood(t,cardOf(t,p)?'c:'+cardOf(t,p).id:'x:'+p.title))).forEach(p=>put(B+p.id+'/opt',true,true));put(B+x.id+'/opt',null);toast('「'+itemTitle(t,x)+'」(으)로 확정했습니다')},
  abSel(d){const ab=ui.ab;if(!ab)return;if(ab.sel&&d.f&&ab.sel.from!==d.f){abPlace(ab.sel.k,d.f.slice(0,d.f.lastIndexOf('#')),ab.sel.from);return}ab.sel=!d.v||(ab.sel&&ab.sel.k===d.v&&(ab.sel.from||'')===(d.f||''))?null:{k:d.v,from:d.f||''};render()},
  abDrop(d){const ab=ui.ab;if(ab&&ab.sel)abPlace(ab.sel.k,d.v,ab.sel.from)},
  abDel(d){const ab=ui.ab,f=String(d.v||'');if(!ab||!f)return;const fk=f.slice(0,f.lastIndexOf('#')),fi=+f.slice(f.lastIndexOf('#')+1),e=(ab.cells[fk]||[])[fi];if(e)abPlace(e.k,'',f)},
  abStar(d){const ab=ui.ab,ck=d.v.slice(0,d.v.lastIndexOf('#')),i=+d.v.slice(d.v.lastIndexOf('#')+1),L=ab.cells[ck]||[];const was=L[i]&&L[i].star;L.forEach(e=>e.star=false);if(L[i]&&!was)L[i].star=true;ab.dirty=true;render()},
  abTy(d){ui.abTy=d.v;render()},
  abMemo(){const v=(prompt('칸에 넣을 메모(예: 자유시간, 숙소 휴식)')||'').trim();if(!v||!ui.ab)return;ui.ab.sel={k:'x:'+v,from:''};render();toast('넣을 칸을 누르세요')},
  abSave(){abSave(T())},
  abClose(){if(ui.ab&&ui.ab.dirty&&!confirm('저장하지 않은 변경이 있습니다. 닫을까요?'))return;ui.ab=null;render()},
  altRev(d){const t=T(),a=(t.alts||{})[d.v];if(a)askOpen('alt','「'+a.name+'」이 실제로 다닐 수 있는 일정인지 소요 시간, 이동, 휴무, 식사를 검토하고 고칠 곳을 알려 줘')},
  resFromCard(d){const t=T(),c=t&&(t.places||{})[d.v];if(!c)return;const ex=!d.new&&cardResAll(t,c)[0];if(ex)return resForm(t,ex);
    const pl=cardPrim(t,c)||cardUse(t,c).plans[0];const io=inOut(c);resForm(t,{card:c.id,type:RES_OF[c.type]||'체험·입장',title:c.name,date:(pl&&pl.date)||t.start||'',time:c.type==='숙소'?io.in:((pl&&pl.time)||''),endTime:c.type==='숙소'?io.out:'',status:'예약필요',cost:num(c.cost)||'',cur:c.cur||'KRW',url:c.url||''})},
  lkMenu(d){const t=T(),c=t&&(t.places||{})[d.v];if(!c)return;openSheet('🔗 '+c.name+' 링크','<div class="lkm">'+allLinks(c).map(l=>'<a href="'+esc(l.u)+'" target="_blank" rel="noopener"><b>'+(LINK_IC[l.kind]||'🔗')+' '+esc(l.kind||'링크')+'</b><small>'+esc(l.u)+'</small></a>').join('')+'</div>')},
  imgView(d){const src=mediaSrc(d.v);if(src)openSheet('🧾 가격표','<img src="'+src+'" style="max-width:100%;border-radius:8px">',1)},
  linkCheck(){linkSheet()},
  lnLink2(d){const t=T();put('trips/'+t.id+'/plan/'+d.id+'/from','place:'+d.v);linkSheet();render()},
  lnHome(d){const t=T();put('trips/'+t.id+'/plan/'+d.id+'/from','home');linkSheet();render()},
  lnMake2(d){const t=T(),x=(t.plan||{})[d.id];if(!x)return;const id=uid(),nm=lnCore(x.title),c=coordOf(t,x);put('trips/'+t.id+'/places/'+id,Object.assign({id,name:nm,q:x.place||nm,type:x.cat==='식비'?'식당·카페':'명소',status:'확정',ts:Date.now()},c?{lat:c.lat,lng:c.lng}:{}),true);put('trips/'+t.id+'/plan/'+d.id+'/from','place:'+id);linkSheet();render();toast('「'+nm+'」 카드를 만들어 연결했습니다')},
  cardMerge(d){const t=T(),a=(t.places||{})[d.v];if(!a)return;const sim=c=>{const x=_nk(a.name),y=_nk(c.name);return x&&y&&(x.indexOf(y)>=0||y.indexOf(x)>=0)?0:1};const cs=lst(t,'places').filter(c=>c.id!==a.id).sort((x,y)=>sim(x)-sim(y)||(x.name||'').localeCompare(y.name||''));
    openSheet('🔗 「'+a.name+'」 카드 합치기','<div class="note" style="margin-bottom:8px">같은 장소인 카드를 고르면, 이 카드에 연결된 일정·예약을 그 카드로 옮기고 그 카드의 빈 칸을 이 카드 정보로 채운 뒤 <b>이 카드는 지웁니다</b>. 합치기 전 상태는 저장되어 ↩ 되돌리기로 돌릴 수 있습니다.</div>'+cs.map(c=>'<div class="lkr"><span class="grow"><b>'+esc(c.name)+'</b> <small>'+esc([c.type,c.addr||c.area,cardUse(t,c).txt].filter(Boolean).join(' · '))+'</small></span><button class="btn sm" data-act="cardMergeGo" data-v="'+a.id+'" data-to="'+c.id+'">이 카드로 합치기</button></div>').join(''),true)},
  cardMergeGo(d){const t=T(),a=t.places[d.v],b=t.places[d.to];if(!a||!b)return;if(!confirm('「'+a.name+'」을(를) 「'+b.name+'」에 합치고 「'+a.name+'」 카드는 지울까요?'))return;const B='trips/'+t.id+'/';
    put(B+'plUndo',{at:Date.now(),cards:{[a.id]:JSON.parse(JSON.stringify(a)),[b.id]:JSON.parse(JSON.stringify(b))},links:{plan:lst(t,'plan').filter(p=>p.from==='place:'+a.id).map(p=>p.id),res:lst(t,'res').filter(r=>r.card===a.id).map(r=>r.id),from:a.id}},true);
    lst(t,'plan').filter(p=>p.from==='place:'+a.id).forEach(p=>put(B+'plan/'+p.id+'/from','place:'+b.id,true));lst(t,'alts').forEach(al=>lst(al,'items').filter(p=>p.from==='place:'+a.id).forEach(p=>put(B+'alts/'+al.id+'/items/'+p.id+'/from','place:'+b.id,true)));
    lst(t,'res').filter(r=>r.card===a.id).forEach(r=>put(B+'res/'+r.id+'/card',b.id,true));
    PL_TRACK.concat(['lat','lng','links','feeMedia']).forEach(k=>{const v=a[k];if(v==null||v===''||(Array.isArray(v)&&!v.length))return;const bv=b[k];if(bv==null||bv===''||(Array.isArray(bv)&&!bv.length))put(B+'places/'+b.id+'/'+k,v,true)});
    Object.entries(a.photos||{}).forEach(([k,v])=>{if(v&&!(b.photos||{})[k])put(B+'places/'+b.id+'/photos/'+k,v,true)});
    put(B+'places/'+a.id,null,true);closeModal();render();toast('「'+b.name+'」 카드로 합쳤습니다')},
  plRk(d){ui.plRk=d.v||'';ui.plOrd='';ui.plSort='';render()},
  plMy(d){const t=T(),x=t&&(t.places||{})[d.v];if(!x)return;const n=+d.n,v=num(x.my)===n?0:n;put('trips/'+t.id+'/places/'+x.id+'/my',v||null);toast(v?'「'+x.name+'」 내 우선순위 '+'★'.repeat(v):'「'+x.name+'」 내 우선순위를 지웠습니다')},
  plSort(){ui.plOrd='';ui.plSort=ui.plSort==='ty'?'-ty':ui.plSort==='-ty'?'':'ty';render()},
  cpAddr(d){const v=d.v;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast('주소를 복사했습니다: '+v)).catch(()=>{const ta=document.createElement('textarea');ta.value=v;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('주소를 복사했습니다')}catch(e){}ta.remove()})},
  async addrFill(){const t=T();if(!t)return;const xs=lst(t,'places').filter(x=>!x.addr);if(!xs.length)return;toast('카카오맵에서 주소 찾는 중… ('+xs.length+'곳)');const ctr=tripCtr(t);let ok=0,no=[];
    for(const c of xs){try{const rs=(await kakaoPlaces(c.q||c.name,6)).filter(r=>r.addr);const ref=hasLL(c)?{lat:+c.lat,lng:+c.lng}:ctr;const best=rs.map(r=>Object.assign(r,{km:ref?hav(ref,r):0})).filter(r=>!ref||r.km<(hasLL(c)?3:80)).sort((a,b)=>a.km-b.km)[0];
      if(best){put('trips/'+t.id+'/places/'+c.id+'/addr',best.addr,true);if(!hasLL(c)){put('trips/'+t.id+'/places/'+c.id+'/lat',best.lat,true);put('trips/'+t.id+'/places/'+c.id+'/lng',best.lng,true)}ok++}else no.push(c.name)}catch(e){no.push(c.name)}await new Promise(r=>setTimeout(r,250))}
    render();toast('도로명 주소 '+ok+'곳 입력'+(no.length?' · 못 찾음: '+no.join(', '):''))},
  feeUse(d){const t=T();if(!t)return;const c=(t.places||{})[d.v]||{},cu=ovs(t)&&!/원/.test(c.fee||'')?t.cur:'KRW';put('trips/'+t.id+'/places/'+d.v+'/cur',cu,true);put('trips/'+t.id+'/places/'+d.v+'/cost',num(d.n));toast('예상 비용 '+num(d.n).toLocaleString('ko-KR')+' '+(cu==='KRW'?'원':cu)+'을(를) 넣었습니다 · 일정·예산에 반영됩니다')},
  plTable(d){ui.plTable=!!d.v;render()},
  toMeal(d){const t=T(),a=(t.places||{})[d.v];if(!a)return;closeModal&&closeModal();
    const o={name:a.name+' 식당',q:'',type:'식당·카페',status:'후보',area:a.area||'',addr:a.addr||'',lat:a.lat,lng:a.lng,url:a.url||'',links:(a.links||[]).slice(),parent:a.id,cat:'식비',memo:'「'+a.name+'」 안에서 식사',src:'「'+a.name+'」의 주소·위치·링크를 복사했습니다. 식당 이름·메뉴·가격·영업시간을 적어 주세요'};
    if(o.lat==null){delete o.lat;delete o.lng}setTimeout(()=>placeForm(t,o),0)},
  noDayUnres(d){const t=T(),c=(t.places||{})[d.v];if(!c)return;const rs=lst(t,'res').filter(r=>r.card===c.id);if(!confirm('「'+c.name+'」 카드와 예약 '+rs.length+'건('+rs.map(r=>r.title||r.type).join(', ')+')의 연결을 풀까요?\n예약은 그대로 남고, 이 카드는 일정에 없으면 후보로 돌아갑니다.'))return;rs.forEach(r=>put('trips/'+t.id+'/res/'+r.id+'/card',null,true));statusSync(T());render();toast('연결을 풀었습니다')},
  pinDel(d){const t=T(),p=(t.pins||{})[d.id];if(!p||!confirm('직접 저장한 핀 「'+(p.name||'')+'」을 지울까요?'))return;put('trips/'+t.id+'/pins/'+d.id,null);toast('핀을 지웠습니다')},
  aiKeyQuick(d){const raw=(($('#aiKeyQ')||{}).value||'').trim(),k=cleanKey(raw);if(!k||k.indexOf('sk-ant-')!==0)return toast('sk-ant-로 시작하는 키를 넣어 주세요');cfg.aiKey=k;saveCfg();toast('이 기기에 API 키를 저장했습니다');if(d.v&&A[d.v])A[d.v]()},
  plSelOn(){ui.plSelOn=!ui.plSelOn;ui.plSel=new Set();render()},
  plPick(d){const S=ui.plSel||(ui.plSel=new Set());S.has(d.v)?S.delete(d.v):S.add(d.v);render()},
  plSelAll(){const t=T(),S=ui.plSel||(ui.plSel=new Set()),xs=[...document.querySelectorAll('[data-act="plPick"][data-v]')].map(e=>e.dataset.v).filter((v,i,a)=>a.indexOf(v)===i),all=xs.every(v=>S.has(v));xs.forEach(v=>all?S.delete(v):S.add(v));render()},
  plSelSt(d){const t=T(),ids=[...(ui.plSel||[])].filter(id=>t.places&&t.places[id]);if(!ids.length)return;ids.forEach(id=>put('trips/'+t.id+'/places/'+id+'/status',d.v,true));if(t.model===2&&d.v==='후보'){statusSync(T());render();toast('제외를 풀었습니다 — 일정에 들어간 곳은 확정으로 표시됩니다');return}put('trips/'+t.id+'/places/'+ids[0]+'/status',d.v);toast(ids.length+'곳을 '+d.v+'(으)로 바꿨습니다')},
  plSelDel(){const t=T(),ids=[...(ui.plSel||[])].filter(id=>t.places&&t.places[id]);if(!ids.length)return;
    const pl=lst(t,'plan').filter(p=>ids.some(id=>p.from==='place:'+id)),rs=lst(t,'res').filter(r=>ids.includes(r.card));
    if(!confirm(ids.length+'곳의 장소 카드를 삭제할까요?\n\n'+ids.slice(0,8).map(id=>'· '+t.places[id].name).join('\n')+(ids.length>8?'\n… 외 '+(ids.length-8)+'곳':'')+((pl.length||rs.length)?'\n\n일정 '+pl.length+'줄·예약 '+rs.length+'건은 그대로 남고, 카드 연결만 끊깁니다(이름은 일정 줄에 옮겨 적음).':'')+'\n\n삭제 후 "↩ 방금 변경 되돌리기"로 되살릴 수 있습니다.'))return;
    const cards={};ids.forEach(id=>cards[id]=JSON.parse(JSON.stringify(t.places[id])));
    const restore=pl.map(p=>({k:'plan/'+p.id,from:p.from,title:p.title||''})).concat(rs.map(r=>({k:'res/'+r.id,card:r.card})));
    pl.forEach(p=>{const v=pv(t,p);put('trips/'+t.id+'/plan/'+p.id+'/title',v.title||p.title||'',true);put('trips/'+t.id+'/plan/'+p.id+'/from',null,true)});
    rs.forEach(r=>put('trips/'+t.id+'/res/'+r.id+'/card',null,true));
    put('trips/'+t.id+'/plUndo',{at:Date.now(),cards,restore,del:1},true);
    ids.forEach(id=>put('trips/'+t.id+'/places/'+id,null,true));ui.plSel=new Set();render();toast(ids.length+'곳 삭제 — 되돌리기 가능')},
  budDay(d){ui.budDay=ui.budDay===d.v?'':d.v;render()},
  budV(d){ui.budV=d.v;render()},
  bPoolMin(){ui.bPoolMin=!ui.bPoolMin;render()},
  seTab(d){ui.seTab=d.v;render()},
  sdShift(d){const t=T();if(seOn(t))seShift(t,+d.v)},
  sdStart(){const t=T(),v=($('#sdStart')||{}).value;if(!seOn(t)||!v)return;const [s]=seRange(t),n=Math.round((parseD(v)-parseD(s))/864e5);if(n)seShift(t,n)},
  sdEdge(d){const t=T();if(!seOn(t))return;const [s,e]=seRange(t);if(+d.v<0)seRemap(t,x=>x,addDays(s,-1),e,md(addDays(s,-1))+'을(를) 앞에 추가했습니다');else seRemap(t,x=>x,s,addDays(e,1),md(addDays(e,1))+'을(를) 뒤에 추가했습니다')},
  sdIns(d){const t=T();if(!seOn(t))return;const [s,e]=seRange(t);seRemap(t,x=>x>d.v?addDays(x,1):x,s,addDays(e,1),md(d.v)+' 뒤에 빈 날을 넣었습니다')},
  sdDel(d){const t=T();if(!seOn(t))return;const [s,e]=seRange(t),n=Object.values(ui.se.plan).filter(p=>p.date===d.v).length;if(n&&!confirm(md(d.v)+'을(를) 삭제할까요? 이 날 일정 '+n+'개는 적용할 때 "빠진 일정"으로 보관됩니다.'))return;
    if(d.v===s)seRemap(t,x=>x===d.v?null:x,addDays(s,1),e,md(d.v)+'을(를) 뺐습니다');else seRemap(t,x=>x===d.v?null:(x>d.v?addDays(x,-1):x),s,addDays(e,-1),md(d.v)+'을(를) 뺐습니다')},
  sdSwap(d){const t=T();if(!seOn(t))return;const days=tripDays(seView(t)),i=days.indexOf(d.v),a=days[i-1]&&days.indexOf(d.v)>0&&d.v,b=null;const [s,e]=seRange(t);
    const x1=d.v,x0=days[i-1];if(!x0)return;seRemap(t,x=>x===x0?x1:x===x1?x0:x,s,e,md(x0)+'과 '+md(x1)+' 일정을 맞바꿨습니다')},
  sdRes(d,e){ui.se.resMove=!ui.se.resMove;seMark()},
  dayAdd(d){const t=T();if(!t.start||!t.end)return;if(+d.v<0){const n=addDays(t.start,-1);put('trips/'+t.id+'/start',n);ui.day=n;toast(md(n)+'을(를) 첫날로 추가했습니다 · 날짜 번호(D1…)가 하루씩 밀립니다')}else{const n=addDays(t.end,1);put('trips/'+t.id+'/end',n);ui.day=n;toast(md(n)+'을(를) 마지막 날로 추가했습니다')}},
  dayCut(d){const t=T();if(!t.start||!t.end||t.start===t.end)return;const day=+d.v<0?t.start:t.end,its=lst(t,'plan').filter(x=>x.date===day),rs=lst(t,'res').filter(x=>(x.date||'')===day);
    if(!confirm(md(day)+'을(를) 여행 기간에서 뺄까요?'+(its.length?'\n이 날 일정 '+its.length+'개는 "빠진 일정"으로 옮겨 두고 언제든 다시 넣을 수 있습니다.':'')+(rs.length?'\n이 날 예약 '+rs.length+'개는 그대로 남으니 따로 확인하세요.':'')))return;
    its.forEach(x=>planOut(t,x.id));if(+d.v<0)put('trips/'+t.id+'/start',addDays(t.start,1));else put('trips/'+t.id+'/end',addDays(t.end,-1));ui.day=null;toast(md(day)+'을(를) 뺐습니다')},
  phAdd(d){phPick(d.id)},
  phUrl(d){const t=T(),u=(prompt('사진 주소(https://…)를 붙여 넣으세요')||'').trim();if(!u)return;if(!/^https?:\/\//.test(u))return toast('https:// 로 시작하는 주소만 가능합니다');put('trips/'+t.id+'/places/'+d.id+'/photos/'+uid(),{u,t:Date.now()});toast('사진을 넣었습니다')},
  phDel(d){const t=T();if(!confirm('이 사진을 삭제할까요?'))return;put('trips/'+t.id+'/places/'+d.id+'/photos/'+d.v,null);const r=phRef(d.v);if(r)r.remove().catch(()=>{});idbSet(d.v,null);delete _ph[d.v];toast('삭제했습니다')},
  imgRetry(d){const t=T(),b='trips/'+t.id+'/places/'+d.id+'/';['imgNone','imgHid','imgSkip'].forEach(k=>put(b+k,null,true));_imgTried.delete(t.id+d.id);_imgForce.add(t.id+d.id);render()},
  imgHide(d){const t=T();put('trips/'+t.id+'/places/'+d.id+'/img',null,true);put('trips/'+t.id+'/places/'+d.id+'/imgHid',1,true);put('trips/'+t.id+'/places/'+d.id+'/imgV2',1,true);put('trips/'+t.id+'/places/'+d.id+'/imgNone',Date.now());toast('사진을 숨겼습니다 (수정 창의 사진 주소로 직접 넣을 수 있음)')},
  kNames(){ui.kNames=ui.kNames===false;render()},
  kHome(){ui.kHome=!ui.kHome;render()},
  bud0Edit(){ui.bud0Edit=!ui.bud0Edit;render()},
  bud0Save(){const t=T(),b={};document.querySelectorAll('[data-bud0]').forEach(el=>{const v=num(el.value);if(v)b[el.dataset.bud0]=v});
    put('trips/'+t.id+'/bud0',Object.keys(b).length?b:null,true);put('trips/'+t.id+'/bud0at',today(),true);put('trips/'+t.id+'/bud0src','직접 수정',true);ui.bud0Edit=false;render();toast('최초 예산을 '+won(budTot(b))+'으로 저장했습니다')},
  saveBasis(d){const t=T();put('trips/'+t.id+'/save',Object.assign({},t.save||{},{basis:d.v,goal:''}))},
  saveSet(){const t=T(),sv=t.save||{};openForm({title:'저축 목표',v:{due:sv.due||(t.start?addDays(t.start,-7):''),monthly:sv.monthly||'',goal:sv.goal||''},fields:[{k:'due',label:'목표일',type:'date'},{k:'monthly',label:'월 저축액(비우면 자동 계산)',type:'number'},{k:'goal',label:'목표 금액 직접 입력(비우면 예산 기준)',type:'number'}],onSave:r=>put('trips/'+t.id+'/save',Object.assign({},sv,r))})},
  fxpSet(){const t=T(),fp=t.fxp||{};openForm({title:t.cur+' 환전 계획',v:Object.assign({cashPct:CASH_PCT[t.cur]||30},fp),fields:[{k:'cashPct',label:'현금 비율(%)',type:'number'},{k:'need',label:'필요 외화 직접 입력('+t.cur+', 비우면 예산으로 자동)',type:'number'},{k:'target',label:'목표 환율(원/'+fxUnit(t.cur)+t.cur+')',type:'number'}],note:'현재 환율 '+(liveRate(t.cur)?(liveRate(t.cur)*fxUnit(t.cur)).toFixed(2)+'원':'-'),onSave:r=>put('trips/'+t.id+'/fxp',r)})},
  rateAvg(){const t=T(),xs=lst(t,'fxb'),a=sum(xs.map(x=>num(x.amt))),k=sum(xs.map(x=>num(x.krw)));if(a){put('trips/'+t.id+'/rate',Math.round(k/a*1e4)/1e4);toast('평균 환전 환율을 적용했습니다')}},
  rateLive(){const t=T(),r=liveRate(t.cur);if(r){put('trips/'+t.id+'/rate',Math.round(r*1e4)/1e4);toast('현재 환율을 기본 환율로 적용했습니다')}},
  packTrip(d){ui.packTrip=d.v;cfg.cur=d.v;render()},
  packNew(d){const ts=trips();if(!ts.length)return tripForm();const def=d.v||(ts.find(x=>!x.pkInit)||ts[0]).id;openForm({title:'새 준비물 체크리스트',v:{trip:def,scope:(S.trips[def]||{}).scope||'해외',how:'all'},fields:[{k:'trip',label:'여행 선택',type:'select',opts:ts.map(x=>[x.id,x.name+(x.pkInit?' (이미 있음 — 덮어쓰기)':'')])},{k:'scope',label:'범위',type:'select',opts:[['해외','공통 + 해외'],['국내','공통 + 국내']]},{k:'how',label:'시작 방식',type:'select',opts:[['all','기본 목록 전체 포함'],['nowater','물놀이 빼고 포함'],['none','비워서 시작(직접 선택)']]}],
    onSave:r=>{const t=S.trips[r.trip];if(!t)return;const pk={};Object.values(S.master).filter(m=>m.scope==='공통'||m.scope===r.scope).forEach(m=>{if(r.how==='all'||(r.how==='nowater'&&m.cat!=='물놀이'))pk[m.id]={inc:true}});put('trips/'+t.id+'/pk',pk,true);put('trips/'+t.id+'/scope',r.scope,true);put('trips/'+t.id+'/pkInit',true,true);ui.packTrip=t.id;ui.sub.pack='chk';render()}})},
  packScope(){const t=S.trips[ui.packTrip];put('trips/'+t.id+'/scope',t.scope==='국내'?'해외':'국내')},
  pk(d){const t=S.trips[ui.packTrip];const st=Object.assign({},(t.pk||{})[d.id]||{});st[d.f]=!st[d.f];if(d.f==='buy'&&!st.buy)st.bought=false;put('trips/'+t.id+'/pk/'+d.id,st)},
  pkCat(d){const t=S.trips[ui.packTrip],sp=d.v.split('|'),all=packList(t).filter(x=>(x.i.scope||'공통')===sp[0]&&x.i.cat===sp[1]),on=all.length&&all.every(x=>x.st.inc);all.forEach(x=>put('trips/'+t.id+'/pk/'+x.i.id+'/inc',!on,true));render()},
  pkReset(d){const t=S.trips[ui.packTrip];if(!confirm('"'+(d.v==='dchk'?'당일확인':'챙김')+'" 체크를 모두 해제할까요?'))return;Object.keys(t.pk||{}).forEach(id=>{if(t.pk[id][d.v])put('trips/'+t.id+'/pk/'+id+'/'+d.v,null,true)});render()},
  pkxDel(d){const t=S.trips[ui.packTrip];put('trips/'+t.id+'/pkx/'+d.id,null,true);put('trips/'+t.id+'/pk/'+d.id,null)},
  mDay(d){put('master/'+d.id+'/day',!S.master[d.id].day)},
  mDel(d){const m=S.master[d.id];if(m&&confirm('"'+m.name+'"을(를) 기본 목록에서 지울까요?'))put('master/'+d.id,null)},
  masterReset(){if(confirm('기본 목록을 초기값으로 되돌릴까요? 직접 고친 내용은 사라집니다.'))put('master',seedMaster())},
  mileSet(){openForm({title:'보유 마일',v:{total:mileTotal(),special:mileSpecial()},fields:[{k:'total',label:'합계(특별 포함)',type:'number'},{k:'special',label:'특별 마일',type:'number'}],onSave:r=>{put('prefs/mileTotal',r.total,true);put('prefs/mileSpecial',r.special)}})},
  cmpTgl(d){put('prefs/cmpOff/'+d.v,(S.prefs.cmpOff||{})[d.v]?null:true)},
  cmpAll(d){put('prefs/cmpOff',d.v==='1'?null:Object.fromEntries(((S.mileplan||{}).cmp||[]).map((_,k)=>[k,true])))},
  fxStar(d){const f=(S.prefs.fxFocus||[]).slice(),i=f.indexOf(d.v);if(i>=0)f.splice(i,1);else f.unshift(d.v);put('prefs/fxFocus',f);fxSeries(d.v,30).then(renderTicker).catch(()=>{})},
  fxPick(d){ui.fxCur=d.v;render()},fxDays(d){ui.fxDays=+d.v;render()},
  fxRefresh(){fxLatest(true).then(()=>{render();toast('환율을 새로 불러왔습니다')}).catch(()=>toast('환율을 불러오지 못했습니다'))},
  patchApply(d){if(confirm('업데이트를 지금 여행에 적용할까요?'))patchApply(d.v)},
  patchApplyAll(d){if(confirm('쌓인 업데이트를 지금 여행에 한 번에 적용할까요?'))patchApplyAll(d.v)},
  patchUndo(d){let b=null;try{b=JSON.parse(localStorage.getItem(PATCH_BAK+d.v)||'null')}catch(e){}if(!b||!S.trips[b.tid])return toast('백업이 없습니다');if(!confirm('적용 전 상태로 되돌릴까요? 적용 뒤에 고친 내용도 함께 사라집니다.'))return;put('trips/'+b.tid,b.trip,true);localStorage.removeItem(PATCH_BAK+d.v);render();toast('되돌렸습니다')},
  patchHide(d){ui['ptHide_'+d.v]=1;render()},
  patchReview(d){const pt=patchList().find(x=>x.id===d.v),t=pt&&patchTarget(pt);if(!t||!pt.review)return toast('대상 여행을 찾지 못했습니다');const rv=JSON.parse(JSON.stringify(pt.review)),pn=lst(t,'places').filter(x=>!x.del);rv.changes=(rv.changes||[]).filter(c=>{if(!c.findName)return true;const p=pn.find(x=>x.name===c.findName);delete c.findName;if(!p)return false;c.id=p.id;return true});if(cfg.cur!==t.id){cfg.cur=t.id;saveCfg()}askOpen('place','📦 '+pt.title);akCompare(JSON.stringify(rv));const a=askSt();a.patch=pt.id;a.req='📦 '+pt.title;askDraw()},
  docUp(){$('#docf').click()},
  docUrl(){openForm({title:'자료 링크 추가',fields:[{k:'name',label:'이름',req:1},{k:'url',label:'주소',type:'url',req:1}],onSave:r=>{const id=uid();ui.doc=id;put('docs/'+id,{id,name:r.name,url:r.url,ts:Date.now()})}})},
  docPick(d){ui.doc=d.v;render()},
  docFull(d){const x=S.docs[d.v];if(!x)return;if(x.url)return window.open(x.url,'_blank','noopener');const u=URL.createObjectURL(new Blob([x.html],{type:'text/html'}));window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)},
  docRen(d){const x=S.docs[d.v];openForm({title:'이름 변경',v:x,fields:[{k:'name',label:'이름',req:1}],onSave:r=>put('docs/'+x.id+'/name',r.name)})},
  docDel(d){if(confirm('이 자료를 삭제할까요?')){ui.doc=null;put('docs/'+d.v,null)}},
  setMode(d){cfg.mode=d.v;saveCfg();applyMode();lastTick='';render();toast(d.v==='J'?'꼼꼼J모드: 세부 기능이 모두 보입니다':'간편P모드: 크게 보고 AI에게 부탁합니다')},
  goRate(){if(ui.menu!=='rate')ui.prev=ui.menu;ui.menu='rate';render();window.scrollTo(0,0)},
  back(){ui.menu=ui.prev&&ui.prev!=='rate'?ui.prev:'home';render();window.scrollTo(0,0)},
  goSub(d){ui.menu=d.m;ui.sub[d.m]=d.v;render();window.scrollTo(0,0)},
  tday(d){ui.tday=d.v;render()},
  goToday(d){cfg.cur=d.v;ui.menu='go';ui.sub.go='today';ui.tday=null;render();window.scrollTo(0,0)},
  goReview(d){cfg.cur=d.v;ui.menu='review';ui.sub.review='cmp';render();window.scrollTo(0,0)},
  todayExp(d){if(d&&d.t)cfg.cur=d.t;const t=T();if(t)expForm(t,{date:todayDate(t)})},
  goAI(){ui.menu='explore';ui.sub.explore='ai';render();window.scrollTo(0,0)},
  goSch(){const t=T();if(!t)return;cfg.cur=t.id;ui.menu='plan';ui.sub.plan='sch';ui.day=null;render();window.scrollTo(0,0)},
  goPack(d){if(d&&d.t)cfg.cur=d.t;ui.menu='prep';ui.sub.prep=isJ()?'chk':'easy';render();window.scrollTo(0,0)},
  goMoney(d){if(d&&d.t)cfg.cur=d.t;ui.menu='prep';ui.sub.prep=isJ()?'fx':'easy';render();window.scrollTo(0,0)},
  openRes(d){cfg.cur=d.t;const t=T(),r=t.res&&t.res[d.id];if(r)resForm(t,r)},
  quickExp(){const t=T();if(t){cfg.cur=t.id;expForm(t)}},
  qExp(d){expForm(T(),{cat:d.v})},
  qBudSave(){const t=T();put('trips/'+t.id+'/budget',$('#qBud').value||null);toast('예산을 저장했습니다')},
  pkStart(d){const t=S.trips[ui.packTrip],sp=d.v.split('|'),pk={};Object.values(S.master).filter(m=>m.scope==='공통'||m.scope===sp[0]).forEach(m=>{if(sp[1]==='all'||m.cat!=='물놀이')pk[m.id]={inc:true}});put('trips/'+t.id+'/pk',pk,true);put('trips/'+t.id+'/scope',sp[0],true);put('trips/'+t.id+'/pkInit',true)},
  mReg(d){let f=ui.mReg||[];if(!d.v)f=[];else f=f.indexOf(d.v)>=0?f.filter(x=>x!==d.v):f.concat(d.v);ui.mReg=f;render()},
  homeF(d){let f=ui.homeF||[];if(!d.v)f=[];else f=f.indexOf(d.v)>=0?f.filter(x=>x!==d.v):f.concat(d.v);if(f.length===trips().length)f=[];ui.homeF=f;render()},
  holY(d){ui.holY=+d.v;render()},
  pickPlace(d){const b=briefOf(),f=fixOf(b),now=new Date(),m=+d.m,yy=m<now.getMonth()+1?now.getFullYear()+1:now.getFullYear(),ms=yy+'-'+pad(m);f.place=true;if(f.date&&(b.dstart||'').slice(0,7)!==ms)f.date=false;put('brief/fix',f,true);put('brief/area',d.v,true);put('brief/country',d.r==='국내'?'한국':'',true);put('brief/stay',null,true);put('brief/pfrom',ms+'-01',true);put('brief/pto',ms+'-'+new Date(yy,m,0).getDate(),true);render();toast('📍 '+d.v+' · 📅 '+yy+'년 '+m+'월을 담았습니다')},
  pickDate(d){const f=fixOf(briefOf());f.date=true;put('brief/fix',f,true);put('brief/dstart',d.s,true);put('brief/dend',d.e,true);render();toast('📅 '+md(d.s)+'~'+md(d.e)+'을(를) 날짜로 담았습니다')},
  goAI(){ui.menu='explore';ui.sub.explore='ai';ui.aiStep=1;render();window.scrollTo(0,0)},
  aiBoard(d){let x,tg=ui.aiTarget||null;if(d.v){const r=(S.aiRuns||{})[d.v];if(!r||!r.raw)return;x=r.raw[+d.i||0]}else{const o=ui.aiParsed;if(!o)return;const r=document.querySelector('.aiSel:checked');x=o.trips[r?+r.dataset.i:0]}
    if(S.board&&S.board.cards&&Object.keys(S.board.slots||{}).length&&!confirm('지금 짜던 카드 보드를 새 결과로 바꿀까요?'))return;
    const bd=boardFrom(x,tg);put('board',bd,true);ui.bSel=null;ui.bTheme='전체';ui.menu='explore';ui.sub.explore='ai';ui.aiStep=4;render();window.scrollTo(0,0);toast('카드 '+Object.keys(bd.cards).length+'장을 펼쳤습니다')},
  /* 카드로 다시 짜기: 탐색 메뉴로 보내지 않고 이 화면(② 일정 비교·선택)에서 바로 카드 배치 편집. 반영 중인 안이 있으면 그 안(=③ 확정 일정)을, 없으면 확정 일정 사본 후보를 연다 */
  bFromTrip(){const t=T();if(!t)return;altCurInit(t);let aid=altLive(S.trips[t.id]||t);
    if(!aid){aid='a'+uid();const n=lst(t,'alts').filter(a=>a.id!=='bk').length+1;put('trips/'+t.id+'/alts/'+aid,{id:aid,name:n+'안',why:'확정 일정에서 카드로 다시 짜기',ord:Date.now(),items:mk(lst(t,'plan').map(x=>{const o=Object.assign({},x);delete o.id;return o}),x=>x)})}
    abOpen(S.trips[t.id]||t,aid);window.scrollTo(0,0)},
  bPick(d){if(ui.bSel&&d.k&&!(ui.bSel===d.v&&ui.bSelFrom===d.k)){boardPlace(ui.bSel,d.k,ui.bSelFrom);return}if(ui.bSel===d.v&&(ui.bSelFrom||'')===(d.k||'')){ui.bSel=null;ui.bSelFrom=''}else{ui.bSel=d.v;ui.bSelFrom=d.k||''}render()},
  bDrop(d){if(ui.bSel)boardPlace(ui.bSel,d.k,ui.bSelFrom)},
  bRemove(d){boardPlace(d.v,'',d.k||null)},
  bOpen(d){ui.bOpen=ui.bOpen||{};ui.bOpen[d.v]=!ui.bOpen[d.v];render()},
  bTheme(d){ui.bTheme=d.v;render()},
  bFillRec(){const bd=bdNorm(S.board);if(!bd)return;if(Object.keys(bd.slots||{}).length&&!confirm('지금 배치를 AI 추천안 배치로 바꿀까요?'))return;put('board/slots',boardFillRec(bd))},
  bClear(){if(confirm('칸에 넣은 카드를 모두 빼낼까요?'))put('board/slots',{})},
  bClose(){if(confirm('카드 보드를 닫을까요? 배치한 내용은 사라집니다.')){put('board',null);ui.aiStep=3;render()}},
  bDates(){const a=$('#bS').value,b=$('#bE').value;if(!a)return toast('출발일을 고르세요');put('board/dates',dateRange(a,b||a))},
  bApply(){const bd=bdNorm(S.board);if(!bd)return;const items=boardPlanItems(bd);if(!items.length)return toast('칸에 카드를 하나 이상 넣으세요');
    const placed=new Set(Object.values(bd.slots).flat()),rest=Object.values(bd.cards).filter(c=>!placed.has(c.id));let t,id;
    const restC=mk(rest.map(c=>({title:c.title,place:c.place,date:c.rec||'',slot:c.recSlot||'',dur:c.dur,cost:c.cost,cat:'입장·체험',kids:c.kids,why:c.why,theme:c.theme,lat:c.lat,lng:c.lng,fit:true,src:c.from})),aiCand);
    if(bd.target&&S.trips[bd.target]){t=clean(S.trips[bd.target]);if(lst(t,'plan').length)addAltRaw(t,{name:'적용 전 일정 ('+md(today())+')',items:lst(t,'plan').map(stripId)});t.plan=mk(items,x=>x);
      const have=new Set(lst(t,'cands').map(c=>c.title));Object.values(restC).forEach(c=>{if(!have.has(c.title))t.cands=Object.assign(t.cands||{},{[c.id]:c})});lst(t,'cands').forEach(c=>{if(placed.size&&items.some(i=>i.title===c.title))t.cands[c.id].used=true})}
    else{const rid='run-'+uid();t=aiToTrip(bd.src,rid);if(!lst(t,'alts').length&&(bd.src.schedule||[]).length)addAltRaw(t,{name:'AI 추천안',why:bd.src.why,items:(bd.src.schedule||[]).map(aiPlanItem)});
      t.plan=mk(items,x=>x);if(bd.dates.length){t.start=bd.dates[0];t.end=bd.dates[bd.dates.length-1]}t.cands=restC;const ords={};t.pins=mk(items.filter(p=>p.place||p.lat),p=>{ords[p.date]=(ords[p.date]||0)+1;return{name:p.title,q:p.place||p.title,day:p.date,ord:ords[p.date],lat:p.lat||'',lng:p.lng||''}});
      put('aiRuns/'+rid,{id:rid,ts:today(),title:(t.name||'카드 일정').slice(0,40),trips:[t.id],summary:['카드로 직접 짠 일정'],raw:[bd.src]},true)}
    id=t.id;put('trips/'+id,t,true);put('board',null,true);cfg.cur=id;ui.menu='plan';ui.sub.plan='sch';ui.schV='list';ui.day=t.start;render();window.scrollTo(0,0);toast('일정을 적용했습니다 — 날짜별 동선 검토를 확인하세요')},
  aiRunPick(d){const r=(S.aiRuns||{})[d.v];if(!r||!r.raw)return;ui.aiParsed={summary:r.summary||[],trips:r.raw};A.aiApply({v:'new',i:+d.i})},
  aiCmpRun(d){ui.aiCmpRun=d.v;render()},
  cmpSel(d){const a=(ui.cmpSel||trips().slice(0,3).map(t=>t.id)).slice(),i=a.indexOf(d.v);if(i>=0)a.splice(i,1);else a.push(d.v);ui.cmpSel=a;render()},
  routeReorder(d){const t=T(),r=routeDay(t,d.v);if(!r.better)return;let cur=toM(r.better.order[0].time)||570,prev=null;
    r.better.order.forEach(x=>{if(prev){cur+=legMin(t,hav(prev.c,x.c)).m}put('trips/'+t.id+'/plan/'+x.id+'/time',toT(Math.round(cur/5)*5),true);cur+=x.dm;prev=x});render();toast('추천 순서로 시간을 다시 배치했습니다')},
  stConfirm(d){const t=T();if(!t)return;if(d.v==='plan'){put('trips/'+t.id+'/stages/plan',{at:today(),hash:planHash(t)},true);const n=packAuto(S.trips[t.id]);autoSync(t.id);ui.menu='prep';ui.sub.prep=isJ()?'res':'easy';render();window.scrollTo(0,0);toast('계획을 확정했습니다'+(n?' · 일정에 맞춰 준비물 '+n+'개를 추가했습니다':''))}
    else{put('trips/'+t.id+'/stages/'+d.v,{at:today()});toast(d.v==='prep'?'준비 완료로 표시했습니다':'정리 완료로 표시했습니다')}},
  stGo(d){ui.menu=d.v;render();window.scrollTo(0,0)},
  plType(d){const t=T(),x=t&&(t.places||{})[d.v];if(!x)return;openSheet('유형 바꾸기 — '+esc(x.name),'<div class="cpick">'+PLACE_TYPES.map(p=>'<button class="btn '+(p===x.type?'':'ghost')+'" data-act="plTypeGo" data-v="'+x.id+'" data-t="'+esc(p)+'">'+esc(p)+'</button>').join('')+'</div>')},
  plTypeGo(d){const t=T();put('trips/'+t.id+'/places/'+d.v+'/type',d.t,true);closeModal();render()},
  bTh(d){put('board/cards/'+d.v+'/theme',d.t)},
  cTh(d){const t=T(),c=t&&(t.cands||{})[d.v];if(!c)return;openSheet('분류 바꾸기 — '+esc(c.title),'<div class="cpick">'+THEMES.map(p=>'<button class="btn '+(p===c.theme?'':'ghost')+'" data-act="cThGo" data-v="'+c.id+'" data-t="'+p+'">'+TH_IC[p]+' '+p+'</button>').join('')+'</div>')},
  cThGo(d){const t=T();put('trips/'+t.id+'/cands/'+d.v+'/theme',d.t,true);closeModal();render()},
  briefFix(d){const f=fixOf(briefOf());f[d.v]=!f[d.v];put('brief/fix',f)},
  aiTargetOff(){ui.aiTarget=null;render()},
  aiForTrip(){const t=T();if(!t)return;const b=briefOf(),st=lst(t,'res').find(r=>r.type==='숙박'&&r.status!=='취소');ui.aiTarget=t.id;
    put('brief/fix',{date:!!t.start,place:true,concept:fixOf(b).concept},true);if(t.start){put('brief/dstart',t.start,true);put('brief/dend',t.end,true)}
    put('brief/area',t.dest||t.name,true);put('brief/country',(t.cur||'KRW')==='KRW'?'한국':(b.country||''),true);if(st)put('brief/stay',st.title,true);
    ui.menu='explore';ui.sub.explore='ai';ui.aiStep=1;ui.aiParsed=null;render();window.scrollTo(0,0);toast('이 여행의 날짜·장소를 확정 조건으로 채웠습니다')},
  runOpen(d){const r=(S.aiRuns||{})[d.v];if(!r||!r.raw)return;ui.aiParsed={summary:r.summary||[],trips:r.raw};ui.aiText='';ui.aiStep=3;render();window.scrollTo(0,0)},
  aiApply(d){const o=ui.aiParsed;if(!o)return;const r=document.querySelector('.aiSel:checked'),i=d.i!=null?+d.i:(r?+r.dataset.i:0),x=o.trips[i],mode=d.v||'new',mile=$('#aiMile')&&$('#aiMile').checked&&o.mileage;
    const rid='run-'+uid();let id,nm='';
    if(mode==='target'||mode==='targetAll'){const sel=$('#aiTgtSel');if(sel&&sel.value)ui.aiTarget=sel.value;const t0=S.trips[ui.aiTarget];if(!t0)return toast('대상 여행을 찾지 못했습니다');const t=clean(t0);
      if(t.model===2){if(!(t.altCur&&(t.alts||{})[t.altCur])&&lst(t,'plan').length){t.alts=t.alts||{};t.alts.live={id:'live',name:'현재 일정',why:'AI 후보를 넣기 전 일정 (③ 확정 일정에 반영 중)',ord:0,items:{}};t.altCur='live'}}
      else if(!lst(t,'alts').length&&lst(t,'plan').length)addAltRaw(t,{name:'현재 일정',items:lst(t,'plan').map(stripId)});
      (mode==='targetAll'?o.trips:[x]).forEach((y,k)=>foldAI(t,y,y.planName||y.name||('AI 후보 '+(k+1))));
      put('trips/'+t.id,t,true);id=t.id;nm=t.name}
    else{const t=aiToTrip(x,rid);
      if(mode==='merge'){if(!lst(t,'alts').length)addAltRaw(t,{name:x.planName||x.name,why:x.why,items:lst(t,'plan').map(stripId)});o.trips.forEach((y,k)=>{if(k!==i)foldAI(t,y,y.planName||y.name)})}
      put('trips/'+t.id,t,true);id=t.id;nm=t.name}
    if(mile){put('mileplan',Object.assign({asof:today()},o.mileage),true)}
    const b=briefOf();put('aiRuns/'+rid,{id:rid,ts:today(),title:(nm||b.area||b.cand||'AI 계획').slice(0,40),trips:[id],mileage:!!mile,summary:o.summary||[],raw:clean(o.trips),picked:i},true);
    const hasAlt=lst(S.trips[id],'alts').length;ui.aiParsed=null;ui.aiText='';ui.aiTarget=null;cfg.cur=id;ui.menu='plan';ui.sub.plan=hasAlt?'alt':'ov';render();refreshData();window.scrollTo(0,0);toast('"'+nm+'" '+(mode.indexOf('target')===0?'에 일정 후보를 넣었습니다':'여행 초안을 만들었습니다'))},
  altApply(d){const t=T(),a=t&&lst(t,'alts').find(x=>x.id===d.v);if(!a)return;if(a.id===altLive(t))return toast('이미 ③ 확정 일정에 반영 중인 안입니다');const lv=altLive(t);if(!confirm('③ 확정 일정을 "'+a.name+'"(으)로 바꿀까요?\n'+(lv?'지금 내용은 "'+t.alts[lv].name+'"에 그대로 남고, ':'지금 일정은 "적용 전 일정"으로 보관되고, ')+'같은 장소 줄의 체크·메모·지출 연결은 이어받습니다.'))return;
    const old=lst(t,'plan');altBackup(t);altFreeze(t);const items=carryOver(t,lst(a,'items').map(stripId),old);put('trips/'+t.id+'/plan',mk(items,x=>x),true);put('trips/'+t.id+'/alts/'+a.id+'/items',null,true);put('trips/'+t.id+'/altCur',a.id,true);seClear(t);ui.se=null;ui.menu='plan';ui.sub.plan='sch';ui.schV='list';render();window.scrollTo(0,0);toast('"'+a.name+'"을(를) ③ 확정 일정에 반영했습니다')},
  altDay(d){const t=T(),a=t&&lst(t,'alts').find(x=>x.id===d.v);if(!a||a.id===altLive(t))return;const day=d.d,items=carryOver(t,lst(a,'items').filter(x=>x.date===day).map(stripId),lst(t,'plan').filter(p=>p.date===day));
    altBackup(t);const np={};lst(t,'plan').filter(p=>p.date!==day).forEach(p=>np[p.id]=clean(p));Object.assign(np,mk(items,x=>x));put('trips/'+t.id+'/plan',np,true);seClear(t);ui.se=null;render();toast(md(day)+' 일정을 "'+a.name+'"(으)로 바꿨습니다')},
  altDel(d){const t=T(),a=t&&lst(t,'alts').find(x=>x.id===d.v);if(a&&a.id===altLive(t))return toast('③에 반영 중인 안은 지울 수 없습니다. 다른 안을 먼저 확정하세요');if(!a||!confirm('"'+a.name+'" 후보를 지울까요?'))return;put('trips/'+t.id+'/alts/'+a.id,null)},
  candAdd(d){const t=T(),c=t&&(t.cands||{})[d.v];if(!c)return;const ds=tripDays(t);
    if(!d.d&&ds.length){const rec=(c.date&&ds.indexOf(c.date)>=0)?c.date:'';openSheet('📅 어느 날에 넣을까요?','<div class="ti" style="margin-bottom:4px">'+esc(c.title)+'</div>'+(c.why?'<div class="sub" style="margin-bottom:8px">'+esc(c.why)+'</div>':'')+'<div class="fld"><label>시간 (선택)</label><input class="inp" id="candTime" type="time" value="'+(SLOT_T[c.slot]||'')+'"></div><div class="cpick">'+ds.map((x,i)=>'<button class="btn '+(x===rec?'':'ghost')+'" data-act="candAddGo" data-v="'+c.id+'" data-d="'+x+'"><b>D'+(i+1)+'</b> '+md(x)+(x===rec?' <small>AI 추천</small>':'')+'</button>').join('')+'</div>');return}
    A.candAddGo({v:d.v,d:d.d||ds[0]||''})},
  candAddGo(d){const t=T(),c=t&&(t.cands||{})[d.v];if(!c)return;const tm=$('#candTime')?$('#candTime').value:(SLOT_T[c.slot]||''),day=d.d||'';
    const id='p'+uid();put('trips/'+t.id+'/plan/'+id,{id,ts:Date.now(),date:day,time:tm,title:c.title,place:c.place||'',cost:c.cost||'',cat:c.cat||'입장·체험',chk:'',memo:c.why||''},true);put('trips/'+t.id+'/cands/'+c.id+'/used',true,true);closeModal();render();toast((day?md(day)+' ':'')+'일정에 "'+c.title+'"을(를) 넣었습니다')},
  candMove(){const t=T();if(!t)return;const cl=lst(t,'cands').filter(c=>!c.used);if(!cl.length)return;if(!confirm('AI 추천 후보 '+cl.length+'곳을 ① 장소 모으기의 "후보" 카드로 옮길까요?\n이미 같은 장소 카드가 있으면 비어 있는 정보만 채웁니다.'))return;let nw=0,mg=0;
    cl.forEach(c=>{const nm=(c.place||c.title||'').trim();if(!nm)return;const ex=lnMatch(t,nm,c.place),dur=durTxt(parseDur(c.dur))||c.dur||'',rec=[c.date?'AI 추천 '+md(c.date)+(c.slot?' '+c.slot:''):'',c.why].filter(Boolean).join(' / ');
      if(ex){const up={};[['hours',c.hours],['fee',c.fee],['url',c.url],['kids',c.kids],['dur',dur]].forEach(f=>{if(f[1]&&!ex[f[0]])up[f[0]]=f[1]});if(!hasLL(ex)&&num(c.lat)&&num(c.lng)){up.lat=+c.lat;up.lng=+c.lng}if(rec&&String(ex.memo||'').indexOf(rec)<0)up.memo=[ex.memo,rec].filter(Boolean).join(' / ');Object.keys(up).forEach(k=>put('trips/'+t.id+'/places/'+ex.id+'/'+k,up[k],true));mg++}
      else{const id=uid(),o={id,name:nm,q:c.place||nm,type:PLACE_TYPES.indexOf(c.theme)>=0?c.theme:'기타',status:'후보',pri:c.fit?2:1,hours:c.hours||'',fee:c.fee||'',url:c.url||'',kids:c.kids||'',dur,memo:rec,ts:Date.now()};if(num(c.lat)&&num(c.lng)){o.lat=+c.lat;o.lng=+c.lng}put('trips/'+t.id+'/places/'+id,o,true);nw++}
      put('trips/'+t.id+'/cands/'+c.id,null,true)});render();toast('장소 카드 새로 '+nw+'곳 · 기존 카드 보완 '+mg+'곳')},
  candDel(d){const t=T();if(t)put('trips/'+t.id+'/cands/'+d.v,null)},
  tripMerge(){closeModal();tripMergeSheet()},
  tripMergeGo(){const ids=[...document.querySelectorAll('.mgChk')].filter(x=>x.checked).map(x=>x.dataset.v),br=document.querySelector('.mgBase:checked'),bid=br&&br.dataset.v;
    if(!bid)return toast('기본 여행을 고르세요');if(ids.indexOf(bid)<0)ids.push(bid);const others=ids.filter(x=>x!==bid);if(!others.length)return toast('합칠 여행을 하나 이상 체크하세요');
    const base=clean(S.trips[bid]);if(!confirm('"'+base.name+'"에 '+others.length+'개 여행을 일정 후보로 합칠까요?\n합쳐진 여행은 휴지통으로 옮겨집니다.'))return;
    if(!lst(base,'alts').length&&lst(base,'plan').length)addAltRaw(base,{name:base.name,why:base.why||'',items:lst(base,'plan').map(stripId)});
    others.forEach(id=>{const o=S.trips[id];foldTrip(base,o);put('trash/'+id,Object.assign(clean(o),{delAt:Date.now()}),true);put('trips/'+id,null,true)});
    put('trips/'+bid,base,true);cfg.cur=bid;ui.homeF=[];saveCfg();closeModal();ui.menu='plan';ui.sub.plan='alt';render();window.scrollTo(0,0);toast(others.length+'개 여행을 "'+base.name+'"의 일정 후보로 합쳤습니다')},
  aiStep(d){ui.aiStep=+d.v;render();window.scrollTo(0,0)},
  briefPick(d){const b=briefOf();put('brief/'+d.k,b[d.k]===d.v?null:d.v)},
  briefStyle(d){const b=briefOf(),a=(b.styles||[]).slice(),i=a.indexOf(d.v);if(i>=0)a.splice(i,1);else a.push(d.v);put('brief/styles',a)},
  briefSample(){if(Object.keys(briefOf()).length&&!confirm('지금 입력한 기초 정보를 예시로 바꿀까요?'))return;put('brief',BRIEF_SAMPLE)},
  briefClear(){if(confirm('기초 정보를 비울까요?'))put('brief',null)},
  aiCopy(){const t=$('#aiPrompt');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast('프롬프트를 복사했습니다'),()=>{document.execCommand('copy');toast('프롬프트를 복사했습니다')})},
  aiParse(){ui.aiText=$('#aiResult').value;try{ui.aiParsed=parseAI(ui.aiText);render()}catch(e){ui.aiParsed=null;toast('해석 실패: '+e.message)}},
  aiExample(){const ts=trips().filter(t=>t.run==='run-sample');const o={version:'tripcrew-1',summary:((S.aiRuns||{})['run-sample']||{}).summary||[],trips:ts.map(tripToAI)};if(S.mileplan)o.mileage=S.mileplan;ui.aiText=JSON.stringify(o,null,1);ui.aiParsed=null;render();toast('지금 앱에 반영된 우리 계획을 결과 형식으로 보여줍니다')},
  settings(){openSettings()},closeModal(){closeModal()},
  loadSample(){loadSamples(true)},
  delSample(){const n=Object.values(S.trips).filter(t=>t.sample).length;if(!n){toast('지울 샘플이 없습니다');return}if(!confirm('샘플 여행 '+n+'개와 샘플 일정을 모두 지울까요? 직접 만든 여행은 그대로 남습니다.'))return;closeModal();Object.keys(S.trips).filter(id=>S.trips[id].sample).forEach(id=>put('trips/'+id,null,true));Object.keys(S.events).filter(id=>S.events[id].sample).forEach(id=>put('events/'+id,null,true));put('aiRuns/run-sample',null,true);cfg.cur=null;cfg.sampleTip=true;saveCfg();render();toast('샘플을 지웠습니다. 설정에서 언제든 다시 넣을 수 있어요')},
  delOneSample(d){const t=S.trips[d.v];if(!t||!confirm('샘플 "'+t.name+'"을(를) 지울까요?'))return;put('trips/'+t.id,null,true);if(cfg.cur===t.id)cfg.cur=null;if(!Object.values(S.trips).some(x=>x.sample)){Object.keys(S.events).filter(id=>S.events[id].sample).forEach(id=>put('events/'+id,null,true));put('aiRuns/run-sample',null,true)}saveCfg();render();toast('"'+t.name+'" 샘플을 지웠습니다')},
  showSampleTip(){cfg.sampleTip=false;saveCfg();render()},
  hideSampleTip(){cfg.sampleTip=true;saveCfg();render()},
  delTrip(){const t=T();if(t&&confirm('"'+t.name+'" 여행의 모든 기록을 삭제할까요?')){closeModal();cfg.cur=null;put('trips/'+t.id,null)}},
  tickToggle(){cfg.tickOff=!cfg.tickOff;saveCfg();renderTicker();openSettings()},
  aiSave(){const raw=($('#aiKey').value||'').trim();cfg.aiKey=cleanKey(raw);if(raw&&cfg.aiKey!==raw)toast('키에 섞인 공백·한글 등을 지웠습니다');cfg.aiModel=($('#aiModel').value||'').trim();saveCfg();toast('저장했습니다');closeModal()},
  genRoom(){const a=new Uint8Array(8);crypto.getRandomValues(a);$('#room').value=Array.from(a,x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('')+Date.now().toString(36).slice(-3)},
  syncSave(){const fb=parseFbCfg($('#fbcfg').value),room=$('#room').value.trim();if(!fb||!fb.apiKey||!fb.databaseURL)return toast('Firebase 설정값(apiKey, databaseURL 포함)을 확인하세요');if(!/^[A-Za-z0-9_-]{8,}$/.test(room))return toast('방 코드는 영문·숫자 8자 이상');cfg.fb=fb;cfg.room=room;saveCfg();location.reload()},
  syncOff(){if(confirm('공유 연결을 해제할까요? 이 기기 데이터는 유지됩니다.')){delete cfg.fb;delete cfg.room;delete cfg.mergedRoom;saveCfg();location.reload()}},
  invite(){const sc=shortInvite(cfg.fb,cfg.room),link=location.origin+location.pathname+(sc?'#j='+sc:'#join='+btoa(JSON.stringify({fb:cfg.fb,room:cfg.room})));ui.invLong=link;ui.invShort='';
    const show=()=>openSheet('🔗 초대 링크','<div class="note" style="margin-bottom:6px">배우자 휴대폰이나 다른 PC에서 이 링크를 열면 같은 방에 연결됩니다. <b>링크를 아는 사람은 누구나 여행 데이터를 볼 수 있으니 가족에게만 보내세요.</b></div>'+
      (ui.invShort?'<div class="fld"><label>짧은 링크 (is.gd)</label><input class="inp" readonly value="'+esc(ui.invShort)+'"></div><div class="btns" style="margin-top:0"><button class="btn" data-act="invCopy" data-v="s">짧은 링크 복사</button></div>':'<div class="note" id="invSt">짧은 링크 만드는 중…</div>')+
      '<div class="fld" style="margin-top:8px"><label>원래 링크 ('+link.length+'자)</label><input class="inp" readonly value="'+esc(link)+'"></div><div class="btns" style="margin-top:0"><button class="btn ghost" data-act="invCopy" data-v="l">원래 링크 복사</button></div><div class="note">짧은 링크는 외부 단축 서비스(is.gd)에 원래 링크가 저장되며 지울 수 없습니다. 링크가 새어 나갔다면 방 코드를 새로 만들어 다시 연결하세요.</div>');
    show();const cb='isgd'+Date.now(),sc2=document.createElement('script');let done=false;
    window[cb]=r=>{done=true;delete window[cb];sc2.remove();if(r&&r.shorturl){ui.invShort=r.shorturl;show()}else{const e=$('#invSt');if(e)e.textContent='짧은 링크를 만들지 못했습니다'+(r&&r.errormessage?' ('+r.errormessage+')':'')+' — 원래 링크를 쓰세요.'}};
    sc2.src='https://is.gd/create.php?format=json&callback='+cb+'&url='+encodeURIComponent(link);sc2.onerror=()=>{if(done)return;delete window[cb];const e=$('#invSt');if(e)e.textContent='짧은 링크 서비스에 연결하지 못했습니다 — 원래 링크를 쓰세요.'};document.head.appendChild(sc2);
    setTimeout(()=>{if(!done){const e=$('#invSt');if(e)e.textContent='짧은 링크 응답이 없습니다 — 원래 링크를 쓰세요.'}},8000)},
  invCopy(d){copyText(d.v==='s'?ui.invShort:ui.invLong)},
  exportJson(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='tripcrew-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
  importJson(){$('#impf').click()}
};
Object.assign(A,AKA);
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('.lksel');if(s&&s.value){A.lnLink2({id:s.dataset.id,v:s.value})}});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('.dpsel');if(!s)return;const t=T();if(!t)return;put('trips/'+t.id+'/dayPts/'+s.dataset.d+'/'+s.dataset.w,s.value||null);
  setTimeout(()=>{if($('.flt'))flowSheet();else render()},30)});
document.addEventListener('change',e=>{if(e.target.id==='flowSt'){ui.flowStart=e.target.value;flowSheet()}if(e.target.id==='flowKeep'){ui.flowKeep=e.target.checked;flowSheet()}});
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-ab]');if(c&&ui.ab){e.dataTransfer.setData('text/plain','ab|'+JSON.stringify([c.dataset.ab,c.dataset.from||'']));e.dataTransfer.effectAllowed='move';e.stopPropagation()}},true);
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('.abs');if(z&&ui.ab){e.preventDefault();document.querySelectorAll('.abs.dov').forEach(x=>x!==z&&x.classList.remove('dov'));z.classList.add('dov')}});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('.abs');if(!z||!ui.ab)return;const d=e.dataTransfer.getData('text/plain');if(!d.startsWith('ab|'))return;e.preventDefault();e.stopPropagation();let k,fr;try{[k,fr]=JSON.parse(d.slice(3))}catch(_){return}
  /* 칸 안의 다른 카드 위에 놓으면 그 카드 앞(아래쪽 절반이면 뒤)에 끼워 넣어 순서를 바꾼다 */
  const ch=e.target.closest('.abc');let at=null;if(ch&&ch.dataset.from){const r=ch.getBoundingClientRect();at=+ch.dataset.from.slice(ch.dataset.from.lastIndexOf('#')+1)+(e.clientY>r.top+r.height/2?1:0)}
  document.querySelectorAll('.abs.dov').forEach(x=>x.classList.remove('dov'));abPlace(k,z.dataset.k,fr||'',at)},true);
document.addEventListener('input',e=>{if(e.target.id==='abq'){ui.abQ=e.target.value;clearTimeout(window._abqT);window._abqT=setTimeout(()=>{render();const el=$('#abq');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},250)}});
document.addEventListener('dragstart',e=>{const g=e.target.closest&&e.target.closest('[data-sedrag]');if(g){e.dataTransfer.setData('text/plain',g.dataset.sedrag);e.dataTransfer.effectAllowed='copyMove'}});
document.addEventListener('dragover',e=>{const z=e.target.closest&&(e.target.closest('.sgap')||e.target.closest('.sit'));if(z&&$('.seb')){e.preventDefault();document.querySelectorAll('.sgap.dov').forEach(x=>x.classList.remove('dov'));const gp=z.classList.contains('sgap')?z:(e.offsetY<z.offsetHeight/2?z.previousElementSibling:z.nextElementSibling);if(gp&&gp.classList.contains('sgap'))gp.classList.add('dov')}});
document.addEventListener('drop',e=>{const z=$('.sgap.dov');if(z&&$('.seb')){e.preventDefault();const v=e.dataTransfer.getData('text/plain');z.classList.remove('dov');if(v&&/^(pl|it):/.test(v))seInsert(T(),v,+z.dataset.segap)}});
document.addEventListener('input',e=>{if(e.target.id==='seq'){ui.seq=e.target.value;const q=ui.seq.toLowerCase();document.querySelectorAll('.spl').forEach(r=>r.style.display=!q||r.dataset.nm.indexOf(q)>=0?'':'none')}});
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('setime')&&ui.se){const p=ui.se.plan[e.target.dataset.id];if(p){p.time=e.target.value;seMark()}}});
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-card]');if(c){e.dataTransfer.setData('text/plain',c.dataset.card+'|'+(c.dataset.k||''));e.dataTransfer.effectAllowed='move'}});
function bInsClear(){document.querySelectorAll('.bpc.insb,.bpc.insa').forEach(x=>x.classList.remove('insb','insa'))}
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('.bs,.bpool');if(z){e.preventDefault();z.classList.add('dov');
  if(z.classList.contains('bs')){const cs=[...z.querySelectorAll('.bpc')];let b='',mark=null,cls='insb';for(const c of cs){const r=c.getBoundingClientRect();if(e.clientY<r.top+r.height/2){b=c.dataset.card;mark=c;break}}
    if(!mark&&cs.length){mark=cs[cs.length-1];cls='insa'}z.dataset.before=b;if(!mark||!mark.classList.contains(cls)){bInsClear();if(mark)mark.classList.add(cls)}}}});
document.addEventListener('dragend',()=>{bInsClear();document.querySelectorAll('.bs.dov,.bpool.dov').forEach(x=>x.classList.remove('dov'))});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('.bs,.bpool');if(z)z.classList.remove('dov')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('.bs,.bpool');if(z){e.preventDefault();const dt=e.dataTransfer.getData('text/plain').split('|'),id=dt[0],fr=dt[1]||'';const bf=z.dataset.before||'';bInsClear();z.classList.remove('dov');if(id)boardPlace(id,z.dataset.k||'',fr||(z.dataset.k?null:null),bf)}});
function msOpened(k,app){ui.msLast=k;ui.msPend=null;const t=T();if(t&&!((t.mapSave||{})[k]||{})[app]){put('trips/'+t.id+'/mapSave/'+k+'/'+app,1);toast('저장함으로 표시했습니다 · 저장하지 않았으면 ✓를 눌러 해제')}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-ms]');if(a)msOpened(a.dataset.ms,a.dataset.app)},true);
/* 지도 앱에서 돌아오면 방금 연 장소를 '저장함'으로 표시: 탭 전환(visibilitychange)과 창 전환(blur→focus, 창을 나란히 띄운 경우) 모두 감지 */
function msReturn(){if(!ui.msPend||!ui.msPend.left)return;const p=ui.msPend,t=T();ui.msPend=null;if(!t||Date.now()-p.at<2000)return;if(!((t.mapSave||{})[p.k]||{})[p.app]){put('trips/'+t.id+'/mapSave/'+p.k+'/'+p.app,1);toast('저장함으로 표시했습니다 · 아직이면 ✓를 눌러 해제')}}
document.addEventListener('visibilitychange',()=>{if(!ui.msPend)return;if(document.visibilityState==='hidden')ui.msPend.left=1;else msReturn()});
window.addEventListener('blur',()=>{if(ui.msPend)ui.msPend.left=1});
window.addEventListener('focus',()=>{if(ui.msPend)setTimeout(msReturn,150)});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el)return;
  if((el.tagName==='A'||e.target.closest('a'))&&el.dataset.act!=='menu')return;
  if(el.dataset.act==='menu')e.preventDefault();
  const f=A[el.dataset.act];if(f)f(el.dataset,e);
});
$('#impf').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result);if(!j.trips)throw 0;if(!confirm('가져오기: 같은 ID 항목은 덮어씁니다. 진행할까요?'))return;['trips','events','docs','aiRuns'].forEach(k=>Object.keys(j[k]||{}).forEach(id=>put(k+'/'+id,j[k][id],true)));['master','brief','mileplan'].forEach(k=>{if(j[k])put(k,j[k],true)});if(j.prefs){if(j.prefs.fxFocus)put('prefs/fxFocus',j.prefs.fxFocus,true);if(j.prefs.denom)put('prefs/denom',j.prefs.denom,true)}if(!cfg.cur||!S.trips[cfg.cur]){cfg.cur=Object.keys(S.trips)[0];saveCfg()}closeModal();render();toast('가져왔습니다')}catch(err){toast('올바른 백업 파일이 아닙니다')}e.target.value=''};rd.readAsText(f)});
$('#docf').addEventListener('change',e=>{[...e.target.files].forEach(f=>{if(f.size>3*1024*1024)return toast(f.name+': 3MB 이하만 가능');const rd=new FileReader();rd.onload=()=>{const id=uid();ui.doc=id;let nm=f.name.replace(/\.html?$/i,'');const m=/<title>([^<]{1,80})<\/title>/i.exec(rd.result);if(m)nm=m[1].trim();put('docs/'+id,{id,name:nm,html:rd.result,ts:Date.now()});ui.menu='explore';ui.sub.explore='docs';render();toast('자료를 올렸습니다')};rd.readAsText(f)});e.target.value=''});

/* ================= 설정 ================= */
function parseFbCfg(txt){if(!txt)return null;try{const j=JSON.parse(txt);if(j&&j.apiKey)return j}catch(e){}const o={};const re=/([A-Za-z0-9_]+)\s*:\s*["']([^"']*)["']/g;let m;while((m=re.exec(txt)))o[m[1]]=m[2];return o.apiKey?o:null}
/* ================= HTML로 공유 ================= */
const PUB_URL=()=>new URL(IS_DALA?'../':'./',location.href).href.split('#')[0];
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function shareSheet(){
  const ts=trips();if(!ts.length)return toast('공유할 여행이 없습니다');const cur=T();
  openSheet('📤 HTML로 공유','<div class="note" style="margin-bottom:8px">선택한 여행을 <b>HTML 파일 하나</b>로 만듭니다. 받은 사람은 앱 설치 없이 열어 일정·예약·예산·준비물을 보고, 원하면 <b>내 여행크루로 가져오기</b>로 복사해 쓸 수 있습니다. 실시간으로 함께 고쳐지지는 않습니다.</div>'+
    ts.map(t=>'<label class="shr"><input type="checkbox" class="shck" value="'+t.id+'"'+(cur&&t.id===cur.id?' checked':'')+'><i style="background:'+tColor(t)+'"></i><b>'+esc(t.name)+'</b><span class="note">'+(t.start?md(t.start)+' ~ '+md(t.end):'')+'</span></label>').join('')+
    '<label class="shr"><input type="checkbox" id="shMoney" checked><span>예산·지출 금액 포함</span></label><div class="btns"><button class="btn" data-act="shareGo" data-v="share">공유하기</button><button class="btn ghost" data-act="shareGo" data-v="dl">파일 저장</button></div><div class="note">개인정보(연락처·예약번호 등)를 메모에 적어 두었다면 공유 전에 확인하세요.</div>');
}
function tripExport(t){const x=clean(t);delete x.sample;delete x.run;x.src='share';const pk=x.pk||{};const m={};Object.keys(pk).forEach(id=>{if(S.master&&S.master[id])m[id]=S.master[id]});return{trip:x,master:m}}
function shareHtml(ids,money){
  const ex=ids.map(id=>tripExport(S.trips[id])),payload={v:1,app:'tripcrew',at:today(),trips:ex.map(e=>e.trip),master:Object.assign({},...ex.map(e=>e.master))};
  const enc=b64e(JSON.stringify(payload)),imp=enc.length<1500000?PUB_URL()+'#import='+enc:'';
  const E=esc,W=v=>money?won(v):'',sec=(t,h)=>h?'<h3>'+t+'</h3>'+h:'';
  const body=ids.map(id=>{const t=S.trips[id],b=budgetSum(t),days=[];
    const plan=planV(t).sort((a,c)=>(a.date+(a.time||'')).localeCompare(c.date+(c.time||'')));plan.forEach(p=>{if(days.indexOf(p.date)<0)days.push(p.date)});
    const res=lst(t,'res').filter(r=>r.status!=='취소').sort((a,c)=>(a.date||'').localeCompare(c.date||''));
    const pls=lst(t,'places').sort((a,c)=>(+c.pri||0)-(+a.pri||0)),todos=lst(t,'todos'),pk=packList(t).filter(x=>x.st.inc);
    const cats={};pk.forEach(x=>{(cats[x.i.cat]=cats[x.i.cat]||[]).push(x)});
    return '<section style="--c:'+tColor(t)+'"><div class="hd"><small>'+E(t.dest||'')+(t.members?' · '+E(t.members):'')+'</small><h2>'+E(t.name)+'</h2><div>'+(t.start?md(t.start)+' ~ '+md(t.end)+' · '+(nDays(t)-1)+'박 '+nDays(t)+'일':'')+'</div>'+(t.why?'<p>'+E(t.why)+'</p>':'')+'</div>'+
      sec('🗓️ 일정',days.map(d=>'<div class="day"><b>'+md(d)+'</b>'+plan.filter(p=>p.date===d).map(p=>'<div class="it"><span>'+E(p.time||'')+'</span><div>'+E(p.title)+(p.chk?'<em>✔ '+E(p.chk)+'</em>':'')+'</div>'+(money&&num(p.cost)?'<i>'+won(num(p.cost))+'</i>':'')+'</div>').join('')+'</div>').join(''))+
      sec('🧾 예약',res.length?'<table>'+res.map(r=>'<tr><td>'+E(r.type)+'</td><td>'+E(r.title)+'<br><small>'+(r.date?md(r.date)+' '+E(r.time||''):'')+(r.memo?' · '+E(r.memo):'')+'</small></td><td class="st">'+E(r.status||'')+'</td>'+(money?'<td class="r">'+(num(r.cost)?(r.cur&&r.cur!=='KRW'?num(r.cost).toLocaleString('ko-KR')+' '+r.cur:won(num(r.cost))):'')+'</td>':'')+'</tr>').join('')+'</table>':'')+
      (money?sec('💰 예산',(()=>{const bd=t.bud||{};const ks=Object.keys(bd).filter(k=>num(bd[k]));return '<table>'+ks.map(k=>'<tr><td>'+E(k)+'</td><td class="r">'+won(num(bd[k]))+'</td></tr>').join('')+'<tr class="tot"><td>합계</td><td class="r">'+won(b.budget)+'</td></tr>'+(b.spent?'<tr><td>지출</td><td class="r">'+won(b.spent)+'</td></tr>':'')+'</table>'})()):'')+
      sec('📍 가볼곳',pls.length?'<ul>'+pls.map(p=>'<li><b>'+E(p.name)+'</b>'+(p.area?' <small>'+E(p.area)+'</small>':'')+(p.kids?'<br><small>'+E(p.kids)+'</small>':'')+'</li>').join('')+'</ul>':'')+
      sec('✅ 할 일',todos.length?'<ul class="ck">'+todos.map(x=>'<li class="'+(x.done?'dn':'')+'">'+(x.done?'☑':'☐')+' '+E(x.title)+(x.due?' <small>'+md(x.due)+'</small>':'')+'</li>').join('')+'</ul>':'')+
      sec('🎒 준비물',Object.keys(cats).length?Object.keys(cats).map(c=>'<div class="pk"><b>'+E(c)+'</b> '+cats[c].map(x=>'<span class="'+(x.st.packed?'dn':'')+'">'+E(x.i.name)+'</span>').join('')+'</div>').join(''):'')+
    '</section>'}).join('');
  const css='header svg{width:34px;height:34px;flex:none}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;background:#f3f5f7;color:#17212b;line-height:1.5}main{max-width:760px;margin:0 auto;padding:14px}header{display:flex;align-items:center;gap:8px;margin-bottom:12px}header b{font-size:18px}.imp{display:block;text-align:center;background:#0f766e;color:#fff;text-decoration:none;font-weight:800;border-radius:12px;padding:13px;margin:0 0 14px}section{background:#fff;border-radius:14px;margin-bottom:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)}.hd{background:var(--c);color:#fff;padding:16px}.hd h2{margin:2px 0;font-size:22px}.hd p{margin:6px 0 0;font-size:13px;opacity:.9}h3{margin:0;padding:12px 16px 4px;font-size:15px;border-top:1px solid #e1e6ec}.day{padding:4px 16px 8px}.day>b{color:var(--c)}.it{display:flex;gap:10px;font-size:14px;padding:3px 0}.it span{width:44px;flex:none;color:#637184;font-variant-numeric:tabular-nums}.it div{flex:1}.it em{display:block;font-style:normal;font-size:12px;color:#c2410c}.it i{font-style:normal;color:#637184;font-size:12.5px}table{width:calc(100% - 32px);margin:4px 16px 10px;border-collapse:collapse;font-size:13.5px}td{padding:5px 4px;border-bottom:1px solid #eef1f4;vertical-align:top}td.r{text-align:right;white-space:nowrap}td.st{white-space:nowrap;font-size:12px;color:#637184}tr.tot td{font-weight:800}ul{margin:4px 0 10px;padding:0 16px 0 34px;font-size:14px}ul.ck{list-style:none;padding-left:16px}li{margin:3px 0}small{color:#637184}.dn{color:#9aa5b1;text-decoration:line-through}.pk{padding:2px 16px 6px;font-size:13.5px}.pk b{display:block;font-size:12.5px;color:#637184}.pk span{display:inline-block;background:#f3f5f7;border-radius:12px;padding:1px 9px;margin:2px 3px 2px 0}footer{text-align:center;font-size:12px;color:#637184;padding:10px}@media print{.imp{display:none}body{background:#fff}section{box-shadow:none;border:1px solid #ddd;break-inside:avoid}}';
  const title=ids.length===1?S.trips[ids[0]].name:'여행 계획 '+ids.length+'개';
  return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+' · 여행크루 J&amp;P</title><style>'+css+'</style></head><body><main><header>'+PLANE+'<b>'+E(title)+'</b></header>'+(imp?'<a class="imp" href="'+imp+'">📲 내 여행크루로 가져오기 (복사해서 수정)</a>':'')+body+'<footer>여행크루 J&amp;P에서 '+today()+'에 만든 공유본입니다 · 읽기 전용</footer></main></body></html>';
}
function importFromHash(){
  const m=/^#import=(.+)$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
  let d;try{d=JSON.parse(b64d(m[1]))}catch(e){toast('공유 데이터를 읽지 못했습니다');return}
  if(!d||!d.trips||!d.trips.length)return;
  if(!confirm('공유받은 여행 '+d.trips.length+'개('+d.trips.map(t=>t.name).join(', ')+')를 내 여행크루에 복사할까요?\n이후 고친 내용은 보낸 사람과 공유되지 않습니다.'))return;
  Object.keys(d.master||{}).forEach(id=>{if(!S.master||!S.master[id])put('master/'+id,d.master[id],true)});
  let last=null;d.trips.forEach(t=>{const id=S.trips[t.id]?'t'+uid():t.id;t.id=id;t.src='share';delete t.sample;put('trips/'+id,t,true);last=id});
  cfg.cur=last;saveCfg();toast('여행 '+d.trips.length+'개를 가져왔습니다');
}
/* ================= v0.4.0 가이드 정보·회화·노트·쇼핑 ================= */
const INFO_F=[['visa','비자·입국','예: 무비자 90일, 입국 신고 온라인 등록'],['volt','전압·콘센트','예: 100V · A타입 → 돼지코 필요'],['flight','비행·이동 시간','예: 인천 → 후쿠오카 약 1시간 20분'],['tz','시차','예: 시차 없음'],['climate','기후·옷차림','예: 1월 평균 7℃, 경량 패딩'],['lang','언어·결제','예: 일본어, 카드·현금 혼용'],['sos','긴급 연락처','예: 경찰 110, 구급 119, 영사관 번호'],['tips','기타 팁','예: 팁 문화 없음, 지하철 패스']];
const INFO_DEF={JPY:{visa:'관광 무비자 90일 (입국 정보 사전 등록 권장)',volt:'100V · A타입(11자) 콘센트 → 돼지코(변환 플러그) 필요',tz:'시차 없음',lang:'일본어 · 현금을 아직 많이 씀',sos:'경찰 110 · 구급·소방 119'}};
const PHRASE_PACK={
 '일본어':[['숙소','예약한 ○○입니다','予約した○○です','요야쿠시타 ○○데스'],['숙소','체크인 부탁합니다','チェックインお願いします','첵쿠인 오네가이시마스'],['숙소','짐 좀 맡겨 주세요','荷物を預かってください','니모츠오 아즈캇테 쿠다사이'],['식당','두 명입니다','二人です','후타리데스'],['식당','이거 주세요','これください','코레 쿠다사이'],['식당','한국어 메뉴 있나요?','韓国語のメニューはありますか','캉코쿠고노 메뉴-와 아리마스카'],['식당','잘 먹겠습니다','いただきます','이타다키마스'],['식당','잘 먹었습니다','ごちそうさまでした','고치소-사마데시타'],['식당','계산해 주세요','お会計お願いします','오카이케- 오네가이시마스'],['쇼핑','이거 얼마예요?','これはいくらですか','코레와 이쿠라데스카'],['쇼핑','카드 되나요?','カードで払えますか','카-도데 하라에마스카'],['쇼핑','면세 되나요?','免税できますか','멘제- 데키마스카'],['쇼핑','봉투 주세요','袋をください','후쿠로오 쿠다사이'],['교통','○○역은 어디예요?','○○駅はどこですか','○○에키와 도코데스카'],['교통','여기로 가 주세요','ここまでお願いします','코코마데 오네가이시마스'],['교통','얼마나 걸려요?','どのくらいかかりますか','도노쿠라이 카카리마스카']],
 '영어':[['숙소','예약한 ○○입니다','I have a reservation under ○○.','아이 해브 어 레저베이션 언더 ○○'],['숙소','짐 좀 맡겨 주세요','Can you keep my luggage?','캔 유 킵 마이 러기지?'],['식당','두 명입니다','A table for two, please.','어 테이블 포 투, 플리즈'],['식당','이거 주세요','I’ll have this, please.','아일 해브 디스, 플리즈'],['식당','계산서 주세요','Check, please.','첵, 플리즈'],['쇼핑','이거 얼마예요?','How much is this?','하우 머치 이즈 디스?'],['쇼핑','카드 되나요?','Can I pay by card?','캔 아이 페이 바이 카드?'],['교통','○○는 어디예요?','Where is ○○?','웨어 이즈 ○○?'],['교통','얼마나 걸려요?','How long does it take?','하우 롱 더즈 잇 테이크?'],['긴급','도와주세요','Please help me.','플리즈 헬프 미']]
};
/* 회화 발음 듣기(v0.24.27): 브라우저 음성 합성(speechSynthesis), 인터넷·앱 설치 불필요(기기 음성 데이터 사용) */
const PH_ORD=['기본','공항','렌터카','숙소','온천','식당','관광','쇼핑','교통','아이','아이가 말해요','긴급','기타'];
const phOrd=g=>{const i=PH_ORD.indexOf(g);return i<0?PH_ORD.length:i};
function phLang(t,s){if(/[\u3040-\u30ff\u4e00-\u9fff]/.test(s))return'ja-JP';if(/[\u0e00-\u0e7f]/.test(s))return'th-TH';if(/[\uac00-\ud7a3]/.test(s))return'ko-KR';return({JPY:'ja-JP',VND:'vi-VN',THB:'th-TH',EUR:'en-GB',GBP:'en-GB',TWD:'zh-TW',CNY:'zh-CN',HKD:'zh-HK'})[t&&t.cur]||'en-US'}
function phVoice(lang){const ss=window.speechSynthesis;if(!ss)return null;const vs=ss.getVoices()||[],n=x=>String(x.lang||'').replace('_','-').toLowerCase(),L=lang.toLowerCase();return vs.find(v=>n(v)===L&&/google|samsung|kyoko|o-ren|siri|natural|online/i.test(v.name))||vs.find(v=>n(v)===L)||vs.find(v=>n(v).slice(0,2)===L.slice(0,2))||null}
function phSay(t,txt,slow,btn){const ss=window.speechSynthesis;if(!ss||!window.SpeechSynthesisUtterance)return toast('이 브라우저는 음성 읽기를 지원하지 않습니다(크롬·삼성 인터넷·사파리 최신판 권장)');
  const lang=phLang(t,txt),u=new SpeechSynthesisUtterance(String(txt).replace(/[○◯]+/g,'、').replace(/[()（）]/g,' ').trim());u.lang=lang;u.rate=slow?0.6:0.9;u.pitch=1;const v=phVoice(lang);if(v)u.voice=v;else if((ss.getVoices()||[]).length)toast('기기에 '+(lang==='ja-JP'?'일본어':lang)+' 음성이 없어 기본 음성으로 읽습니다. 설정 › 텍스트 음성 변환에서 일본어 음성 데이터를 설치하면 정확해집니다');
  document.querySelectorAll('.phr.say').forEach(x=>x.classList.remove('say'));const row=btn&&btn.closest('.phr');if(row)row.classList.add('say');u.onend=u.onerror=()=>row&&row.classList.remove('say');
  ss.cancel();setTimeout(()=>ss.speak(u),ss.speaking?120:0)}
try{if(window.speechSynthesis){speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>speechSynthesis.getVoices())}}catch(e){}
function viewGuide(t){
  const inf=t.info||{},filled=INFO_F.filter(f=>inf[f[0]]),ph=lst(t,'phrases'),nt=lst(t,'notes').sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.ts||0)-(b.ts||0));
  const def=INFO_DEF[t.cur];
  let h='<div class="note" style="margin-bottom:8px">여행 중 펼쳐 볼 정보를 모아 둡니다. 비어 있는 항목은 나중에 가이드북으로 내보낼 때 자동으로 빠집니다.</div>';
  h+='<div class="card"><h3>🧭 기본 정보 <button class="btn ghost sm" data-act="infoEdit" style="margin-left:auto">수정</button></h3>'+(filled.length?'<div class="ginfo">'+filled.map(f=>'<div><b>'+f[1]+'</b><span>'+esc(inf[f[0]])+'</span></div>').join('')+'</div>':'<div class="note">비자, 전압, 비행시간, 시차, 기후, 긴급 연락처 등을 적어 두세요.'+(def?' <button class="btn ghost sm" data-act="infoDef">일본 기본값 채우기</button>':'')+'</div>')+(inf.cover?'<div class="note" style="margin-top:6px">표지 사진: <a href="'+esc(inf.cover)+'" target="_blank" rel="noopener">링크</a></div>':'')+'</div>';
  const groups={};ph.sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(p=>{(groups[p.sit||'기타']=groups[p.sit||'기타']||[]).push(p)});const gk=Object.keys(groups).sort((a,b)=>phOrd(a)-phOrd(b));
  h+='<div class="card"><h3>🗣️ 간단 회화 <span class="note">'+ph.length+'개</span><span class="btns" style="margin:0 0 0 auto">'+Object.keys(PHRASE_PACK).map(k=>'<button class="btn ghost sm" data-act="phPack" data-v="'+k+'">'+k+' 기본 넣기</button>').join('')+'<button class="btn sm" data-act="phAdd">＋</button></span></h3>'+(ph.length?'<div class="note" style="margin:-2px 0 6px">🔊 누르면 현지어 발음을 들려 드려요 · 🐢 천천히 · 문장을 누르면 수정</div><div class="phg">'+gk.map(g=>'<div class="phc"><b>'+esc(g)+'</b>'+groups[g].map(p=>'<div class="phr" data-act="edit" data-k="phrases" data-id="'+p.id+'"><div class="pt"><div>'+esc(p.ko)+'</div>'+(p.local?'<div class="lc">'+esc(p.local)+'</div>':'')+(p.pron?'<div class="pr">'+esc(p.pron)+'</div>':'')+'</div>'+(p.local?'<span class="phs"><button class="phb" data-act="phSay" data-id="'+p.id+'" aria-label="발음 듣기">🔊</button><button class="phb sl" data-act="phSay" data-id="'+p.id+'" data-s="1" aria-label="천천히 듣기">🐢</button></span>':'')+'</div>').join('')+'</div>').join('')+'</div>':'<div class="note">위의 "기본 넣기"로 자주 쓰는 문장을 한 번에 넣거나, ＋로 직접 추가하세요.</div>')+'</div>';
  h+='<div class="card"><h3>📝 여행 노트 <button class="btn sm" data-act="noteAdd" style="margin-left:auto">＋ 노트</button></h3>'+(nt.length?nt.map(n=>'<div class="ntrow" data-act="edit" data-k="notes" data-id="'+n.id+'"><span class="chip gray">'+(n.date?md(n.date):'메모')+'</span><div>'+(n.title?'<b>'+esc(n.title)+'</b><br>':'')+esc(n.text||'').replace(/\n/g,'<br>')+'</div></div>').join(''):'<div class="note">여행 중 기억할 일, 그날의 기록을 남겨 보세요.</div>')+'</div>';
  return h;
}
function infoForm(t){openForm({title:'기본 정보',v:t.info||{},fields:INFO_F.map(f=>({k:f[0],label:f[1],ph:f[2]})).concat([{k:'cover',label:'표지 사진 링크 (선택, 가이드북용)',type:'url',ph:'https://…'}]),onSave:r=>{Object.keys(r).forEach(k=>{if(!r[k])delete r[k]});put('trips/'+t.id+'/info',r)}})}
function phraseForm(t,x){x=x||{};openForm({title:x.id?'회화 수정':'회화 추가',v:x,fields:[{k:'sit',label:'상황',type:'select',opts:PH_ORD,def:'식당'},{k:'ko',label:'한국어',req:1},{k:'local',label:'현지어'},{k:'pron',label:'읽는 법'}],onSave:r=>saveItem(t,'phrases',Object.assign({},x,r)),onDel:delBtn(t,'phrases',x)})}
function noteForm(t,x){x=x||{};openForm({title:x.id?'노트 수정':'여행 노트',v:Object.assign({date:tripDefaultDate(t)},x),fields:[{k:'date',label:'날짜',type:'date'},{k:'title',label:'제목 (선택)'},{k:'text',label:'내용',type:'textarea',rows:6,req:1}],onSave:r=>saveItem(t,'notes',Object.assign({},x,r)),onDel:delBtn(t,'notes',x)})}
function shopForm(t,x){x=x||{};openForm({title:x.id?'쇼핑 수정':'쇼핑리스트 추가',v:x,fields:[{k:'name',label:'물건',req:1},{k:'where',label:'살 곳',ph:'예: 돈키호테, 공항 면세점'},{k:'price',label:'예상 가격',ph:'예: ¥1,200'},{k:'who',label:'누구 것 (선택)',ph:'예: 선물, 아이'},{k:'photo',label:'사진 링크 (선택)',type:'url'},{k:'memo',label:'메모',type:'textarea'},{k:'done',label:'구매',type:'check',text:'샀어요'}],onSave:r=>saveItem(t,'shop',Object.assign({},x,r)),onDel:delBtn(t,'shop',x)})}
function viewShop(){
  const ts=trips();if(!ts.length)return noTrip();
  const t=S.trips[ui.packTrip]||T();ui.packTrip=t.id;
  const xs=lst(t,'shop').sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.ts||0)-(b.ts||0)),n=xs.filter(x=>x.done).length;
  let h=ui.menu==='prep'?'':('<div class="tripbar">'+ts.map(x=>'<button class="'+(x.id===t.id?'on':'')+'" data-act="packTrip" data-v="'+x.id+'"><i style="background:'+tColor(x)+'"></i>'+esc(x.name)+'</button>').join('')+'</div>');
  h+='<div class="card"><h3>🛍️ 쇼핑리스트 <span class="note">'+n+'/'+xs.length+' 구매</span></h3>'+(xs.length?prog(n,xs.length)+'<div style="height:6px"></div>':'')+xs.map(x=>'<div class="row '+(x.done?'done':'')+'"><button class="cb '+(x.done?'on':'')+'" data-act="tglT" data-t="'+t.id+'" data-k="shop" data-id="'+x.id+'" data-f="done">✓</button>'+(x.photo?'<img class="shimg" src="'+esc(x.photo)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'<div class="grow" data-act="editT" data-t="'+t.id+'" data-k="shop" data-id="'+x.id+'" style="cursor:pointer"><div class="ti">'+(SO?ck(x)+' ':'')+esc(x.name)+'</div><div class="sub">'+[x.where,x.price,x.who].filter(Boolean).map(esc).join(' · ')+(x.memo?' · '+esc(x.memo):'')+'</div></div></div>').join('')+'<div class="addrow" style="margin-top:6px"><input class="inp" placeholder="＋ 살 물건 입력 후 Enter (자세히는 눌러서 수정)" data-shopadd="'+t.id+'"></div></div>';
  return h;
}
function openSettings(){
  const t=T(),on=cfg.fb&&cfg.room;
  openSheet('설정',
  ''+
  (IS_DALA?'':'<div class="set"><h4>샘플 데이터</h4><button class="btn ghost" data-act="loadSample">샘플 3개 여행 다시 넣기</button><button class="btn danger" data-act="delSample">샘플 삭제</button></div>')+
  '<div class="set"><h4>상단 티커</h4><button class="btn ghost" data-act="tickToggle">'+(cfg.tickOff?'티커 켜기':'티커 끄기')+'</button></div>'+
  '<div class="set"><h4>구글 지도</h4><div class="note">내 구글 지도(My Maps) 연동은 계획 → ③ 확정 일정 편집 → 지도 앱·핀 화면의 ⚙️에서 여행별로 설정합니다.</div><input class="inp" id="gkey" value="'+esc(cfg.gkey||'')+'" placeholder="Google Maps Embed API 키 (선택)" autocomplete="off" style="margin-top:6px"><div class="btns"><button class="btn ghost" data-act="gkeySave">키 저장</button></div></div>'+
  '<div class="set"><h4>AI 장소 정리 (선택)</h4><div class="note">가볼곳의 "AI로 정리"는 Anthropic API(Claude)와 웹 검색을 직접 호출합니다. 키는 이 기기 브라우저에만 저장되며 사용량만큼 과금됩니다. 공용 기기에서는 넣지 마세요.</div><input class="inp" id="aiKey" value="'+esc(cfg.aiKey||'')+'" placeholder="sk-ant-…" autocomplete="off" style="margin-top:6px"><input class="inp" id="aiModel" value="'+esc(cfg.aiModel||'claude-sonnet-5-5')+'" placeholder="모델 ID" style="margin-top:6px"><div class="btns"><button class="btn ghost" data-act="aiSave">저장</button></div></div>'+
  '<div class="set"><h4>여행 공유 (HTML 파일)</h4><div class="note">여행을 HTML 파일 하나로 만들어 카톡·메일로 보냅니다. 받은 사람은 바로 열어 보고, 원하면 자기 여행크루로 복사해 쓸 수 있습니다.</div><div class="btns"><button class="btn" data-act="shareSheet">📤 HTML로 공유</button></div></div>'+(IS_DALA?'':'<details class="adv"><summary>고급: 실시간 공유 (직접 Firebase 설정 필요)</summary>')+
  '<div class="set"><h4>부부 실시간 공유 <span class="chip '+(sync.state==='on'?'ok':sync.state==='err'?'bad':'gray')+'">'+(on?esc(sync.msg):'미설정')+'</span></h4><details'+(on?'':' open')+'><summary class="note" style="cursor:pointer;margin-bottom:6px">처음 설정하는 방법 (1회, 약 5분)</summary><ol><li><a href="https://console.firebase.google.com" target="_blank" rel="noopener">Firebase 콘솔</a>에서 프로젝트 생성</li><li>빌드 → Realtime Database → 데이터베이스 만들기(잠금 모드)</li><li>규칙 탭에 아래를 붙여넣고 게시<pre>{"rules":{"rooms":{"$room":{".read":true,".write":true}}}}</pre></li><li>프로젝트 설정 → 내 앱 → 웹 앱 추가 → firebaseConfig를 아래에 붙여넣기</li><li>방 코드 생성 → 저장·연결 → 초대 링크를 배우자에게 전달</li></ol></details><div class="fld"><label>firebaseConfig</label><textarea id="fbcfg" class="inp" rows="4">'+(cfg.fb?esc(JSON.stringify(cfg.fb)):'')+'</textarea></div><div class="fld"><label>방 코드</label><input id="room" class="inp" value="'+esc(cfg.room||'')+'" autocomplete="off" autocapitalize="off"></div><button class="btn ghost" data-act="genRoom">방 코드 생성</button><button class="btn" data-act="syncSave">저장·연결</button>'+(on?'<button class="btn ghost" data-act="invite">초대 링크 복사</button><button class="btn danger" data-act="syncOff">연결 해제</button>':'')+'<div class="note">방 코드를 아는 사람은 누구나 데이터를 볼 수 있습니다.</div></div>'+
  (IS_DALA?'':'</details>')+'<div class="set"><h4>🏠 집 (출발·도착지)</h4><div class="note" style="margin-bottom:6px">'+(homeLoc()?esc(S.prefs.home.q||'')+(S.prefs.home.addr?' · '+esc(S.prefs.home.addr):''):'아직 없음')+' — 모든 여행의 출발·귀가 지점으로 쓰입니다</div><div style="display:flex;gap:6px"><input id="homeQ" placeholder="예: 서울 마포구 중동" value="'+esc((S.prefs.home||{}).q||'')+'" style="flex:1"><button class="btn ghost" data-act="homeFind">찾기</button></div><div id="homeRes"></div></div>'+'<div class="set"><h4>백업</h4><button class="btn ghost" data-act="exportJson">JSON 내보내기</button><button class="btn ghost" data-act="importJson">JSON 가져오기</button></div><div class="note">TripCrew v'+APP_VER+' ('+APP_BUILD+')</div>');
}
/* 짧은 초대 링크: 프로젝트ID.지역.apiKey.방코드 (databaseURL·authDomain은 규칙으로 복원) */
const RG={'asia-southeast1':'as','europe-west1':'eu'};
function shortInvite(fb,room){if(!fb||!fb.apiKey||!fb.projectId||!room)return'';const p=fb.projectId,u=(fb.databaseURL||'').replace(/\/+$/,'');let r='';
  if(u==='https://'+p+'-default-rtdb.firebaseio.com')r='us';else{const m=new RegExp('^https://'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'-default-rtdb\\.([a-z0-9-]+)\\.firebasedatabase\\.app$').exec(u);if(!m)return'';r=RG[m[1]]||m[1]}
  if(/[.]/.test(p+fb.apiKey+room))return'';return p+'.'+r+'.'+fb.apiKey+'.'+room}
function parseShortInvite(s){const a=String(s||'').split('.');if(a.length!==4)return null;const[p,r,k,room]=a;const inv=Object.keys(RG).find(x=>RG[x]===r)||r;
  return{fb:{apiKey:k,authDomain:p+'.firebaseapp.com',projectId:p,databaseURL:r==='us'?'https://'+p+'-default-rtdb.firebaseio.com':'https://'+p+'-default-rtdb.'+inv+'.firebasedatabase.app'},room}}
function applyMode(){document.documentElement.dataset.mode=cfg.mode==='J'?'J':'P'}
function applyTheme(){applyMode();const th=cfg.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=th;document.querySelector('meta[name=theme-color]').content=th==='dark'?'#0d1216':'#0f766e'}

/* ================= 샘플 4개 여행 ================= */
function mk(arr,fn){const o={};arr.forEach((x,i)=>{const v=fn(x,i);v.id=v.id||'s'+i+uid();v.ts=Date.now()+i;o[v.id]=v});return o}
function sampleData(){
  const M='엄마,아빠,아이';
  const P=arr=>mk(arr,p=>({date:p[0],time:p[1],title:p[2],place:p[3]||'',cost:p[4]||'',cat:p[5]||'입장·체험',chk:p[6]||''}));
  const R=(arr,cur)=>mk(arr,r=>({type:r[0],title:r[1],date:r[2],time:r[3],end:r[4],status:r[5],cost:r[6],cur:r[8]||cur||'KRW',memo:r[7]}));
  const TD=arr=>mk(arr,x=>({title:x[0],due:x[1],who:'공통'}));
  const PIN=arr=>mk(arr,p=>({name:p[0],q:p[1],day:p[2],ord:p[3]}));
  const PL=arr=>mk(arr,p=>({name:p[0],type:p[1],pri:String(p[2]),kids:p[3],q:p[4],area:p[5],status:p[2]>=2?'확정':'후보'}));

  const jeju={id:'smp-jeju',sample:true,src:'ai',run:'run-sample',why:'여름휴가 기간, 해변·오름·실내 체험을 섞은 무난한 가족 일정',name:'제주 여름휴가',dest:'제주 애월·서귀포',start:'2027-07-23',end:'2027-07-26',cur:'KRW',scope:'국내',members:M,color:'#15803d',lat:33.4996,lng:126.5312,wxnote:'7월 하순 장마 끝, 30℃ 안팎 · 자외선 강함',newsq:'제주 태풍 OR 호우 OR 결항',
    bud0:{'항공':450000,'숙박':600000,'교통':300000,'입장·체험':120000,'식비':450000,'기타':50000},bud0at:'2027-03-01',save:{due:'2027-07-16'}};
  jeju.res=R([['항공','김포→제주 3인','2027-07-23','09:00','','예약완료',225000,'예시 운임'],['항공','제주→김포 3인','2027-07-26','17:00','','예약완료',225000,'예시 운임'],['숙박','애월 숙소 1박','2027-07-23','15:00','2027-07-24','예약완료',180000,''],['숙박','서귀포 숙소 2박','2027-07-24','15:00','2027-07-26','예약필요',420000,'수영장 있는 곳'],['렌터카','렌터카 4일 + 주유','2027-07-23','10:00','2027-07-26','예약필요',300000,'완전자차 포함'],['체험·입장','아쿠아플라넷 제주 3인','2027-07-25','10:00','','예약필요',110000,'']]);
  jeju.places=PL([['협재해수욕장','물놀이',3,'얕고 물이 맑음','Hyeopjae Beach','한림'],['아쿠아플라넷 제주','놀이·체험',3,'비 오는 날 대안','Aqua Planet Jeju','성산'],['새별오름','명소',2,'짧은 오름 산책','Saebyeol Oreum','애월'],['천지연폭포','명소',2,'평지 산책로','Cheonjiyeon Waterfall','서귀포'],['서귀포 매일올레시장','식당·카페',2,'저녁·간식','Seogwipo Maeil Olle Market','서귀포'],['함덕해수욕장','물놀이',1,'동쪽 대안','Hamdeok Beach','조천']]);
  jeju.plan=P([['2027-07-23','11:00','공항 → 렌터카 인수','',0,'교통'],['2027-07-23','14:00','협재해수욕장 물놀이','Hyeopjae Beach',20000,'입장·체험','파라솔 대여'],['2027-07-23','18:30','애월 저녁','',70000,'식비'],['2027-07-24','09:30','새별오름 산책','Saebyeol Oreum'],['2027-07-24','15:00','서귀포 숙소 수영장',''],['2027-07-24','18:30','올레시장 저녁','Seogwipo Maeil Olle Market',60000,'식비'],['2027-07-25','10:00','아쿠아플라넷 제주','Aqua Planet Jeju',0,'입장·체험','예약 확인'],['2027-07-25','16:00','천지연폭포','Cheonjiyeon Waterfall',6000],['2027-07-26','10:00','체크아웃 → 렌터카 반납 → 공항','',0,'교통','주유 후 반납']]);
  jeju.pins=PIN([['제주국제공항','Jeju International Airport','2027-07-23',1],['협재해수욕장','Hyeopjae Beach','2027-07-23',2],['새별오름','Saebyeol Oreum','2027-07-24',1],['올레시장','Seogwipo Maeil Olle Market','2027-07-24',2],['아쿠아플라넷','Aqua Planet Jeju','2027-07-25',1],['천지연폭포','Cheonjiyeon Waterfall','2027-07-25',2],['제주국제공항','Jeju International Airport','2027-07-26',1]]);
  jeju.todos=TD([['서귀포 숙소 예약','2027-05-31'],['렌터카 예약(성수기 조기 마감)','2027-05-31'],['아쿠아플라넷 예매','2027-07-10'],['해수욕장 개장일 확인','2027-06-30']]);

  const tyo={id:'smp-tyo',sample:true,src:'ai',run:'run-sample',why:'한글날 연휴에 연차 하루, 대중교통으로 시내·테마파크',name:'도쿄 가을 연휴',dest:'도쿄',start:'2027-10-08',end:'2027-10-11',cur:'JPY',rate:9.5,scope:'해외',members:M,color:'#c026d3',lat:35.6812,lng:139.7671,wxnote:'10월 평균 18℃ 안팎, 쾌적 · 태풍 끝물 확인',newsq:'도쿄 지진 OR 태풍 OR 호우',
    bud0:{'항공':1500000,'숙박':900000,'교통':150000,'입장·체험':300000,'식비':600000,'쇼핑':200000,'기타':50000},bud0at:'2027-03-01',save:{due:'2027-10-01'}};
  tyo.res=R([['항공','인천→하네다 3인','2027-10-08','08:30','','예약완료',750000,'예시 운임','KRW'],['항공','하네다→인천 3인','2027-10-11','18:00','','예약완료',750000,'예시 운임','KRW'],['숙박','신주쿠 호텔 3박 (3인 객실)','2027-10-08','15:00','2027-10-11','예약완료',900000,'','KRW'],['체험·입장','도쿄 디즈니씨 1일권 3인','2027-10-09','08:30','','예약필요',26000,'날짜 지정 티켓','JPY'],['교통','스이카(Suica) 충전','2027-10-08','','','예약필요',9000,'3인 합계','JPY']]);
  tyo.places=PL([['도쿄 디즈니씨','놀이·체험',3,'하루 종일','Tokyo DisneySea','마이하마'],['아사쿠사 센소지','명소',3,'오전 일찍 추천','Senso-ji Asakusa','아사쿠사'],['시부야 스크램블 교차로','명소',2,'전망대 대안 있음','Shibuya Scramble Crossing','시부야'],['우에노 동물원','놀이·체험',2,'월요일 휴원 주의','Ueno Zoo','우에노'],['오다이바','쇼핑',1,'실내 놀이·쇼핑','Odaiba','오다이바'],['츠키지 장외시장','식당·카페',1,'아침 간식','Tsukiji Outer Market','츠키지']]);
  tyo.plan=P([['2027-10-08','13:00','하네다 → 신주쿠 이동','',0,'교통','스이카 구입'],['2027-10-08','16:00','신주쿠 산책','Shinjuku'],['2027-10-08','19:00','신주쿠 저녁','',60000,'식비'],['2027-10-09','08:30','도쿄 디즈니씨','Tokyo DisneySea',0,'입장·체험','티켓 QR 준비'],['2027-10-10','09:00','아사쿠사 센소지','Senso-ji Asakusa'],['2027-10-10','13:00','우에노 동물원','Ueno Zoo',10000],['2027-10-10','18:00','시부야','Shibuya Scramble Crossing',70000,'식비'],['2027-10-11','10:00','츠키지 장외시장 → 공항','Tsukiji Outer Market',40000,'식비']]);
  tyo.pins=PIN([['하네다 공항','Haneda Airport','2027-10-08',1],['신주쿠','Shinjuku Station','2027-10-08',2],['디즈니씨','Tokyo DisneySea','2027-10-09',1],['센소지','Senso-ji Asakusa','2027-10-10',1],['우에노 동물원','Ueno Zoo','2027-10-10',2],['시부야','Shibuya Scramble Crossing','2027-10-10',3],['츠키지','Tsukiji Outer Market','2027-10-11',1],['하네다 공항','Haneda Airport','2027-10-11',2]]);
  tyo.todos=TD([['디즈니씨 티켓 예매(판매 시작 확인)','2027-08-31'],['여권 유효기간 확인(6개월 이상)','2027-07-31'],['엔화 환전·트래블카드 충전','2027-10-01'],['eSIM 또는 포켓와이파이 준비','2027-10-01']]);

  const ita={id:'smp-ita',sample:true,src:'ai',run:'run-sample',why:'여름휴가 + 광복절 연휴, 로마·피렌체·베네치아를 기차로 잇는 1주일',name:'이탈리아 1주일',dest:'로마·피렌체·베네치아',start:'2027-08-07',end:'2027-08-15',cur:'EUR',rate:1650,scope:'해외',members:M,color:'#ca8a04',lat:41.9028,lng:12.4964,wxnote:'8월 30℃ 이상 무더위 · 한낮 실외 일정 피하기, 페라고스토(8/15) 휴무 가게 많음',newsq:'이탈리아 파업 OR 폭염 OR 기차 지연',
    bud0:{'항공':4800000,'숙박':2100000,'교통':500000,'입장·체험':600000,'식비':1500000,'쇼핑':300000,'기타':200000},bud0at:'2027-03-01',save:{due:'2027-07-31'}};
  ita.res=R([['항공','인천→로마 3인','2027-08-07','12:00','','예약완료',2400000,'다구간 예시 운임','KRW'],['항공','베네치아→인천 3인 (1회 경유)','2027-08-14','19:00','','예약완료',2400000,'8/15 도착','KRW'],['숙박','로마 아파트 3박','2027-08-07','18:00','2027-08-10','예약완료',900000,'','KRW'],['숙박','피렌체 호텔 2박','2027-08-10','15:00','2027-08-12','예약필요',600000,'','KRW'],['숙박','베네치아 메스트레 호텔 2박','2027-08-12','15:00','2027-08-14','예약필요',600000,'본섬보다 저렴','KRW'],['교통','로마→피렌체 고속열차 3인','2027-08-10','10:00','','예약필요',120,'조기 예매 할인','EUR'],['교통','피렌체→베네치아 고속열차 3인','2027-08-12','10:00','','예약필요',110,'','EUR'],['체험·입장','바티칸 박물관 3인','2027-08-08','09:00','','예약필요',60,'시간 지정 예약 필수','EUR'],['체험·입장','콜로세움 3인','2027-08-09','09:00','','예약필요',40,'아동 무료 여부 확인','EUR'],['체험·입장','우피치 미술관 3인','2027-08-11','10:00','','예약필요',50,'','EUR']]);
  ita.places=PL([['콜로세움','명소',3,'오전 일찍','Colosseum Rome','로마'],['바티칸 박물관','명소',3,'예약 필수, 복장 규정','Vatican Museums','바티칸'],['트레비 분수','명소',2,'밤에도 좋음','Trevi Fountain','로마'],['우피치 미술관','명소',2,'','Uffizi Gallery','피렌체'],['피렌체 두오모','명소',2,'쿠폴라 계단 예약','Florence Cathedral','피렌체'],['산 마르코 광장','명소',3,'','Piazza San Marco','베네치아'],['부라노섬','명소',1,'수상버스 왕복','Burano','베네치아'],['젤라토 가게','식당·카페',1,'하루 한 번','','']]);
  ita.plan=P([['2027-08-07','19:30','로마 도착 → 숙소','',0,'교통'],['2027-08-08','09:00','바티칸 박물관 · 성 베드로 대성당','Vatican Museums',0,'입장·체험','예약 시간 확인'],['2027-08-08','19:00','트레비 분수 · 저녁','Trevi Fountain',90000,'식비'],['2027-08-09','09:00','콜로세움 · 포로 로마노','Colosseum Rome',0,'입장·체험','물·모자'],['2027-08-10','10:00','고속열차 → 피렌체','Firenze Santa Maria Novella',0,'교통'],['2027-08-10','17:00','두오모 · 미켈란젤로 광장 일몰','Florence Cathedral'],['2027-08-11','10:00','우피치 미술관','Uffizi Gallery',0,'입장·체험'],['2027-08-12','10:00','고속열차 → 베네치아','Venezia Santa Lucia',0,'교통'],['2027-08-12','16:00','산 마르코 광장','Piazza San Marco'],['2027-08-13','10:00','부라노섬','Burano',60000,'교통','수상버스 1일권'],['2027-08-14','15:00','체크아웃 → 마르코폴로 공항','Venice Marco Polo Airport',30000,'교통']]);
  ita.pins=PIN([['로마 피우미치노 공항','Rome Fiumicino Airport','2027-08-07',1],['바티칸','Vatican Museums','2027-08-08',1],['트레비 분수','Trevi Fountain','2027-08-08',2],['콜로세움','Colosseum Rome','2027-08-09',1],['피렌체 두오모','Florence Cathedral','2027-08-10',1],['우피치','Uffizi Gallery','2027-08-11',1],['산 마르코 광장','Piazza San Marco','2027-08-12',1],['부라노','Burano','2027-08-13',1],['베네치아 공항','Venice Marco Polo Airport','2027-08-14',1]]);
  ita.todos=TD([['바티칸·콜로세움 시간 지정 예약','2027-06-30'],['고속열차 조기 예매','2027-06-30'],['피렌체·베네치아 숙소 예약','2027-05-31'],['유로 일부 현금 준비','2027-07-31'],['여행자보험 가입','2027-08-01']]);

  tyo.info=Object.assign({flight:'인천 → 하네다 약 2시간 20분',climate:'10월 평균 18℃ 안팎, 얇은 겉옷',tips:'스이카(교통카드) 하나로 지하철·편의점 결제'},INFO_DEF.JPY);
  tyo.phrases=mk(PHRASE_PACK['일본어'].slice(3,13),p=>({sit:p[0],ko:p[1],local:p[2],pron:p[3]}));
  tyo.shop=mk([['과자·간식 선물','돈키호테','¥3,000'],['아이 문구류','로프트','¥2,000'],['디즈니씨 기념품','디즈니씨','¥5,000']],x=>({name:x[0],where:x[1],price:x[2]}));
  [jeju,tyo,ita].forEach(t=>{const seen={};lst(t,'plan').forEach(p=>{if(p.cat==='입장·체험'&&!seen[p.date]&&!/공항|이동|체크/.test(p.title)){p.pick=true;seen[p.date]=1}})});
  ita.info={visa:'관광 무비자 90일 (유럽 ETIAS 사전 승인 시행 여부는 출발 전 확인)',volt:'230V · C/F/L타입 → 대부분 한국 플러그 사용 가능',tz:'한국보다 7시간 느림(서머타임)',climate:'8월 30℃ 이상, 자외선 강함',sos:'긴급 112'};
  const master=S.master&&Object.values(S.master).some(m=>m.scope)?S.master:seedMaster();
  [jeju,tyo,ita].forEach(t=>{
    t.bud=Object.assign({},t.bud0);
    const rs={};lst(t,'res').forEach(r=>{const c=RES_CAT[r.type]||'기타';rs[c]=(rs[c]||0)+toKrw(t,r.cost,r.cur,r.rate)});
    ['항공','숙박'].forEach(c=>{if(rs[c])t.bud[c]=Math.round(rs[c])});
    t.pk={};t.pkInit=true;const water=t.id==='smp-jeju';
    Object.values(master).filter(m=>m.scope==='공통'||m.scope===t.scope).forEach(m=>{if(m.cat!=='물놀이'||water)t.pk[m.id]={inc:true}});
    if(t.id==='smp-jeju')Object.values(master).filter(m=>m.scope==='국내'&&['요리','식재료·음료'].indexOf(m.cat)>=0).forEach(m=>{delete t.pk[m.id]});
  });
  const events={'smp-ev1':{id:'smp-ev1',sample:true,title:'여름휴가 일정 확정',date:'2027-03-31',kind:'마감·체크',memo:'회사 휴가 신청'}};
  return{trips:{[jeju.id]:jeju,[tyo.id]:tyo,[ita.id]:ita},events,brief:BRIEF_SAMPLE,mileplan:null,run:{id:'run-sample',ts:'2027-03-01',title:'2027 가족여행 후보 3곳',trips:['smp-jeju','smp-tyo','smp-ita'],mileage:false,note:'샘플: 기초 정보를 넣고 AI 결과를 붙여넣어 만든 예시',summary:['국내 3박 4일(제주), 가까운 해외 3박 4일(도쿄), 장거리 1주일(이탈리아)을 비교한 예시입니다.','연차를 적게 쓰도록 여름휴가·연휴에 맞췄습니다.']}};
}
function loadSamples(ask){
  if(ask&&!confirm('샘플 3개 여행(제주·도쿄·이탈리아)을 넣을까요? 같은 샘플이 있으면 덮어씁니다.'))return;
  closeModal();const d=sampleData();
  Object.keys(d.trips).forEach(id=>put('trips/'+id,d.trips[id],true));Object.keys(d.events).forEach(id=>put('events/'+id,d.events[id],true));
  put('brief',d.brief,true);put('aiRuns/run-sample',d.run,true);cfg.sampleDone=true;cfg.cur='smp-jeju';saveCfg();render();refreshData();toast('샘플 여행 3개를 불러왔습니다');
}

/* ================= Firebase ================= */
function setSync(state,msg){sync={state,msg};const d=$('#sdot');if(d){d.className='dot '+state;d.title=msg}const f=$('#foot');if(f)f.innerHTML=footHtml()}
function connect(){
  if(!(cfg.fb&&cfg.room))return;setSync('wait','연결 중…');
  const base='https://www.gstatic.com/firebasejs/10.12.2/';
  loadScript(base+'firebase-app-compat.js').then(()=>loadScript(base+'firebase-database-compat.js')).then(()=>{
    if(!firebase.apps.length)firebase.initializeApp(cfg.fb);db=firebase.database();const ref=db.ref('rooms/'+cfg.room);
    return ref.once('value').then(snap=>{const rv=snap.val()||{};if(cfg.mergedRoom!==cfg.room){const up={};['trips','events','docs'].forEach(k=>Object.keys(S[k]||{}).forEach(id=>{if(!(rv[k]&&rv[k][id]))up[k+'/'+id]=clean(S[k][id])}));['master','prefs'].forEach(k=>{if(rv[k]==null&&S[k])up[k]=clean(S[k])});up['meta/updated']=Date.now();cfg.mergedRoom=cfg.room;saveCfg();return ref.update(up)}}).then(()=>{
      ref.on('value',snap=>{S=snap.val()||{};ensure();persist();const busy=$('#modal').innerHTML||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));if(!busy)render();else{renderTicker();$('#foot').innerHTML=footHtml()}},err=>setSync('err',err.message));
      db.ref('.info/connected').on('value',s=>setSync(s.val()?'on':'wait',s.val()?'실시간 동기화 중':'오프라인(복구 시 자동 동기화)'));
    });
  }).catch(e=>{db=null;setSync('err',String(e.message||e))});
}

/* ================= 시작 ================= */
(function boot(){
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!cfg.theme){applyTheme();render()}});
  const m=/^#join=(.+)$/.exec(location.hash)||/^#j=(.+)$/.exec(location.hash);
  if(m){try{const j=location.hash.indexOf('#j=')===0?parseShortInvite(decodeURIComponent(m[1])):JSON.parse(atob(m[1]));if(j.fb&&j.fb.apiKey&&j.room&&confirm('공유 초대를 받았습니다. 이 기기를 같은 여행크루 J&P에 연결할까요?')){cfg.fb=j.fb;cfg.room=j.room;delete cfg.mergedRoom;saveCfg()}}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
  if((S.prefs.dataVer||0)<DATA_VER){
    const hadSample=Object.values(S.trips).some(t=>t.sample);
    if(!IS_DALA&&(hadSample||(!Object.keys(S.trips).length&&!cfg.sampleDone&&!(cfg.fb&&cfg.room)))){const d=sampleData();Object.keys(S.trips).filter(id=>S.trips[id].sample).forEach(id=>delete S.trips[id]);Object.keys(S.events).filter(id=>S.events[id].sample).forEach(id=>delete S.events[id]);Object.assign(S.trips,d.trips);Object.assign(S.events,d.events);if(!S.brief||hadSample)S.brief=d.brief;if(hadSample)delete S.mileplan;S.aiRuns=Object.assign(S.aiRuns||{},{'run-sample':d.run});cfg.sampleDone=true;if(!cfg.cur||!S.trips[cfg.cur])cfg.cur='smp-jeju'}
    S.prefs.dataVer=DATA_VER;S.meta.updated=Date.now();persist();saveCfg();
  }
  if(!S.meta.updated){S.meta.updated=Date.now();persist()}
  importFromHash();
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register(new URL(IS_DALA?'../sw.js':'sw.js',location.href).href).catch(()=>{});
  window.addEventListener('hashchange',()=>{if(/^#import=/.test(location.hash)){importFromHash();render()}});
  Object.values(S.trash||{}).forEach(x=>{if(x.delAt&&Date.now()-x.delAt>90*864e5)put('trash/'+x.id,null,true)});
  trips().forEach(t=>autoSync(t.id));render();refreshData();connect();setInterval(refreshData,30*60e3);
})();
