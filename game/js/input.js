"use strict";
/* 输入：鼠标瞄准、蓄力投壶、扫冰、键盘 */
/* 鼠标瞄准 */
cv.addEventListener('pointermove', e => {
  if (!isHumanTurn()) return;
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  const ang = Math.atan2(mx - CX, HACK_Y - my) * 180 / Math.PI;
  angleEl.value = clamp(ang, -14, 14);
  refreshUI();
});

/* 投壶：点击直接投，按住蓄力 */
const throwBtn = $('throwBtn');
let pressTime = 0;
throwBtn.addEventListener('pointerdown', e => {
  if (!isHumanTurn()) return;
  e.preventDefault(); charging = true; chargeDir = 1; pressTime = performance.now();
  powerEl.value = 5;
});
window.addEventListener('pointerup', () => {
  if (!charging) return;
  charging = false;
  if (isHumanTurn()) doThrow();
});
throwBtn.addEventListener('click', e => { if (performance.now() - pressTime < 200 && isHumanTurn() && !charging) { /* 由 pointerup 处理 */ } });
function doThrow(){
  if (!isHumanTurn()) return;
  launch(currentTeam(), parseFloat(angleEl.value), parseFloat(powerEl.value), spinSel);
}

/* 扫冰按钮 */
const sweepBtn = $('sweepBtn');
function setSweep(on){
  sweeping = on && phase === 'moving' && isHumanSweep();
  sweepBtn.classList.toggle('active', sweeping);
}
sweepBtn.addEventListener('pointerdown', e => { e.preventDefault(); setSweep(true); });
window.addEventListener('pointerup', () => setSweep(false));
sweepBtn.addEventListener('pointerleave', () => setSweep(false));

/* 键盘 */
let spaceHeld = false;
window.addEventListener('keydown', e => {
  if (e.code === 'Space'){
    e.preventDefault();
    if (e.repeat) return;
    spaceHeld = true;
    if (isHumanTurn()){ charging = true; chargeDir = 1; powerEl.value = 5; }
    else setSweep(true);
  }
  if (!isHumanTurn()) return;
  if (e.key === 'ArrowLeft'){ angleEl.value = clamp(parseFloat(angleEl.value) - 0.4, -14, 14); refreshUI(); }
  if (e.key === 'ArrowRight'){ angleEl.value = clamp(parseFloat(angleEl.value) + 0.4, -14, 14); refreshUI(); }
  if (e.key === 'ArrowUp'){ powerEl.value = clamp(parseInt(powerEl.value, 10) + 2, 5, 100); refreshUI(); }
  if (e.key === 'ArrowDown'){ powerEl.value = clamp(parseInt(powerEl.value, 10) - 2, 5, 100); refreshUI(); }
  if (e.key === 'a' || e.key === 'A') document.querySelector('[data-spin="-1"]').click();
  if (e.key === 'd' || e.key === 'D') document.querySelector('[data-spin="1"]').click();
  if (e.key === 's' || e.key === 'S') document.querySelector('[data-spin="0"]').click();
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space'){
    spaceHeld = false;
    if (charging){ charging = false; if (isHumanTurn()) doThrow(); }
    setSweep(false);
  }
});
