"""
Flask backend for DOD Department Dashboard — LMI (MySQL Version)
"""
from flask import Flask, render_template, jsonify, request, redirect, url_for
import os
from datetime import timedelta
from database.db_config import get_connection

app = Flask(__name__)
from admin_routes import register_admin

app.secret_key = os.environ.get('DASHBOARD_SECRET_KEY', 'dev-ganti-sebelum-dipasang-online')
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,      # cookie login tidak bisa dibaca JavaScript
    SESSION_COOKIE_SAMESITE='Lax',     # situs lain tidak bisa mengirim perintah atas nama admin
    PERMANENT_SESSION_LIFETIME=timedelta(hours=8),   # otomatis logout setelah 8 jam
)

# ── HELPER ────────────────────────────────────────────────────────────

def query_all(sql, params=None):
    """Jalankan SELECT dan kembalikan list of dict (dipakai endpoint proyeksi)."""
    conn = get_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(sql, params or ())
        rows = cursor.fetchall()
        cursor.close()
        return rows
    finally:
        conn.close()


def penyaluran_rows():
    """
    Realisasi penyaluran bulanan 2026.
    Pakai view v_penyaluran_program kalau 02_migrasi_penyaluran_program.sql sudah dijalankan,
    kalau belum otomatis pakai tabel penyaluran_program yang lama.
    """
    try:
        return query_all('SELECT * FROM v_penyaluran_program WHERE tahun=2026 ORDER BY program, bulan')
    except Exception:
        return query_all('SELECT * FROM penyaluran_program WHERE tahun=2026 ORDER BY program, bulan')


# ── PAGES ─────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('dashboard.html', active='keuangan')


@app.route('/penyaluran')
def penyaluran():
    # Departemen Program: Penyaluran Program + submenu Proyeksi 2026
    return render_template('penyaluran.html', active='penyaluran')


@app.route('/proyeksi')
def proyeksi():
    # Halaman proyeksi sudah digabung ke Departemen Program; URL lama diarahkan ke sana
    return redirect(url_for('penyaluran') + '#ringkasan')


# ── API ENDPOINTS (DoD) ───────────────────────────────────────────────
# Semua endpoint DoD memakai filter yang sama lewat URL:  ?tahun=2026&dari=1&sampai=10
#   tahun  : default tahun terbaru yang ada di keuangan_bulanan
#   dari   : default 1 (Januari)
#   sampai : default bulan terakhir pada tahun tersebut

def filter_periode():
    """Baca ?tahun=&dari=&sampai= dan kembalikan (tahun, dari, sampai) yang sudah divalidasi."""
    tahun = request.args.get('tahun', type=int)
    if tahun is None:
        r = query_all('SELECT MAX(tahun) AS tahun FROM keuangan_bulanan')
        tahun = r[0]['tahun'] or 2026
    dari = request.args.get('dari', default=1, type=int)
    sampai = request.args.get('sampai', type=int)
    if sampai is None:
        r = query_all('SELECT MAX(bulan) AS bulan FROM keuangan_bulanan WHERE tahun=%s', (tahun,))
        sampai = r[0]['bulan'] or 12
    dari = min(max(dari, 1), 12)
    sampai = min(max(sampai, 1), 12)
    if dari > sampai:
        dari, sampai = sampai, dari
    return tahun, dari, sampai


def desimal(rows, *kolom):
    """Kolom DECIMAL dibaca Python sebagai Decimal (jadi string di JSON), ubah ke float."""
    for r in rows:
        for k in kolom:
            if r.get(k) is not None:
                r[k] = float(r[k])
    return rows


@app.route('/api/periode')
def api_periode():
    """Tahun yang punya data beserta bulan terakhirnya (untuk isi dan default filter)."""
    return jsonify(query_all(
        'SELECT tahun, MAX(bulan) AS bulan_terakhir FROM keuangan_bulanan GROUP BY tahun ORDER BY tahun'
    ))


@app.route('/api/rasio-operasional')
def api_rasio_operasional():
    """Penghimpunan dan operasional per bulan + total untuk rentang yang dipilih."""
    tahun, dari, sampai = filter_periode()
    bulanan = desimal(query_all(
        'SELECT bulan, penghimpunan, operasional, target_rasio, is_dummy FROM keuangan_bulanan '
        'WHERE tahun=%s AND bulan BETWEEN %s AND %s ORDER BY bulan',
        (tahun, dari, sampai)
    ), 'target_rasio')
    total = {
        'penghimpunan': sum(r['penghimpunan'] for r in bulanan),
        'operasional': sum(r['operasional'] for r in bulanan),
        'target_rasio': bulanan[-1]['target_rasio'] if bulanan else None,
    }
    return jsonify({'tahun': tahun, 'dari': dari, 'sampai': sampai, 'bulanan': bulanan, 'total': total,
                    'ada_dummy': any(r['is_dummy'] for r in bulanan)})


@app.route('/api/struktur-biaya')
def api_struktur_biaya():
    """Struktur biaya operasional: nominal per kategori, dijumlah untuk rentang bulan yang dipilih."""
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT kategori, CAST(SUM(nominal) AS SIGNED) AS nominal FROM struktur_biaya '
        'WHERE tahun=%s AND bulan BETWEEN %s AND %s '
        'GROUP BY kategori ORDER BY SUM(nominal) DESC',
        (tahun, dari, sampai)
    )
    return jsonify(rows)


@app.route('/api/overview-rkat')
def api_overview_rkat():
    """RKAT (jumlah rencana bulanan) vs realisasi per pos anggaran untuk rentang bulan yang dipilih."""
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT pos_anggaran, CAST(SUM(rencana_bulanan) AS SIGNED) AS rkat, '
        'CAST(SUM(realisasi) AS SIGNED) AS realisasi '
        'FROM rkat_bulanan WHERE tahun=%s AND bulan BETWEEN %s AND %s '
        "GROUP BY pos_anggaran ORDER BY FIELD(pos_anggaran, 'Operasional', 'Eduzis', 'Penyaluran')",
        (tahun, dari, sampai)
    )
    return jsonify(rows)


@app.route('/api/rasio-perwakilan')
def api_rasio_perwakilan():
    """Rasio operasional per perwakilan = SUM(operasional) / SUM(penghimpunan) * 100 pada rentang bulan."""
    jenis = request.args.get('jenis', 'semua_dana')
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT perwakilan, CAST(SUM(penghimpunan) AS SIGNED) AS penghimpunan, '
        'CAST(SUM(operasional) AS SIGNED) AS operasional, '
        'ROUND(SUM(operasional) / NULLIF(SUM(penghimpunan), 0) * 100, 2) AS rasio '
        'FROM rasio_perwakilan '
        'WHERE jenis=%s AND tahun=%s AND bulan BETWEEN %s AND %s '
        'GROUP BY perwakilan ORDER BY rasio DESC',
        (jenis, tahun, dari, sampai)
    )
    for r in rows:
        r['rasio'] = float(r['rasio']) if r['rasio'] is not None else 0.0
    return jsonify(rows)


@app.route('/api/dana-amil')
def api_dana_amil():
    """Summary dana amil per perwakilan (format slide Canva dari mentor).
    penyaluran_hak_amil = operasional perwakilan di tabel rasio_perwakilan (bulan yang sama)
    saldo_ops  = php_hak_amil - penyaluran_hak_amil
    pemenuhan  = php_hak_amil / penyaluran_hak_amil * 100   (rumus sesuai contoh query mentor)
    """
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT d.perwakilan, CAST(SUM(d.php_hak_amil) AS SIGNED) AS php_hak_amil, '
        'CAST(COALESCE(SUM(r.operasional), 0) AS SIGNED) AS penyaluran_hak_amil '
        'FROM dana_amil_perwakilan d '
        'LEFT JOIN (SELECT tahun, bulan, perwakilan, MAX(operasional) AS operasional '
        '           FROM rasio_perwakilan GROUP BY tahun, bulan, perwakilan) r '
        'ON r.tahun = d.tahun AND r.bulan = d.bulan AND r.perwakilan = d.perwakilan '
        'WHERE d.tahun=%s AND d.bulan BETWEEN %s AND %s '
        'GROUP BY d.perwakilan ORDER BY SUM(d.php_hak_amil) DESC',
        (tahun, dari, sampai)
    )
    for r in rows:
        r['saldo_ops'] = r['php_hak_amil'] - r['penyaluran_hak_amil']
        r['pemenuhan'] = (round(r['php_hak_amil'] / r['penyaluran_hak_amil'] * 100, 2)
                          if r['penyaluran_hak_amil'] else None)
    return jsonify(rows)


@app.route('/api/rasio-acr')
def api_rasio_acr():
    jenis = request.args.get('jenis', 'zakat')      # zakat | umum
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT tahun, bulan, jenis, penghimpunan, penyaluran FROM acr_bulanan '
        'WHERE jenis=%s AND tahun=%s AND bulan BETWEEN %s AND %s ORDER BY bulan',
        (jenis, tahun, dari, sampai)
    )
    return jsonify(rows)


@app.route('/api/sdm')
def api_sdm():
    tahun, dari, sampai = filter_periode()
    rows = query_all(
        'SELECT tahun, bulan, amil, sobat_zakat, magang FROM sdm_bulanan '
        'WHERE tahun=%s AND bulan BETWEEN %s AND %s ORDER BY bulan',
        (tahun, dari, sampai)
    )
    return jsonify(rows)


@app.route('/api/kinerja-amil')
def api_kinerja_amil():
    # Tabel kinerja_amil tidak ada di struktur DB baru
    # Dikembalikan list kosong agar dashboard tidak crash
    return jsonify([])


@app.route('/api/capaian-kpi')
def api_capaian_kpi():
    tahun, dari, sampai = filter_periode()
    rows = desimal(query_all(
        'SELECT tahun, bulan, band_0, band_1_69, band_70_89, band_90_99, band_100, rata_rata_kpi '
        'FROM capaian_kpi WHERE tahun=%s AND bulan BETWEEN %s AND %s ORDER BY bulan',
        (tahun, dari, sampai)
    ), 'rata_rata_kpi')
    return jsonify(rows)


@app.route('/api/sop-library')
def api_sop_library():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM sop_library WHERE tahun=2026')
    rows = cursor.fetchall()
    total = sum(r['jumlah'] for r in rows)
    cursor.close()
    conn.close()
    return jsonify({'items': rows, 'total': total})


@app.route('/api/er-sosmed')
def api_er_sosmed():
    tahun, dari, sampai = filter_periode()
    rows = desimal(query_all(
        'SELECT tahun, bulan, target_er, realisasi_er FROM er_sosmed '
        'WHERE tahun=%s AND bulan BETWEEN %s AND %s ORDER BY bulan',
        (tahun, dari, sampai)
    ), 'target_er', 'realisasi_er')
    return jsonify(rows)


# ── API: PENYALURAN PROGRAM ───────────────────────────────────────────

@app.route('/api/penyaluran-program')
def api_penyaluran_program():
    return jsonify(penyaluran_rows())


@app.route('/api/capaian-mustahik')
def api_capaian_mustahik():
    # Menggunakan try-except karena tabel capaian_mustahik belum terdeteksi di SHOW TABLES kamu sebelumnya
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute('SELECT * FROM capaian_mustahik WHERE tahun=2026 ORDER BY id')
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(rows)
    except:
        # Fallback jika tabel memang tidak ada agar web tetap berjalan aman
        return jsonify([])


# ── API: PROYEKSI 2026 ────────────────────────────────────────────────
# Sumber: view v_proyeksi_* dari 01_proyeksi_2026.sql
# FIX_2026 = target resmi (Rp 50,89 M / 704.617 PM) | REALISTIS_64M = skenario 53 M (ada fasing bulanan)

@app.route('/api/proyeksi/program')
def api_proyeksi_program():
    """Target per program + realisasi (dari penyaluran_program) + total target."""
    programs = query_all(
        "SELECT program, nominal_reguler, nominal_khusus, nominal_total, penerima_manfaat "
        "FROM v_proyeksi_program WHERE skenario='FIX_2026' ORDER BY nominal_total DESC"
    )
    total = query_all("SELECT nominal, penerima_manfaat FROM v_proyeksi_total WHERE skenario='FIX_2026'")

    real = {}
    bulan_ada, bulan_dana = set(), set()
    for r in penyaluran_rows():
        x = real.setdefault(r['program'], {'dana': 0, 'pm': 0})
        x['pm'] += r['penerima_manfaat'] or 0
        bulan_ada.add(r['bulan'])
        if r['dana_tersalurkan'] is not None:
            x['dana'] += r['dana_tersalurkan']
            bulan_dana.add(r['bulan'])
    for p in programs:
        x = real.get(p['program'], {'dana': 0, 'pm': 0})
        p['realisasi_nominal'] = x['dana']
        p['realisasi_pm'] = x['pm']

    return jsonify({
        'total': total[0] if total else {'nominal': 0, 'penerima_manfaat': 0},
        'program': programs,
        'bulan_terakhir': max(bulan_dana) if bulan_dana else 0,
        'bulan_dana_kosong': sorted(bulan_ada - bulan_dana),
    })


@app.route('/api/proyeksi/sub-program')
def api_proyeksi_sub_program():
    rows = query_all(
        "SELECT program, sub_program, kategori, nominal_reguler, nominal_khusus, nominal_total, penerima_manfaat "
        "FROM v_proyeksi_sub_program WHERE skenario='FIX_2026' ORDER BY sub_program_id"
    )
    return jsonify(rows)


@app.route('/api/proyeksi/perwakilan')
def api_proyeksi_perwakilan():
    """Target per perwakilan + rinciannya per program."""
    total = query_all(
        "SELECT perwakilan, tipe, nominal_total, penerima_manfaat "
        "FROM v_proyeksi_perwakilan WHERE skenario='FIX_2026' ORDER BY perwakilan_id"
    )
    per_program = query_all(
        "SELECT w.nama AS perwakilan, p.nama AS program, "
        "       CAST(SUM(a.nominal) AS SIGNED) AS nominal, "
        "       CAST(ROUND(SUM(a.penerima_manfaat), 0) AS SIGNED) AS penerima_manfaat "
        "FROM proyeksi_alokasi a "
        "JOIN skenario s ON s.id = a.skenario_id "
        "JOIN perwakilan w ON w.id = a.perwakilan_id "
        "JOIN sub_program sp ON sp.id = a.sub_program_id "
        "JOIN program p ON p.id = sp.program_id "
        "WHERE s.kode = 'FIX_2026' "
        "GROUP BY w.id, w.nama, p.id, p.nama ORDER BY w.id, p.id"
    )
    return jsonify({'total': total, 'per_program': per_program})


@app.route('/api/proyeksi/skenario')
def api_proyeksi_skenario():
    """Skenario Realistis 64 M: asumsi, fasing bulanan, sumber dana, dan realisasi bulanan sebagai pembanding."""
    kode = 'REALISTIS_64M'
    info = query_all(
        "SELECT kode, nama, proyeksi_penghimpunan, proyeksi_operasional FROM skenario WHERE kode=%s", (kode,)
    )
    bulanan = query_all(
        "SELECT bulan, program, nominal_reguler, nominal_khusus, nominal_total "
        "FROM v_proyeksi_bulanan_program WHERE skenario=%s ORDER BY bulan, program_id", (kode,)
    )
    sumber_dana = query_all(
        "SELECT program, jenis_salur, sumber_dana, nominal FROM v_proyeksi_sumber_dana WHERE skenario=%s", (kode,)
    )

    per_bulan = {}
    for r in penyaluran_rows():
        x = per_bulan.setdefault(r['bulan'], {'bulan': r['bulan'], 'dana': None, 'penerima_manfaat': 0})
        x['penerima_manfaat'] += r['penerima_manfaat'] or 0
        if r['dana_tersalurkan'] is not None:
            x['dana'] = (x['dana'] or 0) + r['dana_tersalurkan']

    return jsonify({
        'skenario': info[0] if info else None,
        'bulanan': bulanan,
        'sumber_dana': sumber_dana,
        'realisasi': [per_bulan[b] for b in sorted(per_bulan)],
    })


@app.route('/api/proyeksi/pengentasan')
def api_proyeksi_pengentasan():
    # Rincian per orang Kantor Pusat (tabel pengentasan_kantor_pusat) sengaja tidak dikirim ke dashboard
    rows = query_all(
        "SELECT perwakilan, jumlah_jiwa, persen FROM v_pengentasan WHERE tahun=2026 ORDER BY jumlah_jiwa DESC"
    )
    return jsonify(rows)

register_admin(app)

if __name__ == '__main__':
    app.run(debug=True, port=5000)