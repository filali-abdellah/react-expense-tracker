import { useState } from 'react';
import { useSelector } from 'react-redux';
import { categoryBreakdown, formatCurrency } from '../lib/format.js';

/**
 * Spending (or earning) per category, drawn with plain CSS bars —
 * no chart library needed.
 */
export default function CategoryBreakdown() {
  const items = useSelector((state) => state.transactions.items);
  const [type, setType] = useState('expense');

  const breakdown = categoryBreakdown(items, type);
  const max = breakdown.length > 0 ? breakdown[0].total : 0;

  return (
    <section className="card" id="categories" aria-label="Category breakdown">
      <div className="card-header">
        <h2>Category breakdown</h2>
        <div className="segmented" role="group" aria-label="Breakdown type">
          <button
            type="button"
            className={type === 'expense' ? 'is-active' : ''}
            onClick={() => setType('expense')}
          >
            Expenses
          </button>
          <button
            type="button"
            className={type === 'income' ? 'is-active' : ''}
            onClick={() => setType('income')}
          >
            Income
          </button>
        </div>
      </div>

      {breakdown.length === 0 ? (
        <p className="empty-note">No {type} transactions yet — add one to see the breakdown.</p>
      ) : (
        <ul className="breakdown-list">
          {breakdown.map((entry) => (
            <li key={entry.category} className="breakdown-row">
              <div className="breakdown-meta">
                <span className="breakdown-category">
                  {entry.category}
                  <span className="breakdown-count">
                    {' '}· {entry.count} item{entry.count === 1 ? '' : 's'}
                  </span>
                </span>
                <span className="breakdown-amount">
                  {formatCurrency(entry.total)}
                  <span className="breakdown-percent"> ({entry.percentage}%)</span>
                </span>
              </div>
              <div
                className="breakdown-bar"
                role="img"
                aria-label={`${entry.category}: ${entry.percentage}% of ${type}s`}
              >
                <span
                  className={`breakdown-fill ${type === 'income' ? 'is-income-fill' : 'is-expense-fill'}`}
                  style={{ width: `${max > 0 ? (entry.total / max) * 100 : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
