# Playbook: Fix a Bug

> Applies to any repo in `projects.json`
> Reference: [docs/conventions/testing.md](../conventions/testing.md), [docs/conventions/pull-requests.md](../conventions/pull-requests.md)

## Step 1: Understand the Bug

Read the issue/report. Identify:

- **Expected behavior**: What should happen?
- **Actual behavior**: What happens instead?
- **Reproduction steps**: How to trigger the bug.
- **Affected repo**: Which repo owns this code? Check `projects.json` for the list.

If the report is vague, search for related issues or error messages in the codebase before proceeding.

## Step 2: Set Up the Target Repo

```bash
cd {repo-path}           # from projects.json
```

Read the repo's `AGENTS.md` for setup instructions. At minimum:

```bash
pnpm install
pnpm test                # confirm tests pass on main before you start
```

If the repo has a build step (`pnpm build`), run it to confirm the baseline is clean.

## Step 3: Reproduce the Bug

> **`/case` pipeline note:** When running via the `/case` pipeline, bug reproduction is handled by the orchestrator (Step 3.5) _before_ the implementer is spawned. The implementer receives the root cause analysis and reproduction evidence, so it can skip to writing a failing test and implementing the fix.

Write a failing test first if possible. This is the strongest form of reproduction.

```bash
# Create or modify {file}.spec.ts to demonstrate the bug
pnpm test -- --reporter=verbose {path-to-spec}
```

If a test isn't feasible (e.g., environment-specific bug), document the reproduction steps in the PR description.

To find where the bug lives, start from the symptom: grep for the error
message, the affected command/route, or the wrong output string, then trace
into the module that produces it.

## Step 4: Identify Root Cause

Trace from the failing test (or reproduction) back to the source:

1. Find the function producing the wrong output.
2. Check recent commits to see if this is a regression (`git log --oneline -20 -- {file}`).
3. Check if the bug exists in related repos — a bug in a shared dependency may surface in every repo that consumes it.

## Step 5: Implement the Fix

- Fix the root cause, not the symptom.
- Keep the change minimal -- one concern per commit.
- If the fix requires a refactor, do the refactor in a separate commit first.

## Step 6: Verify the Fix

```bash
pnpm test                # all tests pass, including your new one
pnpm build               # build succeeds (includes type checking via tsc)
pnpm typecheck           # if available as a separate command (check projects.json)
pnpm lint                # where applicable
pnpm format              # formatter passes
```

Confirm no regressions by running the full test suite, not just your new test.

## Step 7: Code Review

Before opening a PR, the reviewer agent checks the diff against golden principles and conventions:

- All enforced invariants (TypeScript strict, tests pass, conventional commits, no secrets, etc.)
- Advisory checks (file size, test coverage, one concern per PR)
- Structured test output from `.case/<task-slug>/tested` (fail count must be 0)

Critical findings block PR creation. Warnings and info are posted as PR comments.

Evidence: `.case/<task-slug>/reviewed` marker (created by `ca mark-reviewed` only if critical: 0).

## Step 8: Open PR

- Branch: `fix/{brief-slug}`
- Commit: `fix: {description}` (conventional commit)
- If there's a GitHub issue, reference it: `fix: resolve refresh race condition (fixes #123)`
- PR description: explain what was broken, why, and how the fix works.
- Follow [PR conventions](../conventions/pull-requests.md).

## Cross-Repo Bugs

If the bug originates in a shared dependency, you may need to open PRs in
multiple repos. Fix it in the upstream repo first, then verify the consumers.
Use the [cross-repo update playbook](cross-repo-update.md) for coordination.

## Verification Checklist

- [ ] Bug is reproducible (test or documented steps)
- [ ] Root cause identified and documented in PR
- [ ] Fix addresses root cause, not symptom
- [ ] New test prevents recurrence
- [ ] All existing tests still pass
- [ ] TypeScript strict mode, no errors
- [ ] Formatter passes
- [ ] Build succeeds (where applicable)
- [ ] Commit message follows conventional commits (`fix: ...`)

## Common Mistakes

- **Fixing the symptom**. If a function returns wrong data, don't patch the caller -- fix the function.
- **Skipping the test**. Every bug fix should add a test that would have caught the bug.
- **Not checking related repos**. Bugs in a shared dependency often surface in every consumer.
- **Bundling refactors with fixes**. Keep the fix commit separate from any cleanup.
