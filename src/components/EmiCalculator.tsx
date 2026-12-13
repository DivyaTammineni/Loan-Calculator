import { useId, useState, type ChangeEvent } from 'react';
import {
  CalendarClock,
  CircleDollarSign,
  Percent,
  Receipt,
  RotateCcw,
  TriangleAlert,
  Wallet,
} from 'lucide-react';
import { calculateEmi } from '../lib/emi';
import { formatINR } from '../lib/format';
import {
  LIMITS,
  validateAmount,
  validateRate,
  validateTenure,
  type TenureUnit,
  type ValidationResult,
} from '../lib/validate';
import './EmiCalculator.css';

type Field = 'amount' | 'rate' | 'tenure';

const EMPTY: Record<Field, string> = { amount: '', rate: '', tenure: '' };
const NO_TOUCH: Record<Field, boolean> = { amount: false, rate: false, tenure: false };

export default function EmiCalculator() {
  const [values, setValues] = useState<Record<Field, string>>(EMPTY);
  const [unit, setUnit] = useState<TenureUnit>('years');
  const [touched, setTouched] = useState<Record<Field, boolean>>(NO_TOUCH);
  const id = useId();

  const results: Record<Field, ValidationResult> = {
    amount: validateAmount(values.amount),
    rate: validateRate(values.rate),
    tenure: validateTenure(values.tenure, unit),
  };

  const emi =
    results.amount.ok && results.rate.ok && results.tenure.ok
      ? calculateEmi(results.amount.value, results.rate.value, results.tenure.value)
      : null;
  const tenureMonths = results.tenure.ok ? results.tenure.value : 0;
  const principalShare =
    emi && emi.totalPayment > 0 && results.amount.ok
      ? (results.amount.value / emi.totalPayment) * 100
      : 0;
  const sliderAmount =
    results.amount.ok
      ? Math.min(Math.max(results.amount.value, LIMITS.amount.min), LIMITS.amount.max)
      : LIMITS.amount.min;

  const errorFor = (field: Field): string | null => {
    const result = results[field];
    return touched[field] && !result.ok ? result.error : null;
  };

  const handleChange = (field: Field) => (event: ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  const handleBlur = (field: Field) => () =>
    setTouched((current) => ({ ...current, [field]: true }));

  const handleReset = () => {
    setValues(EMPTY);
    setTouched(NO_TOUCH);
    setUnit('years');
  };

  const inputIds: Record<Field, string> = {
    amount: `${id}-amount`,
    rate: `${id}-rate`,
    tenure: `${id}-tenure`,
  };
  const errorIds: Record<Field, string> = {
    amount: `${inputIds.amount}-error`,
    rate: `${inputIds.rate}-error`,
    tenure: `${inputIds.tenure}-error`,
  };
  const hintIds: Record<Field, string> = {
    amount: `${inputIds.amount}-hint`,
    rate: `${inputIds.rate}-hint`,
    tenure: `${inputIds.tenure}-hint`,
  };

  const renderError = (field: Field, error: string | null) =>
    error ? (
      <p id={errorIds[field]} className="field-error" role="alert" data-testid={`${field}-error`}>
        <TriangleAlert aria-hidden="true" />
        {error}
      </p>
    ) : null;

  const amountError = errorFor('amount');
  const rateError = errorFor('rate');
  const tenureError = errorFor('tenure');

  return (
    <div className="calculator-grid">
      <section className="details-panel" aria-labelledby={`${id}-details-title`}>
        <div className="panel-heading">
          <div>
            <h2 id={`${id}-details-title`}>Loan details</h2>
            <p>Enter the terms of the loan to see the monthly payment.</p>
          </div>
          <button type="button" className="reset-button" onClick={handleReset}>
            <RotateCcw aria-hidden="true" />
            Reset
          </button>
        </div>

        <form className="loan-form" noValidate onSubmit={(event) => event.preventDefault()}>
          <div className="form-field">
            <label htmlFor={inputIds.amount}>
              <CircleDollarSign aria-hidden="true" />
              Loan amount
            </label>
            <div className={`input-shell ${amountError ? 'has-error' : ''}`}>
              <span className="currency-prefix" aria-hidden="true">₹</span>
              <input
                id={inputIds.amount}
                name="amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={15}
                value={values.amount}
                onChange={handleChange('amount')}
                onBlur={handleBlur('amount')}
                placeholder="5,00,000"
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? errorIds.amount : hintIds.amount}
                data-testid="amount-input"
              />
            </div>
            <input
              className="amount-slider"
              type="range"
              min={LIMITS.amount.min}
              max={LIMITS.amount.max}
              step={1_000}
              value={sliderAmount}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  amount: Number(event.target.value).toLocaleString('en-IN'),
                }))
              }
              aria-label="Principal amount range"
              data-testid="amount-slider"
            />
            <p id={hintIds.amount} className="field-hint">
              ₹{LIMITS.amount.min.toLocaleString('en-IN')} to ₹{LIMITS.amount.max.toLocaleString('en-IN')}
            </p>
            {renderError('amount', amountError)}
          </div>

          <div className="field-row">
            <div className="form-field">
              <label htmlFor={inputIds.rate}>
                <Percent aria-hidden="true" />
                Interest rate (per annum)
              </label>
              <div className={`input-shell ${rateError ? 'has-error' : ''}`}>
                <input
                  id={inputIds.rate}
                  name="rate"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={15}
                  value={values.rate}
                  onChange={handleChange('rate')}
                  onBlur={handleBlur('rate')}
                  placeholder="10.5"
                  aria-invalid={Boolean(rateError)}
                  aria-describedby={rateError ? errorIds.rate : hintIds.rate}
                  data-testid="rate-input"
                />
                <span className="input-suffix" aria-hidden="true">%</span>
              </div>
              <p id={hintIds.rate} className="field-hint">0% to 50%, up to 2 decimals</p>
              {renderError('rate', rateError)}
            </div>

            <div className="form-field">
              <label htmlFor={inputIds.tenure}>
                <CalendarClock aria-hidden="true" />
                Loan tenure
              </label>
              <div className={`tenure-control ${tenureError ? 'has-error' : ''}`}>
                <input
                  id={inputIds.tenure}
                  name="tenure"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={15}
                  value={values.tenure}
                  onChange={handleChange('tenure')}
                  onBlur={handleBlur('tenure')}
                  placeholder={unit === 'years' ? '5' : '60'}
                  aria-invalid={Boolean(tenureError)}
                  aria-describedby={tenureError ? errorIds.tenure : hintIds.tenure}
                  data-testid="tenure-input"
                />
                <div className="unit-toggle" aria-label="Tenure unit">
                  {(['years', 'months'] as const).map((nextUnit) => (
                    <button
                      key={nextUnit}
                      type="button"
                      onClick={() => setUnit(nextUnit)}
                      aria-pressed={unit === nextUnit}
                      data-testid={`unit-${nextUnit}`}
                    >
                      {nextUnit}
                    </button>
                  ))}
                </div>
              </div>
              <p id={hintIds.tenure} className="field-hint">
                {unit === 'years' ? '1 to 30 years, whole numbers' : '1 to 360 months, whole numbers'}
              </p>
              {renderError('tenure', tenureError)}
            </div>
          </div>
        </form>
      </section>

      <section className="results-panel" aria-labelledby={`${id}-results-title`}>
        <h2 id={`${id}-results-title`}>Your monthly payment</h2>

        <div className="results-content" aria-live="polite" data-testid="results">
          {emi ? (
            <>
              <div className="emi-highlight">
                <p className="result-eyebrow">Monthly EMI</p>
                <p className="emi-amount" data-testid="emi-value">{formatINR(emi.emi)}</p>
                <p className="tenure-summary">
                  for {tenureMonths} month{tenureMonths === 1 ? '' : 's'} (
                  {(tenureMonths / 12).toFixed(1)} yrs)
                </p>
              </div>

              <dl className="result-list">
                <div>
                  <dt><Wallet aria-hidden="true" /> Total interest payable</dt>
                  <dd data-testid="interest-value">{formatINR(emi.totalInterest)}</dd>
                </div>
                <div>
                  <dt><Receipt aria-hidden="true" /> Total amount payable</dt>
                  <dd data-testid="total-value">{formatINR(emi.totalPayment)}</dd>
                </div>
              </dl>

              <div className="breakdown">
                <div
                  className="breakdown-bar"
                  role="img"
                  aria-label={`Principal ${principalShare.toFixed(1)} percent, interest ${(100 - principalShare).toFixed(1)} percent`}
                >
                  <span className="principal-bar" style={{ width: `${principalShare}%` }} />
                  <span className="interest-bar" style={{ width: `${100 - principalShare}%` }} />
                </div>
                <div className="breakdown-legend">
                  <span><i className="legend-dot principal-dot" /> Principal {formatINR(results.amount.ok ? results.amount.value : 0)}</span>
                  <span><i className="legend-dot interest-dot" /> Interest {formatINR(emi.totalInterest)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-results" data-testid="results-placeholder">
              <CircleDollarSign aria-hidden="true" />
              <p>Enter a valid amount, rate and tenure to see your monthly EMI, total interest, and total payment.</p>
            </div>
          )}
        </div>

        <p className="results-note">
          Calculated with the standard reducing-balance formula. Actual lender terms,
          fees, and taxes may differ.
        </p>
      </section>
    </div>
  );
}
