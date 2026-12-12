/** Display formatting — Indian numbering (₹1,00,000.00). Rounding happens only here. */
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: number): string {
  return currency.format(value);
}
