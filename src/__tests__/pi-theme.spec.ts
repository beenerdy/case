import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { linkUserTheme } from '../agent/pi-theme.js';

/**
 * pi-theme tests.
 *
 * The interactive orchestrator/interviewer sessions run pi in an isolated
 * config dir to keep the user's extensions, packages, and statusline out of
 * the agent run. linkUserTheme carries over *only* the theme so the operator
 * still sees a readable UI.
 */

describe('linkUserTheme', () => {
  let real: string;
  let isolated: string;

  beforeEach(() => {
    const base = mkdtempSync(join(tmpdir(), 'case-pi-theme-'));
    real = join(base, 'real');
    isolated = join(base, 'isolated');
    mkdirSync(real, { recursive: true });
    mkdirSync(isolated, { recursive: true });
  });

  afterEach(() => {
    rmSync(real, { recursive: true, force: true });
    rmSync(isolated, { recursive: true, force: true });
    rmSync(join(real, '..'), { recursive: true, force: true });
  });

  it('writes the user theme into the isolated settings and links the themes dir', () => {
    writeFileSync(
      join(real, 'settings.json'),
      JSON.stringify({ theme: 'catppuccin-mocha', defaultProvider: 'openai-codex', packages: ['npm:pi-subagents'] }),
    );
    mkdirSync(join(real, 'themes'));
    writeFileSync(join(real, 'themes', 'catppuccin-mocha.json'), '{"name":"catppuccin-mocha"}');

    linkUserTheme(real, isolated);

    const written = JSON.parse(readFileSync(join(isolated, 'settings.json'), 'utf8'));
    expect(written.theme).toBe('catppuccin-mocha');
    // Isolation preserved: nothing else bleeds through.
    expect(written.defaultProvider).toBeUndefined();
    expect(written.packages).toBeUndefined();

    // Custom theme definition resolves through the linked dir.
    expect(existsSync(join(isolated, 'themes', 'catppuccin-mocha.json'))).toBe(true);
    expect(lstatSync(join(isolated, 'themes')).isSymbolicLink()).toBe(true);
  });

  it('does nothing when the user has no theme configured', () => {
    writeFileSync(join(real, 'settings.json'), JSON.stringify({ defaultProvider: 'openai-codex' }));

    linkUserTheme(real, isolated);

    expect(existsSync(join(isolated, 'settings.json'))).toBe(false);
  });

  it('is a no-op when the user has no settings.json', () => {
    expect(() => linkUserTheme(real, isolated)).not.toThrow();
    expect(existsSync(join(isolated, 'settings.json'))).toBe(false);
  });

  it('does not overwrite an existing isolated settings.json', () => {
    writeFileSync(join(real, 'settings.json'), JSON.stringify({ theme: 'catppuccin-mocha' }));
    writeFileSync(join(isolated, 'settings.json'), JSON.stringify({ theme: 'already-here' }));

    linkUserTheme(real, isolated);

    const written = JSON.parse(readFileSync(join(isolated, 'settings.json'), 'utf8'));
    expect(written.theme).toBe('already-here');
  });
});
