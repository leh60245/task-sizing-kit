// 커밋 타임스탬프 묶기로 하루 활동시간 추정. 7-8월에서 세션 기록과 대조해 검증 후 3-6월에 적용.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// 사용법: node commitclust.mjs <scratchpad경로> <레포경로>
const REPO = process.argv[3];
if (!REPO) { console.error('usage: node commitclust.mjs <dir-with-sessions.json> <repo-path>'); process.exit(1); }
const KST = 9 * 3600e3;
const SP = process.argv[2];

// --- 커밋 타임스탬프 전량 (머지커밋 제외) ---
const raw = execFileSync('git', ['-C', REPO, 'log', '--no-merges', '--format=%ct'], { encoding: 'utf8', maxBuffer: 64e6 });
const commits = raw.split('\n').filter(Boolean).map(Number).sort((a, b) => a - b);
console.log(`커밋 ${commits.length}건  ${new Date(commits[0] * 1000).toISOString().slice(0, 10)} ~ ${new Date(commits[commits.length - 1] * 1000).toISOString().slice(0, 10)}`);

// --- 커밋 묶기: 간격 <= GAP 이면 같은 세션. 세션 시간 = (마지막-첫) + WARMUP ---
const estDaily = (ts, GAP, WARMUP) => {
  const byDay = new Map();
  let i = 0;
  while (i < ts.length) {
    let j = i;
    while (j + 1 < ts.length && ts[j + 1] - ts[j] <= GAP * 60) j++;
    const span = (ts[j] - ts[i]) / 60 + WARMUP;      // 분
    // 세션을 날짜에 배분 (시작일 기준)
    const day = new Date(ts[i] * 1000 + KST).toISOString().slice(0, 10);
    byDay.set(day, (byDay.get(day) || 0) + span);
    i = j + 1;
  }
  return byDay;
};

const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const inRange = (ts, from, to) => ts.filter(t => { const d = new Date(t * 1000 + KST).toISOString().slice(0, 10); return d >= from && d < to; });

// --- 1. 7-8월 구간에서 파라미터 보정 (세션 기록 실측 = 하루 p50 5.53h, p80 7.62h) ---
console.log('\n=== 7-8월 보정 (세션 기록 실측: 하루 p50 5.53h / p80 7.62h) ===');
console.log('GAP  WARMUP | 활동일 | 하루p50 | 하루p80 | 오차(p50)');
const target50 = 5.53, target80 = 7.62;
const later = inRange(commits, '2026-07-01', '2026-09-01');
const grid = [];
for (const GAP of [30, 60, 90, 120, 180, 240]) for (const W of [0, 15, 30, 45, 60, 90]) {
  const d = estDaily(later, GAP, W);
  const hrs = [...d.values()].map(v => v / 60);
  const p50 = q(hrs, .5), p80 = q(hrs, .8);
  grid.push({ GAP, W, days: d.size, p50, p80, err: Math.abs(p50 - target50) / target50 + Math.abs(p80 - target80) / target80 });
}
grid.sort((a, b) => a.err - b.err);
for (const g of grid.slice(0, 8)) console.log(`${String(g.GAP).padStart(3)}  ${String(g.W).padStart(4)}   | ${String(g.days).padStart(4)}   | ${g.p50.toFixed(2)}    | ${g.p80.toFixed(2)}    | ${(g.err * 100).toFixed(0)}%`);
const best = grid[0];
console.log(`\n채택: GAP=${best.GAP}분, WARMUP=${best.W}분`);

// --- 2. 같은 파라미터로 3-6월 ---
console.log('\n=== 시기별 하루 활동시간 (GAP=' + best.GAP + ', WARMUP=' + best.W + ') ===');
const periods = [['2026-03-01', '2026-04-01', '3월'], ['2026-04-01', '2026-05-01', '4월'], ['2026-05-01', '2026-06-01', '5월'], ['2026-06-01', '2026-07-01', '6월'], ['2026-07-01', '2026-08-01', '7월'], ['2026-08-01', '2026-09-01', '8월']];
console.log('기간 | 활동일 | 커밋 | 하루p25 | p50 | p80 | max | 총h');
for (const [f, t, label] of periods) {
  const ts = inRange(commits, f, t);
  if (!ts.length) { console.log(`${label} | (커밋 없음)`); continue; }
  const d = estDaily(ts, best.GAP, best.W);
  const hrs = [...d.values()].map(v => v / 60);
  console.log(`${label} | ${String(d.size).padStart(4)}  | ${String(ts.length).padStart(4)} | ${q(hrs, .25).toFixed(2)}   | ${q(hrs, .5).toFixed(2)} | ${q(hrs, .8).toFixed(2)} | ${Math.max(...hrs).toFixed(2)} | ${(hrs.reduce((a, b) => a + b, 0)).toFixed(0)}`);
}

// --- 3. 시간대 프로파일 대조 (근무틀 재현되는가) ---
console.log('\n=== 커밋 시각 분포 (KST 시), 시기별 ===');
for (const [f, t, label] of [['2026-03-01', '2026-07-01', '3-6월'], ['2026-07-01', '2026-09-01', '7-8월']]) {
  const h = new Array(24).fill(0);
  for (const c of inRange(commits, f, t)) h[new Date(c * 1000 + KST).getUTCHours()]++;
  const tot = h.reduce((a, b) => a + b, 0);
  console.log(`${label} (n=${tot}): ` + h.map((c, i) => `${String(i).padStart(2, '0')}=${(c / tot * 100).toFixed(0)}`).join(' '));
  console.log(`  10-19시 비중: ${(h.slice(10, 19).reduce((a, b) => a + b, 0) / tot * 100).toFixed(0)}%`);
}

// --- 4. 7-8월 일별 대조: 커밋추정 vs 세션실측 ---
const S = JSON.parse(readFileSync(SP + '/sessions.json', 'utf8'));
const bySess = new Map();
for (const s of S) { let e = bySess.get(s.session); if (!e) { e = new Map(); bySess.set(s.session, e); } for (const b of s.branches) { let t = e.get(b.branch); if (!t) { t = new Set(); e.set(b.branch, t); } for (const m of b.minutes) t.add(m); } }
const wall = new Set();
for (const [, brs] of bySess) for (const [, mins] of brs) for (const m of mins) wall.add(m);
const ws = [...wall].sort((a, b) => a - b);
const filled = new Set();
for (let i = 0; i < ws.length; i++) { filled.add(ws[i]); if (i + 1 < ws.length) { const d = ws[i + 1] - ws[i]; if (d > 1 && d <= 15) for (let k = 1; k < d; k++) filled.add(ws[i] + k); } }
const sessDay = new Map();
for (const m of filled) { const d = new Date(m * 60000 + KST).toISOString().slice(0, 10); sessDay.set(d, (sessDay.get(d) || 0) + 1 / 60); }
const commitDay = estDaily(later, best.GAP, best.W);
const common = [...sessDay.keys()].filter(d => commitDay.has(d)).sort();
console.log(`\n=== 7-8월 일별 대조 (공통 ${common.length}일) ===`);
const ratios = common.map(d => (commitDay.get(d) / 60) / sessDay.get(d));
console.log(`커밋추정 / 세션실측 비율: p25=${q(ratios, .25).toFixed(2)} p50=${q(ratios, .5).toFixed(2)} p80=${q(ratios, .8).toFixed(2)}`);
const rank = (a) => { const s = [...a].map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); s.forEach(([, i], k) => r[i] = k); return r; };
const x = rank(common.map(d => commitDay.get(d))), y = rank(common.map(d => sessDay.get(d)));
const n = x.length; let ss = 0; for (let i = 0; i < n; i++) ss += (x[i] - y[i]) ** 2;
console.log(`Spearman(커밋추정, 세션실측) = ${(1 - 6 * ss / (n * (n * n - 1))).toFixed(3)}`);
