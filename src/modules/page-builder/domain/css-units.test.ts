import { describe, expect, it } from 'vitest';
import {
  formatCssMeasure,
  parseCssMeasure,
  stepCssMeasure,
  switchCssMeasureUnit,
} from './css-units';

describe('CSS Measure Units Engine', () => {
  it('parses px, rem, em, %, vw, vh, negative, bare numbers, auto, and empty values', () => {
    expect(parseCssMeasure('16px')).toEqual({
      value: 16,
      unit: 'px',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('-12px')).toEqual({
      value: -12,
      unit: 'px',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('1.5rem')).toEqual({
      value: 1.5,
      unit: 'rem',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('100vw')).toEqual({
      value: 100,
      unit: 'vw',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('50vh')).toEqual({
      value: 50,
      unit: 'vh',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('75%')).toEqual({
      value: 75,
      unit: '%',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('24', 'rem')).toEqual({
      value: 24,
      unit: 'rem',
      isAuto: false,
      isEmpty: false,
    });
    expect(parseCssMeasure('auto')).toEqual({
      value: null,
      unit: 'auto',
      isAuto: true,
      isEmpty: false,
    });
    expect(parseCssMeasure('')).toEqual({
      value: null,
      unit: 'px',
      isAuto: false,
      isEmpty: true,
    });
  });

  it('formats measures cleanly and handles auto/null', () => {
    expect(formatCssMeasure(16, 'px')).toBe('16px');
    expect(formatCssMeasure(1.33333, 'rem')).toBe('1.33rem');
    expect(formatCssMeasure(null, 'auto')).toBe('auto');
    expect(formatCssMeasure(null, 'px')).toBeUndefined();
  });

  it('steps values accurately by unit, precision, and negative clamping', () => {
    expect(stepCssMeasure('16px', 1)).toBe('17px');
    expect(stepCssMeasure('16px', 1, { precision: 'coarse' })).toBe('26px');
    expect(stepCssMeasure('16px', -1, { precision: 'fine' })).toBe('15.5px');
    expect(stepCssMeasure('2px', -5, { allowNegative: false })).toBe('0px');
    expect(stepCssMeasure('2px', -5, { allowNegative: true })).toBe('-3px');

    expect(stepCssMeasure('1rem', 1)).toBe('1.25rem');
    expect(stepCssMeasure('1rem', 1, { precision: 'coarse' })).toBe('2rem');
    expect(stepCssMeasure('1rem', 1, { precision: 'fine' })).toBe('1.05rem');

    expect(stepCssMeasure('auto', 2, { defaultUnit: 'px' })).toBe('2px');
    expect(stepCssMeasure('', 3, { defaultUnit: 'vw' })).toBe('3vw');
  });

  it('switches units preserving magnitude and handling auto', () => {
    expect(switchCssMeasureUnit('24px', 'rem')).toBe('24rem');
    expect(switchCssMeasureUnit('100%', 'vw')).toBe('100vw');
    expect(switchCssMeasureUnit('-8px', 'em', false)).toBe('0em');
    expect(switchCssMeasureUnit('-8px', 'em', true)).toBe('-8em');
    expect(switchCssMeasureUnit('24px', 'auto')).toBe('auto');
    expect(switchCssMeasureUnit('auto', 'px')).toBe('0px');
  });
});
