# CLAUDE.md — Test (Next.js + Playwright)

Next.js project với Playwright E2E testing.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js + TypeScript |
| Styling | Tailwind CSS + PostCSS |
| Testing | Playwright |
| Lint | ESLint |

## Workflows

- Primary: `.claude/rules/primary-workflow.md`
- Dev rules: `.claude/rules/development-rules.md`

## Rules

- **LUÔN** dùng Page Object Model cho Playwright tests
- **KHÔNG** dùng `page.waitForTimeout` — dùng proper assertions
- **LUÔN** chạy `npx tsc --noEmit` trước khi commit
- **KHÔNG** dùng `any` TypeScript

## Available Skills

`web-testing`, `ck-debug`, `fix`, `code-review`, `git`, `sequential-thinking`, `problem-solving`

## Available Agents

`code-reviewer`, `debugger`, `planner`, `tester`

## Hook Response Protocol

When blocked by `@@PRIVACY_PROMPT@@`, **MUST use `AskUserQuestion`** to get user approval.
