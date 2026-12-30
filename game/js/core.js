"use strict";
/* 核心：常量、全局状态与基础工具（无渲染、无 DOM 操作） */
/* ================= 基础常量 ================= */
const cv = document.getElementById('rink'), ctx = cv.getContext('2d');
const W = 560, H = 800;
const CX = 280, HOUSE_Y = 158, HOUSE_R = 112, STONE_R = 16;
const HACK_Y = 716, HOG_Y = 356, BACK_Y = HOUSE_Y - HOUSE_R;   // 背线
const SIDE_L = 74, SIDE_R = 486;                                // 边线
const FRICTION = 128;                                           // 冰面减速度 px/s^2
const ENDS = 4, STONES_PER_END = 4;                             // 4局，每局每队4壶
const TEAMS = [
  { name:'红队', color:'#e5484d', dark:'#a31f24', light:'#ff8a8e' },
  { name:'蓝队', color:'#3e8ef7', dark:'#1d5cb8', light:'#93c4ff' }
];

/* ================= 状态 ================= */
let mode = 'ai';            // ai | 2p | practice
let difficulty = 'normal';
let stones = [];            // 场上壶
let particles = [];
let endNo = 1, hammer = 1;  // hammer: 本局后手队伍（蓝队先持）
let sequence = [], throwIdx = 0;
let scores = [ [], [] ];    // 每局得分
let phase = 'aim';          // aim | moving | endPause | over
let current = null;         // 正在滑行的壶
let spinSel = 0;
let sweeping = false, stamina = 100;
let charging = false, chargeDir = 1;
let aiTimer = 0, settleTimer = 0;
let message = '';
let practiceCount = 0;
let viewMode = 'broadcast';   // broadcast 转播镜头 | overview 全景
let cameraY = 470;            // 转播镜头当前聚焦的冰面纵坐标
let coachOn = true;           // 教练模式：建议线路 + 理由
let coachCache = null;        // 本回合教练建议缓存
const RIVAL = { name: '老周', title: '周铁壶', style: '爱击打 · 不爱守' };
let aiIntents = { takeout: 0, guard: 0, draw: 0 };

const $ = id => document.getElementById(id);
const angleEl = $('angle'), powerEl = $('power');

function teamName(t){
  if (mode === 'ai') return t === 0 ? '你（红）' : '老周（蓝）';
  if (mode === 'practice') return '练习（红）';
  return TEAMS[t].name;
}
function isHumanTurn(){
  if (phase !== 'aim') return false;
  if (mode === 'practice') return true;
  if (mode === '2p') return true;
  return sequence[throwIdx] === 0;
}
function setMsg(s){ message = s; $('message').textContent = s; }
