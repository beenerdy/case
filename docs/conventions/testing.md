# Convention: Testing

## Test Framework

All repos use **vitest**. No repo uses jest. Tests run with `globals: true`
(no explicit vitest imports in test files).

## File Naming

Tests are **co-located** with source files using the `.spec.ts` / `.spec.tsx` suffix.

```
src/session.ts
src/session.spec.ts
src/commands/organization.ts
src/commands/organization.spec.ts
```

No repo uses `.test.ts` naming. Use `.spec.ts` consistently.

## Coverage

Coverage is tracked via vitest's `v8` provider. Target **80% coverage** for
library packages. Apps and tools may run without an enforced threshold; check
the repo's vitest config for what it enforces.

## What to Test

### Must Test

- Public API surface (all exported functions)
- Error paths and edge cases
- Structured output modes (e.g. JSON mode for CLI commands)

### Test Patterns

**Mocking**: manual mocks implementing interfaces. External dependencies
(upstream APIs, `fetch`) are mocked — never call a real network service in a
unit test.

**CLI commands**: each command spec tests both human and structured (JSON)
output modes.

## Running Tests

```bash
pnpm test           # run once
pnpm test:watch     # watch mode (where available)
pnpm test:coverage  # with coverage (where defined)
```

## Multi-Environment Testing

A repo with both server and client code can use vitest's `projects` feature to
run each in its own environment:

```typescript
// vitest.config.ts
projects: [
  { test: { name: 'server', environment: 'node', include: ['src/server/**/*.spec.*'] } },
  { test: { name: 'client', environment: 'happy-dom', include: ['src/client/**/*.spec.*'] } },
];
```
