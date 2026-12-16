import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  cashFlowSeries,
  computeTotals,
  currentMonthKey,
  formatCurrency,
  formatMonth,
  monthlySummary,
  savingsRate,
} from '../lib/format.js';

/** Small SVG progress ring with a percentage in the middle. */
function Ring({ percent, label }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 15.5;
  const circumference = 2 * Math.PI * radius;
  return (
    <span className="ring" role="img" aria-label={`${label}: ${Math.round(clamped)}%`}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="ring-track" cx="18" cy="18" r={radius} />
        <circle
          className="ring-value"
          cx="18"
          cy="18"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <span className="ring-text">{Math.round(clamped)}%</span>
    </span>
  );
}

/** Smooth SVG path through points (simple catmull-rom -> bezier). */
function smoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/**
 * Cash-flow dashboard header, inspired by dark finance dashboards:
 * big balance, daily spend/revenue meters, ring stat cards and a green
 * area chart — every number derived from the real transactions.
 */
export default function Summary() {
  const items = useSelector((state) => state.transactions.items);
  const selectedMonth = useSelector((state) => state.transactions.filters.month);
  const [seriesFilter, setSeriesFilter] = useState('all'); // all | income | expense

  const totals = computeTotals(items);
  const monthKey = selectedMonth || currentMonthKey();
  const month = monthlySummary(items, monthKey);
  const series = cashFlowSeries(items, 6);
  const kept = savingsRate(month.income, month.expense);
  const spentShare = month.income > 0 ? (month.expense / month.income) * 100 : 0;

  // Daily averages for the selected month, metered against the bigger one.
  const daysInMonth = new Date(
    Number(monthKey.slice(0, 4)),
    Number(monthKey.slice(5, 7)),
    0,
  ).getDate();
  const dailySpend = month.expense / daysInMonth;
  const dailyRevenue = month.income / daysInMonth;
  const meterMax = Math.max(dailySpend, dailyRevenue, 1);

  // Chart geometry (viewBox units).
  const W = 720;
  const H = 260;
  const PAD = 14;
  const maxValue = Math.max(...series.flatMap((m) => [m.income, m.expense]), 1);
  const x = (i) => PAD + (i * (W - PAD * 2)) / (series.length - 1);
  const y = (v) => H - 26 - (v / maxValue) * (H - 56);
  const incomePoints = series.map((m, i) => [x(i), y(m.income)]);
  const expensePoints = series.map((m, i) => [x(i), y(m.expense)]);
  const incomeLine = smoothPath(incomePoints);
  const incomeArea = `${incomeLine} L ${x(series.length - 1)} ${H - 26} L ${x(0)} ${H - 26} Z`;
  const expenseLine = smoothPath(expensePoints);
  const showIncome = seriesFilter !== 'expense';
  const showExpense = seriesFilter !== 'income';

  return (
    <section aria-label="Cash flow dashboard" className="dashboard">
      <div className="dash-hero card">
        <div className="dash-title">
          <h1>
            Cash
            <br />
            Management
          </h1>
          <p className="dash-subtitle">
            Income, expenses and savings — your data stays in your browser.
          </p>
        </div>

        <div className="dash-balance">
          <p className="dash-label">Total balance</p>
          <p className={`dash-balance-value ${totals.balance < 0 ? 'is-negative' : ''}`}>
            {formatCurrency(totals.balance)}
          </p>
          <p className="dash-hint">
            {totals.count} transaction{totals.count === 1 ? '' : 's'} recorded
          </p>
        </div>

        <div className="dash-meters">
          <div className="meter">
            <p className="dash-label">Daily spend · {formatMonth(monthKey)}</p>
            <div className="meter-track">
              <span
                className="meter-fill meter-fill--spend"
                style={{ width: `${(dailySpend / meterMax) * 100}%` }}
              />
            </div>
            <p className="meter-value">{formatCurrency(dailySpend)} / day</p>
          </div>
          <div className="meter">
            <p className="dash-label">Daily revenue · {formatMonth(monthKey)}</p>
            <div className="meter-track">
              <span
                className="meter-fill meter-fill--revenue"
                style={{ width: `${(dailyRevenue / meterMax) * 100}%` }}
              />
            </div>
            <p className="meter-value">{formatCurrency(dailyRevenue)} / day</p>
          </div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-stats">
          <article className="card stat-card">
            <div>
              <p className="dash-label">Income · {formatMonth(monthKey)}</p>
              <p className="stat-value is-income">+{formatCurrency(month.income)}</p>
            </div>
            <Ring percent={kept} label="Savings rate" />
          </article>

          <article className="card stat-card">
            <div>
              <p className="dash-label">Expenses · {formatMonth(monthKey)}</p>
              <p className="stat-value is-expense">-{formatCurrency(month.expense)}</p>
            </div>
            <Ring percent={spentShare} label="Share of income spent" />
          </article>

          <article className="card stat-card">
            <div>
              <p className="dash-label">Transactions</p>
              <p className="stat-value">{month.count}</p>
              <p className="dash-hint">this month · {totals.count} all time</p>
            </div>
            <span className="mini-bars" aria-hidden="true">
              {series.map((m) => (
                <span
                  key={m.month}
                  className={m.net >= 0 ? 'mini-bar is-up' : 'mini-bar is-down'}
                  style={{
                    height: `${18 + Math.min(82, (Math.abs(m.net) / maxValue) * 82)}%`,
                  }}
                />
              ))}
            </span>
          </article>
        </div>

        <article className="card chart-card">
          <div className="chart-head">
            <div className="pill-group" role="group" aria-label="Chart series">
              {[
                ['all', 'All'],
                ['income', 'Revenue'],
                ['expense', 'Expenses'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`pill ${seriesFilter === value ? 'is-active' : ''}`}
                  onClick={() => setSeriesFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="dash-hint">Last 6 months</p>
          </div>

          <div className="chart-wrap">
            <svg
              className="chart"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`Cash flow chart. This month income ${formatCurrency(month.income)}, expenses ${formatCurrency(month.expense)}, net ${formatCurrency(month.balance)}.`}
            >
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#4ade80" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75].map((f) => (
                <line
                  key={f}
                  className="chart-grid"
                  x1={PAD}
                  x2={W - PAD}
                  y1={H - 26 - f * (H - 56)}
                  y2={H - 26 - f * (H - 56)}
                />
              ))}
              {showIncome && (
                <path className="chart-area" d={incomeArea} fill="url(#incomeGradient)" />
              )}
              {showIncome && <path className="chart-line chart-line--income" d={incomeLine} />}
              {showExpense && <path className="chart-line chart-line--expense" d={expenseLine} />}
              {series.map((m, i) => (
                <text key={m.month} className="chart-label" x={x(i)} y={H - 6} textAnchor="middle">
                  {m.label}
                </text>
              ))}
            </svg>

            <aside className="net-card" aria-label="Net this month">
              <p className="net-label">Net · {formatMonth(monthKey)}</p>
              <p className="net-value">{formatCurrency(month.balance)}</p>
              <p className="net-hint">
                {month.income > 0
                  ? `You kept ${Math.round(kept)}% of your income`
                  : 'Add income to see your savings rate'}
              </p>
            </aside>
          </div>
        </article>
      </div>
    </section>
  );
}
