/* =========================================================
   Referensi Wilayah - Provinsi Sulawesi Selatan / Kab. Maros
   Data statistik & administratif resmi untuk Dashboard SE2026.
   =========================================================
   Berkas ini dipisahkan dari script.js supaya angka rujukan
   bisa diperbarui tanpa menyentuh logika tampilan, dan supaya
   tetap terbaca saat halaman dibuka lewat file:// (tanpa fetch).

   Bila punya endpoint internal (FASIH / Web API BPS), isi
   DATA_SOURCE_DIROBJETIF di bawah lalu sambungkan mappingnya
   pada fungsi gabungkanSumberEksternal() di script.js.
   ========================================================= */

// Setel ke URL endpoint (mis. "https://webapi.bps.go.id/v1/data/table/...")
// untuk menimpa angka referensi. Kosong = pakai data statis di bawah.
const DATA_SOURCE_DIROBJETIF = '';

const REFERENSI_WILAYAH = {
  metadata: {
    provinsi: 'Sulawesi Selatan',
    kodeBpsProvinsi: '73',
    kodeKemendagriProvinsi: '73',
    jumlahKabupatenKota: 24, // 21 kabupaten + 3 kota (Makassar, Parepare, Palopo)
    kabupaten: 'Maros',
    kodeKemendagri: '73.09',
    kodeBpsWilker: '7308',
    ibuKotaKabupaten: 'Turikale',
    luasTotalKm2: 1619.12,
    jumlahPenduduk: 420433,
    tahunPenduduk: '30 Juni 2025',
    sumberPenduduk: 'Dukcapil Kab. Maros (angka penduduk tengah tahun)',
    kepadatanPenduduk: 260,
    ipm: 71.0,
    tahunIpm: 2022,
    jumlahKecamatan: 14,
    jumlahKelurahan: 23,
    jumlahDesa: 80,
    jumlahDusunLingkungan: 418,
    diambilPada: '2026-12-18',
    sumber: [
      {
        judul:
          'Daftar kecamatan dan kelurahan di Kabupaten Maros (Kode Kemendagri, luas, jumlah dusun/lingkungan, ibu kecamatan)',
        url: 'https://id.wikipedia.org/wiki/Daftar_kecamatan_dan_kelurahan_di_Kabupaten_Maros',
        rujukanAsli:
          'Permendagri No. 137 Tahun 2017 & Permendagri No. 72 Tahun 2019 tentang Kode dan Data Wilayah Administrasi Pemerintahan',
      },
      {
        judul: 'Kabupaten Maros dalam Angka — BPS Kabupaten Maros',
        url: 'https://maroskab.bps.go.id/id',
        rujukanAsli: 'BPS Kabupaten Maros (kode satker 7308)',
      },
    ],
    catatanMetode:
      'Data referensi (kode Kemendagri, ibu kecamatan, luas, jumlah desa/kelurahan dan dusun) dipakai untuk ' +
      'penandaan wilayah, remah-jejak Sulawesi Selatan > Kab. Maros > kecamatan, kartu fakta wilayah, dan uji ' +
      'kewajaran beban SLS per dusun. Total target SE2026 (48.520 unit usaha, 1.428 SLS) tetap mengikuti rencana ' +
      'operasional lapangan yang ada pada dashboard, dan angka capaian lapangan berasal dari arus data FASIH ' +
      'yang berjalan realtime. Ganti DATA_SOURCE_DIROBJETIF bila ingin menimbangnya dari Web API BPS atau API internal.',
  },

  // Sumber: Permendagri 137/2017 & 72/2019 (kode, luas, jumlah desa/kelurahan, dusun, ibu kecamatan)
  kecamatan: [
    { nama: 'Mandai', kode: '73.09.01', ibuKota: 'Tetebatu', luasKm2: 49.11, kelurahan: 2, desa: 4, dusun: 26 },
    { nama: 'Camba', kode: '73.09.02', ibuKota: 'Cempaniga', luasKm2: 145.36, kelurahan: 2, desa: 6, dusun: 28 },
    { nama: 'Bantimurung', kode: '73.09.03', ibuKota: 'Kalabbirang', luasKm2: 173.7, kelurahan: 2, desa: 6, dusun: 37 },
    { nama: 'Maros Baru', kode: '73.09.04', ibuKota: 'Baju Bodoa', luasKm2: 53.76, kelurahan: 3, desa: 4, dusun: 25 },
    { nama: 'Bontoa', kode: '73.09.05', ibuKota: 'Panjallingan', luasKm2: 93.52, kelurahan: 1, desa: 8, dusun: 37 },
    { nama: 'Mallawa', kode: '73.09.06', ibuKota: 'Ladange', luasKm2: 235.92, kelurahan: 1, desa: 10, dusun: 35 },
    { nama: 'Tanralili', kode: '73.09.07', ibuKota: 'Borong', luasKm2: 89.45, kelurahan: 1, desa: 7, dusun: 32 },
    { nama: 'Marusu', kode: '73.09.08', ibuKota: 'Temmappaduae', luasKm2: 73.83, kelurahan: 0, desa: 7, dusun: 24 },
    { nama: 'Simbang', kode: '73.09.09', ibuKota: 'Jenetaesa', luasKm2: 105.31, kelurahan: 0, desa: 6, dusun: 28 },
    { nama: 'Cenrana', kode: '73.09.10', ibuKota: 'Bengo', luasKm2: 180.97, kelurahan: 0, desa: 7, dusun: 34 },
    { nama: 'Tompobulu', kode: '73.09.11', ibuKota: 'Pucak', luasKm2: 287.66, kelurahan: 0, desa: 8, dusun: 36 },
    { nama: 'Lau', kode: '73.09.12', ibuKota: 'Maccini Baji', luasKm2: 53.73, kelurahan: 4, desa: 2, dusun: 25 },
    { nama: 'Moncongloe', kode: '73.09.13', ibuKota: 'Moncongloe Bulu', luasKm2: 46.87, kelurahan: 0, desa: 5, dusun: 17 },
    { nama: 'Turikale', kode: '73.09.14', ibuKota: 'Pettuadae', luasKm2: 29.93, kelurahan: 7, desa: 0, dusun: 34 },
  ],
};
