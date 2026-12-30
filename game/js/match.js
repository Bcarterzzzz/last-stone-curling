"use strict";
/* 比赛流程：开局、投壶回合、计分、局/场结算 */
/* ================= 比赛流程 ================= */
function newMatch(){
  scores = [[],[]]; endNo = 1; hammer = 1; practiceCount = 0;
  $('overlay').classList.remove('show');
  startEnd();
}
function startEnd(){
  stones = []; particles = []; current = null; sweeping = false; stamina = 100;
  if (mode === 'practice'){
    sequence = Array(STONES_PER_END * 2).fill(0);
  } else {
    const first = 1 - hammer;
    sequence = [];
    for (let i = 0; i < STONES_PER_END; i++){ sequence.push(first, hammer); }
  }
  throwIdx = 0; phase = 'aim'; coachCache = null;
  if (mode === 'practice') setMsg('练习模式：连投 8 壶，尽量把壶停进营垒、贴近圆心。');
  else setMsg('第 ' + endNo + ' 局开始。' + teamName(1 - hammer) + ' 先投，' + teamName(hammer) + ' 持后手（Hammer）。');
  refreshUI(); maybeAI();
}
function currentTeam(){ return sequence[throwIdx]; }

function launch(team, angleDeg, power, spin){
  const speed = 285 + power * 2.05;                    // power 5..100 -> 295..490
  const a = angleDeg * Math.PI / 180;
  const s = {
    x: CX, y: HACK_Y,
    vx: Math.sin(a) * speed, vy: -Math.cos(a) * speed,
    team: team, spin: spin, rot: Math.random() * Math.PI * 2,
    rotV: spin * 1.6, inPlay: true, contacted: false, moving: true, id: Math.random()
  };
  stones.push(s); current = s; phase = 'moving'; stamina = 100; sweeping = false;
  setMsg(teamName(team) + ' 投出第 ' + (Math.floor(throwIdx / 2) + 1) + ' 壶' +
         (spin < 0 ? '，左旋！' : spin > 0 ? '，右旋！' : '，直行。') +
         (isHumanSweep() ? ' 按住空格扫冰！' : ''));
  refreshUI();
}
function isHumanSweep(){
  if (!current) return false;
  return mode !== 'ai' || current.team === 0;
}

function afterThrow(){
  // 未过前掷线（hog line）且未碰到任何壶 -> 移出；出界已在物理中处理
  if (current && current.inPlay && !current.contacted && current.y > HOG_Y){
    current.inPlay = false;
    setMsg('壶没过前掷线，被移出场外。');
  }
  current = null; sweeping = false;
  throwIdx++;
  if (throwIdx >= sequence.length){ finishEnd(); return; }
  phase = 'aim';
  const t = currentTeam();
  if (mode === 'practice') setMsg('第 ' + (throwIdx + 1) + ' 壶，继续。');
  else if (mode === 'ai' && t === 1) setMsg('轮到老周投壶。他搓了搓手，盯着你的壶看。');
  else setMsg('轮到' + teamName(t) + '投壶。' + (throwIdx === sequence.length - 1 ? '这是本局最后一壶，后手的机会！' : ''));
  refreshUI(); maybeAI();
}

function endScore(){
  const inHouse = stones.filter(s => s.inPlay && dist(s.x, s.y, CX, HOUSE_Y) < HOUSE_R + STONE_R);
  if (!inHouse.length) return { team: -1, points: 0, counting: [] };
  inHouse.sort((a, b) => dist(a.x, a.y, CX, HOUSE_Y) - dist(b.x, b.y, CX, HOUSE_Y));
  const winTeam = inHouse[0].team;
  const oppBest = inHouse.find(s => s.team !== winTeam);
  const limit = oppBest ? dist(oppBest.x, oppBest.y, CX, HOUSE_Y) : Infinity;
  const counting = inHouse.filter(s => s.team === winTeam && dist(s.x, s.y, CX, HOUSE_Y) < limit);
  return { team: winTeam, points: counting.length, counting: counting };
}

function finishEnd(){
  phase = 'endPause';
  if (mode === 'practice'){
    const inHouse = stones.filter(s => s.inPlay && dist(s.x, s.y, CX, HOUSE_Y) < HOUSE_R + STONE_R).length;
    const best = stones.filter(s => s.inPlay).reduce((m, s) => Math.min(m, dist(s.x, s.y, CX, HOUSE_Y)), 9999);
    showOverlay('练习完成', inHouse + ' 壶进营垒',
      '8 壶里有 ' + inHouse + ' 壶停在营垒内，最近的一壶距圆心 ' + Math.round(best) + ' px。' +
      (inHouse >= 6 ? '手感火热，可以去挑战 AI 大师了！' : '多练力度与旋转的配合，扫冰能救回偏短的壶。'),
      '再练一组');
    refreshUI(); return;
  }
  const r = endScore();
  scores[0].push(r.team === 0 ? r.points : 0);
  scores[1].push(r.team === 1 ? r.points : 0);
  const total = [sum(scores[0]), sum(scores[1])];
  let text;
  if (r.team === -1) text = '本局营垒内无壶，空白局，后手不变。';
  else {
    text = teamName(r.team) + ' 以最近壶取胜，本局得 ' + r.points + ' 分。得分方交出后手。';
    hammer = 1 - r.team;
  }
  refreshUI();
  if (endNo >= ENDS){
    phase = 'over';
    const winner = total[0] === total[1] ? -1 : (total[0] > total[1] ? 0 : 1);
    showOverlay(winner === -1 ? '握手言和' : teamName(winner) + ' 获胜！',
      total[0] + ' : ' + total[1],
      text + (winner === -1 ? ' 四局战平，冰面之上没有输家。' :
        mode === 'ai' ? (winner === 0 ? ' 你赢下了这场对决，圆心之王！' : ' AI 拿下比赛，调整旋转与扫冰再战。') :
        ' ' + TEAMS[winner].name + ' 捧起金壶！'),
      '再来一局');
  } else {
    setMsg('第 ' + endNo + ' 局结束：' + text + ' 总比分 ' + total[0] + ' : ' + total[1] + '。');
    setTimeout(() => { endNo++; startEnd(); }, 2600);
  }
}
function sum(a){ return a.reduce((x, y) => x + y, 0); }
function dist(x1, y1, x2, y2){ return Math.hypot(x2 - x1, y2 - y1); }

function showOverlay(title, score, text, btn){
  $('ovTitle').textContent = title;
  $('ovScore').textContent = score;
  $('ovText').textContent = text;
  $('ovBtn').textContent = btn;
  $('overlay').classList.add('show');
}
$('ovBtn').addEventListener('click', newMatch);
