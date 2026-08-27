import { readFileSync } from 'node:fs';
const prs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const H = 3600e3;

const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const hist = (arr, label) => console.log(`${label}  n=${arr.length} p25=${q(arr, .25).toFixed(2)} p50=${q(arr, .5).toFixed(2)} p80=${q(arr, .8).toFixed(2)} p95=${q(arr, .95).toFixed(2)} max=${Math.max(...arr).toFixed(1)}`);

const enrich = p => {
  const ts = p.commits.nodes.map(c => new Date(c.commit.committedDate).getTime()).sort((a, b) => a - b);
  return { ...p, first: ts[0], last: ts[ts.length - 1], created: new Date(p.createdAt).getTime(), merged: new Date(p.mergedAt).getTime() };
};
const all = prs.map(enrich);

// --- work PRs only: base=develop, exclude promote/release/revert ---
const isPromo = p => ['develop', 'main'].includes(p.headRefName) || /^(promote|release)\b/i.test(p.title) || /^(Promote|Release|Develop|Merge)\b/.test(p.title);
const isRevert = p => /^Revert/i.test(p.title);
const work = all.filter(p => p.baseRefName === 'develop' && !isPromo(p) && !isRevert(p)).sort((a, b) => a.first - b.first);
console.log(`작업 PR (base=develop, 승격/revert 제외): ${work.length} / ${all.length}`);
console.log(`  base=main 제외분: ${all.filter(p => p.baseRefName === 'main').length}`);

// --- 병행 여부: PR 활성 구간(first commit -> merged) 겹침 ---
let overlap = 0;
for (let i = 1; i < work.length; i++) if (work[i].first < work[i - 1].merged) overlap++;
console.log(`\n=== 병행 ===`);
console.log(`직전 PR 이 아직 안 닫혔는데 시작된 PR: ${overlap} / ${work.length - 1} (${(overlap / (work.length - 1) * 100).toFixed(0)}%)`);

// --- 간격: 직전 PR merged -> 이번 PR first commit ---
const KST = 9 * H;
const gaps = [];
for (let i = 1; i < work.length; i++) {
  const g = (work[i].first - work[i - 1].merged) / H;
  if (g < 0) continue;
  const d = new Date(work[i - 1].merged + KST);
  gaps.push({ pr: work[i].number, gap: g, prevMergeHourKST: d.getUTCHours(), prevMergeDow: d.getUTCDay(), title: work[i].title, adds: work[i].additions, dels: work[i].deletions, files: work[i].changedFiles });
}
console.log(`\n=== 간격 (직전 머지 -> 이번 첫 커밋), 음수 제외 후 ${gaps.length}건 ===`);
hist(gaps.map(g => g.gap), '전체');
const same = gaps.filter(g => g.gap <= 8);
console.log(`8시간 이하(같은 작업일로 추정): ${same.length} (${(same.length / gaps.length * 100).toFixed(0)}%)`);
hist(same.map(g => g.gap), '  8h 이하만');
console.log(`8시간 초과(밤/주말/공백 포함): ${gaps.length - same.length}`);

// --- 시간대 분포 (KST) ---
console.log('\n=== 머지 시각 분포 (KST 시) ===');
const byHour = new Array(24).fill(0);
for (const p of work) byHour[new Date(p.merged + KST).getUTCHours()]++;
console.log(byHour.map((c, h) => `${String(h).padStart(2, '0')}:${c}`).join(' '));

// --- 규모 vs 간격 상관 ---
console.log('\n=== 변경 규모 대 간격(8h 이하) ===');
const buckets = [[0, 20], [20, 100], [100, 500], [500, 2000], [2000, 1e9]];
for (const [lo, hi] of buckets) {
  const s = same.filter(g => (g.adds + g.dels) >= lo && (g.adds + g.dels) < hi);
  if (s.length) console.log(`  ${lo}-${hi === 1e9 ? '∞' : hi}줄  n=${s.length}  간격 p50=${q(s.map(x => x.gap), .5).toFixed(2)}h  p80=${q(s.map(x => x.gap), .8).toFixed(2)}h`);
}

// --- 변경 규모 분포 ---
console.log('\n=== 변경 규모 분포 (작업 PR) ===');
hist(work.map(p => p.additions + p.deletions), '추가+삭제 줄');
hist(work.map(p => p.changedFiles), '변경 파일 수');
