# Golden Principles

Invariants that must hold across all target repos. Each is marked **enforced** (scriptable, can be checked automatically) or **advisory** (requires human judgment).

These are repo-agnostic defaults. Add domain-specific principles per project as you onboard repos.

---

## 1. TypeScript strict mode is always on

**[enforced]** Every repo's `tsconfig.json` must have `"strict": true`. No exceptions, no per-file overrides.

Check: `grep '"strict": true' tsconfig.json`

## 2. Tests must pass on the default branch

**[enforced]** `pnpm test` must exit 0 on `main`/`master` at all times. Breaking the default branch blocks everyone.

Check: `pnpm test`

## 3. Conventional commits for all changes

**[enforced]** Every commit message follows [Conventional Commits](https://www.conventionalcommits.org/). This drives changelogs and release automation.

Check: `git log --oneline -1 | grep -E '^[a-f0-9]+ (feat|fix|chore|refactor|docs|test|ci|perf|build|style|revert)(\(.+\))?!?:'`

## 4. pnpm is the only package manager

**[enforced]** No npm, no yarn. All repos use pnpm. Lock files must be `pnpm-lock.yaml`.

Check: `test -f pnpm-lock.yaml && ! test -f package-lock.json && ! test -f yarn.lock`

## 5. No secrets in source control

**[enforced]** `.env`, `.env.local`, credentials files must be in `.gitignore`. API keys, secrets, and tokens must never be committed.

Check: `! git ls-files | grep -E '\.env(\.local)?$'`

## 6. Formatter must pass before merge

**[enforced]** Each repo has a format check command. It must exit 0 before merging.

Check: `pnpm format` or `pnpm prettier` (per repo)

## 7. Build must succeed (where applicable)

**[enforced]** Repos with a `build` script must compile cleanly.

Check: `pnpm build` (where defined in package.json)

## 8. Public API changes require test coverage

**[advisory]** Any new or modified exported function/type must have corresponding test coverage. Library packages target 80% coverage.

## 9. Source files should stay under 300 lines

**[advisory]** Keep individual source files focused. Files over 300 lines are a signal to split. Test files are exempt.

## 10. One concern per commit, one concern per PR

**[advisory]** Don't mix features with refactors. Don't bundle unrelated fixes. Small, focused changes are easier to review and revert.

## 11. Graceful degradation over hard failures

**[advisory]** Recoverable error paths should return a safe empty/null result rather than throwing. CLIs should output structured errors, not crash. Users should never see raw stack traces in production paths.

## 12. ESM with .js extensions in imports

**[enforced]** All repos target ESM. Relative imports must use `.js` extensions for Node ESM resolution.

Check: `grep -rn "from '\./.*[^s]'" src/ | grep -v "\.js'" | grep -v "\.json'" | grep -v node_modules`

## 13. Dependencies must be explicitly declared

**[enforced]** No implicit peer deps. If code imports a package, it must appear in `dependencies` or `peerDependencies` in `package.json`.

Check: Compare import statements against package.json dependencies.

## 14. Every PR must pass code review

**[enforced]** The reviewer agent must produce a `.case/<task-slug>/reviewed` marker with `critical: 0` before the closer can create a PR. Critical findings (enforced principle violations, failing tests, missing test coverage for public API changes) block PR creation. Advisory findings are posted as PR comments.

Check: `SLUG=$(cat .case/active | tr -d '[:space:]') && test -f ".case/${SLUG}/reviewed" && grep -q "critical: 0" ".case/${SLUG}/reviewed"`
