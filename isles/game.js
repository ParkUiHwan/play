import { mountShell, buzz } from '../shared/core.js';

// ============================================================
// 규칙 (섬 도시 전략): 건물을 올려 자원을 모으고, 병사를 훈련해 이웃 섬을 차지한다.
// 병사 상성: 방패병 > 활공병 > 투석병 > 방패병. 전투는 정해진 식으로만 풀린다(주사위 없음).
// 이름은 아래 상수 한 곳만 고치면 된다.
// ============================================================
const GAME_NAME = 'Islemora';
const ID = 'isles';

const STR = {
  ko: {
    subtitle: '섬을 키우고 바다를 차지해요',
    how: '건물을 올리고 병사를 모아 이웃 섬을 차지하세요. 방패는 활공을, 활공은 투석을, 투석은 방패를 이겨요. 섬 8개를 모두 차지하면 더 센 바다가 열려요.',
    start: '출항하기', gameOver: '지금 섬의 힘', again: '이어 하기',
    score: '섬 힘', challenge: '내 섬을 넘어 볼래요?', shareText: '{game} 섬 힘 {score}! 이 점수 넘을 수 있어요?',
    m_build: '건물 {n}번 올리기', m_conquer: '섬 {n}개 차지하기',
    tabCity: '섬', tabArmy: '병력', tabSea: '바다', tabMenu: '진행',
    r0: '목재', r1: '석재', r2: '수정',
    b_hall: '섬 회관', b_lumber: '벌목장', b_quarry: '채석장', b_mine: '수정 광산', b_wh: '창고', b_barracks: '병영', b_harbor: '항구', b_wall: '성벽',
    e_hall: '건물 최대 Lv {n} · 건설 {p}% 빠름', e_prod: '초당 {r} {n}', e_wh: '자원 {n}까지 보관', e_barracks: '병사 {n}명까지 · 훈련 {p}% 빠름',
    e_harbor: '배 {n}척까지 · 항해 {p}% 빠름', e_wall: '습격 방어 +{n}%',
    build: '짓기', upgrade: '올리기', lv: 'Lv {n}', maxLv: '최고 레벨이에요', needHall: '섬 회관 Lv {n}이 필요해요', queueFull: '건설 칸이 가득 찼어요', lack: '자원이 모자라요',
    resFull: '창고 가득', building: '짓는 중', empty: '빈 터', close: '닫기', speedUp: '15분 단축', free: '비었어요',
    u0: '방패병', u1: '투석병', u2: '활공병', ship: '배', train: '훈련', trainShip: '건조',
    uHint0: '활공병에 강해요', uHint1: '방패병에 강해요', uHint2: '투석병에 강해요',
    housing: '병영 정원 {a}/{b}', ships: '배 {a}/{b}', needBarracks: '병영을 먼저 지어요', needHarbor: '항구를 먼저 지어요', full: '정원이 가득 찼어요',
    training: '훈련 중', idle: '대기',
    sea: '바다', yours: '내 섬', enemy: '적 섬', tier: '{n}단계', wall: '성벽 Lv {n}', loot: '약탈품', travel: '항해 {t}',
    auto: '자동 편성', sail: '출항', needShips: '배 {n}척 필요', noTroops: '병사를 고르세요', sailing: '이미 가는 중이에요', fleetBack: '돌아오는 중',
    vEasy: '여유로워요', vClose: '아슬아슬해요', vRisky: '위험해요', owned: '이미 내 섬이에요', produce: '초당 {r} {n}',
    victory: '승리!', defeat: '패배', round: '{n}라운드', youSide: '우리', foeSide: '상대', lost: '잃은 병사 {n}', conqueredMsg: '{name} 차지!',
    raidWarn: '습격 경보! {t} 뒤 도착', raidHeld: '습격을 막았어요', raidLost: '자원을 조금 빼앗겼어요', raidName: '바다 도적', ok: '확인',
    away: '자리를 비운 동안', awayFor: '{t} 동안', cont: '계속', gained: '모은 자원', builtDone: '다 지은 건물', trainedDone: '훈련 끝난 병사', battlesDone: '전투 결과', nothing: '조용했어요',
    menu: '메뉴', daily: '오늘의 바다', dailyDesc: '모두 같은 바다에서 10일 안에 가장 강한 섬을 만들어요', dayN: '{n}일째 / 10', dailyEnd: '10일이 끝났어요', dailyLeft: '남은 시간',
    play: '시작', resume: '이어 하기', mySea: '내 바다로', newGame: '새로 시작', confirmNew: '저장된 진행이 모두 사라져요. 정말 새로 시작할까요?', yes: '네', no: '아니요',
    endSession: '이번 세션 끝내기', done: '끝났어요', conqueredN: '차지한 섬 {n}개', power: '섬 힘 {n}', finish: '결과 보기', dailyDone: '오늘의 바다 끝!',
    sec: '초', min: '분', hr: '시간', built: '{b} Lv {n} 완성!', tapPlot: '빈 터를 눌러 건물을 지어요', enemyTr: '적 병력',
    seaN: '{n}번째 바다', seaDone: '{n}번째 바다 평정!', seaDoneDesc: '모든 섬을 차지했어요. 다음 바다에는 더 센 섬 8개가 있어요. 지금 수입은 그대로 이어져요.', nextSea: '새 바다로', later: '나중에', seaNow: '새 바다에 왔어요! {n}번째 바다',
    evChip: '바다 소식', evGive: '드릴 것', evGet: '받을 것', evSend: '보낼 병사', evYes: '좋아요', evNo: '다음에',
    ev_trade: '떠돌이 상선', ev_trade_d: '자원을 바꿔 가요. 값은 정해져 있어요.',
    ev_rescue: '조난선 구조', ev_rescue_d: '병사를 보내 도우면 5분 동안 모든 생산이 1.5배예요. 병사는 끝나면 돌아와요.',
    ev_beacon: '등대지기', ev_beacon_d: '자원을 내면 다음 습격 방어가 25% 올라요.',
    evBuff: '생산 ×{m} · {t}', evGuard: '다음 습격 방어 +25%', evBack: '병사가 돌아왔어요', evNeed: '모자라요',
    mascot: '동실', outfit: '동실 옷장', outfitHint: '업적을 채우면 새 모자가 열려요', outfitOn: '입는 중', outfitLock: '잠김',
    o_isle: '섬 모자', o_cap: '선원 모자', o_crown: '파도 왕관', o_scarf: '붉은 목도리', o_shell: '조개 투구', o_star: '별빛 핀',
    ach: '업적', achN: '업적 {a}/{b}', achNew: '업적! {name}',
    a_build1: '첫 건물', a_build10: '건축가', a_allb: '섬 전체 개발', a_hall8: '회관 최고 레벨', a_isle1: '첫 섬 차지', a_isle4: '섬 네 개째', a_sea1: '첫 바다 평정', a_sea3: '세 바다 평정', a_raid3: '든든한 방벽', a_pow1k: '섬 힘 1000', a_pow5k: '섬 힘 5000', a_ev3: '바다 단골',
    ad_build1: '건물을 한 번 완성해요', ad_build10: '건물을 10번 올려요', ad_allb: '여덟 건물을 모두 지어요', ad_hall8: '섬 회관을 Lv 8까지 올려요', ad_isle1: '이웃 섬을 하나 차지해요', ad_isle4: '섬을 4개 차지해요', ad_sea1: '첫 바다의 섬을 모두 차지해요', ad_sea3: '세 번째 바다까지 가요', ad_raid3: '습격을 3번 막아요', ad_pow1k: '섬 힘 1000을 넘겨요', ad_pow5k: '섬 힘 5000을 넘겨요', ad_ev3: '바다 소식에 3번 답해요',
    ev_feast: '풍어제', ev_feast_d: '자원을 내고 잔치를 열면 8분 동안 모든 생산이 1.3배예요.',
    a_daily: '오늘의 바다 완주', ad_daily: '오늘의 바다 10일을 끝까지 해요',
    ev_chart: '지도 장수', ev_chart_d: '자원을 내면 다음 습격이 8분 늦게 와요. 그동안 준비해요.',
    ev_drill: '떠돌이 교관', ev_drill_d: '자원을 내면 병사를 공짜로 가르쳐 줘요. 병영 자리가 있어야 해요.',
    evDelay: '습격 +8분', evFeast: '생산 ×1.3', evDelayed: '습격이 늦춰졌어요', evDrilled: '병사가 늘었어요',
    moodWait: '쉬는 중', moodWorry: '습격이 와요!',
  },
  en: {
    subtitle: 'Grow your isle. Rule the sea.',
    how: 'Build up your isle, train troops, and take over nearby isles. Bulwark beats glider, glider beats slinger, and slinger beats bulwark. Capture all 8 isles to unlock a tougher sea.',
    start: 'Set sail', gameOver: 'Isle power', again: 'Continue',
    score: 'Power', challenge: 'Can you build a better isle?', shareText: 'My {game} isle hit {score} power! Can you top it?',
    m_build: 'Upgrade {n} buildings', m_conquer: 'Conquer {n} isles',
    tabCity: 'Isle', tabArmy: 'Army', tabSea: 'Sea', tabMenu: 'Progress',
    r0: 'Timber', r1: 'Stone', r2: 'Crystal',
    b_hall: 'Town Hall', b_lumber: 'Lumber Mill', b_quarry: 'Quarry', b_mine: 'Crystal Mine', b_wh: 'Warehouse', b_barracks: 'Barracks', b_harbor: 'Harbor', b_wall: 'Wall',
    e_hall: 'Max building Lv {n} · build {p}% faster', e_prod: '{r} {n}/s', e_wh: 'Storage {n}', e_barracks: 'Up to {n} troops · train {p}% faster',
    e_harbor: 'Up to {n} ships · sail {p}% faster', e_wall: 'Raid defense +{n}%',
    build: 'Build', upgrade: 'Upgrade', lv: 'Lv {n}', maxLv: 'Max level', needHall: 'Needs Town Hall Lv {n}', queueFull: 'Build queue is full', lack: 'Not enough resources',
    resFull: 'Storage full', building: 'Building', empty: 'Empty plot', close: 'Close', speedUp: 'Skip 15 min', free: 'Free',
    u0: 'Bulwark', u1: 'Slinger', u2: 'Glider', ship: 'Ship', train: 'Train', trainShip: 'Build',
    uHint0: 'Strong vs Glider', uHint1: 'Strong vs Bulwark', uHint2: 'Strong vs Slinger',
    housing: 'Barracks {a}/{b}', ships: 'Ships {a}/{b}', needBarracks: 'Build barracks first', needHarbor: 'Build a harbor first', full: 'Barracks is full',
    training: 'Training', idle: 'Idle',
    sea: 'Sea', yours: 'Yours', enemy: 'Rival isle', tier: 'Tier {n}', wall: 'Wall Lv {n}', loot: 'Loot', travel: 'Sail {t}',
    auto: 'Auto pick', sail: 'Set sail', needShips: 'Needs {n} ships', noTroops: 'Pick some troops', sailing: 'Already sailing', fleetBack: 'Returning',
    vEasy: 'Easy win', vClose: 'Close fight', vRisky: 'Risky', owned: 'Already yours', produce: '{r} {n}/s',
    victory: 'Victory!', defeat: 'Defeat', round: 'Round {n}', youSide: 'You', foeSide: 'Foe', lost: 'Troops lost {n}', conqueredMsg: '{name} taken!',
    raidWarn: 'Raiders ahead! Arrive in {t}', raidHeld: 'Raid driven off', raidLost: 'Raiders took some loot', raidName: 'Sea raiders', ok: 'OK',
    away: 'While you were away', awayFor: '{t} passed', cont: 'Continue', gained: 'Gathered', builtDone: 'Finished', trainedDone: 'Trained', battlesDone: 'Battles', nothing: 'All quiet',
    menu: 'Menu', daily: 'Today’s Sea', dailyDesc: 'Same sea for everyone. Build the strongest isle in 10 days.', dayN: 'Day {n} / 10', dailyEnd: '10 days are up', dailyLeft: 'Time left',
    play: 'Start', resume: 'Continue', mySea: 'Back to your sea', newGame: 'New game', confirmNew: 'All saved progress will be erased. Start over?', yes: 'Yes', no: 'No',
    endSession: 'End session', done: 'Done', conqueredN: '{n} isles taken', power: 'Power {n}', finish: 'See result', dailyDone: 'Today’s Sea complete!',
    sec: 's', min: 'm', hr: 'h', built: '{b} Lv {n} done!', tapPlot: 'Tap an empty plot to build', enemyTr: 'Enemy troops',
    seaN: 'Sea {n}', seaDone: 'Sea {n} cleared!', seaDoneDesc: 'You hold every isle. The next sea has 8 tougher ones. Your income carries over.', nextSea: 'Next sea', later: 'Later', seaNow: 'A new sea! Sea {n}',
    evChip: 'Sea news', evGive: 'Give', evGet: 'Get', evSend: 'Send troops', evYes: 'Deal', evNo: 'Not now',
    ev_trade: 'Drifting trader', ev_trade_d: 'Swap resources at a fixed rate. No tricks.',
    ev_rescue: 'Ship in trouble', ev_rescue_d: 'Send troops to help: all production x1.5 for 5 min. They come home after.',
    ev_beacon: 'Lighthouse keeper', ev_beacon_d: 'Pay the keeper and your defense is 25% stronger for the next raid.',
    evBuff: 'Production ×{m} · {t}', evGuard: 'Next raid defense +25%', evBack: 'Troops are back', evNeed: 'Not enough',
    mascot: 'Floatle', outfit: "Floatle's wardrobe", outfitHint: 'Fill achievements to open new hats', outfitOn: 'Wearing', outfitLock: 'Locked',
    o_isle: 'Isle hat', o_cap: 'Sailor cap', o_crown: 'Wave crown', o_scarf: 'Red scarf', o_shell: 'Shell helm', o_star: 'Star pin',
    ach: 'Goals', achN: 'Goals {a}/{b}', achNew: 'Goal! {name}',
    a_build1: 'First build', a_build10: 'Builder', a_allb: 'Fully developed', a_hall8: 'Max hall', a_isle1: 'First isle', a_isle4: 'Fourth isle', a_sea1: 'First sea won', a_sea3: 'Three seas', a_raid3: 'Solid walls', a_pow1k: 'Power 1000', a_pow5k: 'Power 5000', a_ev3: 'Sea regular',
    ad_build1: 'Finish a building', ad_build10: 'Raise 10 buildings', ad_allb: 'Build all eight buildings', ad_hall8: 'Take the hall to Lv 8', ad_isle1: 'Take one nearby isle', ad_isle4: 'Take 4 isles', ad_sea1: 'Take every isle in the first sea', ad_sea3: 'Reach the third sea', ad_raid3: 'Hold off 3 raids', ad_pow1k: 'Pass 1000 power', ad_pow5k: 'Pass 5000 power', ad_ev3: 'Answer 3 sea news',
    ev_feast: 'Fish feast', ev_feast_d: 'Pay for a party: all production x1.3 for 8 min.',
    a_daily: 'Daily finisher', ad_daily: 'Finish all 10 days of the daily sea',
    ev_chart: 'Chart seller', ev_chart_d: 'Pay the seller and the next raid comes 8 min later. Use the time.',
    ev_drill: 'Wandering drillmaster', ev_drill_d: 'Pay the drillmaster and troops train for free. You need room in the barracks.',
    evDelay: 'Raid +8 min', evFeast: 'Output x1.3', evDelayed: 'The raid is delayed', evDrilled: 'Troops added',
  },
  zh: {
    subtitle: '建设岛屿，称霸海域',
    how: '盖房子、练兵，占领附近的小岛。盾兵克滑翔兵，滑翔兵克投石手，投石手克盾兵。占领全部8座岛后，会开启更强的海域。',
    start: '出海', gameOver: '当前岛屿实力', again: '继续',
    score: '实力', challenge: '你能超过我的岛吗？', shareText: '我的 {game} 岛屿实力达到 {score}！你能超过吗？',
    m_build: '升级建筑{n}次', m_conquer: '占领{n}座岛',
    tabCity: '本岛', tabArmy: '兵力', tabSea: '海图', tabMenu: '进度',
    r0: '木材', r1: '石料', r2: '水晶',
    b_hall: '市政厅', b_lumber: '伐木场', b_quarry: '采石场', b_mine: '水晶矿', b_wh: '仓库', b_barracks: '兵营', b_harbor: '港口', b_wall: '城墙',
    e_hall: '建筑等级上限 {n} · 建造速度 +{p}%', e_prod: '{r} 每秒 {n}', e_wh: '资源上限 {n}', e_barracks: '最多 {n} 名士兵 · 训练速度 +{p}%',
    e_harbor: '最多 {n} 艘船 · 航行速度 +{p}%', e_wall: '防御突袭 +{n}%',
    build: '建造', upgrade: '升级', lv: '{n} 级', maxLv: '已是最高级', needHall: '需要市政厅 {n} 级', queueFull: '建造队列已满', lack: '资源不足',
    resFull: '仓库已满', building: '建造中', empty: '空地', close: '关闭', speedUp: '加速 15 分钟', free: '空闲',
    u0: '盾兵', u1: '投石手', u2: '滑翔兵', ship: '战船', train: '训练', trainShip: '建造',
    uHint0: '克制滑翔兵', uHint1: '克制盾兵', uHint2: '克制投石手',
    housing: '兵营 {a}/{b}', ships: '战船 {a}/{b}', needBarracks: '先建兵营', needHarbor: '先建港口', full: '兵营已满',
    training: '训练中', idle: '空闲',
    sea: '海图', yours: '我的岛', enemy: '敌岛', tier: '第 {n} 档', wall: '城墙 {n} 级', loot: '战利品', travel: '航行 {t}',
    auto: '自动配兵', sail: '出航', needShips: '需要 {n} 艘船', noTroops: '先选士兵', sailing: '已经在路上', fleetBack: '返航中',
    vEasy: '稳赢', vClose: '势均力敌', vRisky: '很危险', owned: '已是你的岛', produce: '{r} 每秒 {n}',
    victory: '胜利！', defeat: '失败', round: '第 {n} 回合', youSide: '我方', foeSide: '敌方', lost: '损失士兵 {n}', conqueredMsg: '占领了{name}！',
    raidWarn: '海盗来袭！{t} 后到达', raidHeld: '击退了海盗', raidLost: '被抢走一些资源', raidName: '海盗', ok: '知道了',
    away: '离开期间', awayFor: '过了 {t}', cont: '继续', gained: '收获', builtDone: '建成', trainedDone: '训练完成', battlesDone: '战况', nothing: '风平浪静',
    menu: '菜单', daily: '今日海域', dailyDesc: '所有人同一片海，10 天内建出最强的岛', dayN: '第 {n} 天 / 10', dailyEnd: '10 天结束了', dailyLeft: '剩余时间',
    play: '开始', resume: '继续', mySea: '回到我的海域', newGame: '重新开始', confirmNew: '已保存的进度会全部清除，确定重新开始吗？', yes: '确定', no: '取消',
    endSession: '结束本次', done: '完成', conqueredN: '占领{n}座岛', power: '实力 {n}', finish: '查看结果', dailyDone: '今日海域结束！',
    sec: '秒', min: '分', hr: '小时', built: '{b} {n} 级完成！', tapPlot: '点空地来建造', enemyTr: '敌方兵力',
    seaN: '第 {n} 片海', seaDone: '第 {n} 片海已平定！', seaDoneDesc: '所有岛屿都归你了。下一片海有 8 座更强的岛，当前收入会保留。', nextSea: '前往新海域', later: '稍后', seaNow: '来到新海域！第 {n} 片海',
    evChip: '海上消息', evGive: '付出', evGet: '换得', evSend: '派出士兵', evYes: '好的', evNo: '下次吧',
    ev_trade: '漂泊商船', ev_trade_d: '按固定比例换资源，没有套路。',
    ev_rescue: '遇险船只', ev_rescue_d: '派兵相助，5 分钟内所有产出 ×1.5，事后士兵会回来。',
    ev_beacon: '灯塔守望人', ev_beacon_d: '付出资源，下一次海盗来袭时防御 +25%。',
    evBuff: '产出 ×{m} · {t}', evGuard: '下次防御 +25%', evBack: '士兵回来了', evNeed: '不够',
    mascot: '浮浮', outfit: '浮浮的衣橱', outfitHint: '完成目标，就能解锁新帽子', outfitOn: '穿着', outfitLock: '未解锁',
    o_isle: '小岛帽', o_cap: '水手帽', o_crown: '浪花王冠', o_scarf: '红围巾', o_shell: '贝壳盔', o_star: '星光别针',
    ach: '目标', achN: '目标 {a}/{b}', achNew: '达成！{name}',
    a_build1: '第一座建筑', a_build10: '小小建筑师', a_allb: '全岛开发', a_hall8: '岛馆满级', a_isle1: '拿下首岛', a_isle4: '第四座岛', a_sea1: '平定首海', a_sea3: '三片海', a_raid3: '铜墙铁壁', a_pow1k: '岛力 1000', a_pow5k: '岛力 5000', a_ev3: '海上常客',
    ad_build1: '建成一座建筑', ad_build10: '升级建筑 10 次', ad_allb: '八种建筑全部建好', ad_hall8: '岛馆升到 8 级', ad_isle1: '占领一座邻岛', ad_isle4: '占领 4 座岛', ad_sea1: '占领第一片海的所有岛', ad_sea3: '来到第三片海', ad_raid3: '挡住 3 次来袭', ad_pow1k: '岛力超过 1000', ad_pow5k: '岛力超过 5000', ad_ev3: '回应 3 次海上消息',
    ev_feast: '丰渔节', ev_feast_d: '付出资源办庆典，8 分钟内所有产出 ×1.3。',
    a_daily: '完成每日海域', ad_daily: '把每日海域的 10 天打完',
    ev_chart: '海图小贩', ev_chart_d: '付出资源，下一次来袭推迟 8 分钟，抓紧准备。',
    ev_drill: '云游教官', ev_drill_d: '付出资源，免费训练士兵。兵营要有空位。',
    evDelay: '来袭 +8 分钟', evFeast: '产出 ×1.3', evDelayed: '来袭被推迟了', evDrilled: '士兵增加了',
  },
};
const ISL_NAMES = {
  ko: ['이끼섬', '조개섬', '모래섬', '단풍섬', '서리섬', '불꽃섬', '수정섬', '황금섬'],
  en: ['Mossback', 'Shellcove', 'Dunehaven', 'Maplewick', 'Frostholm', 'Emberrock', 'Glimmerlode', 'Sunspire'],
  zh: ['苔岛', '贝壳岛', '沙丘岛', '枫叶岛', '霜岛', '烈焰岛', '晶岛', '金顶岛'],
};

const ISL_NAMES2 = {
  ko: ['바람섬', '구름섬', '안개섬', '별빛섬', '천둥섬', '소금섬', '오로라섬', '달무리섬'],
  en: ['Gustwatch', 'Cloudrest', 'Mistpoint', 'Starhollow', 'Thunderkeep', 'Saltmarrow', 'Auroravale', 'Moonhalo'],
  zh: ['风岛', '云岛', '雾岛', '星辉岛', '雷鸣岛', '盐岛', '极光岛', '月华岛'],
};
const ISL_NAMES3 = {
  ko: ['등대섬', '산호섬', '고래섬', '이슬섬', '유리섬', '화산섬', '버섯섬', '해돋이섬'],
  en: ['Beaconrest', 'Coralwake', 'Whalecrest', 'Dewmere', 'Glasshollow', 'Cindervent', 'Capmoss', 'Dawnbarrow'],
  zh: ['灯塔岛', '珊瑚岛', '鲸背岛', '露珠岛', '琉璃岛', '火山岛', '蘑菇岛', '日出岛'],
};
const ISL_NAMES4 = {
  ko: ['갈매기섬', '진주섬', '모닥불섬', '고드름섬', '종이섬', '나침반섬', '보름달섬', '무지개섬'],
  en: ['Gullperch', 'Pearlbend', 'Embercamp', 'Icicleford', 'Paperkeel', 'Compasshead', 'Fullmoor', 'Prismreach'],
  zh: ['海鸥岛', '珍珠岛', '篝火岛', '冰锥岛', '纸帆岛', '罗盘岛', '满月岛', '虹彩岛'],
};
const NAME_SETS = [ISL_NAMES, ISL_NAMES2, ISL_NAMES3, ISL_NAMES4];
const islName = (lang, i, sea = 0) => NAME_SETS[(sea || 0) % 4][lang][i];

// ---------- 정해진 값 ----------
const SAVE_MAIN = 'mg.isles.main.v1';
const SAVE_DAILY = 'mg.isles.daily.v1';
const BT = ['hall', 'lumber', 'quarry', 'mine', 'wh', 'barracks', 'harbor', 'wall'];
const MAXLV = 8;
const BASE_COST = { hall: [70, 70, 0], lumber: [40, 20, 0], quarry: [50, 30, 0], mine: [80, 70, 0], wh: [90, 80, 0], barracks: [100, 90, 25], harbor: [120, 100, 40], wall: [60, 140, 30] };
const GROW = 1.6;
const RATE0 = { lumber: 1.3, quarry: 1.1, mine: 0.6 };
const PROD_RES = { lumber: 0, quarry: 1, mine: 2 };
const UD = [
  { atk: 6, hp: 15, cost: [24, 18, 0], sec: 6 },
  { atk: 9, hp: 8, cost: [20, 10, 12], sec: 7 },
  { atk: 8, hp: 11, cost: [14, 14, 24], sec: 9 },
];
const SHIP = { cost: [70, 40, 20], sec: 14, cap: 12 };
// MX[i][j]: i가 j를 칠 때 배율. 방패(0)>활공(2)>투석(1)>방패(0)
const MX = [[1, 0.6, 1.7], [1.7, 1, 0.6], [0.6, 1.7, 1]];
const COUNTER = [1, 2, 0]; // 적 j를 이기는 병사 종류
const KDMG = 0.3;
const OFFLINE_CAP = 8 * 3600 * 1000;
const DAY_MS = 600000; // 오늘의 바다 하루(게임 시간)
const DAILY_DAYS = 10;
const DAILY_SPEED = 10;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum3 = (a) => a[0] + a[1] + a[2];
function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function kstDate() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, ''); }

// ---------- 계산 ----------
const costOf = (type, lv) => BASE_COST[type].map((v) => Math.round((v * GROW ** (lv - 1)) / 5) * 5);
const buildSec = (S, lv) => (4 * 2.05 ** (lv - 1)) / (1 + 0.06 * (S.b.hall - 1));
const rateOf = (type, lv) => (lv > 0 ? RATE0[type] * 1.42 ** (lv - 1) : 0);
const capOf = (S) => Math.round(500 * 1.5 ** S.b.wh);
const housingOf = (S) => (S.b.barracks > 0 ? 20 + 30 * S.b.barracks : 0);
const shipMax = (S) => (S.b.harbor > 0 ? 1 + 2 * S.b.harbor : 0);
const trainMul = (S) => 0.93 ** Math.max(0, S.b.barracks - 1);
const sailMul = (S) => 0.95 ** Math.max(0, S.b.harbor - 1);
const wallMul = (S) => 1 + 0.1 * S.b.wall + (S.guard ? 0.25 : 0);
const hallLimit = (S, type) => (type === 'hall' ? MAXLV : Math.min(MAXLV, S.b.hall + 1));
const islTrips = (tier) => (18 + 17 * tier) * 1000;
const seaF = (sea) => Math.min(2.2, 1 + 0.4 * (sea || 0));
const islLoot = (tier, sea = 0) => [90, 70, 40].map((v) => Math.round((v * 1.7 ** tier * (1 + 0.8 * (sea || 0))) / 5) * 5);
const islRate = (isl) => { const k = isl.tier % 3; return (k === 2 ? 0.5 : 0.9) * 1.3 ** isl.tier * (1 + 0.4 * (isl.sea || 0)); };
const islKind = (isl) => isl.tier % 3;

function genIslands(seed, sea = 0) {
  const r = rng((seed ^ 0x5eed) ^ (sea * 0x9e37));
  const xs = [0.3, 0.7, 0.34, 0.68, 0.3, 0.7, 0.36, 0.62];
  return Array.from({ length: 8 }, (_, i) => {
    const n = Math.round(8 * 1.5 ** i * seaF(sea));
    const dom = Math.floor(r() * 3);
    const sh = [0, 0, 0]; sh[dom] = 0.55; sh[(dom + 1) % 3] = 0.3; sh[(dom + 2) % 3] = 0.15;
    return { id: i, tier: i, owner: 'ai', tr: sh.map((p) => Math.round(n * p)), wall: Math.floor(i / 2) + Math.min(sea, 3), sea, fx: xs[i] + (r() - 0.5) * 0.08, seed: Math.floor(r() * 1e9) };
  });
}

function newState(mode, seed, now) {
  return {
    v: 1, mode, seed, t: now, t0: now, speed: mode === 'daily' ? DAILY_SPEED : 1,
    res: [300, 250, 40], b: { hall: 1, lumber: 1, quarry: 1, mine: 0, wh: 0, barracks: 0, harbor: 0, wall: 0 },
    q: [], tr: [0, 0, 0], ships: 0, tq: [], trEnd: 0, isl: genIslands(seed, 0), fl: [], fid: 1, sea: 0, keep: [0, 0, 0], ev: null, evN: 0, evAt: mode === 'main' ? now + 8 * 60000 : 0, buff: null, guard: false, offered: -1,
    raid: { at: now + 14 * 60000, n: 0 }, stats: { conquered: 0, built: 0, battles: 0, raidsHeld: 0, raidsLost: 0 },
  };
}

function rates(S) {
  const r = [rateOf('lumber', S.b.lumber), rateOf('quarry', S.b.quarry), rateOf('mine', S.b.mine)];
  for (const i of S.isl) if (i.owner === 'me') r[islKind(i)] += islRate(i);
  if (S.keep) for (let k = 0; k < 3; k += 1) r[k] += S.keep[k];
  if (S.buff && S.t < S.buff.until) for (let k = 0; k < 3; k += 1) r[k] *= S.buff.mul;
  return r;
}
function power(S) {
  let p = 0;
  for (const t of BT) p += S.b[t] * (t === 'hall' ? 20 : 12);
  p += sum3(S.tr) * 3 + S.ships * 5;
  for (const f of S.fl) p += sum3(f.n) * 3 + f.ships * 5;
  for (const q of S.tq) p += q.n * (q.k === 3 ? 5 : 3);
  return Math.round(p + S.stats.conquered * 150 + (S.sea || 0) * 400);
}
const troopsTotal = (S) => sum3(S.tr) + S.fl.reduce((a, f) => a + sum3(f.n), 0) + S.tq.reduce((a, q) => a + (q.k < 3 ? q.n : 0), 0);

// ---------- 전투: 정해진 식 (주사위 없음) ----------
function simulate(att, def, defMult = 1) {
  const A = att.map(Number); const D = def.map(Number);
  const snap = () => ({ a: A.map((x) => (x < 0.5 ? 0 : Math.round(x))), d: D.map((x) => (x < 0.5 ? 0 : Math.round(x))) });
  const rounds = [snap()];
  for (let r = 0; r < 16; r += 1) {
    const ta = sum3(A); const td = sum3(D);
    if (ta < 0.5 || td < 0.5) break;
    const dd = [0, 0, 0]; const da = [0, 0, 0];
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) {
      dd[j] += A[i] * UD[i].atk * MX[i][j] * (D[j] / td);
      da[j] += D[i] * UD[i].atk * MX[i][j] * (A[j] / ta);
    }
    for (let j = 0; j < 3; j += 1) {
      D[j] = Math.max(0, D[j] - (dd[j] * KDMG) / (UD[j].hp * defMult));
      A[j] = Math.max(0, A[j] - (da[j] * KDMG) / UD[j].hp);
    }
    rounds.push(snap());
  }
  const ta = sum3(A); const td = sum3(D);
  const str = (X, m) => X.reduce((s, x, i) => s + x * UD[i].atk * UD[i].hp * m, 0);
  const win = td < 0.5 ? ta >= 0.5 : (ta >= 0.5 && str(A, 1) > str(D, defMult));
  const s = snap();
  return { win, a: s.a, d: s.d, rounds };
}
// 미리보기: 'easy' | 'close' | 'risky'
function verdict(att, def, defMult) {
  const total = sum3(att);
  if (!total) return 'risky';
  const r = simulate(att, def, defMult);
  if (!r.win) return 'risky';
  return sum3(r.a) / total >= 0.5 ? 'easy' : 'close';
}

// ---------- 알림(화면이 가져가 쓴다) ----------
const NOTES = [];
const note = (n) => NOTES.push(n);

// ---------- 시간 흘리기: 사건 순서대로 정확히 ----------
function produce(S, dtMs) {
  if (dtMs <= 0) return;
  const r = rates(S); const cap = capOf(S); const sec = dtMs / 1000;
  for (let k = 0; k < 3; k += 1) if (S.res[k] < cap) S.res[k] = Math.min(cap, S.res[k] + r[k] * sec);
}
function nextEv(S, to) {
  let best = null;
  const cons = (t, o) => { if (t <= to && (!best || t < best.t)) best = { t, ...o }; };
  S.q.forEach((x, i) => cons(x.end, { k: 'build', i }));
  if (S.tq.length) cons(S.trEnd, { k: 'train' });
  S.fl.forEach((f, i) => cons(f.state === 'out' ? f.arrive : f.back, { k: f.state === 'out' ? 'arrive' : 'back', i }));
  cons(S.raid.at, { k: 'raid' });
  if (S.buff) cons(S.buff.until, { k: 'buffend' });
  return best;
}
const unitSec = (S, k) => (k === 3 ? SHIP.sec * sailMul(S) : UD[k].sec * trainMul(S));
function advance(S, to) {
  for (let guard = 0; guard < 6000; guard += 1) {
    const ev = nextEv(S, to);
    const tt = ev ? Math.max(S.t, ev.t) : to;
    produce(S, tt - S.t); S.t = Math.max(S.t, tt);
    if (!ev) break;
    if (ev.k === 'build') {
      const x = S.q.splice(ev.i, 1)[0];
      S.b[x.type] = x.to; S.stats.built += 1; note({ k: 'built', type: x.type, lv: x.to });
    } else if (ev.k === 'train') {
      const h = S.tq[0];
      if (h.k === 3) S.ships += 1; else S.tr[h.k] += 1;
      h.n -= 1; note({ k: 'trained', u: h.k });
      if (h.n <= 0) S.tq.shift();
      if (S.tq.length) S.trEnd = S.t + unitSec(S, S.tq[0].k) * 1000;
    } else if (ev.k === 'arrive') arrive(S, S.fl[ev.i]);
    else if (ev.k === 'back') {
      const f = S.fl.splice(ev.i, 1)[0];
      for (let j = 0; j < 3; j += 1) S.tr[j] += f.n[j];
      S.ships += f.ships; note({ k: 'home', n: f.n });
    } else if (ev.k === 'raid') doRaid(S);
    else if (ev.k === 'buffend') { const b = S.buff; S.buff = null; if (b.c) S.tr[b.u] += b.c; note({ k: 'buffend' }); }
  }
  if (S.t < to) { produce(S, to - S.t); S.t = to; }
}

function arrive(S, f) {
  const isl = S.isl[f.tgt];
  const defMult = 1 + 0.07 * isl.wall;
  const sim = simulate(f.n, isl.tr, defMult);
  let loot = null;
  S.stats.battles += 1;
  if (sim.win) {
    isl.owner = 'me'; S.stats.conquered += 1; loot = islLoot(isl.tier, isl.sea);
    for (let k = 0; k < 3; k += 1) S.res[k] += loot[k];
  }
  const rep = { kind: 'battle', tier: isl.tier, sea: isl.sea || 0, win: sim.win, you: f.n.slice(), foe: isl.tr.slice(), yEnd: sim.a, fEnd: sim.d, rounds: sim.rounds.map((r) => ({ y: r.a, f: r.d })), loot, wall: isl.wall };
  f.state = 'back'; f.back = S.t + f.dur; f.n = sim.a;
  note({ k: 'battle', rep });
}

function doRaid(S) {
  const R = S.raid;
  if (S.b.hall < 2) { R.at = S.t + 5 * 60000; return; }
  if (S.off && S.offRaids >= 1) { R.at = S.t + 25 * 60000; return; }
  const r = rng(S.seed + R.n * 7919 + 13); R.n += 1;
  const home = sum3(S.tr);
  const units = Math.round(5 + 0.22 * home + 2 * S.stats.conquered + 1.5 * S.b.hall);
  const dom = Math.floor(r() * 3); const sh = [0, 0, 0]; sh[dom] = 0.55; sh[(dom + 1) % 3] = 0.3; sh[(dom + 2) % 3] = 0.15;
  const raiders = sh.map((p) => Math.round(units * p));
  const sim = simulate(raiders, S.tr, wallMul(S));
  S.guard = false;
  const before = S.tr.slice();
  let lootLost = null; let salvage = null;
  if (sim.win) {
    const f = 0.12 * (1 - 0.06 * S.b.wall);
    lootLost = S.res.map((v) => Math.floor(v * f));
    for (let k = 0; k < 3; k += 1) S.res[k] -= lootLost[k];
    S.tr = S.tr.map((x, i) => Math.max(sim.d[i], Math.ceil(x * 0.4)));
    S.stats.raidsLost += 1;
  } else {
    S.tr = sim.d.slice();
    salvage = [40, 30, 15].map((v) => Math.round(v * (1 + 0.2 * S.stats.conquered)));
    for (let k = 0; k < 3; k += 1) S.res[k] += salvage[k];
    S.stats.raidsHeld += 1;
  }
  note({ k: 'raid', rep: { kind: 'raid', win: !sim.win, you: before, foe: raiders, yEnd: S.tr.slice(), fEnd: sim.a, rounds: sim.rounds.map((q) => ({ y: q.d, f: q.a })), loot: salvage, lost: lootLost } });
  R.at = S.t + (12 + r() * 8) * 60000 * (sim.win ? 1.4 : 1);
  if (S.off) S.offRaids += 1;
}

// ---------- 행동 ----------
function upgradeInfo(S, type) {
  const lv = S.b[type]; const to = lv + 1;
  const inQ = S.q.find((x) => x.type === type);
  const info = { type, lv, to, cost: costOf(type, to), sec: buildSec(S, to), ok: false, why: '', inQ };
  if (inQ) { info.why = 'building'; return info; }
  if (lv >= MAXLV) { info.why = 'maxLv'; return info; }
  if (to > hallLimit(S, type)) { info.why = 'needHall'; info.need = type === 'hall' ? 0 : to - 1; return info; }
  if (S.q.length >= 2) { info.why = 'queueFull'; return info; }
  if (info.cost.some((c, k) => S.res[k] < c)) { info.why = 'lack'; return info; }
  info.ok = true; return info;
}
function startUpgrade(S, type) {
  const i = upgradeInfo(S, type); if (!i.ok) return false;
  for (let k = 0; k < 3; k += 1) S.res[k] -= i.cost[k];
  S.q.push({ type, to: i.to, start: S.t, end: S.t + i.sec * 1000 });
  return true;
}
function trainInfo(S, k, n) {
  const c = k === 3 ? SHIP.cost : UD[k].cost;
  const info = { ok: false, why: '', cost: c.map((v) => v * n) };
  if (k === 3) {
    if (S.b.harbor < 1) { info.why = 'needHarbor'; return info; }
    const have = S.ships + S.fl.reduce((a, f) => a + f.ships, 0) + S.tq.reduce((a, q) => a + (q.k === 3 ? q.n : 0), 0);
    if (have + n > shipMax(S)) { info.why = 'full'; return info; }
  } else {
    if (S.b.barracks < 1) { info.why = 'needBarracks'; return info; }
    if (troopsTotal(S) + n > housingOf(S)) { info.why = 'full'; return info; }
  }
  if (info.cost.some((v, j) => S.res[j] < v)) { info.why = 'lack'; return info; }
  info.ok = true; return info;
}
function queueTrain(S, k, n) {
  const i = trainInfo(S, k, n); if (!i.ok) return false;
  for (let j = 0; j < 3; j += 1) S.res[j] -= i.cost[j];
  const wasEmpty = !S.tq.length;
  const last = S.tq[S.tq.length - 1];
  if (last && last.k === k && S.tq.length > 1) last.n += n; else S.tq.push({ k, n });
  if (wasEmpty) S.trEnd = S.t + unitSec(S, k) * 1000;
  return true;
}
function sendInfo(S, tgt, sel) {
  const isl = S.isl[tgt]; const total = sum3(sel);
  const need = Math.ceil(total / SHIP.cap);
  const info = { ok: false, why: '', need, total, dur: islTrips(isl.tier) * sailMul(S) };
  if (isl.owner === 'me') { info.why = 'owned'; return info; }
  if (S.fl.some((f) => f.tgt === tgt && (f.sea || 0) === (S.sea || 0))) { info.why = 'sailing'; return info; }
  if (!total) { info.why = 'noTroops'; return info; }
  if (need > S.ships) { info.why = 'needShips'; return info; }
  if (sel.some((v, i) => v > S.tr[i])) { info.why = 'noTroops'; return info; }
  info.ok = true; return info;
}
function sendFleet(S, tgt, sel) {
  const i = sendInfo(S, tgt, sel); if (!i.ok) return false;
  for (let j = 0; j < 3; j += 1) S.tr[j] -= sel[j];
  S.ships -= i.need;
  S.fl.push({ id: S.fid++, sea: S.sea || 0, tgt, n: sel.slice(), ships: i.need, t0: S.t, arrive: S.t + i.dur, dur: i.dur, state: 'out', back: 0 });
  return true;
}
function speedUp(S, ms) {
  for (const x of S.q) x.end = Math.max(S.t, x.end - ms);
  if (S.tq.length) S.trEnd = Math.max(S.t, S.trEnd - ms);
}
// 상성에 맞춘 자동 편성
function autoPick(S, tgt) {
  const isl = S.isl[tgt]; const capTotal = Math.min(S.ships * SHIP.cap, sum3(S.tr));
  const want = [0, 0, 0];
  for (let j = 0; j < 3; j += 1) want[COUNTER[j]] += isl.tr[j] * 1.1;
  const sel = [0, 0, 0]; let left = capTotal;
  for (let i = 0; i < 3; i += 1) { const v = Math.min(S.tr[i], Math.ceil(want[i]), left); sel[i] = v; left -= v; }
  for (let i = 0; i < 3 && left > 0; i += 1) { const v = Math.min(S.tr[i] - sel[i], left); sel[i] += v; left -= v; }
  return sel;
}

// ---------- 새 바다 ----------
const allOwned = (S) => S.isl.every((i) => i.owner === 'me');
function nextSea(S) {
  if (S.mode !== 'main' || !allOwned(S) || S.fl.some((f) => f.state === 'out')) return false;
  if (!S.keep) S.keep = [0, 0, 0];
  for (const i of S.isl) S.keep[islKind(i)] += islRate(i); // 차지했던 섬의 수입은 그대로 이어진다
  S.sea = (S.sea || 0) + 1; S.isl = genIslands(S.seed, S.sea); S.offered = -1;
  return true;
}

// ---------- 바다 사건: 정해진 값의 선택(운 보상 아님) ----------
const EV_TYPES = ['trade', 'rescue', 'beacon', 'feast', 'chart', 'drill'];
function spawnEv(S) {
  const r = rng(S.seed + (S.evN || 0) * 131 + 7);
  let k = EV_TYPES[Math.floor(r() * EV_TYPES.length)];
  if (k === 'beacon' && S.guard) k = 'trade';
  if (k === 'rescue' && (S.buff || sum3(S.tr) < 4)) k = 'trade';
  if (k === 'feast' && S.buff) k = 'trade';
  const room = housingOf(S) - troopsTotal(S);
  if (k === 'drill' && (S.b.barracks < 1 || room < 2)) k = 'trade';
  const ev = { k };
  const base = 30 * (S.b.hall + 2);
  if (k === 'trade') { const a = Math.floor(r() * 3); const b = (a + 1 + Math.floor(r() * 2)) % 3; ev.a = a; ev.b = b; ev.give = Math.round(base / 5) * 5; ev.get = Math.round((base * 1.6) / 5) * 5; }
  else if (k === 'rescue') { const u = [0, 1, 2].sort((x, y) => S.tr[y] - S.tr[x])[0]; ev.u = u; ev.c = Math.max(2, Math.min(S.tr[u], 2 + S.b.hall)); }
  else if (k === 'feast') { ev.a = Math.floor(r() * 3); ev.give = Math.round((base * 1.4) / 5) * 5; }
  else if (k === 'chart') { ev.a = Math.floor(r() * 3); ev.give = Math.round((base * 0.9) / 5) * 5; }
  else if (k === 'drill') { ev.a = Math.floor(r() * 3); ev.u = Math.floor(r() * 3); ev.give = Math.round((base * 1.1) / 5) * 5; ev.c = Math.max(2, Math.min(room, 3 + S.b.hall)); }
  else { const a = Math.floor(r() * 2); ev.a = a; ev.give = Math.round((base * 1.2) / 5) * 5; }
  S.ev = ev;
}
function evCan(S) {
  const e = S.ev; if (!e) return false;
  if (e.k === 'rescue') return S.tr[e.u] >= e.c && !S.buff;
  if (e.k === 'feast') return S.res[e.a] >= e.give && !S.buff;
  if (e.k === 'drill') return S.res[e.a] >= e.give && troopsTotal(S) + e.c <= housingOf(S);
  return S.res[e.a] >= e.give;
}
function evResolve(S, yes) {
  const e = S.ev; if (!e) return false;
  if (yes) {
    if (!evCan(S)) return false;
    if (e.k === 'trade') { S.res[e.a] -= e.give; S.res[e.b] = Math.min(capOf(S), S.res[e.b] + e.get); }
    else if (e.k === 'rescue') { S.tr[e.u] -= e.c; S.buff = { until: S.t + 300000, mul: 1.5, u: e.u, c: e.c }; }
    else if (e.k === 'feast') { S.res[e.a] -= e.give; S.buff = { until: S.t + 480000, mul: 1.3, u: 0, c: 0 }; }
    else if (e.k === 'chart') { S.res[e.a] -= e.give; S.raid.at += 480000; }
    else if (e.k === 'drill') { S.res[e.a] -= e.give; S.tr[e.u] += e.c; }
    else { S.res[e.a] -= e.give; S.guard = true; }
  }
  S.ev = null; S.evN = (S.evN || 0) + 1; S.evAt = S.t + (10 + (S.evN % 3) * 3) * 60000;
  return true;
}

// ---------- 저장 ----------
const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 게임은 돈다 */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* */ } },
};
// ---------- 업적·옷장(바다를 새로 시작해도 남는 기록) ----------
const SAVE_META = 'mg.isles.meta.v1';
const ACH = [
  ['build1', (S) => S.stats.built >= 1], ['build10', (S) => S.stats.built >= 10],
  ['allb', (S) => BT.every((b) => S.b[b] >= 1)], ['hall8', (S) => S.b.hall >= 8],
  ['isle1', (S) => S.stats.conquered >= 1], ['isle4', (S) => S.stats.conquered >= 4],
  ['sea1', (S) => (S.sea || 0) >= 1], ['sea3', (S) => (S.sea || 0) >= 3],
  ['raid3', (S) => S.stats.raidsHeld >= 3], ['pow1k', (S) => power(S) >= 1000], ['pow5k', (S) => power(S) >= 5000],
  ['ev3', (S) => (S.evN || 0) >= 3],
];
// 옷장: 모자 이름 → 어느 업적이 열어 주나('' = 처음부터)
const ACH_KEYS = [...ACH.map((a) => a[0]), 'daily'];
const OUTFITS = [['isle', ''], ['cap', 'isle1'], ['shell', 'allb'], ['scarf', 'raid3'], ['crown', 'sea1'], ['star', 'pow5k']];
let META = { ach: {}, outfit: 'isle' };
function loadMeta() { const m = store.get(SAVE_META); if (m && typeof m === 'object' && m.ach) META = { ach: m.ach, outfit: typeof m.outfit === 'string' ? m.outfit : 'isle' }; OUTFIT = outfitOpen(META.outfit) ? META.outfit : 'isle'; }
const outfitOpen = (o) => { const r = OUTFITS.find((x) => x[0] === o); return !!r && (!r[1] || !!META.ach[r[1]]); };
function checkAch(S) {
  const got = [];
  for (const [k, fn] of ACH) { if (META.ach[k]) continue; let ok = false; try { ok = fn(S); } catch { ok = false; } if (ok) { META.ach[k] = 1; got.push(k); } }
  if (S.mode === 'daily' && S.done && !META.ach.daily) { META.ach.daily = 1; got.push('daily'); }
  if (got.length) store.set(SAVE_META, META);
  return got;
}
function okState(s) { return s && s.v === 1 && Array.isArray(s.res) && s.b && Array.isArray(s.isl) && s.isl.length === 8; }

// ============================================================
// 그림 도우미: 색, 등각 상자, 건물, 섬, 마스코트 (전부 코드로 그린다)
// ============================================================
const TAU = Math.PI * 2;
const rmq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = rmq.matches;
try { rmq.addEventListener('change', (e) => { reduce = e.matches; }); } catch { /* 옛 브라우저 */ }
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const easeOutBack = (x) => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const easeOutCubic = (x) => 1 - (1 - x) ** 3;
const rr = (a, b) => a + Math.random() * (b - a);
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; }

function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function sh(h, a) {
  const [r, g, b] = hex2rgb(h);
  const f = (c) => Math.round(clamp(a < 0 ? c * (1 + a) : c + (255 - c) * a, 0, 255));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
const tone = (hex) => ({ t: sh(hex, 0.2), l: sh(hex, -0.3), r: sh(hex, -0.12), e: 'rgba(30,20,40,.32)' });

// ---------- 그린 그림(2026-12-06 전문가급 그래픽) ----------
// 바다 배경 한 장, 「동실」 세 표정, 빛 효과 셋. 아직 안 왔으면 코드 그림으로 그린다(시험·느린 망에서도 깨지지 않게).
const ART = {};
const ART_FILES = ['bg', 'fx_spark', 'fx_rays', 'fx_glitter'];
// 검은 바탕 빛 그림을 밝기 = 투명도인 그림으로 바꿔 둔다(가장자리가 자연스럽다)
function lumaToAlpha(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height); const a = d.data;
    for (let j = 0; j < a.length; j += 4) {
      const m = Math.max(a[j], a[j + 1], a[j + 2]);
      if (m < 2) { a[j + 3] = 0; continue; }
      const k = 255 / m; a[j] = Math.min(255, a[j] * k); a[j + 1] = Math.min(255, a[j + 1] * k); a[j + 2] = Math.min(255, a[j + 2] * k); a[j + 3] = m;
    }
    g.putImageData(d, 0, 0);
  } catch { return null; }
  return c;
}
// 그림 파일이 site/isles/art/ 에 들어오면 true 로 바꾸고 sw.js 파일 목록·aiArt 도 같이 켠다(2026-12-06 아직 못 만듦)
const ART_HAVE = ['bg']; // 지금 있는 그림: 실사 배경 사진(GPT 구독, 2026-12-06). 마스코트·빛 그림은 아직
const ART_ON = true;
if (ART_ON && typeof document !== 'undefined') {
  ART_FILES.filter((n) => ART_HAVE.includes(n)).forEach((n) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { ART[n] = n.startsWith('fx_') ? (lumaToAlpha(im) || im) : im; if (n === 'bg' && ctx) buildBg(); };
    im.onerror = () => { /* 못 받아도 코드 그림으로 간다 */ };
    im.src = `art/${n}.webp`;
  });
}

// 등각 좌표: 월드 (ax, az) → 화면 (ax - az, (ax + az) / 2)
const iso = (ax, az, lift = 0) => [ax - az, (ax + az) / 2 - lift];
function poly(g, pts, fill, stroke) {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); }
}
// 상자: 발밑 중심 (wx, wz), 들어올림 lift, 크기 w(가로 X) d(세로 Z) h(높이)
function corners(cx, cy, w, d) {
  return {
    back: [cx + (-w + d) / 2, cy + (-w - d) / 4], right: [cx + (w + d) / 2, cy + (w - d) / 4],
    front: [cx + (w - d) / 2, cy + (w + d) / 4], left: [cx + (-w - d) / 2, cy + (-w + d) / 4],
  };
}
function box(g, wx, wz, lift, w, d, h, pal) {
  const [cx, cy] = iso(wx, wz, lift);
  const c = corners(cx, cy, w, d); const u = (p) => [p[0], p[1] - h];
  poly(g, [c.left, c.front, u(c.front), u(c.left)], pal.l, pal.e);
  poly(g, [c.front, c.right, u(c.right), u(c.front)], pal.r, pal.e);
  poly(g, [u(c.back), u(c.right), u(c.front), u(c.left)], pal.t, pal.e);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...u(c.left)); g.lineTo(...u(c.front)); g.lineTo(...u(c.right)); g.stroke();
  return { cx, cy: cy - h, c, top: cy - h };
}
// 지붕(네 면 경사). 위 면 중심 (cx, cy)
function hip(g, cx, cy, w, d, rh, col, ov = 3) {
  const p = tone(col); const c = corners(cx, cy, w + ov * 2, d + ov * 2); const apex = [cx, cy - rh];
  poly(g, [c.left, c.front, apex], p.l, p.e);
  poly(g, [c.front, c.right, apex], p.r, p.e);
  poly(g, [c.back, c.right, apex], p.t, p.e);
  poly(g, [c.back, c.left, apex], p.t, p.e);
  g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(...c.left); g.lineTo(...c.front); g.lineTo(...c.right); g.stroke();
}
// 면 위 그림(창문·문): 왼쪽 면은 방향 +, 오른쪽 면은 방향 -
function faceDecal(g, p0, dir, fn) { g.save(); g.translate(p0[0], p0[1]); g.transform(1, dir * 0.5, 0, 1, 0, 0); fn(g); g.restore(); }
function windowFn(g, u, v, w, h, lit) {
  // 놀이 판단 요소(건물) 속이라 단순하게: 창 한 색 + 테두리(유리 광택 띠 뺌)
  g.fillStyle = lit ? '#ffe9a6' : '#6aa7c9'; g.fillRect(u, v, w, h);
  g.strokeStyle = 'rgba(40,30,50,.55)'; g.lineWidth = 1; g.strokeRect(u, v, w, h);
}
function shadowEll(g, x, y, rx, ry, a = 0.22) { g.fillStyle = `rgba(20,30,40,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
function cylinderLog(g, x, y, len, r, col) {
  g.fillStyle = sh(col, -0.15); g.fillRect(x, y - r, len, r * 2);
  g.fillStyle = sh(col, 0.15); g.fillRect(x, y - r, len, r * 0.7);
  g.fillStyle = '#e8c58f'; g.beginPath(); g.ellipse(x, y, r * 0.6, r, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(80,45,20,.6)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r * 0.3, r * 0.5, 0, 0, TAU); g.stroke();
}
// 수정: 그라데이션 없이 본색(c1) 한 면 + 오른쪽 그늘 면(c2) 한 면 + 왼쪽 모서리 빛 한 줄 + 깔끔한 테두리
function crystalShape(g, x, y, w, h, c1, c2, tilt = 0) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  const outline = () => { g.beginPath(); g.moveTo(-w * 0.5, 0); g.lineTo(-w * 0.62, -h * 0.55); g.lineTo(0, -h); g.lineTo(w * 0.62, -h * 0.55); g.lineTo(w * 0.5, 0); g.closePath(); };
  outline(); g.fillStyle = c1; g.fill();
  g.fillStyle = c2; g.globalAlpha *= 0.7; g.beginPath(); g.moveTo(0, -h); g.lineTo(w * 0.62, -h * 0.55); g.lineTo(w * 0.5, 0); g.lineTo(0, -h * 0.1); g.closePath(); g.fill(); g.globalAlpha /= 0.7;
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * 0.34, -h * 0.2); g.lineTo(-w * 0.4, -h * 0.55); g.lineTo(0, -h * 0.9); g.stroke();
  outline(); g.strokeStyle = 'rgba(40,20,70,.45)'; g.lineJoin = 'round'; g.stroke();
  g.restore();
}

// ---------- 자원 아이콘 (캔버스용) ----------
function resIcon(g, k, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 20, s / 20);
  if (k === 0) { // 통나무
    g.fillStyle = '#b87a45'; g.beginPath(); g.roundRect(-9, -5, 18, 10, 3); g.fill();
    g.fillStyle = '#d99d62'; g.fillRect(-9, -5, 18, 3);
    g.fillStyle = '#f0cf9c'; g.beginPath(); g.ellipse(7, 0, 3.3, 5, 0, 0, TAU); g.fill();
    g.strokeStyle = '#7a4a28'; g.lineWidth = 1; g.beginPath(); g.ellipse(7, 0, 1.5, 2.6, 0, 0, TAU); g.stroke();
  } else if (k === 1) { // 돌
    g.fillStyle = '#9aa7b5'; g.beginPath(); g.moveTo(-9, 5); g.lineTo(-6, -4); g.lineTo(2, -7); g.lineTo(9, -1); g.lineTo(8, 6); g.closePath(); g.fill();
    g.fillStyle = '#c7d1db'; g.beginPath(); g.moveTo(-6, -4); g.lineTo(2, -7); g.lineTo(3, -1); g.lineTo(-4, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,70,90,.6)'; g.lineWidth = 1; g.stroke();
  } else { // 수정
    crystalShape(g, 0, 8, 12, 17, '#ff9be6', '#7a6cff');
  }
  g.restore();
}

// ---------- 건물 그림 (고정 부분) ----------
const BCOL = { stone: tone('#c9c2b2'), wood: tone('#c58b57'), cream: tone('#f6ead2'), blue: tone('#9fb0c8'), warm: tone('#dba06a'), grey: tone('#aab3bf'), white: tone('#f4f1ea') };
function drawBuilding(g, type, lv) {
  const L = Math.max(1, lv);
  if (type === 'hall') {
    const roofC = L >= 7 ? '#f2c14e' : L >= 4 ? '#35a9a3' : '#d9694f';
    box(g, 0, 0, 0, 46, 46, 5, BCOL.stone);
    if (L >= 5) { const t = box(g, -12, -12, 5, 11, 11, 44 + L, BCOL.cream); hip(g, t.cx, t.top, 11, 11, 15, roofC, 2); }
    if (L >= 3) { const w1 = box(g, 22, -22, 5, 15, 15, 15, BCOL.cream); hip(g, w1.cx, w1.top, 15, 15, 9, roofC, 2); const w2 = box(g, -22, 22, 5, 15, 15, 15, BCOL.cream); hip(g, w2.cx, w2.top, 15, 15, 9, roofC, 2); }
    const m = 26 + L * 0.8; const hh = 22 + L * 2.6;
    const b = box(g, 0, 0, 5, m, m, hh, BCOL.cream);
    const c = b.c; const topY = b.top;
    // 창문: 왼쪽 면, 오른쪽 면
    const lf = c.left; const rf = c.front;
    faceDecal(g, [lf[0], lf[1] - 5], 1, (q) => { const n = L >= 4 ? 3 : 2; for (let i = 0; i < n; i += 1) windowFn(q, 4 + i * ((m - 4) / n + 0.5), -hh + 6, 5, 7, L >= 6); });
    faceDecal(g, [rf[0], rf[1] - 5], -1, (q) => {
      q.fillStyle = '#5a3a28'; q.beginPath(); q.moveTo(m * 0.5 - 4, 0); q.lineTo(m * 0.5 - 4, -10); q.arc(m * 0.5, -10, 4, Math.PI, 0); q.lineTo(m * 0.5 + 4, 0); q.fill();
      q.fillStyle = '#f2c14e'; q.fillRect(m * 0.5 + 1.5, -5, 1.5, 1.5);
    });
    if (L >= 7) {
      // 금 돔: 그늘 한 단(#e4a82c) 위에 본색 한 단(#ffd766) + 윗모서리 빛 한 줄 + 테두리(방사 광택 뺌)
      hip(g, b.cx, topY, m, m, 6, '#e4b24a', 4);
      g.fillStyle = '#e4a82c'; g.beginPath(); g.ellipse(b.cx, topY - 7, 15, 13, 0, Math.PI, 0); g.fill();
      g.save(); g.clip(); g.fillStyle = '#ffd766'; g.beginPath(); g.ellipse(b.cx - 2.5, topY - 9, 13, 12, 0, Math.PI, 0); g.fill(); g.restore();
      g.strokeStyle = 'rgba(255,250,220,.85)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(b.cx, topY - 7, 12.5, 10.5, 0, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
      g.strokeStyle = 'rgba(120,70,0,.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(b.cx, topY - 7, 15, 13, 0, Math.PI, 0); g.stroke();
      g.fillStyle = '#ffd25e'; g.fillRect(b.cx - 1, topY - 32, 2, 12); poly(g, [[b.cx, topY - 38], [b.cx + 3, topY - 32], [b.cx - 3, topY - 32]], '#ffd25e');
    } else hip(g, b.cx, topY, m, m, 14 + L, roofC, 4);
    if (L >= 5) { g.fillStyle = '#5a4030'; g.fillRect(b.cx - 11.5, b.top - 66 - L, 1.4, 22); }
  } else if (type === 'lumber') {
    const trees = [[-34, -26], [38, -30]];
    trees.forEach(([x, y]) => pineTree(g, x, y, 0.8, '#3f9a52'));
    if (L >= 5) { const s = box(g, -26, -20, 0, 16, 16, 12, BCOL.wood); hip(g, s.cx, s.top, 16, 16, 8, '#7a4a2e', 2); }
    const b = box(g, 0, 0, 0, 24, 24, 15, BCOL.wood);
    faceDecal(g, [b.c.front[0], b.c.front[1]], -1, (q) => { q.fillStyle = '#4b2e1d'; q.fillRect(6, -10, 7, 10); q.fillStyle = '#d9a46c'; q.fillRect(14, -9, 5, 4); });
    hip(g, b.cx, b.top, 24, 24, 13 + Math.min(L, 6), L >= 6 ? '#3a8f7a' : '#8a5230', 3);
    const logs = 2 + Math.min(L, 5);
    for (let i = 0; i < logs; i += 1) cylinderLog(g, 16 + (i % 3) * 3 - 6, 18 - Math.floor(i / 3) * 5, 14, 2.6, '#a8703f');
    if (L >= 3) { box(g, -20, 14, 0, 10, 16, 5, BCOL.warm); }
    if (L >= 7) { g.fillStyle = '#ffd25e'; g.fillRect(-2, -64, 4, 4); }
  } else if (type === 'quarry') {
    shadowEll(g, 0, 6, 46, 20, 0.2);
    g.fillStyle = '#7d8794'; g.beginPath(); g.ellipse(0, 4, 40, 20, 0, 0, TAU); g.fill();
    g.fillStyle = '#5d6672'; g.beginPath(); g.ellipse(0, 6, 32, 14, 0, 0, TAU); g.fill();
    const rocks = [[-30, -4, 16, 14], [26, -6, 18, 16], [-6, -16, 22, 18]];
    rocks.forEach(([x, y, w, h]) => { g.fillStyle = '#b6bfca'; g.beginPath(); g.moveTo(x - w / 2, y + 4); g.lineTo(x - w / 3, y - h); g.lineTo(x + w / 4, y - h * 0.8); g.lineTo(x + w / 2, y + 4); g.closePath(); g.fill(); g.fillStyle = '#d6dde6'; g.beginPath(); g.moveTo(x - w / 3, y - h); g.lineTo(x + w / 4, y - h * 0.8); g.lineTo(x, y - h * 0.3); g.lineTo(x - w / 4, y - h * 0.4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(50,60,80,.4)'; g.stroke(); });
    const n = 2 + Math.min(L, 5);
    for (let i = 0; i < n; i += 1) { const ix = -22 + (i % 3) * 13; const iz = 10 - Math.floor(i / 3) * 9; box(g, ix, iz, Math.floor(i / 3) * 7, 11, 11, 7, L >= 6 ? BCOL.white : BCOL.stone); }
    if (L >= 3) { g.strokeStyle = '#6b4a2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 6); g.lineTo(30, -44); g.lineTo(8, -38); g.stroke(); g.lineWidth = 1; g.strokeStyle = '#2b2b2b'; g.beginPath(); g.moveTo(8, -38); g.lineTo(8, -22); g.stroke(); box(g, 8, -14, 0, 7, 7, 6, BCOL.stone); }
    if (L >= 5) { box(g, 38, 20, 0, 12, 8, 6, BCOL.wood); g.fillStyle = '#222'; g.beginPath(); g.arc(38, 28, 3, 0, TAU); g.arc(48, 24, 3, 0, TAU); g.fill(); }
  } else if (type === 'mine') {
    shadowEll(g, 0, 8, 46, 18, 0.2);
    // 바위산: 그늘 한 단 위에 본색 한 단(왼쪽 위로 비켜 그려 오른쪽·아래에 그늘 띠) + 윗모서리 빛 한 줄 + 테두리(세로 그라데이션·광택 얼룩 뺌)
    const hill = (ox, oy) => { g.beginPath(); g.moveTo(-44 + ox, 8 + oy); g.bezierCurveTo(-44 + ox, -36 + oy, -16 + ox, -52 + oy, ox, -52 + oy); g.bezierCurveTo(18 + ox, -52 + oy, 44 + ox, -36 + oy, 44 + ox, 8 + oy); g.closePath(); };
    hill(0, 0); g.fillStyle = '#5e5260'; g.fill();
    g.save(); g.clip(); hill(-7, -4); g.fillStyle = '#8a7f8c'; g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-38, -14); g.bezierCurveTo(-34, -38, -14, -48, 2, -48); g.stroke();
    hill(0, 0); g.strokeStyle = 'rgba(40,30,50,.5)'; g.lineWidth = 1.2; g.stroke(); g.lineWidth = 1;
    g.fillStyle = '#251a2c'; g.beginPath(); g.moveTo(-13, 8); g.lineTo(-13, -12); g.arc(0, -12, 13, Math.PI, 0); g.lineTo(13, 8); g.closePath(); g.fill();
    g.strokeStyle = '#8a5a35'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, 8); g.lineTo(-14, -12); g.arc(0, -12, 14, Math.PI, 0); g.lineTo(14, 8); g.stroke();
    const n = 2 + Math.ceil(L * 0.7);
    const spots = [[-34, 4, 0.8], [32, 5, 0.9], [-24, -22, 0.6], [26, -24, 0.7], [-42, -6, 0.5], [40, -8, 0.55], [0, -44, 0.7], [-10, 12, 0.5]];
    for (let i = 0; i < Math.min(n, spots.length); i += 1) { const [x, y, s] = spots[i]; crystalShape(g, x, y, 11 * s + 4, 26 * s + 6, i % 2 ? '#7cecff' : '#ff9be6', i % 2 ? '#4a8cff' : '#8a5cff', (i % 3 - 1) * 0.15); }
    if (L >= 4) { g.strokeStyle = '#6e5b4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, 8); g.lineTo(-22, 22); g.moveTo(8, 8); g.lineTo(14, 22); g.stroke(); for (let i = 0; i < 3; i += 1) { g.beginPath(); g.moveTo(-10 - i * 4, 10 + i * 4); g.lineTo(10 + i * 3, 10 + i * 4); g.stroke(); } }
  } else if (type === 'wh') {
    box(g, -22, 18, 0, 10, 10, 8, BCOL.warm); box(g, -18, 26, 0, 10, 10, 8, BCOL.wood); if (L >= 3) box(g, -22, 18, 8, 9, 9, 7, BCOL.wood);
    const h = 18 + (L >= 4 ? 10 : 0) + L;
    const b = box(g, 0, 0, 0, 38, 26, h, BCOL.warm);
    faceDecal(g, [b.c.left[0], b.c.left[1]], 1, (q) => { q.fillStyle = '#6b4128'; q.beginPath(); q.moveTo(8, 0); q.lineTo(8, -14); q.arc(18, -14, 10, Math.PI, 0); q.lineTo(28, 0); q.fill(); q.strokeStyle = '#3d2414'; q.lineWidth = 1; q.beginPath(); q.moveTo(18, -24); q.lineTo(18, 0); q.stroke(); if (L >= 4) windowFn(q, 31, -h + 6, 5, 6, false); });
    hip(g, b.cx, b.top, 38, 26, 14, L >= 6 ? '#c24d4d' : '#9a5d3a', 4);
    if (L >= 6) { g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(b.cx, b.top - 14, 3.4, 0, TAU); g.fill(); }
    for (let i = 0; i < Math.min(L, 4); i += 1) { g.fillStyle = i % 2 ? '#e8d3a0' : '#d7bf88'; g.beginPath(); g.ellipse(26 + i * 6, 20 + (i % 2) * 5, 5, 4, 0, 0, TAU); g.fill(); }
  } else if (type === 'barracks') {
    const b = box(g, 0, 0, 0, 30, 30, 18 + Math.min(L, 6) * 1.2, BCOL.blue);
    faceDecal(g, [b.c.front[0], b.c.front[1]], -1, (q) => { q.fillStyle = '#2b3550'; q.beginPath(); q.moveTo(6, 0); q.lineTo(6, -10); q.arc(10, -10, 4, Math.PI, 0); q.lineTo(14, 0); q.fill(); });
    faceDecal(g, [b.c.left[0], b.c.left[1]], 1, (q) => { windowFn(q, 6, -15, 4, 7, false); windowFn(q, 16, -15, 4, 7, false); });
    const t = b.top; const bc = b.c;
    [bc.left, bc.front, bc.right, bc.back].forEach((p) => { const y = p[1]; g.fillStyle = BCOL.stone.t; g.fillRect(p[0] - 3, y - (18 + Math.min(L, 6) * 1.2) - 5, 6, 5); g.fillStyle = BCOL.stone.l; g.fillRect(p[0] - 3, y - (18 + Math.min(L, 6) * 1.2), 6, 2); });
    g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.cx, t + 2); g.lineTo(b.cx, t - 34); g.stroke();
    if (L >= 2) { g.strokeStyle = '#8a5a35'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(36, 20); g.lineTo(36, 4); g.moveTo(30, 10); g.lineTo(42, 10); g.stroke(); g.fillStyle = '#e8c58f'; g.beginPath(); g.arc(36, 4, 3.5, 0, TAU); g.fill(); }
    if (L >= 4) { const t1 = box(g, -26, -20, 0, 9, 9, 34, BCOL.stone); hip(g, t1.cx, t1.top, 9, 9, 11, '#35a9a3', 2); }
    if (L >= 6) { const t2 = box(g, 22, 26, 0, 9, 9, 22, BCOL.stone); hip(g, t2.cx, t2.top, 9, 9, 9, '#35a9a3', 2); }
  } else if (type === 'harbor') {
    // 부두: 오른쪽 아래로 뻗는다
    const len = 52 + L * 2;
    poly(g, [[-6, 2], [len, 2 + len / 2.2], [len + 14, 2 + len / 2.2 - 8], [6, -8]], '#b98552', 'rgba(60,35,20,.5)');
    g.strokeStyle = 'rgba(70,40,20,.45)'; g.lineWidth = 1;
    for (let i = 1; i < 8; i += 1) { const f = i / 8; g.beginPath(); g.moveTo(-6 + (len + 8) * f, 2 + (len / 2.2) * f); g.lineTo(6 + (len + 8) * f, -8 + (len / 2.2) * f); g.stroke(); }
    for (let i = 0; i < 3; i += 1) { const f = (i + 1) / 3.2; g.fillStyle = '#6e4526'; g.fillRect(-4 + len * f, 4 + (len / 2.2) * f, 4, 10); }
    const h = box(g, -14, -14, 0, 18, 18, 13, BCOL.cream); hip(g, h.cx, h.top, 18, 18, 11, '#3a7fc4', 3);
    if (L >= 3) { g.strokeStyle = '#5a4030'; g.lineWidth = 3; g.beginPath(); g.moveTo(len * 0.55, 6 + len * 0.25); g.lineTo(len * 0.55, -26 + len * 0.25); g.lineTo(len * 0.8, -20 + len * 0.3); g.stroke(); }
    if (L >= 6) { const lh = box(g, 24, -30, 0, 10, 10, 40, BCOL.white); hip(g, lh.cx, lh.top, 10, 10, 9, '#d9694f', 2); }
  } else if (type === 'wall') {
    const hgt = 10 + L * 3.2;
    const stone = L >= 3 ? BCOL.grey : BCOL.wood;
    const n = 40 + L * 3;
    // 두 팔: 아래쪽 오른쪽(X), 아래쪽 왼쪽(Z)
    const arm = (isX) => {
      const wx = isX ? n / 2 : 0; const wz = isX ? 0 : n / 2;
      const b = box(g, wx, wz, 0, isX ? n : 8, isX ? 8 : n, hgt, stone);
      if (L >= 3) { for (let i = 0; i < 5; i += 1) { const f = (i + 0.5) / 5 * n; const [x, y] = iso(isX ? f : 0, isX ? 0 : f, hgt); g.fillStyle = stone.t; g.fillRect(x - 3, y - 4, 6, 4); } }
      return b;
    };
    if (L < 3) {
      for (let i = 0; i < 9; i += 1) { const f = i / 8 * n; [[f, 0], [0, f]].forEach(([ax, az]) => { const [x, y] = iso(ax, az); g.fillStyle = i % 2 ? '#a8703f' : '#c58b57'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 3, y - hgt + 2); g.lineTo(x, y - hgt - 3); g.lineTo(x + 3, y - hgt + 2); g.lineTo(x + 3, y); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,35,20,.5)'; g.stroke(); }); }
    } else { arm(false); arm(true); }
    const t = box(g, 0, 0, 0, 14, 14, hgt + 12, L >= 3 ? BCOL.stone : BCOL.wood);
    hip(g, t.cx, t.top, 14, 14, 12, L >= 7 ? '#f2c14e' : '#c0533f', 3);
    if (L >= 4) { const t2 = box(g, n, 0, 0, 10, 10, hgt + 6, BCOL.stone); hip(g, t2.cx, t2.top, 10, 10, 9, '#c0533f', 2); const t3 = box(g, 0, n, 0, 10, 10, hgt + 6, BCOL.stone); hip(g, t3.cx, t3.top, 10, 10, 9, '#c0533f', 2); }
  }
}
function pineTree(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shadowEll(g, 3, 2, 10, 4, 0.2);
  g.fillStyle = '#6b4a2e'; g.fillRect(-2, -8, 4, 9);
  for (let i = 0; i < 3; i += 1) { g.fillStyle = sh(col, i * 0.08 - 0.1); g.beginPath(); g.moveTo(0, -34 + i * 9); g.lineTo(-10 + i * 0, -14 + i * 7 - 4); g.lineTo(10, -14 + i * 7 - 4); g.closePath(); g.fill(); }
  g.restore();
}

// 건물 그림은 한 번 그려 두고 찍는다 (성능). 해상도 2배
const SPR_W = 170; const SPR_H = 150; const SPR_OX = 85; const SPR_OY = 116; const SPR_R = 2;
const bCache = new Map();
function bSprite(type, lv) {
  const key = `${type}${lv}`;
  let s = bCache.get(key);
  if (!s) {
    const [c, g] = mk(SPR_W * SPR_R, SPR_H * SPR_R);
    g.scale(SPR_R, SPR_R); g.translate(SPR_OX, SPR_OY);
    try { drawBuilding(g, type, lv); } catch (e) { console.warn(e); }
    s = c; bCache.set(key, s);
  }
  return s;
}
function blit(g, sprite, x, y, s = 1) { g.drawImage(sprite, x - SPR_OX * s, y - SPR_OY * s, SPR_W * s, SPR_H * s); }

// 움직이는 덧그림 (연기, 깃발, 톱날, 수정 빛, 보트)
function animBuilding(g, type, lv, t) {
  const L = Math.max(1, lv);
  const smoke = (x, y, n = 3) => { for (let i = 0; i < n; i += 1) { const k = ((t * 0.35 + i / n) % 1); g.fillStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; g.beginPath(); g.arc(x + k * 8 + Math.sin(t + i) * 2, y - k * 26, 2.5 + k * 4, 0, TAU); g.fill(); } };
  const flag = (x, y, col, w = 14) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 6; i += 1) g.lineTo(x + (w * i) / 6, y + Math.sin(t * 5 + i * 0.9) * 1.6 + (i / 6) * 0.5); for (let i = 6; i >= 0; i -= 1) g.lineTo(x + (w * i) / 6, y + 8 + Math.sin(t * 5 + i * 0.9) * 1.6); g.closePath(); g.fill(); };
  if (type === 'hall') { if (L >= 5) flag(-11.5, -66 - L - 14, '#ff6b6b', 13); else smoke(10, -52 - L * 1.5 , 2); if (L >= 8) sparkle(g, t, 0, -62, 16); }
  else if (type === 'lumber') { smoke(8, -32, 2); if (L >= 3) { g.save(); g.translate(-30, -4); g.rotate(t * 6); g.fillStyle = '#d8dee6'; g.beginPath(); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU; const r = i % 2 ? 7 : 9; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); } }
  else if (type === 'quarry') { if (L >= 3) { const sw = Math.sin(t * 1.6) * 3; g.fillStyle = '#9aa7b5'; g.fillRect(8 + sw - 4, -24, 8, 6); } if (Math.sin(t * 2.3) > 0.8) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-10 + ((t * 20) % 8), -6, 2, 2); } }
  else if (type === 'mine') { const p = 0.5 + 0.5 * Math.sin(t * 2.4); const a0 = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (0.28 * p + 0.1); g.drawImage(mineGlow(), -30, -36, 60, 60); g.globalAlpha = a0; g.globalCompositeOperation = 'source-over'; sparkle(g, t, -30, -14, 14); }
  else if (type === 'wh') { if (L >= 6) sparkle(g, t, 0, -40, 12); }
  else if (type === 'barracks') { flag(-0.5 + 0, -4 - 30 - Math.min(L, 6) * 1.2 - 4 + 8, '#4f7cff', 15); }
  else if (type === 'harbor') {
    const bob = Math.sin(t * 2) * 1.6; const bx = 50 + L * 2; const by = 30 + L + bob;
    g.save(); g.translate(bx, by); g.fillStyle = '#8a5a35'; g.beginPath(); g.moveTo(-14, -2); g.lineTo(14, -2); g.lineTo(9, 7); g.lineTo(-9, 7); g.closePath(); g.fill();
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -26); g.lineTo(13, -6); g.closePath(); g.fill(); g.fillStyle = '#ffd25e'; g.fillRect(-1, -28, 2, 28); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; for (let i = 0; i < 2; i += 1) { const k = (t * 0.6 + i * 0.5) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(bx, by + 8, 16 + k * 14, 5 + k * 5, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    if (L >= 6) { const p = 0.5 + 0.5 * Math.sin(t * 3); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,140,${0.5 * p})`; g.beginPath(); g.arc(24, -74, 8 + p * 4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
  } else if (type === 'wall') { if (L >= 5) flag(-7, -10 - L * 3.2 - 26, '#ff6b6b', 12); }
}
// 수정 광산 빛 번짐: 매 프레임 그라데이션을 만들지 않게 한 번만 그려 둔 빛 조각(밝기는 globalAlpha 로)
let mineGlowSpr = null;
function mineGlow() {
  if (!mineGlowSpr) {
    const [c, g] = mk(64, 64); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,150,240,1)'); gr.addColorStop(1, 'rgba(255,150,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); mineGlowSpr = c;
  }
  return mineGlowSpr;
}
function sparkle(g, t, x, y, r) {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i += 1) { const k = (t * 0.8 + i / 3) % 1; const a = i * 2.1 + t; g.fillStyle = `rgba(255,240,170,${0.9 * Math.sin(k * Math.PI)})`; const px = x + Math.cos(a) * r * (0.4 + k * 0.6); const py = y + Math.sin(a * 1.3) * r * 0.5 - k * 8; g.fillRect(px - 1, py - 1, 2, 2); g.fillRect(px - 0.5, py - 2.5, 1, 5); g.fillRect(px - 2.5, py - 0.5, 5, 1); }
  g.globalCompositeOperation = 'source-over';
}

// ---------- 섬 그림 ----------
const THEMES = [
  { grass: ['#a8ea74', '#4fb14a'], rim: '#f2dc9d', cliff: ['#b08560', '#6b4a35'], tree: 'palm' },
  { grass: ['#96e6ae', '#3da178'], rim: '#f6e3b0', cliff: ['#a3917c', '#5f5048'], tree: 'palm' },
  { grass: ['#f5e096', '#d4a95a'], rim: '#f9ecc2', cliff: ['#cfa46c', '#8d6a42'], tree: 'cactus' },
  { grass: ['#f4bc66', '#c8693a'], rim: '#f2d6a2', cliff: ['#96624a', '#5b3a30'], tree: 'maple' },
  { grass: ['#f0f9ff', '#b5d9ee'], rim: '#ffffff', cliff: ['#93adc9', '#566e8c'], tree: 'snow' },
  { grass: ['#7b6360', '#3d302f'], rim: '#8a6f66', cliff: ['#553636', '#2a1a1c'], tree: 'vent' },
  { grass: ['#c2a8ff', '#7656d6'], rim: '#e4d6ff', cliff: ['#6a55ad', '#352a6a'], tree: 'crystal' },
  { grass: ['#ffe698', '#e8b445'], rim: '#fff3c4', cliff: ['#d0a050', '#8a6024'], tree: 'gold' },
];
function decorTree(g, kind, x, y, s, r) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shadowEll(g, 4, 2, 11, 4, 0.2);
  if (kind === 'palm') {
    g.strokeStyle = '#8a5a35'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -14, 2 + r * 4, -26); g.stroke();
    g.fillStyle = '#3fae56'; for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i - 2) * 0.75; g.beginPath(); g.moveTo(2 + r * 4, -26); g.quadraticCurveTo(2 + r * 4 + Math.cos(a) * 12, -26 + Math.sin(a) * 12 - 6, 2 + r * 4 + Math.cos(a) * 17, -26 + Math.sin(a) * 15 + 4); g.quadraticCurveTo(2 + r * 4 + Math.cos(a) * 9, -26 + Math.sin(a) * 9 + 2, 2 + r * 4, -26); g.fill(); }
  } else if (kind === 'cactus') {
    g.fillStyle = '#58b36a'; g.beginPath(); g.roundRect(-3.5, -22, 7, 22, 3.5); g.roundRect(-10, -16, 5, 9, 2.5); g.roundRect(5, -19, 5, 10, 2.5); g.fill();
  } else if (kind === 'maple') {
    g.fillStyle = '#6b4a2e'; g.fillRect(-2, -10, 4, 10);
    [['#e8803a', 0, -22, 12], ['#f2a14a', -7, -17, 8], ['#d9602f', 7, -17, 8]].forEach(([c, ox, oy, rad]) => { g.fillStyle = c; g.beginPath(); g.arc(ox, oy, rad, 0, TAU); g.fill(); });
  } else if (kind === 'snow') {
    pineTree(g, 0, 0, 1, '#4f8c9c'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -34); g.lineTo(-5, -26); g.lineTo(5, -26); g.closePath(); g.fill();
  } else if (kind === 'vent') {
    g.fillStyle = '#3a2a2c'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-4, -14); g.lineTo(4, -14); g.lineTo(9, 0); g.closePath(); g.fill();
    g.fillStyle = '#ff7a3a'; g.beginPath(); g.ellipse(0, -14, 4.5, 2, 0, 0, TAU); g.fill();
  } else if (kind === 'crystal') {
    crystalShape(g, -4, 0, 9, 22, '#e6b8ff', '#8a5cff', -0.1); crystalShape(g, 6, 2, 7, 15, '#9be8ff', '#5a8cff', 0.15);
  } else { // gold
    g.fillStyle = '#8a6024'; g.fillRect(-2, -10, 4, 10); g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(0, -18, 10, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-3, -21, 3.5, 0, TAU); g.fill();
  }
  g.restore();
}
// 섬 그림: 중심 (0,0)이 윗면 가운데. 크기 rx, ry
function drawIslandBody(g, rx, ry, theme, seed, o = {}) {
  const r = rng(seed); const ph1 = r() * TAU; const ph2 = r() * TAU;
  const rad = (a) => 1 + 0.045 * Math.sin(3 * a + ph1) + 0.03 * Math.sin(5 * a + ph2);
  const topPath = () => { g.beginPath(); for (let i = 0; i <= 72; i += 1) { const a = (i / 72) * TAU; const k = rad(a); const x = Math.cos(a) * rx * k; const y = Math.sin(a) * ry * k; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
  const depth = ry * 1.25 + rx * 0.2;
  // 바닥 그림자(해수면에 비친 어둠)는 따로 그린다. 절벽
  g.save();
  g.beginPath(); g.moveTo(-rx * 1.0, ry * 0.05);
  g.bezierCurveTo(-rx * 1.0, ry * 1.0 + depth * 0.2, -rx * 0.55, depth * 0.95, -rx * 0.08, depth);
  g.bezierCurveTo(rx * 0.3, depth * 1.0, rx * 0.8, ry * 1.2 + depth * 0.3, rx * 1.0, ry * 0.05);
  g.bezierCurveTo(rx * 0.9, ry * 1.05, -rx * 0.9, ry * 1.05, -rx * 1.0, ry * 0.05); g.closePath();
  if (o.simple) { // 바다 지도 섬(누르는 과녁): 절벽 본색 한 단 + 아래 그늘 한 단(층 줄·얼룩 뺌)
    g.fillStyle = theme.cliff[0]; g.fill(); g.clip();
    g.fillStyle = theme.cliff[1]; g.beginPath(); g.ellipse(rx * 0.1, depth * 1.02, rx * 1.1, depth * 0.42, 0, 0, TAU); g.fill();
  } else {
    const cg = g.createLinearGradient(0, 0, 0, depth); cg.addColorStop(0, theme.cliff[0]); cg.addColorStop(1, theme.cliff[1]);
    g.fillStyle = cg; g.fill(); g.clip();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3;
    for (let i = 1; i < 5; i += 1) { g.beginPath(); for (let x = -rx; x <= rx; x += 8) { const y = ry * 0.5 + i * depth * 0.17 + Math.sin(x * 0.07 + i + ph1) * 3; if (x === -rx) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(rx * 0.55, ry * 0.9, rx * 0.5, depth * 0.6, 0, 0, TAU); g.fill();
  }
  if (o.fall) { const fx = o.fall; g.fillStyle = 'rgba(190,235,255,.85)'; g.beginPath(); g.roundRect(fx - 4, ry * 0.7, 8, depth * 0.62, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(fx - 1, ry * 0.7, 2, depth * 0.62); }
  g.restore();
  // 윗면
  g.save(); topPath();
  g.fillStyle = theme.rim; g.fill();
  g.save(); g.translate(0, ry * 0.02); g.scale(0.955, 0.93); topPath(); g.restore();
  g.save(); g.translate(0, ry * 0.02); g.scale(0.955, 0.93); topPath();
  if (o.simple) { // 지도 섬: 풀 그늘 한 단 위에 본색 한 단(위로 비켜 아래 그늘 띠가 남게). 얼룩·꽃 점 뺌 → 테마 색이 한눈에
    g.fillStyle = theme.grass[1]; g.fill(); g.clip();
    g.save(); g.translate(-rx * 0.03, -ry * 0.12); topPath(); g.fillStyle = theme.grass[0]; g.fill(); g.restore();
    const skip = 64 + (theme.tree !== 'vent' ? 52 : 0); for (let i = 0; i < skip; i += 1) r(); // 나무 자리(씨앗 순서)가 예전과 같게 얼룩·꽃 몫 난수만 넘긴다
  } else {
    const gg = g.createRadialGradient(-rx * 0.2, -ry * 0.4, 4, 0, 0, rx * 1.05); gg.addColorStop(0, theme.grass[0]); gg.addColorStop(1, theme.grass[1]);
    g.fillStyle = gg; g.fill(); g.clip();
    g.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 9; i += 1) { g.beginPath(); g.ellipse((r() - 0.5) * rx * 1.5, (r() - 0.5) * ry * 1.4, 8 + r() * 14, 3 + r() * 6, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 7; i += 1) { g.beginPath(); g.ellipse((r() - 0.5) * rx * 1.5, (r() - 0.5) * ry * 1.4, 10 + r() * 16, 3 + r() * 6, 0, 0, TAU); g.fill(); }
    if (theme.tree !== 'vent') { const cols = ['#ffffff', '#ffd1e6', '#fff0a0']; for (let i = 0; i < 26; i += 1) { g.fillStyle = cols[i % 3]; const x = (r() - 0.5) * rx * 1.7; const y = (r() - 0.5) * ry * 1.6; g.fillRect(x, y, 2, 2); } }
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.6; g.save(); g.translate(0, ry * 0.02); g.scale(0.955, 0.93); topPath(); g.stroke(); g.restore();
  if (o.simple) { topPath(); g.strokeStyle = 'rgba(20,35,50,.35)'; g.lineWidth = 1.4; g.stroke(); } // 깔끔한 바깥 테두리
  g.restore();
  // 장식 (나무) — o.avoid 와 겹치지 않게
  const n = o.trees == null ? 10 : o.trees; const placed = [];
  for (let tries = 0; tries < 80 && placed.length < n; tries += 1) {
    const a = r() * TAU; const k = Math.sqrt(r()) * 0.86; const x = Math.cos(a) * rx * k; const y = Math.sin(a) * ry * k * 0.95;
    if ((o.avoid || []).some(([ax, ay, ar]) => Math.hypot(x - ax, (y - ay) * 1.4) < ar)) continue;
    if (placed.some(([px, py]) => Math.hypot(x - px, (y - py) * 1.5) < 18)) continue;
    placed.push([x, y, 0.55 + r() * 0.35 + (o.treeScale || 0), r()]);
  }
  placed.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, q]) => decorTree(g, theme.tree, x, y, s, q));
}
const islCache = new Map();
function islSprite(key, rx, ry, theme, seed, o) {
  let s = islCache.get(key);
  if (!s) {
    const R = 2; const padX = 24; const padT = ry * 1.1 + 64; const depth = ry * 1.25 + rx * 0.2;
    const [c, g] = mk((rx * 2 + padX * 2) * R, (padT + depth + 44) * R);
    g.scale(R, R); g.translate(rx + padX, padT);
    drawIslandBody(g, rx, ry, theme, seed, o);
    s = { c, ox: rx + padX, oy: padT, w: rx * 2 + padX * 2, h: padT + depth + 44, depth };
    islCache.set(key, s);
  }
  return s;
}
function blitIsl(g, s, x, y, sc = 1) { g.drawImage(s.c, x - s.ox * sc, y - s.oy * sc, s.w * sc, s.h * sc); }

// 작은 성(적·내 점령 섬 위): 단계가 오를수록 높다
function drawKeep(g, tier, mine) {
  const col = mine ? '#f6ead2' : '#8c93a8';
  const b = box(g, 0, 0, 0, 14, 14, 12 + tier * 2.2, tone(col));
  hip(g, b.cx, b.top, 14, 14, 9 + tier * 0.6, mine ? '#35a9a3' : '#6a4aa8', 2);
  if (tier >= 3) { const t = box(g, -12, -12, 0, 7, 7, 20 + tier * 2, tone(col)); hip(g, t.cx, t.top, 7, 7, 7, mine ? '#35a9a3' : '#6a4aa8', 1); }
}

// ---------- 섬 요정 마스코트 「동실」 ----------
// 캐릭터라 단순하게(2026-12-06): 몸 본색 한 단 + 오른쪽 아래 그늘 한 단 + 윗모서리 빛 한 줄 + 깔끔한 테두리. 방사 3색 젤리·광택 얼룩 뺌
const SP_BASE = '#86e3d9'; const SP_SHADE = '#3fb2c4'; const SP_LINE = '#1d5d72';
let OUTFIT = 'isle';
const SPIRIT_PIC = {}; // 그림 파일 없이 전부 코드로 그린다
function star(g, x, y, R, fill, line) {
  g.beginPath();
  for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + i * Math.PI / 5; const q = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = Math.max(1, R * 0.18); g.lineJoin = 'round'; g.stroke(); }
}
// 옷장: 머리 위 모자 5벌(섬 모자는 기본). 머리 꼭대기는 (0, -0.5r)
function drawHat(g, r, kind, mood, t) {
  const LN = 'rgba(40,25,20,.7)'; const lw = Math.max(1, r * 0.04);
  g.save(); g.translate(r * 0.02, -r * 0.5); g.rotate(Math.sin(t * 1.6) * 0.04); g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = LN;
  if (kind === 'cap') {
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(-r * 0.42, r * 0.04); g.bezierCurveTo(-r * 0.4, -r * 0.4, r * 0.4, -r * 0.4, r * 0.42, r * 0.04); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2f5fb8'; g.fillRect(-r * 0.42, -r * 0.06, r * 0.84, r * 0.1); g.strokeRect(-r * 0.42, -r * 0.06, r * 0.84, r * 0.1);
    g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(0, -r * 0.01, r * 0.05, 0, TAU); g.fill();
  } else if (kind === 'crown') {
    g.fillStyle = '#ffcf4a'; g.beginPath(); g.moveTo(-r * 0.36, r * 0.04); g.lineTo(-r * 0.4, -r * 0.34); g.lineTo(-r * 0.18, -r * 0.14); g.lineTo(0, -r * 0.4); g.lineTo(r * 0.18, -r * 0.14); g.lineTo(r * 0.4, -r * 0.34); g.lineTo(r * 0.36, r * 0.04); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3fb2c4'; for (const x of [-0.2, 0, 0.2]) { g.beginPath(); g.arc(r * x, -r * 0.04, r * 0.05, 0, TAU); g.fill(); }
  } else if (kind === 'shell') {
    g.fillStyle = '#f7b7a3'; g.beginPath(); g.moveTo(-r * 0.4, r * 0.04); g.bezierCurveTo(-r * 0.46, -r * 0.46, r * 0.46, -r * 0.46, r * 0.4, r * 0.04); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#c0705c'; for (let i = -2; i <= 2; i += 1) { g.beginPath(); g.moveTo(i * r * 0.05, r * 0.04); g.lineTo(i * r * 0.14, -r * 0.3); g.stroke(); }
  } else if (kind === 'star') {
    g.fillStyle = '#9ee26e'; g.beginPath(); g.ellipse(0, 0, r * 0.3, r * 0.1, 0, 0, TAU); g.fill(); g.stroke();
    star(g, r * 0.04, -r * 0.2 + Math.sin(t * 3) * r * 0.02, r * 0.2, '#ffe08a', LN);
  } else if (kind === 'scarf') {
    g.fillStyle = '#4fb14a'; g.beginPath(); g.ellipse(0, 0, r * 0.34, r * 0.1, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(-r * 0.5, r * 1.32); g.quadraticCurveTo(0, r * 1.5, r * 0.5, r * 1.32); g.lineTo(r * 0.5, r * 1.2); g.quadraticCurveTo(0, r * 1.38, -r * 0.5, r * 1.2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.rect(r * 0.3, r * 1.28, r * 0.14, r * 0.34); g.fill(); g.stroke();
  } else { g.restore(); return false; }
  g.restore(); return true;
}
function drawSpirit(g, s, mood, t) {
  const pic = ART[SPIRIT_PIC[mood]];
  if (pic) { drawSpiritPic(g, s, pic, mood, t); return; }
  const r = s / 2; const breathe = 1 + Math.sin(t * 2.2) * 0.03;
  const hop = mood === 'happy' || mood === 'cheer' ? -Math.abs(Math.sin(t * 5)) * r * 0.2 : mood === 'worry' ? Math.sin(t * 24) * r * 0.02 : 0;
  g.save(); g.translate(0, hop);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, r * 0.98 - hop, r * 0.62, r * 0.12, 0, 0, TAU); g.fill();
  g.scale(1 / breathe, breathe);
  // 몸: 물방울
  const body = (ox = 0, oy = 0) => { g.beginPath(); g.moveTo(ox, -r * 0.5 + oy); g.bezierCurveTo(r * 0.95 + ox, -r * 0.2 + oy, r * 0.95 + ox, r * 0.95 + oy, ox, r * 0.95 + oy); g.bezierCurveTo(-r * 0.95 + ox, r * 0.95 + oy, -r * 0.95 + ox, -r * 0.2 + oy, ox, -r * 0.5 + oy); g.closePath(); };
  body(); g.fillStyle = SP_SHADE; g.fill();
  g.save(); g.clip(); body(-r * 0.09, -r * 0.1); g.fillStyle = SP_BASE; g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, r * 0.05); g.lineCap = 'round';
  g.beginPath(); g.moveTo(-r * 0.6, r * 0.12); g.bezierCurveTo(-r * 0.6, -r * 0.12, -r * 0.3, -r * 0.34, -r * 0.08, -r * 0.4); g.stroke();
  body(); g.strokeStyle = SP_LINE; g.lineWidth = Math.max(1.2, r * 0.05); g.lineJoin = 'round'; g.stroke();
  // 눈·볼·입
  const blink = (t % 3.6) < 0.12 ? 0.15 : 1; const INK = '#16314a'; g.fillStyle = INK;
  const smile = mood === 'happy' || mood === 'proud' || mood === 'cheer';
  const ey = mood === 'sad' ? r * 0.38 : r * 0.28;
  g.strokeStyle = INK; g.lineWidth = r * 0.07; g.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const ex = sx * r * 0.3;
    if (mood === 'happy' || mood === 'proud') { g.beginPath(); g.arc(ex, ey, r * 0.1, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (mood === 'wait') { g.beginPath(); g.arc(ex, ey - r * 0.02, r * 0.1, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); }
    else if (mood === 'cheer') { star(g, ex, ey, r * 0.14, '#ffd25e', INK); }
    else if (mood === 'worry') { g.beginPath(); g.ellipse(ex, ey, r * 0.09, r * 0.14 * blink, 0, 0, TAU); g.fill(); g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(ex - sx * r * 0.14, ey - r * 0.3 - sx * r * 0.0); g.lineTo(ex + sx * r * 0.12, ey - r * 0.22 + 0); g.stroke(); g.fillStyle = '#7fd7ff'; g.beginPath(); g.ellipse(sx * r * 0.64, ey - r * 0.1, r * 0.05, r * 0.08, 0, 0, TAU); g.fill(); g.fillStyle = INK; }
    else { g.beginPath(); g.ellipse(ex, ey, r * 0.08, r * 0.115 * blink, 0, 0, TAU); g.fill(); }
  }
  g.fillStyle = 'rgba(255,120,140,.62)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * r * 0.5, ey + r * 0.16, r * 0.12, r * 0.07, 0, 0, TAU); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = r * 0.06; g.lineCap = 'round'; g.beginPath();
  if (mood === 'sad') g.arc(0, ey + r * 0.38, r * 0.12, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood === 'worry') { g.moveTo(-r * 0.14, ey + r * 0.3); g.quadraticCurveTo(-r * 0.07, ey + r * 0.22, 0, ey + r * 0.3); g.quadraticCurveTo(r * 0.07, ey + r * 0.38, r * 0.14, ey + r * 0.3); }
  else if (mood === 'wait') { g.ellipse(0, ey + r * 0.26, r * 0.06, r * 0.05 + Math.sin(t * 2.2) * r * 0.015, 0, 0, TAU); }
  else if (smile) { g.arc(0, ey + r * 0.14, mood === 'cheer' ? r * 0.2 : r * 0.17, 0.1, Math.PI - 0.1); if (mood === 'cheer') { g.closePath(); g.fillStyle = '#ff8a9a'; g.fill(); } }
  else g.arc(0, ey + r * 0.12, r * 0.12, 0.2, Math.PI - 0.2);
  g.stroke();
  if (mood === 'wait') { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = `900 ${Math.round(r * 0.3)}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillText('z', r * 0.78, -r * 0.2 - ((t * 20) % 10) * r * 0.01); }
  if (mood === 'proud' || mood === 'cheer') { const k = 0.6 + 0.4 * Math.sin(t * 6); star(g, -r * 0.82, -r * 0.1, r * 0.1 * k, '#ffe08a', null); star(g, r * 0.84, r * 0.2, r * 0.08 * (1.2 - k * 0.4), '#fff', null); }
  // 손 흔들기(인사)
  if (mood === 'hello' || mood === 'cheer') { g.fillStyle = SP_BASE; g.beginPath(); g.ellipse(r * 0.92, r * 0.1 + Math.sin(t * 7) * r * 0.1, r * 0.14, r * 0.2, 0.5, 0, TAU); g.fill(); g.strokeStyle = SP_LINE; g.lineWidth = Math.max(1, r * 0.04); g.stroke(); }
  if (OUTFIT !== 'isle' && drawHat(g, r, OUTFIT, mood, t)) { g.restore(); return; }
  // 머리 위 작은 섬 모자: 흙 한 색 + 풀 본색·그늘 두 단 + 테두리(세로 그라데이션 뺌)
  g.save(); g.translate(r * 0.02, -r * 0.5 - r * 0.02); g.rotate(Math.sin(t * 1.6) * 0.05);
  g.fillStyle = '#8a5a35'; g.beginPath(); g.moveTo(-r * 0.36, 0); g.quadraticCurveTo(0, r * 0.38, r * 0.36, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,35,20,.6)'; g.lineWidth = Math.max(1, r * 0.035); g.stroke();
  g.fillStyle = '#4fb14a'; g.beginPath(); g.ellipse(0, 0, r * 0.4, r * 0.13, 0, 0, TAU); g.fill();
  g.fillStyle = '#9ee26e'; g.beginPath(); g.ellipse(-r * 0.02, -r * 0.025, r * 0.36, r * 0.095, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,70,30,.55)'; g.beginPath(); g.ellipse(0, 0, r * 0.4, r * 0.13, 0, 0, TAU); g.stroke();
  g.strokeStyle = '#6b4a2e'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(0, -r * 0.02); g.quadraticCurveTo(r * 0.04, -r * 0.2, r * 0.1, -r * 0.3); g.stroke();
  g.fillStyle = mood === 'sad' ? '#6aa860' : '#3fae56';
  const droop = mood === 'sad' ? 0.55 : 0;
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(r * 0.1, -r * 0.3); g.quadraticCurveTo(r * 0.1 + sx * r * 0.2, -r * (0.46 - droop * 0.5), r * 0.1 + sx * r * 0.3, -r * (0.26 - droop * 0.3)); g.quadraticCurveTo(r * 0.1 + sx * r * 0.14, -r * 0.28, r * 0.1, -r * 0.3); g.fill(); }
  g.restore();
  g.restore();
}
// 그린 「동실」(세 표정): 2단 명암 + 짙은 청록 테두리, 속 질감 없음. 숨쉬기·깡충·살짝 기울기는 코드
function drawSpiritPic(g, s, pic, mood, t) {
  const r = s / 2; const breathe = 1 + Math.sin(t * 2.2) * 0.03;
  const hop = mood === 'happy' ? -Math.abs(Math.sin(t * 5)) * r * 0.2 : 0;
  const w = s * 1.25; const h = w * (pic.height / pic.width);
  g.save(); g.translate(0, hop);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, r * 0.98 - hop, r * 0.62, r * 0.12, 0, 0, TAU); g.fill();
  g.translate(0, r * 0.95); g.rotate(Math.sin(t * 1.6) * (mood === 'sad' ? 0.02 : 0.05)); g.scale(1 / breathe, breathe * (mood === 'sad' ? 0.96 : 1));
  g.imageSmoothingQuality = 'high';
  g.drawImage(pic, -w / 2, -h, w, h);
  g.restore();
}

// ============================================================
// 화면 상태와 그리기: 바다, 섬(도시 화면), 바다 지도, 효과
// ============================================================
let ui; let ctx; let W = 360; let H = 640;
let S = null; let sMain = null; let sDaily = null; let paused = true;
let T = 0; let view = 'city'; let viewK = 0;
let camY = 0; let camVel = 0; let worldH = 2000;
let sheetK = 0; let sheetWant = false;
let selPlot = null; let selIsl = null;
const plotFx = {}; const islFx = {};
let parts = []; let pops = []; let rings = []; let shake = 0; let flash = 0;
let flares = []; let pendIslFlare = null; // 빛 그림 효과(별빛·광선·반짝 가루). 그림이 오면 쓰고 없으면 건너뜀. 점수와 상관없는 겉 효과
let spirit = { mood: 'hello', hop: 0, until: 0 };
let prodTimer = {};
const maxParts = () => (reduce ? 60 : 200);

const PLOTS = [
  { type: 'wall', x: -6, y: -100, sc: 1 }, { type: 'lumber', x: -120, y: -50, sc: 1 }, { type: 'quarry', x: 114, y: -52, sc: 1 },
  { type: 'hall', x: 0, y: -14, sc: 0.95 }, { type: 'wh', x: -128, y: 32, sc: 1 }, { type: 'mine', x: 128, y: 30, sc: 1 },
  { type: 'barracks', x: -58, y: 78, sc: 1 }, { type: 'harbor', x: 58, y: 84, sc: 1 },
];
const HOME = { rx: 190, ry: 118 };
const BS = 1.25; // 건물 그림 배율
const RES_COL = ['#d99d62', '#c7d1db', '#ff9be6'];
const MAP_SP = 190;

// ---------- 바다 ----------
let seaGrad = null; let cloudSpr = null; let topFade = null;
function buildStatic() {
  { const [c, g] = mk(4, 160); const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, 'rgba(18,58,96,.92)'); gr.addColorStop(0.55, 'rgba(22,70,110,.6)'); gr.addColorStop(1, 'rgba(30,90,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 160); topFade = c; } // 위 자원 줄 밑으로 섬이 스며들게
  const [c, g] = mk(4, 512); const gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#1a2f66'], [0.22, '#1f4f8f'], [0.5, '#2a86b8'], [0.78, '#3cc0c6'], [1, '#79e0d2']].forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); seaGrad = c;
  const [c2, g2] = mk(256, 112);
  [[58, 72, 44], [104, 56, 54], [158, 60, 50], [204, 76, 36], [128, 80, 52]].forEach(([x, y, r]) => {
    const q = g2.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(0.55, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    g2.fillStyle = q; g2.beginPath(); g2.arc(x, y, r, 0, TAU); g2.fill();
  });
  cloudSpr = c2;
}
function mapPos(i) { return { x: S.isl[i].fx * W, y: 130 + (7 - i) * MAP_SP }; }
function homeMapPos() { return { x: W * 0.5, y: 130 + 7 * MAP_SP + 205 }; }
function layoutWorld() { worldH = homeMapPos().y + 190; camY = clamp(camY, camMinY(), camMaxY()); }
const camMinY = () => -20;
const camMaxY = () => Math.max(camMinY(), worldH - H);

// 바다 그림(ART.bg)이 오면: 화면을 덮게 맞춰 한 번 그려 두고, 가운데(섬·건물 자리)는 어둡게 눌러 놀이 요소보다 튀지 않게(배경은 화려, 놀이 요소가 먼저)
let bgCan = null;
function buildBg() {
  if (!ART.bg || !W || !H) { bgCan = null; return; }
  const R = Math.min(window.devicePixelRatio || 1, 2);
  const [c, g] = mk(W * R, H * R); g.scale(R, R);
  const im = ART.bg; const kk = Math.max(W / im.width, H / im.height); const iw = im.width * kk; const ih = im.height * kk;
  g.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
  g.fillStyle = 'rgba(24,59,66,.18)'; g.fillRect(0, 0, W, H);
  const cg = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.15, W / 2, H * 0.52, Math.max(W, H) * 0.62);
  cg.addColorStop(0, 'rgba(12,40,72,.5)'); cg.addColorStop(1, 'rgba(12,40,72,0)');
  g.fillStyle = cg; g.fillRect(0, 0, W, H);
  bgCan = c;
}
const SEA_TINT = ['', 'rgba(255,150,96,.12)', 'rgba(130,100,210,.14)', 'rgba(70,225,180,.11)'];
function drawSea(cy, t) {
  if (bgCan) ctx.drawImage(bgCan, 0, 0, W, H);
  else { const k = 512 / worldH; const sy0 = clamp(cy * k, 0, 511); const sh = Math.min(512 - sy0, H * k); const dh = sh / k; ctx.drawImage(seaGrad, 0, sy0, 4, Math.max(1, sh), 0, sy0 / k - cy, W, dh); if (cy < 0) { ctx.fillStyle = '#1a2f66'; ctx.fillRect(0, 0, W, -cy + 1); } if (sy0 / k - cy + dh < H) { ctx.fillStyle = '#79e0d2'; ctx.fillRect(0, sy0 / k - cy + dh - 1, W, H); } }
  // 물결: 세 겹, 시차
  const cfg = [[84, 3.2, 0.1, 0.5, 0.7], [58, 2.6, 0.13, 0.78, 1.1], [40, 2, 0.16, 1, 1.7]];
  ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let L = 0; L < 3; L += 1) {
    const [sp, amp, al, par, spd] = cfg[L]; const off = cy * par; const first = Math.floor(off / sp) - 1;
    ctx.strokeStyle = `rgba(255,255,255,${al})`;
    for (let k = first; k * sp - off < H + sp; k += 1) {
      const y = k * sp - off + ((k * 37) % 17); const ph = k * 1.7 + L;
      const ax = ((k * 53) % 120);
      ctx.beginPath();
      for (let x = -ax; x < W + 16; x += 16) { const yy = y + (reduce ? 0 : Math.sin(x * 0.03 + t * spd + ph) * amp); if (x === -ax) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke();
    }
  }
  // 구름 그림자처럼 천천히 지나가는 흰 구름
  if (!reduce) {
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 5; i += 1) { const wy = 200 + i * 430; const y = wy - cy * 1.18; if (y < -90 || y > H + 20) continue; const x = ((i * 191 + t * (4 + i)) % (W + 320)) - 160; ctx.drawImage(cloudSpr, x, y, 220, 96); }
    ctx.globalAlpha = 1;
  }
  // 바다마다 물 빛깔 한 겹: 맑은 바다 → 노을 → 땅거미 → 비취 (글자 대비는 판이 따로 받치므로 옅게)
  const tint = SEA_TINT[(S && S.mode === 'main' ? S.sea || 0 : 0) % 4];
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
}

// ---------- 효과 ----------
function addPart(p) { if (parts.length < maxParts()) parts.push(p); }
function burst(x, y, n, cols, spread = 1, up = 1) {
  const m = reduce ? Math.ceil(n * 0.3) : n;
  for (let i = 0; i < m; i += 1) {
    const a = rr(0, TAU); const v = rr(40, 150) * spread;
    addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * up, g: 220, life: 0, max: rr(0.45, 0.9), s: rr(2.4, 5), col: cols[(Math.random() * cols.length) | 0], kind: Math.random() < 0.5 ? 'sq' : 'dot' });
  }
}
function addRing(x, y, col, r1 = 60, wd = 3) { rings.push({ x, y, col, r1, life: 0, max: 0.6, wd }); }
// 빛 그림 효과: 별빛(건물 완성·섬 차지), 광선(최고 레벨·섬 차지·새 바다), 반짝 가루. 그림이 있을 때만, 한 번에 8개 안
function addFlare(x, y, size, kind) {
  if (!ART.fx_spark || flares.length >= 8) return;
  flares.push({ x, y, t: 0, dur: reduce ? 0.3 : kind === 'rays' ? 0.8 : 0.55, s: size, kind });
}
function drawFlares() {
  if (!flares.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of flares) {
    const k = f.t; const e = easeOutCubic(k); const a = (1 - k) * (1 - k);
    const img = f.kind === 'rays' ? ART.fx_rays : f.kind === 'glitter' ? ART.fx_glitter : ART.fx_spark;
    if (!img) continue;
    const sz = f.s * (0.45 + e * 0.75); ctx.globalAlpha = Math.min(1, a * 1.1);
    if (f.kind === 'rays' && !reduce) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 0.9); ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
    else ctx.drawImage(img, f.x - sz / 2, f.y - sz / 2, sz, sz);
  }
  ctx.restore();
}
function addPop(x, y, txt, k) { pops.push({ x, y, txt, k, life: 0, max: 1.3 }); if (pops.length > 40) pops.shift(); }
function stepFx(dt) {
  for (const p of parts) { p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter((p) => p.life < p.max);
  for (const r of rings) r.life += dt; rings = rings.filter((r) => r.life < r.max);
  for (const p of pops) p.life += dt; pops = pops.filter((p) => p.life < p.max);
  for (const f of flares) f.t += dt / f.dur; flares = flares.filter((f) => f.t < 1);
  shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt * 3);
}
function drawFx() {
  for (const r of rings) { const k = r.life / r.max; ctx.strokeStyle = r.col; ctx.globalAlpha = (1 - k) * 0.9; ctx.lineWidth = r.wd * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r1 * easeOutCubic(k), r.r1 * 0.45 * easeOutCubic(k), 0, 0, TAU); ctx.stroke(); }
  for (const p of parts) { const k = p.life / p.max; ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.col; if (p.kind === 'sq') ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.55, 0, TAU); ctx.fill(); } }
  ctx.globalAlpha = 1;
  for (const p of pops) {
    const k = p.life / p.max; const sc = easeOutBack(Math.min(1, p.life / 0.22)); const y = p.y - easeOutCubic(k) * 34; const al = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save(); ctx.translate(p.x, y); ctx.scale(sc, sc); ctx.globalAlpha = al;
    ctx.font = '900 15px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(p.txt).width + 24; ctx.fillStyle = 'rgba(10,30,50,.62)'; ctx.beginPath(); ctx.roundRect(-w / 2, -12, w, 24, 12); ctx.fill();
    if (p.k >= 0) resIcon(ctx, p.k, -w / 2 + 12, 0, 16);
    ctx.fillStyle = '#fff'; ctx.fillText(p.txt, -w / 2 + (p.k >= 0 ? 22 : 10), 1);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---------- 도시 화면 ----------
let sheetH = 0;
const visTop = () => 130; // 자원 줄(40) + 건설 줄(40) + 소식 칩 줄 아래
const visBottom = () => Math.max(visTop() + 140, H - 80 - sheetH);
function cityXf() {
  const rx = Math.min(W * 0.47, 200); const base = rx / HOME.rx; const o = sheetK;
  // 시트가 열리면 시트 위 빈 곳에 건물 전체가 들어오게 줄이고 올린다
  const avail = visBottom() - visTop(); const zOpen = Math.min(base * 0.95, avail / 310);
  const cyOpen = visTop() + avail / 2 + 57 * zOpen; const cyClosed = H * 0.5;
  return { cx: W / 2, cy: cyClosed + (cyOpen - cyClosed) * o, z: base + (zOpen - base) * o };
}
function plotScreen(p, xf = cityXf()) {
  const bob = reduce ? 0 : Math.sin(T * 1.1) * 2.5;
  return { x: xf.cx + p.x * xf.z, y: xf.cy + p.y * xf.z + bob, z: xf.z };
}
function drawScaffold(g, z, al) {
  g.save(); g.globalAlpha = al; g.strokeStyle = '#b98552'; g.lineWidth = 2.2 * z; g.lineCap = 'round';
  const pts = [[-26, 8], [26, 8], [-26, -10], [26, -10]];
  for (const [x, y] of pts) { g.beginPath(); g.moveTo(x * z, y * z); g.lineTo(x * z, (y - 50) * z); g.stroke(); }
  for (const h of [-18, -36]) { g.beginPath(); g.moveTo(-26 * z, (8 + h) * z); g.lineTo(26 * z, (8 + h) * z); g.lineTo(26 * z, (-10 + h) * z); g.stroke(); g.beginPath(); g.moveTo(-26 * z, (8 + h) * z); g.lineTo(-26 * z, (-10 + h) * z); g.lineTo(26 * z, (-10 + h) * z); g.stroke(); }
  g.restore();
}
function ringProgress(g, x, y, r, k, col) {
  g.fillStyle = 'rgba(10,30,50,.42)'; g.beginPath(); g.arc(x, y, r - 2.5, 0, TAU); g.fill();
  g.lineWidth = 5; g.strokeStyle = 'rgba(10,30,50,.55)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  const a1 = -Math.PI / 2 + TAU * clamp(k, 0.02, 1);
  g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, a1); g.stroke();
  // 진행 끝에 반짝이는 머리(앞으로 가고 있다는 느낌)
  const hx = x + Math.cos(a1) * r; const hy = y + Math.sin(a1) * r;
  g.fillStyle = 'rgba(255,240,190,.35)'; g.beginPath(); g.arc(hx, hy, 5.5, 0, TAU); g.fill();
  g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(hx, hy, 2.6, 0, TAU); g.fill();
}
function fmtClock(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); if (s >= 3600) return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function drawCity(alpha, zoomMul) {
  if (alpha <= 0.01) return;
  const xf = cityXf(); const z = xf.z * zoomMul; const bob = reduce ? 0 : Math.sin(T * 1.1) * 2.5;
  ctx.save(); ctx.globalAlpha = alpha;
  const cx = xf.cx; const cy = xf.cy + bob;
  const spr = islSprite('home', HOME.rx, HOME.ry, THEMES[0], 777, { avoid: PLOTS.map((p) => [p.x, p.y, 50]), trees: 14, fall: -150 });
  // 바다 위 그림자와 물결 고리
  ctx.fillStyle = 'rgba(8,40,70,.22)'; ctx.beginPath(); ctx.ellipse(cx, cy + (HOME.ry * 1.6 + 60) * z, HOME.rx * 0.8 * z, HOME.ry * 0.34 * z, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 2; i += 1) { const k = reduce ? 0.4 : (T * 0.25 + i * 0.5) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + (HOME.ry * 1.55 + 54) * z, HOME.rx * (0.55 + 0.35 * k) * z, HOME.ry * (0.2 + 0.14 * k) * z, 0, 0, TAU); ctx.stroke(); }
  blitIsl(ctx, spr, cx, cy, z);
  // 사이드 폭포: 물줄기를 따라 흰 결이 흘러내림
  if (!reduce) {
    const fy0 = HOME.ry * 0.7; const flen = (HOME.ry * 1.25 + HOME.rx * 0.2) * 0.62; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i += 1) { const k = (T * 0.9 + i / 4) % 1; const y0 = fy0 + flen * k; const y1 = Math.min(fy0 + flen - 3, y0 + 13); if (y1 <= y0) continue; ctx.lineWidth = (i % 2 ? 1.6 : 2.4) * z; const xo = (i % 2 ? 1.6 : -1.4) * z; ctx.globalAlpha = alpha * (0.4 + 0.6 * Math.sin(Math.PI * k)); ctx.beginPath(); ctx.moveTo(cx - 150 * z + xo, cy + y0 * z); ctx.lineTo(cx - 150 * z + xo, cy + y1 * z); ctx.stroke(); }
    ctx.globalAlpha = alpha;
  }
  // 사이드 폭포 물보라
  if (!reduce) { ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i += 1) { const k = (T * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.arc(cx + (-150 + Math.sin(i * 3 + T * 3) * 2) * z, cy + (HOME.ry * 0.7 + 150 * k) * z, (2.4 - k) * z * 1.4, 0, TAU); ctx.fill(); } }
  // 접근 중인 해적선
  drawRaidShip(true);
  // 건물
  const q = S.q;
  for (const p of PLOTS) {
    const ps = plotScreen(p, { cx, cy: xf.cy, z }); const lv = S.b[p.type]; const s = p.sc * z * BS;
    const qi = q.find((x) => x.type === p.type); const fx = plotFx[p.type] || (plotFx[p.type] = { pop: 1, done: 0 });
    const selected = selPlot === p.type;
    // 받침
    const pad = corners(ps.x, ps.y + 6 * s, 50 * s, 50 * s);
    ctx.save();
    if (lv === 0) {
      ctx.globalAlpha = alpha * (qi ? 0.9 : 0.6 + 0.25 * Math.sin(T * 3));
      poly(ctx, [pad.back, pad.right, pad.front, pad.left], 'rgba(255,255,255,.2)', null);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...pad.left); ctx.lineTo(...pad.back); ctx.lineTo(...pad.right); ctx.lineTo(...pad.front); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      if (!qi) { ctx.globalAlpha = alpha * 0.42; blit(ctx, bSprite(p.type, 1), ps.x, ps.y, s * 0.78); }
    } else if (p.type !== 'hall') {
      poly(ctx, [pad.back, pad.right, pad.front, pad.left], '#d9d1b8', 'rgba(60,45,30,.25)');
      poly(ctx, [pad.left, pad.front, [pad.front[0], pad.front[1] + 4 * s], [pad.left[0], pad.left[1] + 4 * s]], '#a69d84', null);
      poly(ctx, [pad.front, pad.right, [pad.right[0], pad.right[1] + 4 * s], [pad.front[0], pad.front[1] + 4 * s]], '#bfb69c', null);
    }
    ctx.restore();
    if (selected) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -T * 14; ctx.beginPath(); ctx.moveTo(...pad.left); ctx.lineTo(...pad.back); ctx.lineTo(...pad.right); ctx.lineTo(...pad.front); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); }
    // 건물 (눌림·완성 튕김)
    if (lv > 0) {
      const pop = easeOutBack(clamp(fx.pop, 0, 1)); const sq = 1 - pop; const dn = fx.done > 0 ? fx.done : 0;
      ctx.save(); ctx.translate(ps.x, ps.y); ctx.scale(1 + sq * 0.08 + dn * 0.1, 1 - sq * 0.12 - dn * 0.04 + dn * 0.12);
      if (qi) ctx.globalAlpha = alpha * 0.92;
      blit(ctx, bSprite(p.type, lv), 0, 0, s);
      ctx.save(); ctx.scale(s, s); animBuilding(ctx, p.type, lv, T); ctx.restore();
      ctx.restore();
    }
    if (qi) {
      drawScaffold_at(ps, s, alpha);
      // 공사 중: 비계 아래서 톱밥·돌가루가 이따금 톡톡 튄다
      if (!reduce && alpha > 0.5 && T - (fx.dustT || 0) > 0.55) { fx.dustT = T; burst(ps.x + (Math.random() - 0.5) * 40 * s, ps.y - (6 + Math.random() * 30) * s, 3, ['#e9cf9f', '#c9a777', '#fff4d6'], 0.35, 0.6); }
      const k = 1 - (qi.end - S.t) / (qi.end - qi.start);
      const ry = ps.y - (lv > 0 ? 78 : 56) * s;
      ringProgress(ctx, ps.x, ry, 15, k, '#ffd25e');
      ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,30,50,.7)';
      const tx = fmtClock(qi.end - S.t); ctx.strokeText(tx, ps.x, ry + 27); ctx.fillText(tx, ps.x, ry + 27);
      ctx.fillStyle = '#ffd25e'; ctx.font = '900 12px system-ui, sans-serif'; ctx.fillText(String(qi.to), ps.x, ry + 1);
    } else {
      // 올릴 수 있으면 위로 오르는 화살표
      const info = upgradeInfo(S, p.type);
      if (info.ok) {
        const ay = ps.y - (lv > 0 ? 88 : 48) * s + (reduce ? 0 : Math.sin(T * 4 + p.x) * 3);
        const ak = clamp(z / 0.9, 0.65, 1);
        ctx.save(); ctx.translate(ps.x, ay); ctx.scale(ak, ak);
        if (!reduce) { const hk = (T * 0.62 + p.x * 0.013) % 1; ctx.strokeStyle = lv === 0 ? `rgba(255,190,80,${0.55 * (1 - hk)})` : `rgba(120,230,150,${0.55 * (1 - hk)})`; ctx.lineWidth = 2.2 * (1 - hk) + 0.4; ctx.beginPath(); ctx.arc(0, 0, 11 + hk * 11, 0, TAU); ctx.stroke(); } // 누를 수 있다는 잔잔한 물결
        ctx.fillStyle = 'rgba(8,40,70,.28)'; ctx.beginPath(); ctx.ellipse(0, 12.5, 8, 2.6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(8,40,70,.12)'; ctx.beginPath(); ctx.arc(0, 2.2, 9.6, 0.15, Math.PI - 0.15); ctx.fill();
        ctx.fillStyle = lv === 0 ? '#ffb02e' : '#38b866'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(6, 1); ctx.lineTo(2.4, 1); ctx.lineTo(2.4, 6); ctx.lineTo(-2.4, 6); ctx.lineTo(-2.4, 1); ctx.lineTo(-6, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    // 레벨 배지
    if (lv > 0) {
      const bx = ps.x + 30 * s; const by = ps.y + 14 * s;
      ctx.fillStyle = 'rgba(10,30,50,.7)'; ctx.beginPath(); ctx.arc(bx, by, 9.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = lv >= MAXLV ? '#ffd25e' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(lv), bx, by + 0.5);
    }
  }
  // 섬 요정 (지나가며 인사)
  { const sx = cx + (-70 + Math.sin(T * 0.5) * 20) * z; const sy = cy + (-4 + Math.sin(T * 1.4) * 4) * z - Math.abs(spirit.hop) * 18; drawSpiritAt(sx, sy, 34 * z * 1.3); }
  ctx.restore();
}
function drawScaffold_at(ps, s, alpha) { ctx.save(); ctx.translate(ps.x, ps.y); drawScaffold(ctx, s, alpha * 0.8); ctx.restore(); }
// 상황에 맞는 표정: 방금 한 일(happy/proud/cheer) > 습격이 가까움(worry) > 할 일이 없음(wait) > 인사
function spiritMood() {
  if (spirit.mood !== 'hello') return spirit.mood;
  if (S && S.mode === 'main' && S.raid && S.raid.at - S.t < 120000 && S.raid.at > S.t) return 'worry';
  if (S && !S.q.length && !S.tq.length && !S.fl.length && S.b.hall > 1 && !S.ev) return 'wait';
  return 'happy';
}
function drawSpiritAt(x, y, s) { ctx.save(); ctx.translate(x, y); try { drawSpirit(ctx, s, spiritMood(), T); } catch (e) { /* */ } ctx.restore(); }

function drawRaidShip(city) {
  const R = S.raid; const warn = S.mode === 'daily' ? 180000 : 60000; const left = R.at - S.t;
  if (left > warn || left < 0 || S.b.hall < 2) return;
  const k = 1 - left / warn;
  const x = city ? W * (0.9 - 0.4 * k) : homeMapPos().x + 100 - 120 * k;
  const y = city ? H * (0.24 + 0.1 * k) : homeMapPos().y - 700 * (1 - k) - camY - 60;
  ctx.save(); ctx.translate(x, y + (reduce ? 0 : Math.sin(T * 2.2) * 2)); ctx.scale(city ? 0.9 : 0.8, city ? 0.9 : 0.8);
  ctx.fillStyle = '#3a2a40'; ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(18, -2); ctx.lineTo(12, 9); ctx.lineTo(-12, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b3f63'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -32); ctx.lineTo(16, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(9, -29); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- 바다 지도 ----------
function shipSprite(g, x, y, dir, col, s = 1, dim = false) {
  g.save(); g.translate(x, y); g.scale(dir * s, s); if (dim) g.globalAlpha = 0.8;
  g.fillStyle = 'rgba(8,40,70,.25)'; g.beginPath(); g.ellipse(0, 10, 15, 4, 0, 0, TAU); g.fill();
  g.fillStyle = '#8a5a35'; g.beginPath(); g.moveTo(-15, -2); g.lineTo(15, -2); g.lineTo(9, 8); g.lineTo(-9, 8); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-14, -2, 28, 2);
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(1, -3); g.lineTo(1, -28); g.lineTo(15, -6); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-1, -3); g.lineTo(-1, -22); g.lineTo(-11, -6); g.closePath(); g.fill();
  g.restore();
}
function bez(p0, p1, p2, u) { const a = (1 - u) ** 2; const b = 2 * (1 - u) * u; const c = u * u; return { x: a * p0.x + b * p1.x + c * p2.x, y: a * p0.y + b * p1.y + c * p2.y }; }
function fleetPath(f) {
  const hp = homeMapPos(); const ip = mapPos(f.tgt);
  const p0 = { x: hp.x, y: hp.y - 74 }; const p2 = { x: ip.x, y: ip.y + 40 };
  const p1 = { x: (p0.x + p2.x) / 2 + (ip.x > W / 2 ? -70 : 70), y: (p0.y + p2.y) / 2 };
  return [p0, p1, p2];
}
function drawFlag(g, x, y, col, t, k = 1) {
  g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26 * k); g.stroke();
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - 26 * k); for (let i = 0; i <= 5; i += 1) g.lineTo(x + (i * 3), y - 26 * k + Math.sin(t * 5 + i) * 1.4); for (let i = 5; i >= 0; i -= 1) g.lineTo(x + (i * 3), y - 26 * k + 9 + Math.sin(t * 5 + i) * 1.4); g.closePath(); g.fill();
}
const keepCache = new Map();
function keepSprite(tier, mine) {
  const key = `${tier}${mine ? 'm' : 'e'}`; let s = keepCache.get(key);
  if (!s) { const [c, g] = mk(100 * 2, 100 * 2); g.scale(2, 2); g.translate(50, 70); drawKeep(g, tier, mine); s = c; keepCache.set(key, s); }
  return s;
}
// 섬 이름표: 테두리 글씨 대신 칩 하나(둥글기 8)에 이름 · 구분선 · 그림 + 숫자
function islLabel(g, x, y, name, txt, ic, nameCol = '#fff') {
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = '800 13px system-ui, sans-serif'; const nw = g.measureText(name).width;
  g.font = '900 13px system-ui, sans-serif'; const tw = txt ? g.measureText(txt).width + 26 : 0;
  const w = 10 + nw + (txt ? 9 + tw : 0) + 10; const x0 = x - w / 2; const h = 26;
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(x0, y - h / 2 + 2, w, h, 8); g.fill();
  g.fillStyle = 'rgba(9,34,56,.86)'; g.beginPath(); g.roundRect(x0, y - h / 2, w, h, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.stroke();
  g.font = '800 13px system-ui, sans-serif'; g.fillStyle = nameCol; g.fillText(name, x0 + 10, y + 1);
  if (txt) {
    const sx = x0 + 10 + nw + 5; g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(sx, y - 7, 1, 14);
    ic(g, sx + 15, y); g.font = '900 13px system-ui, sans-serif'; g.fillStyle = '#fff'; g.fillText(txt, sx + 25, y + 1);
  }
}
const shieldIcon = (g, x, y) => { g.fillStyle = '#7fb2ff'; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x + 5, y - 6); g.lineTo(x + 5, y); g.quadraticCurveTo(x + 5, y + 5, x, y + 7); g.quadraticCurveTo(x - 5, y + 5, x - 5, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 1, y - 5, 2, 10); };
const flagIcon = (g, x, y) => { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 3, y + 7); g.lineTo(x - 3, y - 7); g.stroke(); g.fillStyle = '#ffd25e'; g.beginPath(); g.moveTo(x - 3, y - 7); g.lineTo(x + 6, y - 4); g.lineTo(x - 3, y - 1); g.closePath(); g.fill(); };

function drawMap(alpha, zoomMul) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(W / 2, H / 2); ctx.scale(zoomMul, zoomMul); ctx.translate(-W / 2, -H / 2);
  const hp = homeMapPos();
  // 항로 점선
  ctx.setLineDash([3, 9]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); let prev = hp; ctx.moveTo(hp.x, hp.y - camY);
  for (let i = 0; i < 8; i += 1) { const p = mapPos(i); ctx.quadraticCurveTo((prev.x + p.x) / 2 + (i % 2 ? 40 : -40), (prev.y + p.y) / 2 - camY, p.x, p.y + 40 - camY); prev = { x: p.x, y: p.y + 40 }; }
  ctx.stroke(); ctx.setLineDash([]);
  // 섬들
  for (let i = 0; i < 8; i += 1) {
    const p = mapPos(i); const y = p.y - camY; if (y < -150 || y > H + 150) continue;
    const isl = S.isl[i]; const rx = 62 + i * 2.2; const ry = 38 + i * 1.3;
    const spr = islSprite(`m${i}`, rx, ry, THEMES[i], isl.seed, { trees: 5, treeScale: 0.1, simple: true });
    const bob = reduce ? 0 : Math.sin(T * 1.2 + i * 1.7) * 3; const fx = islFx[i];
    const by = y + bob;
    ctx.fillStyle = 'rgba(8,30,60,.2)'; ctx.beginPath(); ctx.ellipse(p.x, by + spr.depth + 18, rx * 0.8, ry * 0.3, 0, 0, TAU); ctx.fill();
    for (let k = 0; k < 2; k += 1) { const u = reduce ? 0.4 : (T * 0.25 + k * 0.5 + i * 0.13) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.3 * (1 - u)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(p.x, by + spr.depth + 14, rx * (0.6 + 0.4 * u), ry * (0.2 + 0.12 * u), 0, 0, TAU); ctx.stroke(); }
    const sc = fx && fx.pop > 0 ? 1 + 0.06 * Math.sin(fx.pop * 9) * fx.pop : 1;
    blitIsl(ctx, spr, p.x, by, sc);
    const mine = isl.owner === 'me';
    if (pendIslFlare && pendIslFlare.i === i) { // 차지한 섬이 지도에 보이면 빛 그림 한 번(겉 효과)
      if (T > pendIslFlare.until) pendIslFlare = null;
      else if (view === 'sea' && viewK > 0.9 && !modalKind && ART.fx_spark) { const zx = W / 2 + (p.x - W / 2) * zoomMul; const zy = H / 2 + (by - 20 - H / 2) * zoomMul; addFlare(zx, zy, 200, 'rays'); addFlare(zx, zy, 110, 'spark'); addFlare(zx, zy + 10, 140, 'glitter'); pendIslFlare = null; }
    }
    ctx.drawImage(keepSprite(i, mine), p.x - 50, by - 70 + 2, 100, 100);
    const fl = mine ? (fx ? clamp(fx.flag, 0, 1) : 1) : 1;
    drawFlag(ctx, p.x + 2, by - 26 - i * 1.6, mine ? '#ffd25e' : '#a35cff', T, fl);
    if (selIsl === i) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -T * 16; ctx.beginPath(); ctx.ellipse(p.x, by + 6, rx + 14, ry + 14, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    // 이름표와 배지
    const nm = islName(ui.lang, i, isl.sea);
    if (mine) islLabel(ctx, p.x, by + spr.depth + 46, nm, `+${islRate(isl).toFixed(1)}/s`, flagIcon, '#ffd25e');
    else islLabel(ctx, p.x, by + spr.depth + 46, nm, String(sum3(isl.tr)), shieldIcon);
    const fleet = S.fl.find((f) => f.tgt === i && f.state === 'out'); if (fleet && !reduce) { /* 도착 때 연기 */ }
  }
  // 내 섬
  {
    const y = hp.y - camY; const rx = 92; const ry = 56; const bob = reduce ? 0 : Math.sin(T * 1.1) * 3;
    const spr = islSprite('homeMap', rx, ry, THEMES[0], 777, { trees: 7, fall: -76, treeScale: 0.12, simple: true });
    ctx.fillStyle = 'rgba(8,30,60,.22)'; ctx.beginPath(); ctx.ellipse(hp.x, y + bob + spr.depth + 20, rx * 0.8, ry * 0.3, 0, 0, TAU); ctx.fill();
    blitIsl(ctx, spr, hp.x, y + bob);
    ctx.save(); ctx.translate(hp.x, y + bob + 4); blit(ctx, bSprite('hall', S.b.hall), 0, 0, 0.62); ctx.restore();
    ctx.save(); ctx.translate(hp.x - 40, y + bob + 16); blit(ctx, bSprite('barracks', Math.max(1, S.b.barracks)), 0, 0, 0.4); ctx.restore();
    ctx.save(); ctx.translate(hp.x + 40, y + bob + 22); blit(ctx, bSprite('harbor', Math.max(1, S.b.harbor)), 0, 0, 0.42); ctx.restore();
    drawFlag(ctx, hp.x + 6, y + bob - 36, '#4f7cff', T);
    islLabel(ctx, hp.x, y + bob + spr.depth + 40, ui.t('yours'), '', null, '#ffd25e');
    drawSpiritAt(hp.x - 74, y + bob - 26 + Math.sin(T * 1.8) * 3, 34);
  }
  // 함대
  for (const f of S.fl) {
    const path = fleetPath(f);
    const u = f.state === 'out' ? clamp((S.t - f.t0) / f.dur, 0, 1) : 1 - clamp((S.t - (f.back - f.dur)) / f.dur, 0, 1);
    const q = bez(path[0], path[1], path[2], u); const q2 = bez(path[0], path[1], path[2], clamp(u + (f.state === 'out' ? 0.02 : -0.02), 0, 1));
    const dir = q2.x >= q.x ? 1 : -1; const y = q.y - camY + (reduce ? 0 : Math.sin(T * 3 + f.id) * 1.5);
    for (let k = 1; k <= 5; k += 1) { const uu = clamp(u - (f.state === 'out' ? 1 : -1) * k * 0.012, 0, 1); const w = bez(path[0], path[1], path[2], uu); ctx.fillStyle = `rgba(255,255,255,${0.35 - k * 0.06})`; ctx.beginPath(); ctx.ellipse(w.x, w.y - camY + 9, 9 - k, 3, 0, 0, TAU); ctx.fill(); }
    shipSprite(ctx, q.x, y, dir, f.state === 'out' ? '#ff9f43' : '#7fb2ff', 1.05);
    ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,30,60,.75)'; const tx = `${sum3(f.n)} · ${fmtClock((f.state === 'out' ? f.arrive : f.back) - S.t)}`; ctx.strokeText(tx, q.x, y - 36); ctx.fillStyle = '#fff'; ctx.fillText(tx, q.x, y - 36);
  }
  drawRaidShip(false);
  ctx.restore();
}

// ---------- 전체 ----------
function draw() {
  if (!ctx || !S) return;
  ctx.save();
  if (shake > 0 && !reduce) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  const cyHome = camMaxY(); const seaCam = cyHome + (camY - cyHome) * viewK;
  drawSea(seaCam, T);
  const e = easeOutCubic(viewK);
  drawCity(1 - e, 1 + e * 0.35);
  drawMap(e, 1.25 - e * 0.25);
  drawFx();
  drawFlares();
  // 자원 줄·건설 칸 밑으로 섬과 이름표가 부드럽게 스며들게(글자와 겹쳐 보이지 않게)
  if (topFade) { ctx.globalAlpha = 0.3 + 0.7 * e; ctx.drawImage(topFade, 0, 0, 4, 160, 0, 0, W, visTop() + 64); ctx.globalAlpha = 1; }
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.45})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

function resize() {
  // 그리기 배율은 최대 2 (docs/정한 것.md 성능 규칙)
  const dpr = Math.min(window.devicePixelRatio || 1, 2); const c = ui.canvas; const r = c.parentElement.getBoundingClientRect();
  c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); c.style.width = `${r.width}px`; c.style.height = `${r.height}px`;
  ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); W = r.width; H = r.height;
  if (ART.bg) buildBg();
  if (S) layoutWorld();
}

// ---------- 손 입력 ----------
const ptr = { down: false, x: 0, y: 0, sy: 0, cam0: 0, moved: false, ly: 0, lt: 0 };
function bindInput() {
  const c = ui.canvas;
  c.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const r = c.getBoundingClientRect();
    ptr.down = true; ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.cam0 = camY; ptr.moved = false; ptr.ly = ptr.y; ptr.lt = performance.now(); camVel = 0;
    try { c.setPointerCapture(e.pointerId); } catch { /* */ }
  }, { passive: false });
  c.addEventListener('pointermove', (e) => {
    if (!ptr.down) return; const r = c.getBoundingClientRect(); const y = e.clientY - r.top;
    if (!ptr.moved && Math.abs(y - ptr.y) > 7) ptr.moved = true;
    if (ptr.moved && view === 'sea') { camY = clamp(ptr.cam0 - (y - ptr.y), camMinY() - 30, camMaxY() + 30); const now = performance.now(); camVel = -(y - ptr.ly) / Math.max(1, now - ptr.lt) * 1000; ptr.ly = y; ptr.lt = now; }
  });
  const up = (e) => {
    if (!ptr.down) return; ptr.down = false;
    if (!ptr.moved) onCanvasTap(ptr.x, ptr.y);
    else if (performance.now() - ptr.lt > 90) camVel = 0;
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { ptr.down = false; });
}
function plotAt(x, y) {
  const xf = cityXf(); let best = null; let bd = 1e9;
  for (const p of PLOTS) { const ps = plotScreen(p, xf); const s = p.sc * ps.z * BS; const cy = ps.y - (S.b[p.type] > 0 ? 26 : 8) * s; const d = Math.hypot(x - ps.x, (y - cy) * 0.85); if (d < 50 * s && d < bd) { best = p; bd = d; } }
  return best;
}
function islandAt(x, y) {
  for (let i = 7; i >= 0; i -= 1) { const p = mapPos(i); const py = p.y - camY + 6; const rx = 62 + i * 2.2 + 12; const ry = 40 + i * 1.3 + 30; if (((x - p.x) / rx) ** 2 + ((y - py - 10) / ry) ** 2 < 1) return i; }
  const hp = homeMapPos(); if (Math.hypot(x - hp.x, (y - (hp.y - camY)) * 0.7) < 90) return 'home';
  return null;
}
function onCanvasTap(x, y) {
  if (paused || !S) return;
  if (view === 'city') {
    // 요정 톡
    const xf = cityXf(); const sx = xf.cx + (-70 + Math.sin(T * 0.5) * 20) * xf.z; const sy = xf.cy + (-4) * xf.z;
    if (Math.hypot(x - sx, y - sy) < 30) { spirit.hop = 1; ui.sfx('tap'); burst(sx, sy - 10, 8, ['#8be8dc', '#fff'], 0.6); return; }
    const p = plotAt(x, y);
    if (p) {
      const fx = plotFx[p.type] || (plotFx[p.type] = { pop: 1, done: 0 }); fx.pop = 0; ui.sfx('tap'); buzz(8);
      const ps = plotScreen(p); addRing(ps.x, ps.y + 6, 'rgba(255,255,255,.9)', 46 * ps.z, 2.5);
      openBuildingSheet(p.type);
    } else closeSheet();
  } else {
    const i = islandAt(x, y);
    if (i === 'home') { setView('city'); ui.sfx('tap'); } else if (i !== null) { ui.sfx('tap'); openIslandSheet(i); } else closeSheet();
  }
}
function setView(v) {
  if (view === v) return; view = v; closeSheet();
  if (v === 'sea') { camVel = 0; if (!ptr.touched) { camY = camMaxY(); ptr.touched = true; } }
  syncTabs();
}

// ---------- 매 프레임 갱신 ----------
function animate(dt) {
  viewK += ((view === 'sea' ? 1 : 0) - viewK) * damp(7, dt); if (Math.abs(viewK - (view === 'sea' ? 1 : 0)) < 0.002) viewK = view === 'sea' ? 1 : 0;
  sheetK += ((sheetWant ? 1 : 0) - sheetK) * damp(9, dt);
  if (!ptr.down && Math.abs(camVel) > 4) { camY += camVel * dt; camVel *= Math.exp(-4 * dt); if (camY < camMinY() || camY > camMaxY()) { camY = clamp(camY, camMinY(), camMaxY()); camVel = 0; } } else if (!ptr.down) { camVel = 0; if (camY > camMaxY()) camY += (camMaxY() - camY) * damp(10, dt); else if (camY < camMinY()) camY += (camMinY() - camY) * damp(10, dt); }
  for (const k in plotFx) { const f = plotFx[k]; f.pop = Math.min(1, f.pop + dt * 4.5); f.done = Math.max(0, f.done - dt * 3.2); }
  for (const k in islFx) { const f = islFx[k]; f.pop = Math.max(0, f.pop - dt * 1.4); f.flag = Math.min(1, f.flag + dt * 0.9); }
  spirit.hop = Math.max(0, spirit.hop - dt * 2.2);
  if (T > spirit.until && spirit.mood !== 'hello') spirit.mood = 'hello';
  stepFx(dt);
  // 생산 건물 위로 +숫자 (눈요기. 실제 계산은 연속)
  if (S && view === 'city' && !paused && viewK < 0.3 && !reduce) {
    const r = rates(S); const xf = cityXf();
    for (const p of PLOTS) {
      const k = PROD_RES[p.type]; if (k === undefined || S.b[p.type] < 1) continue;
      prodTimer[p.type] = (prodTimer[p.type] ?? rr(0.5, 3)) - dt;
      if (prodTimer[p.type] <= 0) { prodTimer[p.type] = 3.2 + rr(0, 1.6); const ps = plotScreen(p, xf); addPop(ps.x, ps.y - 88 * ps.z, `+${Math.max(1, Math.round(r[k] * 3.6))}`, k); }
    }
  }
}

// ============================================================
// 화면 위 단추·시트·창 (HTML). 글자는 전부 STR 에서.
// ============================================================
const IC = {
  r0: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="15.5" height="10.5" rx="3" fill="#b87a45"/><rect x="2.5" y="7" width="15.5" height="3.6" rx="2" fill="#d99d62"/><ellipse cx="17.5" cy="12.2" rx="3.6" ry="5.2" fill="#f0cf9c" stroke="#7a4a28"/><ellipse cx="17.5" cy="12.2" rx="1.5" ry="2.6" fill="none" stroke="#7a4a28"/></svg>',
  r1: '<svg viewBox="0 0 24 24"><path d="M3 18.5L6 8.5 13 5l7 6-1 7.5z" fill="#9aa7b5" stroke="#4d5b6c" stroke-linejoin="round"/><path d="M6 8.5L13 5l1 6-7 1z" fill="#d6dde6"/></svg>',
  r2: '<svg viewBox="0 0 24 24"><path d="M12 2.5l6 6.5-6 12.5L6 9z" fill="#ff9be6" stroke="#7a3fb0" stroke-linejoin="round"/><path d="M12 2.5l6 6.5-6 3z" fill="#fff" opacity=".45"/><path d="M6 9l6 3 6-3" fill="none" stroke="#7a3fb0" opacity=".6"/></svg>',
  u0: '<svg viewBox="0 0 24 24"><path d="M12 2.8l8 2.6v6.2c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V5.4z" fill="#6f9dff" stroke="#27468f" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 2.8v18.8" stroke="#fff" stroke-width="2" opacity=".55"/></svg>',
  u1: '<svg viewBox="0 0 24 24"><path d="M12 21v-7.5M12 13.5L5.5 5.5M12 13.5l6.5-8" stroke="#8a5a35" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M5.5 5.5q6.5 6 13 0" stroke="#e8c58f" stroke-width="2" fill="none"/><circle cx="12" cy="8" r="3" fill="#7fd68a" stroke="#2c7a3a"/></svg>',
  u2: '<svg viewBox="0 0 24 24"><path d="M1.8 11.5L12 5l10.2 6.5-6-1.2L12 20l-4.2-9.7z" fill="#ffb04d" stroke="#a45a12" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="1.6" fill="#fff4d6"/></svg>',
  u3: '<svg viewBox="0 0 24 24"><path d="M3 14.5h18l-3.2 5.5H6.2z" fill="#8a5a35" stroke="#4d2f19" stroke-linejoin="round"/><path d="M12.5 3v11M13.5 4l6.5 9h-6.5z" fill="#f4f1ea" stroke="#4d2f19" stroke-linejoin="round" stroke-width="1.2"/></svg>',
  city: '<svg viewBox="0 0 24 24"><path d="M2.5 18.5c1.5-5.5 5-8 9.5-8s8 2.5 9.5 8c-3.5 2.4-6.5 3-9.5 3s-6-.6-9.5-3z" fill="currentColor" opacity=".9"/><path d="M12 10.5V5m0 0c-2.4.2-4 1-5 2.6M12 5c2.4.2 4 1 5 2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  army: '<svg viewBox="0 0 24 24"><path d="M5 4.5l9.5 9.5M19 4.5L9.5 14M4.2 19.8l3.6-3.6M19.8 19.8l-3.6-3.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  sea: '<svg viewBox="0 0 24 24"><path d="M2.5 9c2.2-2 4.2-2 6.4 0s4.2 2 6.4 0 3.4-1.6 6.2 0M2.5 14.5c2.2-2 4.2-2 6.4 0s4.2 2 6.4 0 3.4-1.6 6.2 0M2.5 20c2.2-2 4.2-2 6.4 0s4.2 2 6.4 0 3.4-1.6 6.2 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M6 21V4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6 5h11.5l-2.6 3.8 2.6 3.8H6" fill="currentColor" opacity=".9" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  exit: '<svg viewBox="0 0 24 24"><path d="M10 4.5H6.2A1.7 1.7 0 0 0 4.5 6.2v11.6a1.7 1.7 0 0 0 1.7 1.7H10M15 8l4 4-4 4M19 12H9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hammer: '<svg viewBox="0 0 24 24"><path d="M14.5 3.5l6 6-2.6 2.6-1-1L13 14.5 9.5 11l3.4-3.9-1-1z" fill="currentColor"/><path d="M11 12.5L4 19.5l1.6 1.6 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z" fill="currentColor"/></svg>',
  wall: '<svg viewBox="0 0 24 24"><path d="M3 20V9h3V6h3v3h2V6h3v3h2V6h3v3h-.01V20z" fill="currentColor"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4M6 5h12l-3 4 3 4H6" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
};
const CSS = `
/* 디자인 체계(docs/디자인 체계.md 2장) 토큰으로: 흐림 없는 불투명 판(surface), 들어간 곳(sunken), 칩 둥글기 8, 조작 14, 단추 18, 판 28.
   글씨는 11·13·15·18·24, 굵기 600·800·900. 누르는 것은 아래 단단한 턱(깊이 1), 떠 있는 판은 위 그림자(깊이 2). */
.is-ui{position:absolute;inset:0;z-index:1;pointer-events:none;font-weight:800;color:#fff;font-variant-numeric:tabular-nums;--isl-panel:color-mix(in srgb,var(--bg) 80%,#0a1a2a);--isl-chip:color-mix(in srgb,var(--bg) 62%,#04111d)}
.is-ui button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}
.is-ui svg{display:block;width:100%;height:100%}
.is-ui .qi{display:inline-block;font-style:normal}.is-list span .qi{vertical-align:-5px;margin-right:2px}
/* 게임 밖(시작·끝 화면)에서는 섬 장면만 남기고 조작 줄을 모두 치운다: 언어 고르기·시작 판과 겹치지 않게 */
.is-ui.out>:not(.is-modal){opacity:0;visibility:hidden;transition:opacity .16s,visibility 0s .16s}
.is-ui>*{transition:opacity .24s}
.is-top{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px}
.is-rc{pointer-events:auto;flex:1;min-width:0;height:40px;position:relative;display:flex;align-items:center;gap:6px;padding:0 8px 2px 6px;border-radius:8px;background:var(--isl-chip);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.is-rc .ri{width:22px;height:22px;flex:none}
.is-rc .tx{min-width:0;line-height:1.08}.is-rc b{font-size:15px;font-weight:900;display:block;letter-spacing:-.01em}.is-rc small{display:block;font-size:11px;line-height:1.25;font-weight:600;color:rgba(255,255,255,.74);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.is-rc .cap{position:absolute;left:6px;right:6px;bottom:3px;height:3px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}.is-rc .cap i{display:block;height:100%;width:0;background:var(--c);border-radius:2px;transition:width .3s}
.is-rc.full .cap i{background:#ffb02e}.is-rc.full small{color:#ffcf7a}.is-rc.bump{animation:is-bump .3s}
@keyframes is-bump{50%{transform:scale(1.06)}}
.is-end{pointer-events:auto;width:44px;height:44px;flex:none;border-radius:8px;background:var(--isl-chip);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);padding:10px 11px;color:rgba(255,255,255,.85)}
.is-end:active,.is-q:active{transform:scale(.96)}
.is-qrow{position:absolute;left:8px;right:8px;top:54px;display:flex;gap:6px}
.is-q{pointer-events:auto;flex:1;min-width:0;height:44px;display:flex;align-items:center;gap:3px;padding:0 5px 0 5px;border-radius:8px;background:color-mix(in srgb,var(--isl-chip) 78%,transparent);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);font-size:13px;position:relative;overflow:hidden;text-align:left;transition:transform 80ms}
.is-q .qi{width:16px;height:16px;flex:none;color:var(--accent)}.is-q span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:800}.is-q em{font-style:normal;margin-left:auto;font-weight:900;font-size:13px;color:rgba(255,255,255,.9);padding-left:0}
.is-q.idle{background:color-mix(in srgb,var(--isl-chip) 45%,transparent);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),inset 0 0 0 1.5px transparent;color:rgba(255,255,255,.6)}.is-q.idle .qi{color:rgba(255,255,255,.5)}
.is-q i.pb{position:absolute;left:0;bottom:0;height:3px;background:var(--accent);transition:width .3s linear}
.is-row3{position:absolute;left:8px;right:8px;top:104px;display:flex;gap:6px;align-items:center;justify-content:space-between}
.is-day{pointer-events:auto;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px 0 7px;border-radius:999px;background:var(--gold,#ffcf4a);color:#2a1d05;font-size:13px}.is-day .qi{width:15px;height:15px}
.is-raid{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 8px;border-radius:999px;background:var(--danger,#ff5d5d);color:#fff;font-size:13px;box-shadow:0 3px 0 rgba(120,20,20,.6);animation:is-pulse 1s ease-in-out infinite alternate;margin-left:auto}.is-raid .qi{width:16px;height:16px}
@keyframes is-pulse{to{transform:scale(1.04)}}
.is-toasts{position:absolute;left:0;right:0;top:138px;display:flex;flex-direction:column;align-items:center;gap:6px}
.is-toast{padding:7px 14px;border-radius:999px;background:var(--isl-panel);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 6px 16px rgba(0,0,0,.28);font-size:13px;animation:is-toast .4s cubic-bezier(.2,1.3,.35,1) both;transition:opacity .4s,transform .4s}
.is-toast.out{opacity:0;transform:translateY(-8px)}.is-toast.good{background:#17775a}
@keyframes is-toast{from{opacity:0;transform:translateY(-12px) scale(.9)}to{opacity:1;transform:none}}
.is-tabs{pointer-events:auto;position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px;border-radius:18px;background:var(--isl-panel);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 -6px 24px rgba(0,0,0,.25)}
.is-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;padding:4px 2px;border-radius:14px;background:transparent;font-size:13px;color:rgba(255,255,255,.74);position:relative;transition:background .16s,transform 80ms,color .16s}
.is-tab .qi{width:24px;height:24px}.is-tab:active{transform:scale(.94)}
.is-tab.on{background:color-mix(in srgb,var(--accent) 16%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 40%,transparent);color:var(--accent)}
.is-tab .dot{position:absolute;top:5px;right:24%;width:9px;height:9px;border-radius:50%;background:#ffb02e;box-shadow:0 0 0 2px var(--isl-panel)}
.is-sheet{position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 80px);max-height:54%;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:28px;background:var(--surface,#2a587a);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 -10px 40px rgba(0,0,0,.35);padding:16px 16px 16px;transform:translateY(130%);opacity:0;pointer-events:none;transition:transform .42s cubic-bezier(.2,1.15,.35,1),opacity .2s;touch-action:pan-y}
.is-sheet.on{transform:none;opacity:1;pointer-events:auto}
.is-sh-h{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.is-sh-h h3{margin:0;font-size:18px;font-weight:900;line-height:1.2;letter-spacing:-.01em}.is-sh-h h3 em{font-style:normal;font-size:13px;font-weight:800;margin-left:6px;padding:2px 8px;border-radius:999px;background:var(--sunken,rgba(0,0,0,.25));vertical-align:2px}
.is-sh-h p{margin:2px 0 0;font-size:13px;color:rgba(255,255,255,.74);font-weight:600;line-height:1.3}
.is-sh-t{flex:1;min-width:0}
.is-bic{width:56px;height:56px;flex:none;border-radius:14px;background:var(--sunken,rgba(0,0,0,.25));box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.is-x{width:44px;height:44px;padding:12px;border-radius:14px;background:var(--surface-2,rgba(255,255,255,.12));box-shadow:0 3px 0 var(--sunken,rgba(0,0,0,.3));flex:none;align-self:flex-start}
.is-x:active{transform:translateY(2px);box-shadow:0 1px 0 var(--sunken,rgba(0,0,0,.3))}
.is-costs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}
.is-chip{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px 0 5px;border-radius:999px;background:var(--sunken,rgba(0,0,0,.28));font-size:13px;font-weight:900}.is-chip .qi{width:18px;height:18px}
.is-chip.lack{color:#ffb4a8;background:rgba(120,30,30,.45)}
.is-time{margin-left:auto;font-size:13px;color:rgba(255,255,255,.74)}
.is-note{margin:2px 0 8px;font-size:13px;color:#ffd9a0;font-weight:800;min-height:1em}
.is-act{width:100%;min-height:52px;margin-bottom:5px;border-radius:18px;font-size:18px;font-weight:900;color:var(--on-accent,#14141f);background:var(--accent);box-shadow:0 5px 0 var(--accent-deep,#a8741a),inset 0 1px 0 rgba(255,255,255,.45);transition:transform 80ms,box-shadow 80ms;display:flex;align-items:center;justify-content:center;gap:8px}
.is-act:active{transform:translateY(4px);box-shadow:0 1px 0 var(--accent-deep,#a8741a),inset 0 1px 0 rgba(255,255,255,.45)}
.is-act[disabled],.is-act.dis{background:var(--surface-2,#5a7388);color:rgba(255,255,255,.6);box-shadow:0 5px 0 var(--sunken,#3d5163);cursor:default}
.is-ghost{margin-top:8px;width:100%;min-height:44px;border-radius:14px;background:var(--surface-2,rgba(255,255,255,.12));box-shadow:0 3px 0 var(--sunken,rgba(0,0,0,.3));font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px}.is-ghost .qi{width:18px;height:18px;color:var(--gold,#ffd25e)}
.is-ghost:active{transform:translateY(2px);box-shadow:0 1px 0 var(--sunken,rgba(0,0,0,.3))}
.is-urow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.12)}.is-urow:first-of-type{border-top:0}
.is-urow .qi{width:36px;height:36px;flex:none;padding:4px;border-radius:14px;background:var(--sunken,rgba(255,255,255,.1))}
.is-urow .ut{flex:1;min-width:0;line-height:1.25}.is-urow .ut b{font-size:15px}.is-urow .ut small{display:block;font-size:11px;color:rgba(255,255,255,.74);font-weight:600}
.is-mini{display:inline-flex;align-items:center;gap:2px;margin-right:6px;font-size:11px;font-weight:800}.is-mini .qi{width:13px;height:13px;padding:0;background:none}.is-mini.lack{color:#ffb4a8}
.is-btn{min-width:48px;height:44px;margin-bottom:3px;padding:0 12px;border-radius:14px;background:var(--accent);color:var(--on-accent,#14141f);font-size:15px;font-weight:900;box-shadow:0 3px 0 var(--accent-deep,#a8741a)}
.is-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--accent-deep,#a8741a)}.is-btn.dis{background:var(--surface-2,#5a7388);color:rgba(255,255,255,.6);box-shadow:0 3px 0 var(--sunken,#3d5163)}
.is-btn.soft{background:var(--surface-2,rgba(255,255,255,.16));color:#fff;box-shadow:0 3px 0 var(--sunken,rgba(0,0,0,.3));min-width:44px;padding:0}
.is-tri{display:flex;align-items:center;justify-content:center;gap:6px;margin:2px 0 8px;font-size:13px;color:rgba(255,255,255,.74)}.is-tri .qi{width:22px;height:22px}.is-tri .ar{opacity:.7}
.is-bar{height:6px;border-radius:3px;background:var(--sunken,rgba(255,255,255,.14));overflow:hidden;margin:4px 0 0}.is-bar i{display:block;height:100%;background:var(--accent);width:0}
.is-meta{display:flex;gap:8px;flex-wrap:wrap;font-size:13px;color:rgba(255,255,255,.74);margin:4px 0 8px}.is-meta span{display:inline-flex;align-items:center;gap:4px}.is-meta .qi{width:15px;height:15px}
.is-vd{display:flex;align-items:center;justify-content:center;gap:6px;margin:8px 0;padding:8px 12px;border-radius:14px;font-size:15px}
.is-vd.easy{background:rgba(52,184,110,.26);color:#a8ffd0}.is-vd.close{background:rgba(255,176,46,.24);color:#ffe0a0}.is-vd.risky{background:rgba(255,92,92,.24);color:#ffc0b8}.is-vd.none{background:var(--sunken,rgba(255,255,255,.1))}
.is-2{display:flex;gap:8px;align-items:flex-start}.is-2 .is-act{flex:1}.is-2 .is-ghost{margin:0;flex:0 0 38%;min-height:52px}
.is-modal{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:16px;background:color-mix(in srgb,var(--scrim,#04141f) 78%,transparent);pointer-events:auto;animation:is-fade .24s both}
@keyframes is-fade{from{opacity:0}}
.is-card{width:min(350px,100%);max-height:100%;overflow:auto;padding:24px 16px 16px;border-radius:28px;background:var(--surface,#2a587a);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 24px 60px rgba(0,0,0,.45);text-align:center;animation:is-card .42s cubic-bezier(.2,1.2,.35,1) both}
@keyframes is-card{from{opacity:0;transform:translateY(18px) scale(.92)}}
.is-card h2{margin:0 0 4px;font-size:24px;font-weight:900;letter-spacing:-.02em}.is-card h2.win{color:var(--gold,#ffd25e)}.is-card h2.lose{color:#cfd9ee}
.is-card p{margin:4px 0 12px;font-size:15px;font-weight:600;color:rgba(255,255,255,.74)}
.is-cols{display:grid;grid-template-columns:1fr 34px 1fr;gap:4px;align-items:start;margin:8px 0}
.is-side h4{margin:0 0 6px;font-size:13px;color:rgba(255,255,255,.74)}
.is-ur{display:flex;align-items:center;gap:6px;margin:4px 0;font-size:13px}.is-ur .qi{width:22px;height:22px;flex:none}.is-ur .bw{flex:1;height:8px;border-radius:4px;background:var(--sunken,rgba(255,255,255,.14));overflow:hidden}.is-ur .bw i{display:block;height:100%;width:100%;border-radius:4px;background:var(--ok,#5fe3a1);transition:width .42s cubic-bezier(.3,.9,.3,1)}
.is-side.foe .bw i{background:#ff8a7a}
.is-ur b{min-width:2.2ch;text-align:right}.is-ur b.hit{animation:is-hit .3s}
@keyframes is-hit{30%{transform:scale(1.35);color:var(--gold,#ffd25e)}}
.is-vs{align-self:center;font-size:15px;color:rgba(255,255,255,.74);line-height:1.1}.is-vs b{display:block;font-size:11px}
.is-res{margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;min-height:30px}
.is-list{margin:8px 0;text-align:left;font-size:15px;font-weight:600}.is-list h5{margin:12px 0 4px;font-size:13px;font-weight:800;color:rgba(255,255,255,.6)}
.is-list .li{display:flex;align-items:center;gap:6px;padding:4px 0}.is-list .qi{width:20px;height:20px}
.is-menu .is-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 12px;margin:0 0 8px;border-radius:14px;background:var(--surface-2,rgba(255,255,255,.1));box-shadow:0 3px 0 var(--sunken,rgba(0,0,0,.3));text-align:left}
.is-menu .is-opt:active{transform:translateY(2px);box-shadow:0 1px 0 var(--sunken,rgba(0,0,0,.3))}
.is-menu .is-opt .qi{width:26px;height:26px;flex:none;color:var(--accent)}.is-menu .is-opt b{display:block;font-size:15px}.is-menu .is-opt small{display:block;font-size:13px;color:rgba(255,255,255,.74);font-weight:600;line-height:1.3}
.is-menu .is-opt.hot{background:color-mix(in srgb,var(--accent) 18%,var(--surface-2,#3a6a8c));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 55%,transparent),0 3px 0 var(--sunken,rgba(0,0,0,.3))}
.is-menu .is-opt.warn .qi{color:#ff9a8a}
/* 진행 요약: 몇 번째 바다 · 8섬 중 몇 섬(칸 8개) · 섬 힘 */
.is-ach{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.is-ach div{padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.07)}.is-ach div.on{background:rgba(129,219,205,.22);opacity:1}.is-ach b{display:block;font-size:13px}.is-ach small{display:block;font-size:11px;font-weight:600;color:rgba(255,255,255,.8)}
.is-outs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.is-outs button{min-height:44px;padding:6px;border-radius:10px;background:rgba(255,255,255,.1);text-align:center}.is-outs button.on{background:var(--accent);color:#183B42}.is-outs button.lock{outline:1.5px dashed rgba(255,255,255,.45);outline-offset:-3px}.is-outs b{display:block;font-size:12.5px}.is-outs small{display:block;font-size:11px;font-weight:700}
.is-prog{margin:0 0 12px;padding:12px;border-radius:14px;background:var(--sunken,rgba(0,0,0,.25))}
.is-prog .pr{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.is-prog .pr b{font-size:15px}.is-prog .pr span{font-size:13px;color:rgba(255,255,255,.74);font-weight:600}
.is-prog .pips{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:8px}.is-prog .pips i{height:8px;border-radius:3px;background:rgba(255,255,255,.14)}.is-prog .pips i.on{background:var(--accent)}
.is-hint{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 88px);text-align:center;font-size:13px;pointer-events:none;transition:opacity .4s}
.is-hint span{display:inline-block;padding:6px 14px;border-radius:999px;background:var(--isl-panel);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.is-evchip{pointer-events:auto;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 8px;border-radius:999px;background:#7ee0ff;color:#06304a;font-size:13px;font-weight:800;box-shadow:0 3px 0 #3a9ec4}.is-evchip .qi{width:15px;height:15px}.is-evchip.buff{background:var(--gold,#ffcf4a);color:#2a1d05;box-shadow:0 3px 0 #c99312;pointer-events:none}
.is-evchip.pulse{animation:is-pulse .9s ease-in-out infinite alternate}
.is-seabtn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 92px);pointer-events:auto;min-height:52px;padding:0 24px;border-radius:18px;background:var(--accent);color:var(--on-accent,#14141f);font-weight:900;font-size:15px;box-shadow:0 5px 0 var(--accent-deep,#a8741a),0 10px 24px rgba(0,0,0,.3);white-space:nowrap}
.is-seabtn:active{transform:translateX(-50%) translateY(4px);box-shadow:0 1px 0 var(--accent-deep,#a8741a)}
`;

let uiEl; let sheetEl; let modalEl; let sheetKind = null; let sheetKey = null; let sheetSig = ''; let reportQ = []; let modalKind = null;
const selMap = {};
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
function fmtDur(ms) {
  const s = Math.max(0, Math.round(ms / 1000)); const t = ui.t;
  const sp = ui.lang === 'zh' ? '' : ' ';
  if (s < 60) return `${s}${t('sec')}`;
  if (s < 3600) return `${Math.floor(s / 60)}${t('min')}${s % 60 ? `${sp}${s % 60}${t('sec')}` : ''}`;
  return `${Math.floor(s / 3600)}${t('hr')}${sp}${Math.floor((s % 3600) / 60)}${t('min')}`;
}
const qi = (k) => `<i class="qi">${IC[k]}</i>`;
const chip = (k, v, lack) => `<span class="is-chip${lack ? ' lack' : ''}">${qi(`r${k}`)}${fmt(v)}</span>`;
const costChips = (cost) => cost.map((c, k) => (c > 0 ? chip(k, c, S.res[k] < c) : '')).join('');
const miniCost = (cost) => cost.map((c, k) => (c > 0 ? `<span class="is-mini${S.res[k] < c ? ' lack' : ''}">${qi(`r${k}`)}${c}</span>` : '')).join('');
const bname = (type) => ui.t(`b_${type}`);

function toast(txt, cls = '') {
  const box = uiEl.querySelector('.is-toasts'); if (!box) return;
  if ([...box.children].some((c) => c.textContent === txt)) return;
  while (box.children.length > 3) box.firstChild.remove();
  const d = document.createElement('div'); d.className = `is-toast ${cls}`; d.textContent = txt; box.appendChild(d);
  setTimeout(() => d.classList.add('out'), 2300); setTimeout(() => d.remove(), 2800);
}

// ---------- 뼈대 ----------
function buildChrome() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const stage = ui.canvas.parentElement;
  uiEl = document.createElement('div'); uiEl.className = 'is-ui out';
  uiEl.innerHTML = `
    <div class="is-top">
      ${[0, 1, 2].map((k) => `<div class="is-rc" data-k="${k}" style="--c:${['#d99d62', '#c7d1db', '#ff9be6'][k]}"><i class="ri">${IC[`r${k}`]}</i><div class="tx"><b>0</b><small>+0/s</small></div><div class="cap"><i></i></div></div>`).join('')}
      <button class="is-end" data-act="end">${IC.exit}</button>
    </div>
    <div class="is-qrow">
      <button class="is-q" data-act="qb" data-i="0"><i class="qi">${IC.hammer}</i><span></span><em></em><i class="pb"></i></button>
      <button class="is-q" data-act="qb" data-i="1"><i class="qi">${IC.hammer}</i><span></span><em></em><i class="pb"></i></button>
      <button class="is-q" data-act="qt"><i class="qi">${IC.army}</i><span></span><em></em><i class="pb"></i></button>
    </div>
    <div class="is-row3"><button class="is-evchip hidden" data-act="ev"><i class="qi">${IC.bolt}</i><b></b></button><span class="is-day hidden"><i class="qi">${IC.cal}</i><b></b></span><span class="is-raid hidden"><i class="qi">${IC.wall}</i><b></b></span></div>
    <button class="is-seabtn hidden" data-act="nextsea"></button>
    <div class="is-toasts"></div>
    <div class="is-hint"><span></span></div>
    <div class="is-sheet"></div>
    <div class="is-tabs">
      ${['city', 'army', 'sea', 'menu'].map((k) => `<button class="is-tab" data-act="tab" data-v="${k}">${qi(k)}<b></b><i class="dot hidden"></i></button>`).join('')}
    </div>
    <div class="is-modal hidden"></div>`;
  stage.appendChild(uiEl);
  sheetEl = uiEl.querySelector('.is-sheet'); modalEl = uiEl.querySelector('.is-modal');
  uiEl.addEventListener('click', onUiClick);
  // 시트가 끌려 올라가도 캔버스 쪽으로 새지 않게
  ['pointerdown'].forEach((ev) => sheetEl.addEventListener(ev, (e) => e.stopPropagation()));
  paintStatic();
}
let paintedLang = '';
function paintStatic() {
  paintedLang = ui.lang; const t = ui.t;
  uiEl.querySelector('.is-end').setAttribute('aria-label', t('endSession'));
  const tabs = ['tabCity', 'tabArmy', 'tabSea', 'tabMenu'];
  uiEl.querySelectorAll('.is-tab b').forEach((b, i) => { b.textContent = t(tabs[i]); });
  uiEl.querySelectorAll('.is-tab').forEach((b, i) => b.setAttribute('aria-label', t(tabs[i])));
  uiEl.querySelector('.is-hint span').textContent = t('tapPlot');
  sheetSig = '';
}
function syncTabs() {
  uiEl.querySelectorAll('.is-tab').forEach((b) => {
    const v = b.dataset.v; let on = false;
    if (v === 'city') on = view === 'city' && sheetKind !== 'army' && sheetKind !== 'menu';
    else if (v === 'sea') on = view === 'sea' && sheetKind !== 'army' && sheetKind !== 'menu';
    else on = sheetKind === v;
    b.classList.toggle('on', on);
  });
}

// ---------- 갱신 (초당 몇 번) ----------
let lastRes = [0, 0, 0]; let lastPower = -1; let uiAcc = 0;
function refreshChrome(force) {
  if (!S) return;
  if (paintedLang !== ui.lang) { paintStatic(); }
  const r = rates(S); const cap = capOf(S);
  uiEl.querySelectorAll('.is-rc').forEach((el) => {
    const k = +el.dataset.k; const v = Math.floor(S.res[k]);
    const b = el.querySelector('b'); const sm = el.querySelector('small');
    if (b.dataset.v !== String(v)) { if (v > +(b.dataset.v || 0) + 20 || force === 'bump') { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } b.dataset.v = v; b.textContent = fmt(v); }
    sm.textContent = S.res[k] >= cap - 0.5 ? ui.t('resFull') : `+${r[k].toFixed(1)}/s`;
    el.querySelector('.cap i').style.width = `${clamp(S.res[k] / cap, 0, 1) * 100}%`;
    el.classList.toggle('full', S.res[k] >= cap - 0.5);
  });
  const qs = uiEl.querySelectorAll('.is-q');
  for (let i = 0; i < 2; i += 1) {
    const el = qs[i]; const x = S.q[i]; const sp = el.querySelector('span'); const em = el.querySelector('em'); const pb = el.querySelector('.pb');
    if (x) { el.classList.remove('idle'); sp.textContent = bname(x.type); el.title = `${bname(x.type)} ${ui.t('lv', { n: x.to })}`; em.textContent = fmtClock(x.end - S.t); pb.style.width = `${clamp((S.t - x.start) / (x.end - x.start), 0, 1) * 100}%`; el.dataset.type = x.type; }
    else { el.classList.add('idle'); sp.textContent = ui.t('free'); em.textContent = ''; pb.style.width = '0'; el.dataset.type = ''; }
  }
  { const el = qs[2]; const sp = el.querySelector('span'); const em = el.querySelector('em'); const pb = el.querySelector('.pb');
    if (S.tq.length) { const h = S.tq[0]; const left = S.tq.reduce((a, q) => a + q.n, 0); el.classList.remove('idle'); sp.textContent = `${h.k === 3 ? ui.t('ship') : ui.t(`u${h.k}`)} ×${left}`; em.textContent = fmtClock(S.trEnd - S.t); const full = unitSec(S, h.k) * 1000; pb.style.width = `${clamp(1 - (S.trEnd - S.t) / full, 0, 1) * 100}%`; }
    else { el.classList.add('idle'); sp.textContent = ui.t('idle'); em.textContent = ''; pb.style.width = '0'; } }
  // 하루 칩·습격 경보
  const dayEl = uiEl.querySelector('.is-day'); const raidEl = uiEl.querySelector('.is-raid');
  if (S.mode === 'daily') { const d = clamp(Math.floor((S.t - S.t0) / DAY_MS) + 1, 1, DAILY_DAYS); dayEl.classList.remove('hidden'); dayEl.querySelector('b').textContent = `${ui.t('dayN', { n: d })} · ${fmtClock((S.t0 + DAY_MS * DAILY_DAYS - S.t) / S.speed)}`; } else dayEl.classList.add('hidden');
  const warn = S.mode === 'daily' ? 180000 : 60000; const left = S.raid.at - S.t;
  const showRaid = left > 0 && left <= warn && S.b.hall >= 2;
  if (showRaid && raidEl.classList.contains('hidden')) ui.sfx('fail');
  raidEl.classList.toggle('hidden', !showRaid);
  if (showRaid) raidEl.querySelector('b').textContent = ui.t('raidWarn', { t: fmtClock(left) });
  { // 바다 소식 칩 · 새 바다 단추
    const ec = uiEl.querySelector('.is-evchip'); const sb = uiEl.querySelector('.is-seabtn');
    const evOn = S.mode === 'main' && !!S.ev; const bf = S.mode === 'main' && S.buff && S.t < S.buff.until;
    ec.classList.toggle('hidden', !(evOn || bf)); ec.classList.toggle('pulse', evOn); ec.classList.toggle('buff', !evOn && !!bf);
    if (evOn) ec.querySelector('b').textContent = ui.t('evChip'); else if (bf) ec.querySelector('b').textContent = ui.t('evBuff', { m: S.buff.mul, t: fmtClock(S.buff.until - S.t) });
    const sbOn = S.mode === 'main' && allOwned(S) && view === 'sea' && !sheetKind && !modalKind;
    sb.classList.toggle('hidden', !sbOn); if (sbOn) sb.textContent = ui.t('nextSea');
  }
  // 빈 터 안내
  uiEl.querySelector('.is-hint').style.opacity = (view === 'city' && !sheetWant && S.stats.built < 2 && S.b.mine === 0 && !modalKind) ? 1 : 0;
  // 점수 = 섬 힘
  const p = power(S); if (p !== lastPower) { lastPower = p; ui.setScore(p); }
  // 탭 점: 병력 탭에 훈련할 수 있을 때
  liveSheet();
  syncTabs();
}

// ---------- 시트 ----------
function openSheetKind(kind, key) {
  sheetKind = kind; sheetKey = key; sheetWant = true; sheetSig = ''; renderSheet(true); sheetEl.classList.add('on'); syncTabs();
}
function closeSheet() {
  if (!sheetKind && !sheetWant) { selPlot = null; selIsl = null; return; }
  sheetKind = null; sheetKey = null; sheetWant = false; selPlot = null; selIsl = null; sheetEl.classList.remove('on'); syncTabs();
}
function openBuildingSheet(type) { selPlot = type; selIsl = null; openSheetKind('build', type); }
function openIslandSheet(i) { selIsl = i; selPlot = null; openSheetKind('isl', i); }
function openArmySheet() { selPlot = null; selIsl = null; openSheetKind('army', 'army'); }
function openEvSheet() { selPlot = null; selIsl = null; openSheetKind('ev', 'ev'); }
function openMenuSheet() { selPlot = null; selIsl = null; openSheetKind('menu', 'menu'); }

function effectText(type, lv) {
  const t = ui.t;
  if (type === 'hall') return t('e_hall', { n: hallLimitFor(lv), p: Math.round(6 * (lv - 1)) });
  if (PROD_RES[type] !== undefined) return t('e_prod', { r: t(`r${PROD_RES[type]}`), n: rateOf(type, lv).toFixed(1) });
  if (type === 'wh') return t('e_wh', { n: fmt(Math.round(500 * 1.5 ** lv)) });
  if (type === 'barracks') return t('e_barracks', { n: 20 + 30 * lv, p: Math.round((1 - 0.93 ** (lv - 1)) * 100) });
  if (type === 'harbor') return t('e_harbor', { n: 1 + 2 * lv, p: Math.round((1 - 0.95 ** (lv - 1)) * 100) });
  return t('e_wall', { n: lv * 10 });
}
const hallLimitFor = (lv) => Math.min(MAXLV, lv + 1);
const adsOn = () => !!(window.mgAds && typeof window.mgAds.showRewarded === 'function');

function sigBuilding(type) { const i = upgradeInfo(S, type); return [type, i.lv, i.ok, i.why, S.q.length, ...S.res.map((v, k) => v >= i.cost[k]), adsOn()].join('|'); }
function renderBuilding(type) {
  const t = ui.t; const i = upgradeInfo(S, type); const lv = S.b[type];
  const title = `${bname(type)} <em>${lv > 0 ? t('lv', { n: lv }) : t('empty')}</em>`;
  let eff = '';
  if (lv > 0 && lv < MAXLV) eff = `${effectText(type, lv)} → ${effectText(type, lv + 1).replace(/^.*?(\d)/, '$1')}`;
  else if (lv >= MAXLV) eff = effectText(type, lv);
  else eff = effectText(type, 1);
  if (lv > 0 && lv < MAXLV) eff = `${effectText(type, lv)}<br>→ ${effectText(type, lv + 1)}`;
  const why = i.why === 'needHall' ? t('needHall', { n: i.need || 0 }) : i.why === 'maxLv' ? t('maxLv') : i.why === 'queueFull' ? t('queueFull') : i.why === 'lack' ? t('lack') : '';
  const label = lv === 0 ? t('build') : t('upgrade');
  let body;
  if (i.inQ) body = `<div class="is-costs"><span class="is-chip">${qi('hammer')}${t('building')} ${t('lv', { n: i.inQ.to })}</span><span class="is-time" data-eta="${i.inQ.end}"></span></div><div class="is-bar"><i data-pb="${i.inQ.start},${i.inQ.end}"></i></div>`;
  else if (i.why === 'maxLv') body = `<p class="is-note">${why}</p>`;
  else body = `<div class="is-costs">${costChips(i.cost)}<span class="is-time">${fmtDur(i.sec * 1000)}</span></div><p class="is-note">${why}</p>`;
  const act = i.inQ || i.why === 'maxLv' ? '' : `<button class="is-act${i.ok ? '' : ' dis'}" data-act="upgrade" data-type="${type}">${qi('hammer').replace('class="qi"', 'class="qi" style="width:22px;height:22px"')}${label}</button>`;
  const ad = i.inQ && adsOn() ? `<button class="is-ghost" data-act="ad">${qi('bolt')}${t('speedUp')}</button>` : '';
  return `<div class="is-sh-h"><canvas class="is-bic" width="112" height="112" data-bt="${type}"></canvas><div class="is-sh-t"><h3>${title}</h3><p>${eff}</p></div><button class="is-x" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>${body}${act}${ad}`;
}
function paintBuildingIcon() {
  const cv = sheetEl.querySelector('canvas.is-bic'); if (!cv) return;
  const type = cv.dataset.bt; const lv = Math.max(1, S.b[type]); const g = cv.getContext('2d'); g.clearRect(0, 0, 112, 112);
  g.save(); g.translate(56, 98); if (S.b[type] === 0) g.globalAlpha = 0.55; blit(g, bSprite(type, lv), 0, 0, 0.78); g.restore();
}

function sigArmy() {
  return ['army', S.res.map((v) => Math.floor(v / 5)).join(','), S.tr.join(','), S.ships, S.tq.map((q) => `${q.k}x${q.n}`).join(','), housingOf(S), shipMax(S), troopsTotal(S)].join('|');
}
function renderArmy() {
  const t = ui.t;
  const tri = `<div class="is-tri">${qi('u0')}<span class="ar">›</span>${qi('u2')}<span class="ar">›</span>${qi('u1')}<span class="ar">›</span>${qi('u0')}</div>`;
  const rowFor = (k) => {
    const c = k === 3 ? SHIP.cost : UD[k].cost;
    const have = k === 3 ? S.ships : S.tr[k];
    const queued = S.tq.filter((q) => q.k === k).reduce((a, q) => a + q.n, 0);
    const i1 = trainInfo(S, k, 1); const i5 = trainInfo(S, k, 5);
    const name = k === 3 ? t('ship') : t(`u${k}`);
    const sub = k === 3 ? t('ships', { a: S.ships + S.fl.reduce((a, f) => a + f.ships, 0), b: shipMax(S) }) : t(`uHint${k}`);
    return `<div class="is-urow">${qi(`u${k}`)}<div class="ut"><b>${name} <span style="opacity:.8">${have}${queued ? ` (+${queued})` : ''}</span></b><small>${sub}</small><small>${miniCost(c)}</small></div>
      <button class="is-btn${i1.ok ? '' : ' dis'}" data-act="train" data-k="${k}" data-n="1">+1</button>
      <button class="is-btn${i5.ok ? '' : ' dis'}" data-act="train" data-k="${k}" data-n="5">+5</button></div>`;
  };
  let note = '';
  if (S.b.barracks < 1) note = t('needBarracks'); else if (S.b.harbor < 1) note = t('needHarbor');
  const head = `<div class="is-sh-h"><div class="is-sh-t"><h3>${t('tabArmy')} <em>${t('housing', { a: troopsTotal(S), b: housingOf(S) })}</em></h3></div><button class="is-x" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>`;
  return `${head}${tri}${note ? `<p class="is-note">${note}</p>` : ''}${rowFor(0)}${rowFor(1)}${rowFor(2)}${rowFor(3)}`;
}

function getSel(i) { const s = selMap[i] || (selMap[i] = [0, 0, 0]); for (let j = 0; j < 3; j += 1) s[j] = clamp(s[j], 0, S.tr[j]); const maxT = S.ships * SHIP.cap; let tot = sum3(s); for (let j = 2; j >= 0 && tot > maxT; j -= 1) { const d = Math.min(s[j], tot - maxT); s[j] -= d; tot -= d; } return s; }
function sigIsland(i) { const f = S.fl.find((x) => x.tgt === i); return ['isl', i, S.isl[i].owner, S.tr.join(','), S.ships, getSel(i).join(','), f ? f.state : '-', S.b.harbor].join('|'); }
function renderIsland(i) {
  const t = ui.t; const isl = S.isl[i]; const name = islName(ui.lang, i, isl.sea);
  const head = `<div class="is-sh-h"><div class="is-sh-t"><h3>${name} <em>${t('tier', { n: i + 1 })}</em></h3></div><button class="is-x" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>`;
  if (isl.owner === 'me') {
    return `${head}<div class="is-meta"><span>${qi('flag')}${t('owned')}</span></div><div class="is-costs"><span class="is-chip">${qi(`r${islKind(isl)}`)}${t('produce', { r: t(`r${islKind(isl)}`), n: islRate(isl).toFixed(1) })}</span></div>`;
  }
  const foe = `<div class="is-meta"><span>${qi('u0')}${isl.tr[0]}</span><span>${qi('u1')}${isl.tr[1]}</span><span>${qi('u2')}${isl.tr[2]}</span><span>${qi('wall')}${t('wall', { n: isl.wall })}</span></div>`;
  const loot = islLoot(isl.tier, isl.sea);
  const sel = getSel(i); const info = sendInfo(S, i, sel);
  const vd = sum3(sel) ? verdict(sel, isl.tr, 1 + 0.07 * isl.wall) : 'none';
  const vt = { easy: 'vEasy', close: 'vClose', risky: 'vRisky', none: 'noTroops' }[vd];
  const rows = [0, 1, 2].map((j) => `<div class="is-urow">${qi(`u${j}`)}<div class="ut"><b>${t(`u${j}`)}</b><small>${t(`uHint${j}`)}</small></div>
    <button class="is-btn soft" data-act="sel" data-i="${j}" data-d="-1" aria-label="-">−</button><b style="min-width:3.4ch;text-align:center">${sel[j]}/${S.tr[j]}</b><button class="is-btn soft" data-act="sel" data-i="${j}" data-d="1" aria-label="+">+</button></div>`).join('');
  let why = ''; if (!info.ok) why = info.why === 'needShips' ? t('needShips', { n: info.need }) : info.why === 'sailing' ? t('sailing') : info.why === 'noTroops' && !sum3(sel) ? '' : t(info.why);
  return `${head}<h5 style="margin:2px 0;font-size:11.5px;opacity:.7">${t('enemyTr')}</h5>${foe}
    <div class="is-costs"><span style="font-size:12px;opacity:.75">${t('loot')}</span>${costChips(loot).replace(/ lack/g, '')}<span class="is-time">${t('travel', { t: fmtDur(info.dur) })}</span></div>
    ${rows}<div class="is-vd ${vd}">${t(vt)}</div>${why ? `<p class="is-note" style="margin-top:-2px">${why}</p>` : ''}
    <div class="is-2"><button class="is-ghost" data-act="auto" style="margin:0">${t('auto')}</button><button class="is-act${info.ok ? '' : ' dis'}" data-act="send" data-i="${i}">${t('sail')}</button></div>`;
}

function sigEv() { const e = S.ev; return ['ev', e ? e.k : '-', e ? evCan(S) : '', S.res.map((v) => Math.floor(v / 5)).join(',')].join('|'); }
function renderEv() {
  const t = ui.t; const e = S.ev;
  const head = (title) => `<div class="is-sh-h"><div class="is-sh-t"><h3>${title}</h3></div><button class="is-x" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>`;
  if (!e) return head(t('evChip'));
  let body = '';
  if (e.k === 'trade') body = `<div class="is-costs"><span style="font-size:12px;opacity:.75">${t('evGive')}</span>${chip(e.a, e.give, S.res[e.a] < e.give)}<span style="font-size:12px;opacity:.75;margin-left:8px">${t('evGet')}</span>${chip(e.b, e.get, false).replace(' lack', '')}</div>`;
  else if (e.k === 'rescue') body = `<div class="is-costs"><span style="font-size:12px;opacity:.75">${t('evSend')}</span><span class="is-chip${S.tr[e.u] < e.c ? ' lack' : ''}">${qi(`u${e.u}`)}${e.c}</span><span style="font-size:12px;opacity:.75;margin-left:8px">${t('evGet')}</span><span class="is-chip">${qi('bolt')}×1.5</span></div>`;
  else {
    const gain = e.k === 'feast' ? `${qi('bolt')}×1.3` : e.k === 'chart' ? `${qi('cal')}${t('evDelay')}` : e.k === 'drill' ? `${qi(`u${e.u}`)}+${e.c}` : `${qi('wall')}+25%`;
    body = `<div class="is-costs"><span style="font-size:12px;opacity:.75">${t('evGive')}</span>${chip(e.a, e.give, S.res[e.a] < e.give)}<span style="font-size:12px;opacity:.75;margin-left:8px">${t('evGet')}</span><span class="is-chip">${gain}</span></div>`;
  }
  const can = evCan(S);
  return `${head(t(`ev_${e.k}`))}<p style="margin:4px 0 8px;font-size:13.5px;opacity:.9">${t(`ev_${e.k}_d`)}</p>${body}
    <div class="is-2"><button class="is-ghost" data-act="ev-no" style="margin:0">${t('evNo')}</button><button class="is-act${can ? '' : ' dis'}" data-act="ev-yes">${t('evYes')}</button></div>`;
}
function renderMenu() {
  const t = ui.t; const dd = loadDaily(); let dtxt; let dhot = '';
  if (dd && dd.S && dd.day === kstDate()) { const over = dd.S.t >= dd.S.t0 + DAY_MS * DAILY_DAYS; dtxt = over ? t('dailyEnd') : t('dayN', { n: clamp(Math.floor((dd.S.t - dd.S.t0) / DAY_MS) + 1, 1, DAILY_DAYS) }); dhot = ' hot'; } else dtxt = t('dailyDesc');
  const inDaily = S.mode === 'daily';
  const head = `<div class="is-sh-h"><div class="is-sh-t"><h3>${t('tabMenu')}</h3></div><button class="is-x" data-act="close" aria-label="${t('close')}">${IC.x}</button></div>`;
  // 진행 요약: 지금 바다(또는 오늘의 바다 며칠째) · 8섬 중 차지한 섬 칸 · 섬 힘
  const own = S.isl.filter((i) => i.owner === 'me').length;
  const where = inDaily ? t('dayN', { n: clamp(Math.floor((S.t - S.t0) / DAY_MS) + 1, 1, DAILY_DAYS) }) : t('seaN', { n: (S.sea || 0) + 1 });
  const prog = `<div class="is-prog"><div class="pr"><b>${where}</b><span>${t('power', { n: fmt(power(S)) })}</span></div>
    <div class="pips" role="img" aria-label="${t('conqueredN', { n: own })}">${S.isl.map((i) => `<i class="${i.owner === 'me' ? 'on' : ''}"></i>`).join('')}</div>
    <div class="pr" style="margin-top:6px"><span>${t('conqueredN', { n: own })}</span></div></div>`;
  const achN = ACH_KEYS.filter((k) => META.ach[k]).length;
  const achHtml = `<div class="is-prog"><div class="pr"><b>${t('ach')}</b><span>${t('achN', { a: achN, b: ACH_KEYS.length })}</span></div><div class="is-ach">${ACH_KEYS.map((k) => `<div class="${META.ach[k] ? 'on' : ''}"><b>${t(`a_${k}`)}</b><small>${t(`ad_${k}`)}</small></div>`).join('')}</div></div>`;
  const outHtml = `<div class="is-prog"><div class="pr"><b>${t('outfit')}</b><span>${t('mascot')}</span></div><div class="is-outs">${OUTFITS.map(([o]) => { const ok = outfitOpen(o); return `<button class="${META.outfit === o ? 'on' : ''}${ok ? '' : ' lock'}" data-act="outfit" data-o="${o}" aria-pressed="${META.outfit === o}"><b>${t(`o_${o}`)}</b><small>${META.outfit === o ? t('outfitOn') : ok ? '' : t('outfitLock')}</small></button>`; }).join('')}</div><div class="pr" style="margin-top:6px"><span>${t('outfitHint')}</span></div></div>`;
  return `<div class="is-menu">${head}${prog}${outHtml}${achHtml}
    ${inDaily ? `<button class="is-opt" data-act="mysea">${qi('city')}<span><b>${t('mySea')}</b></span></button>` : `<button class="is-opt hot" data-act="daily">${qi('cal')}<span><b>${t('daily')}</b><small>${dtxt}</small></span></button>`}
    ${!inDaily && allOwned(S) ? `<button class="is-opt hot" data-act="nextsea">${qi('flag')}<span><b>${t('nextSea')}</b><small>${t('seaDoneDesc')}</small></span></button>` : ''}
    <button class="is-opt" data-act="end">${qi('exit')}<span><b>${t('endSession')}</b><small>${t('power', { n: power(S) })}</small></span></button>
    ${inDaily ? '' : `<button class="is-opt warn" data-act="new">${qi('x')}<span><b>${t('newGame')}</b></span></button>`}</div>`;
}

let renderedSheet = '';
function renderSheet(force) {
  if (!sheetKind || !S) return;
  let sig; let html;
  if (sheetKind === 'build') sig = sigBuilding(sheetKey); else if (sheetKind === 'army') sig = sigArmy(); else if (sheetKind === 'isl') sig = sigIsland(sheetKey); else if (sheetKind === 'ev') sig = sigEv(); else sig = `menu|${Object.keys(META.ach).length}|${META.outfit}|${S.mode}|${ui.lang}|${allOwned(S)}|${S.isl.map((i) => i.owner === 'me' ? 1 : 0).join('')}|${power(S)}|${S.sea || 0}`;
  sig += `|${ui.lang}`;
  if (!force && sig === sheetSig) return;
  sheetSig = sig;
  if (sheetKind === 'build') html = renderBuilding(sheetKey); else if (sheetKind === 'army') html = renderArmy(); else if (sheetKind === 'isl') html = renderIsland(sheetKey); else if (sheetKind === 'ev') html = renderEv(); else html = renderMenu();
  const top = sheetEl.scrollTop; sheetEl.innerHTML = html; sheetEl.scrollTop = top;
  sheetH = sheetEl.offsetHeight + 6;
  if (sheetKind === 'build') paintBuildingIcon();
  liveSheet();
}
function liveSheet() {
  if (sheetKind) renderSheet(false);
  sheetEl.querySelectorAll('[data-eta]').forEach((el) => { el.textContent = fmtClock(+el.dataset.eta - S.t); });
  sheetEl.querySelectorAll('[data-pb]').forEach((el) => { const [a, b] = el.dataset.pb.split(',').map(Number); el.style.width = `${clamp((S.t - a) / (b - a), 0, 1) * 100}%`; });
}

// ---------- 누르기 ----------
function onUiClick(e) {
  const el = e.target.closest('[data-act]'); if (!el || !S) return;
  const act = el.dataset.act; const t = ui.t;
  if (act === 'close') { closeSheet(); return; }
  if (act === 'tab') {
    const v = el.dataset.v; ui.sfx('tap');
    if (v === 'city' || v === 'sea') { if (sheetKind === 'army' || sheetKind === 'menu') closeSheet(); if (view === v) closeSheet(); setView(v); }
    else if (v === 'army') { if (sheetKind === 'army') closeSheet(); else openArmySheet(); } else if (sheetKind === 'menu') closeSheet(); else openMenuSheet();
    return;
  }
  if (act === 'qb') { const ty = el.dataset.type; if (ty) { setView('city'); openBuildingSheet(ty); } return; }
  if (act === 'qt') { openArmySheet(); return; }
  if (act === 'end') { endSession(); return; }
  if (act === 'upgrade') {
    const type = el.dataset.type; const i = upgradeInfo(S, type);
    if (!i.ok) { ui.sfx('fail'); buzz(20); const n = sheetEl.querySelector('.is-note'); if (n) { n.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 220 }); } return; }
    startUpgrade(S, type); ui.sfx('good'); buzz(12); const p = PLOTS.find((q) => q.type === type); const ps = plotScreen(p);
    burst(ps.x, ps.y, 12, ['#ffe9a6', '#fff', '#b98552'], 0.8); addRing(ps.x, ps.y + 4, 'rgba(255,226,140,.95)', 58 * ps.z, 3);
    const fx = plotFx[type] || (plotFx[type] = { pop: 1, done: 0 }); fx.pop = 0;
    saveNow(); refreshChrome('bump'); renderSheet(true); return;
  }
  if (act === 'train') {
    const k = +el.dataset.k; const n = +el.dataset.n; const i = trainInfo(S, k, n);
    if (!i.ok) { ui.sfx('fail'); buzz(20); const msg = i.why === 'lack' ? t('lack') : t(i.why); toast(msg); return; }
    queueTrain(S, k, n); ui.sfx('tap'); buzz(8); saveNow(); renderSheet(true); refreshChrome(); return;
  }
  if (act === 'sel') {
    const sel = getSel(sheetKey); const j = +el.dataset.i; const d = +el.dataset.d;
    const maxT = S.ships * SHIP.cap; const tot = sum3(sel);
    if (d > 0 && (sel[j] >= S.tr[j] || tot >= maxT)) { ui.sfx('fail'); if (tot >= maxT && S.ships < 1) toast(t('needShips', { n: 1 })); else if (tot >= maxT) toast(t('needShips', { n: Math.ceil((tot + 1) / SHIP.cap) })); return; }
    sel[j] = clamp(sel[j] + d, 0, S.tr[j]); ui.sfx('tap'); renderSheet(true); return;
  }
  if (act === 'auto') { const sel = autoPick(S, sheetKey); selMap[sheetKey] = sel; ui.sfx('good'); renderSheet(true); return; }
  if (act === 'send') {
    const i = +el.dataset.i; const sel = getSel(i); const info = sendInfo(S, i, sel);
    if (!info.ok) { ui.sfx('fail'); buzz(20); if (info.why === 'noTroops') toast(t('noTroops')); else if (info.why === 'needShips') toast(t('needShips', { n: info.need })); return; }
    sendFleet(S, i, sel); selMap[i] = [0, 0, 0]; ui.sfx('merge', 3); buzz(14); saveNow(); closeSheet(); refreshChrome(); return;
  }
  if (act === 'ad') { if (!adsOn()) return; Promise.resolve(window.mgAds.showRewarded('isles-speedup')).then((ok) => { if (ok) { speedUp(S, 15 * 60000); advance(S, S.t); saveNow(); renderSheet(true); } }).catch(() => {}); return; }
  if (act === 'ev') { ui.sfx('tap'); if (sheetKind === 'ev') closeSheet(); else openEvSheet(); return; }
  if (act === 'ev-yes' || act === 'ev-no') {
    const yes = act === 'ev-yes'; const e = S.ev;
    if (yes && !evCan(S)) { ui.sfx('fail'); buzz(20); toast(t('lack')); return; }
    if (e && evResolve(S, yes) && yes) {
      ui.sfx('good'); buzz(14); ui.feel('good', { sound: false });
      toast(e.k === 'rescue' ? t('evBuff', { m: 1.5, t: '5:00' }) : e.k === 'feast' ? t('evBuff', { m: 1.3, t: '8:00' }) : e.k === 'beacon' ? t('evGuard') : e.k === 'chart' ? t('evDelayed') : e.k === 'drill' ? t('evDrilled') : `${t(`r${e.b}`)} +${e.get}`, 'good');
    } else if (!yes) ui.sfx('tap');
    saveNow(); closeSheet(); refreshChrome(true); return;
  }
  if (act === 'outfit') { const o = el.dataset.o; if (outfitOpen(o)) { META.outfit = o; OUTFIT = o; store.set(SAVE_META, META); ui.sfx('tap'); spirit.mood = 'happy'; spirit.until = T + 1.6; spirit.hop = 1; renderSheet(true); } else { ui.sfx('fail'); } return; }
  if (act === 'nextsea') { closeModal(); doNextSea(); return; }
  if (act === 'daily') { startDaily(); return; }
  if (act === 'mysea') { switchTo(sMain); closeSheet(); return; }
  if (act === 'new') { confirmBox(t('confirmNew'), () => { newMain(); closeSheet(); }); return; }
  if (act === 'modal-ok') { closeModal(); return; }
  if (act === 'modal-yes') { const f = modalEl._yes; closeModal(); if (f) f(); return; }
  if (act === 'rep-skip') { if (repAnim && repAnim.skip) repAnim.skip(); return; }
  if (act === 'finish-daily') { closeModal(); endSession(); return; }
}

// ---------- 창 ----------
function openModal(html, kind) { modalEl.innerHTML = html; modalEl.classList.remove('hidden'); modalKind = kind; modalEl._yes = null; }
function closeModal() {
  modalEl.classList.add('hidden'); modalEl.innerHTML = ''; modalKind = null; repAnim = null;
  ui.fever(false); ui.setIntensity(0.15);
  pumpReports();
}
function confirmBox(msg, yes) {
  openModal(`<div class="is-card"><p style="font-size:15px;margin:6px 0 14px">${msg}</p><div class="is-2"><button class="is-ghost" data-act="modal-ok" style="margin:0">${ui.t('no')}</button><button class="is-act" data-act="modal-yes">${ui.t('yes')}</button></div></div>`, 'confirm');
  modalEl._yes = yes;
}
let repAnim = null;
function pumpReports() {
  if (modalKind || !reportQ.length || paused) return;
  showReport(reportQ.shift());
}
function unitRows(side, arr, start) {
  return [0, 1, 2].map((j) => `<div class="is-ur" data-s="${side}" data-j="${j}">${qi(`u${j}`)}<div class="bw"><i style="width:${start[j] ? (arr[j] / start[j]) * 100 : 0}%"></i></div><b>${arr[j]}</b></div>`).join('');
}
function showReport(rep) {
  const t = ui.t; const raid = rep.kind === 'raid';
  const foeName = raid ? t('raidName') : islName(ui.lang, rep.tier, rep.sea);
  openModal(`<div class="is-card is-rep"><h2 class="rt">${foeName}</h2><p class="rr">${t('round', { n: 0 })}</p>
    <div class="is-cols"><div class="is-side you"><h4>${t('youSide')}</h4>${unitRows('y', rep.rounds[0].y, rep.you)}</div><div class="is-vs">VS<b class="rn"></b></div><div class="is-side foe"><h4>${t('foeSide')}</h4>${unitRows('f', rep.rounds[0].f, rep.foe)}</div></div>
    <div class="is-res"></div><button class="is-act" data-act="rep-skip">${t('ok')}</button></div>`, 'report');
  ui.setIntensity(1); ui.fever(true);
  const card = modalEl.querySelector('.is-rep'); const btn = card.querySelector('.is-act');
  let idx = 0; let timer = 0; let finished = false;
  const setRound = (r) => {
    ['y', 'f'].forEach((s) => {
      const start = s === 'y' ? rep.you : rep.foe; const arr = s === 'y' ? r.y : r.f;
      for (let j = 0; j < 3; j += 1) {
        const row = card.querySelector(`.is-ur[data-s="${s}"][data-j="${j}"]`); const b = row.querySelector('b');
        row.querySelector('.bw i').style.width = `${start[j] ? (arr[j] / start[j]) * 100 : 0}%`;
        if (b.textContent !== String(arr[j])) { b.textContent = arr[j]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
      }
    });
    card.querySelector('.rr').textContent = idx === 0 ? '' : t('round', { n: idx });
  };
  const finish = () => {
    if (finished) return; finished = true; clearInterval(timer); setRound(rep.rounds[rep.rounds.length - 1]);
    const win = raid ? rep.win : rep.win; const h = card.querySelector('.rt');
    h.textContent = raid ? (win ? t('raidHeld') : t('raidLost')) : (win ? t('victory') : t('defeat')); h.className = `rt ${win ? 'win' : 'lose'}`;
    const res = card.querySelector('.is-res'); let html = '';
    if (rep.loot) html += rep.loot.map((c, k) => `<span class="is-chip">${qi(`r${k}`)}+${fmt(c)}</span>`).join('');
    if (!raid && win) html += `<div style="width:100%;font-size:14px;color:#ffd25e">${t('conqueredMsg', { name: foeName })}</div>`;
    if (raid && !win && rep.lost) html += rep.lost.map((c, k) => `<span class="is-chip lack">${qi(`r${k}`)}−${fmt(c)}</span>`).join('');
    const lostN = sum3(rep.you) - sum3(rep.yEnd); if (lostN > 0) html += `<div style="width:100%;font-size:12.5px;opacity:.8">${t('lost', { n: lostN })}</div>`;
    res.innerHTML = html;
    btn.disabled = false; btn.classList.remove('dis'); btn.dataset.act = 'modal-ok';
    ui.sfx(win ? 'clear' : 'fail'); buzz(win ? 30 : 15);
    if (win && !raid) { shake = 6; ui.feel('big', { sound: false, shake: false }); } else if (!win && !raid) ui.feel('fail', { sound: false });
    ui.fever(false); ui.setIntensity(0.25);
  };
  const step = () => { if (idx >= rep.rounds.length - 1) { setTimeout(finish, 380); clearInterval(timer); return; } idx += 1; setRound(rep.rounds[idx]); ui.sfx('combo', idx); };
  timer = setInterval(step, reduce ? 160 : 520);
  repAnim = { skip: () => { if (!finished) { idx = rep.rounds.length - 1; finish(); } } };
}

function showAway(info) {
  const t = ui.t;
  let html = `<div class="is-card"><canvas class="is-away-m" width="120" height="120" style="width:84px;height:84px;margin:-8px 0 -6px"></canvas><h2>${t('away')}</h2><p>${t('awayFor', { t: fmtDur(info.gap) })}</p><div class="is-list">`;
  const gained = info.gained;
  if (gained.some((v) => v >= 1)) html += `<h5>${t('gained')}</h5><div class="li" style="flex-wrap:wrap">${gained.map((c, k) => (c >= 1 ? `<span class="is-chip">${qi(`r${k}`)}+${fmt(c)}</span>` : '')).join('')}</div>`;
  if (info.built.length) html += `<h5>${t('builtDone')}</h5>${info.built.map((b) => `<div class="li">${qi('hammer')}${bname(b.type)} ${t('lv', { n: b.lv })}</div>`).join('')}`;
  const tn = info.trained;
  if (tn.some((v) => v > 0)) html += `<h5>${t('trainedDone')}</h5><div class="li" style="flex-wrap:wrap;gap:10px">${tn.map((v, k) => (v > 0 ? `<span>${qi(`u${k}`)}×${v}</span>` : '')).join('')}</div>`;
  if (info.battles.length) html += `<h5>${t('battlesDone')}</h5>${info.battles.map((r) => `<div class="li">${qi(r.kind === 'raid' ? 'wall' : 'flag')}${r.kind === 'raid' ? (r.win ? t('raidHeld') : t('raidLost')) : `${islName(ui.lang, r.tier, r.sea)} · ${r.win ? t('victory') : t('defeat')}`}</div>`).join('')}`;
  if (html.indexOf('<h5>') < 0) html += `<div class="li" style="justify-content:center;opacity:.8">${t('nothing')}</div>`;
  html += `</div><button class="is-act" data-act="modal-ok">${t('cont')}</button></div>`;
  openModal(html, 'away');
  const cv = modalEl.querySelector('.is-away-m'); if (cv) { const g = cv.getContext('2d'); g.translate(60, 60); try { drawSpirit(g, 76, 'hello', 0.4); } catch (e) { /* */ } }
  ui.sfx('coin');
}
function doNextSea() {
  if (!nextSea(S)) return;
  closeSheet(); for (const k of Object.keys(islFx)) delete islFx[k]; Object.keys(selMap).forEach((k) => delete selMap[k]);
  camY = camMaxY(); camVel = 0; lastPower = -1;
  ui.sfx('newbest'); ui.feel('big', { sound: false }); buzz(30);
  addFlare(W / 2, H * 0.45, Math.min(W, H) * 0.9, 'rays'); addFlare(W / 2, H * 0.45, Math.min(W, H) * 0.5, 'glitter');
  toast(ui.t('seaNow', { n: S.sea + 1 }), 'good');
  saveNow(); refreshChrome(true);
}
function showSeaDone() {
  const t = ui.t;
  openModal(`<div class="is-card"><h2 class="win">${t('seaDone', { n: (S.sea || 0) + 1 })}</h2><p>${t('seaDoneDesc')}</p>
    <div class="is-2"><button class="is-ghost" data-act="modal-ok" style="margin:0">${t('later')}</button><button class="is-act" data-act="nextsea">${t('nextSea')}</button></div></div>`, 'sea');
  ui.sfx('newbest'); ui.feel('big', { sound: false });
}
function showDailyResult() {
  const t = ui.t;
  openModal(`<div class="is-card"><h2 class="win">${t('dailyDone')}</h2><div class="is-list"><div class="li" style="justify-content:center;font-size:16px">${qi('flag')}${t('conqueredN', { n: S.stats.conquered })}</div><div class="li" style="justify-content:center;font-size:16px">${qi('city')}${t('power', { n: power(S) })}</div></div><button class="is-act" data-act="finish-daily">${t('finish')}</button></div>`, 'daily');
  ui.sfx('newbest'); ui.fever(false);
}

// ============================================================
// 이어 붙이기: 저장, 쉬었다 돌아옴, 알림 처리, 껍데기 연결
// ============================================================
function loadMain() { const s = store.get(SAVE_MAIN); return okState(s) ? s : null; }
function loadDaily() { const d = store.get(SAVE_DAILY); return d && d.S && okState(d.S) ? d : null; }
function saveNow() {
  if (!S) return;
  if (S.mode === 'main') store.set(SAVE_MAIN, S); else store.set(SAVE_DAILY, { day: S.day, S });
}
function newMain() {
  sMain = newState('main', Math.floor(Math.random() * 2147483647), Date.now());
  S = sMain; saveNow(); afterSwitch();
}
function afterSwitch() {
  view = 'city'; viewK = 0; camY = camMaxY(); camVel = 0; lastPower = -1; reportQ = []; closeSheet(); layoutWorld(); camY = camMaxY();
  Object.keys(selMap).forEach((k) => delete selMap[k]); NOTES.length = 0; prodTimer = {}; flares = []; pendIslFlare = null;
  for (const k of Object.keys(islFx)) delete islFx[k];
  refreshChrome(true); syncTabs();
}
function switchTo(state) {
  saveNow(); S = state; afterSwitch();
  if (S.mode === 'main' && !paused) { const now = Date.now(); if (now - S.t > 90000) catchUp(now); else advance(S, now); }
}
function startDaily() {
  const today = kstDate(); const saved = loadDaily();
  if (!sDaily || sDaily.day !== today) {
    if (saved && saved.day === today) sDaily = saved.S;
    else { sDaily = newState('daily', hashStr(`isleforge|${today}`), 0); sDaily.day = today; }
  }
  saveNow(); S = sDaily; saveNow(); afterSwitch();
  if (S.t >= S.t0 + DAY_MS * DAILY_DAYS) showDailyResult();
}
function endSession() {
  if (!S) return;
  closeSheet(); if (modalKind) { modalEl.classList.add('hidden'); modalEl.innerHTML = ''; modalKind = null; repAnim = null; }
  ui.fever(false); saveNow(); paused = true; ui.over(power(S)); overLine();
}
// 끝 화면 큰 점수(섬 힘) 아래 한 줄: 어느 바다에서 섬 몇 개를 차지했는지
function overLine() {
  const f = document.querySelector('.over .final'); if (!f || !S) return;
  let q = document.querySelector('.over .is-ovl');
  if (!q) { q = document.createElement('p'); q.className = 'is-ovl'; q.style.cssText = 'margin:6px 0 2px;font-size:15px;font-weight:800;color:var(--ink-2);letter-spacing:-.01em'; f.insertAdjacentElement('afterend', q); }
  const own = S.isl.filter((i) => i.owner === 'me').length;
  const where = S.mode === 'daily' ? ui.t('daily') : ui.t('seaN', { n: (S.sea || 0) + 1 });
  q.textContent = `${where} · ${ui.t('conqueredN', { n: own })}`;
}

// 자리를 비웠다 돌아옴: 사건을 차례로 처리하고 요약 카드를 보여 준다
function catchUp(now) {
  const before = S.res.slice(); const to = Math.min(now, S.t + OFFLINE_CAP); const gap = to - S.t; // 인정되는 쉬는 시간(최대 8시간)
  NOTES.length = 0; S.off = true; S.offRaids = 0;
  advance(S, to); S.off = false;
  const shift = now - to;
  if (shift > 0) { S.q.forEach((x) => { x.start += shift; x.end += shift; }); if (S.tq.length) S.trEnd += shift; S.fl.forEach((f) => { f.t0 += shift; f.arrive += shift; if (f.back) f.back += shift; }); S.raid.at += shift; }
  S.t = now;
  const list = NOTES.splice(0);
  const info = { gap, gained: S.res.map((v, k) => v - before[k]), built: [], trained: [0, 0, 0, 0], battles: [] };
  for (const n of list) {
    if (n.k === 'built') { info.built.push(n); ui.event('build'); } else if (n.k === 'trained') info.trained[n.u] += 1;
    else if (n.k === 'battle') { info.battles.push(n.rep); if (n.rep.win) { ui.event('conquer'); islFx[n.rep.tier] = { pop: 1, flag: 0 }; } } else if (n.k === 'raid') info.battles.push(n.rep);
  }
  saveNow(); refreshChrome(true);
  if (modalKind) { modalEl.classList.add('hidden'); modalKind = null; }
  showAway(info);
}

function consumeNotes() {
  if (!NOTES.length) return;
  const list = NOTES.splice(0); const trained = [0, 0, 0, 0];
  for (const n of list) {
    if (n.k === 'built') {
      const p = PLOTS.find((q) => q.type === n.type); const fx = plotFx[n.type] || (plotFx[n.type] = { pop: 1, done: 0 }); fx.done = 1; fx.pop = 0;
      const ps = plotScreen(p);
      if (view === 'city') { burst(ps.x, ps.y - 20, 18, ['#ffe9a6', '#fff', '#ffd25e', '#9fe8ff'], 1.1); addRing(ps.x, ps.y + 4, 'rgba(255,226,140,.95)', 70 * ps.z, 3.5); addPop(ps.x, ps.y - 112 * ps.z, ui.t('lv', { n: n.lv }), -1); addFlare(ps.x, ps.y - 40 * ps.z, 90 * ps.z, 'spark'); addFlare(ps.x, ps.y - 30 * ps.z, 120 * ps.z, 'glitter'); if (n.lv >= MAXLV) addFlare(ps.x, ps.y - 40 * ps.z, 220 * ps.z, 'rays'); }
      ui.sfx('perfect'); ui.feel('good', { sound: false }); buzz(25); toast(ui.t('built', { b: bname(n.type), n: n.lv }), 'good'); ui.event('build');
      spirit.mood = 'happy'; spirit.until = T + 2.2; spirit.hop = 1;
      if (sheetKind === 'build' && sheetKey === n.type) renderSheet(true);
    } else if (n.k === 'trained') trained[n.u] += 1;
    else if (n.k === 'battle') { reportQ.push(n.rep); if (n.rep.win) { ui.event('conquer'); islFx[n.rep.tier] = { pop: 1, flag: 0 }; pendIslFlare = { i: n.rep.tier, until: T + 12 }; spirit.mood = 'proud'; spirit.until = T + 3.5; spirit.hop = 1; } } else if (n.k === 'raid') { reportQ.push(n.rep); } else if (n.k === 'home') { toast(ui.t('fleetBack')); ui.sfx('coin'); } else if (n.k === 'buffend') { toast(ui.t('evBack'), 'good'); renderSheet(true); }
  }
  trained.forEach((v, k) => { if (v) { toast(`${k === 3 ? ui.t('ship') : ui.t(`u${k}`)} ×${v}`, 'good'); ui.sfx('coin'); } });
  if (trained.some((v) => v)) renderSheet(true);
  saveNow(); pumpReports();
}

let lastSave = 0; let lastAch = 0;
function tickGame(dt) {
  if (S.mode === 'main') {
    const now = Date.now();
    if (now < S.t) S.t = now;
    if (now - S.t > 90000) catchUp(now); else advance(S, now);
  } else if (!S.done) {
    const end = S.t0 + DAY_MS * DAILY_DAYS;
    advance(S, Math.min(end, S.t + Math.min(dt, 0.25) * 1000 * S.speed));
    if (S.t >= end) { S.done = true; saveNow(); showDailyResult(); }
  }
  if (S.mode === 'main') {
    if (S.evAt === undefined) { S.evAt = S.t + 8 * 60000; S.ev = null; S.evN = 0; }
    if (!S.ev && S.b.hall >= 2 && S.t >= S.evAt && !modalKind) { spawnEv(S); ui.sfx('coin'); toast(ui.t('evChip')); }
  }
  consumeNotes();
  if (T - lastAch > 1) { lastAch = T; const got = checkAch(S); for (const k of got) { toast(ui.t('achNew', { name: ui.t(`a_${k}`) }), 'good'); ui.sfx('perfect'); spirit.mood = 'cheer'; spirit.until = T + 3.5; spirit.hop = 1; } if (got.length && sheetKind === 'menu') renderSheet(true); }
  if (S.mode === 'main' && allOwned(S) && S.offered !== (S.sea || 0) && !modalKind && !reportQ.length && !paused) { S.offered = S.sea || 0; showSeaDone(); }
  if (T - lastSave > 5) { lastSave = T; saveNow(); }
}
function followCam(dt) {
  if (view === 'sea' && sheetKind === 'isl' && typeof selIsl === 'number' && !ptr.down) {
    const target = clamp(mapPos(selIsl).y - (visTop() + (visBottom() - visTop()) * 0.4), camMinY(), camMaxY()); camY += (target - camY) * damp(5, dt); camVel = 0;
  }
}
let pauseEl = null;
const shellMenuOpen = () => { pauseEl = pauseEl || document.querySelector('.overlay.pause'); return !!pauseEl && !pauseEl.classList.contains('hidden'); };
let last = 0;
function frame(ts) {
  const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016; last = ts; T += dt;
  try {
    if (S && ctx) {
      if (uiEl && uiEl.classList.contains('out') !== paused) uiEl.classList.toggle('out', paused);
      // 껍데기 메뉴가 열린 동안: 실제 시계로 도는 내 바다는 그대로(돌아오면 따라잡음), 빨리 감는 오늘의 바다는 멈춘다(10일 안 겨루기라 손해 없게)
      if (!paused && !(S.mode === 'daily' && shellMenuOpen())) tickGame(dt);
      animate(dt); followCam(dt);
      uiAcc += dt; if (uiAcc > 0.2) { uiAcc = 0; refreshChrome(); }
      draw();
    }
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

// ---------- 껍데기 연결 ----------
ui = mountShell({
  id: ID, name: GAME_NAME, color: '#183B42', accent: '#81DBCD', theme: { mode: 'dark', surface: '#254F54', ink: '#FFFFFF', onAccent: '#183B42' }, aiArt: true, strings: STR,
  demo: 'tap-cell',
  music: { bpm: 82, key: 'G', scale: 'major', mood: 'dreamy' },
  events: ['build', 'conquer'],
  drawMascot(g, s, mood, t) { drawSpirit(g, s * 1.02, mood, t); },
  onStart() {
    resize(); paused = false;
    if (S.mode === 'daily' && S.done) { switchTo(sMain); }
    const now = Date.now();
    if (S.mode === 'main') { if (now < S.t) S.t = now; if (now - S.t > 90000) catchUp(now); else advance(S, now); }
    ui.setIntensity(0.15); lastPower = -1; refreshChrome(true); lastSave = T; pumpReports();
    if (S.mode === 'daily' && S.t >= S.t0 + DAY_MS * DAILY_DAYS) showDailyResult();
  },
  drawCardArt(g, CW, CH) {
    g.save(); g.globalAlpha = 0.3; g.translate(CW / 2, 1010); g.scale(2, 2);
    try { drawIslandBody(g, 150, 90, THEMES[0], 5, { trees: 7 }); g.translate(0, -18); drawBuilding(g, 'hall', 6); } catch (e) { console.warn(e); }
    g.restore();
  },
});
buildStatic();
loadMeta();
sMain = loadMain();
if (!sMain) { sMain = newState('main', Math.floor(Math.random() * 2147483647), Date.now()); store.set(SAVE_MAIN, sMain); }
S = sMain;
buildChrome();
resize();
bindInput();
camY = camMaxY();
refreshChrome(true); syncTabs();
window.addEventListener('resize', () => { resize(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('pagehide', saveNow);
requestAnimationFrame(frame);

// 자동 시험용(내 컴퓨터, 또는 주소에 notrack 이 있을 때만)
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || new URLSearchParams(location.search).has('notrack')) {
  window.__mgIsles = {
    get S() { return S; },
    plots: () => PLOTS.map((p) => { const ps = plotScreen(p); return { type: p.type, x: ps.x, y: ps.y - (S.b[p.type] > 0 ? 26 : 8) * ps.z * BS }; }),
    islands: () => Array.from({ length: 8 }, (_, i) => { const p = mapPos(i); return { i, x: p.x, y: p.y - camY + 6 }; }),
    give: (w, s, c) => { S.res[0] += w; S.res[1] += s; S.res[2] += c; },
    skip: (ms) => { advance(S, S.t + ms); consumeNotes(); },
    power: () => power(S), view: () => view, simulate, sendInfo, verdict, showReport, showAway, showDailyResult, catchUp,
    mascot: (g, s, m, t, o) => { const k = OUTFIT; OUTFIT = o; try { drawSpirit(g, s, m, t); } finally { OUTFIT = k; } },
    save: saveNow, allOwned: () => allOwned(S), nextSea: () => doNextSea(), spawnEv: () => spawnEv(S), evResolve: (y) => evResolve(S, y),
    act: { upgrade: (t) => startUpgrade(S, t), train: (k, n) => queueTrain(S, k, n), send: (i, sel) => sendFleet(S, i, sel), auto: (i) => autoPick(S, i), upInfo: (t) => upgradeInfo(S, t) },
  };
}
