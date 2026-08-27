import { readFileSync } from 'node:fs';
const prs = JSON.parse(readFileSync(process.argv[2], 'utf8'));

const H = 3600e3;
const hist = (arr, label) => {
  const s = [...arr].sort((a, b) => a - b);
  const q = p => s[Math.min(s.length - 1, Math.floor(s.length * p))];
  console.log(`${label}  n=${s.length}  min=${s[0]} p25=${q(.25)} p50=${q(.5)} p80=${q(.8)} p95=${q(.95)} max=${s[s.length - 1]}`);
};

console.log('=== 기본 형태 ===');
console.log('총', prs.length);
console.log('commits 100건 초과(잘림 의심):', prs.filter(p => p.commits.totalCount > 100).length);
console.log('files 100건 초과(잘림 의심):', prs.filter(p => p.files.totalCount > 100).length);
hist(prs.map(p => p.commits.totalCount), '커밋 수');
const one = prs.filter(p => p.commits.totalCount === 1).length;
console.log(`커밋 1개짜리 PR: ${one} (${(one / prs.length * 100).toFixed(0)}%)`);

console.log('\n=== base 브랜치 ===');
const byBase = {};
for (const p of prs) byBase[p.baseRefName] = (byBase[p.baseRefName] || 0) + 1;
console.log(byBase);

console.log('\n=== 승격/릴리스 후보 ===');
const promo = prs.filter(p =>
  /^(promote|release|hotfix-merge)\b/i.test(p.title) ||
  /^(Promote|Release|Develop|Merge)\b/.test(p.title) ||
  ['develop', 'main'].includes(p.headRefName));
console.log('건수:', promo.length);
console.log(promo.slice(0, 12).map(p => `#${p.number} [${p.headRefName}->${p.baseRefName}] ${p.title.slice(0, 60)}`).join('\n'));

console.log('\n=== revert ===');
const rev = prs.filter(p => /^Revert/i.test(p.title) || /\brevert\b/i.test(p.title.split(':')[0]));
console.log('건수:', rev.length, rev.map(p => '#' + p.number).join(' '));

console.log('\n=== 달력시간 분포 (시간) ===');
hist(prs.map(p => (new Date(p.mergedAt) - new Date(p.createdAt)) / H).map(x => +x.toFixed(2)), '달력(created->merged)');

console.log('\n=== 커밋 스팬 (첫 커밋 -> 마지막 커밋, 시간) ===');
const span = prs.map(p => {
  const ts = p.commits.nodes.map(c => new Date(c.commit.committedDate).getTime()).sort((a, b) => a - b);
  return (ts[ts.length - 1] - ts[0]) / H;
});
hist(span.map(x => +x.toFixed(2)), '커밋 스팬');
console.log('스팬 0인 PR(커밋1개 등):', span.filter(x => x === 0).length);

console.log('\n=== 첫 커밋 -> 머지 (시간) ===');
hist(prs.map(p => {
  const ts = p.commits.nodes.map(c => new Date(c.commit.committedDate).getTime()).sort((a, b) => a - b);
  return +((new Date(p.mergedAt) - ts[0]) / H).toFixed(2);
}), '첫커밋->머지');

console.log('\n=== 제목 접두사 ===');
const pre = {};
for (const p of prs) {
  const m = p.title.match(/^([a-zA-Z]+)([(:]|\s)/);
  const k = m ? m[1].toLowerCase() : '(비규격)';
  pre[k] = (pre[k] || 0) + 1;
}
console.log(Object.entries(pre).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join('  '));

console.log('\n=== 변경 경로 최상위 디렉터리 ===');
const top = {};
for (const p of prs) for (const f of p.files.nodes) {
  const k = f.path.split('/').slice(0, 2).join('/');
  top[k] = (top[k] || 0) + 1;
}
console.log(Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${k}=${v}`).join('\n'));
