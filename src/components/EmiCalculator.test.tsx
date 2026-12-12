import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import EmiCalculator from './EmiCalculator';

function setup() {
  const user = userEvent.setup();
  render(<EmiCalculator />);
  return {
    user,
    amount: screen.getByLabelText(/loan amount/i),
    rate: screen.getByLabelText(/interest rate/i),
    tenure: () => screen.getByLabelText(/loan tenure/i), // label text changes with the unit
  };
}

describe('EmiCalculator — happy path', () => {
  it('TC-C01: shows EMI, total interest and total payment for valid input', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.click(screen.getByTestId('unit-months'));
    await user.type(amount, '100000');
    await user.type(rate, '10');
    await user.type(tenure(), '12');

    expect(screen.getByTestId('emi-value')).toHaveTextContent('₹8,791.59');
    expect(screen.getByTestId('interest-value')).toHaveTextContent('₹5,499.06');
    expect(screen.getByTestId('total-value')).toHaveTextContent('₹1,05,499.06');
  });

  it('TC-C02: years and months give the same EMI (1 year = 12 months)', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, '100000');
    await user.type(rate, '10');
    await user.type(tenure(), '1'); // default unit is years
    expect(screen.getByTestId('emi-value')).toHaveTextContent('₹8,791.59');
  });

  it('TC-C03: switching unit recalculates (1 year → 1 month)', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, '120000');
    await user.type(rate, '0');
    await user.type(tenure(), '1');
    expect(screen.getByTestId('emi-value')).toHaveTextContent('₹10,000.00');

    await user.click(screen.getByTestId('unit-months'));
    expect(screen.getByTestId('emi-value')).toHaveTextContent('₹1,20,000.00');
  });

  it('TC-C04: accepts Indian comma format in the amount', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, '1,00,000');
    await user.type(rate, '10');
    await user.click(screen.getByTestId('unit-months'));
    await user.type(tenure(), '12');
    expect(screen.getByTestId('emi-value')).toHaveTextContent('₹8,791.59');
  });
});

describe('EmiCalculator — validation UX', () => {
  it('TC-C05: shows a placeholder and no result before input', () => {
    setup();
    expect(screen.getByTestId('results-placeholder')).toBeInTheDocument();
    expect(screen.queryByTestId('emi-value')).not.toBeInTheDocument();
  });

  it('TC-C06: does not show an error while typing, only after leaving the field', async () => {
    const { user, amount } = setup();
    await user.type(amount, '50');
    expect(screen.queryByTestId('amount-error')).not.toBeInTheDocument();

    await user.tab(); // blur
    expect(screen.getByTestId('amount-error')).toHaveTextContent('at least ₹1,000');
    expect(amount).toHaveAttribute('aria-invalid', 'true');
  });

  it('TC-C07: error links to the input via aria-describedby (screen readers)', async () => {
    const { user, rate } = setup();
    await user.type(rate, '75');
    await user.tab();
    const error = screen.getByTestId('rate-error');
    expect(rate).toHaveAttribute('aria-describedby', error.id);
  });

  it('TC-C08: fixing the value clears the error and shows the result', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, 'abc');
    await user.tab();
    expect(screen.getByTestId('amount-error')).toBeInTheDocument();

    await user.clear(amount);
    await user.type(amount, '100000');
    await user.type(rate, '10');
    await user.type(tenure(), '1');
    expect(screen.queryByTestId('amount-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('emi-value')).toBeInTheDocument();
  });

  it('TC-C09: no result is shown while any one field is invalid', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, '100000');
    await user.type(rate, '10');
    await user.type(tenure(), '31'); // 31 years > max 30
    expect(screen.queryByTestId('emi-value')).not.toBeInTheDocument();
  });

  it('TC-C10: switching unit re-validates tenure (100 months valid → 100 years invalid)', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.click(screen.getByTestId('unit-months'));
    await user.type(amount, '100000');
    await user.type(rate, '10');
    await user.type(tenure(), '100');
    await user.tab();
    expect(screen.getByTestId('emi-value')).toBeInTheDocument();

    await user.click(screen.getByTestId('unit-years'));
    expect(screen.queryByTestId('emi-value')).not.toBeInTheDocument();
    expect(screen.getByTestId('tenure-error')).toHaveTextContent('between 1 and 30 years');
  });

  it('TC-C11: Reset clears all inputs, errors and results', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.type(amount, '100000');
    await user.type(rate, '99');
    await user.tab();
    await user.type(tenure(), '1');
    expect(screen.getByTestId('rate-error')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(amount).toHaveValue('');
    expect(rate).toHaveValue('');
    expect(tenure()).toHaveValue('');
    expect(screen.queryByTestId('rate-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('results-placeholder')).toBeInTheDocument();
  });
});
