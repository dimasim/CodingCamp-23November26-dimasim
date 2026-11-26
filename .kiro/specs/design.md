# Design — Expense & Budget Visualizer

## 1. Architecture Overview

The application is a fully client-side Single Page Application (SPA) with zero server dependency. All logic, state, and persistence live in the browser.

```
Browser
├── index.html          → Semantic markup, layout skeleton, CDN script tags
├── css/style.css       → All styling: theme tokens, layout, components
└── js/app.js           → All logic: state, persistence, rendering, events
```

External dependency: **Chart.js 4.4.0** loaded via jsDelivr CDN with the `defer` attribute, ensuring it is available before `app.js` runs.

---

## 2. File Structure

```
/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── .kiro/
    ├── steering/
    │   └── project-instructions.md
    └── specs/
        ├── requirements.md
        ├── design.md        ← this file
        └── tasks.md
```

**Rule:** No additional `.js` or `.css` files are permitted. All code lives in exactly one of each.

---

## 3. Data Model

### 3.1 Transaction

```js
/**
 * @typedef {{
 *   id:       string,   // e.g. "1700000000000-abc12"
 *   name:     string,   // user-entered item name (HTML-escaped on render)
 *   amount:   number,   // positive float, USD
 *   category: string,   // e.g. "Food", "Transport", "Fun", or custom
 *   date:     string,   // ISO 8601 string, stored at noon local time
 * }} Transaction
 */
```

### 3.2 Application State Object

```js
const state = {
  transactions: Transaction[],  // source of truth for all tx data
  categories:   string[],       // includes defaults + custom; persisted
  theme:        'light'|'dark', // persisted
  sortOrder:    string,         // 'default'|'amount-asc'|'amount-desc'|'category'
  activeMonth:  string,         // 'all' or 'YYYY-MM'; persisted
  budgetLimit:  number,         // 0 = no limit set; persisted
};
```

### 3.3 localStorage Keys

| Key | Type | Purpose |
|-----|------|---------|
| `ebv_transactions` | JSON string | Array of Transaction objects |
| `ebv_categories` | JSON string | Array of category name strings |
| `ebv_theme` | string | `'light'` or `'dark'` |
| `ebv_active_month` | string | `'all'` or `'YYYY-MM'` |
| `ebv_budget_limit` | string | Stringified float (`'0'` = no limit) |

---

## 4. Module Breakdown (`js/app.js`)

The file is organized into 13 clearly commented sections:

```
 1. State Management          → state object definition
 2. localStorage Helpers      → save*/loadFromStorage functions
 3. Category Helpers          → color assignment, badge CSS class, escapeHtml, formatCurrency
 4. Form Validation           → validateForm(), setFieldError()
 5. Transaction Logic         → addTransaction(), deleteTransaction()
 6. UI: Balance               → renderBalance()
 6b. UI: Budget               → renderBudgetUI(), getBudgetStatus()
 7. UI: Transaction List      → renderTransactionList(), createTransactionElement(),
                                getSortedTransactions(), getFilteredTransactions(),
                                renderMonthSelect(), renderMonthTotal(), getOverLimitIds()
 8. Chart.js Integration      → renderChart(), getChartData(), getChartTextColor()
 9. Master Refresh            → refreshUI()
 9b. Monthly Summary          → renderMonthlySummary()
10. Custom Categories         → renderCategorySelect(), handleAddCustomCategory()
11. Sort Transactions         → handleSortChange()
12. Dark/Light Mode           → applyTheme(), toggleTheme()
13. Event Listeners & Init    → attachEventListeners(), init()
```

---

## 5. Rendering Pipeline

Every state mutation (add / delete / filter / sort) calls **`refreshUI()`**, which orchestrates all render functions in a fixed order:

```
refreshUI()
  ├── renderBalance()           → recalculate and display total
  ├── renderBudgetUI()          → progress bar, status badge, card glow
  ├── renderMonthSelect()       → rebuild month dropdown from tx dates
  ├── renderMonthTotal()        → show spending total under dropdown
  ├── renderTransactionList()   → sorted + filtered tx list items
  ├── renderChart()             → update or create Chart.js instance
  └── renderMonthlySummary()    → category breakdown card
```

For lightweight interactions (sort change, month filter) only the affected render functions are called directly to avoid unnecessary Chart.js redraws.

---

## 6. Category Color System

Categories use a deterministic HSL color-assignment strategy to guarantee visual distinction:

| Category | Color | Source |
|----------|-------|--------|
| Food | `#f59e0b` (amber) | Hard-coded constant |
| Transport | `#3b82f6` (blue) | Hard-coded constant |
| Fun | `#ec4899` (pink) | Hard-coded constant |
| Custom (1st) | `hsl(?, 65%, 45%)` | Auto-picked hue ≥ 40° from all used hues |
| Custom (nth) | `hsl(?, 65%, 45%)` | Auto-picked hue ≥ 40° from all previously used hues |

Default hue anchors: `38° (Food), 217° (Transport), 330° (Fun)`.  
Custom hues are iterated in 5° steps starting from `0°`, skipping any that land within 40° of an existing hue.  
Colors are seeded from `state.categories` on each page load (`seedCategoryColors()`) to ensure consistency across reloads.

---

## 7. HTML Structure

```
<body>
  <header>                          → App title + theme toggle button
  <main>
    <div.container>
      <section.card--balance>       → Total balance, budget progress, budget setter
      <section.card--summary>       → Monthly summary (period, total, category breakdown)
      <section.card--form>          → Add Transaction form
      <div.bottom-grid>
        <section.card--transactions> → Sort dropdown, month filter, scrollable tx list
        <section.card--chart>        → Chart.js canvas + empty state
      </div>
    </div>
  </main>
  <footer>                          → Attribution text
</body>
```

---

## 8. CSS Architecture (`css/style.css`)

The stylesheet is organized into 12 labeled sections:

```
 1. CSS Variables (:root)       → all design tokens (colors, spacing, radius, shadow, font)
 2. Reset & Base                → box-sizing, margin reset, body flex column
 3. Layout & Grid               → .container, .app-main, .bottom-grid
 4. Header                      → .app-header, .header-inner, .app-title, .theme-toggle
 5. Cards                       → .card base, .card__title, .card__header
 6. Balance Display             → .card--balance, .balance__label, .balance__amount,
                                   budget-state glow animations
 6b. Budget UI                  → progress bar, fill colors, status badge, setter panel
 7. Form & Inputs               → .form-group, .form-label, .form-input, .form-select,
                                   .btn variants, .custom-category-row
 8. Transaction List            → .transaction-list, .transaction-item, .transaction-item--over-limit,
                                   .over-limit-badge, slide-in animation
 9. Category Badges             → .category-badge + modifier classes (--food, --transport, --fun, --other)
10. Chart Section               → .chart-wrapper, .chart-empty, .card--chart
10b. Monthly Summary Card       → .card--summary, .summary-item grid layout
11. Footer                      → .app-footer, .footer__text
12. Utility & Responsive        → .visually-hidden, @media breakpoints (768px, 1024px)
```

### Theme System

All colors are defined as CSS custom properties on `:root`. Dark mode overrides them under `body[data-theme="dark"]`:

```css
:root {
  --color-bg: #f0f2f5;
  --color-surface: #ffffff;
  --color-primary: #4f46e5;
  /* ... */
}

body[data-theme="dark"] {
  --color-bg: #0f172a;
  --color-surface: #1e293b;
  --color-primary: #6366f1;
  /* ... */
}
```

No JavaScript class toggling — only a `data-theme` attribute swap on `<body>`.

---

## 9. Key Interaction Flows

### 9.1 Add Transaction

```
User fills form → clicks "Add Transaction"
  → validateForm() checks all 4 fields
      ↳ Error? → setFieldError() shows inline messages, stops here
  → addTransaction(name, amount, category, date)
      → generates ID, builds Transaction object
      → state.transactions.unshift(tx)
      → saveTransactions() → localStorage
      → refreshUI()
  → form.reset() + renderCategorySelect() + restore today's date
```

### 9.2 Delete Transaction

```
User clicks ✕ on a transaction item
  → event delegation on #transactionList catches click
  → reads data-id from button
  → deleteTransaction(id)
      → state.transactions = filter(id out)
      → saveTransactions() → localStorage
      → refreshUI()
```

### 9.3 Month Filter

```
User changes #monthSelect
  → state.activeMonth = selected value
  → saveMonth() → localStorage
  → renderTransactionList()
  → renderMonthTotal()
  → renderChart()
  → renderMonthlySummary()
```

### 9.4 Budget Set

```
User opens budget panel → enters value → clicks "Set"
  → validates: must be positive number
  → state.budgetLimit = parsed value
  → saveBudget() → localStorage
  → panel closes
  → renderBudgetUI() → shows progress bar + status badge
  → renderTransactionList() → re-highlights over-limit items
```

---

## 10. Responsive Layout Strategy

| Viewport | Layout |
|----------|--------|
| `< 768px` (mobile) | All cards stacked vertically; form fields single-column |
| `≥ 768px` (tablet) | Add Transaction form renders as 2-column grid |
| `≥ 1024px` (desktop) | `.bottom-grid` switches to `3fr 2fr` two-column split (Transactions left, Chart right) |

---

## 11. Accessibility Decisions

| Element | Approach |
|---------|----------|
| Theme toggle | `aria-label="Toggle dark/light mode"` |
| Balance card | `aria-label="Total balance summary"` on `<section>` |
| Budget progress bar | `role="progressbar"`, `aria-valuemin/max/now` updated dynamically |
| Budget status | `aria-live="polite"` for screen reader announcements |
| Transaction list | `aria-label="List of transactions"` on `<ul>` |
| Delete buttons | `aria-label="Delete {item name}"` |
| Form errors | `aria-live="polite"` on each error `<span>` |
| Pie chart canvas | `role="img"`, `aria-label="Pie chart of spending by category"` |
| Visually hidden labels | `.visually-hidden` utility class (CSS clip pattern) |

---

## 12. Security Considerations

- **XSS prevention:** All user-supplied strings (item names, category names) are passed through `escapeHtml()` before being injected via `.innerHTML`. Direct DOM property assignment (`textContent`) is used where no HTML markup is needed.
- **Input validation:** Amount and budget inputs are validated as positive floats before being stored. Date values come from `<input type="date">`, preventing freeform injection.
- **localStorage:** Data is JSON-parsed inside a `try/catch` to handle corrupted or tampered storage gracefully.
