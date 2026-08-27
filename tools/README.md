# tools — 측정 스크립트

[findings](../docs/design/2026-08-27-findings.md) 의 수치를 재현하고, 새 프로젝트에서 기준선을 다시 재는 스크립트다.
전부 순수 Node (의존성 없음). 대상 레포·경로는 인자로 받으므로 어느 프로젝트에나 붙는다.

⛔ **산출물(`*.json`, `*.csv`)은 커밋하지 마라.** PR 제목과 브랜치명이 들어 있고 이 레포는 public 이다.
`.gitignore` 가 막아 두었지만 규칙을 아는 것이 낫다.

## 순서

```bash
export GH_PATH="/c/Program Files/GitHub CLI/gh.exe"   # PATH 에 gh 가 있으면 생략
D=./data                                              # gitignore 됨

# 1. PR 원자료 (GraphQL, 페이지당 20건)
node fetch.mjs leh60245/my-career-ai $D/prs.json

# 2. 파생 표 — 유형 자동 판정 + 필터(승격·revert·to-main) + 경로 요약
node derive.mjs $D/prs.json $D/prs_derived.json

# 3. 세션 기록 → (세션 × 브랜치 × 활동분). 원문은 안 내보낸다
node extract.mjs $D/sessions.json my-career-ai

# 4. 하루 용량 — 갭 임계값별 + 시간대 분포(근무틀 검산)
node capacity.mjs $D/sessions.json

# 5. 용량 배분 — 작업PR / 공유체크아웃 / 미매칭
node capacity2.mjs $D/sessions.json $D/prs_derived.json
```

## 진단용

| 스크립트 | 무엇을 보나 |
|---|---|
| `probe.mjs` | 데이터 형태 — 커밋 수 분포, 접두사, 승격 후보, 달력시간 |
| `gap.mjs` | 병행 비율과 PR 간 간격 (**이 방법이 실패한다는 것을 보여주는 스크립트**) |
| `commitclust.mjs` | 커밋 묶기로 하루 용량 추정 + 세션 기록과 대조 (**파라미터 감도 때문에 기각됨**) |

`gap.mjs` 와 `commitclust.mjs` 는 **실패를 재현하는 스크립트**다. 지우지 않는 이유는,
다음 사람이 같은 접근을 다시 시도하기 전에 왜 안 되는지 직접 보게 하기 위해서다.

## ⚠️ 재현되지 않는 부분

시간 추정기 3안과 리스크 분류 3안은 **서브에이전트가 그때그때 짠 스크립트**로 산출됐고 보존하지 않았다.
[findings](../docs/design/2026-08-27-findings.md) 의 다음 수치는 위 스크립트로 재현되지 않는다.

- 시간 추정기별 P50/P80 과 규모-시간 단조성
- 리스크 3안 일치율 60.2%
- 배수 1.9-2.1배와 공격 7종 결과
- leave-one-out 전형 오차 2.32배 / 2.20배

**재현되는 것**: PR 형태·필터·유형 판정·하루 용량·시간대 분포·병행 비율·월별 파라미터 무관 지표.

다음에 같은 조사를 할 때는 **에이전트가 짠 스크립트도 `tools/` 에 남기게 지시하라.** 이번에 놓친 지점이다.
