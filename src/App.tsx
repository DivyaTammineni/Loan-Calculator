import { Landmark } from 'lucide-react';
import EmiCalculator from './components/EmiCalculator';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="page-width">
          <div className="topbar">
            <div className="brand">
              <span className="brand-icon">
                <Landmark aria-hidden="true" />
              </span>
              <span>Finova</span>
            </div>
            <span className="secure-label">
              <span aria-hidden="true" />
              Secure calculation
            </span>
          </div>
          <div className="hero-copy">
            <p className="hero-kicker">SMART LOAN PLANNER</p>
            <h1>Plan your loan.<br />Own your future.</h1>
            <p className="hero-description">
              Get a clear picture of your monthly EMI and the total cost of your loan in seconds.
            </p>
          </div>
        </div>
      </header>

      <main className="page-width page-main">
        <EmiCalculator />
      </main>

      <footer className="site-footer">
        <p className="page-width">
          Estimates only — not financial advice. Rates and terms may vary by lender.
        </p>
      </footer>
    </div>
  );
}
