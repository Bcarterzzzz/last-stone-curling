"use strict";
/* 渲染：冰面、营垒、壶、轨迹预览、扫冰刷与粒子（只读状态） */
/* ================= 绘制 ================= */
// 预生成冰面划痕（确定性伪随机，避免闪烁）
const scratches = [];
(function(){ let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 260; i++) scratches.push({ x: 60 + rnd() * 440, y: 20 + rnd() * 760, l: 8 + rnd() * 42, a: rnd() * Math.PI, o: 0.04 + rnd() * 0.1 });
})();

function drawRink(){
  // 冰面
  const ice = ctx.createLinearGradient(0, 0, W, 0);
  ice.addColorStop(0, '#cfe6f4'); ice.addColorStop(0.5, '#eef7fd'); ice.addColorStop(1, '#c4dff2');
  ctx.fillStyle = ice; roundRect(34, 8, W - 68, H - 16, 14); ctx.fill();
  ctx.save(); roundRect(34, 8, W - 68, H - 16, 14); ctx.clip();
  // 划痕与雾面
  ctx.lineWidth = 1;
  for (const sc of scratches){
    ctx.strokeStyle = 'rgba(255,255,255,' + sc.o + ')';
    ctx.beginPath(); ctx.moveTo(sc.x, sc.y);
    ctx.lineTo(sc.x + Math.cos(sc.a) * sc.l, sc.y + Math.sin(sc.a) * sc.l); ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, 0, 0, H);
  sheen.addColorStop(0, 'rgba(255,255,255,.35)'); sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(140,190,225,.25)');
  ctx.fillStyle = sheen; ctx.fillRect(34, 8, W - 68, H - 16);

  // 营垒圆环
  ring(HOUSE_R, '#2f6fb8'); ring(HOUSE_R * 0.66, '#f4f9fc'); ring(HOUSE_R * 0.4, '#d8403f'); ring(15, '#f4f9fc');
  ctx.fillStyle = '#123a5c'; ctx.beginPath(); ctx.arc(CX, HOUSE_Y, 3.5, 0, 7); ctx.fill();

  // 线条
  ctx.strokeStyle = 'rgba(30,80,130,.55)'; ctx.lineWidth = 2;
  line(SIDE_L, 14, SIDE_L, H - 14); line(SIDE_R, 14, SIDE_R, H - 14);
  ctx.strokeStyle = 'rgba(30,80,130,.3)'; line(CX, 14, CX, H - 14);
  ctx.strokeStyle = '#d8403f'; ctx.lineWidth = 4; line(SIDE_L, HOG_Y, SIDE_R, HOG_Y);
  ctx.fillStyle = 'rgba(216,64,63,.85)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('前掷线 HOG LINE', SIDE_L + 6, HOG_Y - 7);
  ctx.strokeStyle = 'rgba(30,80,130,.5)'; ctx.lineWidth = 2; line(SIDE_L, BACK_Y, SIDE_R, BACK_Y);
  line(SIDE_L, HOUSE_Y, SIDE_R, HOUSE_Y);
  // 踏板 hack
  ctx.fillStyle = '#274b68'; roundRect(CX - 26, HACK_Y + 18, 52, 9, 4); ctx.fill();
  ctx.fillStyle = 'rgba(30,80,130,.6)'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HACK', CX, HACK_Y + 42);

  // 教练建议线路（金色虚线）
  if (phase === 'aim' && isHumanTurn() && coachOn){
    const adv = coachAdvice();
    if (adv){
      const cs = simulate(adv.angle, adv.power, adv.spin);
      ctx.strokeStyle = 'rgba(240,162,2,.95)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
      ctx.beginPath();
      cs.pts.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#b97a00'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('教练线：' + adv.label, cs.x + 20, cs.y - 14);
    }
  }
  // 瞄准轨迹预览
  if (phase === 'aim' && isHumanTurn()){
    const sim = simulate(parseFloat(angleEl.value), parseFloat(powerEl.value), spinSel);
    ctx.fillStyle = 'rgba(18,58,92,.75)';
    sim.pts.forEach((p, i) => {
      ctx.globalAlpha = 0.25 + 0.55 * (i / sim.pts.length);
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(18,58,92,.8)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(sim.x, sim.y, STONE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    drawStone(CX, HACK_Y, currentTeam(), 0, 0.95);
  }

  // 场上壶（按 y 排序画出纵深）
  const sorted = stones.filter(s => s.inPlay).slice().sort((a, b) => a.y - b.y);
  const scoring = (phase === 'endPause' || phase === 'over') ? endScore().counting : [];
  for (const s of sorted) drawStone(s.x, s.y, s.team, s.rot, 1, scoring.includes(s));

  // 扫冰刷子
  if (current && current.inPlay && sweeping && stamina > 0 && isHumanSweep()){
    const bx = current.x + Math.sin(performance.now() / 45) * 20, by = current.y - 30;
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx + 26, by - 44); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = '#f5c451'; roundRect(bx - 17, by - 5, 34, 10, 4); ctx.fill();
  }
  // 粒子
  for (const p of particles){
    ctx.globalAlpha = clamp(p.life * 1.6, 0, 0.9);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // 边框
  ctx.strokeStyle = 'rgba(20,60,95,.5)'; ctx.lineWidth = 2; roundRect(34, 8, W - 68, H - 16, 14); ctx.stroke();
}
function ring(r, color){ ctx.fillStyle = color; ctx.beginPath(); ctx.arc(CX, HOUSE_Y, r, 0, 7); ctx.fill(); }
function line(x1, y1, x2, y2){ ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function roundRect(x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawStone(x, y, team, rot, alpha, highlight){
  const T = TEAMS[team];
  ctx.save(); ctx.globalAlpha = alpha;
  // 阴影
  ctx.fillStyle = 'rgba(20,50,80,.28)';
  ctx.beginPath(); ctx.ellipse(x + 3, y + 6, STONE_R + 1, STONE_R * 0.72, 0, 0, 7); ctx.fill();
  if (highlight){
    ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, STONE_R + 5 + Math.sin(performance.now() / 200) * 1.5, 0, 7); ctx.stroke();
  }
  // 石身
  const g = ctx.createRadialGradient(x - 6, y - 7, 3, x, y, STONE_R + 2);
  g.addColorStop(0, '#fdfdfd'); g.addColorStop(0.55, '#c9d4dc'); g.addColorStop(1, '#7e939f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(60,85,100,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  // 队色环
  ctx.strokeStyle = T.color; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, STONE_R - 4, 0, 7); ctx.stroke();
  // 把手（随旋转）
  ctx.translate(x, y); ctx.rotate(rot);
  const hg = ctx.createLinearGradient(-11, 0, 11, 0);
  hg.addColorStop(0, T.dark); hg.addColorStop(0.5, T.light); hg.addColorStop(1, T.dark);
  ctx.fillStyle = hg; roundRect(-11, -4, 22, 8, 4); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill();
  ctx.restore();
}

/* 转播式镜头：主画面聚焦当前区段（石壶放大），右上角画中画大本营特写，底部比分 ticker。
   全景模式则整道俯视。 */
function draw(){
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#f7e8cf'; ctx.fillRect(0, 0, W, H);
  if (viewMode === 'overview'){ drawRink(); drawTicker(); return; }
  // 镜头目标：瞄准看投壶区，滑行跟壶，结算看大本营
  let targetY = 500;
  if (phase === 'moving' && current) targetY = clamp(current.y, 190, 620);
  else if (phase === 'endPause' || phase === 'over') targetY = HOUSE_Y + 40;
  else if (phase === 'aim') targetY = stones.some(s => s.inPlay) ? 430 : 520;
  cameraY += (targetY - cameraY) * 0.08;
  const scale = 1.24;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H - 64); ctx.clip();
  ctx.translate(W / 2, (H - 64) / 2); ctx.scale(scale, scale); ctx.translate(-CX, -cameraY);
  drawRink();
  ctx.restore();
  // 画中画：大本营特写
  const pw = 196, ph = 196, px = W - pw - 12, py = 12;
  ctx.save();
  ctx.shadowColor = 'rgba(90,50,10,.45)'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#fff8ec'; roundRect(px - 4, py - 4, pw + 8, ph + 26, 12); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); roundRect(px, py, pw, ph, 9); ctx.clip();
  ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(0.82, 0.82); ctx.translate(-CX, -HOUSE_Y);
  drawRink();
  ctx.restore();
  ctx.fillStyle = '#7a4a12'; ctx.font = 'bold 12.5px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('大本营特写 · HOUSE CAM', px + pw / 2, py + ph + 17);
  ctx.fillStyle = 'rgba(43,33,24,.85)'; roundRect(12, 12, 118, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('● 转播中 LIVE', 71, 30);
  drawTicker();
}
function drawTicker(){
  const total = [sum(scores[0]), sum(scores[1])];
  ctx.fillStyle = '#2b2118'; ctx.fillRect(0, H - 64, W, 64);
  ctx.fillStyle = '#f0a202'; ctx.fillRect(0, H - 64, W, 3);
  ctx.textAlign = 'left'; ctx.font = 'bold 21px sans-serif';
  ctx.fillStyle = '#ff8a8e'; ctx.fillText('你 ' + total[0], 22, H - 24);
  ctx.fillStyle = '#fff8ec'; ctx.fillText(':', 96, H - 24);
  ctx.fillStyle = '#7fd4e6'; ctx.fillText(total[1] + ' 老周', 112, H - 24);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#e8d5b5';
  const turnTxt = mode === 'practice' ? '练习模式' :
    phase === 'over' ? '比赛结束' :
    '第 ' + endNo + '/' + ENDS + ' 局 · ' + teamName(currentTeam()) + ' 投壶' +
    (hammer === currentTeam() && phase !== 'endPause' ? '（后手）' : '');
  ctx.fillText(turnTxt, 222, H - 24);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('最后一壶 LAST STONE', W - 18, H - 24);
}
