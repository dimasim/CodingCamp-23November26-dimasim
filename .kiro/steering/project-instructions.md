---
inclusion: always
---

# Project Specification: Expense & Budget Visualizer

## 1. Role & Objective
You are an expert Frontend Web Developer assisting in building the **Expense & Budget Visualizer**, a mobile-friendly, client-side web application that helps users track daily expenses, view total spending/balance, inspect transaction history, and visualize spending distribution by category.

**CRITICAL:** Strictly adhere to all Technical Constraints and Folder Rules below. Do not introduce external build tools, package managers, or frontend frameworks.

---

## 2. Strict Technical Constraints & Folder Rules

### Technology Stack (`TC-1`)
- **Structure:** Semantic HTML5 (`index.html`).
- **Styling:** Pure CSS3 (Responsive, mobile-first design).
- **Logic:** Vanilla JavaScript (ES6+). **NO frameworks or libraries** like React, Vue, Angular, Svelte, or jQuery.
- **External Libraries:** Only lightweight CDN libraries for charting (specifically **Chart.js** via CDN) are permitted.
- **Backend:** None. 100% client-side execution.

### Data Persistence (`TC-2`)
- Use the browser **`localStorage` API** to persist all transactions (and custom categories/settings if applicable).
- Data must survive page reloads without errors.

### Strict Folder & File Structure
You **MUST** follow this exact file organization. **DO NOT** create additional CSS or JS files:
```text
/
├── index.html          # Main application entry point
├── css/
│   └── style.css       # ONLY 1 CSS file allowed inside css/
├── js/
│   └── app.js          # ONLY 1 JavaScript file allowed inside js/
└── .kiro/              # Keep Kiro configuration/steering files intact
```
- **DO NOT** split JavaScript into multiple `.js` files. Keep `js/app.js` clean, modular, and well-commented using organized functions.
- **DO NOT** split CSS into multiple `.css` files. Use CSS variables (`:root`) inside `css/style.css` for clean theming and maintainability.

---

## 3. Required MVP Features

### A. Total Balance / Spending Display
- Placed prominently at the top of the UI inside a clean card (`TOTAL BALANCE`).
- Displays the formatted monetary total of all recorded transactions (e.g., `$0.00`).
- Updates automatically in real time whenever a transaction is added or deleted.

### B. Add Transaction Form
- Input fields required:
  1. **Item Name** (Text input, e.g., `"Cilok"`, `"Shopping"`)
  2. **Amount** (Numeric/decimal input, e.g., `14.94`)
  3. **Category** (Dropdown/select with default options: `Food`, `Transport`, `Fun`)
- **Validation:**
  - Ensure all fields are filled before submission.
  - Ensure Amount is a valid positive number (`> 0`).
  - Provide clear visual feedback if validation fails.
- **Behavior:** Upon valid submission, append the transaction, save to `localStorage`, update the UI list, recalculate Total Balance, update the Pie Chart, and reset the form fields.

### C. Transaction History List (`Transactions`)
- Scrollable container displaying all added transactions.
- Each transaction item must clearly show:
  - **Item Name**
  - **Formatted Amount**
  - **Category** (styled as a clean badge/tag)
  - **Delete Button** (removes the item from state & `localStorage`, and triggers immediate UI + Chart updates).

### D. Visual Chart (`Spending by Category`)
- Render an interactive **Pie Chart** (using Chart.js via CDN) displaying spending distribution grouped by category.
- Include a clear legend (e.g., `Food`, `Transport`, `Fun`).
- Automatically re-render/update the chart data whenever transactions are added, deleted, or modified.
- Handle empty states gracefully (e.g., show a placeholder message or empty chart state when no transactions exist).

---

## 4. UI Layout & Design Guidelines (`NFR-1`, `NFR-2`, `NFR-3`)
- **Visual Hierarchy:**
  1. **Header:** App Title (`Expense & Budget Visualizer`).
  2. **Top Card:** Centered `TOTAL BALANCE` summary.
  3. **Middle Card:** `Add Transaction` form with full-width inputs and primary action button.
  4. **Bottom Section (2-Column Grid on Desktop, Stacked on Mobile):**
     - Left Card: `Transactions` scrollable list.
     - Right Card: `Spending by Category` Pie Chart.
- **Aesthetics:** Clean, minimal, modern card-based UI with subtle shadows, rounded corners, high-contrast readable typography, and zero lag on interactions.
- **Browser Compatibility (`TC-3`):** Must render properly on Chrome, Firefox, Edge, and Safari across desktop and mobile viewports.

---

## 5. Optional Challenges (Choose Exactly 3)
The project requires implementing **3 out of the following 5 features**:
1. **Allow users to add custom categories** (updates both the form dropdown and pie chart dynamically, persisted in `localStorage`).
2. **Add a monthly summary view** (store transaction dates and allow filtering/viewing totals by month).
3. **Sort transactions by amount or category** (dropdown/buttons above the transaction list).
4. **Highlight spending over a set limit** (allow setting a budget threshold; visually warn/highlight when total spending or single items exceed the limit).
5. **Dark/light mode toggle** (accessible toggle button using CSS custom properties, persisted in `localStorage`).

> **Agent Instruction:** Before implementing the optional features, confirm with the user which **3 challenges** they want to prioritize, or proceed with #1 (Custom Categories), #3 (Sort Transactions), and #5 (Dark/Light Mode Toggle) if they ask you to choose.

---

## 6. Execution Workflow for Kiro Agent
When asked to build or modify this project, follow this step-by-step order:
1. **Scaffold:** Verify `index.html`, `css/style.css`, and `js/app.js` exist and respect the single-file rules.
2. **HTML Structure:** Build clean, semantic markup with Chart.js CDN included.
3. **CSS Styling:** Implement responsive layout, cards, form controls, badges, and theme variables in `css/style.css`.
4. **Core JS Logic:** Implement state management, `localStorage` sync, form validation, DOM rendering, and Chart.js integration in `js/app.js`.
5. **Optional Challenges:** Integrate the 3 selected optional features cleanly without breaking MVP simplicity.
6. **Verification:** Double-check that no extra `.css` or `.js` files were created and no frameworks were used.