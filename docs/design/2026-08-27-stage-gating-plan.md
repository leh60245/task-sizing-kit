# 단계 게이트 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 작업 사이징 체계의 중층(단계)을 "명세부 세분 + 게이트"로 개정해 문서 4곳·원장 1곳에 반영한다.

**Architecture:** 코드가 아니라 방법 문서·스킬·GitHub Project 필드를 고치는 작업이다. 일반 규칙은 `method.md`, 프로젝트 구체값은 `baseline-my-career-ai.md`, 30초 의식은 `SKILL.md`, 계측은 Project #7, 지식 계층 지도는 my-career-ai `knowledge-layers.md` 가 소유한다 — 같은 사실을 두 곳에 완본으로 적지 않는다.

**Tech Stack:** Markdown · `gh project` CLI (`C:\Program Files\GitHub CLI\gh.exe`, PATH 밖) · git (my-career-ai 쪽은 워크트리 필수)

**Spec:** [`docs/design/2026-08-27-stage-gating-design.md`](2026-08-27-stage-gating-design.md)

## Global Constraints

- 화자 표기는 🧑 / 🧑! / 무표시 (spec §5). 라운드 폴더 안에서도 같다.
- PRD 크기 문턱 **3일 이상 / 조각 15개 이상** 은 임시값 — 문서에 반드시 ⚠️ 임시값 표시와 "4주 계측 뒤 보정" 을 함께 적는다 (spec §3).
- 원장 `단계` 필드 값은 굵게 4개 **명세 / 구현 / 검증 / 마무리** 뿐이다 (spec §6). 세분 단계를 값으로 넣지 않는다.
- 라운드 폴더 경로 `docs/superpowers/rounds/<라운드슬러그>/` 는 baseline 이 소유하고, method.md 에는 경로를 적지 않는다 (spec §5 "경로는 프로젝트 baseline 이 소유").
- 사전 산출물은 구현 후 갱신하지 않는다 (spec §4). 이 문장을 규칙으로 적는 곳은 method.md §1-3 과 §6 뿐이다.
- 모든 마크다운 편집은 Edit 도구로 한다 — PowerShell 라운드트립은 한글을 깨뜨린다.
- my-career-ai 레포 편집(Task 5)은 워크트리 안에서만 한다. 공유 체크아웃은 `develop` 에 주차.
- 커밋 메시지는 영어, PR 본문은 한국어 4절 구조(무엇을 · 왜 · 함께 고친 문서 · 검증).

---

## 파일 지도

| 파일 | 책임 | 작업 |
|---|---|---|
| task-sizing-kit `docs/method.md` §1·§6·§8 | 일반 규칙 (다음 프로젝트로 복사) | Task 1 |
| task-sizing-kit `docs/baseline-my-career-ai.md` §7·§9 | 이 프로젝트의 트리거 구체값·문턱값·경로 | Task 2 |
| `~/.claude/skills/task-sizing/SKILL.md` | 라운드 시작 의식 출력·라운드 폴더 생성·원장 필드 | Task 3 |
| GitHub Project #7 | `단계` 단일 선택 필드 | Task 4 |
| my-career-ai `docs/reference/operations/knowledge-layers.md` §2-2 | 라운드 폴더가 일기 자리라는 사실 | Task 5 |
| my-career-ai `worklog/_retrospective.md` (로컬·git 미추적) | 8/6 회고의 부분 개정 포인터 | Task 6 |

---

### Task 1: method.md §1 개정 — 단계 게이트와 라운드 폴더 (일반편)

**Files:**
- Modify: `C:\Users\hypercurve_leh\Projects\task-sizing-kit\docs\method.md` §1 (현재 24-54줄), §6 (185-195줄), §8 "들고 가는 것 / 두고 가는 것" (214-226줄)

**Interfaces:**
- Produces: 절 이름 `§1-2 단계 게이트`, `§1-3 라운드 폴더` — Task 2·3·5 가 이 절 번호로 링크한다.

- [ ] **Step 1: §1 의 3층 표에서 중층 행을 바꾼다**

현재 행:

```markdown
| **중 — 단계** | 명세 → 구현 → 검증 → 마무리 | **조립을 돕는 층.** 라운드가 몇 조각인지 세게 해 준다 |
```

바꿀 행:

```markdown
| **중 — 단계** | 명세부(게이트로 켜짐) → 구현 → 검증 → 마무리 | **조립을 돕는 층.** 라운드가 몇 조각인지 세게 해 준다. 어느 단계가 켜지는지는 §1-2 |
```

- [ ] **Step 2: "### 추정은 2단으로 갈린다" 절과 "### 라운드 경계 긋기" 절 사이에 두 절을 삽입한다**

삽입할 내용 전문:

````markdown
### 1-2. 단계 게이트 — 어느 단계가 켜지는가

정할 것은 단계 목록이 아니라 **어느 조건에서 어느 단계가 켜지는가**다.
단계를 늘리면 "다 작성하느라 느려짐"으로 되돌아간다 — 게이트가 그것을 막는다.
근거: [단계 게이트 설계](design/2026-08-27-stage-gating-design.md).

| 단계 | 게이트 | 산출물 · 상한 |
|---|---|---|
| 논의 | **항상** | 논의 전문 (라운드 폴더에 동결, §1-3) |
| 정의 | **항상** | 몇 줄: 하는 것 · ⛔하지 않는 것 · **인수 조건 3-5줄**. 한 화면 이내 |
| PRD | **크기** (아래) | 문제·목표·기능 목록·하지 않는 것·성공 지표. 2쪽 이내 |
| 와이어프레임 | 트리거: 화면 신설 또는 기존 화면의 구조 변경 | 목업. 위젯 수준(문구·색·단일 컴포넌트 교체)은 제외 |
| API 명세 | 트리거: 새 엔드포인트, 또는 프론트·백 병행 계약 변경 | 계약 표만 (엔드포인트·메서드·핵심 필드·오류) |
| 부분 ERD | 트리거: 스키마가 바뀌는 자리를 연다 (§2 의 첫 빈칸과 같은 판정) | 바뀌는 테이블만 |
| 상태 조합 표 | 트리거: 계정 경계 통과·사용자 보유 상태 읽기/쓰기 | 프로젝트의 기존 양식 그대로 |
| 시퀀스 다이어그램 | 트리거: 참여자 3자 이상 또는 비동기 상태 전이 | 다이어그램 하나 |
| 구현 | 항상 | 코드+테스트. TDD 는 문서가 아니라 여기 내장된 실천 |
| 검증 | 항상 | **정의의 인수 조건을 대조**한다 |
| 마무리 | 항상 | 현행 권위본 갱신 · 원장 종료 기록 |

**항상 켜지는 것은 논의와 몇 줄짜리 정의뿐이다.** 나머지는 전부 게이트 뒤에 있고 상한이 있다.

**PRD 는 사용자가 확정한다.** 라운드 선언 시 기본값을 제안한다 — 새 영역(도메인·서비스 영역)이
생기거나 거친 추정이 크기 문턱(값은 `baseline-<프로젝트>.md` 가 소유)을 넘으면 "켬"을 제안.
**한 방향 래칫**: 논의·정의를 진행하다 트리거가 새로 보이면 라운드 중간에도 켠다. 내리지는 않는다.
래칫이 있어서 착수 시점에 못 맞혀도 명세화가 진행되며 저절로 교정된다.

**시퀀스 참여자 세는 법** — 독립 실행 주체 단위다.

| 센다 | 안 센다 |
|---|---|
| 브라우저(프론트 포함 하나) · 서버 · 외부 서비스 각각 · 비동기 워커/스케줄러 | DB (서버의 일부) · 프론트 내부 컴포넌트 |

사람은 기본적으로 브라우저에 합치되, **흐름 중간에 사람의 행동이 있어야 진행될 때만** 분리한다
(결제창 인증·소셜 로그인 동의 등 — 그 시점이 곧 이탈·중복 클릭의 함정 자리다).

### 1-3. 라운드 폴더 — 동결 일기 + 살아 있는 권위 파일 하나

사전 산출물과 논의 전문은 라운드 폴더에 남긴다. 경로는 `baseline-<프로젝트>.md` 가 소유한다.

```text
<라운드 폴더>/
  ROUND.md          ← 유일하게 계속 갱신되는 권위 파일. 한 화면 이내
  01-discussion.md  ← 논의 전문 (동결, append-only)
  02-definition.md
  03-prd.md ...     ← 켜진 단계만 번호 순으로. 파일당 산출물 하나
```

`ROUND.md` 의 내용은 넷뿐이다: 목표 한 줄 · 게이트 판정 결과(무엇이 왜 켜졌나) ·
결정 목록(화자 표기) · 산출물 링크와 진행 상태.

⛔ **사전 산출물을 구현 후 갱신하지 마라.** 현행의 완본은 코드와 역명세가 소유한다. 갱신하면
두 번째 완본이 되고, 병행 유지되는 디자인 정본은 드리프트로 폐기된 전례가 있다.
구현 중 사전 산출물과 다른 구조 결정이 나면 **그 결정 한 줄을 `ROUND.md` 결정 목록에 남긴다.**

**화자 표기** — 🧑 사용자가 정했다 / 🧑! 사용자가 정했고 Claude 추천과 달랐다 / 무표시 Claude 의 관례.
"왜"를 서술하는 문장에는 표기를 의무로 한다 — 해석은 사실이 아니어서 가장 위험한 문장이다.

````

- [ ] **Step 3: §6 "하지 말 것" 목록 끝에 한 줄을 추가한다**

```markdown
- **사전 산출물을 구현 후 갱신하지 마라.** 두 번째 완본이 된다 — 규칙은 §1-3
```

- [ ] **Step 4: §8 이식 절차의 두 목록에 각각 한 줄을 추가한다**

"들고 가는 것" 목록 끝:

```markdown
- **단계 게이트 표(§1-2)와 라운드 폴더 구조(§1-3)** — 조건은 일반형이라 그대로 옮긴다
```

"두고 가는 것" 목록 끝:

```markdown
- PRD 크기 문턱값과 라운드 폴더 경로 (baseline 소유)
```

- [ ] **Step 5: 검증**

Run (Git Bash):
```bash
cd /c/Users/hypercurve_leh/Projects/task-sizing-kit && grep -c "^### 1-2\. 단계 게이트" docs/method.md && grep -c "^### 1-3\. 라운드 폴더" docs/method.md && grep -c "docs/superpowers/rounds" docs/method.md
```
Expected: `1`, `1`, `0` (경로가 일반편에 없어야 한다)

- [ ] **Step 6: Commit**

```bash
cd /c/Users/hypercurve_leh/Projects/task-sizing-kit && git add docs/method.md && git commit -m "docs(method): subdivide spec phase with stage gates and round folder (§1-2, §1-3)"
```

---

### Task 2: baseline-my-career-ai.md §7 개정 — 이 프로젝트의 트리거·문턱값·경로

**Files:**
- Modify: `C:\Users\hypercurve_leh\Projects\task-sizing-kit\docs\baseline-my-career-ai.md` §7 (현재 163-172줄), §9 갱신 이력 (182-186줄)

**Interfaces:**
- Consumes: Task 1 의 절 번호 `§1-2`, `§1-3`
- Produces: 라운드 폴더 경로 `docs/superpowers/rounds/<라운드슬러그>/`, PRD 임시 문턱 — Task 3 SKILL.md 가 이 값을 읽는다

- [ ] **Step 1: §7 표의 중층 행을 바꾼다**

현재:

```markdown
| **중 — 단계** | 명세 1-2건 → 백엔드 N건 → 프론트 M건 → 마무리 1-2건 |
```

바꿀 행:

```markdown
| **중 — 단계** | 명세부(§7-1 게이트) → 구현 N건 → 검증 → 마무리 1-2건. 명세부는 원장에 `단계=명세` 항목 **1건**으로 시간을 남긴다 |
```

- [ ] **Step 2: §7 의 "⚠️ 라운드는 하루를 독차지하지 않는다" 문단 뒤, §8 앞에 절을 삽입한다**

````markdown
### 7-1. 단계 게이트 — 이 프로젝트의 트리거 ([method §1-2](method.md) 의 구체값)

| 단계 | 이 프로젝트에서 켜지는 조건 |
|---|---|
| 와이어프레임 | `frontend/src/pages/`·`layouts/` 에 새 파일이 생기거나 기존 화면의 배치·플로우가 바뀐다. 위젯 수준(문구·색·단일 컴포넌트)은 제외 |
| API 명세 | 도메인 `router.py`/`schemas.py` 에 새 엔드포인트, 또는 프론트·백을 같은 라운드에서 함께 바꾸는 계약 |
| 부분 ERD | **Q1 과 같은 판정** — 마이그레이션 디렉터리에 파일이 생기거나 `models.py` 를 연다 |
| 상태 조합 표 | Q2 폴더(`auth`·`user_profile`·`identity_verification`·`payments`) 중 계정 경계나 보유 상태를 읽고 쓴다 — 양식은 `docs/reference/operations/state-combination-matrix.md`(ADR-021) 이 소유 |
| 시퀀스 다이어그램 | PG 3사 · 다날 · OAuth · AI 게이트웨이(BackgroundTask+폴링) · 스케줄러 중 하나가 참여한다 |
| PRD | 기본값 제안 = `backend/app/domains/` 에 새 도메인이 생기거나, 거친 추정 **3일 이상 / 조각 15개 이상** |

⚠️ **PRD 문턱값 3일/15조각은 임시값이다.** 라운드 실측 표본이 1건(4일/24 PR)뿐이라 기준선이 없다.
2026-09-24 경(4주 계측 뒤) 원장의 `단계=명세` 항목으로 보정한다.

**라운드 폴더**: `docs/superpowers/rounds/<라운드슬러그>/` (git 추적 — worklog/ 는 미추적이라 판단 근거가 남지 않는다).
와이어프레임은 신규 라운드부터 이 폴더에 둔다. 기존 `docs/superpowers/specs/*-wireframe.html` 은 이동하지 않는다.

````

- [ ] **Step 3: §9 갱신 이력 표에 행을 추가한다**

```markdown
| 2026-08-27 | 단계 게이트 도입 — §7 개정, §7-1 신설. 근거: [stage-gating-design](design/2026-08-27-stage-gating-design.md) |
```

- [ ] **Step 4: 검증**

```bash
cd /c/Users/hypercurve_leh/Projects/task-sizing-kit && grep -c "^### 7-1\." docs/baseline-my-career-ai.md && grep -c "임시값" docs/baseline-my-career-ai.md && grep -c "docs/superpowers/rounds" docs/baseline-my-career-ai.md
```
Expected: `1`, `1` 이상, `1`

- [ ] **Step 5: Commit**

```bash
cd /c/Users/hypercurve_leh/Projects/task-sizing-kit && git add docs/baseline-my-career-ai.md && git commit -m "docs(baseline): add project-specific stage triggers, PRD threshold, round folder path (§7-1)"
```

---

### Task 3: SKILL.md — 라운드 시작 의식에 단계 블록·라운드 폴더·원장 필드 추가

**Files:**
- Modify: `C:\Users\hypercurve_leh\.claude\skills\task-sizing\SKILL.md` — ② 절 (53-82줄), 원장 기록 절 (108-137줄), ⛔ 하지 말 것 (146-155줄)

**Interfaces:**
- Consumes: Task 2 의 경로·문턱값 (SKILL 은 값을 복사하지 않고 baseline §7-1 을 가리킨다), Task 4 의 `단계` 필드

- [ ] **Step 1: ② 출력 예시에 두 줄을 추가한다**

현재 예시의 `집중도` 줄 다음에 삽입:

```text
단계          논의·정의 (항상) · 와이어프레임 (새 화면) · 부분 ERD (Q1)
PRD           켬 제안 (새 도메인 신설) — 확정해 주세요
```

그리고 `브랜치는 authoring/* 로 짓겠습니다.` 줄 다음에 삽입:

```text
라운드 폴더 docs/superpowers/rounds/authoring/ 을 만들었습니다 (ROUND.md · 01-discussion.md).
```

- [ ] **Step 2: ② 의 "세 줄을 빠뜨리지 마라" 목록 뒤, "착수 시점에 못 맞히는 것은 정상이다" 문단 앞에 절을 삽입한다**

````markdown
**단계 줄과 라운드 폴더 — 이것도 빠뜨리지 마라.**

- **트리거 단계는 자동으로 켜고 근거를 괄호에 병기한다** (와이어프레임·API·부분 ERD·상태 조합 표·시퀀스).
  조건은 수치편 §7-1 이 소유한다 — 여기 적어 두지 않는다.
- **PRD 만 사용자가 확정한다.** 기본값(새 도메인 신설 / 크기 문턱 — 값은 수치편 §7-1)을 제안하고 "확정해 주세요"로 끝낸다.
- **한 방향 래칫**: 논의·정의를 진행하다 트리거가 새로 보이면 그 자리에서 켠다고 말하고 ROUND.md 에 적는다. 내리지는 않는다.
- **라운드 폴더를 만든다** (경로는 수치편 §7-1). `ROUND.md` 는 아래 틀 그대로, `01-discussion.md` 에는 논의 전문을
  화자 표기(🧑 / 🧑! / 무표시)로 이어 붙인다 — append-only, 구현 후 고치지 않는다.
- **원장에 `층=작업 · 단계=명세` 항목을 하나 만든다** (시작 시각 기입). 첫 구현 브랜치를 만들 때 그 항목을 닫는다(종료·실제분).
  이 항목이 "게이트가 우리를 다시 느리게 만들었나"를 4주 뒤 판정하는 유일한 근거다.

`ROUND.md` 틀:

```markdown
# 라운드 <슬러그>

**목표**: <한 줄>

## 게이트
- 논의·정의: 항상
- <단계>: 켬 (<근거>) / 안 켬
- PRD: 🧑 켬/안 켬 (<근거>)

## 결정
- 🧑 <결정> (<날짜>)

## 산출물
| 파일 | 상태 |
|---|---|
| 01-discussion.md | 진행 중 |
```

````

- [ ] **Step 3: 원장 기록 절의 필드 표에 행을 추가하고 개수를 고친다**

`Project #7 필드 10종:` → `Project #7 필드 11종:`

표의 `층` 행 다음에 삽입:

```markdown
| `단계` | 명세 / 구현 / 검증 / 마무리 | 착수 — 라운드 선언 시 `명세` 항목 1건, 이후 PR 마다 하나 |
```

- [ ] **Step 4: ⛔ 하지 말 것 목록 끝에 한 줄을 추가한다**

```markdown
- **사전 산출물(정의·와이어프레임·계약 표)을 구현 후 갱신하지 마라.** 달라진 결정은 ROUND.md 에 한 줄로
```

- [ ] **Step 5: 검증**

```bash
grep -c "단계          논의·정의" /c/Users/hypercurve_leh/.claude/skills/task-sizing/SKILL.md && grep -c "필드 11종" /c/Users/hypercurve_leh/.claude/skills/task-sizing/SKILL.md && grep -c '| `단계` |' /c/Users/hypercurve_leh/.claude/skills/task-sizing/SKILL.md && grep -c "3일" /c/Users/hypercurve_leh/.claude/skills/task-sizing/SKILL.md
```
Expected: `1`, `1`, `1`, `0` (문턱값이 SKILL 에 복사되지 않아야 한다)

- [ ] **Step 6: Commit (git 저장소일 때만)**

```bash
cd /c/Users/hypercurve_leh/.claude && git rev-parse --is-inside-work-tree 2>/dev/null && git add skills/task-sizing/SKILL.md && git commit -m "skill(task-sizing): add stage gate block, round folder, and 단계 ledger field" || echo "not a git repo — skip"
```

---

### Task 4: Project #7 에 `단계` 단일 선택 필드 신설

**Files:** 없음 (GitHub Project 상태 변경)

**Interfaces:**
- Produces: 필드 `단계` (SINGLE_SELECT: 명세 / 구현 / 검증 / 마무리) — Task 3 의 원장 절이 이 이름을 쓴다

- [ ] **Step 1: 필드가 아직 없는지 확인한다**

```bash
"/c/Program Files/GitHub CLI/gh.exe" project field-list 7 --owner leh60245 | grep -c "^단계"
```
Expected: `0`

- [ ] **Step 2: 필드를 만든다** (Git Bash 에서 — PowerShell 은 한글 인자를 깨뜨린다)

```bash
"/c/Program Files/GitHub CLI/gh.exe" project field-create 7 --owner leh60245 --name "단계" --data-type SINGLE_SELECT --single-select-options "명세,구현,검증,마무리"
```

- [ ] **Step 3: 검증**

```bash
"/c/Program Files/GitHub CLI/gh.exe" project field-list 7 --owner leh60245 --format json | grep -o '"name":"단계"[^}]*' 
```
Expected: `단계` 필드가 `ProjectV2SingleSelectField` 로 있고 options 에 명세·구현·검증·마무리 넷이 보인다. 필드 ID 는 문서에 적지 않는다 (SKILL.md 규칙).

---

### Task 5: my-career-ai knowledge-layers.md §2-2 — 라운드 폴더를 일기 자리에 등재

**Files:**
- Modify: `docs/reference/operations/knowledge-layers.md` §2-2 표 (현재 41-45줄)

**Interfaces:**
- Consumes: Task 1 절 번호 `§1-3`, Task 2 경로

- [ ] **Step 1: 공유 체크아웃을 확인하고 최신화한다**

```bash
cd /c/Users/hypercurve_leh/Projects/my-career-ai && git branch --show-current && git status --short | head
```
Expected: `develop`. 미커밋 변경이 knowledge-layers.md 에 없으면 다음으로:

```bash
cd /c/Users/hypercurve_leh/Projects/my-career-ai && git pull --ff-only origin develop
```

- [ ] **Step 2: 워크트리에 들어간다**

`EnterWorktree` (이름 `docs-round-folder-layer`). 이후 모든 편집은 워크트리 경로에서.

- [ ] **Step 3: §2-2 표 끝에 행을 추가한다**

`| 그날그날 **진행 기록** | `docs/progress/` |` 행 다음:

```markdown
| **라운드의 사전 산출물·논의 전문** — 정의·PRD·와이어프레임·계약 표·부분 ERD | `docs/superpowers/rounds/<라운드슬러그>/` — 동결 일기. **`ROUND.md` 만 갱신**하고 나머지는 구현 후 고치지 않는다. 규칙은 task-sizing-kit `method.md §1-3`, 경로·트리거는 `baseline-my-career-ai.md §7-1` 이 소유 (2026-08-27) |
```

- [ ] **Step 4: 검증**

```bash
grep -c "docs/superpowers/rounds" docs/reference/operations/knowledge-layers.md
```
Expected: `1`

- [ ] **Step 5: Commit · push · PR**

```bash
git add docs/reference/operations/knowledge-layers.md && git commit -m "docs(knowledge-layers): register round folder as a frozen diary location"
git push -u origin HEAD
"/c/Program Files/GitHub CLI/gh.exe" pr create --base develop --title "docs(knowledge-layers): register round folder as a frozen diary location" --body-file <PR본문파일>
```

PR 본문(한국어 4절): ① 무엇을 — 지식 계층표 §2-2 에 라운드 폴더 행 추가 ② 왜 — 단계 게이트 도입(task-sizing-kit 설계 문서 링크)으로 사전 산출물의 자리가 생겼고, 이중 완본 금지와의 관계를 이 문서가 소유하므로 ③ 함께 고친 문서 — task-sizing-kit method.md·baseline·SKILL.md(별도 레포) ④ 검증 — grep 1건.

PR 을 연 뒤 `/codebuild approve-all` 코멘트를 달아야 CI 가 돈다. 머지 후 `ExitWorktree(action: "remove")`.

---

### Task 6: worklog/_retrospective.md 에 부분 개정 포인터를 이어 적는다

**Files:**
- Modify: `worklog/_retrospective.md` (로컬·git 미추적 — 워크트리 불필요, append-only)

- [ ] **Step 1: 파일 끝에 절을 추가한다**

```markdown

---

# 2026-08-27 — 8/6 ①의 부분 개정: 「명세」를 세분하고 게이트로 켠다

8/6 의 「정의 / 명세」 분리는 유지한다. 바뀐 것은 **"명세는 안정된 뒤"** 한 구절이다 —
화면·계약·스키마·상태 조합은 **그 대상이 실재할 때 구현 전에** 전용 산출물이 있어야 결정이 보인다.
🧑 와이어프레임은 실제로 봐야 이해가 갔다.

어느 단계가 어느 조건에서 켜지는지, 그리고 왜 이것이 "다 작성"으로 되돌아가지 않는지는
task-sizing-kit `docs/design/2026-08-27-stage-gating-design.md` 가 소유한다. 여기엔 포인터만.
```

- [ ] **Step 2: 검증**

```bash
tail -12 worklog/_retrospective.md | grep -c "stage-gating-design"
```
Expected: `1`

---

## Self-Review 기록

- **Spec coverage**: §1 표 → Task 1 Step 2 · §2 → Task 6 · §3 PRD 게이트 → Task 1(규칙)+Task 2(문턱값)+Task 3(확정 요청) · §4 세칙 → Task 1(시퀀스 참여자·드리프트)+Task 2(트리거 구체값) · §5 라운드 폴더 → Task 1(구조)+Task 2(경로)+Task 3(생성·ROUND.md 틀)+Task 5(계층 등재) · §6 원장 → Task 3(필드 표·명세 항목 운용)+Task 4(필드 생성) · §7 반영 지점 5곳 → Task 1-5 · §8 회귀 방어 4번 계측 → Task 3 Step 2 의 명세 항목 규칙.
- **Placeholder scan**: 없음. `<PR본문파일>` 은 실행 시 scratchpad 에 만드는 임시 파일이며 내용은 Step 5 에 적혀 있다.
- **일관성**: 절 번호 `§1-2`·`§1-3`·`§7-1`, 필드 이름 `단계`, 값 `명세/구현/검증/마무리`, 경로 `docs/superpowers/rounds/<라운드슬러그>/` 가 Task 간에 같다. 문턱값 3일/15조각은 Task 2 한 곳에만 있고 Task 3 검증이 복사를 막는다.
