import { configureStore } from '@reduxjs/toolkit';
import transactionsReducer, { STORAGE_KEY } from './features/transactionsSlice.js';

export const store = configureStore({
  reducer: {
    transactions: transactionsReducer,
  },
});

// Persist transactions to localStorage whenever they change, so the data
// survives a page reload. Filters are intentionally not persisted.
let lastItems = store.getState().transactions.items;
store.subscribe(() => {
  const { items } = store.getState().transactions;
  if (items !== lastItems) {
    lastItems = items;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or unavailable (e.g. private mode) — the app still
      // works for the current session.
    }
  }
});
