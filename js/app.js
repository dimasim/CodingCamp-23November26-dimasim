/* ============================================================
   Expense & Budget Visualizer — app.js
   Structure:
   1. State Management
   2. localStorage Helpers
   3. Category Helpers & Badge Utilities
   4. Form Validation
   5. Transaction Logic (Add / Delete)
   6. UI Rendering — Balance
   7. UI Rendering — Transaction List
   8. Chart.js Integration (stub — implemented in Part 4)
   9. Optional: Custom Categories (#1)
   10. Optional: Sort Transactions (#3)
   11. Optional: Dark/Light Mode Toggle (#5)
   12. Event Listeners & App Init
   ============================================================ */

'use strict';

/* ============================================================
   1. STATE MANAGEMENT
   ============================================================ */

/**
 * Application state — single source of truth.
 * @type {{ transactions: Transaction[], categories: string[], theme: string, sortOrder: string }}
 *
 * @typedef {{ id: string, name: string, amount: number, category: string, date: string }} Transaction
 */
const state = {
  transactions: [],
  categories: ['Food', 'Transport', 'Fun'],
  theme: 'light',
  sortOrder: 'default',
};

/* ============================================================
   2. LOCALSTORAGE HELPERS
   ============================================================ */

const LS_KEYS = {
  TRANSACTIONS: 'ebv_transactions',
  CATEGORIES:   'ebv_categories',
  THEME:        'ebv_theme',
};

/** Persist transactions array to localStorage. */
function saveTransactions() {
  localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(state.transactions));
}

/** Persist custom categories to localStorage. */
function saveCategories() {
  localStorage.setItem(LS_KEYS.CATEGORIES, JSON.stringify(state.categories));
}

/** Persist theme preference to localStorage. */
function saveTheme() {
  localStorage.setItem(LS_KEYS.THEME, state.theme);
}

/** Load all persisted data from localStorage into state. */
function loadFromStorage() {
  try {
    const txRaw = localStorage.getItem(LS_KEYS.TRANSACTIONS);
    if (txRaw) state.transactions = JSON.parse(txRaw);

    const catRaw = localStorage.getItem(LS_KEYS.CATEGORIES);
    if (catRaw) state.categories = JSON.parse(catRaw);

    const theme = localStorage.getItem(LS_KEYS.THEME);
    if (theme) state.theme = theme;
  } catch (err) {
    console.error('Failed to load from localStorage:', err);
  }
}

/* ============================================================
   3. CATEGORY HELPERS & BADGE UTILITIES
   ============================================================ */

/** Default categories that cannot be removed. */
const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];

/**
 * Map a category name to a CSS modifier class for the badge.
 * Falls back to 'other' for custom categories.
 * @param {string} category
 * @returns {string}
 */
function getCategoryClass(category) {
  const map = {
    food:      'food',
    transport: 'transport',
    fun:       'fun',
  };
  return map[category.toLowerCase()] ?? 'other';
}

/**
 * Generate a unique ID for each transaction.
 * @returns {string}
 */
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Format a number as a currency string.
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

/* ============================================================
   4. FORM VALIDATION
   ============================================================ */

/**
 * Show or clear an error message on a form field.
 * @param {HTMLElement} input
 * @param {HTMLElement} errorEl
 * @param {string} message  — empty string clears the error
 */
function setFieldError(input, errorEl, message) {
  if (message) {
    input.classList.add('invalid');
    errorEl.textContent = message;
  } else {
    input.classList.remove('invalid');
    errorEl.textContent = '';
  }
}

/**
 * Validate all form fields.
 * @returns {boolean} true if all fields are valid
 */
function validateForm() {
  const nameInput     = document.getElementById('itemName');
  const amountInput   = document.getElementById('amount');
  const categoryInput = document.getElementById('category');

  const nameError     = document.getElementById('itemNameError');
  const amountError   = document.getElementById('amountError');
  const categoryError = document.getElementById('categoryError');

  let valid = true;

  // Item name
  if (!nameInput.value.trim()) {
    setFieldError(nameInput, nameError, 'Item name is required.');
    valid = false;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  // Amount
  const amountVal = parseFloat(amountInput.value);
  if (!amountInput.value.trim() || isNaN(amountVal) || amountVal <= 0) {
    setFieldError(amountInput, amountError, 'Enter a valid amount greater than 0.');
    valid = false;
  } else {
    setFieldError(amountInput, amountError, '');
  }

  // Category
  if (!categoryInput.value) {
    setFieldError(categoryInput, categoryError, 'Please select a category.');
    valid = false;
  } else {
    setFieldError(categoryInput, categoryError, '');
  }

  return valid;
}

/* ============================================================
   5. TRANSACTION LOGIC (ADD / DELETE)
   ============================================================ */

/**
 * Add a new transaction to state, persist, and refresh UI.
 * @param {string} name
 * @param {number} amount
 * @param {string} category
 */
function addTransaction(name, amount, category) {
  /** @type {Transaction} */
  const tx = {
    id:       generateId(),
    name:     name.trim(),
    amount:   parseFloat(amount),
    category,
    date:     new Date().toISOString(),
  };

  state.transactions.unshift(tx); // newest first in raw array
  saveTransactions();
  refreshUI();
}

/**
 * Delete a transaction by ID, persist, and refresh UI.
 * @param {string} id
 */
function deleteTransaction(id) {
  state.transactions = state.transactions.filter((tx) => tx.id !== id);
  saveTransactions();
  refreshUI();
}

/* ============================================================
   6. UI RENDERING — BALANCE
   ============================================================ */

/** Recalculate total and update the balance card. */
function renderBalance() {
  const total = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const balanceEl = document.getElementById('totalBalance');
  balanceEl.textContent = formatCurrency(total);
}

/* ============================================================
   7. UI RENDERING — TRANSACTION LIST
   ============================================================ */

/**
 * Return a sorted copy of transactions based on current sortOrder.
 * @returns {Transaction[]}
 */
function getSortedTransactions() {
  const copy = [...state.transactions];
  switch (state.sortOrder) {
    case 'amount-asc':
      return copy.sort((a, b) => a.amount - b.amount);
    case 'amount-desc':
      return copy.sort((a, b) => b.amount - a.amount);
    case 'category':
      return copy.sort((a, b) => a.category.localeCompare(b.category));
    default:
      return copy; // already newest-first from unshift
  }
}

/**
 * Build and return a transaction list item element.
 * @param {Transaction} tx
 * @returns {HTMLLIElement}
 */
function createTransactionElement(tx) {
  const li = document.createElement('li');
  li.className = 'transaction-item';
  li.dataset.id = tx.id;

  const badgeClass = getCategoryClass(tx.category);

  li.innerHTML = `
    <span class="category-badge category-badge--${badgeClass}" aria-label="${tx.category}">
      ${tx.category}
    </span>
    <div class="transaction-item__info">
      <p class="transaction-item__name" title="${tx.name}">${tx.name}</p>
      <p class="transaction-item__amount">${formatCurrency(tx.amount)}</p>
    </div>
    <button
      class="transaction-item__delete"
      aria-label="Delete ${tx.name}"
      data-id="${tx.id}"
    >✕</button>
  `;

  return li;
}

/** Re-render the full transaction list. */
function renderTransactionList() {
  const listEl      = document.getElementById('transactionList');
  const emptyEl     = document.getElementById('emptyState');
  const sorted      = getSortedTransactions();

  // Clear existing items (keep empty state node intact)
  listEl.innerHTML = '';

  if (sorted.length === 0) {
    emptyEl.hidden = false;
    listEl.appendChild(emptyEl);
    return;
  }

  emptyEl.hidden = true;

  const fragment = document.createDocumentFragment();
  sorted.forEach((tx) => fragment.appendChild(createTransactionElement(tx)));
  listEl.appendChild(fragment);
}

/* ============================================================
   8. CHART.JS INTEGRATION
   ============================================================ */

/**
 * Chart.js instance — kept in module scope so we can destroy
 * and re-create it whenever transactions change.
 * @type {import('chart.js').Chart|null}
 */
let chartInstance = null;

/**
 * Aggregate transaction amounts by category.
 * @returns {{ labels: string[], data: number[], colors: string[] }}
 */
function getChartData() {
  /** @type {Record<string, number>} */
  const totals = {};

  state.transactions.forEach(({ category, amount }) => {
    totals[category] = (totals[category] ?? 0) + amount;
  });

  const labels = Object.keys(totals);
  const data   = labels.map((l) => totals[l]);

  // Map each label to a colour; custom categories fall back to a generated hue
  const palette = {
    Food:      '#f59e0b',
    Transport: '#3b82f6',
    Fun:       '#ec4899',
  };

  const colors = labels.map((label, i) => {
    if (palette[label]) return palette[label];
    // Generate a visually distinct hue for custom categories
    const hue = (i * 67 + 150) % 360;
    return `hsl(${hue}, 65%, 55%)`;
  });

  return { labels, data, colors };
}

/**
 * Resolve chart text colour from current theme for readability.
 * @returns {string}
 */
function getChartTextColor() {
  return state.theme === 'dark' ? '#f1f5f9' : '#374151';
}

/**
 * Render or re-render the pie chart.
 * - Shows canvas + hides empty state when data exists.
 * - Hides canvas + shows empty state when no transactions.
 */
function renderChart() {
  const wrapperEl  = document.getElementById('chartWrapper');
  const emptyEl    = document.getElementById('chartEmpty');
  const canvasEl   = document.getElementById('spendingChart');

  // Guard: Chart.js may not be loaded yet (CDN with defer)
  if (typeof Chart === 'undefined') return;

  if (state.transactions.length === 0) {
    // Show empty state, hide chart
    wrapperEl.classList.add('hidden');
    emptyEl.classList.remove('hidden');

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  // Show chart, hide empty state
  wrapperEl.classList.remove('hidden');
  emptyEl.classList.add('hidden');

  const { labels, data, colors } = getChartData();
  const textColor = getChartTextColor();

  // If a chart already exists, update its data in-place (smooth animation)
  if (chartInstance) {
    chartInstance.data.labels                        = labels;
    chartInstance.data.datasets[0].data             = data;
    chartInstance.data.datasets[0].backgroundColor  = colors;
    chartInstance.options.plugins.legend.labels.color = textColor;
    chartInstance.update();
    return;
  }

  // Create a fresh chart
  chartInstance = new Chart(canvasEl, {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor:  colors,
        borderColor:      'transparent',
        borderWidth:      2,
        hoverOffset:      8,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: true,
      animation: {
        duration: 400,
        easing:   'easeInOutQuart',
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color:      textColor,
            padding:    16,
            font:       { size: 13, family: "'Segoe UI', system-ui, sans-serif" },
            usePointStyle: true,
            pointStyleWidth: 10,
          },
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              const total   = ctx.dataset.data.reduce((s, v) => s + v, 0);
              const pct     = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
              return ` ${ctx.label}: ${formatCurrency(ctx.parsed)} (${pct}%)`;
            },
          },
        },
      },
    },
  });
}

/* ============================================================
   9. MASTER REFRESH — calls all render functions
   ============================================================ */

/** Refresh all UI sections at once. */
function refreshUI() {
  renderBalance();
  renderTransactionList();
  renderChart();
}

/* ============================================================
   10. OPTIONAL: CUSTOM CATEGORIES (#1)
   ============================================================ */

/** Rebuild the category <select> from current state.categories. */
function renderCategorySelect() {
  const select = document.getElementById('category');
  // Keep placeholder option
  select.innerHTML = '<option value="" disabled selected>Select a category</option>';

  state.categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });

  // Add sentinel option to trigger custom category UI
  const customOpt = document.createElement('option');
  customOpt.value = '__custom__';
  customOpt.textContent = '+ Add custom category…';
  select.appendChild(customOpt);
}

/** Handle adding a new custom category. */
function handleAddCustomCategory() {
  const input     = document.getElementById('customCategoryInput');
  const errorEl   = document.getElementById('customCategoryError');
  const rawValue  = input.value.trim();

  if (!rawValue) {
    errorEl.textContent = 'Category name cannot be empty.';
    return;
  }

  const exists = state.categories.some(
    (c) => c.toLowerCase() === rawValue.toLowerCase()
  );

  if (exists) {
    errorEl.textContent = 'This category already exists.';
    return;
  }

  errorEl.textContent = '';
  state.categories.push(rawValue);
  saveCategories();
  renderCategorySelect();

  // Auto-select the new category
  document.getElementById('category').value = rawValue;
  input.value = '';

  // Hide the custom input group
  document.getElementById('customCategoryGroup').hidden = true;
  document.getElementById('toggleCustomCategory').textContent = '+ Add custom category';
}

/* ============================================================
   11. OPTIONAL: SORT TRANSACTIONS (#3)
   ============================================================ */

/** Update sort order from select and re-render list. */
function handleSortChange(e) {
  state.sortOrder = e.target.value;
  renderTransactionList();
}

/* ============================================================
   12. OPTIONAL: DARK/LIGHT MODE TOGGLE (#5)
   ============================================================ */

/** Apply the current theme to <body> and update the icon. */
function applyTheme() {
  document.body.dataset.theme = state.theme;
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = state.theme === 'dark' ? '☀️' : '🌙';

  // Re-apply chart text colours when theme changes
  if (chartInstance) {
    chartInstance.options.plugins.legend.labels.color = getChartTextColor();
    chartInstance.update();
  }
}

/** Toggle between dark and light, persist, and re-apply. */
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveTheme();
  applyTheme();
}

/* ============================================================
   13. EVENT LISTENERS & APP INIT
   ============================================================ */

/** Attach all event listeners. */
function attachEventListeners() {
  // --- Form submit ---
  document.getElementById('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const name     = document.getElementById('itemName').value;
    const amount   = document.getElementById('amount').value;
    const category = document.getElementById('category').value;

    addTransaction(name, amount, category);
    e.target.reset();

    // Reset category to placeholder after reset
    document.getElementById('category').value = '';
  });

  // --- Delete transaction (event delegation on list) ---
  document.getElementById('transactionList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    deleteTransaction(btn.dataset.id);
  });

  // --- Sort select ---
  document.getElementById('sortSelect').addEventListener('change', handleSortChange);

  // --- Theme toggle ---
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // --- Toggle custom category panel ---
  document.getElementById('toggleCustomCategory').addEventListener('click', () => {
    const group  = document.getElementById('customCategoryGroup');
    const btn    = document.getElementById('toggleCustomCategory');
    const isHidden = group.hidden;
    group.hidden = !isHidden;
    btn.textContent = isHidden ? '− Hide custom category' : '+ Add custom category';
  });

  // --- Add custom category button ---
  document.getElementById('addCategoryBtn').addEventListener('click', handleAddCustomCategory);

  // --- Show custom category input if sentinel option selected ---
  document.getElementById('category').addEventListener('change', (e) => {
    if (e.target.value === '__custom__') {
      document.getElementById('customCategoryGroup').hidden = false;
      document.getElementById('toggleCustomCategory').textContent = '− Hide custom category';
      e.target.value = ''; // reset select to placeholder
    }
  });

  // --- Clear inline errors on input ---
  ['itemName', 'amount', 'category'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      el.classList.remove('invalid');
      const errEl = document.getElementById(`${id}Error`);
      if (errEl) errEl.textContent = '';
    });
  });
}

/** Bootstrap the application. */
function init() {
  loadFromStorage();
  applyTheme();
  renderCategorySelect();
  refreshUI();
  attachEventListeners();
}

// Kick off once DOM is ready
document.addEventListener('DOMContentLoaded', init);
