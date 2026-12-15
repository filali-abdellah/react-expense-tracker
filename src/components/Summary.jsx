import { useSelector } from 'react-redux';
import {
  computeTotals,
  currentMonthKey,
  formatCurrency,
  formatMonth,
  monthlySummary,
} from '../lib/format.js';

/**
 * Headline cards: overall balance / income / expenses, plus a summary for
 * the month currently selected in the filters (or this month by default).
 */
export default function Summary() {
  const items = useSelector((state) => state.transactions.items);
  const selectedMonth = useSelector((state) => state.transactions.filters.month);

  const totals = computeTotals(items);
  const monthKey = selectedMonth || currentMonthKey();
  const month = monthlySummary(items, monthKey);

  return (
    <section aria-label="Summary">
      <div className="summary-grid">
        <article className="card summary-card summary-card--balance">
          <p className="summary-label">Total balance</p>
          <p className={`summary-value ${totals.balance < 0 ? 'is-negative' : ''}`}>
            {formatCurrency(totals.balance)}
          </p>
          <p className="summary-hint">{totals.count} transaction{totals.count === 1 ? '' : 's'} recorded</p>
        </article>

        <article className="card summary-card">
          <p className="summary-label">Income</p>
          <p className="summary-value is-income">+{formatCurrency(totals.income)}</p>
          <p className="summary-hint">All time</p>
        </article>

        <article className="card summary-card">
          <p className="summary-label">Expenses</p>
          <p className="summary-value is-expense">-{formatCurrency(totals.expense)}</p>
          <p className="summary-hint">All time</p>
        </article>
      </div>

      <div className="card monthly-card">
        <h2>{formatMonth(monthKey)} summary</h2>
        <dl className="monthly-stats">
          <div>
            <dt>Income</dt>
            <dd className="is-income">+{formatCurrency(month.income)}</dd>
          </div>
          <div>
            <dt>Expenses</dt>
            <dd className="is-expense">-{formatCurrency(month.expense)}</dd>
          </div>
          <div>
            <dt>Net</dt>
            <dd className={month.balance < 0 ? 'is-negative' : ''}>
              {formatCurrency(month.balance)}
            </dd>
          </div>
          <div>
            <dt>Transactions</dt>
            <dd>{month.count}</dd>
          </div>
        </dl>
        {month.count === 0 && (
          <p className="empty-note">No transactions in {formatMonth(monthKey)} yet.</p>
        )}
      </div>
    </section>
  );
}
