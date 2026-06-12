// Smart Money Tracker Application Logic - Bahasa Indonesia

// --- STATE MANAGEMENT ---
let state = {
  income: [],
  expenses: [],
  savings: [],
  loans: [],
  repayments: []
};

// Seed initial data if LocalStorage is empty to demonstrate the app in action
const initialDataSeed = {
  income: [
    { id: 'inc-1', date: '2026-06-01', source: 'Gaji Bulanan', description: 'Pembayaran gaji utama Tech Corp', amount: 9500000 },
    { id: 'inc-2', date: '2026-06-05', source: 'Desain Freelance', description: 'Proyek desain landing page', amount: 1500000 }
  ],
  expenses: [
    { id: 'exp-1', date: '2026-06-02', category: 'Makanan', description: 'Belanja mingguan di supermarket', amount: 450000 },
    { id: 'exp-2', date: '2026-06-03', category: 'Transportasi', description: 'Isi ulang saldo ojek online', amount: 200000 },
    { id: 'exp-3', date: '2026-06-04', category: 'Pendidikan', description: 'Berlangganan kursus online', amount: 350000 },
    { id: 'exp-4', date: '2026-06-06', category: 'Belanja', description: 'Sepatu baru', amount: 800000 },
    { id: 'exp-5', date: '2026-06-08', category: 'Hiburan', description: 'Tiket bioskop dan makan malam', amount: 250000 }
  ],
  savings: [
    { id: 'sav-1', name: 'Dana Darurat', target: 20000000, current: 5000000 },
    { id: 'sav-2', name: 'Laptop Baru', target: 12000000, current: 8000000 }
  ],
  loans: [
    { id: 'loan-1', friend: 'Budi Santoso', date: '2026-06-02', amount: 500000, notes: 'Pinjam untuk tiket konser', status: 'Belum Lunas' },
    { id: 'loan-2', friend: 'Siti Rahma', date: '2026-05-25', amount: 200000, notes: 'Uang makan siang', status: 'Lunas' }
  ]
};

// Load state from Local Storage
function loadState() {
  const localData = localStorage.getItem('smart_money_state');
  if (localData) {
    try {
      state = JSON.parse(localData);
      if (!state.repayments) state.repayments = [];
    } catch (e) {
      console.error('Gagal memuat data dari Local Storage, menggunakan data awal.', e);
      state = { ...initialDataSeed, repayments: [] };
    }
  } else {
    state = { ...initialDataSeed, repayments: [] };
    saveState();
  }
}

// Save state to Local Storage
function saveState() {
  localStorage.setItem('smart_money_state', JSON.stringify(state));
}

// --- UTILITIES & FORMATTERS ---
const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

function formatRupiah(amount) {
  return rupiahFormatter.format(amount);
}

// Generate unique ID
function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// --- TAB ROUTING SYSTEM ---
const pageMeta = {
  dashboard: { title: 'Dashboard', subtitle: 'Selamat datang kembali! Berikut ringkasan kesehatan finansial Anda.' },
  income: { title: 'Pencatat Pendapatan', subtitle: 'Kelola gaji, hasil freelance, dan sumber pemasukan lainnya.' },
  expenses: { title: 'Pencatat Pengeluaran', subtitle: 'Pantau pengeluaran harian, analisis kategori, dan kalkulasi batas bulanan.' },
  savings: { title: 'Target Tabungan', subtitle: 'Buat target tabungan, pantau progres, dan bangun masa depan finansial Anda.' },
  loans: { title: 'Pinjaman Teman', subtitle: 'Catat pinjaman uang kepada teman dan kelola status pelunasannya.' },
  health: { title: 'Kesehatan Finansial', subtitle: 'Analisis mendalam mengenai kebiasaan keuangan dan rekomendasi tindakan.' }
};

function initNavigation() {
  const menuItems = document.querySelectorAll('.menu-item');
  const panels    = document.querySelectorAll('.tab-panel');
  const pageTitle    = document.getElementById('current-page-title');
  const pageSubtitle = document.getElementById('current-page-subtitle');
  const sidebar  = document.getElementById('app-sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  const overlay  = document.getElementById('sidebar-overlay');

  // Helper: close the mobile drawer + overlay
  function closeSidebar() {
    sidebar.classList.remove('open');
    if (overlay) {
      overlay.classList.remove('visible');
    }
  }

  // Helper: open the mobile drawer + overlay
  function openSidebar() {
    sidebar.classList.add('open');
    if (overlay) {
      overlay.classList.add('visible');
    }
  }

  // Desktop/Mobile Navigation links click handler
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tabName = item.getAttribute('data-tab');
      if (tabName) switchTab(tabName);

      // Close drawer on mobile after navigation
      if (window.innerWidth <= 768) {
        closeSidebar();
      }
    });
  });

  // Mobile Hamburger Toggle
  toggleBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.contains('open');
    if (isOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  // Tap overlay to close drawer
  if (overlay) {
    overlay.addEventListener('click', () => {
      closeSidebar();
    });
  }

  // Close sidebar on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
      closeSidebar();
    }
  });

  // View Details Link on Dashboard
  document.querySelectorAll('[data-tab-link]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = link.getAttribute('data-tab-link');
      switchTab(targetTab);
    });
  });
}

function switchTab(tabId) {
  const menuItems = document.querySelectorAll('.menu-item');
  const panels = document.querySelectorAll('.tab-panel');
  const pageTitle = document.getElementById('current-page-title');
  const pageSubtitle = document.getElementById('current-page-subtitle');

  // Remove active classes
  menuItems.forEach(mi => mi.classList.remove('active'));
  panels.forEach(p => p.classList.remove('active'));

  // Set active class on menu & panel
  const activeMenuItem = document.querySelector(`.menu-item[data-tab="${tabId}"]`);
  const activePanel = document.getElementById(tabId);
  
  if (activeMenuItem) activeMenuItem.classList.add('active');
  if (activePanel) activePanel.classList.add('active');

  // Update title & subtitle
  if (pageMeta[tabId]) {
    pageTitle.textContent = pageMeta[tabId].title;
    pageSubtitle.textContent = pageMeta[tabId].subtitle;
  }

  // Refresh dynamic charts & metrics on tab activation
  renderAll();
}

// --- MODAL CONTROLLERS ---
function openModal(modalId) {
  document.getElementById(modalId).classList.add('open');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('open');
  
  // Clear modal forms on close to prevent residue
  const form = document.querySelector(`#${modalId} form`);
  if (form) {
    form.reset();
    const idInput = form.querySelector('input[type="hidden"]');
    if (idInput) idInput.value = '';
    
    // Reset modal title to add mode
    const title = document.getElementById(`${form.id.replace('-form', '')}-modal-title`);
    if (title) {
      const entity = form.id.split('-')[0];
      let indonesianLabel = 'Item';
      if (entity === 'income') indonesianLabel = 'Pendapatan';
      else if (entity === 'expense') indonesianLabel = 'Pengeluaran';
      else if (entity === 'savings') indonesianLabel = 'Target Tabungan';
      else if (entity === 'loan') indonesianLabel = 'Pinjaman Teman';
      
      title.textContent = `Tambah ${indonesianLabel}`;
    }
  }
}

// --- CHART MANAGEMENT ---
let expenseChartInstance = null;

function renderExpenseChart(expensesData) {
  const ctx = document.getElementById('expenseCategoryChart').getContext('2d');
  
  // Group expenses by category
  const categories = ['Makanan', 'Transportasi', 'Pendidikan', 'Hiburan', 'Belanja', 'Kesehatan', 'Lainnya'];
  const categoryTotals = {};
  categories.forEach(cat => categoryTotals[cat] = 0);

  expensesData.forEach(exp => {
    if (categoryTotals.hasOwnProperty(exp.category)) {
      categoryTotals[exp.category] += exp.amount;
    } else {
      categoryTotals['Lainnya'] += exp.amount;
    }
  });

  const chartData = categories.map(cat => categoryTotals[cat]);
  const hasExpenses = chartData.some(val => val > 0);

  // Destroy old instance to avoid duplicate renders
  if (expenseChartInstance) {
    expenseChartInstance.destroy();
  }

  if (!hasExpenses) {
    // Render an empty/placeholder visual chart if no data exists
    expenseChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Tidak Ada Pengeluaran'],
        datasets: [{
          data: [1],
          backgroundColor: ['#E2E8F0'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { enabled: false }
        }
      }
    });
    return;
  }

  // Visual Colors mapping to palette
  const backgroundColors = [
    '#EF4444', // Food - Red
    '#3B82F6', // Transportation - Light Blue
    '#8B5CF6', // Education - Purple
    '#F59E0B', // Entertainment - Orange
    '#EC4899', // Shopping - Pink
    '#10B981', // Health - Teal
    '#64748B'  // Others - Slate
  ];

  expenseChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        label: 'Pengeluaran',
        data: chartData,
        backgroundColor: backgroundColors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Inter', size: 11 },
            boxWidth: 12
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` ${context.label}: ${formatRupiah(context.raw)}`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
}

// --- CALCULATIONS & STATS ---
function calculateStats() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Filter income for the current month
  const totalIncome = state.income
    .filter(inc => {
      const d = new Date(inc.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    })
    .reduce((sum, item) => sum + item.amount, 0);

  // Filter expenses for the current month
  const totalExpenses = state.expenses
    .filter(exp => {
      const d = new Date(exp.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    })
    .reduce((sum, item) => sum + item.amount, 0);

  const actualBalance = totalIncome - totalExpenses;
  
  // Available Balance should not be reduced by loans
  const availableBalance = actualBalance;

  // Total Savings is cumulative
  const totalSavings = state.savings.reduce((sum, item) => sum + item.current, 0);

  // Calculate total outstanding loans (all time) by summing outstanding of each unique borrower
  const borrowerNames = [...new Set(state.loans.map(l => l.friend.trim()))];
  let outstandingLoans = 0;
  borrowerNames.forEach(name => {
    const friendLoans = state.loans.filter(l => l.friend.trim().toLowerCase() === name.trim().toLowerCase());
    const friendRepayments = state.repayments.filter(r => r.friend.trim().toLowerCase() === name.trim().toLowerCase());
    
    const borrowed = friendLoans.reduce((sum, l) => sum + l.amount, 0);
    const repaid = friendRepayments.reduce((sum, r) => sum + r.amount, 0);
    outstandingLoans += Math.max(0, borrowed - repaid);
  });

  // Total Assets
  const totalAssets = actualBalance + outstandingLoans;

  // Financial Health Score algorithm
  // Factor 1: Savings Ratio (max 40 pts). Target: save 20% of income.
  const savingsRatio = totalIncome > 0 ? (totalSavings / totalIncome) : 0;
  const savingsScore = Math.min(40, (savingsRatio / 0.20) * 40);

  // Factor 2: Budget Control (max 45 pts). Target: expenses <= 50% of income.
  const expenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) : 0;
  let budgetScore = 0;
  if (expenseRatio <= 0.50) {
    budgetScore = 45;
  } else if (expenseRatio < 1.0) {
    // Downwards gradient from 45 down to 10
    budgetScore = 10 + 35 * (1 - (expenseRatio - 0.50) / 0.50);
  } else {
    // Spending more than earning
    budgetScore = Math.max(0, 10 * (1.5 - expenseRatio)); 
  }

  // Factor 3: Loans Penalty (max 15 pts). Target: 0 debt.
  let debtScore = 15;
  if (outstandingLoans > 0) {
    const debtRatio = totalIncome > 0 ? (outstandingLoans / totalIncome) : 0.5;
    debtScore = Math.max(0, 15 * (1 - debtRatio));
  }

  const overallHealthScore = Math.round(savingsScore + budgetScore + debtScore);

  return {
    totalIncome,
    totalExpenses,
    actualBalance,
    availableBalance,
    totalAssets,
    totalSavings,
    outstandingLoans,
    overallHealthScore,
    savingsRatio,
    expenseRatio
  };
}

// --- RENDER DOM FUNCTIONS ---

function updateDashboardMetrics(stats) {
  // Update core numbers
  document.getElementById('dash-actual-balance').textContent = formatRupiah(stats.actualBalance);
  document.getElementById('dash-available-balance').textContent = formatRupiah(stats.availableBalance);
  document.getElementById('dash-assets').textContent = formatRupiah(stats.totalAssets);
  
  // Format classes based on actual balance
  const actualBalCard = document.getElementById('dash-actual-balance').parentElement.parentElement;
  if (stats.actualBalance < 0) {
    actualBalCard.classList.remove('bg-primary-gradient');
    actualBalCard.style.background = 'linear-gradient(135deg, var(--color-danger) 0%, #F87171 100%)';
  } else {
    actualBalCard.style.background = '';
    actualBalCard.classList.add('bg-primary-gradient');
  }

  // Format classes based on available balance
  const availBalCard = document.getElementById('dash-available-balance').parentElement.parentElement;
  if (stats.availableBalance < 0) {
    availBalCard.classList.remove('bg-success-gradient');
    availBalCard.style.background = 'linear-gradient(135deg, var(--color-danger) 0%, #F87171 100%)';
  } else {
    availBalCard.style.background = '';
    availBalCard.classList.add('bg-success-gradient');
  }

  // Format classes based on total assets
  const assetsCard = document.getElementById('dash-assets').parentElement.parentElement;
  if (stats.totalAssets < 0) {
    assetsCard.classList.remove('bg-warning-gradient');
    assetsCard.style.background = 'linear-gradient(135deg, var(--color-danger) 0%, #F87171 100%)';
  } else {
    assetsCard.style.background = '';
    assetsCard.classList.add('bg-warning-gradient');
  }

  document.getElementById('dash-income').textContent = formatRupiah(stats.totalIncome);
  document.getElementById('dash-expenses').textContent = formatRupiah(stats.totalExpenses);
  document.getElementById('dash-savings').textContent = formatRupiah(stats.totalSavings);

  // Circular gauge score
  const dashScoreEl = document.getElementById('dash-health-score');
  const dashCircleEl = document.getElementById('dash-health-circle');
  const dashBadgeEl = document.getElementById('dash-health-badge');

  dashScoreEl.textContent = stats.overallHealthScore;
  
  // Circle stroke offset calculation
  const offset = 251.2 - (stats.overallHealthScore / 100) * 251.2;
  dashCircleEl.style.strokeDashoffset = offset;

  // Set health color state and badge
  if (stats.overallHealthScore >= 75) {
    dashCircleEl.style.stroke = 'var(--color-success)';
    dashBadgeEl.textContent = 'Sangat Baik';
    dashBadgeEl.className = 'badge success';
  } else if (stats.overallHealthScore >= 50) {
    dashCircleEl.style.stroke = 'var(--color-warning)';
    dashBadgeEl.textContent = 'Cukup';
    dashBadgeEl.className = 'badge warning';
  } else {
    dashCircleEl.style.stroke = 'var(--color-danger)';
    dashBadgeEl.textContent = 'Kurang';
    dashBadgeEl.className = 'badge danger';
  }

  // Mini Dashboard health tips
  const tipsEl = document.getElementById('dash-health-tips');
  tipsEl.innerHTML = '';
  
  if (stats.savingsRatio >= 0.20) {
    tipsEl.innerHTML += `<div class="health-alert success"><i class="fa-solid fa-circle-check"></i> <span>Kinerja bagus mempertahankan tabungan Anda.</span></div>`;
  } else {
    tipsEl.innerHTML += `<div class="health-alert warning"><i class="fa-solid fa-circle-exclamation"></i> <span>Coba sisihkan setidaknya 20% untuk menabung.</span></div>`;
  }

  if (stats.expenseRatio > 0.70) {
    tipsEl.innerHTML += `<div class="health-alert danger"><i class="fa-solid fa-circle-xmark"></i> <span>Kurangi pengeluaran yang tidak penting. Pengeluaran tinggi.</span></div>`;
  }

  if (stats.outstandingLoans > 0) {
    tipsEl.innerHTML += `<div class="health-alert warning"><i class="fa-solid fa-circle-exclamation"></i> <span>Tindak lanjuti pinjaman yang belum lunas.</span></div>`;
  }
}

function renderRecentTransactions() {
  const combined = [];
  
  state.income.forEach(inc => {
    combined.push({
      date: inc.date,
      type: 'Pendapatan',
      sourceOrCat: inc.source,
      desc: inc.description || '-',
      amount: inc.amount
    });
  });

  state.expenses.forEach(exp => {
    combined.push({
      date: exp.date,
      type: 'Pengeluaran',
      sourceOrCat: exp.category,
      desc: exp.description || '-',
      amount: exp.amount
    });
  });

  // Sort transaction dates descending
  combined.sort((a, b) => new Date(b.date) - new Date(a.date));

  const tbody = document.getElementById('recent-transactions-tbody');
  tbody.innerHTML = '';

  const recent = combined.slice(0, 5);

  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Belum ada transaksi yang tercatat.</td></tr>`;
    return;
  }

  recent.forEach(t => {
    const isIncome = t.type === 'Pendapatan';
    const classText = isIncome ? 'text-success font-semibold' : 'text-danger font-semibold';
    const sign = isIncome ? '+' : '-';
    
    tbody.innerHTML += `
      <tr>
        <td>${formatDateString(t.date)}</td>
        <td>
          <span class="badge ${isIncome ? 'success' : 'danger'}">${t.type}</span>
        </td>
        <td><strong>${t.sourceOrCat}</strong></td>
        <td>${t.desc}</td>
        <td class="${classText}">${sign} ${formatRupiah(t.amount)}</td>
      </tr>
    `;
  });
}

function renderIncomeTab() {
  const tbody = document.getElementById('income-tbody');
  tbody.innerHTML = '';

  if (state.income.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Tidak ada catatan pendapatan. Tambahkan di atas!</td></tr>`;
    return;
  }

  // Sort income records by date desc
  const sortedIncome = [...state.income].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedIncome.forEach(inc => {
    tbody.innerHTML += `
      <tr>
        <td>${formatDateString(inc.date)}</td>
        <td><strong>${inc.source}</strong></td>
        <td>${inc.description || '-'}</td>
        <td class="text-success font-semibold">${formatRupiah(inc.amount)}</td>
        <td>
          <div class="actions-cell">
            <button class="btn-text-primary" onclick="editIncome('${inc.id}')" title="Ubah">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="btn-text-danger" onclick="deleteIncome('${inc.id}')" title="Hapus">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
}

function renderExpenseTab(stats) {
  const tbody = document.getElementById('expense-tbody');
  tbody.innerHTML = '';

  // 1. Render Table
  if (state.expenses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Tidak ada catatan pengeluaran. Tambahkan di atas!</td></tr>`;
  } else {
    // Sort expenses by date desc
    const sortedExpenses = [...state.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    sortedExpenses.forEach(exp => {
      tbody.innerHTML += `
        <tr>
          <td>${formatDateString(exp.date)}</td>
          <td><span class="badge primary">${exp.category}</span></td>
          <td>${exp.description || '-'}</td>
          <td class="text-danger font-semibold">${formatRupiah(exp.amount)}</td>
          <td>
            <div class="actions-cell">
              <button class="btn-text-primary" onclick="editExpense('${exp.id}')" title="Ubah">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-text-danger" onclick="deleteExpense('${exp.id}')" title="Hapus">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
  }

  // 2. Render Monthly Expenses Calculation
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-11

  const monthlyExpenses = state.expenses
    .filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonth;
    })
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById('expense-month-calc').textContent = formatRupiah(monthlyExpenses);
}

function renderSavingsTab() {
  const grid = document.getElementById('savings-grid');
  grid.innerHTML = '';

  if (state.savings.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">Belum ada target tabungan. Buat sekarang untuk masa depan!</div>`;
    return;
  }

  state.savings.forEach(goal => {
    const percentage = goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0;
    const progressWidth = Math.min(100, percentage);
    
    grid.innerHTML += `
      <div class="savings-card">
        <div class="savings-card-header">
          <div class="savings-goal-info">
            <h4>${goal.name}</h4>
            <p>Target: ${formatRupiah(goal.target)}</p>
          </div>
          <button class="btn-text-danger" onclick="deleteSavingsGoal('${goal.id}')" title="Hapus Target">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <div class="savings-card-body">
          <div class="savings-progress-info">
            <span class="savings-current-amount">${formatRupiah(goal.current)}</span>
            <span class="savings-target-amount">dari ${formatRupiah(goal.target)}</span>
          </div>
          <div class="savings-progress-container">
            <div class="progress-track">
              <div class="progress-bar-fill" style="width: ${progressWidth}%"></div>
            </div>
          </div>
          <span class="savings-percentage">${percentage}% Terkumpul</span>
        </div>
        <div class="savings-card-footer">
          <button class="btn btn-secondary" onclick="openProgressModal('${goal.id}', '${goal.name}')">
            <i class="fa-solid fa-pen"></i> Update Progres
          </button>
          <button class="btn btn-secondary" onclick="editSavingsGoal('${goal.id}')" title="Ubah Target">
            <i class="fa-solid fa-gear"></i> Ubah
          </button>
        </div>
      </div>
    `;
  });
}

function renderLoansTab() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // --- Populate year filter dropdown dynamically ---
  const yearSelect = document.getElementById('loan-filter-year');
  const selectedYear = yearSelect.value;
  const allYears = [...new Set(state.loans.map(l => new Date(l.date).getFullYear()))].sort((a, b) => b - a);
  yearSelect.innerHTML = '<option value="">Semua Tahun</option>';
  allYears.forEach(y => {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    if (String(y) === selectedYear) opt.selected = true;
    yearSelect.appendChild(opt);
  });

  // --- Read filter values ---
  const searchQuery = (document.getElementById('loan-search').value || '').toLowerCase().trim();
  const filterMonth = document.getElementById('loan-filter-month').value;
  const filterYear  = document.getElementById('loan-filter-year').value;
  const filterStatus = document.getElementById('loan-filter-status').value;

  // --- Helper to get borrower specific statistics ---
  const getBorrowerStats = (name) => {
    const friendLoans = state.loans.filter(l => l.friend.trim().toLowerCase() === name.trim().toLowerCase());
    const friendRepayments = state.repayments.filter(r => r.friend.trim().toLowerCase() === name.trim().toLowerCase());
    
    const borrowed = friendLoans.reduce((sum, l) => sum + l.amount, 0);
    const repaid = friendRepayments.reduce((sum, r) => sum + r.amount, 0);
    const outstanding = Math.max(0, borrowed - repaid);
    return { borrowed, repaid, outstanding, count: friendLoans.length };
  };

  // --- Calculate summary metrics (always from ALL loans/repayments, no filters) ---
  // Total Outstanding Loans (all time) = Sum of outstanding balance for each borrower
  const borrowerNames = [...new Set(state.loans.map(l => l.friend.trim()))];
  let totalOutstanding = 0;
  borrowerNames.forEach(name => {
    totalOutstanding += getBorrowerStats(name).outstanding;
  });

  // Outstanding Loans This Month: repayments are subtracted chronologically/conceptually
  // To keep it simple and accurate: Outstanding Loans Created This Month
  let outstandingThisMonth = 0;
  state.loans.forEach(l => {
    const d = new Date(l.date);
    if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
      // Find how much was repaid against loans this month
      const borrower = l.friend.trim();
      const stats = getBorrowerStats(borrower);
      // If the borrower still has outstanding balance, we attribute this month's loans to it up to the outstanding limit
      outstandingThisMonth += Math.min(l.amount, stats.outstanding);
    }
  });

  const uniqueBorrowers = borrowerNames.length;
  const totalTransactions = state.loans.length;

  document.getElementById('loan-total-outstanding').textContent = formatRupiah(totalOutstanding);
  document.getElementById('loan-outstanding-month').textContent = formatRupiah(outstandingThisMonth);
  document.getElementById('loan-total-borrowers').textContent = uniqueBorrowers;
  document.getElementById('loan-count-unpaid').textContent = totalTransactions;

  // --- Build Borrower Summary ---
  const borrowerMap = {};
  borrowerNames.forEach(name => {
    const stats = getBorrowerStats(name);
    borrowerMap[name] = {
      name,
      count: stats.count,
      totalBorrowed: stats.borrowed,
      totalRepaid: stats.repaid,
      outstanding: stats.outstanding
    };
  });

  const borrowerList = document.getElementById('borrower-summary-list');
  const borrowers = Object.values(borrowerMap).sort((a, b) => b.outstanding - a.outstanding);

  if (borrowers.length === 0) {
    borrowerList.innerHTML = `<div class="empty-state" style="padding: 24px;">Belum ada data peminjam.</div>`;
  } else {
    borrowerList.innerHTML = borrowers.map(b => `
      <div class="borrower-row">
        <div class="borrower-row-header" onclick="openBorrowerHistory('${b.name.replace(/'/g, "\\'")}')">
          <div class="borrower-avatar">${b.name.charAt(0).toUpperCase()}</div>
          <div class="borrower-details">
            <span class="borrower-name">${b.name}</span>
            <span class="borrower-meta">${b.count} Transaksi Pinjaman</span>
          </div>
          <div class="borrower-outstanding" style="align-self: flex-start; margin-top: 4px;">
            <span class="${b.outstanding > 0 ? 'text-warning' : 'text-success'}">${b.outstanding > 0 ? formatRupiah(b.outstanding) : 'Lunas'}</span>
            <i class="fa-solid fa-chevron-right" style="font-size:0.8rem; color:var(--color-text-muted);"></i>
          </div>
        </div>
        <div class="borrower-row-body">
          <div><span>Total Dipinjam:</span> <strong>${formatRupiah(b.totalBorrowed)}</strong></div>
          <div><span>Total Dikembalikan:</span> <strong>${formatRupiah(b.totalRepaid)}</strong></div>
          <div><span>Sisa Pinjaman:</span> <strong class="${b.outstanding > 0 ? 'text-warning' : 'text-success'}">${formatRupiah(b.outstanding)}</strong></div>
        </div>
        ${b.outstanding > 0 ? `
          <div class="borrower-row-footer">
            <button class="btn btn-secondary btn-sm" onclick="openRepaymentModal('${b.name.replace(/'/g, "\\'")}', ${b.outstanding})" style="font-size: 0.75rem; padding: 6px 12px; width: 100%;">
              <i class="fa-solid fa-hand-holding-hand"></i> Rekam Pengembalian
            </button>
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  // --- Apply filters to loans table ---
  let filtered = [...state.loans];

  if (searchQuery) {
    filtered = filtered.filter(l => l.friend.toLowerCase().includes(searchQuery));
  }
  if (filterMonth !== '') {
    filtered = filtered.filter(l => new Date(l.date).getMonth() === parseInt(filterMonth));
  }
  if (filterYear !== '') {
    filtered = filtered.filter(l => new Date(l.date).getFullYear() === parseInt(filterYear));
  }
  if (filterStatus !== '') {
    filtered = filtered.filter(l => {
      const stats = getBorrowerStats(l.friend);
      const computedStatus = stats.outstanding > 0 ? 'Belum Lunas' : 'Lunas';
      return computedStatus === filterStatus;
    });
  }

  // Active filter label
  const filterLabel = document.getElementById('loan-filter-label');
  const hasFilter = searchQuery || filterMonth !== '' || filterYear !== '' || filterStatus !== '';
  if (hasFilter) {
    filterLabel.style.display = 'inline-flex';
    filterLabel.textContent = `${filtered.length} hasil`;
  } else {
    filterLabel.style.display = 'none';
  }

  // Sort by date descending
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  // --- Render Table ---
  const tbody = document.getElementById('loan-tbody');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state">${state.loans.length === 0 ? 'Belum ada pinjaman tercatat. Tambahkan di atas!' : 'Tidak ada pinjaman yang cocok dengan filter.'}</td></tr>`;
    return;
  }

  filtered.forEach(loan => {
    const stats = getBorrowerStats(loan.friend);
    const isPaid = stats.outstanding <= 0;
    const statusBadge = isPaid ? '<span class="badge success">Lunas</span>' : '<span class="badge warning">Belum Lunas</span>';

    tbody.innerHTML += `
      <tr>
        <td>
          <button class="borrower-name-link" onclick="openBorrowerHistory('${loan.friend.replace(/'/g, "\\'")}')">
            <div class="borrower-avatar-sm">${loan.friend.charAt(0).toUpperCase()}</div>
            <strong>${loan.friend}</strong>
          </button>
        </td>
        <td>${formatDateString(loan.date)}</td>
        <td>${loan.notes || '-'}</td>
        <td class="font-semibold">${formatRupiah(loan.amount)}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="actions-cell">
            ${!isPaid ? `
              <button class="btn-text-success" onclick="markLoanPaid('${loan.id}')" title="Tandai Lunas">
                <i class="fa-solid fa-square-check"></i>
              </button>
            ` : ''}
            <button class="btn-text-primary" onclick="editLoan('${loan.id}')" title="Ubah">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="btn-text-danger" onclick="deleteLoan('${loan.id}')" title="Hapus">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
}

// Open borrower history modal
function openBorrowerHistory(borrowerName) {
  const loans = state.loans
    .filter(l => l.friend.trim().toLowerCase() === borrowerName.trim().toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const repayments = state.repayments
    .filter(r => r.friend.trim().toLowerCase() === borrowerName.trim().toLowerCase())
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalAmount = loans.reduce((sum, l) => sum + l.amount, 0);
  const totalRepaid = repayments.reduce((sum, r) => sum + r.amount, 0);
  const outstanding = Math.max(0, totalAmount - totalRepaid);

  document.getElementById('borrower-modal-title').textContent = `Riwayat Pinjaman — ${borrowerName}`;

  document.getElementById('borrower-modal-summary').innerHTML = `
    <div class="borrower-modal-stat-grid">
      <div class="borrower-modal-stat">
        <span class="borrower-modal-stat-label">Total Pinjam</span>
        <strong>${formatRupiah(totalAmount)}</strong>
      </div>
      <div class="borrower-modal-stat">
        <span class="borrower-modal-stat-label">Total Bayar</span>
        <strong>${formatRupiah(totalRepaid)}</strong>
      </div>
      <div class="borrower-modal-stat">
        <span class="borrower-modal-stat-label">Sisa Pinjaman</span>
        <strong class="${outstanding > 0 ? 'text-warning' : 'text-success'}">${outstanding > 0 ? formatRupiah(outstanding) : 'Lunas ✓'}</strong>
      </div>
    </div>
  `;

  const tbody = document.getElementById('borrower-history-tbody');
  
  // Combine loans and repayments into a single chronological log for display
  const combinedLog = [];
  loans.forEach(l => {
    combinedLog.push({ date: l.date, type: 'Pinjam', notes: l.notes || 'Pinjaman baru', amount: l.amount, badge: '<span class="badge warning">Pinjaman</span>' });
  });
  repayments.forEach(r => {
    combinedLog.push({ date: r.date, type: 'Bayar', notes: r.notes || 'Pengembalian dana', amount: r.amount, badge: '<span class="badge success">Pengembalian</span>' });
  });

  // Sort combined history desc
  combinedLog.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (combinedLog.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">Belum ada riwayat transaksi.</td></tr>`;
  } else {
    tbody.innerHTML = combinedLog.map(item => `
      <tr>
        <td>${formatDateString(item.date)}</td>
        <td>${item.notes}</td>
        <td class="font-semibold ${item.type === 'Bayar' ? 'text-success' : ''}">${item.type === 'Bayar' ? '-' : ''}${formatRupiah(item.amount)}</td>
        <td>${item.badge}</td>
      </tr>
    `).join('');
  }

  openModal('borrower-modal');
}

// Open repayment recording modal
function openRepaymentModal(borrowerName, outstandingAmount) {
  document.getElementById('repayment-borrower-name').value = borrowerName;
  document.getElementById('repayment-borrower-display').value = borrowerName;
  document.getElementById('repayment-current-outstanding').value = formatRupiah(outstandingAmount);
  document.getElementById('repayment-amount').value = '';
  document.getElementById('repayment-amount').max = outstandingAmount;
  openModal('repayment-modal');
}

// Handler for recording repayment submit
document.getElementById('repayment-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const borrowerName = document.getElementById('repayment-borrower-name').value;
  const amount = parseInt(document.getElementById('repayment-amount').value, 10);
  const todayStr = new Date().toISOString().split('T')[0];

  if (isNaN(amount) || amount <= 0) return;

  const newRepayment = {
    id: generateId('rep'),
    friend: borrowerName,
    date: todayStr,
    amount: amount,
    notes: 'Pengembalian sebagian/penuh'
  };

  state.repayments.push(newRepayment);
  saveState();
  renderAll();
  closeModal('repayment-modal');
});

// Reset loan filters
function resetLoanFilters() {
  document.getElementById('loan-search').value = '';
  document.getElementById('loan-filter-month').value = '';
  document.getElementById('loan-filter-year').value = '';
  document.getElementById('loan-filter-status').value = '';
  renderLoansTab();
}


function renderHealthTab(stats) {
  const scoreEl = document.getElementById('health-score-large');
  const circleEl = document.getElementById('health-circle-large');
  const badgeEl = document.getElementById('health-badge-large');

  // Set values
  scoreEl.textContent = stats.overallHealthScore;
  const offset = 251.2 - (stats.overallHealthScore / 100) * 251.2;
  circleEl.style.strokeDashoffset = offset;

  // Set health style colors
  if (stats.overallHealthScore >= 75) {
    circleEl.style.stroke = 'var(--color-success)';
    badgeEl.textContent = 'Posisi Finansial Sangat Baik';
    badgeEl.className = 'badge success large';
  } else if (stats.overallHealthScore >= 50) {
    circleEl.style.stroke = 'var(--color-warning)';
    badgeEl.textContent = 'Cukup - Membutuhkan Tindakan';
    badgeEl.className = 'badge warning large';
  } else {
    circleEl.style.stroke = 'var(--color-danger)';
    badgeEl.textContent = 'Kondisi Finansial Kritis';
    badgeEl.className = 'badge danger large';
  }

  // Render Factor Progress Bars
  // Savings: ratio vs 20% (ideal)
  const savingsPct = Math.min(100, Math.round((stats.savingsRatio / 0.20) * 100));
  const savingsFill = document.getElementById('factor-savings-fill');
  savingsFill.style.width = `${savingsPct}%`;
  document.getElementById('factor-savings-val').textContent = `${Math.round(stats.savingsRatio * 100)}% dari pendapatan`;

  // Budget Control: ratio vs 50%
  let budgetPct = 0;
  if (stats.expenseRatio <= 0.50) budgetPct = 100;
  else if (stats.expenseRatio >= 1.0) budgetPct = 0;
  else budgetPct = Math.round((1 - (stats.expenseRatio - 0.50) / 0.50) * 100);

  const budgetFill = document.getElementById('factor-budget-fill');
  budgetFill.style.width = `${budgetPct}%`;
  if (budgetPct >= 75) budgetFill.className = 'factor-fill';
  else if (budgetPct >= 40) budgetFill.className = 'factor-fill warning';
  else budgetFill.className = 'factor-fill danger';
  document.getElementById('factor-budget-val').textContent = `${Math.round(stats.expenseRatio * 100)}% dari pendapatan`;

  // Loan/Debt exposure: debt vs income
  let debtExposurePct = 0;
  if (stats.outstandingLoans === 0) debtExposurePct = 100;
  else {
    const ratio = stats.outstandingLoans / (stats.totalIncome || 1);
    debtExposurePct = Math.max(0, Math.round((1 - ratio) * 100));
  }

  const loanFill = document.getElementById('factor-loan-fill');
  loanFill.style.width = `${debtExposurePct}%`;
  if (debtExposurePct >= 80) loanFill.className = 'factor-fill';
  else if (debtExposurePct >= 50) loanFill.className = 'factor-fill warning';
  else loanFill.className = 'factor-fill danger';
  document.getElementById('factor-loan-val').textContent = formatRupiah(stats.outstandingLoans);

  // Health detailed list recommendation items
  const recList = document.getElementById('health-recommendations-list');
  recList.innerHTML = '';

  // Savings Tip
  if (stats.savingsRatio >= 0.20) {
    recList.innerHTML += `<li class="rec-success"><i class="fa-solid fa-circle-check"></i> <div><strong>Target Tabungan:</strong> Bagus sekali dalam mempertahankan tabungan Anda. Anda secara konsisten menyisihkan 20% atau lebih dari pemasukan bulanan.</div></li>`;
  } else {
    recList.innerHTML += `<li class="rec-warning"><i class="fa-solid fa-circle-exclamation"></i> <div><strong>Target Tabungan:</strong> Tingkatkan tabungan Anda. Coba sisihkan bagian tertentu (misal: 20%) sesaat setelah menerima pemasukan. Saat ini yang ditabung: ${Math.round(stats.savingsRatio * 100)}%</div></li>`;
  }

  // Budget Tip
  if (stats.expenseRatio <= 0.60) {
    recList.innerHTML += `<li class="rec-success"><i class="fa-solid fa-circle-check"></i> <div><strong>Kontrol Anggaran:</strong> Kontrol anggaran yang sangat baik. Pengeluaran harian Anda berada dalam batas aman.</div></li>`;
  } else if (stats.expenseRatio <= 0.90) {
    recList.innerHTML += `<li class="rec-warning"><i class="fa-solid fa-circle-exclamation"></i> <div><strong>Kontrol Anggaran:</strong> Batas pengeluaran mulai meninggi. Pengeluaran mengonsumsi ${Math.round(stats.expenseRatio * 100)}% dari pendapatan Anda. Kurangi berbelanja barang non-primer.</div></li>`;
  } else {
    recList.innerHTML += `<li class="rec-danger"><i class="fa-solid fa-circle-xmark"></i> <div><strong>Kontrol Anggaran:</strong> Anggaran dalam kondisi kritis. Anda menghabiskan hampir seluruh pemasukan bulanan (${Math.round(stats.expenseRatio * 100)}%). Evaluasi biaya tetap vs biaya variabel segera.</div></li>`;
  }

  // Loan Tip
  if (stats.outstandingLoans === 0) {
    recList.innerHTML += `<li class="rec-success"><i class="fa-solid fa-circle-check"></i> <div><strong>Manajemen Utang:</strong> Hebat! Anda tidak memiliki pinjaman belum lunas atau utang piutang. Pertahankan!</div></li>`;
  } else {
    recList.innerHTML += `<li class="rec-warning"><i class="fa-solid fa-circle-exclamation"></i> <div><strong>Manajemen Utang:</strong> Tindak lanjuti pelunasan piutang. Ada pinjaman teman sebesar ${formatRupiah(stats.outstandingLoans)} yang belum terbayar. Menanyakan dengan sopan dapat meningkatkan cadangan kas Anda.</div></li>`;
  }
}

// Landing Page Preview Variables
let lpExpenseChartInstance = null;

// Helper function to animate numbers
function animateValue(obj, start, end, duration, isCurrency = false) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const currentVal = Math.floor(progress * (end - start) + start);
    if (isCurrency) {
      obj.innerHTML = formatRupiah(currentVal);
    } else {
      obj.innerHTML = currentVal;
    }
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

function renderLandingPreview(stats) {
  const emptyState = document.getElementById('lp-preview-empty');
  const liveState = document.getElementById('lp-preview-live');
  
  if (!emptyState || !liveState) return;

  const hasData = state.income.length > 0 || state.expenses.length > 0 || state.loans.length > 0 || state.savings.length > 0;

  if (!hasData) {
    emptyState.style.display = 'block';
    liveState.style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    liveState.style.display = 'block';

    // Animate stats
    const saldoEl = document.getElementById('lp-live-saldo');
    const incomeEl = document.getElementById('lp-live-income');
    const expenseEl = document.getElementById('lp-live-expense');
    const savingsEl = document.getElementById('lp-live-savings');
    const scoreEl = document.getElementById('lp-live-score');
    
    if (saldoEl) animateValue(saldoEl, 0, Math.max(0, stats.availableBalance), 1000, true);
    if (incomeEl) animateValue(incomeEl, 0, stats.totalIncome, 1000, true);
    if (expenseEl) animateValue(expenseEl, 0, stats.totalExpenses, 1000, true);
    if (savingsEl) animateValue(savingsEl, 0, stats.totalSavings, 1000, true);
    if (scoreEl) animateValue(scoreEl, 0, stats.overallHealthScore, 1000, false);

    // Also update the static showcase health gauge if live data exists
    const staticCircle = document.getElementById('lp-static-health-circle');
    const staticScore = document.getElementById('lp-static-health-score');
    const staticLabel = document.getElementById('lp-static-health-label');
    
    if (staticCircle && staticScore && staticLabel) {
      animateValue(staticScore, 0, stats.overallHealthScore, 1000, false);
      const offset = 251.2 - (stats.overallHealthScore / 100) * 251.2;
      staticCircle.style.strokeDashoffset = offset;
      
      if (stats.overallHealthScore >= 75) {
        staticCircle.style.stroke = 'var(--color-success)';
        staticLabel.textContent = 'Good';
        staticLabel.style.color = 'var(--color-success)';
      } else if (stats.overallHealthScore >= 50) {
        staticCircle.style.stroke = 'var(--color-warning)';
        staticLabel.textContent = 'Fair';
        staticLabel.style.color = 'var(--color-warning)';
      } else {
        staticCircle.style.stroke = 'var(--color-danger)';
        staticLabel.textContent = 'Poor';
        staticLabel.style.color = 'var(--color-danger)';
      }
    }

    // Recent Transactions
    const txList = document.getElementById('lp-live-transactions');
    if (txList) {
      const combined = [];
      state.income.forEach(inc => combined.push({ date: inc.date, type: 'Pendapatan', source: inc.source, amount: inc.amount, isIncome: true }));
      state.expenses.forEach(exp => combined.push({ date: exp.date, type: 'Pengeluaran', source: exp.category, amount: exp.amount, isIncome: false }));
      
      combined.sort((a, b) => new Date(b.date) - new Date(a.date));
      const recentTx = combined.slice(0, 3);
      
      txList.innerHTML = '';
      if (recentTx.length === 0) {
        txList.innerHTML = '<li><span class="text-muted">Belum ada transaksi</span></li>';
      } else {
        recentTx.forEach(tx => {
          const colorClass = tx.isIncome ? 'text-success' : 'text-danger';
          const sign = tx.isIncome ? '+' : '-';
          txList.innerHTML += `
            <li>
              <span>${tx.source}</span>
              <span class="${colorClass} font-semibold">${sign}${formatRupiah(tx.amount)}</span>
            </li>
          `;
        });
      }
    }

    // Mini Chart
    const ctx = document.getElementById('lpExpenseChart');
    if (ctx) {
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth();
      const currentMonthExpenses = state.expenses.filter(exp => {
        const d = new Date(exp.date);
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });

      const categoryTotals = {};
      currentMonthExpenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
      });

      const labels = Object.keys(categoryTotals);
      const data = Object.values(categoryTotals);

      if (lpExpenseChartInstance) {
        lpExpenseChartInstance.destroy();
      }

      if (labels.length === 0) {
        // Dummy data if no expenses but has income/savings
        lpExpenseChartInstance = new Chart(ctx, {
          type: 'doughnut',
          data: { labels: ['Belum ada pengeluaran'], datasets: [{ data: [1], backgroundColor: ['#cbd5e1'] }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, cutout: '75%' }
        });
      } else {
        const backgroundColors = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#64748b'];
        lpExpenseChartInstance = new Chart(ctx, {
          type: 'doughnut',
          data: { labels: labels, datasets: [{ data: data, backgroundColor: backgroundColors.slice(0, labels.length), borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 11 } } } }, cutout: '70%' }
        });
      }
    }
  }
}

// Master rendering manager
function renderAll() {
  const stats = calculateStats();
  
  updateDashboardMetrics(stats);
  renderRecentTransactions();
  renderExpenseChart(state.expenses);
  
  renderIncomeTab();
  renderExpenseTab(stats);
  renderSavingsTab();
  renderLoansTab();
  
  renderHealthTab(stats);

  // Update landing page preview
  renderLandingPreview(stats);
}

// Utility date string parser
function formatDateString(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// --- CRUD EVENT HANDLERS ---

// --- INCOME CRUD ---
document.getElementById('income-form').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = document.getElementById('income-id').value;
  const date = document.getElementById('income-date').value;
  const source = document.getElementById('income-source').value;
  const description = document.getElementById('income-desc').value;
  const amount = parseInt(document.getElementById('income-amount').value, 10);

  if (id) {
    // Update Mode
    const index = state.income.findIndex(item => item.id === id);
    if (index !== -1) {
      state.income[index] = { id, date, source, description, amount };
    }
  } else {
    // Create Mode
    const newIncome = {
      id: generateId('inc'),
      date,
      source,
      description,
      amount
    };
    state.income.push(newIncome);
  }

  saveState();
  renderAll();
  closeModal('income-modal');
});

function editIncome(id) {
  const incomeItem = state.income.find(item => item.id === id);
  if (!incomeItem) return;

  document.getElementById('income-id').value = incomeItem.id;
  document.getElementById('income-date').value = incomeItem.date;
  document.getElementById('income-source').value = incomeItem.source;
  document.getElementById('income-desc').value = incomeItem.description || '';
  document.getElementById('income-amount').value = incomeItem.amount;

  document.getElementById('income-modal-title').textContent = 'Ubah Pendapatan';
  openModal('income-modal');
}

function deleteIncome(id) {
  if (confirm('Apakah Anda yakin ingin menghapus catatan pendapatan ini?')) {
    state.income = state.income.filter(item => item.id !== id);
    saveState();
    renderAll();
  }
}


// --- EXPENSE CRUD ---
document.getElementById('expense-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('expense-id').value;
  const date = document.getElementById('expense-date').value;
  const category = document.getElementById('expense-category').value;
  const description = document.getElementById('expense-desc').value;
  const amount = parseInt(document.getElementById('expense-amount').value, 10);

  if (id) {
    // Update Mode
    const index = state.expenses.findIndex(item => item.id === id);
    if (index !== -1) {
      state.expenses[index] = { id, date, category, description, amount };
    }
  } else {
    // Create Mode
    const newExpense = {
      id: generateId('exp'),
      date,
      category,
      description,
      amount
    };
    state.expenses.push(newExpense);
  }

  saveState();
  renderAll();
  closeModal('expense-modal');
});

function editExpense(id) {
  const expItem = state.expenses.find(item => item.id === id);
  if (!expItem) return;

  document.getElementById('expense-id').value = expItem.id;
  document.getElementById('expense-date').value = expItem.date;
  document.getElementById('expense-category').value = expItem.category;
  document.getElementById('expense-desc').value = expItem.description || '';
  document.getElementById('expense-amount').value = expItem.amount;

  document.getElementById('expense-modal-title').textContent = 'Ubah Pengeluaran';
  openModal('expense-modal');
}

function deleteExpense(id) {
  if (confirm('Apakah Anda yakin ingin menghapus catatan pengeluaran ini?')) {
    state.expenses = state.expenses.filter(item => item.id !== id);
    saveState();
    renderAll();
  }
}


// --- SAVINGS GOALS CRUD ---
document.getElementById('savings-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('savings-id').value;
  const name = document.getElementById('savings-name').value;
  const target = parseInt(document.getElementById('savings-target').value, 10);
  const current = parseInt(document.getElementById('savings-current').value, 10);

  if (id) {
    // Update Mode
    const index = state.savings.findIndex(item => item.id === id);
    if (index !== -1) {
      state.savings[index] = { id, name, target, current };
    }
  } else {
    // Create Mode
    const newGoal = {
      id: generateId('sav'),
      name,
      target,
      current
    };
    state.savings.push(newGoal);
  }

  saveState();
  renderAll();
  closeModal('savings-modal');
});

function editSavingsGoal(id) {
  const goalItem = state.savings.find(item => item.id === id);
  if (!goalItem) return;

  document.getElementById('savings-id').value = goalItem.id;
  document.getElementById('savings-name').value = goalItem.name;
  document.getElementById('savings-target').value = goalItem.target;
  document.getElementById('savings-current').value = goalItem.current;

  document.getElementById('savings-modal-title').textContent = 'Ubah Target Tabungan';
  openModal('savings-modal');
}

function deleteSavingsGoal(id) {
  if (confirm('Apakah Anda yakin ingin menghapus target tabungan ini?')) {
    state.savings = state.savings.filter(item => item.id !== id);
    saveState();
    renderAll();
  }
}

// Progress Addition Modal Handlers
function openProgressModal(id, name) {
  document.getElementById('savings-progress-id').value = id;
  document.getElementById('savings-progress-label').textContent = `Tambah / Kurang jumlah tabungan untuk target "${name}"`;
  document.getElementById('savings-progress-add-amount').value = '';
  openModal('savings-progress-modal');
}

document.getElementById('savings-progress-form').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = document.getElementById('savings-progress-id').value;
  const addVal = parseInt(document.getElementById('savings-progress-add-amount').value, 10);
  
  const goal = state.savings.find(item => item.id === id);
  if (goal) {
    // Mutate state current savings
    goal.current = Math.max(0, goal.current + addVal);
    saveState();
    renderAll();
  }
  closeModal('savings-progress-modal');
});


// --- FRIEND LOANS CRUD ---
document.getElementById('loan-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('loan-id').value;
  const friend = document.getElementById('loan-friend').value;
  const date = document.getElementById('loan-date').value;
  const notes = document.getElementById('loan-notes').value;
  const amount = parseInt(document.getElementById('loan-amount').value, 10);

  if (id) {
    const index = state.loans.findIndex(item => item.id === id);
    if (index !== -1) {
      state.loans[index] = { id, friend, date, notes, amount };
    }
  } else {
    const newLoan = {
      id: generateId('loan'),
      friend,
      date,
      notes,
      amount
    };
    state.loans.push(newLoan);
  }

  saveState();
  renderAll();
  closeModal('loan-modal');
});

function editLoan(id) {
  const loanItem = state.loans.find(item => item.id === id);
  if (!loanItem) return;

  document.getElementById('loan-id').value = loanItem.id;
  document.getElementById('loan-friend').value = loanItem.friend;
  document.getElementById('loan-date').value = loanItem.date;
  document.getElementById('loan-notes').value = loanItem.notes || '';
  document.getElementById('loan-amount').value = loanItem.amount;

  document.getElementById('loan-modal-title').textContent = 'Ubah Pinjaman Teman';
  openModal('loan-modal');
}

function markLoanPaid(id) {
  const loanItem = state.loans.find(item => item.id === id);
  if (loanItem) {
    const borrowerName = loanItem.friend;
    
    // Calculate current outstanding for this borrower
    const totalBorrowed = state.loans
      .filter(l => l.friend.trim().toLowerCase() === borrowerName.trim().toLowerCase())
      .reduce((sum, l) => sum + l.amount, 0);
      
    const totalRepaid = state.repayments
      .filter(r => r.friend.trim().toLowerCase() === borrowerName.trim().toLowerCase())
      .reduce((sum, r) => sum + r.amount, 0);
      
    const outstanding = Math.max(0, totalBorrowed - totalRepaid);
    
    if (outstanding > 0) {
      // Record a repayment for the exact remaining outstanding balance
      const todayStr = new Date().toISOString().split('T')[0];
      const newRepayment = {
        id: generateId('rep'),
        friend: borrowerName,
        date: todayStr,
        amount: outstanding,
        notes: 'Pelunasan Penuh ✓'
      };
      state.repayments.push(newRepayment);
      saveState();
      renderAll();
    }
  }
}

function deleteLoan(id) {
  if (confirm('Apakah Anda yakin ingin menghapus catatan pinjaman ini?')) {
    state.loans = state.loans.filter(item => item.id !== id);
    saveState();
    renderAll();
  }
}


// ===================================================
// LANDING PAGE FUNCTIONS
// ===================================================

/**
 * Hide the landing page and show the dashboard with a smooth fade-in animation.
 */
function enterDashboard() {
  const lp  = document.getElementById('landing-page');
  const app = document.getElementById('dashboard-app-wrapper');
  if (!lp || !app) return;

  // Close mobile landing-page menu if open
  const mobileMenu = document.getElementById('lp-mobile-menu');
  if (mobileMenu) mobileMenu.classList.remove('open');

  // Fade-out landing page
  lp.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
  lp.style.opacity = '0';
  lp.style.transform = 'scale(0.98)';

  setTimeout(() => {
    lp.classList.remove('landing-page-active');
    lp.classList.add('landing-hidden');
    lp.style.opacity = '';
    lp.style.transform = '';

    // Show dashboard wrapper with fade-in animation
    app.classList.remove('dashboard-hidden');
    app.classList.add('dashboard-visible', 'dashboard-fade-in');
    app.addEventListener('animationend', () => {
      app.classList.remove('dashboard-fade-in');
    }, { once: true });

    // Always activate the Dashboard tab and refresh all widgets
    switchTab('dashboard');
    renderAll();

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 350);
}

/**
 * Hide the dashboard and return to the landing page with a smooth transition.
 * All Local Storage data is preserved — no page reload.
 */
function backToHome() {
  const lp  = document.getElementById('landing-page');
  const app = document.getElementById('dashboard-app-wrapper');
  if (!lp || !app) return;

  // Close mobile sidebar if open
  const sidebar = document.getElementById('app-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('visible');

  // Fade-out dashboard
  app.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
  app.style.opacity = '0';
  app.style.transform = 'translateY(8px)';

  setTimeout(() => {
    app.classList.remove('dashboard-visible', 'dashboard-fade-in');
    app.classList.add('dashboard-hidden');
    app.style.opacity = '';
    app.style.transform = '';

    // Restore landing page
    lp.classList.remove('landing-hidden');
    lp.classList.add('landing-page-active', 'lp-fade-in');
    lp.addEventListener('animationend', () => {
      lp.classList.remove('lp-fade-in');
    }, { once: true });

    // Smooth scroll to top of landing page
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Re-trigger scroll-fade animations for sections that are visible at top
    setTimeout(() => {
      document.querySelectorAll('.scroll-fade').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
          el.classList.add('visible');
        }
      });
    }, 100);
  }, 350);
}

/**
 * Initialise IntersectionObserver for .scroll-fade elements on the landing page.
 */
function initScrollAnimations() {
  const targets = document.querySelectorAll('.scroll-fade');
  if (!targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach(el => observer.observe(el));
}

/**
 * Toggle the mobile nav dropdown on the landing page.
 */
function toggleLpMenu() {
  const menu = document.getElementById('lp-mobile-menu');
  if (menu) menu.classList.toggle('open');
}

// --- RUNTIME STARTUP ---
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initNavigation();
  renderAll();
  initScrollAnimations();

  // Handle responsive layout recalculation on window resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Only re-render if the dashboard is currently active
      const appWrapper = document.getElementById('dashboard-app-wrapper');
      if (appWrapper && appWrapper.classList.contains('dashboard-visible')) {
        renderAll();
      }
    }, 200); // Debounce to prevent performance issues during active resize
  });
});
