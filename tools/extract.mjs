// 947MB 의 세션 기록을 스트리밍으로 훑어, (세션 × 브랜치) 별 활동 분(minute) 집합만 남긴다.
// 원문 내용은 절대 밖으로 내보내지 않는다 — 타임스탬프와 브랜치명만 쓴다.
import { createReadStream, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';

// 사용법: node extract.mjs <out.json> [프로젝트디렉터리_필터] [.claude/projects 경로]
const ROOT = process.argv[4] || (process.env.USERPROFILE || process.env.HOME) + '/.claude/projects';
const OUT = process.argv[2];
const FILTER = (process.argv[3] || '').toLowerCase();
if (!OUT) { console.error('usage: node extract.mjs <out.json> [dir-filter] [projects-root]'); process.exit(1); }

const dirs = readdirSync(ROOT).filter(d => !FILTER || d.toLowerCase().includes(FILTER));
const files = [];
for (const d of dirs) {
  const p = join(ROOT, d);
  try {
    for (const f of readdirSync(p)) if (f.endsWith('.jsonl')) files.push({ dir: d, file: f, path: join(p, f), size: statSync(join(p, f)).size });
  } catch {}
}
process.stderr.write(`files=${files.length} totalMB=${Math.round(files.reduce((s, f) => s + f.size, 0) / 1048576)}\n`);

const sessions = [];
let done = 0;

for (const f of files) {
  // (branch -> Set<minuteEpoch>), plus counts
  const byBranch = new Map();
  let lines = 0, parsed = 0, noBranch = 0, userMsgs = 0;
  let minTs = Infinity, maxTs = -Infinity;

  const rl = createInterface({ input: createReadStream(f.path, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line) continue;
    lines++;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    parsed++;
    const t = o.timestamp ? Date.parse(o.timestamp) : NaN;
    if (!Number.isFinite(t)) continue;
    if (t < minTs) minTs = t;
    if (t > maxTs) maxTs = t;
    if (o.type === 'user') userMsgs++;
    const br = o.gitBranch || null;
    if (!br) { noBranch++; continue; }
    const key = br;
    let set = byBranch.get(key);
    if (!set) { set = { mins: new Set(), n: 0, cwds: new Set() }; byBranch.set(key, set); }
    set.mins.add(Math.floor(t / 60000));
    set.n++;
    if (o.cwd) set.cwds.add(o.cwd);
  }

  sessions.push({
    dir: f.dir,
    session: f.file.replace(/\.jsonl$/, ''),
    sizeMB: +(f.size / 1048576).toFixed(2),
    lines, parsed, noBranch, userMsgs,
    start: Number.isFinite(minTs) ? new Date(minTs).toISOString() : null,
    end: Number.isFinite(maxTs) ? new Date(maxTs).toISOString() : null,
    branches: [...byBranch.entries()].map(([br, v]) => ({
      branch: br,
      records: v.n,
      minutes: [...v.mins].sort((a, b) => a - b),
      cwds: [...v.cwds],
    })),
  });

  done++;
  if (done % 25 === 0) process.stderr.write(`  ${done}/${files.length}\n`);
}

writeFileSync(OUT, JSON.stringify(sessions));
process.stderr.write(`wrote ${sessions.length} sessions -> ${OUT}\n`);
