// 어느 포털에 올라가는 묶음인지 한 줄. 우리 사이트에서는 빈 값(= 포털 아님).
// tools/pack-portal.mjs 가 묶음 안에서 이 파일을 포털 이름으로 바꿔 쓴다.
export default '';
// 우리 사이트 광고 스위치. 켜려면 이 값을 'on' 으로 하고 AdSense 승인이 있어야 한다(1단계에서는 어댑터도 없음).
export const ownSite = 'off';
export const ownSiteOff = []; // 게임별로 끄는 칸. 예: ['logic']
