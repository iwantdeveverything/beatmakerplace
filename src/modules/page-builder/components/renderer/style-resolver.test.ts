import { describe, expect, it } from 'vitest';
import {
  getTypographyOverrideProps,
  splitNodeCss,
  stylePropsToCss,
} from './style-resolver';

describe('Style Resolver & Typography Override Propagation', () => {
  it('resolves catalog fonts, size, color, weight, and alignment into inline CSS', () => {
    const css = stylePropsToCss({
      fontFamily: 'Syne',
      fontSize: '42px',
      fontWeight: '800',
      color: '#22d3ee',
      textAlign: 'center',
      textTransform: 'uppercase',
    });

    expect(css.fontFamily).toBe('"Syne", system-ui, sans-serif');
    expect(css.fontSize).toBe('42px');
    expect(css.fontWeight).toBe('800');
    expect(css.color).toBe('#22d3ee');
    expect(css.textAlign).toBe('center');
    expect(css.textTransform).toBe('uppercase');
  });

  it('propagates font override class and CSS var to non-composite nodes', () => {
    const result = getTypographyOverrideProps(
      {
        fontFamily: 'Orbitron',
        fontSize: '32px',
        color: '#f43f5e',
        fontWeight: '700',
      },
      false
    );

    expect(result.className).toBe('pb-font-override');
    expect(
      (result.cssVars as Record<string, string>)['--pb-font-family']
    ).toBe('"Orbitron", system-ui, sans-serif');
    expect(
      (result.cssVars as Record<string, string>)['--pb-widget-font-size']
    ).toBeUndefined();
    expect(
      (result.cssVars as Record<string, string>)['--pb-text-color']
    ).toBeUndefined();
  });

  it('propagates full typography and color override vars to composite bm-* widgets', () => {
    const result = getTypographyOverrideProps(
      {
        fontFamily: 'Space Grotesk',
        fontSize: '20px',
        color: '#eef4ff',
        fontWeight: '600',
        textAlign: 'left',
        textTransform: 'uppercase',
      },
      true
    );

    const classes = result.className.split(' ');
    expect(classes).toContain('pb-font-override');
    expect(classes).toContain('pb-widget-font-size');
    expect(classes).toContain('pb-color-override');
    expect(classes).toContain('pb-weight-override');
    expect(classes).toContain('pb-transform-override');

    const vars = result.cssVars as Record<string, string>;
    expect(vars['--pb-font-family']).toBe('"Space Grotesk", system-ui, sans-serif');
    expect(vars['--pb-widget-font-size']).toBe('20px');
    expect(vars['--pb-text-color']).toBe('#eef4ff');
    expect(vars['--pb-font-weight']).toBe('600');
    expect(vars['--pb-text-transform']).toBe('uppercase');
    expect(result.cssVars.textAlign).toBe('left');
  });

  it('splits outer flex sizing from inner visual styles', () => {
    const { outerCss, innerCss } = splitNodeCss({
      width: '50%',
      marginTop: '16px',
      fontFamily: 'Inter',
      fontSize: '18px',
      paddingLeft: '24px',
    });

    expect(outerCss.width).toBe('50%');
    expect(outerCss.marginTop).toBe('16px');
    expect(innerCss.fontFamily).toBe('"Inter", system-ui, sans-serif');
    expect(innerCss.fontSize).toBe('18px');
    expect(innerCss.paddingLeft).toBe('24px');
  });
});
