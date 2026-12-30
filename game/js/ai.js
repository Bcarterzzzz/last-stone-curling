"use strict";
/* AI 对手：局势判断、战术选择、轨迹模拟反推 */
/* ================= AI ================= */
const AI_ERR = { easy: {ang: 2.6, pow: 9}, normal: {ang: 1.3, pow: 4.5}, hard: {ang: 0.55, pow: 2} };
function maybeAI(){
  if (mode !== 'ai' || phase !== 'aim' || currentTeam() !== 1) return;
  aiTimer = 1.0 + Math.random() * 0.7;
}
function aiThrow(){
  const err = AI_ERR[difficulty];
  const myBest = bestStone(1), oppBest = bestStone(0);
  const lastStone = throwIdx === sequence.length - 1;
  let target, powerBoost = 0, spin = Math.random() < 0.5 ? -1 : 1, intent = 'draw';
  const oppInHouse = oppBest && dist(oppBest.x, oppBest.y, CX, HOUSE_Y) < HOUSE_R + STONE_R;
  const iAmShot = myBest && (!oppBest || dist(myBest.x, myBest.y, CX, HOUSE_Y) < dist(oppBest.x, oppBest.y, CX, HOUSE_Y));

  if (oppInHouse && !iAmShot && (difficulty !== 'easy' || Math.random() < 0.5)){
    target = { x: oppBest.x, y: oppBest.y }; powerBoost = 16; intent = 'takeout';   // 击打
  } else if (iAmShot && difficulty === 'hard' && !lastStone && Math.random() < 0.6){
    target = { x: CX + (Math.random() * 40 - 20), y: HOUSE_Y + HOUSE_R + 34 }; powerBoost = 1; intent = 'guard'; // 保护壶
  } else {
    target = { x: CX + (Math.random() * 36 - 18), y: HOUSE_Y + (Math.random() * 30 - 15) }; intent = 'draw';
  }
  // 用模拟反推角度（抵消旋转弯曲），再加难度误差
  const d = dist(CX, HACK_Y, target.x, target.y);
  let power = (Math.sqrt(2 * FRICTION * d) - 285) / 2.05 + powerBoost;
  power = clamp(power, 8, 100);
  let bestAng = 0, bestErr = 1e9;
  for (let a = -8; a <= 8; a += 0.25){
    const end = simulate(a, power, spin);
    const e = dist(end.x, end.y, target.x, target.y);
    if (e < bestErr){ bestErr = e; bestAng = a; }
  }
  const ang = bestAng + gauss() * err.ang;
  power = clamp(power + gauss() * err.pow, 5, 100);
  aiIntents[intent]++;
  const lines = {
    takeout: ['老周：“占我圆心？给你敲出去。”', '老周：“这壶，我收了。”', '老周：“别躲，躲不掉的。”'],
    guard: ['老周：“先把门关上，再慢慢聊。”', '老周：“想进来？先过这道墙。”'],
    draw: ['老周：“圆心这位置，我坐惯了。”', '老周：“轻点，轻点……就是那儿。”']
  };
  setMsg(lines[intent][Math.floor(Math.random() * lines[intent].length)] +
         '（老周本场倾向：击打 ' + aiIntents.takeout + ' · 保护 ' + aiIntents.guard + ' · 投圆心 ' + aiIntents.draw + '）');
  launch(1, ang, power, spin);
}
function bestStone(team){
  const arr = stones.filter(s => s.inPlay && s.team === team);
  if (!arr.length) return null;
  return arr.sort((a, b) => dist(a.x, a.y, CX, HOUSE_Y) - dist(b.x, b.y, CX, HOUSE_Y))[0];
}
function gauss(){ return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

/* 轨迹模拟（不含碰撞），供预览与 AI 反推 */
function simulate(angleDeg, power, spin){
  const speed = 285 + power * 2.05, a = angleDeg * Math.PI / 180;
  let x = CX, y = HACK_Y, vx = Math.sin(a) * speed, vy = -Math.cos(a) * speed;
  const pts = [{x, y}];
  for (let i = 0; i < 600; i++){
    const sp = Math.hypot(vx, vy);
    if (sp < 4) break;
    const dt = 1 / 60;
    const curl = spin * 26 * clamp(1 - sp / 520, 0.15, 1);
    vx += curl * dt;
    const dec = FRICTION * dt, k = Math.max(0, sp - dec) / sp;
    vx *= k; vy *= k; x += vx * dt; y += vy * dt;
    if (i % 4 === 0) pts.push({x, y});
    if (x < SIDE_L || x > SIDE_R || y < BACK_Y - 30) break;
  }
  pts.push({x, y});
  return { x, y, pts };
}

/* 教练模式：给人类玩家一条建议线路 + 一句理由（金色虚线预览） */
function coachAdvice(){
  if (!coachOn || !isHumanTurn()) return null;
  const key = throwIdx + ':' + stones.filter(s => s.inPlay).length + ':' + mode;
  if (coachCache && coachCache.key === key) return coachCache.advice;
  const me = currentTeam(), opp = 1 - me;
  const myBest = bestStone(me), oppBest = bestStone(opp);
  const oppInHouse = oppBest && dist(oppBest.x, oppBest.y, CX, HOUSE_Y) < HOUSE_R + STONE_R;
  const iAmShot = myBest && (!oppBest || dist(myBest.x, myBest.y, CX, HOUSE_Y) < dist(oppBest.x, oppBest.y, CX, HOUSE_Y));
  let target, boost = 0, label, reason;
  if (oppInHouse && !iAmShot){
    target = { x: oppBest.x, y: oppBest.y }; boost = 15; label = '击打';
    reason = '对方壶占着最近位，先把它敲出营垒，局面立刻翻过来。';
  } else if (iAmShot && throwIdx < sequence.length - 2){
    target = { x: CX, y: HOUSE_Y + HOUSE_R + 36 }; boost = 1; label = '保护壶';
    reason = '你已经占着圆心，在营垒前放一道墙，逼对方绕远路。';
  } else {
    target = { x: CX, y: HOUSE_Y }; label = '投圆心';
    reason = '营垒还空着，稳稳停进圆心就是这一局的锚点。';
  }
  const spin = target.x <= CX ? 1 : -1;
  const d = dist(CX, HACK_Y, target.x, target.y);
  const power = clamp((Math.sqrt(2 * FRICTION * d) - 285) / 2.05 + boost, 8, 100);
  let bestAng = 0, bestErr = 1e9;
  for (let a = -8; a <= 8; a += 0.25){
    const end = simulate(a, power, spin);
    const e = dist(end.x, end.y, target.x, target.y);
    if (e < bestErr){ bestErr = e; bestAng = a; }
  }
  const advice = { angle: bestAng, power: Math.round(power), spin: spin, label: label, reason: reason };
  coachCache = { key: key, advice: advice };
  return advice;
}
