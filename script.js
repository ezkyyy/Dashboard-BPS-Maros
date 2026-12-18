/* =========================================================
   Monitoring SE2026 - BPS Kabupaten Maros
   Application Logic & Dummy Data (script.js)
   ========================================================= */

/* Data NYATA SE2026 Kab. Maros — dari ekspor SQLLab + master sub-SLS (wilker 7308).
   Sumber: data/real-maros.js, dihasilkan ulang oleh tools/generate-data.py. */

const REAL = typeof REAL_MAROS !== 'undefined' ? REAL_MAROS : null;

// 1. Rekap per kecamatan. target = unit usaha terdata, realisasi = usaha yang sudah sah.
const kecamatanData = (REAL ? REAL.kecamatan : []).map((k) => ({
  nama: k.nama,
  kodeBps: k.kodeBps,
  target: k.total,
  realisasi: k.sah,
  antrean: k.antrean,
  belum: k.belum,
  koreksi: k.koreksi,
  subsls: k.subsls,
  subslsSah: k.subslsSah,
  slsTotal: k.slsTotal,
  slsSelesai: k.slsSelesai,
  jumlahDesa: k.desa,
  ppl: k.pencacah,
  klas1: k.klas1,
  klas2: k.klas2,
  kk: k.kk,
  muatan: k.muatan,
  usahaMaster: k.usahaMaster,
  status: k.status,
}));

// 2. Tahapan alur kerja FASIH (pengganti deret harian — ekspor tidak memuat tanggal)
const STATUS_KELOMPOK = [
  { key: 'sah', label: 'Sah (disetujui pengawas / admin)', warna: '#15803D' },
  { key: 'antrean', label: 'Menunggu validasi pengawas', warna: '#A16207' },
  { key: 'belum', label: 'Belum masuk (draft / open)', warna: '#78716C' },
  { key: 'koreksi', label: 'Ditolak / dicabut', warna: '#B91C1C' },
];

// 3. Capaian per desa/kelurahan (103 baris) — bahan peta panas desa
const desaData = REAL ? REAL.desa : [];

// 4. Pencacah (PPL). Nama diambil dari lokap email ekspor, tanpa menampilkan surelnya.
const petugasMonitoringData = (REAL ? REAL.pencacah : []).map((r, i) => ({
  id: 'PPL-' + String(i + 1).padStart(3, '0'),
  ppl: r.nama,
  kecamatan: r.kecamatan,
  subsls: r.subsls,
  total: r.total,
  sah: r.sah,
  antrean: r.antrean,
  belum: r.belum,
  koreksi: r.koreksi,
}));

// 5. Rincian perlu koreksi per kecamatan, diurutkan terbanyak
function daftarKoreksi() {
  return kecamatanData
    .map((k) => {
      const st = k.status || {};
      return {
        nama: k.nama,
        ditolak: (st['REJECTED BY Pengawas'] || 0) + (st['REJECTED BY Admin Kabupaten'] || 0),
        dicabut: (st['REVOKED BY Pengawas'] || 0) + (st['REVOKED BY Admin Kabupaten'] || 0),
        disetujui: st['APPROVED BY Pengawas'] || 0,
        subsls: k.subsls,
        pencacah: k.ppl,
      };
    })
    .filter((x) => x.ditolak + x.dicabut > 0)
    .sort((a, b) => b.ditolak + b.dicabut - (a.ditolak + a.dicabut));
}

// ==================== SISTEM WARNA HEATMAP ====================
// Skala panas progres lapangan: semakin HIJAU semakin bagus, semakin MERAH semakin kritis.
// Semua warna dipilih agar teks putih di atasnya lolos WCAG AA (>= 4.5:1).
// Ambang pita disesuaikan rentang skor riil Kab. Maros pada ekspor ini (35–68),
// sehingga seluruh tingkat warna benar-benar terpakai dan peta tetap terbaca.
const HEAT_SCALE = [
  { min: 65, hex: '#15803D', label: 'Sangat Baik', band: '≥ 65' },
  { min: 55, hex: '#4D7C0F', label: 'Baik', band: '55 – 64' },
  { min: 45, hex: '#A16207', label: 'Cukup', band: '45 – 54' },
  { min: 38, hex: '#C2410C', label: 'Kurang', band: '38 – 44' },
  { min: 0, hex: '#B91C1C', label: 'Kritis', band: '< 38' },
];

const heatStep = (score) => HEAT_SCALE.find((s) => score >= s.min) || HEAT_SCALE[HEAT_SCALE.length - 1];
const heatColor = (score) => heatStep(score).hex;
const clampPct = (v) => Math.max(0, Math.min(100, v));

// ==================== INDIKATOR DARI DATA NYATA ====================
// Skor 0–100 tiap dimensi. Tidak ada angka karangan: semua dari kolom ekspor.
function metrikKecamatan(k) {
  const diproses = k.sah + k.antrean;
  const lajuAntrean = k.target > 0 ? k.antrean / k.target : 0;
  const lajuKoreksi = diproses > 0 ? k.koreksi / diproses : 0;

  return {
    sah: clampPct((k.realisasi / k.target) * 100),
    subsls: clampPct((k.subslsSah / k.subsls) * 100),
    sls: clampPct((k.slsSelesai / k.slsTotal) * 100),
    // antrean 0% -> 100 ; antrean 50% -> 0
    antrean: clampPct(100 - lajuAntrean * 200),
    // tanpa koreksi -> 100 ; 25% hasil diproses ditolak/dicabut -> 0
    koreksi: clampPct(100 - lajuKoreksi * 400),
  };
}

// Skor gabungan. Bobot diletakkan pada indikator yang membedakan antarkecamatan:
// capaian usaha (0,50) dan beban antrean (0,25). Ketuntasan sub-SLS/SLS masih sangat
// rendah di semua wilayah (0–17) sehingga hanya diberi bobot kecil, dan kebersihan data
// merata tinggi (85–99) sehingga tetap dihitung namun tidak menentukan peringkat.
function skorGabungan(k) {
  const m = metrikKecamatan(k);
  return Math.round(m.sah * 0.5 + m.antrean * 0.25 + m.koreksi * 0.15 + m.subsls * 0.1);
}

// Status baris tabel, mengikuti kondisi nyata pekerjaan pencacah
function statusPencacah(p) {
  if (p.total > 0 && p.sah === p.total) return 'Selesai';
  const pct = (p.sah / p.total) * 100;
  if (pct < 40) return 'Perlu Atensi';
  return 'Berjalan';
}

// ==================== STATE APLIKASI ====================

let currentPage = 1;
const rowsPerPage = 8;
let filteredRows = [...petugasMonitoringData];
let kecamatanChartInstance = null;
let statusChartInstance = null;
let activeView = 'dashboard';
let heatSortMode = 'asc';

// Status pembaruan data.
// 'snapshot' = menampilkan hasil ekspor apa adanya (bawaan, angka tidak diubah-ubah).
// 'otomatis' = mengulang muat ulang data dari sumber (berkas/endpoint) tiap interval.
const live = {
  mode: 'snapshot',
  intervalMs: 30000,
  timer: null,
  muatTerakhir: null,
  berubahRow: new Set(),
  diumumkanPada: 0,
};

// Stempel waktu ekspor: 20260814T073118 -> "14 Agu 2026 07:31"
function labelSnapshot() {
  const stempel = REAL && REAL.meta ? REAL.meta.stempelWaktu : '';
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/.exec(stempel || '');
  if (!m) return 'Snapshot FASIH SE2026';
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `Ekspor ${+m[3]} ${bulan[+m[2] - 1]} ${m[1]} • ${m[4]}:${m[5]} WITA`;
}

const reduzMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Format angka Indonesia (titik ribuan, koma desimal)
const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(num);
const formatPct = (num, desimal = 1) =>
  Number(num).toFixed(desimal).replace('.', ',') + '%';

// Jam WITA (Asia/Makassar) — zona waktu Kabupaten Maros, format 24 jam "HH:MM[:SS]"
function jamWita(denganDetik = true) {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    ...(denganDetik ? { second: '2-digit' } : {}),
    timeZone: 'Asia/Makassar',
    hour12: false,
  }).format(new Date());
}

// ==================== INISIALISASI ====================
document.addEventListener('DOMContentLoaded', () => {
  terapkanReferensiWilayah();
  lucide.createIcons();
  populateKecamatanDropdown();
  initCharts();
  applyTableFilters();
  renderSecondaryViews();
  renderHeatmap();
  renderHeatLegend();
  updateKpiView();
  renderStatusStats();
  updateSidebarProgress();
  bindEvents();
  initPeta();
  startLiveFeed();
  muatSumberEksternal().then((hasil) => {
    if (hasil.sumber === 'eksternal') {
      renderHeatmap();
      renderLive();
      showToast('Data sumber eksternal berhasil dimuat.');
    }
  });
});

// ==================== NAVIGASI & SIDEBAR ====================
const viewMeta = {
  dashboard: {
    title: 'Dashboard Monitoring Lapangan SE2026',
    subtitle: 'Pemantauan real-time pencacahan unit usaha/perusahaan & validasi PML',
  },
  wilayah: {
    title: 'Progres Wilayah (Kecamatan & Desa)',
    subtitle: 'Capaian realisasi pencacahan dan penyelesaian SLS pada 14 kecamatan di Kab. Maros',
  },
  petugas: {
    title: 'Kinerja Petugas Lapangan (PML & PPL)',
    subtitle: 'Evaluasi produktivitas pencacahan PPL dan kecepatan validasi pengawas PML',
  },
  anomali: {
    title: 'Data Anomali & Antrean Validasi',
    subtitle: 'Pemeriksaan konsistensi KBLI, geotagging Wilkerstat, dan validasi PML',
  },
  laporan: {
    title: 'Pusat Laporan & Ekspor Data',
    subtitle: 'Unduh rekapitulasi progres resmi SE2026 BPS Kabupaten Maros',
  },
};

function switchNav(target) {
  activeView = target;

  // Toggle nav active state
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === target);
  });

  // Toggle view sections
  Object.keys(viewMeta).forEach((key) => {
    const el = document.getElementById(`view-${key}`);
    if (el) el.classList.toggle('hidden', key !== target);
  });

  // Update Header title
  document.getElementById('page-title').textContent = viewMeta[target].title;
  document.getElementById('page-subtitle').textContent = viewMeta[target].subtitle;

  // Close mobile sidebar after selection
  closeSidebar();

  // Leaflet salah hitung ukuran saat kontainernya masih tersembunyi
  if (target === 'wilayah' && petaState.map) {
    setTimeout(() => {
      petaState.map.invalidateSize();
      if (petaState.perluSesuaikan) sesuaikanUkuranPeta();
      perbaruiPeta();
    }, 60);
  }
}

function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  sidebar.classList.remove('-translate-x-full');
  backdrop.classList.remove('hidden');
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  sidebar.classList.add('-translate-x-full');
  backdrop.classList.add('hidden');
}

// ==================== EVENT LISTENERS ====================
function bindEvents() {
  // Nav clicks
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchNav(btn.dataset.nav));
  });

  // Mobile sidebar controls
  document.getElementById('open-sidebar-btn').addEventListener('click', openSidebar);
  document.getElementById('close-sidebar-btn').addEventListener('click', closeSidebar);
  document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);

  // Muat ulang data sekarang juga
  document.getElementById('sync-btn').addEventListener('click', () => muatUlangData());

  // Alih mode: snapshot diam <-> muat ulang otomatis
  document.getElementById('live-toggle').addEventListener('click', () => {
    live.mode === 'otomatis' ? modeSnapshot() : modeOtomatis();
  });

  // Urutan baris heatmap
  document.getElementById('heat-sort').addEventListener('change', (e) => {
    heatSortMode = e.target.value;
    renderHeatmap();
  });

  // Hemat daya: berhenti memperbarui saat tab tidak terlihat
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTimer();
    else if (live.running) startTimer();
  });

  // Table search & filters
  document.getElementById('search-input').addEventListener('input', () => {
    currentPage = 1;
    applyTableFilters();
  });
  document.getElementById('kecamatan-filter').addEventListener('change', () => {
    currentPage = 1;
    applyTableFilters();
  });
  document.getElementById('status-filter').addEventListener('change', () => {
    currentPage = 1;
    applyTableFilters();
  });

  // Export CSV button
  document.getElementById('export-csv-btn').addEventListener('click', exportMonitoringCSV);

  // Modal close handlers
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('modal-close-footer').addEventListener('click', closeModal);
  document.getElementById('detail-modal').addEventListener('click', (e) => {
    if (e.target.id === 'detail-modal') closeModal();
  });
}

// ==================== KPI NASIONAL ====================
// Semua angka KPI adalah penjumlahan langsung dari kolom ekspor FASIH.
function computeKPIs() {
  return {
    target: kecamatanData.reduce((a, k) => a + k.target, 0),
    sah: kecamatanData.reduce((a, k) => a + k.realisasi, 0),
    antrean: kecamatanData.reduce((a, k) => a + k.antrean, 0),
    belum: kecamatanData.reduce((a, k) => a + k.belum, 0),
    koreksi: kecamatanData.reduce((a, k) => a + k.koreksi, 0),
    sls: kecamatanData.reduce((a, k) => a + k.slsTotal, 0),
    subsls: kecamatanData.reduce((a, k) => a + k.subsls, 0),
    // jumlah pencacah unik dari ekspor (bukan penjumlahan per kecamatan, yang bisa menghitung
    // orang yang sama dua kali bila bekerja lintas kecamatan)
    pencacah: REAL ? REAL.pencacah.length : 0,
  };
}

function updateKpiView() {
  const d = computeKPIs();
  const pct = clampPct((d.sah / d.target) * 100);
  const masuk = clampPct(((d.sah + d.antrean) / d.target) * 100);

  document.getElementById('kpi-target').textContent = formatNumber(d.target);
  document.getElementById('kpi-realisasi').textContent = formatNumber(d.sah);
  document.getElementById('kpi-realisasi-pct').textContent = formatPct(pct);
  document.getElementById('kpi-realisasi-bar').style.width = `${pct}%`;
  document.getElementById('kpi-realisasi-bar').style.background = heatColor(pct);
  document.getElementById('kpi-anomali').textContent = formatNumber(d.antrean);

  const dev = document.getElementById('kpi-deviasi');
  if (dev) {
    dev.textContent = `${formatPct(masuk)} sudah masuk sistem`;
    dev.style.color = masuk >= 80 ? '#15803D' : '#9A4708';
  }
  const sls = document.getElementById('kpi-sls');
  if (sls) sls.textContent = formatNumber(d.sls);
  const rinci = document.getElementById('kpi-anomali-rinci');
  if (rinci) {
    rinci.textContent = `${formatNumber(d.antrean)} menunggu pengawas • ${formatNumber(d.koreksi)} perlu koreksi • ${formatNumber(d.belum)} belum dicacah`;
  }
  const ppl = document.getElementById('kpi-ppl-aktif');
  if (ppl) ppl.textContent = formatNumber(d.pencacah);
  const subsls = document.getElementById('kpi-subsls');
  if (subsls) subsls.textContent = formatNumber(d.subsls);
  const badge = document.getElementById('nav-anomali-badge');
  if (badge) badge.textContent = formatNumber(d.antrean);
  const badge2 = document.getElementById('nav-pencacah-badge');
  if (badge2) badge2.textContent = formatNumber(d.pencacah);
}

// ==================== CHARTS (Chart.js) ====================
// Sumber data bar kecamatan: diurutkan dari capaian tertinggi, diwarnai skala panas.
function kecamatanChartData() {
  const sorted = [...kecamatanData].sort(
    (a, b) => b.realisasi / b.target - a.realisasi / a.target
  );
  return {
    sorted,
    labels: sorted.map((k) => k.nama),
    percentages: sorted.map((k) => Number(((k.realisasi / k.target) * 100).toFixed(1))),
    colors: sorted.map((k) => heatColor((k.realisasi / k.target) * 100)),
  };
}

function refreshKecamatanChart() {
  if (!kecamatanChartInstance) return;
  const d = kecamatanChartData();
  kecamatanChartInstance.data.labels = d.labels;
  kecamatanChartInstance.data.datasets[0].data = d.percentages;
  kecamatanChartInstance.data.datasets[0].backgroundColor = d.colors;
  kecamatanChartInstance.update('none');
}

function initCharts() {
  Chart.defaults.font.family = '"Plus Jakarta Sans", "Inter", sans-serif';
  Chart.defaults.color = '#57534E';

  // 1. Horizontal Bar Chart: Capaian Progres per Kecamatan (heatmap ramp)
  const kec = kecamatanChartData();

  const ctxKec = document.getElementById('kecamatanChart').getContext('2d');
  kecamatanChartInstance = new Chart(ctxKec, {
    type: 'bar',
    data: {
      labels: kec.labels,
      datasets: [
        {
          label: 'Capaian (%)',
          data: kec.percentages,
          backgroundColor: kec.colors,
          borderRadius: 6,
          barThickness: 16,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: reduzMotion() ? 0 : 450 },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1C1917',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const item = kecamatanChartData().sorted[ctx.dataIndex];
              const sisa = item.target - item.realisasi;
              return [
                ` Capaian ${ctx.raw}% (${formatNumber(item.realisasi)} / ${formatNumber(item.target)} usaha)`,
                ` Sisa beban ${formatNumber(sisa)} usaha • ${item.slsTotal - item.slsSelesai} SLS belum selesai`,
              ];
            },
            afterLabel: (ctx) => {
              const item = kecamatanChartData().sorted[ctx.dataIndex];
              return ` Status: ${heatStep(kec.percentages[ctx.dataIndex]).label}`;
            },
          },
        },
      },
      scales: {
        x: {
          min: 0,
          max: 100,
          grid: { color: '#F0EAE4' },
          ticks: {
            callback: (val) => `${val}%`,
            font: { size: 11 },
          },
        },
        y: {
          grid: { display: false },
          ticks: {
            color: '#1C1917',
            font: { size: 12, weight: '600' },
          },
        },
      },
    },
  });

  // 2. Stacked bar: komposisi tahapan alur kerja tiap kecamatan (persen)
  const ctxTrend = document.getElementById('trendChart').getContext('2d');
  const urut = [...kecamatanData].sort((a, b) => b.total - a.total);

  statusChartInstance = new Chart(ctxTrend, {
    type: 'bar',
    data: statusChartData(urut),
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: reduzMotion() ? 0 : 450 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'start',
          labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, pointStyle: 'rectRounded', font: { size: 10, weight: '600' } },
        },
        tooltip: {
          backgroundColor: '#1C1917',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const k = statusChartInstance.$urut[ctx.dataIndex];
              const g = STATUS_KELOMPOK[ctx.datasetIndex];
              return ` ${g.label}: ${formatNumber(k[g.key])} usaha (${ctx.raw.toFixed(1).replace('.', ',')}%)`;
            },
            footer: (items) => {
              const k = statusChartInstance.$urut[items[0].dataIndex];
              return `Total terdata: ${formatNumber(k.total)} • ${formatNumber(k.subsls)} sub-SLS • ${formatNumber(k.ppl)} pencacah`;
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          min: 0,
          max: 100,
          grid: { color: '#F0EAE4' },
          ticks: { callback: (v) => `${v}%`, font: { size: 10 } },
        },
        y: { stacked: true, grid: { display: false }, ticks: { color: '#1C1917', font: { size: 11, weight: '600' } } },
      },
    },
  });
  statusChartInstance.$urut = urut;
}

// Konversi kolom status ekspor menjadi persentase bertumpuk per kecamatan
function statusChartData(urut) {
  return {
    labels: urut.map((k) => k.nama),
    datasets: STATUS_KELOMPOK.map((g) => ({
      label: g.label,
      data: urut.map((k) => Number(((k[g.key] / k.total) * 100).toFixed(1))),
      $abs: urut.map((k) => k[g.key]),
      backgroundColor: g.warna,
      borderRadius: 3,
      barThickness: 15,
    })),
  };
}

function refreshStatusChart() {
  if (!statusChartInstance) return;
  const urut = [...kecamatanData].sort((a, b) => b.total - a.total);
  statusChartInstance.data = statusChartData(urut);
  statusChartInstance.$urut = urut;
  statusChartInstance.update('none');
}

// ==================== TABEL MONITORING & FILTER ====================
function populateKecamatanDropdown() {
  const select = document.getElementById('kecamatan-filter');
  kecamatanData.forEach((kec) => {
    const opt = document.createElement('option');
    opt.value = kec.nama;
    opt.textContent = `Kec. ${kec.nama}`;
    select.appendChild(opt);
  });
}

function applyTableFilters() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const kecFilter = document.getElementById('kecamatan-filter').value;
  const statusFilter = document.getElementById('status-filter').value;

  filteredRows = petugasMonitoringData.filter((row) => {
    const matchesSearch =
      !query ||
      row.ppl.toLowerCase().includes(query) ||
      row.kecamatan.toLowerCase().includes(query) ||
      String(row.subsls).includes(query);

    const matchesKec = kecFilter === 'ALL' || row.kecamatan === kecFilter;
    const matchesStatus = statusFilter === 'ALL' || row.status === statusFilter;

    return matchesSearch && matchesKec && matchesStatus;
  });

  renderTable();
}

function getStatusBadge(status) {
  if (status === 'Selesai') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bps-green-light text-bps-green-dark border border-bps-green/30">
      <span class="w-1.5 h-1.5 rounded-full bg-bps-green"></span> Selesai
    </span>`;
  }
  if (status === 'Berjalan') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bps-primary-light text-bps-primary-ink border border-bps-primary-strong/30">
      <span class="w-1.5 h-1.5 rounded-full bg-bps-primary-strong"></span> Berjalan
    </span>`;
  }
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bps-warn-light text-bps-warn-dark border border-bps-warn/30">
    <span class="w-1.5 h-1.5 rounded-full bg-bps-warn"></span> Perlu Atensi
  </span>`;
}

// Bar progres memakai skala panas yang sama dengan heatmap wilayah
function progressBarStyle(pct) {
  return `background:${heatColor(pct)}`;
}

function renderTable() {
  const tbody = document.getElementById('monitoring-table-body');
  const countInfo = document.getElementById('table-count-info');
  const paginationEl = document.getElementById('table-pagination');

  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;

  const startIdx = (currentPage - 1) * rowsPerPage;
  const pageItems = filteredRows.slice(startIdx, startIdx + rowsPerPage);

  if (totalItems === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="py-12 text-center text-stone-500">
          <div class="flex flex-col items-center gap-2">
            <i data-lucide="search-x" class="w-8 h-8 text-stone-300"></i>
            <p class="font-semibold text-stone-700">Data petugas atau wilayah tidak ditemukan</p>
            <p class="text-xs">Ubah kata kunci pencarian atau reset filter kecamatan.</p>
          </div>
        </td>
      </tr>
    `;
    countInfo.textContent = 'Menampilkan 0 data';
    paginationEl.innerHTML = '';
    lucide.createIcons();
    return;
  }

  tbody.innerHTML = pageItems
    .map((item) => {
      const pct = Math.round((item.sah / item.total) * 1000) / 10;
      const status = statusPencacah(item);

      return `
        <tr class="hover:bg-stone-50/90 transition-colors">
          <td class="py-3.5 px-5">
            <div class="font-semibold text-stone-900">${item.ppl}</div>
            <div class="text-[11px] text-stone-400 font-medium">${item.id}</div>
          </td>
          <td class="py-3.5 px-4 font-semibold text-stone-800">Kec. ${item.kecamatan}</td>
          <td class="py-3.5 px-4 text-right tabular-nums">
            <div class="font-semibold text-stone-800">${item.subsls} sub-SLS</div>
            <div class="text-[11px] text-stone-400">${formatNumber(item.belum)} belum masuk</div>
          </td>
          <td class="py-3.5 px-4 text-right tabular-nums">
            <div class="font-semibold text-stone-800">${formatNumber(item.total)}</div>
            <div class="text-[11px] text-stone-400">${formatNumber(item.antrean)} antrean</div>
          </td>
          <td class="py-3.5 px-4 text-right tabular-nums">
            <div class="font-semibold text-stone-900">${formatNumber(item.sah)}</div>
            <div class="text-[11px] ${item.koreksi > 0 ? 'text-bps-warn-dark' : 'text-bps-green-dark'}">
              ${item.koreksi > 0 ? `${item.koreksi} koreksi` : 'tanpa koreksi'}
            </div>
          </td>
          <td class="py-3.5 px-4">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold text-stone-800 tabular-nums">${formatPct(pct)}</span>
              <span class="text-[11px] text-stone-500">${formatNumber(item.total - item.sah)} tersisa</span>
            </div>
            <div class="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full" style="width: ${clampPct(pct)}%;${progressBarStyle(pct)}"></div>
            </div>
          </td>
          <td class="py-3.5 px-4 text-center">${getStatusBadge(status)}</td>
          <td class="py-3.5 px-5 text-center">
            <button
              onclick="openDetailModal('${item.id}')"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-bps-border bg-white hover:bg-bps-primary-light hover:text-bps-primary-ink hover:border-bps-primary-strong/40 text-xs font-semibold text-stone-700 transition cursor-pointer"
            >
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              Detail
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  const endIdx = Math.min(startIdx + rowsPerPage, totalItems);
  countInfo.textContent = `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalItems} pencacah`

  // Pagination Buttons
  let pagHtml = `
    <button
      onclick="goToPage(${currentPage - 1})"
      ${currentPage === 1 ? 'disabled' : ''}
      class="px-2.5 py-1.5 rounded-lg border border-bps-border bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
    >
      Sebelumnya
    </button>
  `;

  for (let p = 1; p <= totalPages; p++) {
    const isCurrent = p === currentPage;
    pagHtml += `
      <button
        onclick="goToPage(${p})"
        class="w-8 h-8 rounded-lg text-xs font-semibold transition ${
          isCurrent
            ? 'bg-bps-primary-strong text-white shadow-sm'
            : 'border border-bps-border bg-white text-stone-600 hover:bg-stone-100'
        }"
      >
        ${p}
      </button>
    `;
  }

  pagHtml += `
    <button
      onclick="goToPage(${currentPage + 1})"
      ${currentPage === totalPages ? 'disabled' : ''}
      class="px-2.5 py-1.5 rounded-lg border border-bps-border bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
    >
      Berikutnya
    </button>
  `;

  paginationEl.innerHTML = pagHtml;
  lucide.createIcons();
}

function goToPage(page) {
  currentPage = page;
  renderTable();
}

// ==================== MODAL DETAIL PETUGAS ====================
function openDetailModal(id) {
  const item = petugasMonitoringData.find((d) => d.id === id);
  if (!item) return;

  const pct = (item.sah / item.total) * 100;
  const k = kecamatanData.find((x) => x.nama === item.kecamatan);
  document.getElementById('modal-subtitle').textContent = `${item.id} • Kec. ${item.kecamatan}`;

  document.getElementById('modal-body').innerHTML = `
    <div class="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
      <div>
        <p class="text-xs text-stone-500">Pencacah Lapangan (PPL)</p>
        <p class="text-base font-bold text-stone-900">${item.ppl}</p>
      </div>
      ${getStatusBadge(statusPencacah(item))}
    </div>

    <div class="grid grid-cols-2 gap-3 text-xs">
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Cakupan Sub-SLS</span>
        <span class="font-semibold text-stone-800 mt-0.5 block">${item.subsls} sub-SLS</span>
      </div>
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Usaha Terdata</span>
        <span class="font-semibold text-stone-800 mt-0.5 block">${formatNumber(item.total)}</span>
      </div>
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Usaha Sah</span>
        <span class="font-bold text-bps-green-dark mt-0.5 block">${formatNumber(item.sah)} (${formatPct(pct)})</span>
      </div>
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Menunggu Validasi</span>
        <span class="font-bold text-stone-900 mt-0.5 block">${formatNumber(item.antrean)}</span>
      </div>
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Belum Masuk (draft/open)</span>
        <span class="font-semibold text-stone-800 mt-0.5 block">${formatNumber(item.belum)}</span>
      </div>
      <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
        <span class="text-stone-500 block">Ditolak / Dicabut</span>
        <span class="font-bold ${item.koreksi > 0 ? 'text-bps-warn-dark' : 'text-bps-green-dark'} mt-0.5 block">${formatNumber(item.koreksi)}</span>
      </div>
    </div>

    ${
      k
        ? `<div class="p-3.5 rounded-xl bg-bps-primary-light/60 border border-bps-primary-strong/20 text-xs space-y-1">
             <div class="font-bold text-bps-primary-ink flex items-center gap-1.5">
               <i data-lucide="info" class="w-4 h-4"></i> Konteks Kecamatan
             </div>
             <p class="text-stone-700 leading-relaxed">
               Kec. ${k.nama}: ${formatNumber(k.total)} usaha terdata, ${formatNumber(k.sah)} sah
               (${formatPct((k.sah / k.total) * 100)}), ${k.subsls} sub-SLS pada ${k.slsTotal} SLS
               dan ${k.jumlahDesa} desa/kelurahan, ditangani ${k.ppl} pencacah.
             </p>
           </div>`
        : ''
    }

    <div class="flex items-center justify-between text-xs text-stone-500 pt-1">
      <span>Sumber:</span>
      <span class="font-semibold text-stone-700">${labelSnapshot()}</span>
    </div>
  `;

  const modal = document.getElementById('detail-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  lucide.createIcons();
}

function closeModal() {
  const modal = document.getElementById('detail-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ==================== SECONDARY VIEWS ====================
function renderSecondaryViews() {
  // 1. Rekap numerik per kecamatan (angka persis di balik heatmap)
  renderWilayahRecap();

  // 1b. Ringkasan kinerja pencacah
  const d = computeKPIs();
  const beban = Math.round(d.target / (d.pencacah || 1));
  const rawan = petugasMonitoringData.filter((p) => p.total >= 40 && p.sah / p.total < 0.4).length;
  const isi = (id, val) => {
    const e = document.getElementById(id);
    if (e) e.textContent = val;
  };
  isi('petugas-beban', `${formatNumber(beban)} usaha / orang`);
  isi('petugas-beban-sub', `${formatNumber(d.pencacah)} pencacah menangani ${formatNumber(d.subsls)} sub-SLS`);
  isi('petugas-antrean', formatNumber(d.antrean));
  isi('petugas-antrean-sub', `${formatPct((d.antrean / d.target) * 100)} dari usaha terdata, menunggu keputusan pengawas`);
  isi('petugas-rawan', `${rawan} pencacah`);
  isi('petugas-rawan-sub', 'Capaian sah di bawah 40% dengan beban minimal 40 usaha');

  // 2. Pencacah dengan capaian terbaik (data nyata)
  const papan = document.getElementById('pml-leaderboard');
  const judulPapan = document.getElementById('pml-board-title');
  if (judulPapan) judulPapan.textContent = 'Pencacah dengan Capaian Terbaik';
  const unggulan = [...petugasMonitoringData]
    .filter((x) => x.total >= 60)
    .sort((a, b) => b.sah / b.total - a.sah / a.total)
    .slice(0, 6);

  papan.innerHTML = unggulan
    .map(
      (p, idx) => {
        const pct = (p.sah / p.total) * 100;
        return `
        <div class="flex items-center justify-between p-4 rounded-xl border border-bps-border bg-stone-50/50">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-bps-primary-strong text-white font-bold text-sm flex items-center justify-center shrink-0">
              #${idx + 1}
            </div>
            <div class="min-w-0">
              <p class="font-bold text-sm text-stone-900 truncate">${p.ppl}</p>
              <p class="text-xs text-stone-500">Kec. ${p.kecamatan} • ${p.subsls} sub-SLS</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="text-sm font-extrabold tabular-nums" style="color:${heatColor(pct)}">${formatPct(pct)}</p>
            <p class="text-[11px] text-stone-500 tabular-nums">${formatNumber(p.sah)} / ${formatNumber(p.total)}</p>
          </div>
        </div>`;
      }
    )
    .join('');

  // 3. Rincian perlu koreksi (ditolak/dicabut) per kecamatan
  const kontainer = document.getElementById('anomali-list');
  const koreksi = daftarKoreksi();
  const totalKoreksi = koreksi.reduce((a, x) => a + x.ditolak + x.dicabut, 0);

  kontainer.innerHTML = koreksi
    .map((a) => {
      const jumlah = a.ditolak + a.dicabut;
      const share = a.disetujui + a.ditolak + a.dicabut > 0 ? (jumlah / (a.disetujui + jumlah)) * 100 : 0;
      const prioritas = share >= 3 ? 'Tinggi' : share >= 1.5 ? 'Sedang' : 'Rendah';
      return `
      <div class="p-4 rounded-xl border border-bps-border bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-bps-primary-ink">${a.kode || a.nama}</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${
              prioritas === 'Tinggi' ? 'bg-bps-warn-light text-bps-warn-dark' : 'bg-stone-100 text-stone-700'
            }">Prioritas ${prioritas}</span>
            <span class="text-xs font-semibold text-stone-800">Kec. ${a.nama}</span>
          </div>
          <p class="text-xs font-semibold text-stone-700">${formatNumber(a.ditolak)} ditolak pengawas • ${formatNumber(a.dicabut)} dicabut</p>
          <p class="text-xs text-stone-500">${formatPct(share, 2)} dari hasil yang diproses kecamatan ini perlu diperbaiki ulang.</p>
          <p class="text-[11px] text-stone-400">${a.subsls} sub-SLS • ${a.pencacah} pencacah • ${formatNumber(a.disetujui)} usaha sudah disetujui</p>
        </div>
        <button
          onclick="switchNav('wilayah'); pilihScope('kecamatan','${a.nama}')"
          class="shrink-0 px-3.5 py-2 rounded-xl bg-bps-primary-strong hover:bg-bps-primary-dark text-white text-xs font-semibold transition cursor-pointer"
        >
          Lihat di Peta
        </button>
      </div>`;
    })
    .join('');

  const badgeKoreksi = document.getElementById('anomali-badge-total');
  if (badgeKoreksi) badgeKoreksi.textContent = `${formatNumber(totalKoreksi)} Usaha Perlu Koreksi`;
}

// ==================== EKSPOR CSV / EXCEL ====================
function downloadCSV(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' + // UTF-8 BOM agar Excel membaca karakter & pemisah dengan benar
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportMonitoringCSV() {
  const headers = [
    'ID Pencacah',
    'Nama Pencacah (PPL)',
    'Kecamatan',
    'Cakupan Sub-SLS',
    'Usaha Terdata',
    'Usaha Sah',
    'Menunggu Validasi',
    'Belum Masuk',
    'Perlu Koreksi',
    'Capaian (%)',
    'Status',
  ];

  const rows = filteredRows.map((r) => [
    r.id,
    r.ppl,
    r.kecamatan,
    r.subsls,
    r.total,
    r.sah,
    r.antrean,
    r.belum,
    r.koreksi,
    ((r.sah / r.total) * 100).toFixed(1),
    statusPencacah(r),
  ]);

  downloadCSV('Pencacah_SE2026_Maros.csv', headers, rows);
  showToast(`Berhasil mengekspor ${rows.length} baris pencacah ke CSV.`);
}

function exportWilayahCSV() {
  const headers = [
    'Kecamatan',
    'Kode BPS',
    'Usaha Terdata',
    'Usaha Sah',
    'Capaian (%)',
    'Menunggu Validasi',
    'Belum Masuk',
    'Perlu Koreksi',
    'Sub-SLS',
    'Sub-SLS Tuntas',
    'SLS Total',
    'SLS Selesai',
    'Desa/Kelurahan',
    'Pencacah',
    'Klas 1',
    'Klas 2',
    'KK',
  ];

  const rows = kecamatanData.map((k) => [
    k.nama,
    k.kodeBps || '',
    k.total,
    k.sah,
    ((k.sah / k.total) * 100).toFixed(1),
    k.antrean,
    k.belum,
    k.koreksi,
    k.subsls,
    k.subslsSah,
    k.slsTotal,
    k.slsSelesai,
    k.jumlahDesa,
    k.ppl,
    k.klas1,
    k.klas2,
    k.kk,
  ]);

  downloadCSV('Rekap_Kecamatan_SE2026_Maros.csv', headers, rows);
  showToast('Rekapitulasi kecamatan dari data ekspor berhasil diunduh.');
}

// ==================== REFERENSI WILAYAH (SULAWESI SELATAN / KAB. MAROS) ====================
// Angka rujukan diambil dari data-wilayah.js (kode wilayah, luas, desa/kelurahan, dusun).
// Progres lapangan tetap arus FASIH realtime; referensi dipakai untuk penanda wilayah,
// konteks, dan uji kewajaran beban SLS per dusun.

// Ruang lingkak wilayah pada halaman progres: provinsi > kabupaten > kecamatan
const wilayahScope = { level: 'kabupaten', kecamatan: null };

const punyaReferensi = () =>
  typeof REFERENSI_WILAYAH !== 'undefined' && Array.isArray(REFERENSI_WILAYAH.kecamatan);

function terapkanReferensiWilayah() {
  if (!punyaReferensi()) return false;
  const meta = REFERENSI_WILAYAH.metadata;
  kecamatanData.forEach((k) => {
    const ref = REFERENSI_WILAYAH.kecamatan.find((r) => r.nama === k.nama);
    if (!ref) return;
    k.kode = ref.kode;
    k.ibuKota = ref.ibuKota;
    k.luasKm2 = ref.luasKm2;
    k.desa = ref.desa;
    k.kelurahan = ref.kelurahan;
    k.dusun = ref.dusun;
    k.ppmSls = (k.slsTotal / ref.dusun).toFixed(2); // SLS per dusun -> uji kewajaran beban
    k.densitasUsaha = Math.round(k.target / ref.luasKm2);
  });
  window.__referensiTanpaCocok = REFERENSI_WILAYAH.kecamatan.filter(
    (r) => !kecamatanData.some((k) => k.nama === r.nama)
  ).map((r) => r.nama);
  return true;
}

// Hook sumber eksternal (Web API BPS / API internal FASIH). Kosong = tidak memanggil apa pun.
async function muatSumberEksternal() {
  if (!DATA_SOURCE_DIROBJETIF) return { sumber: 'statis', ok: true };
  try {
    const respon = await fetch(DATA_SOURCE_DIROBJETIF, { headers: { Accept: 'application/json' } });
    if (!reson.ok) throw new Error(`HTTP ${respon.status}`);
    const json = await respon.json();
    return { sumber: 'eksternal', ok: true, json };
  } catch (err) {
    console.warn('Sumber eksternal gagal dipakai, dashboard tetap pada data lokal:', err.message);
    return { sumber: 'statis', ok: false, pesan: err.message };
  }
}

// Sesuaikan pemetaan ini dengan skema respons endpoint Anda (contoh: { rows: [...] }).
function gabungkanSumberEksternal(json) {
  const baris = json?.rows || json?.data || json?.kecamatan || [];
  if (!Array.isArray(baris) || !baris.length) return 0;
  let kena = 0;
  baris.forEach((b) => {
    const k = kecamatanData.find((x) => x.nama === (b.nama || b.kecamatan || b.wilayah));
    if (!k) return;
    if (typeof b.total === 'number') k.target = b.total;
    if (typeof b.sah === 'number') k.realisasi = b.sah;
    if (typeof b.antrean === 'number') k.antrean = b.antrean;
    if (typeof b.belum === 'number') k.belum = b.belum;
    if (typeof b.koreksi === 'number') k.koreksi = b.koreksi;
    if (typeof b.slsSelesai === 'number') k.slsSelesai = b.slsSelesai;
    kena += 1;
  });
  return kena;
}

function renderWilayahScope() {
  const host = document.getElementById('wilayah-scope');
  if (!host || !punyaReferensi()) return;
  const meta = REFERENSI_WILAYAH.metadata;

  const pemisah = `<span class="text-stone-400" aria-hidden="true">›</span>`;
  const tombol = (label, level, aktif) =>
    `<button type="button" onclick="pilihScope('${level}')"
      class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
        aktif
          ? 'bg-bps-primary-strong text-white'
          : 'text-bps-primary-ink hover:bg-bps-primary-light'
      }">
      <i data-lucide="${level === 'provinsi' ? 'map' : level === 'kabupaten' ? 'landmark' : 'map-pin'}" class="w-3.5 h-3.5"></i>
      ${label}
    </button>`;

  let html = `${tombol(`${meta.provinsi} (${meta.kodeBpsProvinsi})`, 'provinsi', wilayahScope.level === 'provinsi')}${pemisah}`;
  html += `${tombol(`Kab. ${meta.kabupaten} (${meta.kodeKemendagri})`, 'kabupaten', wilayahScope.level === 'kabupaten')}`;

  if (wilayahScope.level === 'kecamatan' && wilayahScope.kecamatan) {
    const k = kecamatanData.find((x) => x.nama === wilayahScope.kecamatan);
    html += `${pemisah}<span class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bps-green-light text-bps-green-dark font-semibold">Kec. ${k.nama}${k.kode ? ` (${k.kode})` : ''}</span>`;
  }

  const jumlahBaris =
    wilayahScope.level === 'kecamatan' ? 1 : REFERENSI_WILAYAH.kecamatan.length;
  html += `<span class="ml-auto text-[11px] text-stone-600">
      Menampilkan <strong class="text-stone-900">${jumlahBaris}</strong> dari ${meta.jumlahKecamatan} kecamatan •
      ${meta.jumlahDesa} desa + ${meta.jumlahKelurahan} kelurahan • ${meta.jumlahDusunLingkungan} dusun/lingkungan
    </span>`;

  host.innerHTML = html;
  lucide.createIcons();
}

function pilihScope(level, kecamatan = null) {
  wilayahScope.level = level;
  wilayahScope.kecamatan = level === 'kecamatan' ? kecamatan : null;
  renderWilayahScope();
  renderHeatmap();
  if (level === 'kecamatan' && kecamatan) {
    showToast(`Fokus heatmap: Kec. ${kecamatan}`);
  }
}

function renderReferensiWilayah() {
  const host = document.getElementById('wilayah-referensi');
  if (!host || !punyaReferensi()) return;
  const meta = REFERENSI_WILAYAH.metadata;

  // Uji kewajaran: SLS per dusun pada tiap kecamatan vs rata-rata kabupaten
  const bersandiKode = kecamatanData.filter((k) => k.dusun);
  const rataSlsDusun =
    bersandiKode.reduce((a, k) => a + k.slsTotal / k.dusun, 0) / (bersandiKode.length || 1);
  const tertinggi = [...bersandiKode].sort((a, b) => b.luasKm2 - a.luasKm2)[0];
  const terkecil = [...bersandiKode].sort((a, b) => a.luasKm2 - b.luasKm2)[0];

  const kartu = [
    {
      ikon: 'users',
      label: 'Penduduk (referensi)',
      nilai: formatNumber(meta.jumlahPenduduk),
      satuan: `jiwa • ${meta.tahunPenduduk}`,
      keterangan: `Kepadatan ± ${meta.kepadatanPenduduk} jiwa/km² • IPM ${String(meta.ipm).replace('.', ',')} (${meta.tahunIpm})`,
    },
    {
      ikon: 'map',
      label: 'Luas Wilayah',
      nilai: meta.luasTotalKm2.toLocaleString('id-ID', { minimumFractionDigits: 2 }),
      satuan: 'km²',
      keterangan: `Terluas ${tertinggi?.nama} (${String(tertinggi?.luasKm2).replace('.', ',')} km²) • terkecil ${terkecil?.nama} (${String(terkecil?.luasKm2).replace('.', ',')} km²)`,
    },
    {
      ikon: 'landmark',
      label: 'Pembagian Administrasi',
      nilai: `${meta.jumlahKecamatan}`,
      satuan: `kecamatan • ${meta.jumlahDesa + meta.jumlahKelurahan} desa/kel`,
      keterangan: `${meta.jumlahDusunLingkungan} dusun/lingkungan • ibu kota ${meta.ibuKotaKabupaten} (kode ${meta.kodeKemendagri}.14)`,
    },
    {
      ikon: 'scale',
      label: 'Uji Beban SLS / Dusun',
      nilai: rataSlsDusun.toFixed(2).replace('.', ','),
      satuan: 'SLS per dusun',
      keterangan: 'Rata-rata kabupaten; nilai jauh di atas rata-rata menandai kecamatan yang perlu tambahan petugas',
    },
  ];

  host.innerHTML = kartu
    .map(
      (c) => `
      <article class="bg-bps-primary-light/60 rounded-xl border border-bps-primary-strong/25 p-4">
        <div class="flex items-center gap-2 text-bps-primary-ink">
          <i data-lucide="${c.ikon}" class="w-4 h-4"></i>
          <p class="text-[11px] font-bold uppercase tracking-wide">${c.label}</p>
        </div>
        <p class="mt-2 flex items-baseline gap-1.5 flex-wrap">
          <span class="text-lg sm:text-xl font-extrabold text-stone-900 tabular-nums">${c.nilai}</span>
          <span class="text-[11px] font-semibold text-stone-600">${c.satuan}</span>
        </p>
        <p class="text-[11px] text-stone-600 mt-1.5 leading-relaxed">${c.keterangan}</p>
      </article>`
    )
    .join('');
  lucide.createIcons();
}

function renderSumberMetode() {
  const host = document.getElementById('wilayah-sumber');
  if (!host) return;

  if (!punyaReferensi()) {
    host.innerHTML = `<p class="text-xs text-stone-600">Berkas referensi <code>data-wilayah.js</code> tidak ditemukan — dashboard memakai angka bawaan.</p>`;
    return;
  }
  const sumberEkspor = REAL
    ? `<div class="rounded-xl bg-bps-green-light border border-bps-green/25 p-3.5 mb-4">
        <p class="text-[11px] font-bold uppercase tracking-wide text-bps-green-dark mb-1.5">Sumber angka progres &amp; wilayah tugas</p>
        <ul class="list-disc pl-5 space-y-1 text-xs text-stone-700">
          <li><code>${REAL.meta.sumber[0]}</code> — status alur kerja ${formatNumber(REAL.kecamatan.reduce((a, k) => a + k.subsls, 0))} sub-SLS</li>
          <li><code>${REAL.meta.sumber[1]}</code> — master sub-SLS, kode kecamatan/desa, jumlah usaha</li>
        </ul>
        <p class="text-[11px] text-stone-600 mt-2">
          Semester ${REAL.meta.semester} • wilker BPS ${REAL.meta.kodeWilker} • ${labelSnapshot()} •
          diolah ulang dengan <code>tools/generate-data.py</code>
        </p>
      </div>`
    : '';

  const meta = REFERENSI_WILAYAH.metadata;
  const sumber = meta.sumber
    .map(
      (s) => `<li class="flex flex-col gap-0.5">
        <a href="${s.url}" target="_blank" rel="noopener noreferrer"
           class="font-semibold text-bps-primary-ink hover:underline inline-flex items-center gap-1">
          ${s.judul} <i data-lucide="external-link" class="w-3 h-3 shrink-0"></i>
        </a>
        <span class="text-[11px] text-stone-600">${s.rujukanAsli}</span>
      </li>`
    )
    .join('');

  const takCocok = (window.__referensiTanpaCocok || []).length
    ? `<p class="text-[11px] text-bps-warn-dark mt-2">Perhatian: ${window.__referensiTanpaCocok.join(', ')} tidak ditemukan pada dataset progres.</p>`
    : '';

  host.innerHTML = `
    ${sumberEkspor}
    <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
      <div>
        <h3 class="text-sm font-bold text-stone-900">Sumber Data &amp; Metode</h3>
        <p class="text-xs text-stone-500 mt-0.5">
          Referensi wilayah Prov. ${meta.provinsi} (kode BPS ${meta.kodeBpsProvinsi}) •
          Kab. ${meta.kabupaten} (Kemendagri ${meta.kodeKemendagri}, wilker BPS ${meta.kodeBpsWilker}) •
          diambil pada ${meta.diambilPada}
        </p>
      </div>
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-semibold">
        <i data-lucide="database" class="w-3.5 h-3.5"></i>
        ${DATA_SOURCE_DIROBJETIF ? 'Sumber eksternal: aktif' : 'Referensi statis (data-wilayah.js)'}
      </span>
    </div>
    <ol class="list-decimal pl-5 space-y-2 text-xs text-stone-700">${sumber}</ol>
    <p class="text-[11px] text-stone-600 mt-3 leading-relaxed">${meta.catatanMetode}</p>
    ${takCocok}
  `;
  lucide.createIcons();
}

// ==================== PETA PROGRES LAPANGAN (Leaflet: wilayah & satelit) ====================
const petaState = { map: null, layerDasar: null, geo: null, perKecamatan: new Map(), labelLayer: new Map(), mode: 'wilayah', siap: false, perluSesuaikan: false };

// 'wilayah' = choropleth polos mengikuti gambar referensi (tanpa tile, isian solid, batas gelap)
const BASEMAPS = {
  wilayah: null,
  satelit: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Citra &copy; Esri, Maxar, Earthstar Geographics',
  },
};

function gayaKecamatan(k, { hover = false } = {}) {
  const skor = k ? skorGabungan(k) : 50;
  const redup =
    wilayahScope.level === 'kecamatan' && wilayahScope.kecamatan && (!k || k.nama !== wilayahScope.kecamatan);
  const polos = petaState.mode === 'wilayah';

  return {
    fillColor: heatColor(skor),
    // Choropleth polos: garis batas gelap tipis seperti peta rujukan.
    // Di atas citra satelit: garis putih supaya batas wilayah tetap terbedakan.
    color: polos ? '#3F3A36' : '#FFFFFF',
    weight: hover ? 2.4 : polos ? 1.3 : 1.2,
    fillOpacity: redup ? (polos ? 0.1 : 0.18) : hover ? 0.98 : polos ? 0.9 : 0.42 + (skor / 100) * 0.36,
  };
}

function tandaiPetaGagal(pesan) {
  const el = document.getElementById('peta-updated');
  if (el) el.textContent = pesan;
  const kotak = document.getElementById('peta-progres');
  if (kotak && !kotak.querySelector('.peta-peringatan')) {
    const warning = document.createElement('div');
    warning.className = 'peta-peringatan';
    warning.innerHTML = `<p class="text-xs text-stone-700">${pesan}<br>Rincian angka tetap tersedia pada matriks di bawah.</p>`;
    kotak.appendChild(warning);
  }
}

const luasBounds = (layer) => {
  const b = layer.getBounds();
  return (b.getNorth() - b.getSouth()) * (b.getEast() - b.getWest());
};

// Leaflet salah menghitung zoom kalau kontainernya masih tersembunyi (lebarnya 0).
function sesuaikanUkuranPeta() {
  if (!petaState.map) return;
  const lebar = petaState.map.getContainer().clientWidth;
  if (!lebar) {
    petaState.perluSesuaikan = true;
    return;
  }
  if (petaState.bounds) petaState.map.fitBounds(petaState.bounds, { padding: [18, 18], maxZoom: 12 });
  else petaState.map.invalidateSize();
  petaState.perluSesuaikan = false;
}

function initPeta() {
  const kotak = document.getElementById('peta-progres');
  if (!kotak) return;
  if (typeof L === 'undefined') return tandaiPetaGagal('Pustaka peta (Leaflet) tidak termuat — periksa koneksi internet.');
  if (typeof PETA_KECAMATAN_MAROS === 'undefined') return tandaiPetaGagal('Data batas kecamatan tidak ditemukan.');

  petaState.map = L.map('peta-progres', {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: true,
    preferCanvas: false,
  }).setView([-5.0, 119.66], 10);

  // Mode awal = choropleth polos (tanpa tile) sesuai peta rujukan
  kotak.classList.add('mode-wilayah');
  const cfgAwal = BASEMAPS[petaState.mode];
  if (cfgAwal) petaState.layerDasar = L.tileLayer(cfgAwal.url, cfgAwal).addTo(petaState.map);

  petaState.geo = L.geoJSON(PETA_KECAMATAN_MAROS, {
    style: (f) => gayaKecamatan(kecamatanData.find((k) => k.nama === f.properties.kec)),
    onEachFeature: (f, layer) => {
      const k = kecamatanData.find((x) => x.nama === f.properties.kec);
      if (!k) return;
      if (!petaState.perKecamatan.has(k.nama)) petaState.perKecamatan.set(k.nama, []);
      petaState.perKecamatan.get(k.nama).push(layer);

      layer.on({
        mouseover: () => layer.setStyle(gayaKecamatan(k, { hover: true })),
        mouseout: () => layer.setStyle(gayaKecamatan(k)),
        click: () => {
          pilihScope('kecamatan', k.nama);
          const label = petaState.labelLayer.get(k.nama);
          if (label) label.openPopup();
        },
      });
    },
  }).addTo(petaState.map);

  // Satu label per kecamatan, ditempatkan pada polygon terbesar
  petaState.perKecamatan.forEach((layers, nama) => {
    const terbesar = layers.reduce((a, b) => (luasBounds(b) > luasBounds(a) ? b : a), layers[0]);
    terbesar.bindTooltip('', { permanent: true, direction: 'center', className: 'peta-label', opacity: 1 });
    petaState.labelLayer.set(nama, terbesar);
  });

  if (petaState.geo.getLayers().length) {
    petaState.bounds = petaState.geo.getBounds();
    sesuaikanUkuranPeta();

    // Kontainer bisa belum punya lebar saat halaman pertama dibuka (panel tersembunyi),
    // jadi tunggu ukuran nyata sebelum fitBounds — bukan sekadar timeout.
    if (petaState.perluSesuaikan && typeof ResizeObserver !== 'undefined') {
      const pemantau = new ResizeObserver((entries) => {
        if (!petaState.perluSesuaikan) return;
        if ((entries[0].contentBoxSize?.[0]?.inlineSize || entries[0].contentRect.width) > 0) {
          petaState.map.invalidateSize();
          sesuaikanUkuranPeta();
          pemantau.disconnect();
        }
      });
      pemantau.observe(document.getElementById('peta-progres'));
    }
  }

  renderPetaLegend();
  petaState.siap = true;
  perbaruiPeta();

  // Tombol jenis peta dasar
  document.querySelectorAll('[data-basemap]').forEach((btn) => {
    btn.addEventListener('click', () => gantiBasemap(btn.dataset.basemap));
  });
}

function gantiBasemap(jenis) {
  const terdefinisi = Object.prototype.hasOwnProperty.call(BASEMAPS, jenis);
  if (!terdefinisi || !petaState.map) return;
  const cfg = BASEMAPS[jenis];

  if (petaState.layerDasar) {
    petaState.map.removeLayer(petaState.layerDasar);
    petaState.layerDasar = null;
  }
  petaState.mode = jenis;
  if (cfg) petaState.layerDasar = L.tileLayer(cfg.url, cfg).addTo(petaState.map);

  document.getElementById('peta-progres').classList.toggle('mode-wilayah', jenis === 'wilayah');
  if (petaState.geo) petaState.geo.bringToFront();
  perbaruiPeta();

  document.querySelectorAll('[data-basemap]').forEach((b) => {
    const aktif = b.dataset.basemap === jenis;
    b.classList.toggle('peta-basemap-aktif', aktif);
    b.classList.toggle('text-stone-600', !aktif);
  });
}

function renderPetaLegend() {
  const host = document.getElementById('peta-legend');
  if (!host) return;
  host.innerHTML = [...HEAT_SCALE]
    .reverse()
    .map(
      (s) => `<div class="flex items-center gap-2">
        <span class="heat-legend-swatch" style="background:${s.hex}"></span>
        <span class="text-[11px] text-stone-700"><strong class="tabular-nums">${s.band}</strong> ${s.label}</span>
      </div>`
    )
    .join('');
}

// Warnai ulang polygon + label mengikuti angka terbaru
function perbaruiPeta() {
  if (!petaState.siap) return;

  kecamatanData.forEach((k) => {
    const layers = petaState.perKecamatan.get(k.nama) || [];
    const skor = skorGabungan(k);
    const pct = (k.realisasi / k.target) * 100;
    layers.forEach((layer) => layer.setStyle(gayaKecamatan(k)));

    const label = petaState.labelLayer.get(k.nama);
    if (label) {
      // Pada choropleth polos isian sudah solid, jadi angka memakai putih berbayang
      const warnaNilai = petaState.mode === 'wilayah' ? '#FFFFFF' : heatStep(skor).hex;
      label.setTooltipContent(
        `<span class="peta-label-nama">${k.nama}</span><span class="peta-label-nilai" style="color:${warnaNilai}">${formatPct(pct, 0)}</span>`
      );
      label.bindPopup(() => popupKecamatan(k, skor, pct), { closeButton: true, maxWidth: 300, className: 'peta-popup' });
    }

    // Sorotan singkat saat data kecamatan ini baru menerima gelombang FASIH
    if (baruBerubah(k, 1200)) {
      layers.forEach((layer) => {
        const el = layer.getElement && layer.getElement();
        if (el) {
          el.classList.remove('peta-flash');
          void el.getBoundingClientRect();
          el.classList.add('peta-flash');
        }
      });
    }
  });

  const target = kecamatanData.reduce((a, k) => a + k.target, 0);
  const real = kecamatanData.reduce((a, k) => a + k.realisasi, 0);
  const kpi = document.getElementById('peta-kpi');
  const kpiSub = document.getElementById('peta-kpi-sub');
  if (kpi) kpi.textContent = `${formatPct((real / target) * 100)} • ${formatNumber(real)}`;
  if (kpiSub) {
    kpiSub.textContent = `dari target ${formatNumber(target)} unit usaha`;
  }

  const el = document.getElementById('peta-updated');
  if (el) el.textContent = `Batas: ${PETA_KECAMATAN_MAROS.meta.jumlahFiturDesa} desa/kelurahan • ${labelSnapshot()}`;
}

function popupKecamatan(k, skor, pct) {
  const desa = punyaReferensi() ? REFERENSI_WILAYAH.kecamatan.find((r) => r.nama === k.nama) : null;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <p class="font-bold text-sm text-stone-900">Kec. ${k.nama}</p>
    <p class="text-[11px] text-stone-500 mb-2">${k.kode || ''}${k.ibuKota ? ` • ibu kota ${k.ibuKota}` : ''}</p>
    <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
      <span class="text-stone-500">Capaian</span><span class="text-right font-bold tabular-nums">${formatPct(pct)}</span>
      <span class="text-stone-500">Tercacah</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.realisasi)}</span>
      <span class="text-stone-500">Target</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.target)}</span>
      <span class="text-stone-500">Sisa</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.target - k.realisasi)}</span>
      <span class="text-stone-500">SLS selesai</span><span class="text-right font-semibold tabular-nums">${k.slsSelesai} / ${k.slsTotal}</span>
      <span class="text-stone-500">Menunggu validasi</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.antrean)}</span>
      <span class="text-stone-500">Belum masuk</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.belum)}</span>
      <span class="text-stone-500">Perlu koreksi</span><span class="text-right font-semibold tabular-nums">${formatNumber(k.koreksi)}</span>
      <span class="text-stone-500">Pencacah</span><span class="text-right font-semibold tabular-nums">${k.ppl} orang</span>
      ${desa ? `<span class="text-stone-500">Wilayah</span><span class="text-right font-semibold">${desa.desa} desa / ${desa.kelurahan} kel • ${String(desa.luasKm2).replace('.', ',')} km²</span>` : ''}
    </div>
    <p class="mt-2 mb-0 text-[11px] font-bold" style="color:${heatStep(skor).hex}">Skor gabungan ${skor}/100 — ${heatStep(skor).label}</p>
  `;
  return wrapper;
}

// ==================== HEATMAP PROGRES LAPANGAN ====================
const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const baruBerubah = (k, ambangMs = 1100) =>
  !!k.updatedAt && Date.now() - k.updatedAt < ambangMs && !reduzMotion();

// Sel heatmap: angka selalu tampil (warna bukan satu-satunya penanda)
function heatCellHtml(score, { size = 'md', title = '', flash = false } = {}) {
  const step = heatStep(score);
  return `<td class="heat-cell heat-cell--${size}${flash ? ' heat-flash' : ''}" style="--heat:${step.hex}" title="${escapeHtml(title)}">${Math.round(score)}</td>`;
}

function renderHeatLegend() {
  const el = document.getElementById('heat-legend');
  if (!el) return;

  const skala = HEAT_SCALE.map(
    (s) => `
      <span class="inline-flex items-center gap-2">
        <span class="heat-legend-swatch" style="background:${s.hex}"></span>
        <span class="text-[11px] font-bold text-stone-700 tabular-nums">${s.band}</span>
        <span class="text-[11px] text-stone-600">${s.label}</span>
      </span>`
  ).join('');

  el.innerHTML = `
    <span class="text-[11px] font-bold uppercase tracking-wider text-stone-500">Skala heatmap</span>
    <span class="flex flex-wrap items-center gap-x-4 gap-y-2">${skala}</span>
    <span class="inline-flex items-center gap-1.5 text-[11px] text-stone-600 ml-auto">
      <i data-lucide="info" class="w-3.5 h-3.5 text-bps-primary-strong"></i>
      Angka di tiap sel = skor 0–100. Arahkan kursor / sentuh sel untuk rinciannya.
    </span>
  `;
  lucide.createIcons();
}

function urutanKecamatanHeatmap() {
  let rows = [...kecamatanData];
  if (wilayahScope.level === 'kecamatan' && wilayahScope.kecamatan) {
    rows = rows.filter((k) => k.nama === wilayahScope.kecamatan);
  }
  if (heatSortMode === 'nama') return rows.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const byScore = (a, b) => skorGabungan(a) - skorGabungan(b);
  return rows.sort(heatSortMode === 'desc' ? (a, b) => -byScore(a, b) : byScore);
}

// Kepala baris: label kecamatan + tautan drill-down
function heatRowHeader(k, subTeks) {
  const fokus = wilayahScope.kecamatan === k.nama ? ' heat-row-focus' : '';
  return `<th scope="row" class="heat-rowlabel${fokus}">
    <button type="button" onclick="pilihScope('kecamatan','${k.nama}')"
      title="Fokus heatmap ke Kec. ${k.nama}${k.kode ? ` (kode ${k.kode})` : ''}"
      class="text-left cursor-pointer hover:text-bps-primary-ink transition">
      <span class="block truncate">Kec. ${k.nama}</span>
    </button>
    <span class="heat-rowpct ${subTeks.class || ''}"${subTeks.style ? ` style="${subTeks.style}"` : ''}>${subTeks.html}</span>
  </th>`;
}

// HEATMAP 1: Kecamatan x Indikator lapangan
// Panel pengganti tabel ketika pengguna berada di level provinsi
function panelLevelProvinsi() {
  const meta = punyaReferensi() ? REFERENSI_WILAYAH.metadata : null;
  if (!meta) return '';
  return `
    <div class="rounded-xl bg-bps-primary-light/60 border border-bps-primary-strong/25 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div class="w-11 h-11 rounded-xl bg-white text-bps-primary-ink flex items-center justify-center shrink-0 border border-bps-primary-strong/20">
        <i data-lucide="map" class="w-5 h-5"></i>
      </div>
      <div class="flex-1">
        <p class="text-sm font-bold text-stone-900">Provinsi ${meta.provinsi} — kode BPS ${meta.kodeBpsProvinsi}</p>
        <p class="text-xs text-stone-600 mt-1 leading-relaxed">
          ${meta.jumlahKabupatenKota} kabupaten/kota (21 kabupaten + 3 kota). Monitoring SE2026 pada dashboard ini
          mencakup <strong>Kab. ${meta.kabupaten}</strong> (kode ${meta.kodeKemendagri}): ${meta.jumlahKecamatan} kecamatan,
          ${meta.jumlahDesa + meta.jumlahKelurahan} desa/kelurahan, ${meta.luasTotalKm2.toLocaleString('id-ID')} km²,
          penduduk ${formatNumber(meta.jumlahPenduduk)} jiwa per ${meta.tahunPenduduk}.
        </p>
      </div>
      <button
        type="button"
        onclick="pilihScope('kabupaten')"
        class="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-bps-primary-strong hover:bg-bps-primary-dark text-white text-xs font-semibold transition cursor-pointer"
      >
        Masuk ke Kab. ${meta.kabupaten}
        <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  `;
}

function renderHeatDaily() {
  const host = document.getElementById('heat-daily');
  if (!host) return;
  if (wilayahScope.level === 'provinsi') {
    host.innerHTML = panelLevelProvinsi();
    lucide.createIcons();
    return;
  }

  const desaPerKec = {};
  let lebarMaks = 0;
  desaData.forEach((d) => {
    (desaPerKec[d.kecamatan] = desaPerKec[d.kecamatan] || []).push(d);
    lebarMaks = Math.max(lebarMaks, desaPerKec[d.kecamatan].length);
  });

  const capCol = Array.from({ length: lebarMaks }, (_, i) => {
    const contoh = Object.values(desaPerKec).find((a) => a[i]);
    return `<th scope="col" title="Desa/kelurahan ke-${i + 1}${contoh ? `, mis. ${contoh[i].nama}` : ''}">${i + 1}</th>`;
  }).join('');

  const rows = urutanKecamatanHeatmap()
    .map((k) => {
      const daftar = (desaPerKec[k.nama] || [])
        .slice()
        .sort((a, b) => b.sah / b.total - a.sah / a.total);
      const sel = Array.from({ length: lebarMaks }, (_, i) => {
        const d = daftar[i];
        if (!d) {
          return `<td class="heat-cell heat-cell--sm" style="--heat:var(--heat-na)" title="Kec. ${k.nama} hanya memiliki ${daftar.length} desa/kelurahan">–</td>`;
        }
        const skor = clampPct((d.sah / d.total) * 100);
        return heatCellHtml(skor, {
          size: 'sm',
          title: `Desa ${d.nama} • Kec. ${d.kecamatan}: ${formatNumber(d.sah)} sah dari ${formatNumber(d.total)} usaha (${formatPct(skor)}) • ${d.subsls} sub-SLS • ${formatNumber(d.antrean)} antrean • ${formatNumber(d.koreksi)} koreksi`,
        });
      }).join('');

      return `
        <tr>
          ${heatRowHeader(k, { html: `${daftar.length} desa • ${formatNumber(k.target)} usaha`, class: 'text-stone-500' })}
          ${sel}
        </tr>
      `;
    })
    .join('');

  host.innerHTML = `
    <table class="heat-table">
      <caption class="sr-only">
        Peta panas capaian 103 desa/kelurahan di Kabupaten Maros, dikelompokkan per kecamatan.
        Angka tiap sel adalah persentase usaha yang sudah disahkan pengawas pada desa itu.
      </caption>
      <thead>
        <tr><th scope="col" class="!text-left">Kecamatan</th>${capCol}</tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="text-[11px] text-stone-500 mt-3">
      Kolom 1…${lebarMaks} = desa/kelurahan dalam kecamatan tersebut, diurutkan dari capaian tertinggi.
      Tanda "–" menandakan kecamatan itu punya lebih sedikit desa daripada kolom terlebar.
    </p>
  `;
}

// Ringkasan suhu lapangan di bagian atas halaman progres
function renderHeatSummary() {
  const host = document.getElementById('heat-summary');
  if (!host) return;

  const skor = kecamatanData.map(skorGabungan);
  const rata = Math.round(skor.reduce((a, b) => a + b, 0) / skor.length);
  const kritis = kecamatanData.filter((k) => skorGabungan(k) < 45);
  const ambangBaik = HEAT_SCALE[1].min;
  const onTrack = kecamatanData.filter((k) => skorGabungan(k) >= ambangBaik).length;
  const d = computeKPIs();
  const subslsSah = kecamatanData.reduce((a, k) => a + k.subslsSah, 0);
  const slsSelesai = kecamatanData.reduce((a, k) => a + k.slsSelesai, 0);

  const kartu = [
    {
      ikon: 'flame',
      label: 'Suhu Progres Rata-rata',
      nilai: `${rata}`,
      satuan: `/100 • ${heatStep(rata).label}`,
      keterangan: `${onTrack} dari ${kecamatanData.length} kecamatan berskor ≥ ${ambangBaik} • ${subslsSah} sub-SLS tuntas 100%`,
      warna: heatStep(rata).hex,
    },
    {
      ikon: 'triangle-alert',
      label: 'Wilayah Perlu Percepatan',
      nilai: `${kritis.length}`,
      satuan: 'kecamatan',
      keterangan: kritis.length
        ? [...kritis].sort((a, b) => skorGabungan(a) - skorGabungan(b)).slice(0, 3).map((k) => k.nama).join(', ') + (kritis.length > 3 ? ' …' : '')
        : 'Tidak ada kecamatan di bawah skor 45',
      warna: kritis.length ? HEAT_SCALE[HEAT_SCALE.length - 1].hex : HEAT_SCALE[0].hex,
    },
    {
      ikon: 'hourglass',
      label: 'Antrean Validasi',
      nilai: formatNumber(d.antrean),
      satuan: `usaha • ${formatPct((d.antrean / d.target) * 100)}`,
      keterangan: `Sudah sah ${formatNumber(d.sah)} • belum masuk ${formatNumber(d.belum)} • perlu koreksi ${formatNumber(d.koreksi)}`,
      warna: heatStep(clampPct(100 - (d.antrean / d.target) * 200)).hex,
    },
    {
      ikon: 'target',
      label: 'Sisa Beban Lapangan',
      nilai: formatNumber(d.target - d.sah),
      satuan: 'usaha',
      keterangan: `${formatNumber(d.sls - slsSelesai)} dari ${formatNumber(d.sls)} SLS belum tuntas • ${formatNumber(d.pencacah)} pencacah`,
      warna: heatStep(clampPct((d.sah / d.target) * 100)).hex,
    },
  ];

  host.innerHTML = kartu
    .map(
      (c) => `
      <article class="bg-white rounded-xl border border-bps-border p-4 shadow-card relative overflow-hidden">
        <span class="absolute left-0 top-0 h-full w-1" style="background:${c.warna}"></span>
        <div class="flex items-center gap-2 text-stone-500">
          <i data-lucide="${c.ikon}" class="w-4 h-4" style="color:${c.warna}"></i>
          <p class="text-[11px] font-semibold uppercase tracking-wide">${c.label}</p>
        </div>
        <p class="mt-2 flex items-baseline gap-1.5 flex-wrap">
          <span class="text-xl sm:text-2xl font-extrabold text-stone-900 tabular-nums">${c.nilai}</span>
          <span class="text-[11px] font-semibold text-stone-500">${c.satuan}</span>
        </p>
        <p class="text-[11px] text-stone-600 mt-1.5 leading-relaxed">${escapeHtml(c.keterangan)}</p>
      </article>`
    )
    .join('');

  lucide.createIcons();
}

// Kartu rekap numerik (angka persis di balik heatmap)
function renderWilayahRecap() {
  const wilayahGrid = document.getElementById('wilayah-cards-grid');
  if (!wilayahGrid) return;

  wilayahGrid.innerHTML = urutanKecamatanHeatmap()
    .map((k) => {
      const pct = (k.realisasi / k.target) * 100;
      const step = heatStep(skorGabungan(k));
      const flash = baruBerubah(k);

      return `
        <div class="rounded-xl border border-bps-border p-4 hover:shadow-card-hover transition bg-white${flash ? ' row-flash' : ''}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <h4 class="font-bold text-sm text-stone-900 truncate">Kec. ${k.nama}</h4>
            <span class="shrink-0 px-2 py-0.5 rounded-md text-xs font-bold text-white tabular-nums" style="background:${step.hex}">
              ${formatPct(pct)}
            </span>
          </div>
          ${
            k.kode
              ? `<p class="text-[11px] text-stone-500 mb-2">${k.kode} • ibu kota ${k.ibuKota} • ${String(k.luasKm2).replace('.', ',')} km² • ${k.dusun} dusun</p>`
              : ''
          }
          <div class="w-full h-2 bg-stone-100 rounded-full overflow-hidden mb-3">
            <div class="h-full rounded-full transition-[width,background-color] duration-500" style="width:${clampPct(pct)}%;background:${step.hex}"></div>
          </div>
          <div class="grid grid-cols-2 gap-y-1 text-xs text-stone-500">
            <span>Target Usaha:</span>
            <span class="text-right font-semibold text-stone-800 tabular-nums">${formatNumber(k.target)}</span>
            <span>Tercacah Valid:</span>
            <span class="text-right font-semibold text-stone-800 tabular-nums">${formatNumber(k.realisasi)}</span>
            <span>Sisa:</span>
            <span class="text-right font-semibold text-stone-800 tabular-nums">${formatNumber(k.target - k.realisasi)}</span>
            <span>SLS Selesai:</span>
            <span class="text-right font-semibold text-stone-800 tabular-nums">${k.slsSelesai} / ${k.slsTotal}</span>
            ${
              k.ppmSls
                ? `<span>SLS per dusun:</span><span class="text-right font-semibold text-stone-800 tabular-nums">${k.ppmSls.replace('.', ',')}</span>`
                : ''
            }
            <span>Desa / Kelurahan:</span>
            <span class="text-right font-medium text-stone-700">${k.desa !== undefined ? `${k.desa} / ${k.kelurahan}` : '—'}</span>
            <span>Menunggu Validasi:</span>
            <span class="text-right font-semibold text-stone-800 tabular-nums">${formatNumber(k.antrean)}</span>
            <span>Pencacah:</span>
            <span class="text-right font-medium text-stone-700">${k.ppl} orang • ${k.subslsSah}/${k.subsls} sub-SLS tuntas</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderHeatmap() {
  renderWilayahScope();
  renderReferensiWilayah();
  renderSumberMetode();
  renderHeatDaily();
  renderHeatSummary();
  renderWilayahRecap();
  perbaruiPeta();

  const jam = labelSnapshot();
  const d = document.getElementById('heat-updated-daily');
  if (d) d.textContent = jam;
}

function exportHeatCSV() {
  const headers = [
    'Kecamatan',
    'Kode BPS',
    'Desa/Kelurahan',
    'Kode Desa',
    'Sub-SLS',
    'Usaha Terdata',
    'Usaha Sah',
    'Capaian (%)',
    'Menunggu Validasi',
    'Belum Masuk',
    'Perlu Koreksi',
  ];

  const rows = desaData
    .filter((d) => wilayahScope.level !== 'kecamatan' || d.kecamatan === wilayahScope.kecamatan)
    .map((d) => [
      d.kecamatan,
      d.kode.slice(0, 7),
      d.nama,
      d.kode,
      d.subsls,
      d.total,
      d.sah,
      ((d.sah / d.total) * 100).toFixed(1),
      d.antrean,
      d.belum,
      d.koreksi,
    ]);

  downloadCSV('Heatmap_Desa_SE2026_Maros.csv', headers, rows);
  showToast(`${rows.length} baris desa/kelurahan berhasil diunduh.`);
}

// ==================== PEMBARUAN DATA ====================
// Angka dashboard adalah hasil ekspor. Yang "hidup" adalah muat-ulangnya,
// bukan nilainya — tidak ada angka yang dibuat-buat di sisi klien.

function modeSnapshot() {
  live.mode = 'snapshot';
  stopTimer();
  updateLiveBadge();
}

function modeOtomatis() {
  live.mode = 'otomatis';
  startTimer();
  updateLiveBadge();
  showToast(`Muat ulang otomatis tiap ${Math.round(live.intervalMs / 1000)} detik.`);
}

function startLiveFeed() {
  live.muatTerakhir = new Date();
  updateLiveBadge();
}

function startTimer() {
  stopTimer();
  if (live.mode !== 'otomatis' || document.hidden) return;
  live.timer = setInterval(muatUlangData, live.intervalMs);
}

function stopTimer() {
  if (live.timer) {
    clearInterval(live.timer);
    live.timer = null;
  }
}

// Ambil ulang data: dari endpoint bila diatur, kalau tidak dari berkas data lokal.
async function muatUlangData() {
  const hasil = await muatSumberEksternal();
  live.muatTerakhir = new Date();
  if (hasil.sumber === 'eksternal' && hasil.json) {
    gabungkanSumberEksternal(hasil.json);
    renderSemua();
    perbaruiPeta();
    showToast(`Data dimuat ulang dari sumber eksternal • ${jamWita(false)} WITA`);
  } else {
    showToast(
      DATA_SOURCE_DIROBJETIF
        ? 'Sumber eksternal belum bisa dicapai — masih memakai data ekspor lokal.'
        : 'Data ekspor lokal dimuat. Isi DATA_SOURCE_DIROBJETIF untuk sumber otomatis.'
    );
  }
  updateLiveBadge();
}

// Bangun ulang seluruh tampilan dari data saat ini
function renderSemua() {
  updateKpiView();
  refreshKecamatanChart();
  refreshStatusChart();
  renderStatusStats();
  applyTableFilters();
  renderHeatmap();
  updateSidebarProgress();
}

function renderLive() {
  renderSemua();
  announceLive();
  live.berubahRow.clear();
}

function updateSidebarProgress() {
  const d = computeKPIs();
  const pct = clampPct((d.sah / d.target) * 100);
  const bar = document.getElementById('field-day-bar');
  const label = document.getElementById('field-progress-label');
  const hari = document.getElementById('field-day');
  const snap = document.getElementById('snapshot-label');
  if (hari) hari.textContent = REAL ? `Semester ${REAL.meta.semester}` : 'Ekspor FASIH';
  if (snap) snap.textContent = labelSnapshot();
  if (bar) {
    bar.style.width = `${pct}%`;
    bar.style.background = heatColor(pct);
  }
  if (label) label.textContent = `${formatPct(pct)} usaha sah • ${labelSnapshot()}`;
}

function updateLiveBadge() {
  const btn = document.getElementById('live-toggle');
  const dot = document.getElementById('live-dot');
  const ping = document.getElementById('live-ping');
  const teks = document.getElementById('sync-status-text');
  if (!btn) return;

  const otomatis = live.mode === 'otomatis';
  btn.setAttribute('aria-pressed', String(otomatis));
  btn.title = otomatis
    ? 'Klik untuk menghentikan muat ulang otomatis'
    : 'Klik untuk mengaktifkan muat ulang data otomatis';
  btn.className = otomatis
    ? 'inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-bps-green-light border border-bps-green/30 text-bps-green-dark text-xs font-semibold hover:border-bps-green/60 transition'
    : 'inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-stone-100 border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-200/70 transition';

  if (dot) dot.className = otomatis ? 'live-dot relative inline-flex rounded-full h-2 w-2' : 'live-dot live-dot--paused relative inline-flex rounded-full h-2 w-2';
  if (ping) ping.classList.toggle('hidden', !otomatis);
  if (teks) {
    teks.textContent = otomatis
      ? `Muat ulang otomatis • terakhir ${live.muatTerakhir ? jamWita(false) : '—'}`
      : `Snapshot • ${live.muatTerakhir ? jamWita(false) : 'baru dimuat'}`;
  }
}

// Ringkasan tahapan alur kerja pada kartu kanan dashboard
function renderStatusStats() {
  const d = computeKPIs();
  const el = (id, val) => document.getElementById(id);
  const rata = Math.round(d.target / (d.pencacah || 1));
  const r1 = el('trend-rata');
  if (r1) r1.textContent = `Rata-rata: ${formatNumber(rata)} usaha / pencacah`;
  const p1 = el('trend-puncak');
  if (p1) p1.textContent = `${formatNumber(d.antrean)} usaha`;
  const t1 = el('trend-target');
  if (t1) t1.textContent = `${formatNumber(d.belum)} usaha`;
  const share = (d.koreksi / (d.sah + d.antrean || 1)) * 100;
  const dev = el('trend-deviasi');
  if (dev) {
    dev.textContent = formatPct(share, 2);
    dev.style.color = share >= 3 ? '#B91C1C' : '#15803D';
  }
}

// Pengumuman ringkas untuk pembaca layar
function announceLive() {
  const el = document.getElementById('heat-live-region');
  if (!el) return;
  const d = computeKPIs();
  el.textContent =
    `Data ekspor ${labelSnapshot()}. Usaha sah ${formatNumber(d.sah)} dari ${formatNumber(d.target)} ` +
    `(${formatPct((d.sah / d.target) * 100)}). Menunggu validasi ${formatNumber(d.antrean)}, perlu koreksi ${formatNumber(d.koreksi)}.`;
}

// ==================== TOAST NOTIFICATION ====================
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-message').textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 3200);
}
