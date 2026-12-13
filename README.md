# Finova — Loan EMI Calculator

A modern, responsive EMI calculator built with React and TypeScript. Enter a loan amount, annual interest rate, and tenure to instantly calculate the monthly EMI, total interest, and total repayment using the reducing-balance formula.

The interface is designed for quick financial planning with an Indian currency format, year/month tenure options, an adjustable loan amount slider, clear validation feedback, and a responsive mobile-friendly layout.

![Loan EMI Calculator](docs/screenshots/result.png)

## Features

- Calculate monthly EMI, total interest, and total repayment
- Switch tenure between years and months
- Adjust the loan amount with a range slider
- Support for Indian number formatting, including comma-separated amounts
- Instant validation for invalid or out-of-range values
- Clear reset control to start a new calculation
- Responsive, accessible interface for desktop and mobile
- Special handling for 0% interest loans
- Visual breakdown of principal and interest

## Tech Stack

- React 19
- TypeScript
- Vite
- Lucide React
- Vitest
- React Testing Library

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Available Scripts

```bash
npm run dev       # Start the development server
npm run build     # Type-check and create a production build
npm run preview   # Preview the production build locally
npm test          # Run all tests once
npm run test:watch # Run tests in watch mode
npm run lint      # Run Oxlint
```

## EMI Formula

The calculator uses the standard reducing-balance formula:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

P = loan amount
r = monthly interest rate = annual rate / 12 / 100
n = tenure in months

Total payment  = EMI × n
Total interest = Total payment - P
```

For a 0% interest rate, the EMI is calculated as:

```text
EMI = loan amount / tenure in months
```

## Validation Rules

| Field | Accepted Values |
|---|---|
| Loan amount | ₹1,000 to ₹1,00,00,000, up to 2 decimals |
| Annual interest rate | 0% to 50%, up to 2 decimals |
| Tenure in years | 1 to 30, whole numbers |
| Tenure in months | 1 to 360, whole numbers |

The amount field accepts both regular and Indian comma formats, such as `100000` and `1,00,000`.

## Test Coverage

The project includes 70 automated tests covering:

- EMI and total-payment calculations
- 0% and standard-interest cases
- Years-to-months tenure conversion
- Indian comma-separated amounts
- Input validation and field boundaries
- Reset behavior
- Screen-reader-friendly error associations

```bash
npm test
```

## Project Structure

```text
src/
├── components/
│   ├── EmiCalculator.tsx       # Calculator interface and state
│   ├── EmiCalculator.css       # Calculator component styles
│   └── EmiCalculator.test.tsx  # Component tests
├── lib/
│   ├── emi.ts                  # EMI calculation logic
│   ├── emi.test.ts             # EMI unit tests
│   ├── format.ts               # Indian currency formatting
│   ├── validate.ts             # Input validation
│   └── validate.test.ts        # Validation unit tests
├── test/
│   └── setup.ts                # Vitest test setup
├── App.tsx                     # Page composition
├── index.css                   # Global styles
└── main.tsx                    # React entry point
docs/                           # Requirements and QA documentation
```

## QA Documentation

- [Requirements and assumptions](docs/01-REQUIREMENTS.md)
- [Test plan](docs/02-TEST_PLAN.md)
- [Test scenarios](docs/03-TEST_SCENARIOS.md)
- [Test cases and traceability matrix](docs/04-TEST_CASES.md)
- [Test summary report](docs/05-TEST_SUMMARY_REPORT.md)

## Disclaimer

This tool provides estimates for informational and planning purposes only. It assumes a fixed interest rate for the full tenure and does not include processing fees, taxes, insurance, or other lender-specific charges. Actual loan terms may vary.
