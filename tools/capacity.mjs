// 하루 용량 검산: 세션ID 중복 제거 -> 갭 임계값별 하루 활동시간 -> 10:00-19:00 KST 근무틀 대조
import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const KST = 9 * 3600e3;

// --- 1. 세션 ID 중복 제거: 같은 session id 의 여러 디렉터리 사본을 합집합으로 ---
const bySession = new Map();
for (const s of S) {
  let e = bySession.get(s.session);
  if (!e) { e = new Map(); bySession.set(s.session, e); }
  for (const b of s.branches) {
    let set = e.get(b.branch);
    if (!set) { set = new Set(); e.set(b.branch, set); }
    for (const m of b.minutes) set.add(m);
  }
}
console.log(`세션 파일 ${S.length} -> 고유 세션 ID ${bySession.size}`);

// 전체 (branch, minute) 라벨과 wall-clock 고유 분
const branchMin = new Map();          // branch -> Set<minute>
const wall = new Set();               // 전체 고유 분
for (const [, brs] of bySession) for (const [br, mins] of brs) {
  let set = branchMin.get(br); if (!set) { set = new Set(); branchMin.set(br, set); }
  for (const m of mins) { set.add(m); wall.add(m); }
}
const labelSum = [...branchMin.values()].reduce((a, s) => a + s.size, 0);
console.log(`브랜치-분 라벨 합 ${labelSum} (${(labelSum / 60).toFixed(0)}h) / wall-clock 고유 분 ${wall.size} (${(wall.size / 60).toFixed(0)}h)`);
console.log(`평균 동시성 = ${(labelSum / wall.size).toFixed(2)}`);

// --- 2. 갭 임계값별 하루 활동 시간 (wall-clock 기준) ---
const fill = (sortedMins, G) => {
  const out = new Set();
  for (let i = 0; i < sortedMins.length; i++) {
    out.add(sortedMins[i]);
    if (i + 1 < sortedMins.length) {
      const d = sortedMins[i + 1] - sortedMins[i];
      if (d > 1 && d <= G) for (let k = 1; k < d; k++) out.add(sortedMins[i] + k);
    }
  }
  return out;
};

const wallSorted = [...wall].sort((a, b) => a - b);
const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };

console.log('\n=== 갭 임계값별 하루 활동시간 (활동이 있었던 날만) ===');
console.log('G(분) | 활동일 | 하루 p25 | p50 | p80 | p95 | max | 총계h | 근무시간(10-19) 비중');
for (const G of [0, 5, 10, 15, 20, 30, 45, 60]) {
  const filled = G === 0 ? new Set(wallSorted) : fill(wallSorted, G);
  const byDay = new Map();
  let inWork = 0;
  for (const m of filled) {
    const t = m * 60000 + KST;
    const d = new Date(t);
    const day = d.toISOString().slice(0, 10);
    byDay.set(day, (byDay.get(day) || 0) + 1);
    const h = d.getUTCHours();
    if (h >= 10 && h < 19) inWork++;
  }
  const hours = [...byDay.values()].map(v => v / 60);
  console.log(
    `${String(G).padStart(2)}   | ${String(byDay.size).padStart(3)}   | ${q(hours, .25).toFixed(2)}  | ${q(hours, .5).toFixed(2)} | ${q(hours, .8).toFixed(2)} | ${q(hours, .95).toFixed(2)} | ${Math.max(...hours).toFixed(2)} | ${(filled.size / 60).toFixed(0)} | ${(inWork / filled.size * 100).toFixed(0)}%`
  );
}

// --- 3. 요일/시간대 분포 (G=15 기준) ---
const G = 15;
const filled = fill(wallSorted, G);
const byHour = new Array(24).fill(0), byDow = new Array(7).fill(0);
const byDay = new Map();
for (const m of filled) {
  const d = new Date(m * 60000 + KST);
  byHour[d.getUTCHours()]++; byDow[d.getUTCDay()]++;
  const day = d.toISOString().slice(0, 10);
  byDay.set(day, (byDay.get(day) || 0) + 1);
}
console.log(`\n=== 시간대 분포 (G=${G}, KST 시별 시간) ===`);
console.log(byHour.map((c, h) => `${String(h).padStart(2, '0')}=${(c / 60).toFixed(1)}`).join(' '));
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
console.log(`\n요일별 총시간: ${byDow.map((c, i) => `${DOW[i]}=${(c / 60).toFixed(0)}`).join(' ')}`);

const days = [...byDay.entries()].sort();
console.log(`\n=== 활동일 ${days.length}일 (${days[0][0]} ~ ${days[days.length - 1][0]}) ===`);
const hrs = days.map(([, v]) => v / 60);
console.log(`하루 활동시간: p25=${q(hrs, .25).toFixed(2)}h p50=${q(hrs, .5).toFixed(2)}h p80=${q(hrs, .8).toFixed(2)}h p95=${q(hrs, .95).toFixed(2)}h max=${Math.max(...hrs).toFixed(2)}h`);
console.log(`4시간 이상인 날: ${hrs.filter(h => h >= 4).length}일 / 2시간 이상: ${hrs.filter(h => h >= 2).length}일 / 1시간 미만: ${hrs.filter(h => h < 1).length}일`);
console.log('\n상위 12일:');
console.log(days.slice().sort((a, b) => b[1] - a[1]).slice(0, 12).map(([d, v]) => `  ${d} ${(v / 60).toFixed(1)}h`).join('\n'));
