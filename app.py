"""
Flask backend for DOD Department Dashboard — LMI
"""
from flask import Flask, render_template, jsonify, request
import sqlite3
import os

app = Flask(__name__)
DB_PATH = os.path.join(os.path.dirname(__file__), 'database', 'dod.db')


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ── PAGES ─────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('dashboard.html', active='keuangan')


@app.route('/penyaluran')
def penyaluran():
    return render_template('penyaluran.html', active='penyaluran')


# ── API ENDPOINTS ─────────────────────────────────────────────────────

@app.route('/api/rasio-operasional')
def api_rasio_operasional():
    db = get_db()
    rows = db.execute('SELECT * FROM rasio_operasional_yoy ORDER BY tahun').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/struktur-biaya')
def api_struktur_biaya():
    db = get_db()
    rows = db.execute('SELECT * FROM struktur_biaya ORDER BY tahun, kategori').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/overview-rkat')
def api_overview_rkat():
    db = get_db()
    rows = db.execute('SELECT * FROM overview_rkat ORDER BY pos_anggaran').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/rasio-perwakilan')
def api_rasio_perwakilan():
    jenis = request.args.get('jenis', 'semua_dana')
    db = get_db()
    rows = db.execute(
        'SELECT * FROM rasio_perwakilan WHERE jenis=? ORDER BY rasio DESC',
        (jenis,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/rasio-acr')
def api_rasio_acr():
    jenis = request.args.get('jenis', 'zakat')
    db = get_db()
    rows = db.execute(
        'SELECT * FROM rasio_acr WHERE jenis=? AND tahun=2026 ORDER BY bulan',
        (jenis,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/sdm')
def api_sdm():
    db = get_db()
    rows = db.execute('SELECT * FROM sdm WHERE tahun=2026 ORDER BY bulan').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/kinerja-amil')
def api_kinerja_amil():
    db = get_db()
    rows = db.execute('SELECT * FROM kinerja_amil WHERE tahun=2026 ORDER BY bulan').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/capaian-kpi')
def api_capaian_kpi():
    db = get_db()
    rows = db.execute('SELECT * FROM capaian_kpi WHERE tahun=2026 ORDER BY bulan').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/sop-library')
def api_sop_library():
    db = get_db()
    rows = db.execute('SELECT * FROM sop_library WHERE tahun=2026').fetchall()
    total = sum(r['jumlah'] for r in rows)
    db.close()
    return jsonify({'items': [dict(r) for r in rows], 'total': total})


@app.route('/api/er-sosmed')
def api_er_sosmed():
    db = get_db()
    rows = db.execute('SELECT * FROM er_sosmed WHERE tahun=2026 ORDER BY bulan').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


# ── API: PENYALURAN PROGRAM ───────────────────────────────────────────

@app.route('/api/penyaluran-program')
def api_penyaluran_program():
    db = get_db()
    rows = db.execute(
        'SELECT * FROM penyaluran_program WHERE tahun=2026 ORDER BY program, bulan'
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/capaian-mustahik')
def api_capaian_mustahik():
    db = get_db()
    rows = db.execute('SELECT * FROM capaian_mustahik WHERE tahun=2026 ORDER BY id').fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])


if __name__ == '__main__':
    # Auto-init DB on first run
    import sys
    sys.path.insert(0, os.path.dirname(__file__))
    from database.init_db import init_db
    init_db()
    app.run(debug=True, port=5000)