// 고퀄리티 1호 Dimrise(카드 탑 오르기) — 화면 글(ko/en/zh). 번역이 아니라 언어마다 다시 쓴 글.
// 말투: docs/말투 표.md 게임 화면 글(한국어 짧은 명사형·해요체, 영어 짧은 명령형, 중국어 간체 짧은 입말). 원어민 검토 전.
import { CARDS } from './rules.js';

const L = ['ko', 'en', 'zh'];
// 이름 표: [ko, en, zh]
const NAMES = {
  c_sunCut: ['해 베기', 'Sun Cut', '日光斩'], c_ember: ['잿불', 'Cinder', '火星'], c_windJab: ['바람 찌르기', 'Wind Jab', '风刺'],
  c_moonGuard: ['달빛 장막', 'Moon Veil', '月幕'], c_windStep: ['바람걸음', 'Gust Step', '踏风'],
  c_sweep: ['햇살 쓸기', 'Sunsweep', '扫光'], c_twinCut: ['겹날', 'Edge Pair', '叠刃'], c_scorch: ['그을림', 'Scorch', '灼痕'], c_blaze: ['불길', 'Blaze', '烈焰'],
  c_hammer: ['한낮 망치', 'Noon Maul', '日锤'], c_kindle: ['불붙이기', 'Kindle', '点燃'], c_noon: ['중천', 'Zenith', '天顶'],
  c_wall: ['달벽', 'Moonwall', '月壁'], c_hush: ['고요', 'Hush', '静默'], c_tide: ['밀물', 'Tide', '潮汐'], c_shieldBash: ['달방패 치기', 'Ward Slam', '月盾撞'],
  c_mirror: ['거울 가시', 'Thorn Mirror', '镜棘'], c_halo: ['달무리', 'Halo', '月晕'], c_mend: ['달빛 약손', 'Moonbalm', '月华疗愈'], c_fullMoon: ['보름달', 'Full Moon', '满月'],
  c_flurry: ['휘몰이', 'Squall Jabs', '乱刺'], c_readWind: ['바람 읽기', 'Read the Wind', '观风'], c_thorn: ['가시 독', 'Venom Thorn', '毒刺'], c_pierce: ['꿰뚫기', 'Needle', '穿云'],
  c_breath: ['숨 고르기', 'Breather', '调息'], c_spores: ['포자 안개', 'Spore Haze', '孢子雾'], c_tailwind: ['뒷바람', 'Tailwind', '顺风'], c_gale: ['질풍', 'Galeburst', '烈风'],
  e_moth: ['등불나방', 'Lamp Moth', '灯蛾'], e_crawler: ['이끼벌레', 'Moss Crawler', '苔虫'], e_blob: ['물렁이', 'Gloop', '黏团'], e_sentinel: ['돌 보초', 'Stone Lookout', '石岗哨'],
  e_spitter: ['침 뱉이', 'Spitter', '喷毒怪'], e_mite: ['진드기', 'Mite', '螨虫'], e_warden: ['탑 감시자', 'Tower Warden', '守塔者'], e_twin: ['쌍둥이 석상', 'Twin Statue', '双子石像'], e_keeper: ['꼭대기 불지기', 'Summit Keeper', '塔顶守火人'],
  r_anchor: ['버팀돌', 'Footing Stone', '压舱石'], r_ember: ['잿불 반지', 'Cinder Ring', '火种戒指'], r_kettle: ['양철 주전자', 'Tin Kettle', '铁壶'], r_feather: ['깃펜', 'Quill', '羽毛笔'],
  r_bell: ['작은 종', 'Hand Bell', '小铜铃'], r_whetstone: ['벼림돌', 'Edge Flint', '锋石'], r_lantern: ['큰 등불', 'Grand Lantern', '大灯笼'], r_prism: ['프리즘', 'Prism', '棱镜'],
  r_anchor_d: ['전투 시작 때 방어도 8', 'Start of fight: +8 Guard', '战斗开始：格挡 8'], r_ember_d: ['전투 시작 때 힘 +1', 'Start of fight: +1 Might', '战斗开始：力量 +1'],
  r_kettle_d: ['전투가 끝나면 체력 6 회복', 'After each fight: heal 6 HP', '战斗结束：回复 6 点生命'], r_feather_d: ['첫 턴에 카드 1장 더 뽑기', 'First turn: draw 1 more', '首回合多抽 1 张'],
  r_bell_d: ['턴마다 처음 3콤보를 하면 에너지 +1', 'Once a turn, chain 3: +1 Energy', '每回合首次连携 3 张：能量 +1'], r_whetstone_d: ['전투마다 첫 공격 피해 +4', 'First attack each fight: +4 damage', '每场战斗首次攻击伤害 +4'],
  r_lantern_d: ['등불 기름 최대치 +2', 'Max oil +2', '灯油上限 +2'], r_prism_d: ['콤보 보너스 단계마다 +1', 'Chain bonus: +1 more per card', '连携加成每级 +1'],
  c_brand: ['낙인', 'Brand', '烙印'], c_warmth: ['온기', 'Warmth', '暖意'], c_pyre: ['장작불', 'Pyre', '薪火'], c_dawn: ['새벽', 'Dawn', '破晓'],
  c_crescent: ['초승달 베기', 'Crescent Cut', '新月斩'], c_eclipse: ['월식', 'Eclipse', '月蚀'], c_reflect: ['달거울', 'Moon Mirror', '月镜'], c_moonwell: ['달샘', 'Moonwell', '月泉'],
  c_whirl: ['회오리', 'Whirl', '旋风'], c_veil: ['안개 장막', 'Mist Veil', '雾幕'], c_blight: ['시든 바람', 'Blight', '枯风'], c_tempest: ['폭풍의 눈', 'Storm Core', '风暴眼'],
  e_wisp: ['도깨비불', 'Wisp', '磷火'], e_gargoyle: ['가고일', 'Gargoyle', '石翼像'], e_creeper: ['덩굴뭉치', 'Vine Tangle', '藤蔓团'], e_shade: ['그림자 망토', 'Shade', '影袍'],
  e_golem: ['바위 거인', 'Boulder Golem', '岩石巨人'], e_tidecaller: ['파도 술사', 'Tidecaller', '唤潮者'], e_wyrm: ['진홍 비늘용', 'Crimson Wyrm', '赤鳞龙'],
  r_goldTooth: ['금니', 'Gold Tooth', '金牙'], r_moonstone: ['월장석', 'Moonstone', '月长石'], r_vial: ['독약병', 'Venom Vial', '毒药瓶'], r_hourglass: ['모래시계', 'Hourglass', '沙漏'],
  r_charm: ['튼튼 매듭', 'Sturdy Knot', '绳结'], r_spark: ['부싯돌', 'Sparkstone', '火花石'], r_torch: ['횃불', 'Torch', '火把'], r_oilFlask: ['기름 호리병', 'Oil Flask', '灯油葫芦'],
  r_goldTooth_d: ['전투가 끝나면 금화 +10', 'After each fight: +10 gold', '每场战斗后金币 +10'], r_moonstone_d: ['첫 턴 에너지 +1', 'First turn: +1 Energy', '首回合能量 +1'],
  r_vial_d: ['전투 시작 때 모든 적에게 독 3', 'Start of fight: Venom 3 to all', '战斗开始：全体中毒 3'], r_hourglass_d: ['턴마다 방어도 2', 'Each turn: +2 Guard', '每回合格挡 2'],
  r_charm_d: ['최대 체력 +8', 'Max HP +8', '生命上限 +8'], r_spark_d: ['3콤보마다 무작위 적에게 5 피해', 'Chain 3: 5 damage to a random foe', '每次连携 3 张：对随机一名敌人造成 5 点伤害'],
  r_torch_d: ['기름이 떨어져도 첫 턴 에너지 그대로', 'No Energy loss when out of oil', '灯油耗尽也不减能量'], r_oilFlask_d: ['쉼터에서 기름을 채우면 체력도 15% 회복', 'Refill oil: also heal 15% HP', '篝火添灯油时，也回复最大生命的 15%'],
  g_sun: ['해', 'Sun', '日'], g_moon: ['달', 'Moon', '月'], g_wind: ['바람', 'Wind', '风'],
};

// 카드 효과 글 틀
const FX = {
  ko: { ptp: '턴마다 모든 적에게 독 {n}', dmg: '{n} 피해', hits: '{n} 피해 × {h}', dmgAll: '모든 적에게 {n} 피해', dmgBlock: '지금 방어도만큼 피해', pierce: '방어도 무시', block: '방어도 {n}', draw: '{n}장 뽑기', energy: '에너지 +{n}', heal: '체력 {n} 회복', weak: '약화 {n}', vuln: '취약 {n}', weakAll: '모든 적 약화 {n}', poison: '독 {n}', poisonAll: '모든 적에게 독 {n}', str: '힘 +{n}', thorns: '맞으면 피해 {n} 되돌려 줌', ptb: '턴마다 방어도 {n}', ptd: '턴마다 {n}장 더 뽑기', exh: '쓰면 이번 전투에서 빠져요', first: '첫 타 피해 +{n}' },
  en: { ptp: 'Each turn: Venom {n} to all', dmg: 'Deal {n} damage', hits: 'Deal {n} damage ×{h}', dmgAll: 'Hit all for {n}', dmgBlock: 'Hit for your Guard', pierce: 'Ignores Guard', block: '+{n} Guard', draw: 'Draw {n}', energy: '+{n} Energy', heal: 'Heal {n} HP', weak: 'Dull {n}', vuln: 'Expose {n}', weakAll: 'Dull {n} to all', poison: 'Venom {n}', poisonAll: 'Venom {n} to all', str: '+{n} Might', thorns: 'Reflect {n} when hit', ptb: 'Each turn: +{n} Guard', ptd: 'Each turn: draw {n} more', exh: 'Once per fight', first: 'First hit +{n}' },
  zh: { ptp: '每回合全体中毒 {n}', dmg: '{n} 点伤害', hits: '{n} 点伤害 {h} 次', dmgAll: '全体 {n} 点伤害', dmgBlock: '伤害等于当前格挡', pierce: '无视格挡', block: '格挡 {n}', draw: '抽 {n} 张', energy: '能量 +{n}', heal: '回复 {n} 点生命', weak: '虚弱 {n}', vuln: '易伤 {n}', weakAll: '全体虚弱 {n}', poison: '中毒 {n}', poisonAll: '全体中毒 {n}', str: '力量 +{n}', thorns: '荆棘 {n}', ptb: '每回合格挡 {n}', ptd: '每回合多抽 {n} 张', exh: '打出后本场移除', first: '首击 +{n}' },
};

const UI = {
  ko: {
    tut1: '카드를 눌러 고르고, 한 번 더 누르면 내요', tut2: '빛나는 카드는 같은 속성이에요. 이어 내면 더 세져요', tut3: '적 머리 위 숫자가 다음 공격이에요. 막고 나서 턴 종료',
    subtitle: '같은 속성 카드를 잇달아 내며 탑을 올라요', how: '해·달·바람 중 같은 속성 카드를 잇달아 내면 점점 세져요. 층을 오를 때마다 등불 기름이 줄어요.', resume: '이어 하기 · {n}층',
    win: '탑 꼭대기에 올랐어요!', floor: '{n}층', pickRoad: '다음 층을 고르세요', k_fight: '전투', k_elite: '센 적', k_rest: '쉼터', k_treasure: '보물', k_shop: '상점', k_boss: '보스',
    endTurn: '턴 종료', energy: '에너지', guard: '방어도', chain: '콤보', chainHint: '같은 속성을 잇달아 내 보세요', chainNext: '다음 카드 +{n}', chainCap: '보너스 최대',
    drawPile: '뽑을 더미', discardPile: '버린 더미', tapAgain: '한 번 더 누르면 카드를 내요', tapPick: '한 번 더 누르면 가져가요', pickTarget: '맞출 적을 누르세요', cant: '에너지가 모자라요',
    gold: '금화', oil: '기름', oilOut: '기름이 다 떨어졌어요 · 첫 턴 에너지 −1', turn: '{n}턴', pileDraw: '남은 카드', pileUsed: '쓴 카드', evRested: '푹 쉬었어요 · 체력은 이미 가득해요',
    reward: '카드 한 장을 고르세요', skip: '건너뛰기', gotGold: '금화 +{n}', gotRelic: '유물을 얻었어요',
    restTitle: '쉼터', restHeal: '쉬기', restHealD: '체력 {n} 회복', restOil: '기름 채우기', restOilD: '기름 {n}까지', restUp: '카드 강화', restUpD: '카드 한 장 강화',
    pickUp: '강화할 카드를 누르세요', pickRemove: '뺄 카드를 누르세요', back: '돌아가기', upMark: '강화됨',
    shopTitle: '상점', removeCard: '카드 빼기', buyRelic: '유물', leave: '떠나기', soldOut: '품절', needGold: '금화가 모자라요',
    treasureTitle: '보물 상자', take: '가져가기', deck: '덱 {n}장',
    t_atk: '공격', t_def: '방어', t_skill: '기술', t_power: '지속', hp: '체력',
    s_str: '힘', s_weak: '약화', s_vuln: '취약', s_poison: '독', s_thorns: '가시',
    dead: '쓰러졌어요',
    k_event: '?', evTitle_shrine: '낡은 제단', evText_shrine: '피를 조금 바치면 카드 한 장이 강해질 것 같아요.', ev_shrine_0: '체력 8 바치고 카드 강화', ev_shrine_1: '그냥 지나가기',
    evTitle_oilSeller: '기름 장수', evText_oilSeller: '등불 기름을 파는 할머니가 있어요.', ev_oilSeller_0: '금화 30 내고 기름 가득 채우기', ev_oilSeller_1: '한 방울만 얻기',
    evTitle_fallen: '쓰러진 등반가의 짐', evText_fallen: '짐 속에 무언가 반짝여요. 함정이 있을지도 몰라요.', ev_fallen_0: '체력 10 잃고 유물 꺼내기', ev_fallen_1: '금화 25 챙기기',
    evTitle_mirrorPool: '거울 웅덩이', evText_mirrorPool: '물에 비친 카드가 하나 더 생길 것 같아요.', ev_mirrorPool_0: '카드 한 장 복제', ev_mirrorPool_1: '시작 카드 한 장 빼기',
    evTitle_mossBed: '이끼 침대', evText_mossBed: '푹신한 이끼가 깔린 구석이에요.', ev_mossBed_0: '쉬기 (체력 15 회복)', ev_mossBed_1: '몸 단련 (최대 체력 +4)',
    evUpgraded: '{c} 강화!', evLeft: '조용히 지나갔어요', evOilFull: '기름이 가득 찼어요', evOilOne: '기름 +1', evRelic: '{r} 획득!', evNothing: '아무것도 없었어요', evGold: '금화 +{n}', evCopied: '{c} 한 장 더!', evRemoved: '{c} 카드를 덱에서 뺐어요', evHealed: '체력 +{n}', evMaxHp: '최대 체력 +{n}', evNo: '지금은 고를 수 없어요',
    asc: '등불 {n}단계', ascPick: '난이도', ascNone: '기본', ascLocked: '이기면 다음 단계가 열려요', ascNew: '등불 {n}단계가 열렸어요!',
    asc_1: '적 체력 +10%', asc_2: '시작 체력 52', asc_3: '센 적·보스 공격 +15%', asc_4: '얻는 금화 −25%', asc_5: '보스 체력 +15%', bossAhead: '꼭대기에서 기다리는 보스: {b}',
  },
  en: {
    tut1: 'Tap a card to pick it, tap again to play', tut2: 'Glowing cards match your element. Chain them for more power', tut3: 'The number above an enemy is its next hit. Guard, then End turn',
    subtitle: 'Chain matching elements and climb the tower', how: 'Play cards of the same element (Sun, Moon, Wind) in a row to power them up. Your lantern loses oil on every floor.', resume: 'Continue · Floor {n}',
    win: 'You reached the summit!', floor: 'Floor {n}', pickRoad: 'Choose your next floor', k_fight: 'Fight', k_elite: 'Elite', k_rest: 'Campfire', k_treasure: 'Treasure', k_shop: 'Shop', k_boss: 'Summit',
    endTurn: 'End turn', energy: 'Energy', guard: 'Guard', chain: 'Chain', chainHint: 'Play the same element in a row', chainNext: 'Next +{n}', chainCap: 'Max',
    drawPile: 'Draw pile', discardPile: 'Discard pile', tapAgain: 'Tap again to play', tapPick: 'Tap again to take it', pickTarget: 'Tap an enemy to target', cant: 'Not enough energy',
    gold: 'Gold', oil: 'Oil', oilOut: 'Out of oil: -1 Energy on your first turn', turn: 'Turn {n}', pileDraw: 'Deck', pileUsed: 'Used', evRested: 'A good rest. You were already at full HP',
    reward: 'Pick a card', skip: 'Skip', gotGold: '+{n} gold', gotRelic: 'You found a relic',
    restTitle: 'Campfire', restHeal: 'Rest', restHealD: 'Heal {n} HP', restOil: 'Refill oil', restOilD: 'Up to {n}', restUp: 'Hone a card', restUpD: 'Make one card stronger',
    pickUp: 'Tap a card to hone', pickRemove: 'Tap a card to remove', back: 'Back', upMark: 'Honed',
    shopTitle: 'Shop', removeCard: 'Remove a card', buyRelic: 'Relic', leave: 'Leave', soldOut: 'Sold out', needGold: 'Not enough gold',
    treasureTitle: 'Treasure chest', take: 'Take it', deck: 'Deck: {n}',
    t_atk: 'Attack', t_def: 'Defend', t_skill: 'Skill', t_power: 'Power', hp: 'HP',
    s_str: 'Might', s_weak: 'Dull', s_vuln: 'Exposed', s_poison: 'Venom', s_thorns: 'Reflect',
    dead: 'Your lantern went out',
    k_event: '?', evTitle_shrine: 'Old Shrine', evText_shrine: 'A little blood could make one card stronger.', ev_shrine_0: 'Pay 8 HP: hone a card', ev_shrine_1: 'Walk on by',
    evTitle_oilSeller: 'Oil Seller', evText_oilSeller: 'An old woman sells lantern oil here.', ev_oilSeller_0: 'Fill up for 30 gold', ev_oilSeller_1: 'Ask for a drop',
    evTitle_fallen: "Fallen Climber's Pack", evText_fallen: 'Something glints inside. It could be a trap.', ev_fallen_0: 'Lose 10 HP, grab a relic', ev_fallen_1: 'Just take 25 gold',
    evTitle_mirrorPool: 'Mirror Pool', evText_mirrorPool: "A card's reflection looks almost real.", ev_mirrorPool_0: 'Copy a card', ev_mirrorPool_1: 'Remove a starter card',
    evTitle_mossBed: 'Moss Bed', evText_mossBed: 'A soft corner covered in moss.', ev_mossBed_0: 'Rest (+15 HP)', ev_mossBed_1: 'Train (+4 max HP)',
    evUpgraded: '{c} honed!', evLeft: 'You walk on', evOilFull: 'Lantern full', evOilOne: '+1 oil', evRelic: 'Got {r}!', evNothing: 'Nothing there', evGold: '+{n} gold', evCopied: 'Another {c}!', evRemoved: '{c} removed', evHealed: '+{n} HP', evMaxHp: '+{n} max HP', evNo: "Can't pick that now",
    asc: 'Lantern {n}', ascPick: 'Difficulty', ascNone: 'Normal', ascLocked: 'Win to unlock the next level', ascNew: 'Lantern {n} unlocked!',
    asc_1: 'Enemies +10% HP', asc_2: 'Start with 52 HP', asc_3: 'Elites and bosses hit 15% harder', asc_4: '25% less gold', asc_5: 'Bosses +15% HP', bossAhead: 'Waiting at the summit: {b}',
  },
  zh: {
    tut1: '点一下选牌，再点一下出牌', tut2: '发光的牌是同属性，连着出会更强', tut3: '敌人头上的数字是下次攻击，先格挡再结束回合',
    subtitle: '同属性连着出牌，一路爬上塔顶', how: '连续打出同属性（日、月、风）的牌，威力会变大。每上一层，灯油就少一点。', resume: '继续 · 第 {n} 层',
    win: '登顶成功！', floor: '第 {n} 层', pickRoad: '选择下一层', k_fight: '战斗', k_elite: '精英', k_rest: '篝火', k_treasure: '宝箱', k_shop: '商店', k_boss: '塔顶',
    endTurn: '结束回合', energy: '能量', guard: '格挡', chain: '连携', chainHint: '连着打出同属性的牌', chainNext: '下一张 +{n}', chainCap: '已满',
    drawPile: '抽牌堆', discardPile: '弃牌堆', tapAgain: '再点一次出牌', tapPick: '再点一次选中', pickTarget: '点一个敌人当目标', cant: '能量不够',
    gold: '金币', oil: '灯油', oilOut: '灯油耗尽：首回合能量 −1', turn: '第 {n} 回合', pileDraw: '牌库', pileUsed: '已用', evRested: '睡了个好觉，生命本来就是满的',
    reward: '选一张牌', skip: '跳过', gotGold: '金币 +{n}', gotRelic: '获得了遗物',
    restTitle: '篝火', restHeal: '休息', restHealD: '回复 {n} 点生命', restOil: '添灯油', restOilD: '灯油补到 {n}', restUp: '锻造', restUpD: '升级一张牌',
    pickUp: '选一张牌升级', pickRemove: '点一张牌来移除', back: '返回', upMark: '已升级',
    shopTitle: '商店', removeCard: '移除一张牌', buyRelic: '遗物', leave: '离开', soldOut: '已售罄', needGold: '金币不够',
    treasureTitle: '宝箱', take: '拿走', deck: '牌组 {n} 张',
    t_atk: '攻击', t_def: '防御', t_skill: '技能', t_power: '持续', hp: '生命',
    s_str: '力量', s_weak: '虚弱', s_vuln: '易伤', s_poison: '中毒', s_thorns: '荆棘',
    dead: '灯灭了',
    k_event: '?', evTitle_shrine: '旧石台', evText_shrine: '付出一点生命，好像能让一张牌变强。', ev_shrine_0: '失去 8 点生命，升级一张牌', ev_shrine_1: '直接离开',
    evTitle_oilSeller: '卖油婆婆', evText_oilSeller: '有位婆婆在卖灯油。', ev_oilSeller_0: '花 30 金币加满灯油', ev_oilSeller_1: '只讨一滴',
    evTitle_fallen: '攀登者遗落的背包', evText_fallen: '包里有东西在闪，说不定是陷阱。', ev_fallen_0: '失去 10 点生命，拿遗物', ev_fallen_1: '只拿 25 金币',
    evTitle_mirrorPool: '镜池', evText_mirrorPool: '水面好像能多映出一张牌。', ev_mirrorPool_0: '复制一张牌', ev_mirrorPool_1: '移除一张初始牌',
    evTitle_mossBed: '苔藓床', evText_mossBed: '角落里铺着软软的苔藓。', ev_mossBed_0: '休息（回复 15 点生命）', ev_mossBed_1: '锻炼（生命上限 +4）',
    evUpgraded: '{c} 升级了！', evLeft: '你悄悄离开了', evOilFull: '灯油加满了', evOilOne: '灯油 +1', evRelic: '获得 {r}！', evNothing: '什么也没有', evGold: '金币 +{n}', evCopied: '多了一张 {c}！', evRemoved: '移除了 {c}', evHealed: '生命 +{n}', evMaxHp: '生命上限 +{n}', evNo: '现在选不了',
    asc: '灯火 {n} 级', ascPick: '难度', ascNone: '普通', ascLocked: '通关后解锁下一级', ascNew: '解锁灯火 {n} 级！',
    asc_1: '敌人生命 +10%', asc_2: '初始生命 52', asc_3: '精英和 Boss 攻击 +15%', asc_4: '金币 −25%', asc_5: 'Boss 生命 +15%', bossAhead: '塔顶等着你的是：{b}',
  },
};

export const STR = {};
L.forEach((lg, i) => {
  STR[lg] = { ...UI[lg] };
  for (const [k, v] of Object.entries(NAMES)) STR[lg][k] = v[i];
  for (const [k, v] of Object.entries(FX[lg])) STR[lg][`fx_${k}`] = v;
});

// 카드 효과 줄들. bonus: 이음 보너스, hot 은 보너스가 붙은 줄(강조색)
export function describe(info, t, bonus = 0) {
  const fx = info.fx; const main = info.main; const out = [];
  const push = (key, vars, hot) => out.push({ text: t(`fx_${key}`, vars), hot: !!hot });
  const b = (name) => (main === name ? bonus : 0);
  if (fx.dmg !== undefined) {
    if ((fx.hits || 1) > 1) { push('hits', { n: fx.dmg, h: fx.hits }); if (bonus && main === 'dmg') push('first', { n: bonus }, true); } else push('dmg', { n: fx.dmg + b('dmg') }, b('dmg'));
  }
  if (fx.dmgAll !== undefined) push('dmgAll', { n: fx.dmgAll + b('dmgAll') }, b('dmgAll'));
  if (fx.dmgBlock) push('dmgBlock', {});
  if (fx.pierce) push('pierce', {});
  if (fx.block) push('block', { n: fx.block + b('block') }, b('block'));
  if (fx.vuln) push('vuln', { n: fx.vuln });
  if (fx.weak) push('weak', { n: fx.weak });
  if (fx.weakAll) push('weakAll', { n: fx.weakAll });
  if (fx.poison) { const n = fx.poison + (main === 'poison' ? Math.floor(bonus / 2) : 0); push('poison', { n }, main === 'poison' && bonus >= 2); }
  if (fx.poisonAll) { const n = fx.poisonAll + (main === 'poisonAll' ? Math.floor(bonus / 2) : 0); push('poisonAll', { n }, main === 'poisonAll' && bonus >= 2); }
  if (fx.str) push('str', { n: fx.str });
  if (fx.thorns) push('thorns', { n: fx.thorns });
  if (fx.perTurnBlock) push('ptb', { n: fx.perTurnBlock });
  if (fx.perTurnDraw) push('ptd', { n: fx.perTurnDraw });
  if (fx.perTurnPoison) push('ptp', { n: fx.perTurnPoison });
  if (fx.draw) push('draw', { n: fx.draw });
  if (fx.energy) push('energy', { n: fx.energy });
  if (fx.heal) push('heal', { n: fx.heal });
  if (fx.exhaust) push('exh', {});
  return out;
}
export const cardIds = Object.keys(CARDS);
