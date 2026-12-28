import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

const AUDITED_FILES = [
  'src/modules/page-builder/components/renderer/BeatMakerWidgets.tsx',
  'src/modules/page-builder/components/renderer/BuilderNodeRenderer.tsx',
  'src/modules/page-builder/components/renderer/PageBuilderRenderer.tsx',
  'src/components/SiteShell.tsx',
  'src/components/HeroSection.tsx',
  'src/components/BeatCard.tsx',
  'src/components/BeatTrackRow.tsx',
  'src/components/CustomBeatBriefForm.tsx',
  'src/components/Footer.tsx',
  'src/components/Navbar.tsx',
  'src/components/WaveformVisualizer.tsx',
  'src/components/hardware/HwButton.tsx',
  'src/components/hardware/HwKnob.tsx',
  'src/components/hardware/HwLed.tsx',
  'src/components/hardware/HwPeakBar.tsx',
  'src/components/hardware/HwRack.tsx',
  'src/components/hardware/HwScreen.tsx',
  'src/components/hardware/HwToggle.tsx',
  'src/components/hardware/HwVuMeter.tsx',
  'src/modules/player/components/GlobalBottomPlayerView.tsx',
] as const;

const VIEWPORT_BREAKPOINT_RE =
  /(?:^|[\s"'`:!])(?:(?:max-)?(?:sm|md|lg|xl|2xl)|(?:min|max)-\[[0-9]+(?:px|rem|em)\]):[a-zA-Z0-9_[\]()./%-]+/g;
const REM_CONTAINER_QUERY_RE =
  /@(xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl)(?:\/[a-zA-Z0-9_-]+)?:[a-zA-Z0-9_[\]()./%-]+/g;
const STRING_LITERAL_RE = /`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g;
const CLASS_NAME_ATTR_RE = /className=(?:"([^"]*)"|\{`([^`]*)`\}|\{'([^']*)'\})/g;
const DECLARED_CONTAINER_RE = /@container\/([a-zA-Z0-9_-]+)/g;
const SELF_QUERY_RE = /@\[[0-9]+px\]\/([a-zA-Z0-9_-]+):/g;

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function getLineNumber(content: string, index: number): number {
  return content.slice(0, index).split('\n').length;
}

function stripCommentsPreservingLines(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(
      /(^|[^:])\/\/.*$/gm,
      (m, prefix: string) => prefix + ' '.repeat(m.length - prefix.length)
    );
}

function isAllowedViewportBreakpoint(relPath: string, matchText: string): boolean {
  // GlobalBottomPlayerView intentionally clears the fixed 256px /admin sidebar at viewport >= 1024px.
  return (
    relPath === 'src/modules/player/components/GlobalBottomPlayerView.tsx' &&
    matchText.trim() === 'lg:left-64'
  );
}

function extractStringLiterals(content: string): Array<{ value: string; line: number }> {
  const stripped = stripCommentsPreservingLines(content);
  const results: Array<{ value: string; line: number }> = [];
  STRING_LITERAL_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = STRING_LITERAL_RE.exec(stripped)) !== null) {
    const raw = match[0];
    const value = raw.slice(1, -1);
    if (/^https?:\/\//i.test(value) || /^mailto:|^tel:/i.test(value)) continue;
    results.push({ value, line: getLineNumber(stripped, match.index) });
  }
  return results;
}

describe('WYSIWYG vs live web container-query parity guardrails', () => {
  it('forbids viewport breakpoint utilities (including stacked, max-*, and arbitrary) across audited files', () => {
    const violations: string[] = [];

    for (const relPath of AUDITED_FILES) {
      const content = readRepoFile(relPath);
      for (const { value, line } of extractStringLiterals(content)) {
        VIEWPORT_BREAKPOINT_RE.lastIndex = 0;
        let bpMatch: RegExpExecArray | null;
        while ((bpMatch = VIEWPORT_BREAKPOINT_RE.exec(value)) !== null) {
          const token = bpMatch[0].trim().replace(/^["'`:!]/, '');
          if (!isAllowedViewportBreakpoint(relPath, token)) {
            violations.push(`${relPath}:${line} -> ${token}`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('enforces canonical pixel container queries instead of named or unnamed rem @sm/@md/@lg tokens', () => {
    const violations: string[] = [];

    for (const relPath of AUDITED_FILES) {
      const content = readRepoFile(relPath);
      for (const { value, line } of extractStringLiterals(content)) {
        REM_CONTAINER_QUERY_RE.lastIndex = 0;
        let remMatch: RegExpExecArray | null;
        while ((remMatch = REM_CONTAINER_QUERY_RE.exec(value)) !== null) {
          violations.push(`${relPath}:${line} -> ${remMatch[0]}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('forbids self-querying a named CSS container on the same element', () => {
    const violations: string[] = [];

    for (const relPath of AUDITED_FILES) {
      const content = readRepoFile(relPath);
      CLASS_NAME_ATTR_RE.lastIndex = 0;
      let attrMatch: RegExpExecArray | null;
      while ((attrMatch = CLASS_NAME_ATTR_RE.exec(content)) !== null) {
        const classValue = attrMatch[1] ?? attrMatch[2] ?? attrMatch[3] ?? '';
        const declared = new Set<string>();
        DECLARED_CONTAINER_RE.lastIndex = 0;
        let dMatch: RegExpExecArray | null;
        while ((dMatch = DECLARED_CONTAINER_RE.exec(classValue)) !== null) {
          declared.add(dMatch[1]);
        }
        if (declared.size === 0) continue;

        const line = getLineNumber(content, attrMatch.index);
        SELF_QUERY_RE.lastIndex = 0;
        let qMatch: RegExpExecArray | null;
        while ((qMatch = SELF_QUERY_RE.exec(classValue)) !== null) {
          if (declared.has(qMatch[1])) {
            violations.push(
              `${relPath}:${line} -> self-query @container/${qMatch[1]} with ${qMatch[0]}`
            );
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('unifies @container/page across StudioCanvas, PageBuilderRenderer, SiteShell, and globals.css', () => {
    const studioCanvas = readRepoFile(
      'src/modules/page-builder/components/studio/StudioCanvas.tsx'
    );
    const pageRenderer = readRepoFile(
      'src/modules/page-builder/components/renderer/PageBuilderRenderer.tsx'
    );
    const siteShell = readRepoFile('src/components/SiteShell.tsx');
    const globalsCss = readRepoFile('src/app/globals.css');

    expect(studioCanvas).toContain('@container/page');
    expect(studioCanvas).not.toContain('hw-canvas rounded-b-2xl border border-');
    expect(pageRenderer).toContain('@container/page');
    expect(siteShell.match(/@container\/page/g)?.length).toBeGreaterThanOrEqual(2);
    expect(globalsCss).toContain('@container page (max-width: 639px)');
    expect(globalsCss).not.toContain('@container (max-width: 720px)');
  });
});
