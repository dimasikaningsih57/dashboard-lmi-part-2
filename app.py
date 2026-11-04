"""
Flask backend for DOD Department Dashboard — LMI (MySQL Version)
"""
from flask import Flask, render_template, jsonify, request, redirect, url_for
import os
from database.db_config import get_connection

app = Flask(__name__)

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


# ── API ENDPOINTS ─────────────────────────────────────────────────────

@app.route('/api/rasio-operasional')
def api_rasio_operasional():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    # Nama tabel disesuaikan ke keuangan_periode
    cursor.execute('SELECT * FROM keuangan_periode ORDER BY tahun')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/struktur-biaya')
def api_struktur_biaya():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM struktur_biaya ORDER BY tahun, kategori')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/overview-rkat')
def api_overview_rkat():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM overview_rkat ORDER BY pos_anggaran')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/rasio-perwakilan')
def api_rasio_perwakilan():
    jenis = request.args.get('jenis', 'semua_dana')
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute(
        'SELECT * FROM rasio_perwakilan WHERE jenis=%s ORDER BY rasio DESC',
        (jenis,)
    )
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/rasio-acr')
def api_rasio_acr():
    jenis = request.args.get('jenis', 'zakat')
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    # Nama tabel disesuaikan ke acr_bulanan
    cursor.execute(
        'SELECT * FROM acr_bulanan WHERE jenis=%s AND tahun=2026 ORDER BY bulan',
        (jenis,)
    )
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/sdm')
def api_sdm():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    # Nama tabel disesuaikan ke sdm_bulanan
    cursor.execute('SELECT * FROM sdm_bulanan WHERE tahun=2026 ORDER BY bulan')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)


@app.route('/api/kinerja-amil')
def api_kinerja_amil():
    # Tabel kinerja_amil tidak ada di struktur DB baru
    # Dikembalikan list kosong agar dashboard tidak crash
    return jsonify([])


@app.route('/api/capaian-kpi')
def api_capaian_kpi():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute('SELECT * FROM capaian_kpi WHERE tahun=2026 ORDER BY bulan')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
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
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    # ORDER BY bulan dihapus karena tidak ada kolom bulan di DB
    cursor.execute('SELECT * FROM er_sosmed WHERE tahun=2026')
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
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


if __name__ == '__main__':
    app.run(debug=True, port=5000)