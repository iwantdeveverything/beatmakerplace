export const CSS_LENGTH_UNITS = [
  'px',
  'rem',
  'em',
  '%',
  'vw',
  'vh',
  'auto',
] as const;

export type CssLengthUnit = (typeof CSS_LENGTH_UNITS)[number];

export interface ParsedCssMeasure {
  value: number | null;
  unit: CssLengthUnit;
  isAuto: boolean;
  isEmpty: boolean;
}

const MEASURE_PATTERN = /^(-?\d*\.?\d+)\s*(px|rem|em|%|vw|vh)$/i;
const BARE_NUMBER_PATTERN = /^-?\d*\.?\d+$/;

function roundClean(num: number): number {
  return Math.round(num * 100) / 100;
}

export function isCssLengthUnit(raw: string): raw is CssLengthUnit {
  return (CSS_LENGTH_UNITS as readonly string[]).includes(raw.toLowerCase());
}

export function parseCssMeasure(
  raw: string | undefined | null,
  defaultUnit: CssLengthUnit = 'px'
): ParsedCssMeasure {
  const safeDefault: CssLengthUnit =
    defaultUnit === 'auto' ? 'px' : defaultUnit;

  if (!raw || typeof raw !== 'string') {
    return { value: null, unit: safeDefault, isAuto: false, isEmpty: true };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, unit: safeDefault, isAuto: false, isEmpty: true };
  }

  if (trimmed.toLowerCase() === 'auto') {
    return { value: null, unit: 'auto', isAuto: true, isEmpty: false };
  }

  const match = MEASURE_PATTERN.exec(trimmed);
  if (match) {
    const parsedNum = Number(match[1]);
    const unit = match[2].toLowerCase() as CssLengthUnit;
    if (Number.isFinite(parsedNum)) {
      return {
        value: roundClean(parsedNum),
        unit,
        isAuto: false,
        isEmpty: false,
      };
    }
  }

  if (BARE_NUMBER_PATTERN.test(trimmed)) {
    const parsedNum = Number(trimmed);
    if (Number.isFinite(parsedNum)) {
      return {
        value: roundClean(parsedNum),
        unit: safeDefault,
        isAuto: false,
        isEmpty: false,
      };
    }
  }

  return { value: null, unit: safeDefault, isAuto: false, isEmpty: false };
}

export function formatCssMeasure(
  value: number | null,
  unit: CssLengthUnit
): string | undefined {
  if (unit === 'auto') return 'auto';
  if (value === null || !Number.isFinite(value)) return undefined;
  return `${roundClean(value)}${unit}`;
}

export function getUnitStepSize(
  unit: CssLengthUnit,
  precision: 'fine' | 'normal' | 'coarse' = 'normal'
): number {
  const isRelativeFontUnit = unit === 'rem' || unit === 'em';
  if (isRelativeFontUnit) {
    if (precision === 'coarse') return 1;
    if (precision === 'fine') return 0.05;
    return 0.25;
  }
  if (precision === 'coarse') return 10;
  if (precision === 'fine') return 0.5;
  return 1;
}

export function stepCssMeasure(
  raw: string | undefined | null,
  deltaSteps: number,
  options?: {
    defaultUnit?: CssLengthUnit;
    allowNegative?: boolean;
    precision?: 'fine' | 'normal' | 'coarse';
  }
): string {
  const defaultUnit =
    options?.defaultUnit && options.defaultUnit !== 'auto'
      ? options.defaultUnit
      : 'px';
  const allowNegative = options?.allowNegative ?? false;
  const precision = options?.precision ?? 'normal';

  const parsed = parseCssMeasure(raw, defaultUnit);
  const activeUnit: CssLengthUnit =
    parsed.unit === 'auto' ? defaultUnit : parsed.unit;
  const baseValue = parsed.value ?? 0;
  const step = getUnitStepSize(activeUnit, precision);

  let next = roundClean(baseValue + deltaSteps * step);
  if (!allowNegative && next < 0) next = 0;

  return `${next}${activeUnit}`;
}

export function switchCssMeasureUnit(
  raw: string | undefined | null,
  nextUnit: CssLengthUnit,
  allowNegative = false
): string {
  if (nextUnit === 'auto') return 'auto';
  const parsed = parseCssMeasure(raw, nextUnit);
  let num = parsed.value ?? 0;
  if (!allowNegative && num < 0) num = 0;
  return `${roundClean(num)}${nextUnit}`;
}
