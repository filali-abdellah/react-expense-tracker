// Pure helpers for formatting and transaction maths.
//
// This module has no React / Redux / browser dependencies, so it can be
// imported directly by Node's built-in test runner (see tests/logic.test.js).

export const CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Shopping',
  'Other',
];

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'MAD',
});

/** Format a number as a MAD currency string, e.g. 1234.5 -> "MAD 1,234.50". */
export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return currencyFormatter.format(value);
}

/** Format an ISO date string (YYYY-MM-DD) as e.g. "Dec 15, 2026". */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  // Parse as local time (not UTC) so the displayed day never shifts.
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** "2026-12-15" -> "2026-12" (the month key used for filtering/summaries). */
export function monthKeyOf(isoDate) {
  return typeof isoDate === 'string' ? isoDate.slice(0, 7) : '';
}

/** Month key ("YYYY-MM") for a Date object; defaults to today. */
export function currentMonthKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}

/** Human label for a month key, e.g. "2026-12" -> "December 2026". */
export function formatMonth(monthKey) {
  const [year, month] = String(monthKey).split('-').map(Number);
  if (!year || !month) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });
}

/**
 * Total income, total expenses and the resulting balance.
 * Amounts are stored as positive numbers; `type` carries the sign.
 */
export function computeTotals(transactions) {
  let income = 0;
  let expense = 0;
  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') income += amount;
    else if (tx.type === 'expense') expense += amount;
  }
  return {
    income: round2(income),
    expense: round2(expense),
    balance: round2(income - expense),
    count: transactions.length,
  };
}

/**
 * Filter transactions by free-text search, type, category and month.
 * Any filter left empty / "all" matches everything.
 * Results are sorted newest first (date desc, then insertion order).
 */
export function filterTransactions(transactions, filters = {}) {
  const search = (filters.search || '').trim().toLowerCase();
  const type = filters.type || 'all';
  const category = filters.category || 'all';
  const month = filters.month || '';

  return transactions
    .filter((tx) => {
      if (type !== 'all' && tx.type !== type) return false;
      if (category !== 'all' && tx.category !== category) return false;
      if (month && monthKeyOf(tx.date) !== month) return false;
      if (search) {
        const haystack = `${tx.title} ${tx.category} ${tx.note || ''}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Income / expense / net for a single month ("YYYY-MM"). */
export function monthlySummary(transactions, monthKey) {
  const inMonth = transactions.filter((tx) => monthKeyOf(tx.date) === monthKey);
  return { month: monthKey, ...computeTotals(inMonth) };
}

/**
 * Per-category totals for one transaction type (expenses by default),
 * sorted largest first, each with its share of the type's total.
 * Returns [{ category, total, count, percentage }].
 */
export function categoryBreakdown(transactions, type = 'expense') {
  const byCategory = new Map();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    const amount = Number(tx.amount) || 0;
    grandTotal += amount;
    const entry = byCategory.get(tx.category) || {
      category: tx.category,
      total: 0,
      count: 0,
    };
    entry.total += amount;
    entry.count += 1;
    byCategory.set(tx.category, entry);
  }

  return [...byCategory.values()]
    .map((entry) => ({
      ...entry,
      total: round2(entry.total),
      percentage: grandTotal > 0 ? round2((entry.total / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Validate raw form values. Returns an error message, or null when valid. */
export function validateTransaction(values) {
  if (!values.title || !values.title.trim()) return 'Please enter a title.';
  const amount = Number(values.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Please enter an amount greater than 0.';
  }
  if (values.type !== 'income' && values.type !== 'expense') {
    return 'Please choose income or expense.';
  }
  if (!CATEGORIES.includes(values.category)) return 'Please choose a category.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date || '')) return 'Please pick a date.';
  return null;
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Income / expenses / net for each of the last `months` calendar months
 * (oldest first), ending with the month of `endDate`. Months with no
 * transactions come back as zeroes so charts always have a full axis.
 * Returns [{ month, label, income, expense, net }].
 */
export function cashFlowSeries(transactions, months = 6, endDate = new Date()) {
  const series = [];
  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(endDate.getFullYear(), endDate.getMonth() - offset, 1);
    const key = currentMonthKey(date);
    const totals = monthlySummary(transactions, key);
    series.push({
      month: key,
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      income: totals.income,
      expense: totals.expense,
      net: totals.balance,
    });
  }
  return series;
}

/** Share of income kept after expenses, as a percentage (0 when no income). */
export function savingsRate(income, expense) {
  if (!income || income <= 0) return 0;
  return round2(((income - expense) / income) * 100);
}
