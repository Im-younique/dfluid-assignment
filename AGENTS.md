# 에이전트 작업 지침

이 저장소의 작업 지침은 [`CLAUDE.md`](CLAUDE.md)에 있다. 도구와 상관없이 그대로 따른다.

Claude Code가 아닌 도구(Codex, Cursor 등)는 `.claude/settings.json`의 자동 훅(수정 후 포맷·린트, 종료 전 타입·테스트)이 돌지 않는다. 대신:

- 파일을 고친 뒤 `npx prettier --write <파일>` 과 `npm run lint`
- 작업을 끝내기 전 `npm run check`
- 커밋 훅(lefthook)은 도구와 상관없이 동작한다 — 건너뛰지 않는다.
