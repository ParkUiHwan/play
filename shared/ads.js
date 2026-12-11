// 광고 한 겹. core.js 만 이것을 부른다. 게임 파일(game.js)은 광고를 모른다.
// 설계: docs/수익화 연구.md ④. 1단계: 어댑터는 'none' 뿐이고 실제 광고 SDK 주소는 어디에도 없다.
// 어떤 경우에도 광고가 뜨지 않는다(포털 어댑터 crazygames·poki 는 아직 빈 틀 = none 과 같다).
import portalName, { ownSite, ownSiteOff } from './portal.js';

// 빈도 상한(설계 ④ 표 그대로). 밀리초.
export const LIMITS = {
  minGapMs: 180 * 1000,        // 판 사이 전면 광고 최소 간격(보상형 직후도 같은 시계)
  firstAfterMs: 60 * 1000,     // 첫 광고: 첫 판이 끝나고, 페이지 연 지 60초 뒤
  hourMax: 10,                 // 한 시간 최대 전면 광고
  rewardWindowMs: 10 * 60 * 1000, rewardWindowMax: 3, // 보상형: 10분에 3번
  // 보상형은 한 판에 종류마다 1번(판이 시작하면 초기화)
};

// 모든 어댑터가 가져야 할 모양. 각 함수는 광고가 없으면 바로 끝나야 한다.
const NONE_FLAGS = { hideHubLink: false, hideShare: false, trackOurCounter: true };
export function makeNone() {
  return {
    name: 'none', real: false, flags: { ...NONE_FLAGS },
    init() { return Promise.resolve(); }, loadingDone() {}, playStart() {}, playStop() {},
    midgame() { return Promise.resolve(false); },     // 광고를 보여 줬으면 true
    canReward() { return false; },
    rewarded() { return Promise.resolve(false); },    // 실패(= 상 없음)
    onMute() {},
  };
}
// 빈 틀: 1단계에서는 SDK 를 부르지 않는다. 3단계에서 채운다(포털 이름·SDK 주소는 그때 넣는다).
const stub = (name, flags) => () => ({ ...makeNone(), name, flags: { ...NONE_FLAGS, ...flags } });
export const ADAPTERS = {
  none: makeNone,
  crazygames: stub('crazygames', { hideHubLink: true, trackOurCounter: false }),
  poki: stub('poki', { hideHubLink: true, trackOurCounter: false }),
};

// 어댑터 고르기: ① ?test/?notrack → none ② portal.js ③ 사이트 스위치 ④ none
export function pickAdapterName({ search = '', portal = portalName, own = ownSite, game = '', offGames = ownSiteOff } = {}) {
  const q = new URLSearchParams(search);
  if (q.has('test') || q.has('notrack')) return 'none';
  if (portal) return portal;
  const qp = q.get('portal'); // 시험·미리보기용(어댑터가 빈 틀이면 아무 일도 없다)
  if (qp) return qp;
  if (own === 'on' && !offGames.includes(game)) return 'adsense';
  return 'none';
}

// 빈도 상한 + 어댑터를 묶은 객체. adapters/now 를 바꿔 끼워 시험할 수 있다.
export function createAds({ search = '', portal = portalName, own = ownSite, game = '', offGames = ownSiteOff, adapters = ADAPTERS, now = () => Date.now(), limits = LIMITS } = {}) {
  const want = pickAdapterName({ search, portal, own, game, offGames });
  const make = adapters[want];
  const ad = (make ? make() : makeNone());
  const t0 = now();
  let rounds = 0;            // 끝난 판 수
  let lastAdEnd = -Infinity; // 마지막 광고(전면·보상형) 끝난 시각
  const shown = [];          // 전면 광고 시각들
  const rewardLog = [];      // 보상형 시각들
  const rewardKinds = new Set(); // 이번 판에 쓴 보상형 종류
  const prune = (arr, span, t) => { while (arr.length && t - arr[0] > span) arr.shift(); };
  const canMidgame = () => {
    if (!ad.real) return false;
    const t = now(); prune(shown, 3600 * 1000, t);
    if (rounds < 1 || t - t0 < limits.firstAfterMs) return false;
    if (t - lastAdEnd < limits.minGapMs) return false;
    return shown.length < limits.hourMax;
  };
  const canRewardNow = (kind) => {
    if (!ad.real || !ad.canReward()) return false;
    const t = now(); prune(rewardLog, limits.rewardWindowMs, t);
    return !rewardKinds.has(kind) && rewardLog.length < limits.rewardWindowMax;
  };
  return {
    get name() { return ad.name; }, get flags() { return ad.flags; }, get real() { return !!ad.real; },
    init() { try { return Promise.resolve(ad.init()).catch(() => {}); } catch { return Promise.resolve(); } },
    loadingDone() { try { ad.loadingDone(); } catch { /* */ } },
    playStart() { rewardKinds.clear(); try { ad.playStart(); } catch { /* */ } },
    playStop() { rounds += 1; try { ad.playStop(); } catch { /* */ } },
    // 광고를 띄울 차례가 아니면 null(바로 다음 판을 시작하면 됨). 띄우면 끝날 때 풀리는 Promise.
    between(reason) {
      if (!canMidgame()) return null;
      shown.push(now()); lastAdEnd = now(); // 요청한 순간에 센다(실패해도, 광고가 도는 중에도 연달아 조르지 않게)
      return Promise.resolve().then(() => ad.midgame(reason)).catch(() => false).then((r) => { lastAdEnd = now(); return r; });
    },
    canReward(kind = 'default') { return canRewardNow(kind); },
    // true 일 때만 상을 준다. 상한·미채움·실패는 모두 false.
    reward(kind = 'default') {
      if (!canRewardNow(kind)) return Promise.resolve(false);
      rewardKinds.add(kind); rewardLog.push(now()); lastAdEnd = now();
      return Promise.resolve().then(() => ad.rewarded(kind)).catch(() => false).then((ok) => { lastAdEnd = now(); return ok === true; });
    },
    onMute(fn) { try { ad.onMute(fn); } catch { /* */ } },
  };
}

// 이 페이지의 기본 객체(게임 id 는 core 가 모른 채 쓰므로 주소만 본다)
export const ads = createAds({ search: typeof location !== 'undefined' ? location.search : '' });
