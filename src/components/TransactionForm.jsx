import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { addTransaction, updateTransaction } from '../features/transactionsSlice.js';
import { CATEGORIES, validateTransaction } from '../lib/format.js';

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const emptyValues = () => ({
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food',
  date: todayIso(),
  note: '',
});

/**
 * Add a new transaction, or edit an existing one when `editing` is set.
 * `onDone` is called after a successful save or a cancel.
 */
export default function TransactionForm({ editing, onDone }) {
  const dispatch = useDispatch();
  const [values, setValues] = useState(emptyValues);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (editing) {
      setValues({
        title: editing.title,
        amount: String(editing.amount),
        type: editing.type,
        category: editing.category,
        date: editing.date,
        note: editing.note || '',
      });
    } else {
      setValues(emptyValues());
    }
    setError(null);
  }, [editing]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateTransaction(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (editing) {
      dispatch(updateTransaction({ id: editing.id, ...values }));
    } else {
      dispatch(addTransaction(values));
    }
    setValues(emptyValues());
    setError(null);
    onDone?.();
  }

  function handleCancel() {
    setValues(emptyValues());
    setError(null);
    onDone?.();
  }

  return (
    <section className="card" id="add-transaction" aria-label={editing ? 'Edit transaction' : 'Add transaction'}>
      <h2>{editing ? 'Edit transaction' : 'Add transaction'}</h2>

      <form className="transaction-form" onSubmit={handleSubmit} noValidate>
        <div className="field field--wide">
          <label htmlFor="tx-title">Title</label>
          <input
            id="tx-title"
            name="title"
            type="text"
            placeholder="e.g. Groceries"
            value={values.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="tx-amount">Amount (MAD)</label>
          <input
            id="tx-amount"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={values.amount}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="tx-type">Type</label>
          <select id="tx-type" name="type" value={values.type} onChange={handleChange}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="tx-category">Category</label>
          <select
            id="tx-category"
            name="category"
            value={values.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="tx-date">Date</label>
          <input
            id="tx-date"
            name="date"
            type="date"
            value={values.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field field--wide">
          <label htmlFor="tx-note">Note (optional)</label>
          <input
            id="tx-note"
            name="note"
            type="text"
            placeholder="Anything worth remembering?"
            value={values.note}
            onChange={handleChange}
          />
        </div>

        {error && (
          <p className="form-error field--wide" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions field--wide">
          <button type="submit" className="btn btn--primary">
            {editing ? 'Save changes' : 'Add transaction'}
          </button>
          {editing && (
            <button type="button" className="btn btn--ghost" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
