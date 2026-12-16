import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import CategoryBreakdown from './components/CategoryBreakdown.jsx';
import Cursor from './components/Cursor.jsx';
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

  // Scroll-reveal: cards fade/slide in as they enter the viewport.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const targets = document.querySelectorAll('.app-main .card, .app-footer');
    targets.forEach((el, i) => el.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 70}ms`));
    targets.forEach((el) => el.classList.add('reveal-init'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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
      <Cursor />
      <header className="app-header">
        <div className="container nav-inner">
          <a className="brand" href="#overview" aria-label="Expense Tracker home">
            <span className="brand-mark" aria-hidden="true">◈</span> tracker
          </a>
          <nav className="pill-nav" aria-label="Sections">
            <a href="#overview">Overview</a>
            <a href="#overview" className="is-active">Cash Flow</a>
            <a href="#categories">Categories</a>
            <a href="#transactions">Transactions</a>
          </nav>
          <div className="user-chip">
            <span className="user-avatar" aria-hidden="true">FA</span>
            <span className="user-meta">
              <strong>Filali Abdellah</strong>
              <small>Full Stack Developer</small>
            </span>
          </div>
        </div>
      </header>

      <main className="container app-main" id="overview">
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
