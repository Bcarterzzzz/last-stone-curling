"use strict";
/* 入口：主循环与演示场景（截图用 ?scene=cover|sweep|opponent|scoring，演示时冻结物理） */
const DEMO_SCENE = new URLSearchParams(location.search).get('scene');

function demoStone(x, y, team, spin){
  const s = { x: x, y: y, vx: 0, vy: 0, team: team, spin: spin || 0,
              rot: Math.random() * 6.28, rotV: 0, inPlay: true, contacted: true, moving: false, id: Math.random() };
  stones.push(s); return s;
}
function setupDemoScene(scene){
  mode = 'ai'; difficulty = 'hard';
  document.querySelectorAll('#diffRow button').forEach(x =>
    x.classList.toggle('on', x.dataset.diff === 'hard'));
  scores = [[2, 0], [0, 1]]; endNo = 3; hammer = 0; coachCache = null;
  viewMode = scene === 'scoring' ? 'overview' : 'broadcast';
  $('cameraBtn').textContent = '镜头：' + (viewMode === 'broadcast' ? '转播' : '全景');
  cameraY = scene === 'sweep' ? 452 : scene === 'opponent' ? 330 : 425;
  sequence = [1, 0, 1, 0, 1, 0, 1, 0];
  stones = []; particles = []; stamina = 72;
  // 营垒内已有的壶：红占圆心、蓝贴近、双方保护壶
  demoStone(CX - 14, HOUSE_Y - 6, 0, 1);
  demoStone(CX + 44, HOUSE_Y + 26, 1, -1);
  demoStone(CX - 58, HOUSE_Y + 52, 0, -1);
  demoStone(CX + 8, HOUSE_Y + 132, 1, 0);          // 蓝队保护壶
  demoStone(CX - 96, HOUSE_Y - 40, 1, 1);
  if (scene === 'cover'){
    throwIdx = 5; phase = 'aim';
    angleEl.value = -2.4; powerEl.value = 63; spinSel = 1;
    document.querySelectorAll('.spinrow button').forEach(x =>
      x.classList.toggle('on', x.dataset.spin === '1'));
    setMsg('第 3 局，你持后手。红壶占着圆心——瞄准轨迹预览，右旋绕过保护壶！');
  } else if (scene === 'sweep'){
    throwIdx = 5; phase = 'moving';
    current = demoStone(CX - 30, 452, 0, 1);
    current.vy = -190; current.vx = 14; current.moving = true;
    sweeping = true;
    for (let i = 0; i < 26; i++) spawnParticles(current);
    setMsg('壶在滑行——按住空格扫冰！减摩擦、压旋转，把它送进营垒。');
  } else if (scene === 'opponent'){
    throwIdx = 6; phase = 'aim'; aiTimer = 0;
    setMsg('轮到 AI（大师）投壶：它在判断击打还是放保护壶……');
  } else if (scene === 'scoring'){
    throwIdx = 8; phase = 'endPause';
    scores = [[2, 0, 2], [0, 1, 0]];
    setMsg('第 3 局结束：红队最近壶取胜，金圈标出的 2 壶计分，本局得 2 分。总比分 4 : 1。');
  }
  refreshUI();
}

let lastT = performance.now();
function loop(now){
  const dt = Math.min(0.033, (now - lastT) / 1000); lastT = now;
  if (!DEMO_SCENE){
    if (charging && isHumanTurn()){
      let p = parseFloat(powerEl.value) + chargeDir * dt * 85;
      if (p >= 100){ p = 100; chargeDir = -1; }
      if (p <= 5){ p = 5; chargeDir = 1; }
      powerEl.value = p; refreshUI();
    }
    if (aiTimer > 0){
      aiTimer -= dt;
      if (aiTimer <= 0 && phase === 'aim' && mode === 'ai' && currentTeam() === 1) aiThrow();
    }
    if (phase === 'moving'){
      const moving = stepPhysics(dt);
      $('staminaBar').style.width = stamina + '%';
      if (!moving){
        settleTimer += dt;
        if (settleTimer > 0.45){ settleTimer = 0; afterThrow(); }
      } else settleTimer = 0;
    }
    for (const p of particles){ p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    particles = particles.filter(p => p.life > 0);
  }
  draw();
  requestAnimationFrame(loop);
}
if (DEMO_SCENE) setupDemoScene(DEMO_SCENE); else newMatch();
requestAnimationFrame(loop);
