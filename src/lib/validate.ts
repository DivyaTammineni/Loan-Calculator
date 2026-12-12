/**
 * Input validation — pure functions, no React.
 * Each validator takes the raw text from an input box and returns either
 * a parsed number or a user-facing error message (never both).
 */

export type ValidationResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

export type TenureUnit = 'months' | 'years';

export const LIMITS = {
  amount: { min: 1_000, max: 1_00_00_000 }, // ₹1,000 – ₹1 crore
  rate: { min: 0, max: 50 }, // % per annum; 0 allowed (no-cost EMI)
  tenureMonths: { min: 1, max: 360 }, // 1 month – 30 years
  tenureYears: { min: 1, max: 30 },
} as const;

/** Plain decimal: digits, optionally one dot followed by digits. No signs, no exponents. */
const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;
const MAX_DECIMALS = 2;

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/**
 * Shared parsing step.
 * - trims whitespace
 * - for amounts, allows Indian/Western thousand separators ("1,00,000")
 * - rejects "-5", "1e5", "10.5.5", "abc", "" with specific messages
 */
function parseDecimal(
  raw: string,
  fieldLabel: string,
  { allowCommas = false } = {},
): ValidationResult {
  let text = raw.trim();
  if (text === '') {
    return { ok: false, error: `${fieldLabel} is required` };
  }
  if (allowCommas) {
    text = text.replace(/,/g, '');
  }
  if (text.startsWith('-')) {
    return { ok: false, error: `${fieldLabel} cannot be negative` };
  }
  if (!DECIMAL_PATTERN.test(text)) {
    return { ok: false, error: `${fieldLabel} must be a valid number` };
  }
  const decimals = text.includes('.') ? text.split('.')[1].length : 0;
  if (decimals > MAX_DECIMALS) {
    return { ok: false, error: `${fieldLabel} can have at most ${MAX_DECIMALS} decimal places` };
  }
  return { ok: true, value: Number(text) };
}

export function validateAmount(raw: string): ValidationResult {
  const parsed = parseDecimal(raw, 'Loan amount', { allowCommas: true });
  if (!parsed.ok) return parsed;

  const { min, max } = LIMITS.amount;
  if (parsed.value < min) {
    return { ok: false, error: `Loan amount must be at least ₹${inr.format(min)}` };
  }
  if (parsed.value > max) {
    return { ok: false, error: `Loan amount cannot exceed ₹${inr.format(max)}` };
  }
  return parsed;
}

export function validateRate(raw: string): ValidationResult {
  const parsed = parseDecimal(raw, 'Interest rate');
  if (!parsed.ok) return parsed;

  const { min, max } = LIMITS.rate;
  if (parsed.value < min || parsed.value > max) {
    return { ok: false, error: `Interest rate must be between ${min}% and ${max}%` };
  }
  return parsed;
}

/** Returns the tenure converted to MONTHS on success. */
export function validateTenure(raw: string, unit: TenureUnit): ValidationResult {
  const parsed = parseDecimal(raw, 'Tenure');
  if (!parsed.ok) return parsed;

  if (!Number.isInteger(parsed.value)) {
    return { ok: false, error: 'Tenure must be a whole number' };
  }

  const { min, max } = unit === 'years' ? LIMITS.tenureYears : LIMITS.tenureMonths;
  if (parsed.value < min || parsed.value > max) {
    return { ok: false, error: `Tenure must be between ${min} and ${max} ${unit}` };
  }

  const months = unit === 'years' ? parsed.value * 12 : parsed.value;
  return { ok: true, value: months };
}
