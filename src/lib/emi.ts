/**
 * EMI (Equated Monthly Instalment) calculation — pure functions, no React.
 *
 * Formula (reducing-balance method, used by Indian banks):
 *   EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *   P = principal, r = monthly interest rate (annual % / 12 / 100), n = tenure in months
 *
 * Edge case: when the rate is 0, the formula becomes 0/0 (NaN),
 * so a 0% loan is handled separately as EMI = P / n.
 */

export interface EmiResult {
  /** Monthly instalment, unrounded (full precision) */
  emi: number;
  /** Total interest paid over the tenure (totalPayment − principal) */
  totalInterest: number;
  /** Total amount paid over the tenure (emi × months) */
  totalPayment: number;
}

export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number,
): EmiResult {
  // Defensive guards: the UI validates first, but the function must not
  // return garbage (NaN / Infinity / negatives) if it is ever called directly.
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('Principal must be a positive number');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new RangeError('Interest rate must be zero or a positive number');
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError('Tenure must be a positive whole number of months');
  }

  const monthlyRate = annualRatePercent / 12 / 100;

  let emi: number;
  if (monthlyRate === 0) {
    emi = principal / tenureMonths;
  } else {
    const growth = Math.pow(1 + monthlyRate, tenureMonths);
    emi = (principal * monthlyRate * growth) / (growth - 1);
  }

  // Totals are computed from the unrounded EMI. In a real repayment schedule
  // the bank rounds each instalment and adjusts the last one, so the true
  // total matches this figure, not (rounded EMI × n).
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;

  return { emi, totalInterest, totalPayment };
}
