/* 여행크루 J&P 1회 적용 업데이트 패키지
   앱이 대상 여행을 찾으면 화면 위에 "한 번에 적용하기" 카드를 띄웁니다.
   적용 기록은 여행 데이터(t.patches)에 남아 부부 공유 기기에서 다시 뜨지 않습니다. */
(function(){
const D1='2027-10-16',D2='2027-10-17',D3='2027-10-18',D4='2027-10-19';
const YT=id=>({kind:'유튜브',u:'https://www.youtube.com/watch?v='+id});
const HTML_LINK='https://claude.ai/artifact/28vvShMy8zjKJWnWwJz6De';

/* ---------- 공통 일정 조각 ---------- */
const ARR=[
 {date:D1,time:'09:25',title:'도착 — 후쿠오카공항 국제선 터미널',place:'후쿠오카공항 국제선 터미널',cat:'항공',dur:60,memo:'KE787 인천 08:00 → 후쿠오카 09:25 (발권 완료). 입국 심사·수하물 약 1시간'}];
const DEP=[
 {date:D4,time:'14:25',title:'공항 도착 — 후쿠오카공항 국제선 터미널',place:'후쿠오카공항 국제선 터미널',cat:'항공',dur:120,memo:'출발 2시간 전 도착. 면세 쇼핑은 출국 심사 뒤'},
 {date:D4,time:'16:25',title:'출발 — KE780 후쿠오카 → 인천',place:'후쿠오카공항 국제선 터미널',cat:'항공',dur:100,memo:'18:05 인천 제2터미널 도착 (발권 완료)'}];
const MARINE=(d,t0)=>[
 {date:d,time:t0||'09:00',title:'이동 — JR 하카타역 → 우미노나카미치역',place:'',cat:'교통',dur:40,cost:3000,memo:'JR 가고시마본선 → 가시이역에서 가시이선 환승. 약 35~40분. 4인 편도 약 1,000엔대(추정)'},
 {date:d,time:'09:40',title:'수족관 — 마린월드 우미노나카미치',place:'마린월드 우미노나카미치',cat:'입장·체험',dur:170,cost:63000,pick:true,chk:'돌고래·바다사자 쇼 시간표',memo:'어른 2,500엔·초중생 1,200엔 → 4인 7,400엔. 입장하자마자 쇼 시간표 확인'},
 {date:d,time:'12:30',title:'점심 — 마린월드 우미노나카미치',place:'마린월드 우미노나카미치',cat:'식비',dur:60,cost:40000,memo:'관내 레스토랑 또는 해변공원 매점(추정 비용)'},
 {date:d,time:'13:30',title:'공원 — 우미노나카미치 해변공원',place:'우미노나카미치 해변공원',cat:'입장·체험',dur:135,cost:7700,pick:true,memo:'15세 이상 450엔, 중학생 이하 무료. 동물의 숲(카피바라·캥거루), 대형 트램펄린, 자전거 대여. 공원이 넓어 자전거나 순환 열차 추천'},
 {date:d,time:'16:10',title:'고속선 — 우미나카 라인 (우미노나카미치 → 모모치)',place:'우미나카 라인',cat:'교통',dur:30,cost:28000,chk:'운항 시각·당일 운항 여부',memo:'약 20분. 어른 1,100엔·어린이 550엔(편도). 날씨에 따라 결항 가능 → 결항 시 JR로 복귀'},
 {date:d,time:'16:45',title:'석양 — 후쿠오카 타워',place:'후쿠오카 타워',cat:'입장·체험',dur:80,cost:27000,memo:'모모치 해변 바로 앞. 10월 중순 일몰 약 17:50(추정). 전망대 요금은 방문 전 확인'},
 {date:d,time:'18:15',title:'산책 — 모모치 해변',place:'모모치 해변',cat:'기타',dur:30,memo:'인공 해변과 마리존. 바닷가 산책 후 버스나 택시로 숙소 복귀'}];
const LALA=(d,t0)=>[
 {date:d,time:t0||'10:00',title:'쇼핑·놀이 — 라라포트 후쿠오카',place:'라라포트 후쿠오카',cat:'쇼핑',dur:150,cost:50000,pick:true,memo:'10:00 개장. 실물 크기 건담(뉴 건담) 입상, 키즈 놀이 시설과 쇼핑몰. 하카타역에서 버스·택시 약 15~20분'},
 {date:d,time:'12:30',title:'점심 — 라라포트 후쿠오카',place:'라라포트 후쿠오카',cat:'식비',dur:60,cost:35000,memo:'푸드코트'}];
const CANAL=(d,t0,dinner)=>[
 {date:d,time:t0||'17:30',title:'구경 — 캐널시티 하카타',place:'캐널시티 하카타',cat:'쇼핑',dur:90,cost:20000,pick:true,memo:'분수쇼는 보통 10:00~22:00 매시 정각·30분(공연 시간 현장 확인). 저녁 시간대 영상 분수쇼가 화려함'},
 {date:d,time:dinner||'19:00',title:'저녁 — 캐널시티 하카타',place:'캐널시티 하카타',cat:'식비',dur:70,cost:45000,memo:'5층 라멘 스타디움 등. 아이 메뉴 있는 식당 선택'}];

/* ---------- A안: 유후인 료칸 1박 유지 (중간 가격대) ---------- */
const A=[...ARR,
 {date:D1,time:'10:40',title:'렌터카 인수 — 토요타렌터카 후쿠오카공항점',place:'토요타렌터카 후쿠오카공항점',cat:'교통',dur:30,chk:'국제운전면허증·주니어시트 2개·ETC 카드',memo:'2일 대여, 하카타역점 반납(같은 현이라 편도 반납 무료). 영업 08:00~20:00'},
 {date:D1,time:'11:10',title:'이동 — 후쿠오카공항 → 유후인',place:'',cat:'교통',dur:100,cost:30000,memo:'규슈·오이타 자동차도 약 1시간 40분. 통행료 편도 약 3,500엔(추정)'},
 {date:D1,time:'12:50',title:'점심 — 유노쓰보 거리',place:'유노쓰보 거리',cat:'식비',dur:60,cost:40000,memo:'유후인역 앞~긴린코 사이 거리. 식당은 장소 모으기 후보에서 선택'},
 {date:D1,time:'13:50',title:'산책·간식 — 유노쓰보 거리',place:'유노쓰보 거리',cat:'쇼핑',dur:45,cost:15000,memo:'고로케·롤케이크 등 간식 거리. 주말 오후는 붐빔'},
 {date:D1,time:'14:50',title:'산책 — 긴린코 호수',place:'긴린코 호수',cat:'기타',dur:40,memo:'호수 둘레 짧은 산책. 물가 안전 주의'},
 {date:D1,time:'15:40',title:'체크인 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'숙박',dur:30,cost:800000,chk:'4인 별채 객실·아이 요금',memo:'전 객실 별채, 객실마다 지정 가족탕(무료). 2명 50,600엔부터 → 4인 약 8.6만~9.5만엔(토요일 추정). 입탕세 어른 250엔'},
 {date:D1,time:'16:30',title:'온천 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'기타',dur:60,pick:true,memo:'객실 지정 가족탕으로 4인 함께 입욕. 노천 대욕장은 남녀 교대제'},
 {date:D1,time:'18:00',title:'저녁 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'식비',dur:90,memo:'료칸 가이세키(숙박 요금 포함). 아이 식사 종류 예약 시 선택'},
 {date:D2,time:'07:00',title:'아침 온천 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'기타',dur:40,memo:'노천 대욕장. 아침 이용 06:00~09:30'},
 {date:D2,time:'07:50',title:'아침 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'식비',dur:50},
 {date:D2,time:'08:45',title:'체크아웃 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'숙박',dur:15,memo:'체크아웃 10:00까지. 짐 싣고 바로 출발'},
 {date:D2,time:'09:00',title:'이동 — 유후인 → 아프리칸 사파리',place:'',cat:'교통',dur:40,memo:'차로 약 40분'},
 {date:D2,time:'09:45',title:'사파리 — 규슈 자연동물공원 아프리칸 사파리',place:'규슈 자연동물공원 아프리칸 사파리',cat:'입장·체험',dur:200,cost:121000,pick:true,chk:'정글버스 탑승 시각',memo:'입장 어른 2,600엔·4세~중학생 1,500엔 + 정글버스 1인 1,500엔 = 4인 14,200엔. 도착 즉시 정글버스 시각부터 확보'},
 {date:D2,time:'13:10',title:'점심 — 규슈 자연동물공원 아프리칸 사파리',place:'규슈 자연동물공원 아프리칸 사파리',cat:'식비',dur:50,cost:35000},
 {date:D2,time:'14:10',title:'이동 — 아프리칸 사파리 → 하카타',place:'',cat:'교통',dur:110,cost:35000,memo:'약 1시간 50분. 휴게소 1회'},
 {date:D2,time:'16:10',title:'렌터카 반납 — 토요타렌터카 하카타역점',place:'토요타렌터카 하카타역점',cat:'교통',dur:20,memo:'주유 후 반납. 하카타역 도보 3분'},
 {date:D2,time:'16:40',title:'체크인 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:30,cost:600000,chk:'4인 객실 정원',memo:'2박. 대욕장 있음, 하카타역·캐널시티 도보권. 1박 약 3.5만엔(추정)'},
 ...CANAL(D2,'17:40','19:00'),
 ...MARINE(D3,'09:00'),
 {date:D3,time:'19:15',title:'저녁 — 나카스 포장마차 거리',place:'나카스 포장마차 거리',cat:'식비',dur:70,cost:40000,memo:'강변 포장마차(야타이). 자리 좁음, 현금 준비. 아이 동반은 이른 시간 추천'},
 {date:D4,time:'09:30',title:'체크아웃 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:20,memo:'짐을 들고 택시로 라라포트 이동(트렁크 큰 택시 요청)'},
 ...LALA(D4,'10:00'),
 {date:D4,time:'13:45',title:'이동 — 라라포트 후쿠오카 → 후쿠오카공항 국제선',place:'',cat:'교통',dur:30,cost:25000,memo:'택시 약 20~25분(추정)'},
 ...DEP];

/* ---------- B안: 유후인 없이 후쿠오카 3박, 아이 체험 위주 ---------- */
const B=[...ARR,
 {date:D1,time:'10:40',title:'이동 — 후쿠오카공항 → 라라포트 후쿠오카',place:'',cat:'교통',dur:25,cost:25000,memo:'택시 약 20분(추정). 짐이 많으면 호텔에 먼저 맡기는 순서도 가능'},
 ...LALA(D1,'11:10').map(x=>Object.assign({},x,x.cat==='식비'?{time:'13:00'}:{})),
 {date:D1,time:'15:00',title:'체크인 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:30,cost:900000,chk:'4인 객실 정원',memo:'3박. 대욕장 있음. 1박 약 3.5만엔(추정)'},
 {date:D1,time:'16:00',title:'쇼핑 — JR 하카타시티',place:'JR 하카타시티',cat:'쇼핑',dur:80,cost:30000,memo:'포켓몬센터·키디랜드 등 아이 쇼핑'},
 ...CANAL(D1,'17:40','18:40'),
 ...MARINE(D2,'09:00'),
 {date:D2,time:'19:15',title:'저녁 — 텐진',place:'텐진 지하상가',cat:'식비',dur:70,cost:45000,memo:'모모치에서 버스로 텐진 이동 후 식사'},
 {date:D3,time:'09:30',title:'체험 — 후쿠오카시 과학관',place:'후쿠오카시 과학관',cat:'입장·체험',dur:150,cost:12000,pick:true,memo:'어른 510엔·초중생 200엔. 화요일 휴관(월요일은 개관). 돔 극장(플라네타리움) 별도 요금'},
 {date:D3,time:'12:10',title:'점심 — 롯폰마쓰',place:'후쿠오카시 과학관',cat:'식비',dur:60,cost:35000,memo:'과학관 건물 주변 롯폰마쓰 식당가'},
 {date:D3,time:'13:30',title:'공원 — 오호리 공원',place:'오호리 공원',cat:'기타',dur:80,memo:'호수 산책, 백조 보트, 놀이터'},
 {date:D3,time:'15:00',title:'산책 — 후쿠오카성 터',place:'후쿠오카성 터',cat:'기타',dur:60,memo:'마이즈루 공원 안 성터. 천수대에서 시내 전망'},
 {date:D3,time:'16:30',title:'놀이 — 보스 이조 후쿠오카',place:'보스 이조 후쿠오카',cat:'입장·체험',dur:120,cost:40000,chk:'초등생 이용 가능 시설·요금',memo:'페이페이돔 옆 엔터테인먼트 빌딩(팀랩 포레스트 등). 시설별 요금·운영 시간은 방문 전 확인(추정 비용)'},
 {date:D3,time:'18:40',title:'저녁 — 나카스 포장마차 거리',place:'나카스 포장마차 거리',cat:'식비',dur:70,cost:40000,memo:'현금 준비'},
 {date:D4,time:'09:30',title:'체크아웃·짐 보관 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:20},
 {date:D4,time:'10:00',title:'체험 — 후쿠오카 호빵맨 어린이 박물관',place:'후쿠오카 호빵맨 어린이 박물관',cat:'입장·체험',dur:100,cost:75000,memo:'1세 이상 2,000~2,200엔(날짜별). 초1에게 적당, 초3에게는 다소 어릴 수 있음 → 대신 텐진 쇼핑도 가능'},
 {date:D4,time:'12:00',title:'점심 — JR 하카타시티',place:'JR 하카타시티',cat:'식비',dur:60,cost:35000},
 {date:D4,time:'13:20',title:'이동 — 하카타 → 후쿠오카공항 국제선 (짐 찾은 뒤)',place:'',cat:'교통',dur:40,cost:20000,memo:'택시 약 20분 또는 지하철+셔틀'},
 ...DEP];

/* ---------- C안: 4인 가족이 많이 가는 무난한 코스 ---------- */
const C=[...ARR,
 {date:D1,time:'10:40',title:'이동 — 공항 → 하카타 호텔(짐 맡기기)',place:'',cat:'교통',dur:30,cost:2000,memo:'지하철 공항선 약 5분(국내선역까지 무료 셔틀). 어른 260엔(추정)'},
 {date:D1,time:'11:30',title:'점심 — 캐널시티 하카타',place:'캐널시티 하카타',cat:'식비',dur:60,cost:45000,memo:'라멘 스타디움'},
 {date:D1,time:'12:30',title:'구경 — 캐널시티 하카타',place:'캐널시티 하카타',cat:'쇼핑',dur:90,cost:20000,pick:true,memo:'분수쇼'},
 {date:D1,time:'14:30',title:'쇼핑 — JR 하카타시티',place:'JR 하카타시티',cat:'쇼핑',dur:90,cost:30000,memo:'포켓몬센터·키디랜드'},
 {date:D1,time:'16:00',title:'체크인 — 호텔 포르차 하카타에키 치쿠시구치 II',place:'호텔 포르차 하카타에키 치쿠시구치 II',cat:'숙박',dur:30,cost:750000,chk:'4인 객실 정원',memo:'3박. 가성비 하카타역 호텔(추정 금액)'},
 {date:D1,time:'18:00',title:'저녁 — 나카스 포장마차 거리',place:'나카스 포장마차 거리',cat:'식비',dur:70,cost:40000},
 {date:D2,time:'08:30',title:'투어 — 유후인·벳푸 1일 버스투어',place:'유후인·벳푸 버스투어',cat:'입장·체험',dur:600,cost:220000,pick:true,chk:'투어 예약(한국 여행사·현지 투어)',memo:'하카타 출발, 유후인 유노쓰보 거리·긴린코 + 벳푸 지옥순례 등. 1인 약 6,000~9,000엔 수준(추정). 코스·포함 사항은 상품마다 다름'},
 {date:D2,time:'19:00',title:'저녁 — 하카타역',place:'JR 하카타시티',cat:'식비',dur:60,cost:40000},
 ...MARINE(D3,'09:00'),
 {date:D3,time:'19:15',title:'저녁 — 텐진',place:'텐진 지하상가',cat:'식비',dur:70,cost:45000},
 {date:D4,time:'09:00',title:'체크아웃·짐 보관 — 호텔 포르차 하카타에키 치쿠시구치 II',place:'호텔 포르차 하카타에키 치쿠시구치 II',cat:'숙박',dur:20},
 {date:D4,time:'09:40',title:'공원 — 오호리 공원',place:'오호리 공원',cat:'기타',dur:70},
 {date:D4,time:'11:10',title:'쇼핑 — 텐진 지하상가',place:'텐진 지하상가',cat:'쇼핑',dur:60,cost:40000,memo:'돈키호테·드러그스토어'},
 {date:D4,time:'12:15',title:'점심 — 텐진',place:'텐진 지하상가',cat:'식비',dur:50,cost:35000},
 {date:D4,time:'13:20',title:'이동 — 하카타 → 후쿠오카공항 국제선 (짐 찾은 뒤)',place:'',cat:'교통',dur:45,cost:20000},
 ...DEP];

/* ---------- D안: AI 추천 — 벳푸 온천 리조트 + 사파리 + 수족관 ---------- */
const Dp=[...ARR,
 {date:D1,time:'10:40',title:'렌터카 인수 — 토요타렌터카 후쿠오카공항점',place:'토요타렌터카 후쿠오카공항점',cat:'교통',dur:30,chk:'국제운전면허증·주니어시트 2개·ETC 카드',memo:'2일 대여, 하카타역점 반납'},
 {date:D1,time:'11:10',title:'이동 — 후쿠오카공항 → 벳푸',place:'',cat:'교통',dur:120,cost:40000,memo:'약 2시간. 통행료 편도 약 4,500엔(추정)'},
 {date:D1,time:'13:15',title:'점심 — 벳푸',place:'우미지고쿠',cat:'식비',dur:50,cost:35000,memo:'지옥순례 주변 식당. 지옥찜 요리 체험도 가능'},
 {date:D1,time:'14:10',title:'구경 — 우미지고쿠',place:'우미지고쿠',cat:'입장·체험',dur:60,cost:12000,memo:'푸른 열탕 연못과 큰 연잎. 요금은 방문 전 확인(추정 비용)'},
 {date:D1,time:'15:30',title:'체크인 — 스기노이 호텔',place:'스기노이 호텔',cat:'숙박',dur:30,cost:850000,chk:'4인 객실·아이 요금',memo:'벳푸 언덕 위 대형 온천 리조트. 2027년 4~11월 4인 1실 1인 21,100~37,300엔(뷔페 2식) → 토요일 4인 약 9만~11만엔(추정). 아쿠아가든·타나유 이용 포함'},
 {date:D1,time:'16:10',title:'온천 수영장 — 스기노이 호텔',place:'스기노이 호텔',cat:'기타',dur:120,pick:true,memo:'아쿠아가든: 수영복 입고 가족이 함께 들어가는 온천 수영장(저녁 분수쇼). 타나유: 바다가 보이는 계단식 노천 대욕장'},
 {date:D1,time:'18:30',title:'저녁 — 스기노이 호텔',place:'스기노이 호텔',cat:'식비',dur:90,memo:'뷔페(숙박 요금 포함)'},
 {date:D2,time:'07:30',title:'아침 — 스기노이 호텔',place:'스기노이 호텔',cat:'식비',dur:50},
 {date:D2,time:'08:50',title:'이동 — 벳푸 → 아프리칸 사파리',place:'',cat:'교통',dur:40},
 {date:D2,time:'09:30',title:'사파리 — 규슈 자연동물공원 아프리칸 사파리',place:'규슈 자연동물공원 아프리칸 사파리',cat:'입장·체험',dur:200,cost:121000,pick:true,chk:'정글버스 탑승 시각',memo:'4인 14,200엔(입장+정글버스)'},
 {date:D2,time:'12:50',title:'점심 — 규슈 자연동물공원 아프리칸 사파리',place:'규슈 자연동물공원 아프리칸 사파리',cat:'식비',dur:50,cost:35000},
 {date:D2,time:'13:50',title:'이동 — 사파리 → 유후인',place:'',cat:'교통',dur:35},
 {date:D2,time:'14:30',title:'산책 — 긴린코 호수',place:'긴린코 호수',cat:'기타',dur:40},
 {date:D2,time:'15:10',title:'간식 — 유노쓰보 거리',place:'유노쓰보 거리',cat:'쇼핑',dur:50,cost:15000,memo:'유후인 분위기만 짧게'},
 {date:D2,time:'16:10',title:'이동 — 유후인 → 하카타',place:'',cat:'교통',dur:110,cost:30000},
 {date:D2,time:'18:00',title:'렌터카 반납 — 토요타렌터카 하카타역점',place:'토요타렌터카 하카타역점',cat:'교통',dur:20},
 {date:D2,time:'18:30',title:'체크인 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:20,cost:600000,memo:'2박(추정 금액)'},
 {date:D2,time:'19:00',title:'저녁 — 캐널시티 하카타',place:'캐널시티 하카타',cat:'식비',dur:70,cost:45000,memo:'저녁 분수쇼와 함께'},
 ...MARINE(D3,'09:00'),
 {date:D4,time:'09:30',title:'체크아웃 — 미쓰이 가든 호텔 후쿠오카 기온',place:'미쓰이 가든 호텔 후쿠오카 기온',cat:'숙박',dur:20},
 ...LALA(D4,'10:00'),
 {date:D4,time:'13:45',title:'이동 — 라라포트 후쿠오카 → 후쿠오카공항 국제선',place:'',cat:'교통',dur:30,cost:25000},
 ...DEP];

/* ---------- 장소 카드 (기존 카드와 이름이 같으면 빈 칸만 채움) ---------- */
const P=(o)=>o;
const PLACES=[
 P({name:'후쿠오카공항 국제선 터미널',q:'Fukuoka Airport International Terminal',type:'교통',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5859,lng:130.4508,dur:'2시간',memo:'출국 2시간 전 도착. 국내선 터미널(지하철역)과 무료 셔틀버스로 연결',pri:3}),
 P({name:'유후인 보쿠조노이에',q:'旅荘 牧場の家',addr:'오이타현 유후시 유후인초 가와카미 2870-1',type:'숙소',area:'오이타현 유후시',fee:'2명 1박 2식 50,600엔부터(자란 표시가). 4인(초등 2) 약 8.6만~9.5만엔(추정)',hours:'체크인 15:00 / 체크아웃 10:00',dur:'1박',kids:'아이 숙박 가능. 전 객실 별채라 아이 소음 부담이 적음',tip:'객실마다 지정 가족탕(무료, 예약 불필요). 노천 대욕장 2곳은 남녀 교대',memo:'유후인역 도보 8분·차 2분. A안 추천 료칸(중간 가격대)',pri:3,url:'https://www.jalan.net/yad320901/'}),
 P({name:'유후인 호텔 슈호칸',q:'ゆふいんホテル秀峰館',type:'숙소',area:'오이타현 유후시',fee:'다다미 12조(1~4명) 1인 17,600~18,600엔부터, 초등생 성인 요금의 70%',dur:'1박',kids:'초등생 아이 식사·이불 제공',tip:'4층 전망 대욕장(노천·사우나). 유후다케 전망 객실',memo:'가성비 대안(라멘 저녁 플랜 기준 4인 약 6.3만엔, 가이세키 플랜은 더 비쌈)',pri:2}),
 P({name:'스기노이 호텔',q:'杉乃井ホテル',type:'숙소',area:'오이타현 벳푸시',fee:'2027년 4~11월 宙館 4인 1실 1인 21,100~37,300엔(뷔페 2식). 초등생 요금은 예약 화면 확인',hours:'체크인 15:00(추정)',dur:'1박',kids:'아쿠아가든(수영복 온천 수영장)·볼링 등 아이 시설이 많음',tip:'타나유(계단식 노천 대욕장)와 아쿠아가든 숙박 요금에 포함. 입탕세 어른 250엔',memo:'D안 숙소',pri:2,links:[YT('GcpONiF4vIU')]}),
 P({name:'유노쓰보 거리',q:'湯の坪街道',type:'쇼핑',area:'오이타현 유후시',lat:33.2650,lng:131.3640,dur:'1시간 30분',kids:'간식 먹으며 걷기 좋음. 주말 오후 혼잡',memo:'유후인역~긴린코 사이 상점가',pri:2}),
 P({name:'캐널시티 하카타',q:'Canal City Hakata',type:'쇼핑',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5895,lng:130.4108,fee:'입장 무료',hours:'상점 10:00~21:00(시설별 상이)',dur:'2시간',kids:'분수쇼, 라멘 스타디움',pri:3,links:[YT('FhXXP7TJE3U')]}),
 P({name:'라라포트 후쿠오카',q:'LaLaport Fukuoka',type:'쇼핑',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5636,lng:130.4296,fee:'입장 무료',hours:'10:00~21:00(추정)',dur:'3시간',kids:'실물 크기 건담 입상, 키즈 놀이 시설',tip:'공항과 가까워 마지막 날 일정으로 좋음',pri:3,links:[YT('o_c9cjRRk0g')]}),
 P({name:'JR 하카타시티',q:'JR Hakata City',type:'쇼핑',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5897,lng:130.4207,dur:'1시간 30분',kids:'포켓몬센터·키디랜드(아뮤플라자)',pri:2}),
 P({name:'후쿠오카 타워',q:'Fukuoka Tower',type:'명소',area:'후쿠오카현 후쿠오카시 사와라구',lat:33.5933,lng:130.3515,fee:'전망대 유료(요금 방문 전 확인)',dur:'1시간',kids:'해 질 녘 전망',pri:2}),
 P({name:'모모치 해변',q:'Momochi Seaside Park',type:'명소',area:'후쿠오카현 후쿠오카시 사와라구',lat:33.5950,lng:130.3530,fee:'무료',dur:'30분',kids:'모래사장 산책',pri:1}),
 P({name:'오호리 공원',q:'Ohori Park',type:'명소',area:'후쿠오카현 후쿠오카시 주오구',lat:33.5860,lng:130.3765,fee:'무료',dur:'1시간',kids:'호수 산책, 백조 보트, 놀이터',pri:2,links:[YT('mm0wcDFmq1c')]}),
 P({name:'후쿠오카성 터',q:'Fukuoka Castle Ruins',type:'명소',area:'후쿠오카현 후쿠오카시 주오구',lat:33.5845,lng:130.3830,fee:'무료',dur:'1시간',memo:'마이즈루 공원 안',pri:1}),
 P({name:'후쿠오카시 과학관',q:'福岡市科学館',addr:'후쿠오카시 주오구 롯폰마쓰 4-2-1',type:'놀이·체험',area:'후쿠오카현 후쿠오카시 주오구',lat:33.5770,lng:130.3790,fee:'기본 전시실 어른 510엔·초중생 200엔(돔 극장 동일 요금 별도)',hours:'09:30~21:30(기본 전시 ~18:00), 화요일 휴관',dur:'2시간 30분',kids:'참여형 과학 전시, 플라네타리움',pri:2}),
 P({name:'후쿠오카 호빵맨 어린이 박물관',q:'福岡アンパンマンこどもミュージアム',addr:'후쿠오카시 하카타구 시모카와바타마치 3-1 하카타 리버레인 몰 5·6층',type:'놀이·체험',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5953,lng:130.4065,fee:'1세 이상 2,000~2,200엔(날짜별)',hours:'10:00~17:00(입장 16:00까지)',dur:'1시간 40분',kids:'미취학~초등 저학년 대상. 초3에게는 어릴 수 있음',pri:1}),
 P({name:'보스 이조 후쿠오카',q:'BOSS E・ZO FUKUOKA',type:'놀이·체험',area:'후쿠오카현 후쿠오카시 주오구',lat:33.5953,lng:130.3622,fee:'시설별 유료(방문 전 확인)',dur:'2시간',kids:'팀랩 포레스트 등 체험형 시설',memo:'운영 시간·연령 조건 확인 필요',pri:1}),
 P({name:'나카스 포장마차 거리',q:'Nakasu Yatai',type:'식당·카페',area:'후쿠오카현 후쿠오카시 하카타구',lat:33.5915,lng:130.4055,dur:'1시간',kids:'좌석이 좁고 붐빔. 이른 저녁 추천',tip:'현금 준비',pri:1}),
 P({name:'텐진 지하상가',q:'Tenjin Underground City',type:'쇼핑',area:'후쿠오카현 후쿠오카시 주오구',lat:33.5905,lng:130.3990,dur:'1시간',kids:'비 오는 날 대안',pri:1}),
 P({name:'우미지고쿠',q:'海地獄',type:'명소',area:'오이타현 벳푸시',lat:33.3165,lng:131.4710,fee:'유료(방문 전 확인)',dur:'1시간',kids:'푸른 온천 연못, 족욕',memo:'벳푸 지옥순례 대표 명소',pri:1}),
 P({name:'유후인·벳푸 버스투어',q:'',type:'놀이·체험',area:'후쿠오카현 후쿠오카시',fee:'1인 약 6,000~9,000엔(추정, 상품별 상이)',dur:'10시간',kids:'이동이 길어 아이 간식·멀미약 준비',memo:'하카타 출발 1일 투어. C안에 사용',pri:1}),
 P({name:'다자이후 텐만구',q:'Dazaifu Tenmangu',type:'명소',area:'후쿠오카현 다자이후시',lat:33.5215,lng:130.5348,fee:'경내 무료',dur:'2시간',kids:'참배길 간식(우메가에모치)',memo:'텐진에서 니시테쓰 전철 약 30~40분',pri:1,links:[YT('obUqr_DQC4o')]}),
 P({name:'우미타마고 수족관',q:'うみたまご',type:'놀이·체험',area:'오이타현 오이타시',fee:'초등생 1,500엔(이전 조사)',dur:'2시간 30분',kids:'동물과 가까이 만나는 체험형 수족관',pri:1,links:[YT('NY3dvjC9SAw')]})
];
/* 기존 카드에 유튜브 링크 보강 */
const EXTRA_LINKS={'규슈 자연동물공원 아프리칸 사파리':YT('iYBgbS6UYjk'),'긴린코 호수':YT('7jAoNWuC_Rk'),'유후인 플로랄 빌리지':YT('p2VhUnkSNUk'),'유후인 플로럴 빌리지':YT('p2VhUnkSNUk'),'마린월드 우미노나카미치':YT('1irbd_aMp2s'),'우미노나카미치 해변공원':YT('tM0oAC4n4kU')};

/* ---------- 교통(렌터카) 카드 ---------- */
const TRANSPORT=[
 P({name:'렌터카 이용 가이드',q:'',type:'교통',area:'후쿠오카현',status:'확정',pri:3,dur:'',
   fee:'소형 24시간 약 8,000~9,000엔 + 면책보상 1,100~2,200엔/일(업체 공시 예시). 7인승 왜건은 더 비쌈',
   kids:'6세 미만 카시트 의무. 2027년 10월 아이들은 만 6~8세 → 주니어시트 2개 예약 권장(재고 없으면 대여 거절 사례 있음)',
   tip:'국제운전면허증(제네바 협약) + 한국 면허증 + 여권 지참. 일본은 좌측통행·우측 핸들',
   memo:'ETC 카드는 렌터카 옵션으로 대여(고속도로 무정차). 외국인 고속도로 정액권 KEP는 2027년 3월 31일 판매 종료 공지 → 10월에는 일반 통행료 예상. 같은 후쿠오카현 안 편도 반납은 대부분 무료(토요타: 현내 무료). 오이타 자동차도는 안개로 통제가 잦아 우회로 확인'}),
 P({name:'토요타렌터카 후쿠오카공항점',q:'トヨタレンタカー 福岡空港店',type:'교통',area:'후쿠오카현 후쿠오카시 하카타구',fee:'면책보상 1,100엔/24시간(1·2번 번호판 차 2,200엔)',hours:'08:00~20:00',dur:'30분',tip:'국제선 도착 후 카운터 안내에 따라 송영. 국내선 터미널 쪽 도보 약 5분',memo:'A·D안 인수 지점',pri:2}),
 P({name:'토요타렌터카 하카타역점',q:'トヨタレンタカー 博多駅博多口店',addr:'후쿠오카시 하카타구 하카타에키마에 1-15-20 NMF하카타에키마에빌딩 1층',type:'교통',area:'후쿠오카현 후쿠오카시 하카타구',hours:'08:00~20:00',dur:'20분',tip:'하카타역 도보 약 3분. 반납 전 주유',memo:'A·D안 반납 지점(지점명 예약 시 재확인)',pri:2}),
 P({name:'우미나카 라인',q:'うみなかライン',type:'교통',area:'후쿠오카현 후쿠오카시',fee:'편도 어른 1,100엔·어린이 550엔',hours:'09:00~17:30(계절 변동)',dur:'20분',kids:'바다 위 고속선 체험',memo:'모모치(마리존) ↔ 우미노나카미치. 정기 휴일 없음(12~2월 평일 운휴). 날씨 결항 가능',pri:2})
];

/* ---------- 준비물·할 일 ---------- */
const PACK=[['아이용품','편한 운동화(많이 걷는 일정)'],['의류','양산(햇빛 가리개)'],['기타','온천용 작은 수건·갈아입을 속옷'],['서류·결제','주니어시트·ETC 렌터카 예약 확인서']];
const PACK_ON=['여권','항공권 확인서','숙소·예약 확인 내역','eSIM·로밍·포켓와이파이','보조배터리','상비약(해열·소화)','우산·우비','아이 간식','물티슈','국제운전면허증(렌터카 시)','현지 통화 현금','동전지갑'];
const TODOS=[
 {title:'일정안 A~D 중 하나 고르기 (② 일정 비교·선택)',due:'2027-01-31'},
 {title:'유후인 료칸 예약 (A안) — 4인 별채·아이 요금 확인',due:'2027-04-30',memo:'숙소·온천 비교 페이지(개요 상단 바로가기) 참고. 토요일 숙박이라 일찍 마감될 수 있음'},
 {title:'하카타 호텔 예약 — 4인 1실 정원 확인',due:'2027-05-31'},
 {title:'렌터카 예약 — 왜건급, 주니어시트 2개, ETC 카드',due:'2027-07-31'},
 {title:'국제운전면허증 발급(운전자)',due:'2027-09-30'},
 {title:'엔화 현금 준비 — 포장마차·교통카드 충전용',due:'2027-10-09'},
 {title:'출발 1주 전 태풍·날씨, 우미나카 라인 운항 확인',due:'2027-10-09'}];

window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-v1',
 title:'후쿠오카 여행 업데이트 — 발권 일정(10/16~19) 기준 A~D안·숙소·교통',
 items:['여행 날짜를 항공권에 맞춰 2027-10-16(토) ~ 10-19(화)로 변경하고 발권 완료 항공편 2개를 예약에 추가','② 일정 비교에 새 A안(유후인 료칸)·B안(후쿠오카 3박)·C안(일반 코스)·D안(AI 추천: 벳푸 온천 리조트) 추가','장소 모으기: 새 장소 카드 추가, 같은 이름 카드는 빈 칸만 보충, AI 추천 후보는 중복 삭제·나머지는 장소 카드로 이동','장소 모으기에 \'교통\' 분류로 렌터카 정보 카드 4개 추가','캡처 자료의 준비물(편한 운동화 등) 추가, 할 일 7개 추가'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(!t.start||/^2027-1/.test(t.start)),
 apply(t,H){
  const n={alt:0,newP:0,fill:0,candDel:0,candNew:0,pk:0,todo:0};
  /* 1) 날짜·항공 */
  t.start=D1;t.end=D4;
  t.res=t.res||{};const rs=Object.values(t.res);
  rs.forEach(r=>{if(r.type==='항공'&&r.status==='예약필요'&&!/KE78[07]/.test(r.title||'')){r.status='취소';r.memo=[r.memo,'발권 완료 항공편으로 대체(업데이트 패키지)'].filter(Boolean).join(' / ')}});
  const addRes=(o)=>{if(rs.some(r=>(r.title||'').indexOf(o.key)>=0))return;const id='r'+H.uid();t.res[id]=Object.assign({id,ts:Date.now(),cur:'KRW'},o.v)};
  addRes({key:'KE787',v:{type:'항공',title:'KE787 인천 → 후쿠오카 4인',date:D1,time:'08:00',end:'09:25',status:'예약완료',cost:542300,memo:'발권 완료. 어른 2명 마일리지(6만 마일), 아이 2명 일반석 세이버. 왕복 현금 합계 1,084,600원 중 절반 배분'}});
  addRes({key:'KE780',v:{type:'항공',title:'KE780 후쿠오카 → 인천 4인',date:D4,time:'16:25',end:'18:05',status:'예약완료',cost:542300,memo:'발권 완료. 좌석 33~34 G·H'}});
  /* 2) 장소 카드: 추가 또는 빈 칸 보충 */
  t.places=t.places||{};
  const fillCard=(ex,p)=>{let ch=0;['q','addr','type','area','fee','hours','dur','kids','tip','url'].forEach(k=>{if(p[k]&&!ex[k]){ex[k]=p[k];ch++}});if(!(+ex.lat)&&p.lat){ex.lat=p.lat;ex.lng=p.lng;ch++}
    if(p.memo&&String(ex.memo||'').indexOf(p.memo)<0){ex.memo=[ex.memo,p.memo].filter(Boolean).join(' / ');ch++}
    if(p.links&&p.links.length){const L=Array.isArray(ex.links)?ex.links:[];p.links.forEach(l=>{if(!L.some(x=>x&&x.u===l.u)){L.push(l);ch++}});ex.links=L}return ch};
  const addCard=p=>{const ex=H.lnMatch(t,p.name,p.q);if(ex){if(fillCard(ex,p))n.fill++;return ex}
    const id='p'+H.uid();const c=Object.assign({id,status:p.status||'후보',pri:String(p.pri||1),src:'업데이트 패키지',ts:Date.now()},p);c.pri=String(p.pri||1);if(!c.lat){delete c.lat;delete c.lng}t.places[id]=c;n.newP++;return c};
  PLACES.concat(TRANSPORT).forEach(addCard);
  Object.values(t.places).forEach(c=>{const l=EXTRA_LINKS[c.name];if(l){const L=Array.isArray(c.links)?c.links:[];if(!L.some(x=>x&&x.u===l.u)){L.push(l);c.links=L;n.fill++}}});
  /* 4) AI 추천 후보 → 중복 삭제, 나머지는 장소 카드로 */
  Object.values(t.cands||{}).filter(c=>!c.used).forEach(c=>{const ti=String(c.title||'').trim(),pl=String(c.place||'').trim(),nm=(/[가-힣]/.test(ti)?ti:'')||pl||ti;if(!nm)return;const ex=H.lnMatch(t,nm,pl)||(pl&&H.lnMatch(t,pl,pl));
    const dur=H.durShow?H.durShow(c.dur):c.dur,rec=[c.date?'AI 추천 '+c.date+(c.slot?' '+c.slot:''):'',c.why].filter(Boolean).join(' / ');
    if(ex){fillCard(ex,{hours:c.hours,fee:c.fee,url:c.url,kids:c.kids,dur:dur,lat:+c.lat||0,lng:+c.lng||0,memo:rec});n.candDel++}
    else{const id='p'+H.uid(),th=['놀이·체험','물놀이','명소','식당·카페','쇼핑','숙소','교통'].indexOf(c.theme)>=0?c.theme:(c.cat==='식비'?'식당·카페':c.cat==='쇼핑'?'쇼핑':'명소');
      const x={id,name:nm,q:pl||nm,type:th,status:'후보',pri:c.fit?'2':'1',hours:c.hours||'',fee:c.fee||'',url:c.url||'',kids:c.kids||'',dur:dur||'',memo:rec,src:'AI 추천 후보',ts:Date.now()};
      if(+c.lat&&+c.lng){x.lat=+c.lat;x.lng=+c.lng}const kb=PLACES.find(p=>H._nk(p.name)===H._nk(nm));if(kb)fillCard(x,kb);t.places[id]=x;n.candNew++}
    delete t.cands[c.id]});
  /* 3) 일정안 A~D (foldAI: 일정 줄을 장소 카드에 연결) */
  const o={planName:'★A안 · 유후인 료칸 1박 + 사파리, 하카타 2박 (렌터카 2일)',why:'유후인 온천을 유지하면서 중간 가격대 료칸(전용 가족탕 무료)으로 비용을 맞추고, 마린월드·캐널시티·라라포트를 모두 넣은 안. 렌터카는 토·일 이틀만',schedule:A,
   alts:[{name:'★B안 · 유후인 없이 후쿠오카 3박, 아이 체험 위주 (렌터카 없음)',why:'이동을 줄이고 라라포트·캐널시티·마린월드를 추천 시간대에 배치. 과학관·오호리 공원·보스 이조·호빵맨 박물관 등 시내 체험을 더함. 동물원은 월요일 휴원이라 제외',schedule:B},
         {name:'★C안 · 4인 가족이 많이 가는 무난한 코스 (유후인·벳푸 버스투어)',why:'하카타 3박 + 유후인·벳푸 1일 버스투어 + 마린월드·모모치 + 텐진 쇼핑. 블로그·SNS에 많이 소개되는 일반 코스를 비교용으로 정리',schedule:C},
         {name:'★D안 · AI 추천: 벳푸 온천 리조트 + 사파리 + 수족관 (렌터카 2일)',why:'아이 둘이 수영복을 입고 함께 즐기는 온천 수영장(스기노이 아쿠아가든)과 뷔페로 아이 만족도를 높이고, 사파리·유후인 산책·마린월드·라라포트까지 동물·자연·온천 선호를 모두 담은 안',schedule:Dp}],
   options:[],places:[]};
  const before=Object.keys(t.alts||{}).length;H.foldAI(t,o,o.planName);if(t.model!==2)try{H.aiLinkCards(t,true)}catch(e){}
  n.alt=Object.keys(t.alts||{}).length-before;
  /* 5) 준비물 */
  t.pk=t.pk||{};t.pkx=t.pkx||{};
  const all=Object.values((typeof S!=='undefined'&&S.master)||{}).concat(Object.values(t.pkx));
  PACK_ON.forEach(nm=>{const m=all.find(x=>x.name===nm);if(m&&!(t.pk[m.id]&&t.pk[m.id].inc)){t.pk[m.id]=Object.assign({},t.pk[m.id],{inc:true});n.pk++}});
  PACK.forEach(([cat,nm])=>{if(all.some(x=>x.name===nm))return;const id='x'+H.uid();t.pkx[id]={id,scope:'공통',cat,name:nm,day:false,ord:9000+n.pk};t.pk[id]={inc:true};n.pk++});
  /* 6) 할 일 */
  t.todos=t.todos||{};const tt=Object.values(t.todos).map(x=>x.title);
  TODOS.forEach(x=>{if(tt.indexOf(x.title)>=0)return;const id='t'+H.uid();t.todos[id]={id,title:x.title,due:x.due,who:'공통',memo:x.memo||'업데이트 패키지',ts:Date.now()};n.todo++});
  /* 7) 기본 정보 메모 */
  t.info=t.info||{};const tip='숙소·온천 비교 페이지: https://claude.ai/artifact/VdXkoFqYfYMawNiebf9JTf (자료함·개요 바로가기). 렌터카 고속도로 정액권(KEP)은 2027-03-31 판매 종료 공지.';if(String(t.info.tips||'').indexOf('KEP')<0)t.info.tips=[t.info.tips,tip].filter(Boolean).join('\n');
  return '· 일정안 '+n.alt+'개, 새 장소 '+(n.newP+n.candNew)+'곳, 보충 '+(n.fill+n.candDel)+'건, 후보 정리 '+(n.candDel+n.candNew)+'건, 준비물 '+n.pk+'·할 일 '+n.todo;
 }}]);
})();
/* v2: 기존 안 정리 — ★A~D 4안만 남기고 ★A안을 ③ 확정 일정으로 */
(function(){
window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-v2',
 title:'후쿠오카 일정안 정리 — 기존 A·B·C안 삭제, ★A안을 확정 일정으로',
 items:['② 일정 비교에서 기존 A·B·C안(★ 없는 안)을 지우고 ★A~D 4안만 남깁니다','③ 확정 일정을 ★A안(유후인 료칸 1박 + 사파리, 하카타 2박)으로 바꿉니다. 같은 장소 줄의 체크·메모·지출 연결은 이어받습니다','지금 확정 일정은 숨은 백업(적용 전 일정)으로 보관됩니다'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(t.patches||{})['fk2027-v1']&&!(t.patches||{})['fk2027-v3']&&Object.values(t.alts||{}).some(a=>/^★A안/.test(a.name||'')&&a.items),
 apply(t,H){
  const A=Object.values(t.alts||{}).filter(a=>/^★A안/.test(a.name||'')).sort((x,y)=>(y.ord||0)-(x.ord||0))[0];if(!A)throw new Error('★A안을 찾지 못했습니다');
  const old=Object.values(t.plan||{});
  const strip=x=>{const y=JSON.parse(JSON.stringify(x));delete y.id;delete y.ts;delete y.done;return y};
  /* 지금 확정 일정 백업 */
  if(old.length){const bi={};old.forEach((p,i)=>{const id='b'+i+H.uid();bi[id]=Object.assign(strip(p),{id})});t.alts.bk={id:'bk',name:'적용 전 일정 (기존 확정안)',why:'',ord:-1,items:bi}}
  /* ★A안 → 확정 일정 */
  const items=carryOver(t,Object.values(A.items||{}).map(strip),old);const np={};items.forEach((x,i)=>{const id=x.id||('s'+i+H.uid());np[id]=Object.assign({},x,{id,ts:Date.now()+i})});
  t.plan=np;A.items=null;delete A.items;t.altCur=A.id;
  /* ★ 없는 안 삭제 (백업 bk와 ★A~D는 유지) */
  let del=0;Object.keys(t.alts).forEach(k=>{const a=t.alts[k];if(k==='bk'||k===A.id||/^★/.test(a.name||''))return;delete t.alts[k];del++});
  return '· 기존 안 '+del+'개 삭제, ★A안 확정 ('+items.length+'줄)';
 }}]);
})();
/* v3: 예약 목록을 확정 ★A안에 맞춤 — 예전 안의 미완료 숙박·렌터카 예약 취소 처리, ★A안 숙박 2건·렌터카 1건 정리 (v2 미적용이면 ★A안 확정까지 함께) */
(function(){
const ok=t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''));
const isA=a=>/^★A안/.test((a&&a.name)||'');
window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-v3',
 title:'후쿠오카 개요·예약 정리 — 확정 ★A안 기준으로 맞추기',
 items:['확정 일정이 ★A안이 아니면 ★A안으로 바꿉니다(기존 확정 일정은 숨은 백업으로 보관)','예전 일정안에서 온 미완료 예약(숙박·렌터카·체험 등, 항공·예약완료 제외)은 취소 상태로 바꿔 개요와 예산에서 빠지게 합니다','★A안 예약 3건을 예약필요로 정리합니다: 유후인 보쿠조노이에 10/16 1박, 미쓰이 가든 호텔 후쿠오카 기온 10/17~19 2박, 토요타렌터카 10/16~17(공항점 인수·하카타역점 반납)'],
 match:t=>ok(t)&&(t.patches||{})['fk2027-v1']&&(Object.values(t.alts||{}).some(isA)||isA((t.alts||{})[t.altCur])),
 apply(t,H){
  let msg='';t.alts=t.alts||{};
  /* 1) 확정 일정이 ★A안인지 확인 → 아니면 ★A안으로 */
  const live=t.alts[t.altCur];
  if(!(isA(live)&&!live.items)){
   const A=Object.values(t.alts).filter(a=>isA(a)&&a.items).sort((x,y)=>(y.ord||0)-(x.ord||0))[0];if(!A)throw new Error('★A안 일정을 찾지 못했습니다');
   const old=Object.values(t.plan||{}),strip=x=>{const y=JSON.parse(JSON.stringify(x));delete y.id;delete y.ts;delete y.done;return y};
   if(old.length){const bi={};old.forEach((p,i)=>{const id='b'+i+H.uid();bi[id]=Object.assign(strip(p),{id})});t.alts.bk={id:'bk',name:'적용 전 일정 (기존 확정안)',why:'',ord:-1,items:bi}}
   const items=carryOver(t,Object.values(A.items||{}).map(strip),old),np={};items.forEach((x,i)=>{const id=x.id||('s'+i+H.uid());np[id]=Object.assign({},x,{id,ts:Date.now()+i})});
   t.plan=np;delete A.items;t.altCur=A.id;
   Object.keys(t.alts).forEach(k=>{const a=t.alts[k];if(k==='bk'||k===A.id||/^★/.test(a.name||''))return;delete t.alts[k]});
   msg+='· ★A안 확정('+items.length+'줄) ';
  }
  t.planDraft=null;
  /* 2) 예약 정리 */
  t.res=t.res||{};const R=Object.values(t.res),card=n=>{const c=H.lnMatch(t,n,n);return c?c.id:''};
  const WANT=[
   {rx:/보쿠조|牧場の家/,v:{type:'숙박',title:'유후인 보쿠조노이에 (료칸 1박 2식)',date:'2027-10-16',end:'2027-10-17',cost:800000,card:card('유후인 보쿠조노이에'),memo:'★A안. 4인(초등 2) 토요일 약 8.6만~9.5만엔(추정). 객실 지정 가족탕 무료'}},
   {rx:/미쓰이|三井/,v:{type:'숙박',title:'미쓰이 가든 호텔 후쿠오카 기온 (2박)',date:'2027-10-17',end:'2027-10-19',cost:600000,card:card('미쓰이 가든 호텔 후쿠오카 기온'),memo:'★A안. 일·월 2박, 4인 1실 정원 확인 필요(추정 금액)'}},
   {rx:/렌터카|렌트|レンタ/,v:{type:'렌터카',title:'토요타렌터카 2일 (공항점 인수 → 하카타역점 반납)',date:'2027-10-16',time:'10:40',end:'2027-10-17',endTime:'16:10',cost:300000,card:card('토요타렌터카 후쿠오카공항점'),memo:'★A안. 주니어시트 2개·면책보상·ETC 카드 포함 추정 금액'}}];
  const used=new Set();let upd=0,add=0,cxl=0;
  WANT.forEach(w=>{const ex=R.find(r=>!used.has(r.id)&&r.type!=='항공'&&r.status!=='취소'&&w.rx.test(r.title||''));
   if(ex){used.add(ex.id);if(ex.status==='예약완료'){used.add(ex.id);return}Object.keys(w.v).forEach(k=>{if(k==='card'&&!w.v.card)return;ex[k]=w.v[k]});ex.status=ex.status||'예약필요';upd++}
   else{const id='r'+H.uid();t.res[id]=Object.assign({id,ts:Date.now(),cur:'KRW',status:'예약필요'},w.v);if(!t.res[id].card)delete t.res[id].card;used.add(id);add++}});
  R.forEach(r=>{if(used.has(r.id)||r.type==='항공'||r.status==='예약완료'||r.status==='취소')return;r.status='취소';r.memo=[r.memo,'확정 ★A안과 맞지 않아 취소 처리(업데이트 패키지 v3)'].filter(Boolean).join(' / ');cxl++});
  return msg+'· 예약 수정 '+upd+'·추가 '+add+'·취소 처리 '+cxl+'건';
 }}]);
})();
/* v4: 일정 시간 겹침 정리 — 라라포트·해변공원·유노쓰보 체류 시간을 다음 일정과 맞추고, A안 료칸 체크아웃 줄 추가 */
(function(){
const FIX=[[/^쇼핑·놀이 — 라라포트 후쿠오카/,180,150],[/^공원 — 우미노나카미치 해변공원/,150,135],[/^산책·간식 — 유노쓰보 거리/,60,45]];
window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-v4',
 title:'후쿠오카 일정 시간 점검 — 겹치는 시간 정리, 료칸 체크아웃 추가',
 items:['라라포트(3시간→2시간 30분)가 12:30 점심과 겹치던 것을 정리합니다 (A·B·D안)','해변공원(2시간 30분→2시간 15분)을 16:10 우미나카 라인 출발 전에 끝나게 맞춥니다 (전 안)','유노쓰보 거리 산책(1시간→45분)을 긴린코 호수 산책 시작 시각과 맞춥니다 (A안)','모모치 해변 산책 뒤 저녁을 19:00→19:15로 늦춰 이동 시간을 확보합니다 (A·B·C안)','A안 둘째 날 08:45 \'체크아웃 — 유후인 보쿠조노이에\' 줄을 넣어, 출발(09:00) 뒤 10:00에 체크아웃이 보이던 것을 바로잡습니다'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(t.patches||{})['fk2027-v3'],
 apply(t,H){let n=0,add=0;
  const fix=items=>Object.values(items||{}).forEach(x=>{const f=FIX.find(f=>f[0].test(String(x.title||'')));if(f&&(+x.dur===f[1]||x.dur==null||x.dur==='')){x.dur=f[2];n++}});
  const dn=items=>{const L=Object.values(items||{});L.filter(x=>/^산책 — 모모치 해변/.test(x.title||'')&&x.time==='18:15').forEach(m=>{const d=L.find(x=>x.date===m.date&&x.time==='19:00'&&/^저녁/.test(x.title||''));if(d){d.time='19:15';n++}})};
  fix(t.plan);dn(t.plan);Object.values(t.alts||{}).forEach(a=>{if(a.id!=='bk'){fix(a.items);dn(a.items)}});
  const live=(t.alts||{})[t.altCur];if(live&&/^★A안/.test(live.name||'')){const L=Object.values(t.plan||{});
   if(!L.some(x=>x.date==='2027-10-17'&&/^체크아웃/.test(x.title||'')&&/보쿠조/.test(x.title||''))&&L.some(x=>/보쿠조/.test(x.title||''))){const id='p'+H.uid();t.plan[id]={id,ts:Date.now(),date:'2027-10-17',time:'08:45',title:'체크아웃 — 유후인 보쿠조노이에',place:'유후인 보쿠조노이에',cat:'숙박',dur:15,memo:'체크아웃 10:00까지. 짐 싣고 바로 출발'};add++}}
  return '· 시간 수정 '+n+'줄, 체크아웃 '+add+'줄 추가'}}]);
})();

/* 장소 카드 업데이트 1차(2026-12-16): 'AI 부탁하기' 비교 화면으로 열어 한 줄씩 보고 반영(중복 검사·되돌리기는 앱 기능 사용) */
(function(){
window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-places1',
 title:'후쿠오카 장소 카드 업데이트 — 빈 칸 채우기·중복 정리·유후인 숙소 6곳',
 items:['일정 속 장소와 후보 13곳의 주소·영업시간·요금·홈페이지 빈 칸을 웹에서 확인해 채웁니다','같은 곳을 가리키는 카드 2장(나카스 야타이, 벳푸 바다 지옥)을 정리합니다','인천공항·하카타역 분류를 교통으로 고칩니다','영상에 나온 유후인 숙소 6곳을 후보 카드로 추가합니다(4인 금액은 추정)'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(t.patches||{})['fk2027-v1'],
 review:{"answer": "장소 카드 빈 칸 채우기 13곳, 중복 카드 2장 정리, 분류 2곳 수정, 유후인 숙소 6곳 추가입니다. 장소 카드 중 빈 칸이 많은 일정 속 장소와 후보 13곳을 웹에서 확인해 채웠습니다. 요금은 어른 2·초등 2 기준, 1엔=8.3원으로 계산했습니다. 같은 곳을 가리키는 카드 2쌍(나카스 포장마차, 벳푸 바다 지옥)은 정보를 한 장으로 모으고 나머지 한 장은 빼도록 했습니다(일정·다른 안에 연결된 카드면 앱이 자동으로 막습니다). 토요타렌터카 공항점 영업시간은 기존 08:00~20:00과 달리 크로스로드 후쿠오카에 07:00~22:00으로 나와 고쳤으니 예약 때 한 번 더 보세요. 확인하지 못해 그대로 둔 것: 긴린코 주소, 캐널시티 홈페이지, JR 하카타시티·아뮤플라자, 텐진 지하상가, 후쿠오카성 터, 포르차·도미인 등 호텔 주소, 기야마 휴게소, 노코노시마, 버스투어, 키자니아 요금, 우미타마고·동물원 2027년 10월 임시 휴관일. / 유후인 숙소: 유튜브 영상에 나온 유후인 숙소 6곳을 장소 카드(후보)로 추가합니다. 주소·체크인 시간·온천·객실 정보는 각 숙소의 자란 페이지(2026-12-16)에서 확인했습니다. 예상 비용은 자란에 나온 2명 최저가를 어른 4명 기준으로 늘린 금액(100엔=850원, 아이 요금 확인 필요)이고, 토요일에는 더 오를 수 있습니다. 6곳 모두 자란에 4인 1실 정원이 적혀 있지 않아 예약 전에 문의가 필요합니다.", "changes": [{"what": "place", "do": "edit", "id": "p3togorxyj7", "set": {"address": "福岡県福岡市博多区大字下臼井778-1", "url": "https://www.fukuoka-airport.jp/"}, "why": "주소·홈페이지 빈 칸(크로스로드 후쿠오카, 공항 전체 주소)"}, {"what": "place", "do": "edit", "id": "pklonfgxyj9", "set": {"address": "福岡県福岡市博多区空港前3-1-22", "hours": "07:00~22:00, 연중무휴 (전화 092-621-0100)", "url": "https://rent.toyota.co.jp/"}, "why": "주소·홈페이지 채움. 영업시간이 기존 값과 달라 크로스로드 후쿠오카 기준으로 고침"}, {"what": "place", "do": "edit", "id": "prd0jojxyj8", "set": {"address": "大分県由布市湯布院町川上湯の坪", "hours": "자유 산책(상점마다 영업시간 다름)", "fee": "산책 무료", "tip": "JR 유후인역에서 도보 약 10분", "url": "https://yunotubo.com/"}, "why": "주소·영업·요금·홈페이지 빈 칸"}, {"what": "place", "do": "edit", "id": "pzhk6hvxyj9", "set": {"address": "福岡県福岡市早良区百道浜2-902-1地先", "opNote": "연중 운항, 12~2월만 평일 휴항이라 10월은 매일 운항. 날씨로 결항할 수 있음", "cost": 27390, "tip": "모모치 쪽 승선장은 마리존(문의 092-845-1405)"}, "why": "주소·운항일·비용 채움. 편도 어른 1,100엔×2+어린이 550엔×2=3,300엔"}, {"what": "place", "do": "edit", "id": "pn13obaxyj9", "set": {"address": "福岡県福岡市博多区中洲", "hours": "가게마다 다름. 대체로 18:30~다음 날 01:00", "opNote": "휴무는 가게마다 다름. 비바람이 강한 날은 영업 여부를 현장에서 확인", "fee": "음식값은 가게마다 다름"}, "why": "같은 곳인 '나카스 야타이' 카드의 확인된 정보를 일정에 있는 이 카드로 모음"}, {"what": "place", "do": "del", "id": "s35wiv3kyyu5", "set": {}, "why": "'나카스 포장마차 거리'와 같은 곳(중복 카드)"}, {"what": "place", "do": "edit", "id": "pvpbmuvxyj9", "set": {"address": "大分県別府市鉄輪559-1", "hours": "08:00~17:00", "opNote": "연중무휴", "fee": "고교생 이상 450엔, 초·중학생 200엔. 4인 1,300엔", "cost": 10790}, "why": "주소·영업·요금 빈 칸(루루부)"}, {"what": "place", "do": "del", "id": "p3egfz0xyjb", "set": {}, "why": "'우미지고쿠'와 같은 곳(중복 카드)"}, {"what": "place", "do": "edit", "id": "p3lcwapxyj9", "set": {"address": "大分県大分市大字神崎3078-22", "hours": "09:00~17:00", "opNote": "부정기 휴관(연 3일 정도 정비 휴관)", "fee": "고교생 이상 3,000엔, 초·중학생 1,500엔, 4세 이상 1,000엔. 4인 9,000엔", "cost": 74700}, "why": "'검증 불가'였던 영업시간과 빈 칸 채움(루루부)"}, {"what": "place", "do": "edit", "id": "pyg5sgzxyja", "set": {"address": "大分県大分市神崎ウト3098-1", "hours": "09:00~17:00, 입장 16:30까지", "opNote": "연중무휴(연 며칠 휴원할 수 있음)", "fee": "어른 520엔, 초·중학생 260엔. 4인 1,560엔", "cost": 12950}, "why": "'검증 불가'였던 영업·요금 채움(루루부)"}, {"what": "place", "do": "edit", "id": "psttk77xyja", "set": {"address": "福岡県福岡市中央区南公園1-1", "area": "후쿠오카시 주오구", "hours": "09:00~17:00, 입장 16:30까지. 월요일 휴원(공휴일이면 다음 날)", "opNote": "10/18(월)은 휴원. 10/16(토)·17(일)·19(화)는 개원", "fee": "어른 600엔, 고교생 300엔, 중학생 이하 무료. 4인 1,200엔", "cost": 9960, "url": "https://zoo.city.fukuoka.lg.jp/"}, "why": "주소·운영·홈페이지 빈 칸(크로스로드 후쿠오카)"}, {"what": "place", "do": "edit", "id": "pmtbds7xyj9", "set": {"address": "福岡県福岡市中央区地行浜2-2-6", "hours": "평일 11:00~23:00, 토·일·공휴일 10:00~23:00. 부정기 휴무", "url": "https://e-zofukuoka.com/"}, "why": "주소·영업·홈페이지 빈 칸(크로스로드 후쿠오카). 요금은 시설별이라 그대로"}, {"what": "place", "do": "edit", "id": "pdkxx3axyjb", "set": {"address": "福岡県福岡市博多区那珂6-23-1 ららぽーと福岡", "area": "후쿠오카시 하카타구", "tip": "라라포트 후쿠오카 안에 있어 라라포트 일정과 묶을 수 있음", "url": "https://www.kidzania.jp/fukuoka/"}, "why": "주소·홈페이지 빈 칸(크로스로드 후쿠오카)"}, {"what": "place", "do": "edit", "id": "po413tgxyj8", "set": {"address": "大分県別府市観海寺1", "hours": "체크인 15:00 / 체크아웃 11:00", "url": "https://www.jalan.net/yad344350/"}, "why": "주소 빈 칸, '체크인 15:00(추정)'을 확인된 값으로 고침(자란)"}, {"what": "place", "do": "edit", "id": "s955k2zjh6h8", "set": {"address": "福岡県福岡市博多区上川端町1-41", "hours": "개문 04:00~22:00, 사무소 09:00~17:00. 연중무휴"}, "why": "'검증 불가'였던 영업시간과 주소 채움(크로스로드 후쿠오카)"}, {"what": "place", "do": "edit", "id": "p8l04cbxyjc", "set": {"type": "교통"}, "why": "공항이라 분류를 명소에서 교통으로"}, {"what": "place", "do": "edit", "id": "povr2snxyjc", "set": {"type": "교통"}, "why": "기차역이라 분류를 명소에서 교통으로"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인 클럽", "q": "由布院倶楽部", "address": "大分県由布市湯布院町川上2952-1", "type": "숙소", "area": "유후인", "hours": "체크인 15:00 / 체크아웃 11:00", "fee": "자란 2명 ¥21,000부터 → 어른 4명 기준 ¥42,000 (약 35.7만원)부터. 아이 요금 확인 필요, 4인 1실 가능 여부 문의 필요. 영상: 성인 2명 약 16만 원부터(조식 포함, 평일)", "cost": 357000, "dur": "1박", "needRes": true, "kids": "89실 대형 호텔(양실 트윈 40㎡, 화실 10조). 4인 1실 가능 여부 문의 필요", "tip": "대욕장·노천탕(남녀 교대), 전세 탕 없음. 유후다케 전망", "url": "https://www.jalan.net/yad308342/"}, "why": "영상 속 숙소 ①, 가장 저렴한 대안"}, {"what": "place", "do": "add", "id": "", "set": {"name": "누루카와 온천", "q": "御宿 ぬるかわ温泉", "address": "大分県由布市湯布院町川上1490-1", "type": "숙소", "area": "유후인", "hours": "체크인 15:00 / 체크아웃 10:00", "fee": "자란 2명 ¥20,500부터 → 어른 4명 기준 ¥41,000 (약 34.9만원)부터. 아이 요금 확인 필요, 11~12조 방 4인 가능 여부 문의 필요. 영상: 성인 2명 약 26만 원부터(조식 포함, 평일)", "cost": 348500, "dur": "1박", "needRes": true, "kids": "전 8실 화실(노천 딸린 방 2, 8조 5, 11~12조 3). 노천 딸린 방은 3명까지라 11~12조 방 4인 가능 여부 문의. 아이용 이불·유카타 없음", "tip": "100% 원천 그대로. 가족탕 2곳(사쿠라·아케비)으로 가족이 함께 입욕 가능. 긴린코 바로 옆", "url": "https://www.jalan.net/yad380991/"}, "why": "영상 속 숙소 ②, 저가에 가족탕이 있어 보쿠조노이에 대안"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인테이", "q": "御宿 ゆふいん亭", "address": "大分県由布市湯布院町川上山畔1027-3", "type": "숙소", "area": "유후인", "hours": "체크인 15:00 / 체크아웃 12:00", "fee": "자란 2명 ¥44,000부터 → 어른 4명 기준 ¥88,000 (약 74.8만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 41만 원부터(2식 포함, 평일)", "cost": 748000, "dur": "1박", "needRes": true, "kids": "15실 전부 별채(화실 7, 화양실 8). 4인 정원 문의 필요", "tip": "전 객실 원천 온천이라 방에서 가족이 함께 입욕. 남녀 노천(교대)", "url": "https://www.jalan.net/yad343728/"}, "why": "영상 속 숙소 ③, 객실 온천 대안"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후노 오야도 호타루", "q": "由布のお宿 ほたる", "address": "大分県由布市湯布院町川北1791-1", "type": "숙소", "area": "유후인", "hours": "체크인 15:00 / 체크아웃 10:00", "fee": "자란 2명 ¥41,800부터 → 어른 4명 기준 ¥83,600 (약 71.1만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 42만 원부터(2식 포함, 평일)", "cost": 710600, "dur": "1박", "needRes": true, "kids": "12실. 4인 정원 문의 필요. 식사는 식당(저녁 18:00 또는 18:30)", "tip": "전세 탕 있음, 24시간 입욕. 일부 객실 노천탕. 시내에서 떨어져 렌터카 필요", "url": "https://www.jalan.net/yad300275/"}, "why": "영상 속 숙소 ④"}, {"what": "place", "do": "add", "id": "", "set": {"name": "칸푸테이", "q": "癒しの里 観布亭", "address": "大分県由布市湯布院町川上1065-2", "type": "숙소", "area": "유후인", "hours": "체크인 15:00 / 체크아웃 12:00", "fee": "자란 2명 ¥55,200부터 → 어른 4명 기준 ¥110,400 (약 93.8만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 68만 원(2식 포함, 평일)", "cost": 938400, "dur": "1박", "needRes": true, "kids": "전 6실 화양실(침대 2개, 인원이 많으면 이불 추가). 4인 정원 문의 필요", "tip": "전 객실 반노천탕, 전세 탕 있음", "url": "https://www.jalan.net/yad321091/"}, "why": "영상 속 숙소 ⑤"}, {"what": "place", "do": "add", "id": "", "set": {"name": "카이 유후인", "q": "星野リゾート 界 由布院", "address": "大分県由布市湯布院町川上398", "type": "숙소", "area": "유후인", "hours": "체크인 14:30 / 체크아웃 11:00", "fee": "자란 2명 ¥59,070부터 → 어른 4명 기준 ¥118,140 (약 100.4만원)부터. 아이 요금 확인 필요, 화실 정원 3명이라 4인이면 2실이 필요할 수 있음. 영상: 성인 2명 약 68만 원부터(2식 포함, 평일)", "cost": 1004190, "dur": "1박", "needRes": true, "kids": "45실 전부 화실, 화실 정원 3명 표기 → 4인이면 2실이 필요할 수 있음", "tip": "대욕장 내탕·노천(남녀). 전세 탕·객실 탕 표기 없음. 다랑논 별채 2동", "url": "https://www.jalan.net/yad360321/"}, "why": "영상 속 숙소 ⑥, 최고가"}]}
}]);
})();

/* 장소 카드 업데이트 2차(2026-12-16): 유후인·벳푸 숙박 전용 숙소 후보 12곳 — 비교 화면에서 골라 반영 */
(function(){
window.TC_PATCHES=(window.TC_PATCHES||[]).concat([{
 id:'fk2027-places2',
 title:'후쿠오카 장소 카드 업데이트 — 유후인·벳푸 숙박 전용 숙소 후보 12곳',
 items:['주방이 있거나 데워 먹을 수 있는 숙박 전용 숙소 12곳을 후보 카드로 넣습니다(유후인 8, 벳푸 4)','이미 있는 코티지 고한 카드는 새로 만들지 않고 정보만 채웁니다','4인 금액은 사이트에 표시된 성인 4명 요금(아이 요금 확인 필요), 100엔=850원 환산입니다','A안 숙소(보쿠조노이에)는 바꾸지 않습니다'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(t.patches||{})['fk2027-v1'],
 review:{"answer": "유후인·벳푸 숙박 전용(주방형·데워 먹기형) 숙소 후보 12곳입니다. 이미 있는 코티지 고한 카드는 고치고, 나머지 11곳은 후보 카드로 추가합니다. 4인 금액은 사이트에 표시된 성인 4명 요금이고(아이 요금 확인 필요) 100엔=850원으로 환산했습니다. 위치는 반영 뒤 앱이 주소로 찾습니다(쓰카노마는 주소가 공개되지 않음). A안 숙소(보쿠조노이에)는 바꾸지 않습니다.", "changes": [{"what": "place", "do": "edit", "id": "j8f0vgc4dx", "set": {"q": "コテージ湖畔 やよい・はづき", "type": "숙소", "area": "유후인", "fee": "4인 ¥24,000~34,000 (약 20.4~28.9만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "핀란드식 로그하우스, 정원 1~4명(평층 또는 로프트)", "tip": "객실 안 원천 온천 욕조(24시간) + 별동 대절 내탕 2곳 무료, 예약 불필요(15~23시, 6~9:30) / 설비: 주방·전자레인지", "memo": "주방형 숙박 전용. 장점: 조건을 모두 갖춘 곳 중 가장 저렴; 방 안 온천 + 대절탕 2곳으로 탕 선택지가 많음. 확인할 점: 노천탕 없음; 시설 페이지 일부에 주방·전자레인지 \"일부·요예약\" 표기가 있어 예약 때 확인 필요 / 같은 부지 단독주택(きんりん, 4~10명): 객실 탕 없음, 대절탕 2곳 무료, 4인 ¥25,400~48,000", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/147929", "links": [{"kind": "예약", "u": "https://www.jalan.net/yad379804/"}], "cost": 204000, "address": "大分県由布市湯布院町川上1761-5"}, "why": "이미 있는 '코티지 고한' 카드에 로그하우스(객실 온천) 정보를 채움. 새 카드는 만들지 않음"}, {"what": "place", "do": "add", "id": "", "set": {"name": "하코부네", "q": "由布院温泉 貸別荘 はこぶね", "type": "숙소", "area": "유후인", "fee": "4인 ¥36,000~52,000 (약 30.6~44.2만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "40㎡, 2층 침대 2개, 정원 1~4명(2층 객실은 1~6명)", "tip": "객실 전용 노천탕 + 내탕(별동), 시설 가족탕도 있음. 원천 그대로 흘려보내는 알칼리성 단순천 / 설비: IH 조리기·오븐레인지·밥솥·냉장고·포트", "memo": "주방형 숙박 전용. 장점: 조건에 맞는 곳 중 유일하게 우리 가족 전용 노천탕; 2층 침대라 아이들이 좋아할 구조; 조리 설비가 가장 충실. 확인할 점: 2층 침대라 어른 둘은 아래층 침대를 써야 함; 유후인 숙소 중에서는 비싼 편", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/196378", "links": [{"kind": "예약", "u": "https://travel.yahoo.co.jp/00920262/"}], "cost": 306000, "address": "大分県由布市湯布院町川上2701"}, "why": "숙박 전용 숙소 후보 (추천)"}, {"what": "place", "do": "add", "id": "", "set": {"name": "Rakuten STAY VILLA 유후인 D타입", "q": "Rakuten STAY VILLA 由布院温泉", "type": "숙소", "area": "유후인", "fee": "4인 ¥51,030부터 (약 43.4만원), 잇큐 표시가로 객실·인원 기준 불명확, 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "73㎡ 단층, 퀸 침대 2개, 정원 1~4명. 체크인 15~22시, 체크아웃 10시", "tip": "객실 안 천연 온천 욕조 + 사우나(실내) / 설비: IH 주방·오븐레인지·냉장고(시설 공통)", "memo": "주방형 숙박 전용. 장점: 가장 넓고 새 시설; 사우나 포함. 확인할 점: 숙박 전용 요금은 잇큐 표시 ¥51,030 (약 43만원)부터인데 객실·인원 기준이 불명확해 검증 불가; 라쿠텐 표시로는 4인 ¥90,000 (약 77만원) 이상일 수도 있어 예산을 넘을 가능성", "url": "https://www.ikyu.com/zh-cn/00052519/", "links": [{"kind": "예약", "u": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/195540"}], "cost": 434000, "address": "大分県由布市湯布院町川北899-35"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인 버스 사토야마 사후", "q": "ゆふいんバース 里山茶風", "type": "숙소", "area": "유후인", "fee": "4인 숙박 전용 요금 검증 불가(사이트에 표시 없음). 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "스위트 정원 2~6명, 노천탕 객실 2~4명", "tip": "객실 노천탕 객실 + 무료 대절 노천탕 2곳(대·소) + 대욕장 / 설비: 전자레인지(63㎡ 스위트만 기재). 주방 없음", "memo": "데워 먹기형 숙박 전용. 장점: 료칸형 시설에 숙박 전용 플랜이 있음; 저녁만 1인 ¥3,850 (약 3.3만원) 옵션으로 추가 가능. 확인할 점: 숙박 전용 요금이 표시되지 않아 금액 검증 불가; 조리는 전자레인지 수준이고 스위트에서만 확인됨", "url": "https://reserve.489ban.net/client/satoyamasafu/0/detail/1076568", "address": "大分県由布市湯布院町川南828-1"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "다이키치 료칸 하자마", "q": "大吉旅館 峡", "type": "숙소", "area": "벳푸", "fee": "4인 ¥24,800~36,800 (약 21.1~31.3만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "2층 단독주택 통째로, 55㎡, 정원 1~6명", "tip": "원천 그대로의 실내 온천 욕조(유닛배스, 24시간). 나트륨 염화물천 / 설비: IH 풀주방·전자레인지·350L 냉장고·6인분 식기", "memo": "주방형 숙박 전용. 장점: 집 한 채를 우리 가족만 사용; 벳푸에서 조건을 모두 갖춘 곳 중 가장 저렴; 간나와 지옥찜 거리와 가까움. 확인할 점: 노천탕 없음, 욕조가 유닛배스형; 웹 체크인·카드 선결제 방식", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/197747", "links": [{"kind": "예약", "u": "https://hotel.travel.rakuten.co.jp/hinfo/197747/"}], "cost": 211000, "address": "大分県別府市鉄輪796-12"}, "why": "숙박 전용 숙소 후보 (추천)"}, {"what": "place", "do": "add", "id": "", "set": {"name": "쇼세이노 야도 신안", "q": "別府温泉 匠晴の宿 心庵", "type": "숙소", "area": "벳푸", "fee": "4인 ¥52,800~60,608 (약 44.9~51.5만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "전 13실 별채, 모든 객실 4명 가능(와실은 1~5명, 이불)", "tip": "전 객실 별채에 전용 내탕 + 노천탕(또는 노천 통나무탕). 원천 100% 그대로 흘려보냄 / 설비: 오븐레인지·냉장고만(주방 없음). 데우기 정도 가능", "memo": "데워 먹기형 숙박 전용. 장점: 직접 보신 곳. 우리 가족 전용 노천탕이 방에 있음; 벳푸역·시내와 가까워 식당·마트 이용이 쉬움; 숙박 전용 플랜이 많음(60일 전 예약 할인 등). 확인할 점: 조리는 오븐레인지 수준이라 기준 중 \"간이 주방\"은 미충족; 일반 객실(斐·武·信·文·礼) 기준 금액이며 상위 객실은 ¥69,300~108,900 (약 59만~93만원); 아이 요금 미공개. 직접 찾아본 곳", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/153304", "links": [{"kind": "예약", "u": "https://www.jalan.net/yad360288"}], "cost": 449000, "address": "大分県別府市弓ケ浜町3-10"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인 쓰카노마", "q": "ゆふいん 束ノ間", "type": "숙소", "area": "유후인", "fee": "4인 ¥56,000~62,000 (약 47.6~52.7만원), 추정: 4명 요금 미표시, 2명 이용 1인 요금×4, 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "별채 와실·화양실, 4명 가능 객실 5곳(伍番은 6명)", "tip": "객실 전용 반노천탕(壱·弐·参·百番) 또는 내탕(六番) + 대노천탕(6~23시) / 설비: 전 객실 전자레인지·식기 상비, 싱크대 있음. 냉장고는 일부 객실만 명시", "memo": "데워 먹기형 숙박 전용. 장점: 신안과 가장 비슷하면서 전자레인지·식기가 모든 방에 있음; 식사 제공 없이 포장 음식 먹기에 맞춘 구성. 확인할 점: 금액은 2명 기준 1인 요금(¥14,000~15,500)×4로 잡은 상한 추정; 화·수요일 휴관(10/16 토요일은 해당 없음), 조회 당시 플랜 매진 표시", "url": "https://reserve.489ban.net/client/shoya/0/detail/524674", "cost": 476000}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인 하나레노야도 유카즈키", "q": "由布院 離れの宿 優夏月", "type": "숙소", "area": "유후인", "fee": "4인 ¥56,000~76,000 (약 47.6~64.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "별채, 虹·陽 객실 최대 4명(昊 최대 5명)", "tip": "객실마다 원천 노천탕(내탕은 온천 아닌 유닛배스) / 설비: IH 미니 주방·126L 냉장고·전기포트. 전자레인지 미기재", "memo": "주방형 숙박 전용. 장점: 방마다 노천 온천 + 미니 주방까지 있음; 4명 이용 요금이 공개돼 있음. 확인할 점: 전자레인지는 기재 없음; 신안보다 약간 비쌈", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/184593", "cost": 476000, "address": "大分県由布市湯布院町川南1606-1"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유후인 료칸 유후모미지", "q": "由布院 旅館ゆふもみじ", "type": "숙소", "area": "유후인", "fee": "4인 ¥68,000~76,000 (약 57.8~64.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "별채 와실 1~4명(澪) 또는 1~6명(全·赤月)", "tip": "별채 객실마다 노천탕(澪·全·赤月 등) / 설비: 냉장고만 기재, 전자레인지 미기재", "memo": "설비 확인 필요 숙박 전용. 장점: 별채 노천탕 객실이 많아 고를 폭이 넓음. 확인할 점: 전자레인지가 없을 수 있어 포장 음식은 상온·냉장 위주; 금액은 노천탕 별채 중 저렴한 객실 기준, 다른 별채는 ¥132,000~148,000", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/199039", "cost": 578000, "address": "大分県由布市湯布院町川北662"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "벳푸 산와이즈미 (雅·桜동)", "q": "別府 三和泉 響・雅・桜", "type": "숙소", "area": "벳푸", "fee": "4인 ¥60,800~100,600 (약 51.7~85.5만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "한 동 통째로, 최대 11~12명", "tip": "동마다 간나와 온천 노천탕 + 내탕 / 설비: 조리도구·냉장고·세탁기. 전자레인지 미기재", "memo": "주방형 숙박 전용. 장점: 집 한 동을 우리 가족만 사용, 노천 온천 포함. 확인할 점: 10명 이상용이라 4인에게는 크고 비쌈; 토요일이면 상한 쪽일 가능성", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/197189", "cost": 517000, "address": "大分県別府市大字鉄輪字鹿ノ首26-69"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "유모토 미요시", "q": "別府旅館 湯元美吉", "type": "숙소", "area": "벳푸", "fee": "4인 ¥30,800~57,200 (약 26.2~48.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "와실 10조 1~4명, 화양실 1~5명", "tip": "노천·내탕 6곳 모두 무료 대절(객실 탕 없음) / 설비: 전자레인지·냉장고 검증 불가", "memo": "설비 확인 필요 숙박 전용. 장점: 숙박 전용 4인 요금이 저렴하고 대절탕이 6곳; 마실 수 있을 정도의 온천수로 알려진 곳. 확인할 점: 방에 딸린 탕은 없음; 전자레인지 유무를 문의해야 함; 3세 이하 숙박 불가(우리 가족은 해당 없음)", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/109392", "cost": 262000, "address": "大分県別府市鉄輪上6組"}, "why": "숙박 전용 숙소 후보"}, {"what": "place", "do": "add", "id": "", "set": {"name": "입탕 가시마 요코소", "q": "入湯貸間 陽光荘", "type": "숙소", "area": "벳푸", "fee": "4인 ¥17,600 (약 15만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "dur": "1박", "needRes": true, "kids": "본관 화실 2~5명, 별관 화실 2~8명", "tip": "별관 암반탕·노천탕을 가족탕으로 이용(요금 미기재) / 설비: 본관 일부 객실 지옥찜 자취, 별관 취사장(냉장고·가스레인지 무료). 전자레인지 미기재", "memo": "주방형 숙박 전용. 장점: 1인 ¥4,400 (약 3.7만원)으로 가장 저렴; 숙소 안에서 온천 증기로 지옥찜을 직접 해 먹는 체험. 확인할 점: 오래된 탕치 숙소라 시설이 간소함; 가족탕 요금과 화장실 형태는 검증 불가", "url": "https://hotel.travel.rakuten.co.jp/hotelinfo/plan/136978", "cost": 150000, "address": "大分県別府市井田3組"}, "why": "숙박 전용 숙소 후보"}]}
}, {
 id:'fk2027-places3',
 title:'후쿠오카 장소 카드 업데이트 — 숙소 요금 표기 기준 통일',
 items:['숙소 카드 요금을 "¥금액 (약 ○만원)"으로 통일(100엔=850원)','아이 요금이 애매하면 어른 요금으로 잡고 "아이 요금 확인 필요" 표시','예상 비용 칸도 같은 환율로 다시 계산','A안 숙소 선택, 일정, 예약은 바꾸지 않습니다'],
 match:t=>/후쿠오카|유후인|福岡/.test((t.dest||'')+' '+(t.name||''))&&(t.patches||{})['fk2027-v1'],
 review:{"answer": "후쿠오카 숙소 카드의 요금 표기를 한 기준으로 맞춥니다. 확인된 요금은 그대로 쓰고, 아이 요금이 애매한 곳은 어른 요금으로 잡은 뒤 \"아이 요금 확인 필요\"를 붙였습니다. 표기는 \"¥금액 (약 ○만원)\", 환산은 100엔=850원입니다. 예상 비용 칸도 같은 환율로 다시 계산했습니다. 영상 속 6곳은 아이를 어른의 70%로 잡던 추정 대신 어른 4명 기준으로 바꿨습니다. 아직 반영하지 않은 업데이트(장소 카드 1·2차)의 숙소는 이 목록에 안 나오며, 그쪽 내용도 같은 기준으로 고쳐 두었습니다. A안 숙소 선택, 일정, 예약은 바꾸지 않습니다.", "changes": [{"what": "place", "do": "edit", "id": "0qisoqc4ic", "set": {"fee": "트윈 1실 10/16(토) ¥37,233 (약 31.6만원), 10/18(월) ¥33,229 (약 28.2만원), 3박 ¥101,289 (약 86.1만원). 아이 동반 조건·요금 확인 필요. 2026-12-15 Booking 조회", "cost": 316480}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "57mjy8c4ht", "set": {"fee": "트윈 1실(아이 2명 무료로 표시) 10/16(토) ¥38,000 (약 32.3만원), 10/18(월) ¥23,800 (약 20.2만원), 3박 ¥85,600 (약 72.8만원). 초등생 침대 공유 조건 확인 필요. 2026-12-15 Booking 조회", "cost": 323000}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "58i848c4ij", "set": {"fee": "트윈 1실(아이 2명 무료로 표시) 10/16(토) ¥56,100 (약 47.7만원), 10/18(월) ¥25,918 (약 22만원), 3박 ¥121,288 (약 103.1만원). 초등생 침대 공유 조건 확인 필요. 2026-12-15 Booking 조회", "cost": 476850}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "ghaiiuc4i1", "set": {"fee": "트윈 1실(아이 2명 무료로 표시) 10/16(토) ¥50,400 (약 42.8만원), 10/18(월) ¥19,600 (약 16.7만원), 3박 ¥83,160 (약 70.7만원). 초등생 침대 공유 조건 확인 필요. 2026-12-15 Booking 조회", "cost": 428400}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "kh8oc0c4is", "set": {"fee": "트윈 1실(아이 2명 무료로 표시) 10/16(토) ¥59,801 (약 50.8만원), 10/18(월) ¥26,001 (약 22.1만원), 3박 ¥105,300 (약 89.5만원). 초등생 침대 공유 조건 확인 필요. 2026-12-15 Booking 조회", "cost": 508308}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "s65tqri6h6h8", "set": {"fee": "10/18(월) 2실 ¥63,256 (약 53.8만원). 10/16(토)은 Booking 판매 없음. 한 방 최대 3인으로 조회됨(정원 4명 트윈 정보와 달라 공식 확인 필요). 아이 요금 확인 필요. 2026-12-15 조회", "cost": 537676}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "adghfrc4e7", "set": {"fee": "10/16(토)·10/17(일) 4인 1실 ¥39,950 (약 34만원), 조식 포함. 4인 1실 타입과 아이 요금 확인 필요. 2026-12-15 조회", "cost": 339575}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "ijl1mgc4er", "set": {"fee": "4인 10/17(일) ¥45,800 (약 38.9만원), 10/16(토) ¥54,600 (약 46.4만원), 식사 없음. 아이 요금 확인 필요. 2026-12-15 조회", "cost": 389300}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "l3lfahc4eh", "set": {"fee": "4인 10/17(일) ¥48,600 (약 41.3만원), 10/16(토) ¥61,200 (약 52만원), 식사 없음. 아이 요금 확인 필요. 2026-12-15 조회", "cost": 413100}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "s0sc0xtqaxku", "set": {"fee": "4인 1실 10/17(일) ¥32,400 (약 27.5만원), 욕실·화장실 없는 방, 욕실 있는 301호 ¥43,200 (약 36.7만원). 10/16(토) ¥43,200 (약 36.7만원). 아이 요금 확인 필요. 2026-12-15 조회", "cost": 275400}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "s14r6gujaxku", "set": {"fee": "4인 별관 ¥30,400 (약 25.8만원), 추정(2027-01-16 토요일 기준, 초등생은 어른의 70%로 반영된 요금). 2027년 10월은 아직 미판매. 2026-12-15 조회", "cost": 258400}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "p64jl02xyjf", "set": {"fee": "3박 약 75만원(AI 일정 추정치, 엔화 요금 미확인). 요금과 4인 1실 정원 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "po413tgxyj8", "set": {"fee": "2027년 4~11월 宙館 4인 1실, 어른 1인 ¥21,100~37,300(뷔페 2식) → 어른 4명 기준 ¥84,400~149,200 (약 71.7~126.8만원). 아이 요금 확인 필요(예약 화면). 입탕세 어른 1인 250엔 별도", "cost": 717400}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "pyqmp3dxyj8", "set": {"fee": "2명 1박 2식 ¥50,600부터(자란 표시가) → 어른 4명 기준 ¥101,200 (약 86만원)부터. 아이 요금 확인 필요(초등 2명 포함 시 약 8.6만~9.5만엔 추정)", "cost": 860200}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "s06ixiyjh6h8", "set": {"fee": "2식 포함 어른 1인 ¥26,730~29,700(2인 1실, 2026년 조회) → 어른 4명 기준 ¥106,920~118,800 (약 90.9~101만원). 아이 요금 확인 필요", "cost": 908820}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "id": "j8f0vgc4dx", "set": {"fee": "4인 ¥24,000~34,000 (약 20.4~28.9만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요", "cost": 204000}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유후인 클럽", "id": "", "set": {"fee": "자란 2명 ¥21,000부터 → 어른 4명 기준 ¥42,000 (약 35.7만원)부터. 아이 요금 확인 필요, 4인 1실 가능 여부 문의 필요. 영상: 성인 2명 약 16만 원부터(조식 포함, 평일)", "cost": 357000}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "누루카와 온천", "id": "", "set": {"fee": "자란 2명 ¥20,500부터 → 어른 4명 기준 ¥41,000 (약 34.9만원)부터. 아이 요금 확인 필요, 11~12조 방 4인 가능 여부 문의 필요. 영상: 성인 2명 약 26만 원부터(조식 포함, 평일)", "cost": 348500}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "유후인테이", "id": "", "set": {"fee": "자란 2명 ¥44,000부터 → 어른 4명 기준 ¥88,000 (약 74.8만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 41만 원부터(2식 포함, 평일)", "cost": 748000}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "유후노 오야도 호타루", "id": "", "set": {"fee": "자란 2명 ¥41,800부터 → 어른 4명 기준 ¥83,600 (약 71.1만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 42만 원부터(2식 포함, 평일)", "cost": 710600}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "칸푸테이", "id": "", "set": {"fee": "자란 2명 ¥55,200부터 → 어른 4명 기준 ¥110,400 (약 93.8만원)부터. 아이 요금 확인 필요, 4인 정원 문의 필요. 영상: 성인 2명 약 68만 원(2식 포함, 평일)", "cost": 938400}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "카이 유후인", "id": "", "set": {"fee": "자란 2명 ¥59,070부터 → 어른 4명 기준 ¥118,140 (약 100.4만원)부터. 아이 요금 확인 필요, 화실 정원 3명이라 4인이면 2실이 필요할 수 있음. 영상: 성인 2명 약 68만 원부터(2식 포함, 평일)", "cost": 1004190}, "why": "요금 표기 기준 통일(어른 4명 기준)"}, {"what": "place", "do": "edit", "findName": "하코부네", "id": "", "set": {"fee": "4인 ¥36,000~52,000 (약 30.6~44.2만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "Rakuten STAY VILLA 유후인 D타입", "id": "", "set": {"fee": "4인 ¥51,030부터 (약 43.4만원), 잇큐 표시가로 객실·인원 기준 불명확, 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유후인 버스 사토야마 사후", "id": "", "set": {"fee": "4인 숙박 전용 요금 검증 불가(사이트에 표시 없음). 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "다이키치 료칸 하자마", "id": "", "set": {"fee": "4인 ¥24,800~36,800 (약 21.1~31.3만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "쇼세이노 야도 신안", "id": "", "set": {"fee": "4인 ¥52,800~60,608 (약 44.9~51.5만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유후인 쓰카노마", "id": "", "set": {"fee": "4인 ¥56,000~62,000 (약 47.6~52.7만원), 추정: 4명 요금 미표시, 2명 이용 1인 요금×4, 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유후인 하나레노야도 유카즈키", "id": "", "set": {"fee": "4인 ¥56,000~76,000 (약 47.6~64.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유후인 료칸 유후모미지", "id": "", "set": {"fee": "4인 ¥68,000~76,000 (약 57.8~64.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "벳푸 산와이즈미 (雅·桜동)", "id": "", "set": {"fee": "4인 ¥60,800~100,600 (약 51.7~85.5만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "유모토 미요시", "id": "", "set": {"fee": "4인 ¥30,800~57,200 (약 26.2~48.6만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}, {"what": "place", "do": "edit", "findName": "입탕 가시마 요코소", "id": "", "set": {"fee": "4인 ¥17,600 (약 15만원), 성인 4명 요금(사이트 표시), 아이 요금 확인 필요"}, "why": "요금 표기 기준 통일"}]}
}]);
})();
