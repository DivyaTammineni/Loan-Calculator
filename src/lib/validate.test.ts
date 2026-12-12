import { describe, expect, it } from 'vitest';
import { validateAmount, validateRate, validateTenure } from './validate';

/** Helpers to keep the tables readable */
const ok = (value: number) => ({ ok: true, value });
const err = (text: string) => expect.objectContaining({ ok: false, error: expect.stringContaining(text) });

describe('validateAmount — boundary value analysis (min ₹1,000, max ₹1,00,00,000)', () => {
  it.each([
    ['999', err('at least')], // min − 1
    ['1000', ok(1000)], // min
    ['1001', ok(1001)], // min + 1
    ['9999999', ok(9_999_999)], // max − 1
    ['10000000', ok(10_000_000)], // max
    ['10000001', err('cannot exceed')], // max + 1
  ])('"%s"', (input, expected) => {
    expect(validateAmount(input)).toEqual(expected);
  });
});

describe('validateAmount — equivalence classes & bad input', () => {
  it.each([
    ['', err('required')],
    ['   ', err('required')],
    ['0', err('at least')],
    ['-5000', err('negative')],
    ['abc', err('valid number')],
    ['1e5', err('valid number')], // exponent notation is rejected
    ['10.5.5', err('valid number')],
    ['₹5000', err('valid number')],
    ['5000.123', err('decimal')],
  ])('rejects "%s"', (input, expected) => {
    expect(validateAmount(input)).toEqual(expected);
  });

  it.each([
    ['500000', 500_000],
    ['  500000  ', 500_000], // surrounding whitespace is trimmed
    ['5,00,000', 500_000], // Indian grouping
    ['500,000', 500_000], // Western grouping
    ['5000.50', 5000.5],
  ])('accepts "%s" as %d', (input, value) => {
    expect(validateAmount(input)).toEqual(ok(value));
  });
});

describe('validateRate — boundaries 0% to 50%', () => {
  it.each([
    ['0', ok(0)], // min (interest-free / no-cost EMI)
    ['0.01', ok(0.01)],
    ['49.99', ok(49.99)],
    ['50', ok(50)], // max
    ['50.01', err('between')], // max + smallest step
    ['-1', err('negative')],
    ['', err('required')],
    ['ten', err('valid number')],
    ['10.555', err('decimal')],
    ['10,5', err('valid number')], // commas not allowed in rate
  ])('"%s"', (input, expected) => {
    expect(validateRate(input)).toEqual(expected);
  });
});

describe('validateTenure — months (1–360) and years (1–30)', () => {
  it.each([
    ['0', 'months', err('between')],
    ['1', 'months', ok(1)],
    ['360', 'months', ok(360)],
    ['361', 'months', err('between')],
    ['12.5', 'months', err('whole number')],
    ['0', 'years', err('between')],
    ['1', 'years', ok(12)], // converted to months
    ['30', 'years', ok(360)],
    ['31', 'years', err('between')],
    ['2.5', 'years', err('whole number')],
    ['', 'years', err('required')],
    ['-3', 'years', err('negative')],
  ] as const)('"%s" %s', (input, unit, expected) => {
    expect(validateTenure(input, unit)).toEqual(expected);
  });
});
