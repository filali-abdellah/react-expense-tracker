import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import CategoryBreakdown from './components/CategoryBreakdown.jsx';
import Summary from './components/Summary.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import TransactionList from './components/TransactionList.jsx';
import {
  clearAllTransactions,
  resetToSampleData,
} from './features/transactionsSlice.js';

export default function App() {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(null);
  const formRef = useRef(null);

  function handleEdit(transaction) {
    setEditing(transaction);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleResetSample() {
    if (window.confirm('Replace all transactions with the sample data?')) {
      setEditing(null);
      dispatch(resetToSampleData());
    }
  }

  function handleClearAll() {
    if (window.confirm('Delete ALL transactions? This cannot be undone.')) {
      setEditing(null);
      dispatch(clearAllTransactions());
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>Expense Tracker</h1>
          <p className="app-subtitle">
            Track income and expenses, see where your money goes each month.
            Your data stays in your browser (localStorage).
          </p>
        </div>
      </header>

      <main className="container app-main">
        <Summary />

        <div className="layout-grid">
          <div ref={formRef} className="layout-form">
            <TransactionForm editing={editing} onDone={() => setEditing(null)} />
          </div>
          <CategoryBreakdown />
        </div>

        <TransactionList onEdit={handleEdit} editingId={editing?.id} />
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <p>
            Built with React + Redux Toolkit by{' '}
            <a href="https://github.com/filali-abdellah" target="_blank" rel="noreferrer">
              Filali Abdellah
            </a>
            .
          </p>
          <div className="footer-actions">
            <button type="button" className="btn btn--small btn--ghost" onClick={handleResetSample}>
              Restore sample data
            </button>
            <button type="button" className="btn btn--small btn--danger-ghost" onClick={handleClearAll}>
              Clear all data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
