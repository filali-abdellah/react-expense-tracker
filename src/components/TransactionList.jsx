import { useDispatch, useSelector } from 'react-redux';
import {
  clearFilters,
  deleteTransaction,
  setFilter,
} from '../features/transactionsSlice.js';
import {
  CATEGORIES,
  computeTotals,
  filterTransactions,
  formatCurrency,
  formatDate,
} from '../lib/format.js';

/**
 * Search / filter controls plus the (filtered) transaction list.
 * `onEdit` lifts the chosen transaction up to App so the form can edit it.
 */
export default function TransactionList({ onEdit, editingId }) {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.transactions.items);
  const filters = useSelector((state) => state.transactions.filters);

  const visible = filterTransactions(items, filters);
  const visibleTotals = computeTotals(visible);
  const hasActiveFilters =
    filters.search !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.month !== '';

  function handleFilter(event) {
    dispatch(setFilter({ name: event.target.name, value: event.target.value }));
  }

  function handleDelete(tx) {
    if (window.confirm(`Delete "${tx.title}" (${formatCurrency(tx.amount)})?`)) {
      dispatch(deleteTransaction(tx.id));
    }
  }

  return (
    <section className="card" id="transactions" aria-label="Transactions">
      <div className="card-header">
        <h2>Transactions</h2>
        <p className="list-count">
          Showing {visible.length} of {items.length}
          {visible.length > 0 && (
            <>
              {' '}· net{' '}
              <strong className={visibleTotals.balance < 0 ? 'is-negative' : ''}>
                {formatCurrency(visibleTotals.balance)}
              </strong>
            </>
          )}
        </p>
      </div>

      <div className="filters">
        <div className="field field--search">
          <label htmlFor="filter-search">Search</label>
          <input
            id="filter-search"
            name="search"
            type="search"
            placeholder="Search title, category, note…"
            value={filters.search}
            onChange={handleFilter}
          />
        </div>

        <div className="field">
          <label htmlFor="filter-type">Type</label>
          <select id="filter-type" name="type" value={filters.type} onChange={handleFilter}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            name="category"
            value={filters.category}
            onChange={handleFilter}
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-month">Month</label>
          <input
            id="filter-month"
            name="month"
            type="month"
            value={filters.month}
            onChange={handleFilter}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn--ghost filters-clear"
            onClick={() => dispatch(clearFilters())}
          >
            Clear filters
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="empty-note">
          No transactions yet. Add your first one with the form above.
        </p>
      ) : visible.length === 0 ? (
        <p className="empty-note">No transactions match the current filters.</p>
      ) : (
        <ul className="transaction-list">
          {visible.map((tx) => (
            <li
              key={tx.id}
              className={`transaction-row ${tx.id === editingId ? 'is-editing' : ''}`}
            >
              <div className="transaction-main">
                <p className="transaction-title">{tx.title}</p>
                <p className="transaction-meta">
                  <span className={`badge badge--${tx.type}`}>{tx.category}</span>
                  <span>{formatDate(tx.date)}</span>
                  {tx.note && <span className="transaction-note">{tx.note}</span>}
                </p>
              </div>

              <p className={`transaction-amount ${tx.type === 'income' ? 'is-income' : 'is-expense'}`}>
                {tx.type === 'income' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </p>

              <div className="transaction-actions">
                <button
                  type="button"
                  className="btn btn--small btn--ghost"
                  onClick={() => onEdit(tx)}
                  aria-label={`Edit ${tx.title}`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--danger-ghost"
                  onClick={() => handleDelete(tx)}
                  aria-label={`Delete ${tx.title}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
