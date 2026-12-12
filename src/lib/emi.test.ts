import { describe, expect, it } from 'vitest';
import { calculateEmi } from './emi';

describe('calculateEmi — known values (cross-checked with bank EMI calculators)', () => {
  it('TC-U01: ₹1,00,000 at 10% for 12 months → EMI ₹8,791.59', () => {
    const r = calculateEmi(100_000, 10, 12);
    expect(r.emi).toBeCloseTo(8791.59, 2);
    expect(r.totalInterest).toBeCloseTo(5499.06, 2);
    expect(r.totalPayment).toBeCloseTo(105_499.06, 2);
  });

  it('TC-U02: ₹5,00,000 at 8.5% for 5 years (60 months) → EMI ₹10,258.27', () => {
    const r = calculateEmi(500_000, 8.5, 60);
    expect(r.emi).toBeCloseTo(10_258.27, 2);
  });

  it('TC-U03: ₹50,00,000 at 9% for 20 years (240 months) → EMI ₹44,986.30', () => {
    const r = calculateEmi(5_000_000, 9, 240);
    expect(r.emi).toBeCloseTo(44_986.30, 2);
  });
});

describe('calculateEmi — edge cases', () => {
  it('TC-U04: 0% interest does not return NaN; EMI = P / n and interest = 0', () => {
    const r = calculateEmi(120_000, 0, 12);
    expect(r.emi).toBe(10_000);
    expect(r.totalInterest).toBe(0);
    expect(Number.isNaN(r.emi)).toBe(false);
  });

  it('TC-U05: 1-month tenure → EMI = principal + one month of interest', () => {
    const r = calculateEmi(100_000, 12, 1);
    expect(r.emi).toBeCloseTo(101_000, 2); // 1% monthly interest
  });

  it('TC-U06: maximum inputs (₹1 Cr, 50%, 360 months) stay finite', () => {
    const r = calculateEmi(1_00_00_000, 50, 360);
    expect(Number.isFinite(r.emi)).toBe(true);
    expect(Number.isFinite(r.totalInterest)).toBe(true);
  });

  it('TC-U07: very small rate (0.01%) is close to the 0% case, not broken', () => {
    const r = calculateEmi(120_000, 0.01, 12);
    expect(r.emi).toBeGreaterThan(10_000);
    expect(r.emi).toBeLessThan(10_001);
  });

  it('TC-U08: EMI × months always equals total payment (internal consistency)', () => {
    const r = calculateEmi(750_000, 11.25, 84);
    expect(r.emi * 84).toBeCloseTo(r.totalPayment, 6);
    expect(r.totalPayment - 750_000).toBeCloseTo(r.totalInterest, 6);
  });

  it('TC-U09: higher rate → higher EMI (monotonic sanity check)', () => {
    expect(calculateEmi(100_000, 12, 12).emi).toBeGreaterThan(calculateEmi(100_000, 10, 12).emi);
  });

  it('TC-U10: longer tenure → lower EMI but more total interest', () => {
    const short = calculateEmi(100_000, 10, 12);
    const long = calculateEmi(100_000, 10, 24);
    expect(long.emi).toBeLessThan(short.emi);
    expect(long.totalInterest).toBeGreaterThan(short.totalInterest);
  });
});

describe('calculateEmi — defensive guards (called with invalid data directly)', () => {
  it.each([
    ['zero principal', 0, 10, 12],
    ['negative principal', -1000, 10, 12],
    ['NaN principal', Number.NaN, 10, 12],
    ['negative rate', 100_000, -1, 12],
    ['Infinity rate', 100_000, Number.POSITIVE_INFINITY, 12],
    ['zero tenure', 100_000, 10, 0],
    ['fractional tenure', 100_000, 10, 12.5],
  ])('TC-U11: throws RangeError for %s', (_label, p, rate, n) => {
    expect(() => calculateEmi(p, rate, n)).toThrow(RangeError);
  });
});
