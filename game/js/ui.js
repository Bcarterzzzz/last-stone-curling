"use strict";
/* 界面：比分牌、回合信息、模式/难度/旋转按钮 */
/* ================= UI ================= */
function refreshUI(){
  // 比分牌
  let html = '<tr><th></th>';
  for (let i = 1; i <= ENDS; i++) html += '<th>' + i + '</th>';
  html += '<th>总分</th></tr>';
  for (let t = 0; t < 2; t++){
    html += '<tr><td style="text-align:left"><span class="dot ' + (t === 0 ? 'red' : 'blue') + '"></span>' +
            (mode === 'practice' && t === 1 ? '—' : teamName(t)) + '</td>';
    for (let i = 0; i < ENDS; i++){
      const v = scores[t][i];
      html += '<td>' + (mode === 'practice' ? '·' : (v === undefined ? '·' : v)) + '</td>';
    }
    html += '<td class="total">' + (mode === 'practice' ? '·' : sum(scores[t])) + '</td></tr>';
  }
  $('scoreTable').innerHTML = html;
  // 回合信息
  if (mode === 'practice') $('turnInfo').textContent = '练习 · 第 ' + Math.min(throwIdx + 1, 8) + ' / 8 壶';
  else if (phase === 'over') $('turnInfo').textContent = '比赛结束';
  else $('turnInfo').textContent = '第 ' + endNo + ' / ' + ENDS + ' 局 · ' +
        (phase === 'aim' || phase === 'moving' ? teamName(currentTeam()) + ' 投壶' : '结算中');
  const remain = [0, 0];
  for (let i = throwIdx; i < sequence.length; i++) remain[sequence[i]]++;
  $('stonesLeft').innerHTML =
    '<span style="color:#ff8a8e">' + '●'.repeat(remain[0]) + '</span> ' +
    '<span style="color:#93c4ff">' + '●'.repeat(remain[1]) + '</span>';
  $('throwBtn').disabled = !isHumanTurn();
  $('angleVal').textContent = parseFloat(angleEl.value).toFixed(1) + '°';
  $('powerVal').textContent = powerEl.value;
  $('spinVal').textContent = spinSel < 0 ? '左旋 ↺' : spinSel > 0 ? '右旋 ↻' : '直行';
  $('staminaBar').style.width = stamina + '%';
  $('diffRow').style.display = mode === 'ai' ? 'grid' : 'none';
  const adv = coachOn ? coachAdvice() : null;
  $('coachLine').textContent = adv
    ? '🧭 教练：建议「' + adv.label + '」— 方向 ' + adv.angle.toFixed(1) + '°、力度 ' + adv.power +
      '、' + (adv.spin < 0 ? '左旋' : adv.spin > 0 ? '右旋' : '直行') + '。' + adv.reason
    : '';
  $('rivalLine').textContent = mode === 'ai'
    ? '对手 ' + RIVAL.name + '（' + RIVAL.title + '）· ' + RIVAL.style +
      ' · 本场已击打 ' + aiIntents.takeout + ' 次'
    : mode === '2p' ? '本地双人 hotseat：红蓝轮流投，输的人洗碗。' : '';
}

/* 模式 / 难度 / 旋转按钮 */
function setMode(m){
  mode = m;
  $('modeAI').classList.toggle('on', m === 'ai');
  $('mode2P').classList.toggle('on', m === '2p');
  $('modePractice').classList.toggle('on', m === 'practice');
  newMatch();
}
$('modeAI').addEventListener('click', () => setMode('ai'));
$('mode2P').addEventListener('click', () => setMode('2p'));
$('modePractice').addEventListener('click', () => setMode('practice'));
document.querySelectorAll('#diffRow button').forEach(b => b.addEventListener('click', () => {
  difficulty = b.dataset.diff;
  document.querySelectorAll('#diffRow button').forEach(x => x.classList.toggle('on', x === b));
  setMsg('AI 难度切换为「' + b.textContent.replace('AI · ', '') + '」。');
}));
document.querySelectorAll('.spinrow button').forEach(b => b.addEventListener('click', () => {
  spinSel = parseInt(b.dataset.spin, 10);
  document.querySelectorAll('.spinrow button').forEach(x => x.classList.toggle('on', x === b));
  refreshUI();
}));
angleEl.addEventListener('input', refreshUI);
powerEl.addEventListener('input', refreshUI);

$('coachBtn').addEventListener('click', () => {
  coachOn = !coachOn; coachCache = null;
  $('coachBtn').textContent = '教练模式 ' + (coachOn ? '开' : '关');
  $('coachBtn').classList.toggle('on', coachOn);
  refreshUI();
});
$('cameraBtn').addEventListener('click', () => {
  viewMode = viewMode === 'broadcast' ? 'overview' : 'broadcast';
  $('cameraBtn').textContent = '镜头：' + (viewMode === 'broadcast' ? '转播' : '全景');
});
$('rivalBtn').addEventListener('click', () => {
  setMsg('老周，人称“周铁壶”：爱击打、不爱守，圆心被占就一定要敲。' +
         '他投壶前的台词就是他的战术预告——听懂了，就能提前布防。');
});
