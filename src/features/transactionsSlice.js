import { createSlice } from '@reduxjs/toolkit';

export const STORAGE_KEY = 'react-expense-tracker:transactions:v1';

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** ISO date (YYYY-MM-DD) `daysAgo` days before today, never before the 1st
 *  of the current month, so the monthly summary is populated on first load. */
function recentDate(daysAgo) {
  const now = new Date();
  const day = Math.max(1, now.getDate() - daysAgo);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${String(day).padStart(2, '0')}`;
}

/** Realistic starter data, shown only on the very first visit. */
function seedTransactions() {
  return [
    { id: makeId(), title: 'Monthly salary', amount: 2500, type: 'income', category: 'Salary', date: recentDate(14), note: '' },
    { id: makeId(), title: 'Freelance landing page', amount: 450, type: 'income', category: 'Freelance', date: recentDate(6), note: 'Client project — first payment' },
    { id: makeId(), title: 'Rent', amount: 800, type: 'expense', category: 'Housing', date: recentDate(13), note: '' },
    { id: makeId(), title: 'Groceries', amount: 132.4, type: 'expense', category: 'Food', date: recentDate(4), note: 'Weekly shop' },
    { id: makeId(), title: 'Electricity & internet', amount: 96.75, type: 'expense', category: 'Utilities', date: recentDate(9), note: '' },
    { id: makeId(), title: 'Bus pass', amount: 30, type: 'expense', category: 'Transport', date: recentDate(11), note: 'Monthly pass' },
    { id: makeId(), title: 'Online course', amount: 49, type: 'expense', category: 'Education', date: recentDate(3), note: 'React deep dive' },
    { id: makeId(), title: 'Coffee with friends', amount: 18.5, type: 'expense', category: 'Entertainment', date: recentDate(1), note: '' },
  ];
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return seedTransactions(); // first visit
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedTransactions();
  } catch {
    return seedTransactions();
  }
}

const initialState = {
  items: loadTransactions(),
  filters: {
    search: '',
    type: 'all', // 'all' | 'income' | 'expense'
    category: 'all',
    month: '', // '' = all months, otherwise 'YYYY-MM'
  },
};

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    addTransaction: {
      reducer(state, action) {
        state.items.push(action.payload);
      },
      prepare(values) {
        return {
          payload: {
            id: makeId(),
            title: values.title.trim(),
            amount: Number(values.amount),
            type: values.type,
            category: values.category,
            date: values.date,
            note: (values.note || '').trim(),
          },
        };
      },
    },
    updateTransaction(state, action) {
      const { id, ...changes } = action.payload;
      const existing = state.items.find((tx) => tx.id === id);
      if (!existing) return;
      Object.assign(existing, {
        ...changes,
        title: changes.title.trim(),
        amount: Number(changes.amount),
        note: (changes.note || '').trim(),
      });
    },
    deleteTransaction(state, action) {
      state.items = state.items.filter((tx) => tx.id !== action.payload);
    },
    setFilter(state, action) {
      const { name, value } = action.payload;
      if (name in state.filters) state.filters[name] = value;
    },
    clearFilters(state) {
      state.filters = { search: '', type: 'all', category: 'all', month: '' };
    },
    resetToSampleData(state) {
      state.items = seedTransactions();
    },
    clearAllTransactions(state) {
      state.items = [];
    },
  },
});

export const {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setFilter,
  clearFilters,
  resetToSampleData,
  clearAllTransactions,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
