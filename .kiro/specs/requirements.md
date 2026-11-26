# Requirements — Expense & Budget Visualizer

## Overview

A mobile-first, client-side web application that lets users record daily expenses, monitor their total spending and budget, review transaction history, and visualize spending distribution by category — all without a backend or build tools.

---

## Functional Requirements

### FR-1 · Total Balance Display

| ID | Requirement |
|----|-------------|
| FR-1.1 | The app SHALL display a **TOTAL BALANCE** card prominently at the top of the page. |
| FR-1.2 | The balance SHALL reflect the sum of all recorded transactions formatted as USD currency (e.g., `$0.00`). |
| FR-1.3 | The balance SHALL update in real time whenever a transaction is added or deleted — no page reload required. |

---

### FR-2 · Add Transaction Form

| ID | Requirement |
|----|-------------|
| FR-2.1 | The form SHALL include an **Item Name** text input (free text, e.g., "Cilok"). |
| FR-2.2 | The form SHALL include an **Amount** numeric input accepting positive decimals (e.g., `14.94`). |
| FR-2.3 | The form SHALL include a **Category** dropdown with at least the default options: `Food`, `Transport`, `Fun`. |
| FR-2.4 | The form SHALL include a **Date** input (date picker, defaults to today). |
| FR-2.5 | Submission SHALL be blocked if any field is empty or if Amount is `≤ 0`. |
| FR-2.6 | Inline error messages SHALL appear below each invalid field. |
| FR-2.7 | On successful submission the form SHALL reset, the transaction list and balance SHALL update immediately, and the pie chart SHALL re-render. |

---

### FR-3 · Transaction History List

| ID | Requirement |
|----|-------------|
| FR-3.1 | All transactions SHALL be displayed in a scrollable list labeled **Transactions**. |
| FR-3.2 | Each item SHALL show: Item Name, formatted Amount, Category (as a colored badge), and Date. |
| FR-3.3 | Each item SHALL have a **Delete** button. Clicking it removes the transaction from state and `localStorage` and triggers an immediate UI + chart update. |
| FR-3.4 | When no transactions exist, an empty-state placeholder SHALL be displayed. |

---

### FR-4 · Spending by Category Pie Chart

| ID | Requirement |
|----|-------------|
| FR-4.1 | A **Pie Chart** (Chart.js) SHALL visualize spending grouped by category. |
| FR-4.2 | The chart SHALL include a legend showing each category and its color. |
| FR-4.3 | Tooltips SHALL display the category name, formatted amount, and percentage on hover. |
| FR-4.4 | The chart SHALL re-render automatically whenever transactions are added or deleted. |
| FR-4.5 | When no transactions exist, an empty-state placeholder SHALL be shown instead of the chart. |

---

### FR-5 · Data Persistence

| ID | Requirement |
|----|-------------|
| FR-5.1 | All transaction data SHALL be persisted in `localStorage` and survive page reloads without errors. |
| FR-5.2 | Custom categories SHALL also be persisted in `localStorage`. |
| FR-5.3 | User theme preference (dark/light) SHALL be persisted in `localStorage`. |
| FR-5.4 | Active month filter SHALL be persisted in `localStorage`. |
| FR-5.5 | Budget limit SHALL be persisted in `localStorage`. |

---

### FR-6 · Optional Feature — Custom Categories (#1)

| ID | Requirement |
|----|-------------|
| FR-6.1 | Users SHALL be able to add custom categories via an inline input panel revealed by a toggle button. |
| FR-6.2 | Custom categories SHALL appear in the category dropdown immediately after being added. |
| FR-6.3 | Duplicate category names (case-insensitive) SHALL be rejected with an error message. |
| FR-6.4 | Custom categories SHALL receive distinct, auto-assigned colors (visually separated from defaults). |
| FR-6.5 | Custom categories SHALL persist across page reloads via `localStorage`. |

---

### FR-7 · Optional Feature — Monthly Summary (#2)

| ID | Requirement |
|----|-------------|
| FR-7.1 | A **Monthly Summary** card SHALL display the total spending and transaction count for the selected period. |
| FR-7.2 | A dropdown SHALL allow filtering by specific month (populated from existing transaction dates). |
| FR-7.3 | A per-category breakdown (dot, name, bar, percentage, amount) SHALL be rendered inside the summary card. |
| FR-7.4 | Selecting a month SHALL update the transaction list, monthly total label, pie chart, and summary card simultaneously. |
| FR-7.5 | Selecting "All Months" SHALL show aggregate data across all transactions. |

---

### FR-8 · Optional Feature — Sort Transactions (#3)

| ID | Requirement |
|----|-------------|
| FR-8.1 | A **Sort** dropdown SHALL appear in the Transactions card header. |
| FR-8.2 | Available sort options SHALL be: Latest First (default), Amount Low→High, Amount High→Low, Category A–Z. |
| FR-8.3 | Changing the sort order SHALL re-render the transaction list immediately without altering stored data. |

---

### FR-9 · Optional Feature — Budget Limit & Highlights (#4)

| ID | Requirement |
|----|-------------|
| FR-9.1 | Users SHALL be able to set a budget limit via a collapsible panel on the balance card. |
| FR-9.2 | A progress bar SHALL show spending as a percentage of the budget (green < 80%, amber 80–99%, red ≥ 100%). |
| FR-9.3 | A status badge SHALL display: remaining budget (safe), remaining with warning (warning), or over-budget amount (danger). |
| FR-9.4 | The balance card SHALL emit a colored glow (amber or pulsing red) based on budget status. |
| FR-9.5 | Individual transactions that push cumulative spending over the limit SHALL be highlighted in the list with a warning badge. |
| FR-9.6 | Users SHALL be able to clear the budget limit, which removes all budget UI. |

---

### FR-10 · Optional Feature — Dark/Light Mode Toggle (#5)

| ID | Requirement |
|----|-------------|
| FR-10.1 | A toggle button in the header SHALL switch between dark and light themes. |
| FR-10.2 | The theme SHALL be applied via a `data-theme` attribute on `<body>` and driven by CSS custom properties. |
| FR-10.3 | The Chart.js legend text color SHALL update to match the active theme. |
| FR-10.4 | Theme preference SHALL persist in `localStorage` and restore on page load. |

---

## Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | **Performance:** All UI interactions (add, delete, sort, filter) SHALL complete with zero perceptible lag on modern mobile devices. |
| NFR-2 | **Accessibility:** All interactive elements SHALL have proper ARIA labels; dynamic regions SHALL use `aria-live` for screen reader announcements. |
| NFR-3 | **Responsiveness:** Layout SHALL be mobile-first. Bottom section SHALL stack on mobile and display as a 2-column grid on desktop (`≥ 1024px`). |
| NFR-4 | **Browser Compatibility:** App SHALL render correctly on Chrome, Firefox, Edge, and Safari (desktop and mobile). |
| NFR-5 | **No Build Tools:** Zero configuration, build steps, or package managers. The app SHALL run by opening `index.html` directly in a browser. |
| NFR-6 | **Security:** All user-supplied strings rendered to DOM SHALL be HTML-escaped to prevent XSS. |

---

## Technical Constraints

| Constraint | Rule |
|------------|------|
| TC-1 | Vanilla JS (ES6+) only — no frameworks or libraries except Chart.js via CDN. |
| TC-2 | Single files: exactly one `css/style.css` and one `js/app.js`. |
| TC-3 | Data persistence via browser `localStorage` only — no server, database, or cookies. |
| TC-4 | Chart.js loaded via CDN (`https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js`). |
