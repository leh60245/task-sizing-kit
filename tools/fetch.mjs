import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// 사용법: node fetch.mjs <owner/repo> <out.json>
const GH = process.env.GH_PATH || 'gh';
const [REPO, OUT] = process.argv.slice(2);
if (!REPO || !OUT) { console.error('usage: node fetch.mjs <owner/repo> <out.json>'); process.exit(1); }
const [OWNER, NAME] = REPO.split('/');

const QUERY = `
query($cursor:String){ repository(owner:"${OWNER}",name:"${NAME}"){
 pullRequests(states:MERGED,first:20,orderBy:{field:CREATED_AT,direction:ASC},after:$cursor){
  pageInfo{hasNextPage endCursor}
  nodes{ number title createdAt mergedAt closedAt additions deletions changedFiles headRefName baseRefName
   commits(first:100){ totalCount nodes{ commit{ committedDate authoredDate oid messageHeadline } } }
   files(first:100){ totalCount nodes{ path additions deletions } }
  } } } }`;

const all = [];
let cursor = null;
let page = 0;

while (true) {
  const args = ['api', 'graphql', '-f', `query=${QUERY}`];
  if (cursor) args.push('-f', `cursor=${cursor}`);
  const raw = execFileSync(GH, args, { maxBuffer: 200 * 1024 * 1024, encoding: 'utf8' });
  const d = JSON.parse(raw).data.repository.pullRequests;
  all.push(...d.nodes);
  page++;
  process.stderr.write(`page ${page}: +${d.nodes.length} = ${all.length}\n`);
  if (!d.pageInfo.hasNextPage) break;
  cursor = d.pageInfo.endCursor;
}

writeFileSync(OUT, JSON.stringify(all, null, 1));
process.stderr.write(`wrote ${all.length} PRs to ${OUT}\n`);
