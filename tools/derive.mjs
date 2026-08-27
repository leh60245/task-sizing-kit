// PR 원자료 -> 파생 표. 유형 자동 판정 + 필터 플래그 + 경로 요약.
import { readFileSync, writeFileSync } from 'node:fs';
const prs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3];

const TYPE_MAP = {
  feat: '기능', fix: '수정', hotfix: '수정', docs: '문서',
  chore: '정비', refactor: '정비', test: '정비', ci: '정비', style: '정비', build: '정비', perf: '정비',
};

// 조사·R&D 판정 경로 (my-career-ai 전용)
const RND = [/^pipelines\//, /^docs\/reference\/[^/]*-kit\//, /^docs\/progress\/sprints\/[^/]*\/research\//, /^src\/cover_letter\//];

const prefixOf = t => {
  const m = t.match(/^([a-zA-Z]+)\s*[(:]/);
  return m ? m[1].toLowerCase() : null;
};

const isPromo = p =>
  ['develop', 'main'].includes(p.headRefName) ||
  /^(promote|release)\b/i.test(p.title) ||
  /^(Promote|Release|Develop|Merge)\b/.test(p.title);
const isRevert = p => /^Revert/i.test(p.title);

const rows = prs.map(p => {
  const paths = p.files.nodes.map(f => f.path);
  const pre = prefixOf(p.title);
  const rndShare = paths.length ? paths.filter(x => RND.some(r => r.test(x))).length / paths.length : 0;
  let type = TYPE_MAP[pre] || '(비규격)';
  if (rndShare >= 0.5) type = '조사R&D';

  const ts = p.commits.nodes.map(c => Date.parse(c.commit.committedDate)).sort((a, b) => a - b);
  const topDirs = {};
  for (const x of paths) {
    const k = x.split('/').slice(0, 3).join('/');
    topDirs[k] = (topDirs[k] || 0) + 1;
  }

  return {
    number: p.number,
    title: p.title,
    branch: p.headRefName,
    base: p.baseRefName,
    type, prefix: pre, rndShare: +rndShare.toFixed(2),
    createdAt: p.createdAt, mergedAt: p.mergedAt,
    firstCommit: ts.length ? new Date(ts[0]).toISOString() : null,
    lastCommit: ts.length ? new Date(ts[ts.length - 1]).toISOString() : null,
    commitCount: p.commits.totalCount,
    adds: p.additions, dels: p.deletions, churn: p.additions + p.deletions,
    changedFiles: p.changedFiles,
    filesTruncated: p.files.totalCount > 100,
    topDirs: Object.entries(topDirs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}:${v}`),
    paths: paths.slice(0, 60),
    excl: isPromo(p) ? 'promote' : isRevert(p) ? 'revert' : p.baseRefName === 'main' ? 'to-main' : null,
  };
});

writeFileSync(OUT, JSON.stringify(rows, null, 1));
const work = rows.filter(r => !r.excl);
console.log(`전체 ${rows.length} / 작업 ${work.length} / 제외 ${rows.length - work.length}`);
const byType = {};
for (const r of work) byType[r.type] = (byType[r.type] || 0) + 1;
console.log('유형 분포:', JSON.stringify(byType));
console.log('files 잘림:', work.filter(r => r.filesTruncated).length);
