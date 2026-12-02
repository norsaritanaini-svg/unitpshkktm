/**
 * Dashboard PSH — Kolej Komuniti Temerloh
 * JavaScript Utama: Navigasi, Carta, Sesi, Toast, Filter
 */

// ============================================================
// TOAST NOTIFICATION
// ============================================================

/**
 * Papar toast notification
 * @param {string} message  - Teks mesej
 * @param {'success'|'error'|'info'|'warning'} type - Jenis toast
 * @param {number} duration - Tempoh dalam ms (default: 3500)
 */
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => toast.classList.add('toast-show'));

  // Auto remove
  setTimeout(() => {
    toast.classList.remove('toast-show');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, duration);
}

// ============================================================
// SESI PENGGUNA
// ============================================================

function loadUserSession() {
  const raw = sessionStorage.getItem('psh_user');
  if (!raw) {
    // Tiada sesi — hantar ke login (dalam persekitaran demo, kita isi default)
    const demo = { name: 'Ahmad Faizal', role: 'Pentadbir' };
    sessionStorage.setItem('psh_user', JSON.stringify(demo));
    updateUserUI(demo);
    return;
  }
  updateUserUI(JSON.parse(raw));
}

function updateUserUI(user) {
  const nameEl   = document.getElementById('userName');
  const roleEl   = document.getElementById('userRole');
  const avatarEl = document.getElementById('userAvatar');
  const settingNameEl = document.getElementById('settingName');

  if (nameEl)   nameEl.textContent   = user.name || 'Pengguna';
  if (roleEl)   roleEl.textContent   = user.role || 'Staf PSH';
  if (avatarEl) avatarEl.textContent = (user.name || 'U').charAt(0).toUpperCase();
  if (settingNameEl) settingNameEl.value = user.name || '';
}

// Log Keluar
document.getElementById('btnLogout')?.addEventListener('click', () => {
  if (confirm('Adakah anda pasti ingin log keluar?')) {
    sessionStorage.removeItem('psh_user');
    window.location.href = 'login.html';
  }
});

// ============================================================
// SIDEBAR TOGGLE (MOBILE)
// ============================================================

const sidebar        = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const btnHamburger   = document.getElementById('btnHamburger');

function openSidebar() {
  sidebar?.classList.add('open');
  sidebarOverlay?.classList.add('open');
  btnHamburger?.classList.add('active');
}

function closeSidebar() {
  sidebar?.classList.remove('open');
  sidebarOverlay?.classList.remove('open');
  btnHamburger?.classList.remove('active');
}

btnHamburger?.addEventListener('click', () => {
  sidebar?.classList.contains('open') ? closeSidebar() : openSidebar();
});

sidebarOverlay?.addEventListener('click', closeSidebar);

// ============================================================
// NAVIGASI HALAMAN
// ============================================================

const PAGE_META = {
  dashboard:    { title: 'Dashboard Utama',          subtitle: 'Selamat datang! Berikut adalah ringkasan terkini.' },
  pelajar:      { title: 'Pengurusan Pelajar',       subtitle: 'Senarai dan maklumat semua pelajar berdaftar.' },
  kursus:       { title: 'Kursus & Program',         subtitle: 'Urus semua kursus dan program PSH.' },
  pendaftaran:  { title: 'Pendaftaran Pelajar',      subtitle: 'Daftar pelajar baru ke program PSH.' },
  bayaran:      { title: 'Bayaran & Yuran',          subtitle: 'Rekod dan pantau status pembayaran yuran.' },
  jadual:       { title: 'Jadual Kelas',             subtitle: 'Jadual pengajaran mingguan untuk semua kursus.' },
  laporan:      { title: 'Laporan & Analitik',       subtitle: 'Statistik dan laporan prestasi unit PSH.' },
  tetapan:      { title: 'Tetapan Akaun',            subtitle: 'Kemaskini maklumat dan kata laluan anda.' },
};

function showPage(pageId) {
  // Sembunyikan semua halaman
  document.querySelectorAll('[id^="page-"]').forEach(el => {
    el.style.display = 'none';
  });

  // Papar halaman yang dipilih
  const target = document.getElementById('page-' + pageId);
  if (target) target.style.display = 'block';

  // Kemaskini nav aktif
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageId);
  });

  // Kemaskini topbar
  const meta = PAGE_META[pageId] || { title: pageId, subtitle: '' };
  document.getElementById('pageTitle').textContent    = meta.title;
  const subtitleEl = document.getElementById('pageSubtitle');
  if (subtitleEl) subtitleEl.textContent = meta.subtitle;

  // Inisialisasi carta jika perlu
  if (pageId === 'dashboard') initDashboardCharts();
  if (pageId === 'laporan')   initLaporanChart();

  // Scroll ke atas
  window.scrollTo(0, 0);
}

// Pasang event listener pada semua nav-item
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  // Langkau yang sudah ada onclick
  if (item.getAttribute('onclick')) return;
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    if (page === 'pengguna') {
      window.location.href = 'pages/users.html';
    } else {
      showPage(page);
      closeSidebar(); // tutup sidebar selepas navigate (mobile)
    }
  });
});

// ============================================================
// FILTER PELAJAR
// ============================================================

// Data pelajar (demo) — sumber untuk filter
const PELAJAR_DATA = [
  { no: 1, nama: 'Nurul Ain binti Hamid',    ic: '900214-11-5678', program: 'Jahitan Fesyen',   tel: '019-3456789', tarikh: '28 Nov 2024', status: 'Aktif' },
  { no: 2, nama: 'Mohd Hafiz bin Alias',      ic: '880506-06-1234', program: 'Masakan & Pastri', tel: '013-7891234', tarikh: '27 Nov 2024', status: 'Belum Bayar' },
  { no: 3, nama: 'Siti Hajar binti Osman',    ic: '950823-12-9012', program: 'ICT Asas',          tel: '011-2345678', tarikh: '26 Nov 2024', status: 'Aktif' },
  { no: 4, nama: 'Ahmad Zulkifli bin Nor',    ic: '920314-08-3456', program: 'Keusahawanan',      tel: '017-5678901', tarikh: '25 Nov 2024', status: 'Menunggu' },
  { no: 5, nama: 'Farah Diana binti Razi',    ic: '991205-14-7890', program: 'Kecantikan & Spa',  tel: '012-9012345', tarikh: '24 Nov 2024', status: 'Aktif' },
  { no: 6, nama: 'Norzalina binti Yusuf',     ic: '870912-05-2345', program: 'Jahitan Fesyen',   tel: '016-3456780', tarikh: '20 Nov 2024', status: 'Tangguh' },
];

function statusBadge(status) {
  const map = {
    'Aktif':       'badge-success',
    'Belum Bayar': 'badge-warning',
    'Menunggu':    'badge-info',
    'Tangguh':     'badge-muted',
    'Tamat':       'badge-muted',
  };
  return map[status] || 'badge-muted';
}

// renderPelajarTable — will be replaced by renderPelajarTablePaged below (defined later)
// keeping a stub so code above that references it doesn't break before the full version loads
function renderPelajarTable(list, total, from, to) {
  renderPelajarTablePaged(list, total ?? list.length, from ?? 1, to ?? list.length);
}

// ============================================================
// CARTA — DASHBOARD
// ============================================================

let chartEnrolmen  = null;
let chartProgram   = null;
let chartKehadiran = null;

function initDashboardCharts() {
  // Carta Enrolmen Bulanan
  const ctxE = document.getElementById('chartEnrolmen');
  if (ctxE && !chartEnrolmen) {
    chartEnrolmen = new Chart(ctxE, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogs', 'Sep', 'Okt', 'Nov', 'Dis'],
        datasets: [{
          label: 'Pelajar Baru Didaftar',
          data: [22, 30, 28, 35, 42, 38, 25, 30, 48, 55, 57, 0],
          borderColor: '#2980b9',
          backgroundColor: 'rgba(41,128,185,0.08)',
          borderWidth: 2.5,
          pointBackgroundColor: '#2980b9',
          pointRadius: 4,
          tension: 0.4,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: 'index', intersect: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f0f0f0' },
            ticks: { font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
        },
      },
    });
  }

  // Carta Program Popular (Donut)
  const ctxP = document.getElementById('chartProgram');
  if (ctxP && !chartProgram) {
    chartProgram = new Chart(ctxP, {
      type: 'doughnut',
      data: {
        labels: ['Jahitan Fesyen', 'Masakan & Pastri', 'ICT Asas', 'Keusahawanan', 'Kecantikan & Spa', 'Lain-lain'],
        datasets: [{
          data: [82, 65, 70, 55, 42, 28],
          backgroundColor: [
            '#2980b9', '#27ae60', '#f39c12',
            '#e74c3c', '#8e44ad', '#95a5a6',
          ],
          borderWidth: 2,
          borderColor: '#fff',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 11 }, padding: 10, boxWidth: 12 },
          },
        },
      },
    });
  }

  // Carta Kehadiran (Bar)
  const ctxK = document.getElementById('chartKehadiran');
  if (ctxK && !chartKehadiran) {
    chartKehadiran = new Chart(ctxK, {
      type: 'bar',
      data: {
        labels: ['Jahitan Fesyen', 'Masakan & Pastri', 'ICT Asas', 'Keusahawanan', 'Kecantikan & Spa', 'B.Inggeris'],
        datasets: [{
          label: 'Kadar Kehadiran (%)',
          data: [91, 85, 88, 78, 93, 82],
          backgroundColor: [
            'rgba(41,128,185,0.75)',
            'rgba(39,174,96,0.75)',
            'rgba(243,156,18,0.75)',
            'rgba(231,76,60,0.75)',
            'rgba(142,68,173,0.75)',
            'rgba(149,165,166,0.75)',
          ],
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.raw}% kehadiran`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 50,
            max: 100,
            ticks: { callback: v => v + '%', font: { size: 11 } },
            grid: { color: '#f0f0f0' },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
        },
      },
    });
  }
}

// ============================================================
// CARTA — LAPORAN
// ============================================================

let chartLaporan = null;

function initLaporanChart() {
  const ctx = document.getElementById('chartLaporan');
  if (ctx && !chartLaporan) {
    chartLaporan = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['2020', '2021', '2022', '2023', '2024'],
        datasets: [
          {
            label: 'Pelajar Daftar',
            data: [180, 210, 245, 298, 342],
            backgroundColor: 'rgba(41,128,185,0.7)',
            borderRadius: 6,
          },
          {
            label: 'Pelajar Tamat',
            data: [155, 190, 220, 272, 198],
            backgroundColor: 'rgba(39,174,96,0.7)',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { size: 12 }, padding: 16, boxWidth: 14 },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f0f0f0' },
            ticks: { font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 12 } },
          },
        },
      },
    });
  }
}

// ============================================================
// BORANG PENDAFTARAN — submit demo
// ============================================================

function submitDaftar(e) {
  e.preventDefault();
  showToast('Pendaftaran berjaya disimpan! Dalam sistem sebenar, data akan dihantar ke pangkalan data.', 'success');
  e.target.reset();
}

function saveTetapan() {
  showToast('Tetapan profil berjaya disimpan!', 'success');
}

// ============================================================
// KPI ANIMATED COUNTER
// ============================================================

function animateCounters() {
  document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
    const target   = parseInt(el.dataset.target, 10);
    const isCurrency = el.dataset.format === 'currency';
    const duration = 1200;
    const steps    = 50;
    const step     = duration / steps;
    let current    = 0;

    const timer = setInterval(() => {
      current += target / steps;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      const val = Math.floor(current);
      el.textContent = isCurrency ? val.toLocaleString('ms-MY') : val.toLocaleString('ms-MY');
    }, step);
  });
}

// ============================================================
// DARK MODE
// ============================================================

function initDarkMode() {
  const saved = localStorage.getItem('psh_dark_mode');
  if (saved === '1') {
    document.body.classList.add('dark-mode');
    const btn = document.getElementById('btnDarkMode');
    if (btn) btn.textContent = '☀️';
  }
}

document.getElementById('btnDarkMode')?.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('psh_dark_mode', isDark ? '1' : '0');
  const btn = document.getElementById('btnDarkMode');
  if (btn) btn.textContent = isDark ? '☀️' : '🌙';
});

// ============================================================
// BREADCRUMB
// ============================================================

const BREADCRUMB_MAP = {
  dashboard:   ['🏠 Dashboard'],
  pelajar:     ['🏠 Dashboard', 'Pengurusan', '👨‍🎓 Pelajar'],
  kursus:      ['🏠 Dashboard', 'Pengurusan', '📚 Kursus & Program'],
  pendaftaran: ['🏠 Dashboard', 'Pengurusan', '📝 Pendaftaran'],
  bayaran:     ['🏠 Dashboard', 'Pengurusan', '💰 Bayaran & Yuran'],
  jadual:      ['🏠 Dashboard', 'Jadual & Laporan', '📅 Jadual Kelas'],
  laporan:     ['🏠 Dashboard', 'Jadual & Laporan', '📊 Laporan & Analitik'],
  tetapan:     ['🏠 Dashboard', 'Sistem', '⚙️ Tetapan'],
};

function updateBreadcrumb(pageId) {
  const bc = document.getElementById('breadcrumb');
  if (!bc) return;
  const crumbs = BREADCRUMB_MAP[pageId] || ['🏠 Dashboard'];
  bc.innerHTML = crumbs.map((c, i) => {
    if (i === 0) return `<a onclick="showPage('dashboard')">${c}</a>`;
    if (i < crumbs.length - 1) return `<span>›</span><span>${c}</span>`;
    return `<span>›</span><span style="color:var(--text-main); font-weight:600;">${c}</span>`;
  }).join('');
}

// ============================================================
// LOCALSTORAGE — Data Pelajar Persistent
// ============================================================

const LS_KEY = 'psh_pelajar_data';

function loadPelajarFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        PELAJAR_DATA.length = 0;
        parsed.forEach(p => PELAJAR_DATA.push(p));
      }
    }
  } catch (_) { /* gunakan data default jika gagal */ }
}

function savePelajarToStorage() {
  localStorage.setItem(LS_KEY, JSON.stringify(PELAJAR_DATA));
}

// ============================================================
// PAGINATION PELAJAR
// ============================================================

const ROWS_PER_PAGE = 5;
let currentPage     = 1;
let filteredData    = [...PELAJAR_DATA];

function renderPelajarPage(data, page) {
  filteredData = data;
  const totalPages = Math.max(1, Math.ceil(data.length / ROWS_PER_PAGE));
  if (page > totalPages) page = totalPages;
  currentPage = page;

  const start  = (page - 1) * ROWS_PER_PAGE;
  const slice  = data.slice(start, start + ROWS_PER_PAGE);

  renderPelajarTable(slice, data.length, start + 1, start + slice.length);
  renderPagination(totalPages, page, data);
}

function renderPagination(totalPages, page, data) {
  const container = document.getElementById('pelajarPagination');
  if (!container) return;

  let html = '';
  html += `<button class="pagination-btn" onclick="renderPelajarPage(filteredData, ${page - 1})" ${page === 1 ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>‹ Sebelum</button>`;

  const maxVisible = 5;
  let startPage = Math.max(1, page - 2);
  let endPage   = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);

  for (let i = startPage; i <= endPage; i++) {
    html += `<button class="pagination-btn ${i === page ? 'active' : ''}" onclick="renderPelajarPage(filteredData, ${i})">${i}</button>`;
  }

  html += `<button class="pagination-btn" onclick="renderPelajarPage(filteredData, ${page + 1})" ${page === totalPages ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>Seterusnya ›</button>`;

  container.innerHTML = html;
}

function renderPelajarTablePaged(list, total, from, to) {
  const tbody = document.getElementById('pelajarBody');
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding:40px 20px; color:var(--text-muted);">
          <div style="font-size:36px; margin-bottom:10px;">🔍</div>
          <div style="font-weight:600; font-size:14px;">Tiada rekod ditemui</div>
          <div style="font-size:12px; margin-top:4px;">Cuba ubah carian atau filter anda.</div>
        </td>
      </tr>`;
    const countEl = document.getElementById('pelajarCount');
    if (countEl) countEl.textContent = 'Tiada rekod ditemui';
    document.getElementById('pelajarPagination').innerHTML = '';
    return;
  }

  tbody.innerHTML = list.map(p => `
    <tr>
      <td>${p.no}</td>
      <td><strong>${p.nama}</strong></td>
      <td>${p.ic}</td>
      <td>${p.program}</td>
      <td>${p.tel}</td>
      <td>${p.tarikh}</td>
      <td><span class="badge ${statusBadge(p.status)}">${p.status}</span></td>
      <td><a href="#" onclick="openPelajarModal(${p.no}); return false;" style="color:#2980b9; font-size:12px; font-weight:600;">Lihat / Edit</a></td>
    </tr>
  `).join('');

  const countEl = document.getElementById('pelajarCount');
  if (countEl) countEl.textContent = `Menunjukkan ${from}–${to} daripada ${total} rekod`;
}

// Patch filterPelajar to use pagination
function filterPelajar() {
  const q       = (document.getElementById('pelajarSearch')?.value || '').toLowerCase();
  const status  = document.getElementById('pelajarFilterStatus')?.value || '';
  const program = document.getElementById('pelajarFilterProgram')?.value || '';

  const result = PELAJAR_DATA.filter(p => {
    const matchQ       = !q || p.nama.toLowerCase().includes(q) || p.ic.includes(q) || p.program.toLowerCase().includes(q);
    const matchStatus  = !status  || p.status === status;
    const matchProgram = !program || p.program === program;
    return matchQ && matchStatus && matchProgram;
  });

  renderPelajarPage(result, 1);
}

// ============================================================
// CRUD MODAL PELAJAR
// ============================================================

let _modalPelajarId = null; // ID pelajar yang sedang dibuka

function openPelajarModal(id) {
  const p = PELAJAR_DATA.find(x => x.no === id);
  if (!p) return;
  _modalPelajarId = id;

  document.getElementById('modalPelajarTitle').textContent = `📋 Maklumat Pelajar — ${p.nama}`;
  document.getElementById('mpNama').value    = p.nama;
  document.getElementById('mpIc').value      = p.ic;
  document.getElementById('mpTel').value     = p.tel;
  document.getElementById('mpEmail').value   = p.email || '';
  document.getElementById('mpProgram').value = p.program;
  document.getElementById('mpStatus').value  = p.status;
  document.getElementById('mpTarikh').value  = p.tarikh;
  document.getElementById('mpJantina').value = p.jantina || 'Perempuan';

  document.getElementById('modalPelajarOverlay').classList.add('open');
}

function closePelajarModal() {
  document.getElementById('modalPelajarOverlay').classList.remove('open');
  _modalPelajarId = null;
}

function savePelajarModal() {
  const idx = PELAJAR_DATA.findIndex(x => x.no === _modalPelajarId);
  if (idx === -1) return;

  PELAJAR_DATA[idx] = {
    ...PELAJAR_DATA[idx],
    nama:    document.getElementById('mpNama').value,
    ic:      document.getElementById('mpIc').value,
    tel:     document.getElementById('mpTel').value,
    email:   document.getElementById('mpEmail').value,
    program: document.getElementById('mpProgram').value,
    status:  document.getElementById('mpStatus').value,
    jantina: document.getElementById('mpJantina').value,
  };

  savePelajarToStorage();
  closePelajarModal();
  filterPelajar();
  showToast('Maklumat pelajar berjaya dikemaskini!', 'success');
}

function padamPelajar() {
  const p = PELAJAR_DATA.find(x => x.no === _modalPelajarId);
  if (!p) return;
  if (!confirm(`Padam rekod pelajar "${p.nama}"? Tindakan ini tidak boleh dibatalkan.`)) return;

  const idx = PELAJAR_DATA.findIndex(x => x.no === _modalPelajarId);
  PELAJAR_DATA.splice(idx, 1);
  savePelajarToStorage();
  closePelajarModal();
  filterPelajar();
  showToast(`Rekod "${p.nama}" telah dipadam.`, 'warning');
}

// Close modal on overlay click
document.getElementById('modalPelajarOverlay')?.addEventListener('click', (e) => {
  if (e.target === document.getElementById('modalPelajarOverlay')) closePelajarModal();
});

// ============================================================
// PATCH showPage — tambah breadcrumb & counter trigger
// ============================================================

const _origShowPage = showPage;
showPage = function(pageId) {
  _origShowPage(pageId);
  updateBreadcrumb(pageId);
  if (pageId === 'dashboard') animateCounters();
};

// ============================================================
// BOOT — Muat semua komponen
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  loadUserSession();
  loadPelajarFromStorage();
  showPage('dashboard');
  renderPelajarPage(PELAJAR_DATA, 1);
});
