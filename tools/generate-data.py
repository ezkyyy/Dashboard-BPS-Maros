#!/usr/bin/env python3
"""
Mengubah ekspor SQLLab SE2026 menjadi berkas data dashboard (data/real-maros.js).

Sumber (BPS Kab. Maros, wilker 7308):
  1. sqllab_progress_harian_se2026_*.xlsx  -> status alur kerja tiap sub-SLS
  2. msubsls_25_2_7308*.xlsx                -> master sub-SLS (wilayah, klas, jumlah)

Pemakaian:
  python tools/generate-data.py "<progress.xlsx>" "<msubsls.xlsx>"

Hasil: data/real-maros.js berisi variabel global REAL_MAROS.
"""
import json
import sys
import io
import os
import re
from collections import defaultdict, Counter

import openpyxl

# Nama kecamatan di berkas master -> nama yang dipakai dashboard & geojson
NAMA_KEC = {
    'TOMPU BULU': 'Tompobulu',
}


def rapi(nama):
    """'TOMPU BULU' -> 'Tompobulu'; 'MAROS BARU' -> 'Maros Baru'."""
    n = str(nama).strip().upper()
    if n in NAMA_KEC:
        return NAMA_KEC[n]
    return ' '.join(p.capitalize() for p in n.split())

# 12 kolom status pada ekspor progress
STATUS = [
    'APPROVED BY Pengawas', 'COMPLETED BY Admin Kabupaten', 'DRAFT',
    'EDITED BY Admin Kabupaten', 'EDITED BY Pengawas', 'OPEN',
    'REJECTED BY Admin Kabupaten', 'REJECTED BY Pengawas',
    'REVOKED BY Admin Kabupaten', 'REVOKED BY Pengawas',
    'SUBMITTED BY Pencacah', 'SUBMITTED RESPONDENT',
]

SAH = ['APPROVED BY Pengawas', 'COMPLETED BY Admin Kabupaten']
ANTREAN = ['SUBMITTED BY Pencacah', 'EDITED BY Admin Kabupaten', 'EDITED BY Pengawas', 'SUBMITTED RESPONDENT']
BELUM = ['OPEN', 'DRAFT']
KOREKSI = ['REJECTED BY Pengawas', 'REJECTED BY Admin Kabupaten',
           'REVOKED BY Pengawas', 'REVOKED BY Admin Kabupaten']


def baca(path):
    """Ambil sheet dengan baris terbanyak (sheet lain biasanya tabel pivot/legend)."""
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = max((wb[n] for n in wb.sheetnames), key=lambda s: s.max_row)
    rows = list(ws.values)
    hdr = [str(h) for h in rows[0]]
    data = [r for r in rows[1:] if r and r[0] not in (None, '')]
    return hdr, data


def jumlah(baris, kolom, i):
    return sum(int(baris[i[c]] or 0) for c in kolom)


def main(progress_path, master_path):
    hp, dp = baca(progress_path)
    hm, dm = baca(master_path)
    ip = {n: i for i, n in enumerate(hp)}
    im = {n: i for i, n in enumerate(hm)}

    # --- index master utk atribut wilayah ---
    master = {str(r[im['idsubsls']]): r for r in dm}

    # --- agregasi per kecamatan ---
    kec = defaultdict(lambda: defaultdict(int))
    sls_subsls = defaultdict(list)      # (kec, desa, sls) -> [persen sah tiap subsls]
    per_pencacah = defaultdict(lambda: defaultdict(int))
    per_pencacah_kec = defaultdict(Counter)
    per_desa = defaultdict(lambda: defaultdict(int))

    for r in dp:
        kode = str(r[ip['regionCode']])
        kcode = kode[4:7]
        m = master.get(kode)
        kname = rapi(m[im['nmkec']]) if m else 'Tanpa Master'
        tot = int(r[ip['total']] or 0)
        sah = jumlah(r, SAH, ip)
        ant = jumlah(r, ANTREAN, ip)
        bel = jumlah(r, BELUM, ip)
        kor = jumlah(r, KOREKSI, ip)

        a = kec[(kcode, kname)]
        a['subsls'] += 1
        a['total'] += tot
        a['sah'] += sah
        a['antrean'] += ant
        a['belum'] += bel
        a['koreksi'] += kor
        if tot > 0 and sah == tot:
            a['subsls_sah'] += 1
        for c in STATUS:
            a['st_' + c] += int(r[ip[c]] or 0)

        if m:
            key = (kcode, str(m[im['kddesa']]), str(m[im['kdsls']]))
            sls_subsls[key].append(1.0 if (tot > 0 and sah == tot) else 0.0)
            d = per_desa[(kcode, kname, str(m[im['kddesa']]), m[im['nmdesa']])]
            d['subsls'] += 1
            d['total'] += tot
            d['sah'] += sah
            d['antrean'] += ant
            d['belum'] += bel
            d['koreksi'] += kor

        e = r[ip['email']]
        p = per_pencacah[e]
        p['subsls'] += 1
        p['total'] += tot
        p['sah'] += sah
        p['antrean'] += ant
        p['belum'] += bel
        p['koreksi'] += kor
        per_pencacah_kec[e][kname] += 1

    # SLS selesai = seluruh sub-SLS di bawahnya 100% sah
    sls_per_kec = defaultdict(lambda: [0, 0])
    for (kcode, _desa, _sls), vals in sls_subsls.items():
        s = sls_per_kec[kcode]
        s[0] += 1
        if sum(vals) == len(vals):
            s[1] += 1

    kecamatan = []
    for (kcode, kname), a in sorted(kec.items()):
        tot = a['total'] or 1
        st = {c: a['st_' + c] for c in STATUS}
        sls_total, sls_selesai = sls_per_kec.get(kcode, [0, 0])
        m0 = next((m for m in dm if str(m[im['kdkec']]).zfill(3) == kcode), None)
        kecamatan.append({
            'nama': kname,
            'kodeBps': '7308' + kcode,
            'subsls': a['subsls'],
            'subslsSah': a['subsls_sah'],
            'slsTotal': sls_total,
            'slsSelesai': sls_selesai,
            'desa': len({k[2] for k in per_desa if k[0] == kcode}),
            'total': a['total'],
            'sah': a['sah'],
            'antrean': a['antrean'],
            'belum': a['belum'],
            'koreksi': a['koreksi'],
            'status': st,
            'pencacah': len({e for e in per_pencacah if per_pencacah_kec[e].get(kname)}),
            'klas1': sum(1 for m in dm if str(m[im['kdkec']]).zfill(3) == kcode and m[im['klas']] == 1),
            'klas2': sum(1 for m in dm if str(m[im['kdkec']]).zfill(3) == kcode and m[im['klas']] == 2),
            'usahaMaster': int(m0 and 0 or 0),
        })

    # jumlah_usaha & kk per kecamatan dari master (definisi berbeda dari progress.total)
    for k in kecamatan:
        rows = [m for m in dm if str(m[im['kdkec']]).zfill(3) == k['kodeBps'][-3:]]
        k['usahaMaster'] = sum(int(m[im['jumlah_usaha']] or 0) for m in rows)
        k['kk'] = sum(int(m[im['jumlah_kk']] or 0) for m in rows)
        k['muatan'] = sum(int(m[im['jumlah_muatan']] or 0) for m in rows)

    # Label anonim: identitas pencacah sengaja tidak ikut dikirim ke repo publik.
    # Nomor ditetapkan dari beban usaha terbesar agar urutannya stabil untuk
    # berkas ekspor yang sama.
    berurutan = sorted(per_pencacah.items(), key=lambda x: (-x[1]['total'], x[0]))
    pencacah = []
    for idx, (e, p) in enumerate(berurutan, start=1):
        kec_dom = per_pencacah_kec[e].most_common(1)[0][0]
        pencacah.append({
            'nama': 'Pencacah %03d' % idx,
            'kecamatan': kec_dom,
            'subsls': p['subsls'],
            'total': p['total'],
            'sah': p['sah'],
            'antrean': p['antrean'],
            'belum': p['belum'],
            'koreksi': p['koreksi'],
        })

    desa = []
    for (kcode, kname, kddesa, nmdesa), d in sorted(per_desa.items()):
        desa.append({
            'kecamatan': kname, 'kode': '7308' + kcode + kddesa, 'nama': rapi(nmdesa),
            'subsls': d['subsls'], 'total': d['total'], 'sah': d['sah'],
            'antrean': d['antrean'], 'belum': d['belum'], 'koreksi': d['koreksi'],
        })

    keluar = {
        'meta': {
            'sumber': [os.path.basename(progress_path), os.path.basename(master_path)],
            'stempelWaktu': re.search(r'(\d{8}T\d{6})', os.path.basename(progress_path)),
            'semester': str(dm[0][im['semester']]) if dm else '',
            'kodeWilker': '7308',
            'kabupaten': (dm[0][im['nmkab']] if dm else 'MAROS').title(),
            'provinsi': (dm[0][im['nmprov']] if dm else 'SULAWESI SELATAN').title(),
            'statusKolom': STATUS,
            'gugus': {'sah': SAH, 'antrean': ANTREAN, 'belum': BELUM, 'koreksi': KOREKSI},
            'subslsTanpaProgress': len(set(master) - {str(r[ip['regionCode']]) for r in dp}),
        },
        'kecamatan': kecamatan,
        'desa': desa,
        'pencacah': pencacah,
    }
    if keluar['meta']['stempelWaktu']:
        keluar['meta']['stempelWaktu'] = keluar['meta']['stempelWaktu'].group(1)

    tujuan = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'real-maros.js')
    hdr = ("/* Dihasilkan oleh tools/generate-data.py dari ekspor SQLLab SE2026 BPS Kab. Maros.\n"
           "   Jangan sunting manual — jalankan ulang skripnya bila ada ekspor baru. */\n"
           "const REAL_MAROS = ")
    with io.open(tujuan, 'w', encoding='utf-8') as f:
        f.write(hdr + json.dumps(keluar, ensure_ascii=False, separators=(',', ':')) + ';\n')

    t = sum(k['total'] for k in kecamatan)
    s = sum(k['sah'] for k in kecamatan)
    print(f'-> {tujuan}  ({os.path.getsize(tujuan)/1024:.0f} KB)')
    print(f'   kecamatan {len(kecamatan)} | desa {len(desa)} | pencacah {len(pencacah)}')
    print(f'   total usaha {t:,} | sah {s:,} ({s/t*100:.1f}%) | antrean {sum(k["antrean"] for k in kecamatan):,}'
          f' | belum {sum(k["belum"] for k in kecamatan):,} | koreksi {sum(k["koreksi"] for k in kecamatan):,}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
