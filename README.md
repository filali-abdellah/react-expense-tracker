# React Expense Tracker

A dark cash-management dashboard built with **React** and **Redux Toolkit** — big balance
header, daily spend/revenue meters, ring stat cards and a green cash-flow area chart
(custom SVG, no chart library), with amounts in **MAD**.
Add income and expenses, organize them by category, filter and search your history,
and see at a glance where your money goes each month. All data is stored locally in
your browser (`localStorage`) — no account, no backend, no tracking.

> Built by [Filali Abdellah](https://github.com/filali-abdellah), a Web Full Stack
> student (OFPPT Développement Digital), as a portfolio project demonstrating
> React state management with Redux Toolkit.

## Features

- **Add, edit and delete transactions** — title, amount, income/expense type,
  category, date and an optional note, with form validation.
- **Categories** — Salary, Freelance, Food, Transport, Housing, Utilities,
  Entertainment, Health, Education, Shopping and Other.
- **Cash-flow dashboard** — total balance, daily spend/revenue meters, savings-rate
  rings and a 6-month income vs expenses area chart, all derived from your data.
- **Monthly summary** — income, expenses, net result and transaction count for the
  current month (or any month you select in the filters).
- **Category breakdown** — per-category totals with percentages, drawn with plain
  CSS bars (no chart library). Toggle between expenses and income.
- **Search & filters** — free-text search (title, category, note) combined with
  type, category and month filters, plus a running net total for the filtered view.
- **localStorage persistence** — your transactions survive page reloads. A few
  realistic sample transactions are seeded on first load so the UI is never empty;
  you can restore the sample data or clear everything from the footer.
- **Responsive, custom CSS** — works on mobile and desktop, no CSS framework.
- **Tested core logic** — totals, filtering, monthly summaries and the category
  breakdown live in a pure module covered by Node's built-in test runner.

## Tech stack

| Tool | Purpose |
| --- | --- |
| [React 19](https://react.dev/) | UI components |
| [Redux Toolkit](https://redux-toolkit.js.org/) + [React Redux](https://react-redux.js.org/) | Global state (transactions + filters) |
| [Vite](https://vite.dev/) | Dev server and production build |
| JavaScript (ES modules) | Application code |
| Custom CSS | Styling — no framework, no chart library |
| `localStorage` | Client-side persistence |
| Node test runner (`node --test`) | Unit tests for the pure logic |

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) 18 or newer and npm.

```bash
# 1. Clone the repository, then move into the project folder
cd react-expense-tracker

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:5173)
npm run dev
```

Other scripts:

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build locally
npm test         # run the logic tests (node --test, no extra dependencies)
```

## Project structure

```text
react-expense-tracker/
├── index.html                  # Vite entry page
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx                # React root + Redux Provider
│   ├── App.jsx                 # Page layout, edit state, footer actions
│   ├── store.js                # Redux store + localStorage persistence
│   ├── index.css               # All styles (custom CSS)
│   ├── features/
│   │   └── transactionsSlice.js  # Redux slice: CRUD, filters, seed data
│   ├── components/
│   │   ├── Summary.jsx           # Balance cards + monthly summary
│   │   ├── TransactionForm.jsx   # Add / edit transaction form
│   │   ├── TransactionList.jsx   # Search, filters and transaction list
│   │   └── CategoryBreakdown.jsx # CSS-bar category breakdown
│   └── lib/
│       └── format.js           # Pure logic: formatting, totals, filters
└── tests/
    └── logic.test.js           # Node test-runner tests for src/lib/format.js
```

## How it works

- **State** lives in a single Redux Toolkit slice (`transactions`): the list of
  transactions plus the current search/filter values. Components read state with
  `useSelector` and change it by dispatching slice actions.
- **Persistence**: `src/store.js` subscribes to the store and writes the
  transactions array to `localStorage` whenever it changes. On first load (nothing
  stored yet), the slice seeds a handful of sample transactions dated in the
  current month.
- **Pure logic**: currency/date formatting, totals, filtering, monthly summaries
  and the category breakdown are plain functions in `src/lib/format.js` with no
  React or browser dependencies, which is what makes them directly testable with
  `node --test`.

## Screenshots

_Screenshots coming soon — run `npm run dev` to see the app locally in the meantime._

## Author

**Filali Abdellah** — Web Full Stack developer (React, Laravel, PHP, JavaScript, MySQL, MongoDB)

- GitHub: [github.com/filali-abdellah](https://github.com/filali-abdellah)
- Fiverr: [fiverr.com/filaliabdel1](https://www.fiverr.com/filaliabdel1)

## License

[MIT](LICENSE) © 2026 Filali Abdellah
