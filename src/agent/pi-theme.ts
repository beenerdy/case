/**
 * Theme carry-over for isolated pi sessions.
 *
 * The orchestrator and interviewer run pi in a throwaway config dir so the
 * user's extensions, packages, and statusline never bleed into an agent run.
 * That isolation also drops the user's theme, leaving pi on its low-contrast
 * built-in default. linkUserTheme copies *only* the theme across so the human
 * operator keeps a readable UI without re-introducing anything else.
 */
import { existsSync, readFileSync, writeFileSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Carry the user's theme from their real pi agent dir into an isolated one.
 *
 * Reads `theme` from `<realAgentDir>/settings.json`, writes a minimal
 * `settings.json` holding just that theme into `<isolatedAgentDir>`, and
 * symlinks the user's `themes/` dir so custom theme definitions resolve.
 *
 * No-op when the user has no settings, no theme, or already has an isolated
 * `settings.json` (so callers can invoke it idempotently).
 */
export function linkUserTheme(realAgentDir: string, isolatedAgentDir: string): void {
  const isolatedSettings = join(isolatedAgentDir, 'settings.json');
  if (existsSync(isolatedSettings)) return;

  const realSettings = join(realAgentDir, 'settings.json');
  if (!existsSync(realSettings)) return;

  let theme: unknown;
  try {
    theme = (JSON.parse(readFileSync(realSettings, 'utf8')) as { theme?: unknown }).theme;
  } catch {
    return;
  }
  if (typeof theme !== 'string' || theme.length === 0) return;

  writeFileSync(isolatedSettings, JSON.stringify({ theme, quietStartup: true }, null, 2));

  const realThemes = join(realAgentDir, 'themes');
  const isolatedThemes = join(isolatedAgentDir, 'themes');
  if (existsSync(realThemes) && !existsSync(isolatedThemes)) {
    symlinkSync(realThemes, isolatedThemes);
  }
}
