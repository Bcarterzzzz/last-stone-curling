"use strict";
/* 物理：摩擦、旋转弯曲、扫冰、碰撞、出界 */
/* ================= 物理 ================= */
function stepPhysics(dt){
  let anyMoving = false;
  for (const s of stones){
    if (!s.inPlay) continue;
    const sp = Math.hypot(s.vx, s.vy);
    if (sp > 0.5){
      anyMoving = true;
      const isCurrent = s === current;
      const sweepOn = isCurrent && sweeping && stamina > 0;
      if (isCurrent && sweeping) stamina = Math.max(0, stamina - dt * 26);
      // AI 自动扫冰：大师/进阶在壶偏短时扫
      const aiSweep = isCurrent && mode === 'ai' && s.team === 1 && difficulty !== 'easy' &&
                      s.y > HOUSE_Y + 60 && sp < 150;
      const fric = FRICTION * ((sweepOn || aiSweep) ? 0.52 : 1);
      const curlK = (sweepOn || aiSweep) ? 0.4 : 1;
      s.vx += s.spin * 26 * clamp(1 - sp / 520, 0.15, 1) * curlK * dt;
      const k = Math.max(0, sp - fric * dt) / sp;
      s.vx *= k; s.vy *= k;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.rot += s.rotV * dt * clamp(sp / 200, 0.2, 1);
      if (sweepOn && Math.random() < 0.7) spawnParticles(s);
      // 出界
      if (s.x < SIDE_L - 4 || s.x > SIDE_R + 4 || s.y < BACK_Y - STONE_R){
        if (s === current || sp > 30){ s.inPlay = false; s.vx = s.vy = 0; }
      }
      if (sp < 5){ s.vx = 0; s.vy = 0; }
    }
  }
  // 碰撞（等质量弹性碰撞）
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++){
    const a = stones[i], b = stones[j];
    if (!a.inPlay || !b.inPlay) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = STONE_R * 2;
    if (d > 0 && d < min){
      const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
      const vn = rvx * nx + rvy * ny;
      if (vn < 0){
        const rest = 0.92, imp = -(1 + rest) * vn / 2;
        a.vx -= imp * nx; a.vy -= imp * ny;
        b.vx += imp * nx; b.vy += imp * ny;
        a.contacted = b.contacted = true;
        b.rotV += a.spin * 0.8; a.rotV *= 0.6;
        burst((a.x + b.x) / 2, (a.y + b.y) / 2);
      }
    }
  }
  return anyMoving;
}
function spawnParticles(s){
  for (let i = 0; i < 3; i++) particles.push({
    x: s.x + (Math.random() * 36 - 18), y: s.y - 20 - Math.random() * 14,
    vx: Math.random() * 60 - 30, vy: -40 - Math.random() * 60, life: 0.5, r: 1.5 + Math.random() * 2.5
  });
}
function burst(x, y){
  for (let i = 0; i < 10; i++){
    const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 80;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45, r: 1.5 + Math.random() * 2 });
  }
}
