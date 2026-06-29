# Convention: Code Style

## TypeScript

**Strict mode**: every repo has `"strict": true` in `tsconfig.json`. No exceptions.

Additional rules:

- Use `import type` for type-only imports
- Prefer `unknown` over `any`; use type guards to narrow
- Explicit return types on public API functions
- Use `.js` extensions in relative imports (ESM resolution)

## Formatters

Each repo defines a format command in `package.json` and it must pass before
merge. Check the repo's scripts for the exact command (commonly `pnpm format`).

## Linters

Each repo defines its own linter (if any) in `package.json`. Run the repo's
lint command before merge. Check the repo's scripts for the exact command
(commonly `pnpm lint`).

## File Size Guidance

**Guideline**: keep source files under **300 lines** where possible. A file
growing past that is a signal to split. New functionality should go in its own
file rather than being appended to an already-large entrypoint. Test files can
be longer.

## Naming Conventions

### Files

- **PascalCase** for class files: `HttpClient.ts`, `TokenManager.ts`
- **kebab-case** for module/utility files: `cli-adapter.ts`, `env-parser.ts`
- **kebab-case** for command files: `organization.ts`, `feature-flag.ts`

### Code

- **PascalCase**: Classes, types, interfaces, enums
- **camelCase**: Functions, variables, methods
- **UPPER_SNAKE_CASE**: Environment variable names, true constants in config

### Test Files

- Co-located: `{name}.spec.ts` next to `{name}.ts`
- Never `.test.ts` -- always `.spec.ts`

## Package Manager

All repos use **pnpm**. No npm, no yarn.

## Import Ordering

Observed pattern (not enforced by tooling):

1. Node built-ins (`node:fs`, `node:path`)
2. External packages
3. Internal modules (relative imports with `.js` extension)

## Module System

All repos target ESM. Relative imports use `.js` extensions:

```typescript
import { HttpClient } from './core/HttpClient.js';
```
