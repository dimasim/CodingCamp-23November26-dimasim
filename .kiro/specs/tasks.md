# Tasks — Expense & Budget Visualizer

## Overview

Implementation is split into **5 phases** mirroring the Kiro Spec execution workflow:
1. Scaffold & Project Setup
2. HTML Structure
3. CSS Styling
4. Core JavaScript Logic (MVP)
5. Optional Features

Each task includes its status, affected files, and the specific requirements it satisfies.

---

## Phase 1 — Scaffold & Project Setup

### TASK-01 · Verify file structure
- **Status:** ✅ Done
- **Files:** `index.html`, `css/style.css`, `js/app.js`
- **Description:** Confirm the three required files exist in their correct directories. No additional `.js` or `.css` files are created. The `.kiro/` directory is left intact.
- **Satisfies:** TC-2

---

### TASK-02 · Add Chart.js CDN to `index.html`
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Add a `<script>` tag in `<head>` pointing to Chart.js 4.4.0 via jsDelivr CDN with the `defer` attribute. Add the app stylesheet `<link>` and `app.js` `<script defer>` references.
- **Satisfies:** TC-4, TC-1

---

## Phase 2 — HTML Structure

### TASK-03 · Build the page skeleton
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Create semantic HTML5 structure:
  - `<header>` with app title and theme toggle button
  - `<main>` with a `.container` wrapper
  - `<footer>` with attribution text
  - Correct `lang`, `charset`, `viewport`, and `meta description` attributes
- **Satisfies:** NFR-2, NFR-4

---

### TASK-04 · Total Balance card markup
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Add `.card--balance` section containing:
  - `#totalBalance` paragraph
  - Budget progress bar (`#budgetProgress`, `#budgetProgressFill`, ARIA `role="progressbar"`)
  - Budget status badge (`#budgetStatus`, `aria-live="polite"`)
  - Budget setter toggle button and collapsible panel (`#budgetPanel`)
- **Satisfies:** FR-1.1, FR-9.1–FR-9.6, NFR-2

---

### TASK-05 · Monthly Summary card markup
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Add `.card--summary` section with period label (`#summaryPeriod`), total (`#summaryTotal`), transaction count (`#summaryCount`), and an empty `<ul id="summaryList">` for per-category rows.
- **Satisfies:** FR-7.1–FR-7.3

---

### TASK-06 · Add Transaction form markup
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Add `.card--form` section containing a `<form id="transactionForm">` with:
  - Item Name text input + error span
  - Amount number input + error span
  - Category `<select>` wrapped in `.select-wrapper` + error span
  - Date `<input type="date">` + error span
  - Custom category inline panel (hidden by default) + toggle link button
  - Submit button (`.btn--primary.btn--full`)
- **Satisfies:** FR-2.1–FR-2.7, FR-6.1–FR-6.3

---

### TASK-07 · Bottom grid markup (Transactions + Chart)
- **Status:** ✅ Done
- **Files:** `index.html`
- **Description:** Add a `.bottom-grid` wrapper containing:
  - `.card--transactions`: sort dropdown, month filter select, `<ul id="transactionList">` with empty-state `<li>`
  - `.card--chart`: `<canvas id="spendingChart">` inside `.chart-wrapper` and a `.chart-empty` placeholder
- **Satisfies:** FR-3.1–FR-3.4, FR-4.1–FR-4.5, FR-7.4, FR-8.1–FR-8.2, NFR-2, NFR-3

---

## Phase 3 — CSS Styling

### TASK-08 · CSS custom properties & reset
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Define all design tokens in `:root` (colors, spacing, radius, shadow, typography, transitions). Add `body[data-theme="dark"]` overrides for dark mode. Add universal box-sizing reset, `[hidden]` override, and base `body` flex column.
- **Satisfies:** NFR-3, FR-10.2, TC-2

---

### TASK-09 · Layout & grid styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.container` (max-width, inline padding), `.app-main` (flex column, gap), and `.bottom-grid` (single column on mobile, `3fr 2fr` grid on desktop `≥ 1024px`).
- **Satisfies:** NFR-3

---

### TASK-10 · Header & theme toggle styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.app-header` (surface bg, border, shadow), `.header-inner` (flex, space-between), `.app-title`, and `.theme-toggle` (circular button, hover/focus states).
- **Satisfies:** FR-10.1, NFR-2

---

### TASK-11 · Card base styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style the `.card` base class (surface color, border-radius, shadow, padding) and `.card__title` / `.card__header` helpers.
- **Satisfies:** NFR-1

---

### TASK-12 · Balance card & budget UI styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.card--balance` (gradient background, centered text), `.balance__amount` (large bold font). Add budget-state glow/pulse `@keyframes` on the card. Style progress bar (`.budget-progress__track`, `.budget-progress__fill` with status color transitions), status badge (`.budget-status`), and setter panel (`.budget-setter__panel`, `.budget-setter__row`, `.form-input--sm`, `.btn--ghost`).
- **Satisfies:** FR-9.1–FR-9.6

---

### TASK-13 · Form & input styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.form-group`, `.form-label`, `.form-input`, `.form-select` (focus rings, invalid states), `.select-wrapper` (custom chevron via `::after`), `.form-error`, `.custom-category-row`, and all `.btn` variants (`--primary`, `--secondary`, `--full`, `--link`, `--sm`). Add 2-column responsive grid for the form at `≥ 768px`.
- **Satisfies:** FR-2.6, NFR-3

---

### TASK-14 · Transaction list & item styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.transaction-list` (scrollable, `max-height`, thin scrollbar), `.transaction-list__empty`, `.transaction-item` (flex layout, slide-in animation), `.transaction-item--over-limit` (danger tint + border), `.over-limit-badge`, and `.transaction-item__delete` (hover danger state).
- **Satisfies:** FR-3.1–FR-3.4, FR-9.5

---

### TASK-15 · Category badge styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.category-badge` base (pill shape, white text) and modifier classes `--food`, `--transport`, `--fun`, `--other` using CSS variables for their respective colors.
- **Satisfies:** FR-3.2

---

### TASK-16 · Chart section & monthly summary styles
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Style `.chart-wrapper` (aspect-ratio 1/1, max-width), `.chart-empty` (centered placeholder). Style `.card--summary`, `.summary__header`, `.summary__total`, `.summary__count`, `.summary-item` (5-column grid: dot, name, bar, %, amount), `.summary-item__bar-wrap`, `.summary-item__bar`. Add dark-mode overrides for summary.
- **Satisfies:** FR-4.1–FR-4.5, FR-7.1–FR-7.3

---

### TASK-17 · Utility classes & responsive breakpoints
- **Status:** ✅ Done
- **Files:** `css/style.css`
- **Description:** Add `.visually-hidden` (accessible off-screen hiding). Add `@media (max-width: 30rem)` to collapse `.summary-item` columns on small screens. Add `@media (min-width: 48rem)` for 2-column form grid. Add `@media (min-width: 64rem)` for `.bottom-grid` two-column layout.
- **Satisfies:** NFR-2, NFR-3

---

## Phase 4 — Core JavaScript Logic (MVP)

### TASK-18 · State object & localStorage helpers
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Define the `state` object with all five properties. Define `LS_KEYS` constants. Implement `saveTransactions()`, `saveCategories()`, `saveTheme()`, `saveMonth()`, `saveBudget()`, and `loadFromStorage()` (with `try/catch`).
- **Satisfies:** FR-5.1–FR-5.5, TC-3

---

### TASK-19 · Category color helpers & utility functions
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `CATEGORY_COLORS` map, `hueDistance()`, `pickDistinctHue()`, `assignCustomColor()`, `seedCategoryColors()`, `getCategoryColor()`, `getCategoryClass()`. Implement `escapeHtml()`, `generateId()`, `formatCurrency()`, `getTodayValue()`.
- **Satisfies:** FR-6.4, NFR-6

---

### TASK-20 · Form validation
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `setFieldError(input, errorEl, message)` and `validateForm()`. Validate: Item Name not empty, Amount is a positive float, Category is selected (not placeholder or `__custom__`), Date is not empty. Return `true` only if all pass.
- **Satisfies:** FR-2.5, FR-2.6

---

### TASK-21 · Add & delete transaction logic
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `addTransaction(name, amount, category, dateValue)` — builds Transaction object with ISO date (noon local time to avoid UTC drift), `unshift`s into state, saves, calls `refreshUI()`. Implement `deleteTransaction(id)` — filters state array, saves, calls `refreshUI()`.
- **Satisfies:** FR-2.7, FR-3.3, FR-5.1

---

### TASK-22 · Balance rendering
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `renderBalance()` — reduces `state.transactions` to a sum and writes `formatCurrency(total)` to `#totalBalance`.
- **Satisfies:** FR-1.2, FR-1.3

---

### TASK-23 · Transaction list rendering
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `getFilteredTransactions()`, `getSortedTransactions()`, `getOverLimitIds()`, `createTransactionElement(tx, isOverLimit)`, and `renderTransactionList()`. Use `DocumentFragment` for batch DOM insertion. Apply `.transaction-item--over-limit` class and over-limit badge where applicable.
- **Satisfies:** FR-3.1–FR-3.4, FR-8.3, FR-9.5, NFR-6

---

### TASK-24 · Chart.js integration
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `getChartData()` (groups filtered transactions by category), `getChartTextColor()` (theme-aware), and `renderChart()`. On first render, instantiate a `new Chart(canvas, config)` with pie type, legend at bottom, and custom tooltip showing amount + %. On subsequent renders, update `chartInstance.data` and call `.update()`. Destroy chart on empty state.
- **Satisfies:** FR-4.1–FR-4.5

---

### TASK-25 · Master refresh & app init
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `refreshUI()` orchestrating all render functions in order. Implement `init()` — calls `loadFromStorage()`, `seedCategoryColors()`, `applyTheme()`, `renderCategorySelect()`, sets date input default, pre-fills budget input, calls `refreshUI()`, then `attachEventListeners()`. Bind to `DOMContentLoaded`.
- **Satisfies:** FR-1.3, FR-5.1–FR-5.5, NFR-1

---

### TASK-26 · Event listeners
- **Status:** ✅ Done
- **Files:** `js/app.js`
- **Description:** Implement `attachEventListeners()` binding:
  - Form `submit` → validate + addTransaction + reset
  - Transaction list `click` (delegated) → deleteTransaction
  - Sort select `change` → handleSortChange
  - Month select `change` → update activeMonth, save, re-render
  - Theme toggle `click` → toggleTheme
  - Custom category toggle/add buttons
  - Budget toggle/set/clear buttons + input inline error clearing
  - Inline error clearing on `input` events for all form fields
- **Satisfies:** FR-2.7, FR-3.3, FR-5.3–FR-5.4, FR-8.3

---

## Phase 5 — Optional Features

### TASK-27 · Custom Categories (#1)
- **Status:** ✅ Done
- **Files:** `js/app.js`, `index.html`
- **Description:** Implement `renderCategorySelect()` — rebuilds the `<select>` from `state.categories` plus a sentinel `+ Add custom category…` option. Implement `handleAddCustomCategory()` — validates name uniqueness (case-insensitive), pushes to `state.categories`, saves, re-renders select. Toggle panel visibility via `#toggleCustomCategory` button. Sentinel option selection auto-opens the custom panel.
- **Satisfies:** FR-6.1–FR-6.5

---

### TASK-28 · Monthly Summary (#2)
- **Status:** ✅ Done
- **Files:** `js/app.js`, `index.html`, `css/style.css`
- **Description:** Implement `renderMonthSelect()` — extracts unique `YYYY-MM` values from transaction dates, populates `#monthSelect`, restores saved selection. Implement `renderMonthTotal()` — displays filtered count + total. Implement `renderMonthlySummary()` — renders period label, grand total, tx count, and per-category breakdown rows with colored dots, proportional bars, percentages, and amounts.
- **Satisfies:** FR-7.1–FR-7.5

---

### TASK-29 · Sort Transactions (#3)
- **Status:** ✅ Done
- **Files:** `js/app.js`, `index.html`
- **Description:** Implement `handleSortChange(e)` — updates `state.sortOrder` and calls `renderTransactionList()`. `getSortedTransactions()` supports four modes: `default` (newest date first), `amount-asc`, `amount-desc`, `category` (A–Z). Operates on a copy of the filtered array — does not mutate `state.transactions`.
- **Satisfies:** FR-8.1–FR-8.3

---

### TASK-30 · Budget Limit & Highlights (#4)
- **Status:** ✅ Done
- **Files:** `js/app.js`, `index.html`, `css/style.css`
- **Description:** Implement `getBudgetStatus(pct)` — returns `'safe'`, `'warning'`, or `'danger'`. Implement `renderBudgetUI()` — calculates spend vs. limit, updates progress bar width + fill color, ARIA `aria-valuenow`, status badge text + color, card `data-budget-status` for CSS glow. Implement `getOverLimitIds()` — chronological running total to identify which transactions push spending over the limit. Budget setter: validate input, save to state + localStorage, close panel. Budget clear: reset to 0, hide all budget UI.
- **Satisfies:** FR-9.1–FR-9.6

---

### TASK-31 · Dark/Light Mode Toggle (#5)
- **Status:** ✅ Done
- **Files:** `js/app.js`, `css/style.css`
- **Description:** Implement `applyTheme()` — sets `document.body.dataset.theme`, updates theme toggle icon (🌙 / ☀️), and updates Chart.js legend text color if chart exists. Implement `toggleTheme()` — flips `state.theme`, calls `saveTheme()`, calls `applyTheme()`. On `init()`, theme is restored from localStorage before first render.
- **Satisfies:** FR-10.1–FR-10.4

---

## Verification Checklist

Before considering the project complete, verify each of the following:

### File Structure
- [ ] Only `index.html`, `css/style.css`, and `js/app.js` exist as application files
- [ ] No frameworks or npm packages are referenced
- [ ] Chart.js is loaded via CDN only

### MVP Features
- [ ] Balance displays `$0.00` on first load and updates on every add/delete
- [ ] Form validates all 4 fields with inline error messages
- [ ] Form resets after successful submission
- [ ] Transactions appear in list with name, amount, category badge, date, and delete button
- [ ] Deleting a transaction updates balance, list, and chart immediately
- [ ] Pie chart renders with legend and tooltips showing amount + percentage
- [ ] Empty states show for both transaction list and chart when no data exists
- [ ] All data persists across page reloads (localStorage)

### Optional Features
- [ ] Custom category can be added, appears in dropdown and chart, persists on reload
- [ ] Month filter updates transaction list, chart, monthly total, and summary card
- [ ] Sort dropdown correctly reorders transaction list in all 4 modes
- [ ] Budget progress bar fills and changes color at 80% and 100%
- [ ] Over-budget transactions are highlighted with warning badge
- [ ] Dark mode applies to all UI elements including Chart.js legend
- [ ] Dark mode preference persists on reload

### Cross-Browser & Responsive
- [ ] Layout stacks on mobile (< 768px) and shows 2-column grid on desktop (≥ 1024px)
- [ ] No horizontal scroll on 375px viewport
- [ ] Renders correctly on Chrome, Firefox, Edge, and Safari
