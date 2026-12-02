/**
 * CASPER — Service record (version history) + quiet legal footer (casper-info.js)
 * Adds a one-line footer at the bottom of the back control deck and small notice sheets.
 */
(function (global) {
  'use strict';
  var HOLDER = 'Wadakiz!';
  var YEAR = '2026';
  var CHANGELOG = [
    { version: '2.1.3', date: '2026-12-02', title: 'CASPER 오리지널 칼리버 7종',
      notes: ['NO.1~NO.8 전 7개 시계의 앞면 디테일과 뒷면 케이스백을 CASPER 고유의 칼리버 디자인(CAL. C01~C08)으로 정교하게 완성했습니다.', 'NO.1 ALGEBRA는 샴페인 티타늄 방사형 선버스트 대칭 트윈 브릿지와 라운드 빅데이트·매끈한 파워리저브 호로 다듬었습니다.', 'NO.4 DELTA는 매끈한 고광택 2단 베젤 안쪽에서 회전하는 수학 로그 슬라이드 룰(Δ·60)과 6시 수직 날짜창, 건메탈 Δ 스켈레톤 로터를 갖췄습니다.', 'NO.7 GEOMETRY는 1시 부채꼴 레드 파워리저브와 12·3·9 지오메트릭 타이포로, NO.8 HARMONIC은 열처리 로열 블루 리프(Feuille) 핸즈와 방사형 새틴 브론즈 케이스백으로 새로 단장했습니다.'] },
    { version: '2.1.2', date: '2026-12-02', title: '더 가볍고 부드럽게',
      notes: ['시계와 케이스백이 움직일 때마다 그림자 전체를 새로 그리던 것을 고쳐, 스탠바이와 대기 화면이 훨씬 가벼워졌습니다. 특히 NO.5·NO.7에서 차이가 큽니다.', '멈춰 있는 시계를 매 순간 다시 그리던 것을 없앴습니다.', '화면이 나타나고 사라질 때 유리 판이 맑았다가 툭 뿌옇게 바뀌던 것을 고쳐, 흐림이 함께 스르륵 차오릅니다.', '설정을 처음 열 때 멈칫하던 것을 줄였습니다.', '폰에서 버튼을 누를 때 커졌다 작아졌다 하며 덜컥거리던 것을 고쳤습니다.', '설정 화면에서 작은 알림 점이 끝없이 깜빡이며 화면 전체를 다시 그리던 것을 몇 번만 깜빡이게 했습니다.'] },
    { version: '2.1.1', date: '2026-12-02', title: '더 단정한 설정과 음악창',
      notes: ['음악창에 CASPER 음원 칸이 생겼습니다. 정지·이전·재생·다음, 진행 막대, 음량, 곡 목록이 있고 음원이 들어오면 바로 쓸 수 있습니다.', '스탠바이에 들어가면 위쪽 무음·전체 화면·시계 모드 스위치가 차례로 아래 설정 버튼 안으로 들어가고, 나오면 차례로 제자리로 돌아갑니다. 설정 버튼을 누르면 펼쳐집니다.', '스탠바이 왼쪽 버튼이 다시 대기 화면으로 돌아가기 모양이 됐습니다. 누르면 지금까지 시간을 보관합니다.', '스탠바이에서도 왼쪽 위에 지금 찬 시계 이름이 보입니다.', '위쪽 무음·전체 화면·시계 모드 스위치를 다른 버튼들과 같은 유리 모양으로 바꿨습니다. 켜면 짙은 색으로 바뀝니다.', '음악창 맨 위에 지금 재생 중인 소리를 보여 주고, 겹치던 문구와 버튼을 정리했습니다. 닫힐 때도 부드럽게 사라집니다.', '설정의 포모도로 프리셋을 누르면 그 아래에 집중·휴식 시간을 고치는 칸이 펼쳐집니다. ± 버튼은 꾹 누르면 계속 바뀌고, 숫자를 누르면 직접 적을 수 있습니다.', '종료 알림음은 고르면 바로 들려줍니다. 미리 듣기 버튼과 단발 차임은 없앴습니다.', '기록 탭 이름이 금고가 됐습니다. 오늘의 순공 시간에 하루 흐름, 시작 시간·가장 긴 집중·마지막 기록, 과목별 시간이 함께 보이고, 이번주 순공 시간에서 오늘 칸이 표시됩니다. 맨 위에는 누적 보관 시간이 한 줄로 보입니다.'] },
    { version: '2.1.0', date: '2026-12-01', title: 'NO.4 DELTA',
      notes: ['NO.4 DELTA 시계가 생겼습니다. 2시 버튼으로 시작·정지, 4시 버튼으로 리셋하고, 베젤을 돌려 슬라이드 룰을 쓸 수 있습니다.', 'NO.5 ELLIPSE를 더 정교하게 다시 그렸습니다.', 'NO.8 HARMONIC의 모양을 조금 다듬었습니다.'] },
    { version: '2.0.2', date: '2026-11-30', title: '설정이 더 빨리',
      notes: ['설정 버튼을 누르면 더 빨리 뒤집힙니다.', '설정이 뒤집히는 동안 뒷면 톱니를 잠시 멈춰 화면이 덜 끊깁니다.', '완성한 시계가 많아도 앱이 가볍게 켜집니다. 작업대 시계는 공방 탭을 열 때 하나씩 그립니다.'] },
    { version: '2.0.1', date: '2026-11-30', title: '더 부드러운 첫 설정',
      notes: ['앱을 켠 뒤 처음 설정을 열거나 탭을 바꿀 때 멈칫하던 것을 줄였습니다. 프롤로그가 흐르는 동안 미리 준비해 둡니다.', '프롤로그가 끝나면 저절로 메인 화면으로 넘어갑니다. 화면을 누르면 더 빨리 넘어갑니다.'] },
    { version: '2.0.0', date: '2026-11-30', title: 'CASPER 2',
      notes: ['NO.8 HARMONIC 시계가 생겼습니다. 미니트 리피터와 조용한 원심 조속기, 종료 알림음에 리피터가 추가됐습니다.', '정지해서 보관되었다는 알림 오른쪽에 이어 하기가 생겼습니다. 실수로 멈췄다면 눌러서 보관을 되돌리고 멈춘 자리부터 다시 집중할 수 있습니다.', '약관에서 더 이상 쓰지 않는 YouTube 안내를 뺐습니다.'] },
    { version: '1.10.4', date: '2026-11-30', title: '정지하면 자동 보관',
      notes: ['스탠바이에서 정지하면 묻지 않고 지금까지의 시간을 바로 보관합니다. 위쪽에 보관되었다는 알림이 잠깐 뜹니다.', '스탠바이 왼쪽 버튼이 정지 모양(■)으로 바뀌었습니다.', '기록 탭의 최근 세션 로그마다 저장한 날짜와 시각이 함께 적힙니다.'] },
    { version: '1.10.3', date: '2026-11-30', title: '알림창 타이머와 CASPER 음원',
      notes: ['안드로이드 앱에서 타이머가 도는 중에 앱을 나가면 알림창에 남은 시간이 줄어드는 알림이 뜹니다. 끝나면 제때 알려 드립니다.', 'YouTube Music 연동을 없앴습니다. 소리는 화이트 노이즈와 CASPER가 직접 만든 음원만 씁니다.'] },
    { version: '1.10.2', date: '2026-11-30', title: '프롤로그 시작하기',
      notes: ['프롤로그가 끝나도 저절로 넘어가지 않습니다. 아래 시작하기를 누르면 들어갑니다. 화면을 누르면 다음 단락으로 넘어갑니다.'] },
    { version: '1.10.1', date: '2026-11-30', title: '프롤로그 하나로',
      notes: ['첫 기록 뒤에 뜨던 예전 세 장짜리 프롤로그 카드를 없앴습니다. 프롤로그는 앱을 켤 때의 그림 장면 하나입니다.'] },
    { version: '1.10.0', date: '2026-11-30', title: '프롤로그',
      notes: ['앱을 켤 때 나오는 그림 장면의 이름이 프롤로그가 되었습니다.', '프롤로그 다시 읽기를 누르면 그 장면을 처음 이야기 그대로 다시 볼 수 있습니다.', '1.9 동안 작업대 열 칸, 용두 진동, 완성 시계 전시, 지금 시각을 따라가는 작업대 시계, 프롤로그가 더해졌습니다.'] },
    { version: '1.9.11', date: '2026-11-30', title: '작업대 시계가 지금 시각을',
      notes: ['작업대에 놓인 완성 시계들이 모두 지금 시각을 가리키며 함께 움직입니다. 칸을 눌러 크게 볼 때도 마찬가지입니다.'] },
    { version: '1.9.10', date: '2026-11-30', title: '인트로 단락',
      notes: ['인트로 문장이 한 단락씩 차례로 나타났다가 다음 단락에 자리를 내줍니다.'] },
    { version: '1.9.9', date: '2026-11-30', title: '인트로 글자 다듬기',
      notes: ['Intro 글자를 작고 곧게 바꿨습니다.', '문장은 벽의 빈 곳 가운데에 놓이고, 좌우가 빠듯하면 자연스러운 자리에서 두 줄로 나뉩니다.'] },
    { version: '1.9.8', date: '2026-11-30', title: '인트로 그림과 빛',
      notes: ['스탠드 빛이 갓이 향한 방향, 잠든 사람의 머리와 손 쪽으로 떨어집니다.', '얼굴을 한결 부드럽게 다듬고 돋보기는 치웠습니다. 책상 위 종이에 무언가 그려져 있어요.'] },
    { version: '1.9.7', date: '2026-11-30', title: '인트로 그림 다듬기',
      notes: ['세워져 있던 돋보기를 책상 위에 눕혔고, 스탠드 선을 다른 그림과 같은 연필 결로 맞췄습니다.'] },
    { version: '1.9.6', date: '2026-11-30', title: '인트로 스탠드 불빛',
      notes: ['스탠드 불빛을 갓 입구에서만 나오도록 다시 그렸습니다. 갓 위로 번지지 않고, 아래 책상으로 은은하게 떨어집니다.'] },
    { version: '1.9.5', date: '2026-11-30', title: '인트로 다듬기',
      notes: ['인트로 문장이 중간에 끊기지 않고 한 줄에 담깁니다.', '스탠드 전구와 책상 위로 은은한 불빛이 번지고, 천천히 일렁입니다.'] },
    { version: '1.9.4', date: '2026-11-30', title: '인트로',
      notes: ['앱을 켜면 작업대에 엎드려 잠든 그림과 함께 짧은 인트로가 열립니다. 처음에는 이야기 세 줄이, 그다음부터는 그날의 한마디가 나옵니다. 화면을 누르면 바로 공방으로 들어갑니다.'] },
    { version: '1.9.3', date: '2026-11-30', title: '완성된 시계가 작업대에',
      notes: ['작업대에서 시계를 완성하면 그 칸에 실제 시계 앞모습이 놓입니다. 칸을 누르면 더 크게 볼 수 있습니다.'] },
    { version: '1.9.2', date: '2026-11-30', title: '용두 진동',
      notes: ['용두를 돌리면 한 칸마다 짧게 진동합니다. 뽑고 넣을 때는 딸깍, 끝까지 돌리면 묵직하게 울립니다. (안드로이드)'] },
    { version: '1.9.1', date: '2026-11-30', title: '작업대 열 칸',
      notes: ['공방의 시계 목록이 작업대 위 열 개의 칸으로 바뀌었습니다. NO.1에는 황동 자물쇠가 걸려 있고, 다른 시계를 완성할 때마다 자물쇠 핀이 하나씩 맞춰집니다.', '아직 차례가 아닌 칸은 천에 덮여 있다가, 차례가 오면 CASPER가 천을 걷어 줍니다.', '칸마다 있는 i 버튼으로 그 시계의 부품 조립 상태를 바로 볼 수 있습니다.', '칸을 누르면 CASPER의 한마디와 서사, 장착하기가 담긴 유리 시트가 열립니다.'] },
    { version: '1.9.0', date: '2026-11-30', title: '자투리 주머니와 되살리기',
      notes: ['포모도로 프리셋 세 칸을 직접 고쳐 저장하고, 휴식 시간도 따로 맞춥니다. 집중은 60분, 휴식은 30분까지입니다.', '기록이 초 단위로 남습니다. 1분이 안 되는 짧은 집중은 오늘 주머니에 모였다가 1분이 되면 기록으로 옮겨집니다.', '스탠바이에서 나갈 때 보관할지 묻고, 보관하지 않은 시간도 24시간 안에는 기록 탭에서 되살릴 수 있습니다.', '기록 탭 위에 지금까지 보관된 시간이 보입니다. 오랜만에 돌아오면 반겨 드립니다.', '오래된 기록을 정리할 때 초 단위 시간이 사라지던 문제와, 백업을 복원하면 짧은 기록이 1분으로 늘어나던 문제를 고쳤습니다.', 'NO.5 ELLIPSE는 다른 시계처럼 완성한 뒤에 찰 수 있습니다.'] },
    { version: '1.8.5', date: '2026-11-27', title: '시계 모드 전환 다듬기',
      notes: ['시계 모드를 켜고 끌 때 시계가 크게 튀었다가 줄어들던 덜컹거림을 없앴습니다. 시계와 시간이 제자리에서 한 번에 부드럽게 옮겨 갑니다.'] },
    { version: '1.8.4', date: '2026-11-27', title: '전체 화면과 시계 모드',
      notes: ['위쪽에 무음·전체 화면·시계 모드 스위치가 한 줄로 놓입니다.', '데스크 시계는 모드 목록 대신 시계 모드 스위치로 켭니다.', '포모도로 대기 화면에 집중·휴식 시간이 함께 보이고, 눌러서 바로 바꿀 수 있습니다.', '시간 설정이 돌려서 고르는 휠로 바뀌었고, 타이머를 0분까지 내릴 수 있습니다.', '스탠바이에서 모드를 바로 바꾸는 버튼이 생겼습니다.', '모드를 바꿀 때 시곗바늘이 부드럽게 미끄러져 갑니다.'] },
    { version: '1.8.3', date: '2026-11-26', title: '태블릿 가로 화면 수정',
      notes: ['태블릿 가로 화면 스탠바이에서 음악 창을 열면 시계가 위로 밀려 잘리던 문제를 고쳤습니다. 음악 창은 왼쪽 아래, 시계와 시간은 오른쪽에 놓입니다.', '넓은 화면에서 설정을 열 때 케이스백이 가운데로 튀지 않고 시계가 있던 자리에서 그대로 돌아갑니다.'] },
    { version: '1.8.2', date: '2026-11-26', title: '스탠바이 정리',
      notes: ['스탠바이 왼쪽 위 일시정지·음악 버튼을 없앴습니다. 시간 아래 재생·일시정지 버튼 오른쪽에 작은 음악 버튼이 있습니다.'] },
    { version: '1.8.1', date: '2026-11-26', title: '유리 조작부와 아이콘',
      notes: ['스탠바이 화면 시간 아래에 작은 재생·일시정지 버튼이 생겼습니다.', '시작·계속하기 글자 대신 재생·일시정지 아이콘이 보입니다.', '음악 창과 일시정지 화면 조작부를 리퀴드 글래스로 바꿨습니다.', '화이트 노이즈를 켰을 때 버튼이 하얗게 보여 읽기 어렵던 문제를 고쳤습니다.', '케이스백 용두가 앞면보다 크게 보이던 문제를 고쳐 크기와 비율을 맞췄습니다.'] },
    { version: '1.8.0', date: '2026-11-26', title: '케이스백과 유리',
      notes: ['설정을 누르면 시계만 돌아 케이스백이 보이고, 설정 카드는 위에서 살포시 내려옵니다.', '시계마다 실제 무브먼트 구조를 따른 케이스백이 생겼습니다. NO.7은 손으로 감는 수동 무브먼트입니다.', '시계를 옆으로 밀면 케이스백을 구경할 수 있습니다.', '음악 창과 과목 목록을 유리 느낌으로 바꾸고, 과목은 부드럽게 미끄러지며 선택됩니다.', '모드 표시는 스탠바이에서만 나타나고, 설정 화면 아래 빈 공간을 줄였습니다.', '같은 버전 안에서 파일을 바꿔도 예전 화면이 섞여 보이지 않도록 캐시를 고쳤습니다.'] },
    { version: '1.7.3', date: '2026-11-26', title: '큰 화면과 서비스 기록',
      notes: ['세로로 긴 화면과 태블릿에서 시계가 남는 공간을 채우도록 커집니다. 스탠바이 모드도 시계가 가운데에 크게 보입니다.', '설정 화면 맨 아래에 버전 기록과 고지를 작은 한 줄로 넣었습니다.', '시간 옆 빠른 설정 버튼을 차분한 모양으로 바꾸고, 버튼을 누를 때 뜨던 파란 배경을 없앴습니다.', '스탠바이를 켜고 끌 때 오른쪽 위 무음·스탠바이 버튼이 움직이던 문제를 고쳤습니다.', '태블릿 스탠바이에서 가로·세로를 돌려도 시계 크기가 같고, 가로 화면에서는 시간이 시계 옆에 놓입니다.', '스탠바이에서 위쪽 음악 버튼과 겹치던 아래쪽 "YouTube Music 열기" 버튼을 없앴습니다. 음악 창을 열어도 시계와 시간이 가려지지 않습니다.', '스탠바이를 켜고 끌 때 시계와 시간이 툭 튀지 않고 부드럽게 제자리로 옮겨 갑니다.', '타이머를 시작하면 집중 화면(스탠바이 화면)으로 바로 바뀝니다. 웹에서는 전체 화면으로 바꾸지 않습니다.', '사운드 탭의 믹서를 "화이트 노이즈 설정"으로 바꾸고, 타이머가 돌아가는 동안에만 재생되게 했습니다. 집중 화면의 음악 창에서도 바로 조절할 수 있습니다.', '음악 창에 지금 재생 중인 곡 제목이 나옵니다.', '시계 아래 안내를 "옵시디언 기판 획득까지 5분"처럼 다음 부품 이름과 남은 시간으로 바꿨습니다.', '설정을 누르면 시계가 3D로 돌아 케이스백이 보이고, 설정 카드가 유리처럼 그 위에 떠오릅니다. 케이스백 무브먼트는 앞면 시계와 함께 움직입니다.', '설정 버튼을 무브먼트 톱니 모양으로 바꾸고, 누르면 옅은 금색으로 바뀝니다. 과목 버튼은 작아지고 목록이 버튼 아래로 펼쳐집니다.', '음악 창을 곡 제목, 볼륨, 화이트 노이즈 버튼 3개로 단순하게 정리했습니다.', '공방 문구를 "옵시디언 기판 조립하기"처럼 짧게 바꾸고, 칼리버 목록을 다시 정리했습니다.', '안드로이드 앱(APK)으로도 설치할 수 있습니다.'] },
    { version: '1.7.2', date: '2026-11-25', title: '첫 실행 안정화',
      notes: ['처음 열 때 화면이 저절로 새로고침되던 문제를 고쳤습니다.', '온보딩은 버튼을 눌렀을 때만 본 것으로 기록합니다.'] },
    { version: '1.7.1', date: '2026-11-25', title: '업데이트와 표시 정리',
      notes: ['새 버전이 적용되지 않던 캐시 문제를 고치고 "새 버전이 준비됐어요" 안내를 넣었습니다.', '프롤로그 다시 읽기, 설계 중인 시계 표시, 예시 응원 표시를 손봤습니다.'] },
    { version: '1.7.0', date: '2026-11-25', title: '100시간의 공방',
      notes: ['중단해도 집중한 시간이 사라지지 않고 보관됩니다.', '시계 10개를 100시간에 걸쳐 조립하는 구조로 바뀌었습니다.', '온보딩, 프롤로그, 부품마다의 서사, 에필로그가 생겼습니다.', '설치 아이콘, 오프라인 실행, 완료 알림, 완주자의 한 줄 응원을 더했습니다.'] },
    { version: '1.6 이전', date: '', title: '첫 공방',
      notes: ['기계식 시계 타이머의 시작. 뽀모도로, 카운트다운, 데스크 시계와 첫 시계들.'] }
  ];
  var PAGES = {
    terms: ['약관', [
      ['저작권', 'CASPER의 디자인, 시계 그래픽, 서사 문구와 코드는 ' + HOLDER + '에게 저작권이 있습니다. 허락 없이 복제하거나 배포할 수 없습니다.'],
      ['보증의 한계', 'CASPER는 있는 그대로 제공됩니다. 알림이 늦거나 기록이 사라져 생긴 손해에 대해서는 책임지지 않습니다.']
    ]],
    privacy: ['개인정보', [
      ['기록은 이 기기에만 보관됩니다', '공부 기록과 설정은 이 기기 안에만 저장되고 개발자에게 전송되지 않습니다. 앱을 지우거나 데이터를 삭제하면 사라질 수 있으니 "백업 내보내기"로 보관하세요.'],
      ['한 줄 응원', '응원 제출은 Google 설문지로 연결되며, 제출한 문장은 검토 후 다른 사용자에게 익명으로 보일 수 있습니다.']
    ]],
    medical: ['의료 고지', [
      ['의료기기가 아닙니다', 'CASPER는 집중을 돕는 타이머입니다. ADHD를 비롯한 어떤 질환의 진단, 치료, 예방을 위한 의료기기나 의료 서비스가 아닙니다. 치료가 필요하면 전문의와 상담하세요.']
    ]]
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function stamp(label, old) {
    return '<div class="cx-stamp' + (old ? ' is-old' : '') + '" aria-hidden="true"><b>SERVICED</b><span>' + esc(label) + '</span></div>';
  }

  var overlay, lastFocus;
  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    overlay.innerHTML = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  function open(html, label) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'cx-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay || (e.target.closest && e.target.closest('.cx-close'))) close();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay && !overlay.hidden) { e.stopPropagation(); close(); }
      }, true);
      document.body.appendChild(overlay);
    }
    lastFocus = document.activeElement;
    overlay.setAttribute('aria-label', label);
    overlay.innerHTML = html;
    overlay.hidden = false;
  }
  function sheet(title, eyebrow, body) {
    return '<div class="cx-sheet cx-record"><button type="button" class="cx-close" aria-label="닫기">✕</button>' +
      '<div class="cx-title">' + esc(eyebrow) + '</div><h3 class="cx-h">' + esc(title) + '</h3>' + body + '</div>';
  }

  function openRecord() {
    var rows = CHANGELOG.map(function (c, i) {
      var tag = c.version.replace(/\.0$/, '') + (c.build ? ' · ' + c.build : '');
      return '<div class="cx-entry' + (i ? ' is-old' : '') + '"><div>' +
        '<div class="cx-entry-meta"><strong>v' + esc(tag) + '</strong>' + esc(c.date) + '</div>' +
        '<div class="cx-entry-title">' + esc(c.title) + '</div>' +
        '<ul>' + c.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
        '</div>' + stamp(c.version.replace(/\.0$/, '').replace(' 이전', '↓'), i > 0) + '</div>';
    }).join('');
    open(sheet('서비스 기록', 'Service Record · CASPER', rows), '서비스 기록');
  }

  function openPage(key) {
    var pg = PAGES[key];
    if (!pg) return;
    var body = pg[1].map(function (c) {
      return '<div class="cx-entry is-plain"><div><div class="cx-entry-title">' + esc(c[0]) + '</div><p class="cx-p">' + esc(c[1]) + '</p></div></div>';
    }).join('') + '<p class="cx-fine">© ' + YEAR + ' ' + esc(HOLDER) + '. All rights reserved.</p>';
    open(sheet(pg[0], 'CASPER · Notice', body), pg[0]);
  }

  function mount() {
    var host = document.querySelector('.back-deck-scroll');
    if (!host || host.querySelector('.cx-footer')) return;
    var f = document.createElement('footer');
    f.className = 'cx-footer';
    f.innerHTML =
      '<button type="button" data-cx="record">v' + esc(String(global.CASPER_VERSION || CHANGELOG[0].version).replace(/\.0$/, '')) + '</button><i>·</i>' +
      '<button type="button" data-cx="terms">약관</button><i>·</i>' +
      '<button type="button" data-cx="privacy">개인정보</button><i>·</i>' +
      '<button type="button" data-cx="medical">의료 고지</button><i>·</i>' +
      '<span>© ' + YEAR + ' ' + esc(HOLDER) + '</span>';
    host.appendChild(f);
  }

  var api = { CHANGELOG: CHANGELOG, PAGES: PAGES, HOLDER: HOLDER, YEAR: YEAR };
  global.CasperInfo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-cx]') : null;
    if (!t) return;
    ev.preventDefault();
    ev.stopPropagation();
    var k = t.getAttribute('data-cx');
    if (k === 'record') openRecord(); else openPage(k);
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})(typeof window !== 'undefined' ? window : globalThis);
