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
   8. Chart.js Integration
   9. Master Refresh
   10. Optional: Custom Categories (#1)
   11. Optional: Sort Transactions (#3)
   12. Optional: Dark/Light Mode Toggle (#5)
   13. Event Listeners & App Init
   ============================================================ */

'use strict';

/* ============================================================
   1. STATE MANAGEMENT
   ============================================================ */

/**
 * @typedef {{ id: string, name: string, amount: number, category: string, date: string }} Transaction
 */

const state = {
  /** @type {Transaction[]} */
  transactions: [],
  categories: ['Food', 'Transport', 'Fun'],
  theme: 'light',
  sortOrder: 'default',
  activeMonth: 'all', // format: 'YYYY-MM' atau 'all'
  budgetLimit: 0,     // 0 means no limit set
};

/* ============================================================
   2. LOCALSTORAGE HELPERS
   ============================================================ */

const LS_KEYS = {
  TRANSACTIONS: 'ebv_transactions',
  CATEGORIES:   'ebv_categories',
  THEME:        'ebv_theme',
  MONTH:        'ebv_active_month',
  BUDGET:       'ebv_budget_limit',
};

function saveTransactions() {
  localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(state.transactions));
}

function saveCategories() {
  localStorage.setItem(LS_KEYS.CATEGORIES, JSON.stringify(state.categories));
}

function saveTheme() {
  localStorage.setItem(LS_KEYS.THEME, state.theme);
}

function saveMonth() {
  localStorage.setItem(LS_KEYS.MONTH, state.activeMonth);
}

function saveBudget() {
  localStorage.setItem(LS_KEYS.BUDGET, String(state.budgetLimit));
}

function loadFromStorage() {
  try {
    const txRaw = localStorage.getItem(LS_KEYS.TRANSACTIONS);
    if (txRaw) state.transactions = JSON.parse(txRaw);

    const catRaw = localStorage.getItem(LS_KEYS.CATEGORIES);
    if (catRaw) state.categories = JSON.parse(catRaw);

    const theme = localStorage.getItem(LS_KEYS.THEME);
    if (theme) state.theme = theme;

    const month = localStorage.getItem(LS_KEYS.MONTH);
    if (month) state.activeMonth = month;

    const budget = localStorage.getItem(LS_KEYS.BUDGET);
    if (budget !== null) state.budgetLimit = parseFloat(budget) || 0;
  } catch (err) {
    console.error('Failed to load from localStorage:', err);
  }
}

/* ============================================================
   3. CATEGORY HELPERS & BADGE UTILITIES
   ============================================================ */

/** Warna tetap untuk kategori default */
const CATEGORY_COLORS = {
  Food:      '#f59e0b',
  Transport: '#3b82f6',
  Fun:       '#ec4899',
};

/** Hue kategori default (derajat) — dipakai untuk menghindari warna mirip */
const DEFAULT_HUES = [38, 217, 330];

/** Hue yang sudah terpakai custom category — jaga agar tidak tabrakan */
let _customHues = [];

/**
 * Jarak melingkar antar dua hue (0-180).
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

/**
 * Cari hue yang berjarak >= 40 derajat dari semua hue yang sudah dipakai.
 * Deterministik: hasil sama untuk urutan kategori yang sama (aman antar reload).
 * @param {number[]} usedHues
 * @returns {number}
 */
function pickDistinctHue(usedHues) {
  for (let h = 0; h < 360; h += 5) {
    if (usedHues.every((u) => hueDistance(h, u) >= 40)) return h;
  }
  return 80; // fallback
}

/**
 * Assign warna custom category — selalu beda jelas dari default & sesama custom.
 * @param {string} category
 */
function assignCustomColor(category) {
  const hue = pickDistinctHue([...DEFAULT_HUES, ..._customHues]);
  _customHues.push(hue);
  // Lightness 45% agar teks putih di badge tetap terbaca
  CATEGORY_COLORS[category] = `hsl(${hue}, 65%, 45%)`;
}

/**
 * Pre-seed warna untuk custom categories yang sudah ada di state
 * (dipanggil setelah loadFromStorage agar warna konsisten antar reload).
 */
function seedCategoryColors() {
  state.categories.forEach((cat) => {
    if (!CATEGORY_COLORS[cat]) assignCustomColor(cat);
  });
}

/**
 * Ambil warna untuk kategori. Custom category dapat warna yang di-cache.
 * @param {string} category
 * @returns {string}
 */
function getCategoryColor(category) {
  if (CATEGORY_COLORS[category]) return CATEGORY_COLORS[category];
  assignCustomColor(category);
  return CATEGORY_COLORS[category];
}

function getCategoryClass(category) {
  const map = { food: 'food', transport: 'transport', fun: 'fun' };
  return map[category.toLowerCase()] ?? 'other';
}
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Returns today's date as 'YYYY-MM-DD' for the date input default value */
function getTodayValue() {
  const now = new Date();
  const y   = now.getFullYear();
  const m   = String(now.getMonth() + 1).padStart(2, '0');
  const d   = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/* ============================================================
   4. FORM VALIDATION
   ============================================================ */

function setFieldError(input, errorEl, message) {
  if (message) {
    input.classList.add('invalid');
    errorEl.textContent = message;
  } else {
    input.classList.remove('invalid');
    errorEl.textContent = '';
  }
}

function validateForm() {
  const nameInput     = document.getElementById('itemName');
  const amountInput   = document.getElementById('amount');
  const categoryInput = document.getElementById('category');
  const dateInput     = document.getElementById('txDate');
  const nameError     = document.getElementById('itemNameError');
  const amountError   = document.getElementById('amountError');
  const categoryError = document.getElementById('categoryError');
  const dateError     = document.getElementById('txDateError');

  let valid = true;

  if (!nameInput.value.trim()) {
    setFieldError(nameInput, nameError, 'Item name is required.');
    valid = false;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  const amountVal = parseFloat(amountInput.value);
  if (!amountInput.value.trim() || isNaN(amountVal) || amountVal <= 0) {
    setFieldError(amountInput, amountError, 'Enter a valid amount greater than 0.');
    valid = false;
  } else {
    setFieldError(amountInput, amountError, '');
  }

  if (!categoryInput.value || categoryInput.value === '__custom__') {
    setFieldError(categoryInput, categoryError, 'Please select a category.');
    valid = false;
  } else {
    setFieldError(categoryInput, categoryError, '');
  }

  if (!dateInput.value) {
    setFieldError(dateInput, dateError, 'Please select a date.');
    valid = false;
  } else {
    setFieldError(dateInput, dateError, '');
  }

  return valid;
}

/* ============================================================
   5. TRANSACTION LOGIC (ADD / DELETE)
   ============================================================ */

function addTransaction(name, amount, category, dateValue) {
  // dateValue is 'YYYY-MM-DD' from the date input; convert to ISO keeping the local date
  const [y, m, d] = dateValue.split('-').map(Number);
  const dateISO = new Date(y, m - 1, d, 12, 0, 0).toISOString(); // noon local to avoid UTC drift

  const tx = {
    id:       generateId(),
    name:     name.trim(),
    amount:   parseFloat(amount),
    category,
    date:     dateISO,
  };
  state.transactions.unshift(tx);
  saveTransactions();
  refreshUI();
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter((tx) => tx.id !== id);
  saveTransactions();
  refreshUI();
}

/* ============================================================
   6. UI RENDERING — BALANCE
   ============================================================ */

function renderBalance() {
  const total = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);
  document.getElementById('totalBalance').textContent = formatCurrency(total);
}

/* ============================================================
   6b. UI RENDERING — BUDGET
   ============================================================ */

/**
 * Budget states based on % of limit used:
 *   < 80%  → safe   (green)
 *   80–99% → warning (amber)
 *   100%+  → danger  (red, pulsing)
 */
function getBudgetStatus(pct) {
  if (pct >= 100) return 'danger';
  if (pct >= 80)  return 'warning';
  return 'safe';
}

function renderBudgetUI() {
  const progressEl  = document.getElementById('budgetProgress');
  const fillEl      = document.getElementById('budgetProgressFill');
  const barEl       = document.getElementById('budgetProgressBar');
  const usedLabelEl = document.getElementById('budgetUsedLabel');
  const pctLabelEl  = document.getElementById('budgetPctLabel');
  const limitLabelEl= document.getElementById('budgetLimitLabel');
  const statusEl    = document.getElementById('budgetStatus');
  const toggleLabel = document.getElementById('budgetToggleLabel');
  const balanceCard = document.querySelector('.card--balance');

  const total = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);

  // No budget set — hide progress, clear card state
  if (state.budgetLimit <= 0) {
    progressEl.hidden = true;
    statusEl.hidden   = true;
    toggleLabel.textContent = '⚙ Set budget limit';
    balanceCard.dataset.budgetStatus = '';
    return;
  }

  // Budget is set — show progress
  progressEl.hidden = false;

  const pct    = Math.min((total / state.budgetLimit) * 100, 999); // cap display at 999%
  const rawPct = (total / state.budgetLimit) * 100;                // uncapped for status
  const status = getBudgetStatus(rawPct);
  const fillPct = Math.min(pct, 100);                               // bar never overflows

  // Progress bar fill
  fillEl.style.width = `${fillPct}%`;
  fillEl.dataset.status = status;

  // ARIA
  barEl.setAttribute('aria-valuenow', Math.round(rawPct));

  // Labels
  usedLabelEl.textContent  = `${formatCurrency(total)} used`;
  pctLabelEl.textContent   = `${rawPct.toFixed(1)}%`;
  limitLabelEl.textContent = `of ${formatCurrency(state.budgetLimit)}`;

  // Status badge
  statusEl.hidden = false;
  if (status === 'danger') {
    const over = total - state.budgetLimit;
    statusEl.textContent       = `🚨 Over budget by ${formatCurrency(over)}!`;
    statusEl.dataset.status    = 'danger';
  } else if (status === 'warning') {
    const remaining = state.budgetLimit - total;
    statusEl.textContent       = `⚠️ Only ${formatCurrency(remaining)} left`;
    statusEl.dataset.status    = 'warning';
  } else {
    const remaining = state.budgetLimit - total;
    statusEl.textContent       = `✅ ${formatCurrency(remaining)} remaining`;
    statusEl.dataset.status    = 'safe';
  }

  // Card-level glow/border via data attribute
  balanceCard.dataset.budgetStatus = status;

  // Update toggle label to show current limit
  toggleLabel.textContent = `⚙ Budget: ${formatCurrency(state.budgetLimit)}`;
}

/* ============================================================
   7. UI RENDERING — TRANSACTION LIST
   ============================================================ */

/**
 * Ambil transaksi yang difilter berdasarkan bulan aktif.
 * @returns {Transaction[]}
 */
function getFilteredTransactions() {
  if (state.activeMonth === 'all') return state.transactions;
  return state.transactions.filter((tx) => tx.date.startsWith(state.activeMonth));
}

/**
 * Format 'YYYY-MM' jadi label yang readable, e.g. 'November 2026'.
 * @param {string} ym
 * @returns {string}
 */
function formatMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Rebuild dropdown bulan dari data transaksi yang ada.
 */
function renderMonthSelect() {
  const select = document.getElementById('monthSelect');
  const months = [...new Set(
    state.transactions.map((tx) => tx.date.slice(0, 7))
  )].sort().reverse(); // terbaru dulu

  select.innerHTML = '<option value="all">All Months</option>';
  months.forEach((ym) => {
    const opt = document.createElement('option');
    opt.value = ym;
    opt.textContent = formatMonthLabel(ym);
    select.appendChild(opt);
  });

  // Restore pilihan tersimpan kalau masih valid
  if (months.includes(state.activeMonth)) {
    select.value = state.activeMonth;
  } else {
    state.activeMonth = 'all';
    select.value = 'all';
  }
}

/**
 * Tampilkan total spending bulan aktif di bawah dropdown.
 */
function renderMonthTotal() {
  const el = document.getElementById('monthTotal');
  const filtered = getFilteredTransactions();
  const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);

  if (filtered.length === 0) {
    el.textContent = '';
    return;
  }

  if (state.activeMonth === 'all') {
    const count = filtered.length;
    el.textContent = `${count} ${count === 1 ? 'transaction' : 'transactions'} · ${formatCurrency(total)}`;
  } else {
    el.textContent = `${formatMonthLabel(state.activeMonth)}: ${formatCurrency(total)}`;
  }
}

function getSortedTransactions() {
  const copy = [...getFilteredTransactions()];
  switch (state.sortOrder) {
    case 'amount-asc':  return copy.sort((a, b) => a.amount - b.amount);
    case 'amount-desc': return copy.sort((a, b) => b.amount - a.amount);
    case 'category':    return copy.sort((a, b) => a.category.localeCompare(b.category));
    // Default: newest transaction date first
    default:            return copy.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
}

function createTransactionElement(tx, isOverLimit = false) {
  const li = document.createElement('li');
  li.className = 'transaction-item';
  if (isOverLimit) li.classList.add('transaction-item--over-limit');
  li.dataset.id = tx.id;

  const badgeClass = getCategoryClass(tx.category);
  const isCustom   = !['food','transport','fun'].includes(tx.category.toLowerCase());
  const badgeStyle = isCustom ? ` style="background-color:${getCategoryColor(tx.category)}"` : '';

  // Format tanggal dari ISO string — ambil bagian tanggal lokal
  const txDate = new Date(tx.date);
  const dateLabel = txDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

  const overLimitBadge = isOverLimit
    ? `<span class="over-limit-badge" aria-label="Exceeds budget limit" title="Contributes to exceeding budget">⚠</span>`
    : '';

  li.innerHTML = `
    <span class="category-badge category-badge--${badgeClass}"${badgeStyle} aria-label="${escapeHtml(tx.category)}">
      ${escapeHtml(tx.category)}
    </span>
    <div class="transaction-item__info">
      <p class="transaction-item__name" title="${escapeHtml(tx.name)}">${escapeHtml(tx.name)} ${overLimitBadge}</p>
      <p class="transaction-item__meta">
        <span class="transaction-item__amount">${formatCurrency(tx.amount)}</span>
        <span class="transaction-item__date">${dateLabel}</span>
      </p>
    </div>
    <button
      class="transaction-item__delete"
      aria-label="Delete ${escapeHtml(tx.name)}"
      data-id="${tx.id}"
    >✕</button>
  `;
  return li;
}

/**
 * Hitung ID transaksi yang "menabrak" budget: urutkan by date asc,
 * running total; transaksi yang membuat total melewati limit
 * (dan semua setelahnya) dianggap over-limit.
 * @returns {Set<string>}
 */
function getOverLimitIds() {
  const overIds = new Set();
  if (state.budgetLimit <= 0) return overIds;

  const chronological = [...state.transactions].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  let running = 0;
  chronological.forEach((tx) => {
    running += tx.amount;
    if (running > state.budgetLimit) overIds.add(tx.id);
  });

  return overIds;
}

function renderTransactionList() {
  const listEl  = document.getElementById('transactionList');
  const emptyEl = document.getElementById('emptyState');
  const sorted  = getSortedTransactions();
  const overIds = getOverLimitIds();

  // Hapus semua transaction item (bukan emptyState)
  listEl.querySelectorAll('.transaction-item').forEach((el) => el.remove());

  if (sorted.length === 0) {
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;

  const fragment = document.createDocumentFragment();
  sorted.forEach((tx) =>
    fragment.appendChild(createTransactionElement(tx, overIds.has(tx.id)))
  );
  listEl.appendChild(fragment);
}

/* ============================================================
   8. CHART.JS INTEGRATION
   ============================================================ */

/** @type {Chart|null} */
let chartInstance = null;

function getChartData() {
  const totals = {};
  getFilteredTransactions().forEach(({ category, amount }) => {
    totals[category] = (totals[category] ?? 0) + amount;
  });

  const labels = Object.keys(totals);
  const data   = labels.map((l) => totals[l]);
  const colors = labels.map((label) => getCategoryColor(label));

  return { labels, data, colors };
}

function getChartTextColor() {
  return state.theme === 'dark' ? '#f1f5f9' : '#374151';
}

function renderChart() {
  const wrapperEl = document.getElementById('chartWrapper');
  const emptyEl   = document.getElementById('chartEmpty');
  const canvasEl  = document.getElementById('spendingChart');

  // Chart.js CDN not ready yet — retry next frame
  if (typeof Chart === 'undefined') {
    requestAnimationFrame(renderChart);
    return;
  }

  if (state.transactions.length === 0) {
    wrapperEl.classList.add('hidden');
    emptyEl.classList.remove('hidden');
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  wrapperEl.classList.remove('hidden');
  emptyEl.classList.add('hidden');

  const { labels, data, colors } = getChartData();
  const textColor = getChartTextColor();

  if (chartInstance) {
    chartInstance.data.labels                             = labels;
    chartInstance.data.datasets[0].data                  = data;
    chartInstance.data.datasets[0].backgroundColor       = colors;
    chartInstance.options.plugins.legend.labels.color    = textColor;
    chartInstance.update();
    return;
  }

  chartInstance = new Chart(canvasEl, {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderColor:     'transparent',
        borderWidth:     2,
        hoverOffset:     8,
      }],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: true,
      animation: { duration: 400, easing: 'easeInOutQuart' },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color:           textColor,
            padding:         16,
            usePointStyle:   true,
            pointStyleWidth: 10,
            font: { size: 13, family: "'Segoe UI', system-ui, sans-serif" },
          },
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              const total = ctx.dataset.data.reduce((s, v) => s + v, 0);
              const pct   = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
              return ` ${ctx.label}: ${formatCurrency(ctx.parsed)} (${pct}%)`;
            },
          },
        },
      },
    },
  });
}

/* ============================================================
   9. MASTER REFRESH
   ============================================================ */

function refreshUI() {
  renderBalance();
  renderBudgetUI();    // budget progress + status badge
  renderMonthSelect();   // rebuild month dropdown
  renderMonthTotal();    // show total under dropdown
  renderTransactionList();
  renderChart();
  renderMonthlySummary(); // summary card
}

/* ============================================================
   9b. OPTIONAL: MONTHLY SUMMARY (#2)
   ============================================================ */

/**
 * Render monthly summary card: period label, total amount, tx count,
 * and a per-category breakdown list.
 */
function renderMonthlySummary() {
  const filtered     = getFilteredTransactions();
  const periodEl     = document.getElementById('summaryPeriod');
  const totalEl      = document.getElementById('summaryTotal');
  const countEl      = document.getElementById('summaryCount');
  const listEl       = document.getElementById('summaryList');
  const emptyEl      = document.getElementById('summaryEmpty');

  // Period label
  periodEl.textContent = state.activeMonth === 'all'
    ? 'All Months'
    : formatMonthLabel(state.activeMonth);

  // Total
  const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);
  totalEl.textContent = formatCurrency(total);

  // Count
  countEl.textContent = filtered.length === 1
    ? '1 transaction'
    : `${filtered.length} transactions`;

  // Per-category breakdown
  const totals = {};
  filtered.forEach(({ category, amount }) => {
    totals[category] = (totals[category] ?? 0) + amount;
  });

  // Clear previous items (keep emptyEl)
  listEl.querySelectorAll('.summary-item').forEach((el) => el.remove());

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  const sortedCats = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const fragment   = document.createDocumentFragment();

  sortedCats.forEach(([cat, amt]) => {
    const pct = total > 0 ? ((amt / total) * 100).toFixed(1) : 0;
    const color = getCategoryColor(cat);

    const li = document.createElement('li');
    li.className = 'summary-item';
    li.innerHTML = `
      <span class="summary-item__dot" style="background:${color}" aria-hidden="true"></span>
      <span class="summary-item__cat">${escapeHtml(cat)}</span>
      <div class="summary-item__bar-wrap">
        <div class="summary-item__bar" style="width:${pct}%;background:${color}" aria-hidden="true"></div>
      </div>
      <span class="summary-item__pct">${pct}%</span>
      <span class="summary-item__amt">${formatCurrency(amt)}</span>
    `;
    fragment.appendChild(li);
  });

  listEl.appendChild(fragment);
}

/* ============================================================
   10. OPTIONAL: CUSTOM CATEGORIES (#1)
   ============================================================ */

function renderCategorySelect() {
  const select = document.getElementById('category');
  select.innerHTML = '<option value="" disabled selected>Select a category</option>';

  state.categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });

  const customOpt = document.createElement('option');
  customOpt.value = '__custom__';
  customOpt.textContent = '+ Add custom category…';
  select.appendChild(customOpt);
}

function handleAddCustomCategory() {
  const input    = document.getElementById('customCategoryInput');
  const errorEl  = document.getElementById('customCategoryError');
  const rawValue = input.value.trim();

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

  document.getElementById('category').value = rawValue;
  input.value = '';

  document.getElementById('customCategoryGroup').hidden = true;
  document.getElementById('toggleCustomCategory').textContent = '+ Add custom category';
}

/* ============================================================
   11. OPTIONAL: SORT TRANSACTIONS (#3)
   ============================================================ */

function handleSortChange(e) {
  state.sortOrder = e.target.value;
  renderTransactionList();
}

/* ============================================================
   12. OPTIONAL: DARK/LIGHT MODE TOGGLE (#5)
   ============================================================ */

function applyTheme() {
  document.body.dataset.theme = state.theme;
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = state.theme === 'dark' ? '☀️' : '🌙';

  if (chartInstance) {
    chartInstance.options.plugins.legend.labels.color = getChartTextColor();
    chartInstance.update();
  }
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveTheme();
  applyTheme();
}

/* ============================================================
   13. EVENT LISTENERS & APP INIT
   ============================================================ */

function attachEventListeners() {
  // Form submit
  document.getElementById('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const name     = document.getElementById('itemName').value;
    const amount   = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const dateVal  = document.getElementById('txDate').value;

    addTransaction(name, amount, category, dateVal);

    // Reset form then rebuild select so placeholder is restored
    e.target.reset();
    renderCategorySelect();
    // Keep date at today after reset
    document.getElementById('txDate').value = getTodayValue();
  });

  // Delete — delegation, only fires on delete button
  document.getElementById('transactionList').addEventListener('click', (e) => {
    const btn = e.target.closest('.transaction-item__delete');
    if (!btn) return;
    deleteTransaction(btn.dataset.id);
  });

  // Sort
  document.getElementById('sortSelect').addEventListener('change', handleSortChange);

  // Month filter
  document.getElementById('monthSelect').addEventListener('change', (e) => {
    state.activeMonth = e.target.value;
    saveMonth();
    renderTransactionList();
    renderMonthTotal();
    renderChart();
    renderMonthlySummary();
  });

  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // Toggle custom category panel
  document.getElementById('toggleCustomCategory').addEventListener('click', () => {
    const group    = document.getElementById('customCategoryGroup');
    const btn      = document.getElementById('toggleCustomCategory');
    const isHidden = group.hidden;
    group.hidden   = !isHidden;
    btn.textContent = isHidden ? '− Hide custom category' : '+ Add custom category';
  });

  // Add custom category
  document.getElementById('addCategoryBtn').addEventListener('click', handleAddCustomCategory);

  // Sentinel option in select triggers custom category panel
  document.getElementById('category').addEventListener('change', (e) => {
    if (e.target.value === '__custom__') {
      document.getElementById('customCategoryGroup').hidden = false;
      document.getElementById('toggleCustomCategory').textContent = '− Hide custom category';
      e.target.value = '';
    }
  });

  // Budget: toggle panel
  document.getElementById('budgetToggle').addEventListener('click', () => {
    const panel     = document.getElementById('budgetPanel');
    const toggleBtn = document.getElementById('budgetToggle');
    const isHidden  = panel.hidden;
    panel.hidden    = !isHidden;
    toggleBtn.setAttribute('aria-expanded', String(isHidden));

    // Pre-fill input with current limit when opening
    if (isHidden && state.budgetLimit > 0) {
      document.getElementById('budgetInput').value = state.budgetLimit;
    }
    if (isHidden) {
      // Focus input when panel opens for keyboard users
      setTimeout(() => document.getElementById('budgetInput').focus(), 50);
    }
  });

  // Budget: Set button
  document.getElementById('budgetSetBtn').addEventListener('click', () => {
    const input   = document.getElementById('budgetInput');
    const errorEl = document.getElementById('budgetInputError');
    const val     = parseFloat(input.value);

    if (!input.value.trim() || isNaN(val) || val <= 0) {
      errorEl.textContent = 'Enter a valid limit greater than $0.';
      input.classList.add('invalid');
      return;
    }

    errorEl.textContent = '';
    input.classList.remove('invalid');
    state.budgetLimit = val;
    saveBudget();

    // Close panel
    document.getElementById('budgetPanel').hidden = true;
    document.getElementById('budgetToggle').setAttribute('aria-expanded', 'false');

    renderBudgetUI();
    renderTransactionList(); // re-render to update over-limit highlights
  });

  // Budget: Clear button
  document.getElementById('budgetClearBtn').addEventListener('click', () => {
    state.budgetLimit = 0;
    saveBudget();

    document.getElementById('budgetInput').value = '';
    document.getElementById('budgetInputError').textContent = '';
    document.getElementById('budgetInput').classList.remove('invalid');
    document.getElementById('budgetPanel').hidden = true;
    document.getElementById('budgetToggle').setAttribute('aria-expanded', 'false');

    renderBudgetUI();
    renderTransactionList();
  });

  // Budget: clear error on input change
  document.getElementById('budgetInput').addEventListener('input', () => {
    document.getElementById('budgetInput').classList.remove('invalid');
    document.getElementById('budgetInputError').textContent = '';
  });

  // Clear inline errors on input
  ['itemName', 'amount', 'category', 'txDate'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      el.classList.remove('invalid');
      const errEl = document.getElementById(`${id}Error`);
      if (errEl) errEl.textContent = '';
    });
  });
}

function init() {
  loadFromStorage();
  seedCategoryColors(); // restore warna custom category dari storage
  applyTheme();
  renderCategorySelect();
  // Set date input default to today
  document.getElementById('txDate').value = getTodayValue();
  // Pre-fill budget input if limit was persisted
  if (state.budgetLimit > 0) {
    document.getElementById('budgetInput').value = state.budgetLimit;
  }
  refreshUI();
  attachEventListeners();
}

document.addEventListener('DOMContentLoaded', init);
