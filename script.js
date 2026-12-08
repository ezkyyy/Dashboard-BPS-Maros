/* =========================================================
   Monitoring SE2026 - BPS Kabupaten Maros
   Application Logic & Dummy Data (script.js)
   ========================================================= */

// 1. Data Kecamatan Kabupaten Maros (14 Kecamatan Asli)
// Total Target = 48.520 usaha | Total Realisasi = 34.890 usaha (71,9%)
const kecamatanData = [
  { nama: 'Turikale', target: 9450, realisasi: 7860, slsTotal: 214, slsSelesai: 184, ppl: 54, pml: 13 },
  { nama: 'Mandai', target: 8240, realisasi: 6640, slsTotal: 186, slsSelesai: 152, ppl: 48, pml: 12 },
  { nama: 'Lau', target: 4820, realisasi: 3720, slsTotal: 124, slsSelesai: 98, ppl: 30, pml: 7 },
  { nama: 'Maros Baru', target: 4210, realisasi: 3190, slsTotal: 112, slsSelesai: 85, ppl: 26, pml: 7 },
  { nama: 'Marusu', target: 4180, realisasi: 2980, slsTotal: 118, slsSelesai: 82, ppl: 26, pml: 6 },
  { nama: 'Bantimurung', target: 3960, realisasi: 2740, slsTotal: 120, slsSelesai: 81, ppl: 25, pml: 6 },
  { nama: 'Bontoa', target: 3450, realisasi: 2310, slsTotal: 108, slsSelesai: 70, ppl: 22, pml: 6 },
  { nama: 'Tanralili', target: 2780, realisasi: 1810, slsTotal: 96, slsSelesai: 61, ppl: 19, pml: 5 },
  { nama: 'Simbang', target: 2310, realisasi: 1410, slsTotal: 84, slsSelesai: 50, ppl: 16, pml: 4 },
  { nama: 'Moncongloe', target: 1890, realisasi: 1020, slsTotal: 68, slsSelesai: 35, ppl: 13, pml: 3 },
  { nama: 'Camba', target: 1180, realisasi: 540, slsTotal: 62, slsSelesai: 26, ppl: 10, pml: 3 },
  { nama: 'Tompobulu', target: 890, realisasi: 340, slsTotal: 54, slsSelesai: 19, ppl: 9, pml: 2 },
  { nama: 'Cenrana', target: 680, realisasi: 210, slsTotal: 46, slsSelesai: 13, ppl: 8, pml: 2 },
  { nama: 'Mallawa', target: 480, realisasi: 120, slsTotal: 36, slsSelesai: 8, ppl: 6, pml: 2 },
];

// 2. Data Tren Harian (1 - 18 Mei 2026)
const dailyTrendData = {
  labels: [
    '1 Mei', '2 Mei', '3 Mei', '4 Mei', '5 Mei', '6 Mei',
    '7 Mei', '8 Mei', '9 Mei', '10 Mei', '11 Mei', '12 Mei',
    '13 Mei', '14 Mei', '15 Mei', '16 Mei', '17 Mei', '18 Mei',
  ],
  target: [
    1300, 1450, 1550, 1650, 1750, 1800,
    1850, 1850, 1850, 1850, 1900, 1900,
    1900, 1900, 1850, 1850, 1850, 1850,
  ],
  realisasi: [
    1180, 1390, 1520, 1690, 1810, 1920,
    1980, 2110, 2040, 1780, 2190, 2320,
    2410, 2260, 2150, 2090, 1990, 2060,
  ],
};

// 3. Data KPI per Filter Periode
const periodKPIs = {
  all: {
    target: '48.520',
    realisasi: '34.890',
    pct: '71,9%',
    barWidth: '71.9%',
    anomali: '1.240',
  },
  '7d': {
    target: '13.100',
    realisasi: '15.380',
    pct: '117,4%',
    barWidth: '100%',
    anomali: '412',
  },
  today: {
    target: '1.850',
    realisasi: '2.060',
    pct: '111,4%',
    barWidth: '100%',
    anomali: '64',
  },
};

// 4. Data Monitoring Petugas (PPL), Pengawas (PML) & Wilayah Tugas (SLS)
const petugasMonitoringData = [
  {
    id: 'PPL-7309-001',
    ppl: 'Nurul Hidayah, S.Tr.Stat',
    pml: 'Andi Tenriola, S.ST',
    kecamatan: 'Turikale',
    kelurahan: 'Kel. Adatongeng',
    kodeSls: 'SLS 001 – 006',
    targetSls: 6,
    tercacahSls: 6,
    targetUsaha: 248,
    tercacahUsaha: 248,
    status: 'Selesai',
    lastSync: '18 Mei 2026, 15:12 WITA',
    anomaliCount: 0,
    catatan: 'Seluruh 6 SLS selesai dicacah dan di-approve PML tanpa anomali KBLI.',
  },
  {
    id: 'PPL-7309-002',
    ppl: 'Muh. Rizaldy Pratama',
    pml: 'Andi Tenriola, S.ST',
    kecamatan: 'Turikale',
    kelurahan: 'Kel. Pettuadae',
    kodeSls: 'SLS 007 – 013',
    targetSls: 7,
    tercacahSls: 6,
    targetUsaha: 295,
    tercacahUsaha: 262,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 15:28 WITA',
    anomaliCount: 3,
    catatan: 'Tersisa 1 SLS di kawasan pertokoan Jl. Poros Makassar–Maros.',
  },
  {
    id: 'PPL-7309-003',
    ppl: 'Syahrul Ramadhan',
    pml: 'Hendra Wijaya, A.Md',
    kecamatan: 'Mandai',
    kelurahan: 'Kel. Hasanuddin',
    kodeSls: 'SLS 004 – 010',
    targetSls: 7,
    tercacahSls: 7,
    targetUsaha: 312,
    tercacahUsaha: 312,
    status: 'Selesai',
    lastSync: '18 Mei 2026, 14:45 WITA',
    anomaliCount: 0,
    catatan: 'Wilayah sekitar Bandara Sultan Hasanuddin telah tervalidasi 100%.',
  },
  {
    id: 'PPL-7309-004',
    ppl: 'St. Rahmawati, S.E',
    pml: 'Hendra Wijaya, A.Md',
    kecamatan: 'Mandai',
    kelurahan: 'Kel. Bontoa',
    kodeSls: 'SLS 011 – 016',
    targetSls: 6,
    tercacahSls: 5,
    targetUsaha: 260,
    tercacahUsaha: 214,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 15:05 WITA',
    anomaliCount: 5,
    catatan: '5 usaha kuliner menunggu konfirmasi jumlah tenaga kerja oleh PML.',
  },
  {
    id: 'PPL-7309-005',
    ppl: 'Irfan Jaya Kusuma',
    pml: 'Darwis, S.Si',
    kecamatan: 'Lau',
    kelurahan: 'Kel. Maccini Baji',
    kodeSls: 'SLS 002 – 007',
    targetSls: 6,
    tercacahSls: 5,
    targetUsaha: 215,
    tercacahUsaha: 178,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 13:50 WITA',
    anomaliCount: 2,
    catatan: 'Progres stabil. 2 isian usaha perikanan darat butuh verifikasi geotag.',
  },
  {
    id: 'PPL-7309-006',
    ppl: 'Hasnahwati, S.Sos',
    pml: 'Rahmat Hidayat, S.ST',
    kecamatan: 'Maros Baru',
    kelurahan: 'Kel. Baju Bodoa',
    kodeSls: 'SLS 001 – 005',
    targetSls: 5,
    tercacahSls: 5,
    targetUsaha: 194,
    tercacahUsaha: 194,
    status: 'Selesai',
    lastSync: '18 Mei 2026, 11:20 WITA',
    anomaliCount: 0,
    catatan: 'Selesai lebih awal dari jadwal. Seluruh dokumen clean.',
  },
  {
    id: 'PPL-7309-007',
    ppl: 'Akbar Maulana',
    pml: 'Sitti Aisyah, S.Stat',
    kecamatan: 'Marusu',
    kelurahan: 'Desa Temmapaduae',
    kodeSls: 'SLS 003 – 009',
    targetSls: 7,
    tercacahSls: 5,
    targetUsaha: 224,
    tercacahUsaha: 159,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 14:10 WITA',
    anomaliCount: 4,
    catatan: 'Kawasan pergudangan & usaha mikro rumahan sedang dalam penyisiran.',
  },
  {
    id: 'PPL-7309-008',
    ppl: 'Fitriani Anwar',
    pml: 'M. Yusuf Kadir, S.ST',
    kecamatan: 'Bantimurung',
    kelurahan: 'Kel. Kalabbirang',
    kodeSls: 'SLS 005 – 011',
    targetSls: 7,
    tercacahSls: 5,
    targetUsaha: 210,
    tercacahUsaha: 147,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 14:58 WITA',
    anomaliCount: 3,
    catatan: 'Usaha wisata & warung sekitar Taman Wisata Alam Bantimurung terdata baik.',
  },
  {
    id: 'PPL-7309-009',
    ppl: 'Zulkifli Hasan',
    pml: 'M. Yusuf Kadir, S.ST',
    kecamatan: 'Bontoa',
    kelurahan: 'Desa Tunikamaseang',
    kodeSls: 'SLS 001 – 006',
    targetSls: 6,
    tercacahSls: 4,
    targetUsaha: 185,
    tercacahUsaha: 122,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 12:35 WITA',
    anomaliCount: 6,
    catatan: 'Usaha tambak & pengolahan hasil laut sebagian responden ditemui sore hari.',
  },
  {
    id: 'PPL-7309-010',
    ppl: 'Dewi Sartika, S.Pd',
    pml: 'Nurhayati, S.ST',
    kecamatan: 'Tanralili',
    kelurahan: 'Desa Alatengae',
    kodeSls: 'SLS 002 – 008',
    targetSls: 7,
    tercacahSls: 4,
    targetUsaha: 176,
    tercacahUsaha: 112,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 14:02 WITA',
    anomaliCount: 2,
    catatan: 'Target pencacahan harian tercapai; 3 SLS tersisa di dusun bagian selatan.',
  },
  {
    id: 'PPL-7309-011',
    ppl: 'Arman Saputra',
    pml: 'Nurhayati, S.ST',
    kecamatan: 'Simbang',
    kelurahan: 'Desa Samangki',
    kodeSls: 'SLS 001 – 006',
    targetSls: 6,
    tercacahSls: 3,
    targetUsaha: 162,
    tercacahUsaha: 88,
    status: 'Perlu Atensi',
    lastSync: '17 Mei 2026, 17:40 WITA',
    anomaliCount: 9,
    catatan: 'Belum sinkron hari ini & terdapat 9 anomali kode KBLI pada usaha perdagangan.',
  },
  {
    id: 'PPL-7309-012',
    ppl: 'Khaerunnisa, S.Kom',
    pml: 'Fajar Siddiq, S.Tr.Stat',
    kecamatan: 'Moncongloe',
    kelurahan: 'Desa Moncongloe Bulu',
    kodeSls: 'SLS 004 – 010',
    targetSls: 7,
    tercacahSls: 3,
    targetUsaha: 198,
    tercacahUsaha: 92,
    status: 'Perlu Atensi',
    lastSync: '18 Mei 2026, 09:15 WITA',
    anomaliCount: 11,
    catatan: 'Banyak usaha baru di perumahan penyangga Makassar; perlu tambahan pendampingan PML.',
  },
  {
    id: 'PPL-7309-013',
    ppl: 'Basriadi, A.Md',
    pml: 'Hamzah, S.ST',
    kecamatan: 'Camba',
    kelurahan: 'Kel. Cempaniga',
    kodeSls: 'SLS 001 – 006',
    targetSls: 6,
    tercacahSls: 2,
    targetUsaha: 140,
    tercacahUsaha: 58,
    status: 'Perlu Atensi',
    lastSync: '17 Mei 2026, 16:22 WITA',
    anomaliCount: 7,
    catatan: 'Kendala sinyal seluler di dusun pegunungan; pengisian offline FASIH perlu sinkronisasi.',
  },
  {
    id: 'PPL-7309-014',
    ppl: 'Samsul Bahri',
    pml: 'Hamzah, S.ST',
    kecamatan: 'Tompobulu',
    kelurahan: 'Desa Pucak',
    kodeSls: 'SLS 002 – 007',
    targetSls: 6,
    tercacahSls: 2,
    targetUsaha: 128,
    tercacahUsaha: 46,
    status: 'Perlu Atensi',
    lastSync: '16 Mei 2026, 18:05 WITA',
    anomaliCount: 8,
    catatan: 'Medan berbukit & jarak antar unit usaha berjauhan. Dijadwalkan supervisi PML besok.',
  },
  {
    id: 'PPL-7309-015',
    ppl: 'Rismawati Putri',
    pml: 'Asdar, S.ST',
    kecamatan: 'Cenrana',
    kelurahan: 'Desa Cenrana Baru',
    kodeSls: 'SLS 001 – 005',
    targetSls: 5,
    tercacahSls: 1,
    targetUsaha: 105,
    tercacahUsaha: 31,
    status: 'Perlu Atensi',
    lastSync: '17 Mei 2026, 15:10 WITA',
    anomaliCount: 5,
    catatan: 'Akses jalan terdampak hujan; tim telah melakukan penjadwalan ulang kunjungan.',
  },
  {
    id: 'PPL-7309-016',
    ppl: 'Hardianto',
    pml: 'Asdar, S.ST',
    kecamatan: 'Mallawa',
    kelurahan: 'Kel. Sabila',
    kodeSls: 'SLS 001 – 005',
    targetSls: 5,
    tercacahSls: 1,
    targetUsaha: 94,
    tercacahUsaha: 23,
    status: 'Perlu Atensi',
    lastSync: '16 Mei 2026, 14:48 WITA',
    anomaliCount: 4,
    catatan: 'Cakupan terluar Kabupaten Maros; sinkronisasi batch dilakukan di kantor kecamatan.',
  },
  {
    id: 'PPL-7309-017',
    ppl: 'Indah Permatasari',
    pml: 'Andi Tenriola, S.ST',
    kecamatan: 'Turikale',
    kelurahan: 'Kel. Alliritengae',
    kodeSls: 'SLS 014 – 019',
    targetSls: 6,
    tercacahSls: 6,
    targetUsaha: 274,
    tercacahUsaha: 274,
    status: 'Selesai',
    lastSync: '18 Mei 2026, 13:30 WITA',
    anomaliCount: 0,
    catatan: 'Seluruh unit usaha pasar sentral & pertokoan selesai tervalidasi.',
  },
  {
    id: 'PPL-7309-018',
    ppl: 'Wahyu Pratama, S.E',
    pml: 'Rahmat Hidayat, S.ST',
    kecamatan: 'Maros Baru',
    kelurahan: 'Kel. Pallantikang',
    kodeSls: 'SLS 006 – 011',
    targetSls: 6,
    tercacahSls: 5,
    targetUsaha: 204,
    tercacahUsaha: 168,
    status: 'Berjalan',
    lastSync: '18 Mei 2026, 15:19 WITA',
    anomaliCount: 1,
    catatan: 'Progres lancar; 1 anomali format NPWP pemilik usaha sedang diperbaiki.',
  },
];

// 5. Data Anomali untuk Tab "Data Anomali & Validasi"
const anomaliSampleList = [
  {
    kode: 'ANM-2026-8841',
    usaha: 'UD Sumber Rejeki Jaya',
    kecamatan: 'Moncongloe • Desa Moncongloe Bulu',
    ppl: 'Khaerunnisa, S.Kom',
    pml: 'Fajar Siddiq, S.Tr.Stat',
    jenis: 'Inkonsistensi KBLI & Produk Utama',
    detail: 'KBLI tercatat sebagai Industri Makanan (107), namun uraian kegiatan menyebut perdagangan eceran bahan bangunan.',
    prioritas: 'Tinggi',
  },
  {
    kode: 'ANM-2026-8837',
    usaha: 'CV Maros Agro Mandiri',
    kecamatan: 'Simbang • Desa Samangki',
    ppl: 'Arman Saputra',
    pml: 'Nurhayati, S.ST',
    jenis: 'Geotagging di Luar Poligon SLS',
    detail: 'Titik koordinat berjarak 480 meter di luar batas peta Wilkerstat SLS 004.',
    prioritas: 'Sedang',
  },
  {
    kode: 'ANM-2026-8829',
    usaha: 'Warung Makan Sederhana Daeng',
    kecamatan: 'Mandai • Kel. Bontoa',
    ppl: 'St. Rahmawati, S.E',
    pml: 'Hendra Wijaya, A.Md',
    jenis: 'Outlier Omzet vs Tenaga Kerja',
    detail: 'Jumlah pekerja 1 orang namun nilai pengeluaran/omzet bulanan tercatat Rp 1,8 Miliar.',
    prioritas: 'Tinggi',
  },
  {
    kode: 'ANM-2026-8815',
    usaha: 'Bengkel Motor Bintang Timur',
    kecamatan: 'Camba • Kel. Cempaniga',
    ppl: 'Basriadi, A.Md',
    pml: 'Hamzah, S.ST',
    jenis: 'Duplikasi Nama & Alamat Usaha',
    detail: 'Terdeteksi kemiripan 94% dengan entri pada SLS 002 oleh petugas pendamping.',
    prioritas: 'Sedang',
  },
];

// State aplikasi
let currentPage = 1;
const rowsPerPage = 8;
let filteredRows = [...petugasMonitoringData];
let kecamatanChartInstance = null;
let trendChartInstance = null;

// Format angka Indonesia (titik ribuan, koma desimal)
const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(num);

// ==================== INISIALISASI ====================
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  populateKecamatanDropdown();
  initCharts();
  applyTableFilters();
  renderSecondaryViews();
  bindEvents();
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

  // Period filter
  document.getElementById('period-filter').addEventListener('change', (e) => {
    updatePeriodView(e.target.value);
  });

  // Sync button simulation
  document.getElementById('sync-btn').addEventListener('click', () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('sync-status-text').textContent = `Tersinkronisasi • ${hh}:${mm} WITA`;
    showToast('Data FASIH SE2026 berhasil disinkronkan.');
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

// ==================== UPDATE PERIODE ====================
function updatePeriodView(periodKey) {
  const data = periodKPIs[periodKey] || periodKPIs.all;
  document.getElementById('kpi-target').textContent = data.target;
  document.getElementById('kpi-realisasi').textContent = data.realisasi;
  document.getElementById('kpi-realisasi-pct').textContent = data.pct;
  document.getElementById('kpi-realisasi-bar').style.width = data.barWidth;
  document.getElementById('kpi-anomali').textContent = data.anomali;

  // Update Trend Chart slice
  if (trendChartInstance) {
    let sliceStart = 0;
    if (periodKey === '7d') sliceStart = dailyTrendData.labels.length - 7;
    if (periodKey === 'today') sliceStart = dailyTrendData.labels.length - 3;

    trendChartInstance.data.labels = dailyTrendData.labels.slice(sliceStart);
    trendChartInstance.data.datasets[0].data = dailyTrendData.realisasi.slice(sliceStart);
    trendChartInstance.data.datasets[1].data = dailyTrendData.target.slice(sliceStart);
    trendChartInstance.update();
  }
}

// ==================== CHARTS (Chart.js) ====================
function initCharts() {
  Chart.defaults.font.family = '"Plus Jakarta Sans", "Inter", sans-serif';
  Chart.defaults.color = '#64748B';

  // 1. Horizontal Bar Chart: Capaian Progres per Kecamatan
  const sortedKec = [...kecamatanData].sort(
    (a, b) => b.realisasi / b.target - a.realisasi / a.target
  );
  const kecLabels = sortedKec.map((k) => k.nama);
  const kecPercentages = sortedKec.map((k) => Number(((k.realisasi / k.target) * 100).toFixed(1)));
  const kecColors = kecPercentages.map((pct) => {
    if (pct >= 75) return '#6DBE45'; // Hijau BPS
    if (pct >= 60) return '#005AA9'; // Biru BPS
    return '#F7941D'; // Oranye BPS
  });

  const ctxKec = document.getElementById('kecamatanChart').getContext('2d');
  kecamatanChartInstance = new Chart(ctxKec, {
    type: 'bar',
    data: {
      labels: kecLabels,
      datasets: [
        {
          label: 'Capaian (%)',
          data: kecPercentages,
          backgroundColor: kecColors,
          borderRadius: 6,
          barThickness: 16,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F172A',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const item = sortedKec[ctx.dataIndex];
              return ` ${ctx.raw}% (${formatNumber(item.realisasi)} / ${formatNumber(item.target)} usaha)`;
            },
          },
        },
      },
      scales: {
        x: {
          min: 0,
          max: 100,
          grid: { color: '#F1F5F9' },
          ticks: {
            callback: (val) => `${val}%`,
            font: { size: 11 },
          },
        },
        y: {
          grid: { display: false },
          ticks: {
            color: '#1E293B',
            font: { size: 12, weight: '600' },
          },
        },
      },
    },
  });

  // 2. Area/Line Chart: Tren Harian Pencacahan Lapangan
  const ctxTrend = document.getElementById('trendChart').getContext('2d');
  const blueGradient = ctxTrend.createLinearGradient(0, 0, 0, 290);
  blueGradient.addColorStop(0, 'rgba(0, 90, 169, 0.24)');
  blueGradient.addColorStop(1, 'rgba(0, 90, 169, 0.01)');

  trendChartInstance = new Chart(ctxTrend, {
    type: 'line',
    data: {
      labels: dailyTrendData.labels,
      datasets: [
        {
          label: 'Realisasi Harian',
          data: dailyTrendData.realisasi,
          borderColor: '#005AA9',
          backgroundColor: blueGradient,
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#005AA9',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 1.5,
        },
        {
          label: 'Target Harian',
          data: dailyTrendData.target,
          borderColor: '#F7941D',
          borderWidth: 2,
          borderDash: [5, 5],
          fill: false,
          tension: 0.25,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: '#F7941D',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { size: 11, weight: '600' },
          },
        },
        tooltip: {
          backgroundColor: '#0F172A',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatNumber(ctx.raw)} usaha`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 7, font: { size: 11 } },
        },
        y: {
          beginAtZero: false,
          suggestedMin: 1000,
          grid: { color: '#F1F5F9' },
          ticks: {
            font: { size: 11 },
            callback: (val) => formatNumber(val),
          },
        },
      },
    },
  });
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
      row.pml.toLowerCase().includes(query) ||
      row.kecamatan.toLowerCase().includes(query) ||
      row.kelurahan.toLowerCase().includes(query) ||
      row.kodeSls.toLowerCase().includes(query);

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
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bps-blue-light text-bps-blue border border-bps-blue/20">
      <span class="w-1.5 h-1.5 rounded-full bg-bps-blue"></span> Berjalan
    </span>`;
  }
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bps-orange-light text-bps-orange-dark border border-bps-orange/30">
    <span class="w-1.5 h-1.5 rounded-full bg-bps-orange"></span> Perlu Atensi
  </span>`;
}

function getProgressBarColor(pct, status) {
  if (status === 'Selesai' || pct >= 85) return 'bg-bps-green';
  if (status === 'Perlu Atensi' || pct < 55) return 'bg-bps-orange';
  return 'bg-bps-blue';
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
        <td colspan="8" class="py-12 text-center text-slate-500">
          <div class="flex flex-col items-center gap-2">
            <i data-lucide="search-x" class="w-8 h-8 text-slate-300"></i>
            <p class="font-semibold text-slate-700">Data petugas atau wilayah tidak ditemukan</p>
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
      const pct = Math.round((item.tercacahUsaha / item.targetUsaha) * 1000) / 10;
      const pctFormatted = pct.toFixed(1).replace('.', ',');
      const barColor = getProgressBarColor(pct, item.status);

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-3.5 px-5">
            <div class="font-semibold text-slate-900">${item.ppl}</div>
            <div class="text-[11px] text-slate-400 font-medium">${item.id}</div>
          </td>
          <td class="py-3.5 px-4 text-slate-700 font-medium">${item.pml}</td>
          <td class="py-3.5 px-4">
            <div class="font-semibold text-slate-800">Kec. ${item.kecamatan}</div>
            <div class="text-xs text-slate-500">${item.kelurahan} • <span class="text-slate-400">${item.kodeSls}</span></div>
          </td>
          <td class="py-3.5 px-4 text-right tabular-nums">
            <div class="font-semibold text-slate-800">${item.targetSls} SLS</div>
            <div class="text-[11px] text-slate-400">${formatNumber(item.targetUsaha)} usaha</div>
          </td>
          <td class="py-3.5 px-4 text-right tabular-nums">
            <div class="font-semibold text-slate-900">${item.tercacahSls} SLS</div>
            <div class="text-[11px] text-slate-500">${formatNumber(item.tercacahUsaha)} usaha</div>
          </td>
          <td class="py-3.5 px-4">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold text-slate-800 tabular-nums">${pctFormatted}%</span>
              ${
                item.anomaliCount > 0
                  ? `<span class="text-[11px] text-bps-orange-dark font-medium">${item.anomaliCount} anomali</span>`
                  : `<span class="text-[11px] text-bps-green-dark font-medium">Clean</span>`
              }
            </div>
            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full ${barColor} rounded-full" style="width: ${Math.min(100, pct)}%"></div>
            </div>
          </td>
          <td class="py-3.5 px-4 text-center">
            ${getStatusBadge(item.status)}
          </td>
          <td class="py-3.5 px-5 text-center">
            <button
              onclick="openDetailModal('${item.id}')"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-bps-border bg-white hover:bg-bps-blue-light hover:text-bps-blue hover:border-bps-blue/30 text-xs font-semibold text-slate-700 transition cursor-pointer"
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
  countInfo.textContent = `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalItems} tim wilayah tugas`;

  // Pagination Buttons
  let pagHtml = `
    <button
      onclick="goToPage(${currentPage - 1})"
      ${currentPage === 1 ? 'disabled' : ''}
      class="px-2.5 py-1.5 rounded-lg border border-bps-border bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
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
            ? 'bg-bps-blue text-white shadow-sm'
            : 'border border-bps-border bg-white text-slate-600 hover:bg-slate-100'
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
      class="px-2.5 py-1.5 rounded-lg border border-bps-border bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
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

  const pct = ((item.tercacahUsaha / item.targetUsaha) * 100).toFixed(1).replace('.', ',');
  document.getElementById('modal-subtitle').textContent = `${item.id} • Kec. ${item.kecamatan}, ${item.kelurahan}`;

  document.getElementById('modal-body').innerHTML = `
    <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
      <div>
        <p class="text-xs text-slate-500">Petugas Pencacah Lapangan (PPL)</p>
        <p class="text-base font-bold text-slate-900">${item.ppl}</p>
      </div>
      ${getStatusBadge(item.status)}
    </div>

    <div class="grid grid-cols-2 gap-3 text-xs">
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
        <span class="text-slate-500 block">Pengawas (PML)</span>
        <span class="font-semibold text-slate-800 mt-0.5 block">${item.pml}</span>
      </div>
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
        <span class="text-slate-500 block">Cakupan SLS</span>
        <span class="font-semibold text-slate-800 mt-0.5 block">${item.kodeSls}</span>
      </div>
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
        <span class="text-slate-500 block">Realisasi SLS</span>
        <span class="font-bold text-bps-blue mt-0.5 block">${item.tercacahSls} dari ${item.targetSls} SLS</span>
      </div>
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
        <span class="text-slate-500 block">Realisasi Unit Usaha</span>
        <span class="font-bold text-slate-900 mt-0.5 block">${formatNumber(item.tercacahUsaha)} / ${formatNumber(item.targetUsaha)} (${pct}%)</span>
      </div>
    </div>

    <div class="p-3.5 rounded-xl bg-bps-blue-light/60 border border-bps-blue/15 text-xs space-y-1">
      <div class="font-bold text-bps-blue flex items-center gap-1.5">
        <i data-lucide="info" class="w-4 h-4"></i> Catatan Monitoring Lapangan
      </div>
      <p class="text-slate-700 leading-relaxed">${item.catatan}</p>
    </div>

    <div class="flex items-center justify-between text-xs text-slate-500 pt-1">
      <span>Sinkronisasi FASIH terakhir:</span>
      <span class="font-semibold text-slate-700">${item.lastSync}</span>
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
  // 1. Progres Wilayah Grid (14 Kecamatan)
  const wilayahGrid = document.getElementById('wilayah-cards-grid');
  wilayahGrid.innerHTML = kecamatanData
    .map((k) => {
      const pct = ((k.realisasi / k.target) * 100).toFixed(1);
      const colorClass = pct >= 75 ? 'bg-bps-green' : pct >= 60 ? 'bg-bps-blue' : 'bg-bps-orange';
      const badgeClass =
        pct >= 75
          ? 'bg-bps-green-light text-bps-green-dark'
          : pct >= 60
          ? 'bg-bps-blue-light text-bps-blue'
          : 'bg-bps-orange-light text-bps-orange-dark';

      return `
        <div class="rounded-xl border border-bps-border p-4 hover:shadow-card-hover transition bg-white">
          <div class="flex items-center justify-between mb-2">
            <h4 class="font-bold text-sm text-slate-900">Kec. ${k.nama}</h4>
            <span class="px-2 py-0.5 rounded-md text-xs font-bold ${badgeClass}">${pct.replace('.', ',')}%</span>
          </div>
          <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
            <div class="h-full ${colorClass} rounded-full" style="width: ${pct}%"></div>
          </div>
          <div class="grid grid-cols-2 gap-y-1 text-xs text-slate-500">
            <span>Target Usaha:</span>
            <span class="text-right font-semibold text-slate-800">${formatNumber(k.target)}</span>
            <span>Tercacah Valid:</span>
            <span class="text-right font-semibold text-slate-800">${formatNumber(k.realisasi)}</span>
            <span>SLS Selesai:</span>
            <span class="text-right font-semibold text-slate-800">${k.slsSelesai} / ${k.slsTotal}</span>
            <span>Petugas:</span>
            <span class="text-right font-medium text-slate-700">${k.ppl} PPL • ${k.pml} PML</span>
          </div>
        </div>
      `;
    })
    .join('');

  // 2. PML Leaderboard
  const pmlBoard = document.getElementById('pml-leaderboard');
  const pmlSummary = [
    { nama: 'Andi Tenriola, S.ST', kec: 'Turikale', tim: '4 PPL', rataan: 94.2, clean: '99,1%' },
    { nama: 'Hendra Wijaya, A.Md', kec: 'Mandai', tim: '4 PPL', rataan: 91.8, clean: '98,4%' },
    { nama: 'Rahmat Hidayat, S.ST', kec: 'Maros Baru', tim: '4 PPL', rataan: 88.5, clean: '99,5%' },
    { nama: 'Darwis, S.Si', kec: 'Lau', tim: '4 PPL', rataan: 82.7, clean: '97,8%' },
  ];

  pmlBoard.innerHTML = pmlSummary
    .map(
      (p, idx) => `
      <div class="flex items-center justify-between p-4 rounded-xl border border-bps-border bg-slate-50/50">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-bps-blue text-white font-bold text-sm flex items-center justify-center">
            #${idx + 1}
          </div>
          <div>
            <p class="font-bold text-sm text-slate-900">${p.nama}</p>
            <p class="text-xs text-slate-500">Kec. ${p.kec} • ${p.tim} Binaan</p>
          </div>
        </div>
        <div class="text-right">
          <p class="text-sm font-extrabold text-bps-green-dark">${String(p.rataan).replace('.', ',')}%</p>
          <p class="text-[11px] text-slate-500">Clean data: ${p.clean}</p>
        </div>
      </div>
    `
    )
    .join('');

  // 3. Anomali List
  const anomaliContainer = document.getElementById('anomali-list');
  anomaliContainer.innerHTML = anomaliSampleList
    .map(
      (a) => `
      <div class="p-4 rounded-xl border border-bps-border bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-bps-blue">${a.kode}</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${
              a.prioritas === 'Tinggi'
                ? 'bg-bps-orange-light text-bps-orange-dark'
                : 'bg-slate-100 text-slate-700'
            }">Prioritas ${a.prioritas}</span>
            <span class="text-xs font-semibold text-slate-800">${a.usaha}</span>
          </div>
          <p class="text-xs font-semibold text-slate-700">${a.jenis}</p>
          <p class="text-xs text-slate-500">${a.detail}</p>
          <p class="text-[11px] text-slate-400">Wilayah: ${a.kecamatan} • PPL: ${a.ppl} • PML: ${a.pml}</p>
        </div>
        <button
          onclick="showToast('Notifikasi verifikasi dikirim ke PML ${a.pml}')"
          class="shrink-0 px-3.5 py-2 rounded-xl bg-bps-orange hover:bg-bps-orange-dark text-white text-xs font-semibold transition cursor-pointer"
        >
          Tindak Lanjut PML
        </button>
      </div>
    `
    )
    .join('');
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
    'ID Petugas',
    'Nama PPL',
    'Pengawas (PML)',
    'Kecamatan',
    'Kelurahan/Desa',
    'Cakupan SLS',
    'Target SLS',
    'Tercacah SLS',
    'Target Unit Usaha',
    'Tercacah Unit Usaha',
    'Persentase (%)',
    'Status',
    'Sinkronisasi Terakhir',
  ];

  const rows = filteredRows.map((r) => [
    r.id,
    r.ppl,
    r.pml,
    r.kecamatan,
    r.kelurahan,
    r.kodeSls,
    r.targetSls,
    r.tercacahSls,
    r.targetUsaha,
    r.tercacahUsaha,
    ((r.tercacahUsaha / r.targetUsaha) * 100).toFixed(1),
    r.status,
    r.lastSync,
  ]);

  downloadCSV('Monitoring_Petugas_SE2026_Maros.csv', headers, rows);
  showToast(`Berhasil mengekspor ${rows.length} baris data ke CSV.`);
}

function exportWilayahCSV() {
  const headers = [
    'Kecamatan',
    'Target Unit Usaha',
    'Realisasi Valid',
    'Capaian (%)',
    'Total SLS',
    'SLS Selesai',
    'Jumlah PPL',
    'Jumlah PML',
  ];

  const rows = kecamatanData.map((k) => [
    k.nama,
    k.target,
    k.realisasi,
    ((k.realisasi / k.target) * 100).toFixed(1),
    k.slsTotal,
    k.slsSelesai,
    k.ppl,
    k.pml,
  ]);

  downloadCSV('Rekap_Kecamatan_SE2026_Maros.csv', headers, rows);
  showToast('Rekapitulasi 14 Kecamatan berhasil diunduh.');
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
