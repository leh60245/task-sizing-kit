// 하루 용량 중 "PR 로 떨어지는 몫" = 계획에 실제로 쓸 수 있는 용량
import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const P = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const KST = 9 * 3600e3, G = 15;

// 세션 ID 중복 제거
const bySession = new Map();
for (const s of S) {
  let e = bySession.get(s.session); if (!e) { e = new Map(); bySession.set(s.session, e); }
  for (const b of s.branches) {
    let set = e.get(b.branch); if (!set) { set = new Set(); e.set(b.branch, set); }
    for (const m of b.minutes) set.add(m);
  }
}
const branchMin = new Map();
for (const [, brs] of bySession) for (const [br, mins] of brs) {
  let set = branchMin.get(br); if (!set) { set = new Set(); branchMin.set(br, set); }
  for (const m of mins) set.add(m);
}

const fill = (arr, g) => { const o = new Set(); for (let i = 0; i < arr.length; i++) { o.add(arr[i]); if (i + 1 < arr.length) { const d = arr[i + 1] - arr[i]; if (d > 1 && d <= g) for (let k = 1; k < d; k++) o.add(arr[i] + k); } } return o; };

const workBranches = new Set(P.filter(r => !r.excl).map(r => r.branch));
const exclBranches = new Set(P.filter(r => r.excl).map(r => r.branch));

// 분류: 작업PR 브랜치 / 제외PR 브랜치 / develop·HEAD·main / 기타(PR 없는 브랜치)
const cls = br => ['develop', 'HEAD', 'main'].includes(br) ? '공유' : workBranches.has(br) ? '작업PR' : exclBranches.has(br) ? '제외PR' : '미매칭';

const dayBuckets = new Map();  // day -> {작업PR, 제외PR, 공유, 미매칭}  (분, 균등분할)
const perMinute = new Map();   // minute -> [branch...]
for (const [br, mins] of branchMin) {
  const f = fill([...mins].sort((a, b) => a - b), G);
  for (const m of f) { let a = perMinute.get(m); if (!a) { a = []; perMinute.set(m, a); } a.push(br); }
}
for (const [m, brs] of perMinute) {
  const day = new Date(m * 60000 + KST).toISOString().slice(0, 10);
  let d = dayBuckets.get(day); if (!d) { d = { '작업PR': 0, '제외PR': 0, '공유': 0, '미매칭': 0 }; dayBuckets.set(day, d); }
  const share = 1 / brs.length;                 // 균등분할
  for (const br of brs) d[cls(br)] += share;
}

const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const days = [...dayBuckets.entries()].sort();
const tot = { '작업PR': 0, '제외PR': 0, '공유': 0, '미매칭': 0 };
for (const [, d] of days) for (const k in tot) tot[k] += d[k];
const grand = Object.values(tot).reduce((a, b) => a + b, 0);

console.log(`=== 활동 시간 배분 (G=${G}, 균등분할, 활동일 ${days.length}일) ===`);
for (const k of ['작업PR', '제외PR', '공유', '미매칭'])
  console.log(`  ${k.padEnd(6)} ${(tot[k] / 60).toFixed(1)}h  (${(tot[k] / grand * 100).toFixed(0)}%)`);
console.log(`  합계     ${(grand / 60).toFixed(1)}h`);

const workHrs = days.map(([, d]) => d['작업PR'] / 60);
const allHrs = days.map(([, d]) => Object.values(d).reduce((a, b) => a + b, 0) / 60);
console.log(`\n=== 하루 용량 ===`);
console.log(`전체 활동   p25=${q(allHrs, .25).toFixed(2)}h  p50=${q(allHrs, .5).toFixed(2)}h  p80=${q(allHrs, .8).toFixed(2)}h  max=${Math.max(...allHrs).toFixed(2)}h`);
console.log(`작업PR 몫   p25=${q(workHrs, .25).toFixed(2)}h  p50=${q(workHrs, .5).toFixed(2)}h  p80=${q(workHrs, .8).toFixed(2)}h  max=${Math.max(...workHrs).toFixed(2)}h`);
console.log(`작업PR 비중 중앙값 ${(q(days.map(([, d]) => d['작업PR'] / Object.values(d).reduce((a, b) => a + b, 0)), .5) * 100).toFixed(0)}%`);

// 최근 4주만 (워크플로 안정기)
const recent = days.filter(([d]) => d >= '2026-07-28');
const rw = recent.map(([, d]) => d['작업PR'] / 60), ra = recent.map(([, d]) => Object.values(d).reduce((a, b) => a + b, 0) / 60);
console.log(`\n=== 최근 구간만 (2026-07-28 이후, ${recent.length}일) ===`);
console.log(`전체 활동   p25=${q(ra, .25).toFixed(2)}h  p50=${q(ra, .5).toFixed(2)}h  p80=${q(ra, .8).toFixed(2)}h`);
console.log(`작업PR 몫   p25=${q(rw, .25).toFixed(2)}h  p50=${q(rw, .5).toFixed(2)}h  p80=${q(rw, .8).toFixed(2)}h`);

// 하루에 머지된 작업 PR 수
const prPerDay = new Map();
for (const r of P) if (!r.excl && r.mergedAt) {
  const day = new Date(Date.parse(r.mergedAt) + KST).toISOString().slice(0, 10);
  prPerDay.set(day, (prPerDay.get(day) || 0) + 1);
}
const counts = [...prPerDay.values()];
console.log(`\n=== 하루 머지 작업 PR 수 (${prPerDay.size}일) ===`);
console.log(`p25=${q(counts, .25)}  p50=${q(counts, .5)}  p80=${q(counts, .8)}  max=${Math.max(...counts)}  평균=${(counts.reduce((a, b) => a + b, 0) / counts.length).toFixed(1)}`);
