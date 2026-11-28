"""
Admin routes — upload & manual input untuk data DP dan DOD.
Import file ini di app.py: from admin_routes import register_admin
Lalu panggil register_admin(app) sebelum app.run().
"""
from decimal import Decimal
from flask import render_template, request, jsonify, session, redirect, url_for
from werkzeug.security import check_password_hash
from database.db_config import get_connection

# ── Riwayat aktivitas (log) ───────────────────────────────────
BULAN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']

# key payload upload-dod → nama yang tampil di riwayat
LABEL_DOD = {
    'keuangan': 'Keuangan', 'rkat': 'RKAT', 'struktur_biaya': 'Struktur Biaya',
    'rasio_perwakilan_semua': 'Rasio Perwakilan', 'rasio_perwakilan_infak': 'Rasio Perwakilan',
    'dana_amil': 'Dana Amil', 'acr_zakat': 'ACR', 'acr_umum': 'ACR', 'sdm': 'SDM',
    'kpi': 'Capaian KPI', 'er_sosmed': 'ER Sosmed', 'sop_library': 'SOP Library',
}

# key payload upload-dp → nama yang tampil di riwayat
LABEL_DP = {
    'penyaluran': 'Penyaluran Program', 'mustahik': 'Capaian Mustahik',
}


def ringkas_periode(pasangan):
    """{(2026,1), (2026,2), (2026,3)} → 'Jan–Mar 2026'. Data tanpa bulan (SOP) → 'Tahun 2026'."""
    per_tahun = {}
    for tahun, bulan in pasangan:
        per_tahun.setdefault(int(tahun), set())
        if bulan:
            per_tahun[int(tahun)].add(int(bulan))
    bagian = []
    for tahun in sorted(per_tahun):
        bs = sorted(per_tahun[tahun])
        if not bs:
            bagian.append(f'Tahun {tahun}')
        elif len(bs) == 1:
            bagian.append(f'{BULAN[bs[0]]} {tahun}')
        elif bs == list(range(bs[0], bs[-1] + 1)):
            bagian.append(f'{BULAN[bs[0]]}–{BULAN[bs[-1]]} {tahun}')
        else:
            bagian.append(', '.join(BULAN[b] for b in bs) + f' {tahun}')
    return '; '.join(bagian)


def ringkasan_payload(data, label_map):
    """Ambil daftar jenis data dan rentang periode dari payload upload."""
    jenis, periode = [], set()
    for key, label in label_map.items():
        rows = data.get(key) or []
        if not rows:
            continue
        if label not in jenis:
            jenis.append(label)
        for r in rows:
            periode.add((r.get('tahun', 2026), r.get('bulan')))
    return ', '.join(jenis), ringkas_periode(periode)


def catat_log(cursor, departemen, sumber, aksi, jenis_data, periode, jumlah_baris, keterangan=None):
    """Tulis satu baris riwayat, di transaksi yang sama dengan perubahan datanya
    (kalau penyimpanan gagal dan di-rollback, log-nya ikut batal)."""
    cursor.execute(
        'INSERT INTO log_aktivitas (admin_id, pengguna, departemen, sumber, aksi, '
        'jenis_data, periode, jumlah_baris, keterangan) '
        'VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)',
        (session.get('admin_id'), session.get('admin_nama') or 'tanpa login',
         departemen, sumber, aksi, jenis_data[:255], (periode or '')[:100] or None,
         jumlah_baris, (keterangan or '')[:255] or None)
    )


# ── Data Tersimpan: tabel yang boleh dilihat, diedit, dan dihapus dari admin ──
# kolom = (nama kolom di database, judul di tabel). Nama kolom sama dengan name="" di form input,
# jadi tombol Edit bisa mengisi form secara otomatis.
# nama  = kolom penanda baris (dipakai di konfirmasi hapus dan di riwayat).
KELOLA_DOD = {
    'keuangan': {
        'label': 'Keuangan', 'tabel': 'keuangan_bulanan', 'form': 'form-keuangan', 'nama': [],
        'kolom': [('penghimpunan', 'Penghimpunan'), ('operasional', 'Operasional'),
                  ('target_rasio', 'Target Rasio (%)')],
    },
    'rkat': {
        'label': 'RKAT', 'tabel': 'rkat_bulanan', 'form': 'form-rkat', 'nama': ['pos_anggaran'],
        'kolom': [('pos_anggaran', 'Pos Anggaran'), ('rencana_bulanan', 'Rencana'), ('realisasi', 'Realisasi')],
    },
    'struktur_biaya': {
        'label': 'Struktur Biaya', 'tabel': 'struktur_biaya', 'form': 'form-struktur', 'nama': ['kategori'],
        'kolom': [('kategori', 'Kategori'), ('nominal', 'Nominal')],
    },
    'rasio_perwakilan': {
        'label': 'Rasio Perwakilan', 'tabel': 'rasio_perwakilan', 'form': 'form-rasio',
        'nama': ['perwakilan', 'jenis'],
        'kolom': [('perwakilan', 'Perwakilan'), ('jenis', 'Basis Dana'),
                  ('penghimpunan', 'Penghimpunan'), ('operasional', 'Operasional')],
    },
    'dana_amil': {
        'label': 'Dana Amil', 'tabel': 'dana_amil_perwakilan', 'form': 'form-dana-amil', 'nama': ['perwakilan'],
        'kolom': [('perwakilan', 'Perwakilan'), ('php_hak_amil', 'PHP Hak Amil')],
    },
    'acr': {
        'label': 'ACR', 'tabel': 'acr_bulanan', 'form': 'form-acr', 'nama': ['jenis'],
        'kolom': [('jenis', 'Jenis'), ('penghimpunan', 'Penghimpunan'), ('penyaluran', 'Penyaluran')],
    },
    'sdm': {
        'label': 'SDM', 'tabel': 'sdm_bulanan', 'form': 'form-sdm', 'nama': [],
        'kolom': [('amil', 'Amil'), ('sobat_zakat', 'Sobat Zakat'), ('magang', 'Magang')],
    },
    'kpi': {
        'label': 'Capaian KPI', 'tabel': 'capaian_kpi', 'form': 'form-kpi', 'nama': [],
        'kolom': [('band_0', 'Band 0%'), ('band_1_69', 'Band 1–69%'), ('band_70_89', 'Band 70–89%'),
                  ('band_90_99', 'Band 90–99%'), ('band_100', 'Band 100%'), ('rata_rata_kpi', 'Rata-rata KPI')],
    },
    'er_sosmed': {
        'label': 'ER Sosmed', 'tabel': 'er_sosmed', 'form': 'form-er-sosmed', 'nama': [],
        'kolom': [('target_er', 'Target ER (%)'), ('realisasi_er', 'Realisasi ER (%)')],
    },
}

KELOLA_DP = {
    'penyaluran': {
        'label': 'Penyaluran Program', 'tabel': 'penyaluran_program', 'form': 'form-dp-manual',
        'nama': ['program'],
        'kolom': [('program', 'Program'), ('penerima_manfaat', 'Penerima Manfaat'),
                  ('dana_tersalurkan', 'Dana Tersalurkan')],
    },
    # capaian_mustahik tidak dimasukkan: periodenya berupa teks (mis. "Jan - Ags 2026"), bukan per bulan
}

KELOLA = {'DOD': KELOLA_DOD, 'DP': KELOLA_DP}


def cari_kelola(departemen, jenis):
    """Konfigurasi tabel untuk departemen + jenis data, atau None kalau tidak terdaftar."""
    return KELOLA.get(str(departemen or '').upper(), {}).get(jenis)


def angka_json(rows):
    """Kolom DECIMAL → float, tanggal → teks, supaya rapi di JSON."""
    for r in rows:
        for k, v in r.items():
            if isinstance(v, Decimal):
                r[k] = float(v)
            elif hasattr(v, 'strftime'):
                r[k] = v.strftime('%Y-%m-%d %H:%M:%S')
    return rows


def isi_kosong(cursor, tabel, kolom, tahun, bulan, label, boleh_bulan_lain):
    """Kolom wajib (NOT NULL) yang dikosongkan di upload: pakai nilai lama bulan itu.
    Kalau bulan itu belum ada dan boleh_bulan_lain=True, pakai nilai bulan terakhir di tahun yang sama."""
    cursor.execute(f'SELECT {kolom} FROM {tabel} WHERE tahun = %s AND bulan = %s', (tahun, bulan))
    r = cursor.fetchone()
    if r is None and boleh_bulan_lain:
        cursor.execute(f'SELECT {kolom} FROM {tabel} WHERE tahun = %s ORDER BY bulan DESC LIMIT 1', (tahun,))
        r = cursor.fetchone()
    if r is None:
        raise ValueError(f'{label} {BULAN[int(bulan)]} {tahun} wajib diisi (belum ada nilai sebelumnya).')
    return r[0]


def register_admin(app):

    # ── Semua URL /admin wajib login (kecuali halaman login) ──
    @app.before_request
    def wajib_login_admin():
        path = request.path
        if not path.startswith('/admin') or path == '/admin/login':
            return None
        if session.get('admin_id'):
            return None
        if path.startswith('/admin/api/'):
            return jsonify({'ok': False, 'error': 'Sesi login habis, silakan login ulang.'}), 401
        return redirect(url_for('admin_login', next=path))

    # ── Login / logout ────────────────────────────────────────
    @app.route('/admin/login', methods=['GET', 'POST'])
    def admin_login():
        if session.get('admin_id'):
            return redirect(url_for('admin_page'))
        error = None
        if request.method == 'POST':
            username = request.form.get('username', '').strip().lower()
            password = request.form.get('password', '')
            conn = get_connection()
            try:
                cursor = conn.cursor(dictionary=True)
                cursor.execute(
                    'SELECT id, username, nama, password_hash FROM admin_users '
                    'WHERE username = %s AND aktif = 1',
                    (username,)
                )
                user = cursor.fetchone()
                if user and check_password_hash(user['password_hash'], password):
                    cursor.execute('UPDATE admin_users SET last_login = NOW() WHERE id = %s', (user['id'],))
                    conn.commit()
                else:
                    user = None
                cursor.close()
            finally:
                conn.close()

            if user:
                session.clear()
                session.permanent = True
                session['admin_id'] = user['id']
                session['admin_username'] = user['username']
                session['admin_nama'] = user['nama']
                tujuan = request.args.get('next', '')
                return redirect(tujuan if tujuan.startswith('/admin') else url_for('admin_page'))
            error = 'Username atau password salah.'
        return render_template('admin_login.html', error=error)

    @app.route('/admin/logout')
    def admin_logout():
        session.clear()
        return redirect(url_for('admin_login'))

    # ── Halaman admin ─────────────────────────────────────────
    @app.route('/admin')
    def admin_page():
        return render_template('admin.html', admin_nama=session.get('admin_nama'))

    # ── Riwayat aktivitas ─────────────────────────────────────
    @app.route('/admin/api/riwayat')
    def api_riwayat():
        departemen = request.args.get('departemen', 'DOD').upper()
        if departemen not in ('DOD', 'DP'):
            return jsonify({'ok': False, 'error': 'Departemen tidak dikenal.'}), 400
        limit = min(max(request.args.get('limit', default=10, type=int), 1), 50)
        offset = max(request.args.get('offset', default=0, type=int), 0)
        conn = get_connection()
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                'SELECT waktu, pengguna, sumber, aksi, jenis_data, periode, jumlah_baris, keterangan '
                'FROM log_aktivitas WHERE departemen = %s ORDER BY id DESC LIMIT %s OFFSET %s',
                (departemen, limit + 1, offset)
            )
            rows = cursor.fetchall()
            cursor.close()
        finally:
            conn.close()
        angka_json(rows)
        return jsonify({'ok': True, 'items': rows[:limit], 'ada_lagi': len(rows) > limit})

    # ── Data Tersimpan: daftar per bulan, rincian, hapus ──────
    @app.route('/admin/api/kelola/jenis')
    def api_kelola_jenis():
        daftar = KELOLA.get(request.args.get('departemen', 'DOD').upper(), {})
        return jsonify({'ok': True, 'items': [
            {'key': k, 'label': c['label'], 'form': c['form'], 'nama': c['nama'],
             'kolom': [{'nama': n, 'label': l} for n, l in c['kolom']]}
            for k, c in daftar.items()
        ]})

    @app.route('/admin/api/kelola/ringkasan')
    def api_kelola_ringkasan():
        cfg = cari_kelola(request.args.get('departemen', 'DOD'), request.args.get('jenis'))
        if not cfg:
            return jsonify({'ok': False, 'error': 'Jenis data tidak dikenal.'}), 400
        tabel = cfg['tabel']
        tahun = request.args.get('tahun', type=int)
        conn = get_connection()
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(f'SELECT DISTINCT tahun FROM {tabel} ORDER BY tahun DESC')
            tahun_ada = [int(r['tahun']) for r in cursor.fetchall()]
            if tahun not in tahun_ada:
                tahun = tahun_ada[0] if tahun_ada else None
            cursor.execute(
                f'SELECT bulan, COUNT(*) AS jumlah, MAX(updated_at) AS diubah FROM {tabel} '
                'WHERE tahun = %s GROUP BY bulan ORDER BY bulan',
                (tahun,)
            )
            rows = angka_json(cursor.fetchall())
            cursor.close()
        finally:
            conn.close()
        return jsonify({'ok': True, 'tahun': tahun, 'tahun_tersedia': tahun_ada, 'items': rows})

    @app.route('/admin/api/kelola/detail')
    def api_kelola_detail():
        cfg = cari_kelola(request.args.get('departemen', 'DOD'), request.args.get('jenis'))
        tahun = request.args.get('tahun', type=int)
        bulan = request.args.get('bulan', type=int)
        if not cfg or tahun is None or bulan is None:
            return jsonify({'ok': False, 'error': 'Parameter tidak lengkap.'}), 400
        kolom = ', '.join(n for n, _ in cfg['kolom'])
        conn = get_connection()
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                f'SELECT id, tahun, bulan, {kolom} FROM {cfg["tabel"]} '
                'WHERE tahun = %s AND bulan = %s ORDER BY id',
                (tahun, bulan)
            )
            rows = angka_json(cursor.fetchall())
            cursor.close()
        finally:
            conn.close()
        return jsonify({'ok': True, 'items': rows})

    @app.route('/admin/api/kelola/periode-ada')
    def api_kelola_periode_ada():
        """Bulan yang sudah ada per jenis data (untuk label Baru / Menimpa di preview upload)."""
        daftar = KELOLA.get(request.args.get('departemen', 'DOD').upper(), {})
        hasil = {}
        conn = get_connection()
        try:
            cursor = conn.cursor(dictionary=True)
            for key, cfg in daftar.items():
                cursor.execute(f'SELECT DISTINCT tahun, bulan FROM {cfg["tabel"]}')
                hasil[key] = [f'{int(r["tahun"])}-{int(r["bulan"])}' for r in cursor.fetchall()]
            cursor.close()
        finally:
            conn.close()
        return jsonify({'ok': True, 'items': hasil})

    @app.route('/admin/api/kelola/ekspor')
    def api_kelola_ekspor():
        """Semua data per jenis dalam format kolom database (untuk diunduh sebagai Excel)."""
        daftar = KELOLA.get(request.args.get('departemen', 'DOD').upper(), {})
        hasil = {}
        conn = get_connection()
        try:
            cursor = conn.cursor(dictionary=True)
            for key, cfg in daftar.items():
                kolom = ', '.join(n for n, _ in cfg['kolom'])
                cursor.execute(f'SELECT tahun, bulan, {kolom} FROM {cfg["tabel"]} ORDER BY tahun, bulan, id')
                hasil[key] = angka_json(cursor.fetchall())
            cursor.close()
        finally:
            conn.close()
        return jsonify({'ok': True, 'items': hasil})

    @app.route('/admin/api/kelola/hapus', methods=['POST'])
    def api_kelola_hapus():
        data = request.get_json(force=True) or {}
        departemen = str(data.get('departemen', 'DOD')).upper()
        cfg = cari_kelola(departemen, data.get('jenis'))
        try:
            tahun, bulan = int(data['tahun']), int(data['bulan'])
            id_baris = int(data['id']) if data.get('id') else None
        except (KeyError, TypeError, ValueError):
            return jsonify({'ok': False, 'error': 'Parameter tidak lengkap.'}), 400
        if not cfg:
            return jsonify({'ok': False, 'error': 'Jenis data tidak dikenal.'}), 400

        tabel = cfg['tabel']
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            keterangan = None
            if id_baris:
                # hapus satu baris (mis. satu perwakilan) di bulan itu
                if cfg['nama']:
                    cursor.execute(
                        f'SELECT {", ".join(cfg["nama"])} FROM {tabel} WHERE id = %s', (id_baris,)
                    )
                    r = cursor.fetchone()
                    if r:
                        keterangan = ' · '.join(str(r[k]) for k in cfg['nama'])
                cursor.execute(
                    f'DELETE FROM {tabel} WHERE id = %s AND tahun = %s AND bulan = %s',
                    (id_baris, tahun, bulan)
                )
            else:
                # hapus semua baris bulan itu
                cursor.execute(f'DELETE FROM {tabel} WHERE tahun = %s AND bulan = %s', (tahun, bulan))
            terhapus = cursor.rowcount

            if terhapus > 0:
                catat_log(cursor, departemen, 'manual', 'hapus', cfg['label'],
                          f'{BULAN[bulan]} {tahun}', terhapus, keterangan)
            conn.commit()
            return jsonify({'ok': True, 'terhapus': terhapus})
        except Exception as e:
            conn.rollback()
            return jsonify({'ok': False, 'error': str(e)}), 500
        finally:
            cursor.close()
            conn.close()


    # ══════════════════════════════════════════════════════════
    #  UPLOAD DP  — penyaluran_program + capaian_mustahik
    # ══════════════════════════════════════════════════════════

    @app.route('/admin/api/upload-dp', methods=['POST'])
    def api_upload_dp():
        data = request.get_json(force=True)
        meta = data.pop('_meta', None) or {}            # info sumber dari browser (excel/manual + nama file)
        jenis_data, periode = ringkasan_payload(data, LABEL_DP)
        conn = get_connection()
        cursor = conn.cursor()
        inserted = 0
        try:
            # Penyaluran program
            for row in data.get('penyaluran', []):
                cursor.execute(
                    '''INSERT INTO penyaluran_program
                           (tahun, bulan, program, penerima_manfaat, dana_tersalurkan)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           penerima_manfaat = VALUES(penerima_manfaat),
                           dana_tersalurkan = VALUES(dana_tersalurkan)''',
                    (row.get('tahun', 2026), row['bulan'], row['program'],
                     row.get('penerima_manfaat', 0), row.get('dana_tersalurkan'))
                )
                inserted += 1

            # Capaian mustahik
            for row in data.get('mustahik', []):
                cursor.execute(
                    '''INSERT INTO capaian_mustahik
                           (tahun, periode, kategori, target, capaian)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           target  = VALUES(target),
                           capaian = VALUES(capaian)''',
                    (row.get('tahun', 2026), row.get('periode', ''),
                     row['kategori'], row.get('target', 0), row.get('capaian', 0))
                )
                inserted += 1

            # ── Catat ke riwayat (ikut batal kalau penyimpanan gagal) ──
            if inserted > 0:
                catat_log(cursor, 'DP',
                          'excel' if meta.get('sumber') == 'excel' else 'manual',
                          'simpan', jenis_data, periode, inserted, meta.get('file'))

            conn.commit()
            return jsonify({'ok': True, 'inserted': inserted})

        except Exception as e:
            conn.rollback()
            return jsonify({'ok': False, 'error': str(e)}), 500
        finally:
            cursor.close()
            conn.close()

    # ══════════════════════════════════════════════════════════
    #  UPLOAD DOD  — keuangan, struktur_biaya, rkat, rasio,
    #                dana_amil, acr, sdm, kpi
    # ══════════════════════════════════════════════════════════

    @app.route('/admin/api/upload-dod', methods=['POST'])
    def api_upload_dod():
        data = request.get_json(force=True)
        meta = data.pop('_meta', None) or {}            # info sumber dari browser (excel/manual + nama file)
        jenis_data, periode = ringkasan_payload(data, LABEL_DOD)
        conn = get_connection()
        cursor = conn.cursor()
        total = 0
        try:
            # ── Keuangan bulanan ──────────────────────────────
            for row in data.get('keuangan', []):
                if row.get('target_rasio') in (None, ''):
                    row['target_rasio'] = isi_kosong(cursor, 'keuangan_bulanan', 'target_rasio',
                                                     row.get('tahun', 2026), row['bulan'],
                                                     'Target rasio', True)
                cursor.execute(
                    '''INSERT INTO keuangan_bulanan
                           (tahun, bulan, penghimpunan, operasional, target_rasio)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           penghimpunan = VALUES(penghimpunan),
                           operasional  = VALUES(operasional),
                           target_rasio = VALUES(target_rasio)''',
                    (row.get('tahun', 2026), row['bulan'],
                     row.get('penghimpunan', 0), row.get('operasional', 0),
                     row.get('target_rasio'))
                )
                total += 1

            # ── Struktur biaya ────────────────────────────────
            for row in data.get('struktur_biaya', []):
                bulan = row['bulan']
                tahun = row.get('tahun', 2026)
                for key, val in row.items():
                    if key in ('bulan', 'tahun'):
                        continue
                    cursor.execute(
                        '''INSERT INTO struktur_biaya
                               (tahun, bulan, kategori, nominal)
                           VALUES (%s, %s, %s, %s)
                           ON DUPLICATE KEY UPDATE
                               nominal = VALUES(nominal)''',
                        (tahun, bulan, key, val or 0)
                    )
                    total += 1

            # ── RKAT bulanan ──────────────────────────────────
            for row in data.get('rkat', []):
                cursor.execute(
                    '''INSERT INTO rkat_bulanan
                           (tahun, bulan, pos_anggaran, rencana_bulanan, realisasi)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           rencana_bulanan = VALUES(rencana_bulanan),
                           realisasi       = VALUES(realisasi)''',
                    (row.get('tahun', 2026), row['bulan'],
                     row['pos_anggaran'], row.get('rencana_bulanan', 0),
                     row.get('realisasi', 0))
                )
                total += 1

            # ── Rasio perwakilan ──────────────────────────────
            for jenis_key in ('rasio_perwakilan_semua', 'rasio_perwakilan_infak'):
                jenis_val = 'semua_dana' if 'semua' in jenis_key else 'tidak_terikat'
                for row in data.get(jenis_key, []):
                    cursor.execute(
                        '''INSERT INTO rasio_perwakilan
                               (tahun, bulan, jenis, perwakilan, penghimpunan, operasional)
                           VALUES (%s, %s, %s, %s, %s, %s)
                           ON DUPLICATE KEY UPDATE
                               penghimpunan = VALUES(penghimpunan),
                               operasional  = VALUES(operasional)''',
                        (row.get('tahun', 2026), row['bulan'], jenis_val,
                         row.get('perwakilan', ''), row.get('penghimpunan', 0),
                         row.get('operasional', 0))
                    )
                    total += 1

            # ── Dana amil ─────────────────────────────────────
            for row in data.get('dana_amil', []):
                cursor.execute(
                    '''INSERT INTO dana_amil_perwakilan
                           (tahun, bulan, perwakilan, php_hak_amil, penyaluran_hak_amil)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           php_hak_amil        = VALUES(php_hak_amil),
                           penyaluran_hak_amil = VALUES(penyaluran_hak_amil)''',
                    (row.get('tahun', 2026), row['bulan'],
                     row.get('perwakilan', ''), row.get('php_hak_amil', 0),
                     row.get('penyaluran_hak_amil', 0))
                )
                total += 1

            # ── ACR bulanan ───────────────────────────────────
            for jenis_key in ('acr_zakat', 'acr_umum'):
                jenis_val = 'zakat' if 'zakat' in jenis_key else 'umum'
                for row in data.get(jenis_key, []):
                    cursor.execute(
                        '''INSERT INTO acr_bulanan
                               (tahun, bulan, jenis, penghimpunan, penyaluran)
                           VALUES (%s, %s, %s, %s, %s)
                           ON DUPLICATE KEY UPDATE
                               penghimpunan = VALUES(penghimpunan),
                               penyaluran   = VALUES(penyaluran)''',
                        (row.get('tahun', 2026), row['bulan'], jenis_val,
                         row.get('penghimpunan', 0), row.get('penyaluran', 0))
                    )
                    total += 1

            # ── SDM bulanan ───────────────────────────────────
            for row in data.get('sdm', []):
                cursor.execute(
                    '''INSERT INTO sdm_bulanan
                           (tahun, bulan, amil, sobat_zakat, magang)
                       VALUES (%s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           amil        = VALUES(amil),
                           sobat_zakat = VALUES(sobat_zakat),
                           magang      = VALUES(magang)''',
                    (row.get('tahun', 2026), row['bulan'],
                     row.get('amil', 0), row.get('sobat_zakat', 0),
                     row.get('magang', 0))
                )
                total += 1

            # ── Capaian KPI ───────────────────────────────────
            for row in data.get('kpi', []):
                if row.get('rata_rata_kpi') in (None, ''):
                    row['rata_rata_kpi'] = isi_kosong(cursor, 'capaian_kpi', 'rata_rata_kpi',
                                                      row.get('tahun', 2026), row['bulan'],
                                                      'Rata-rata KPI', False)
                cursor.execute(
                    '''INSERT INTO capaian_kpi
                           (tahun, bulan, band_0, band_1_69, band_70_89, band_90_99, band_100, rata_rata_kpi)
                       VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           band_0      = VALUES(band_0),
                           band_1_69   = VALUES(band_1_69),
                           band_70_89  = VALUES(band_70_89),
                           band_90_99  = VALUES(band_90_99),
                           band_100    = VALUES(band_100),
                           rata_rata_kpi = VALUES(rata_rata_kpi)''',
                    (row.get('tahun', 2026), row['bulan'],
                     row.get('band_0', 0), row.get('band_1_69', 0),
                     row.get('band_70_89', 0), row.get('band_90_99', 0),
                     row.get('band_100', 0), row.get('rata_rata_kpi'))
                )
                total += 1

            # ── ER Sosmed ─────────────────────────────────────
            for row in data.get('er_sosmed', []):
                cursor.execute(
                    '''INSERT INTO er_sosmed
                           (tahun, bulan, target_er, realisasi_er)
                       VALUES (%s, %s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           target_er    = VALUES(target_er),
                           realisasi_er = VALUES(realisasi_er),
                           is_dummy     = 0''',
                    (row.get('tahun', 2026), row['bulan'],
                     row.get('target_er', 0), row.get('realisasi_er', 0))
                )
                total += 1

            # ── SOP Library ───────────────────────────────────
            for row in data.get('sop_library', []):
                cursor.execute(
                    '''INSERT INTO sop_library
                           (tahun, departemen, jumlah)
                       VALUES (%s, %s, %s)
                       ON DUPLICATE KEY UPDATE
                           jumlah = VALUES(jumlah)''',
                    (row.get('tahun', 2026), row['departemen'],
                     row.get('jumlah', 0))
                )
                total += 1

            # ── Catat ke riwayat (ikut batal kalau penyimpanan gagal) ──
            if total > 0:
                catat_log(cursor, 'DOD',
                          'excel' if meta.get('sumber') == 'excel' else 'manual',
                          'simpan', jenis_data, periode, total, meta.get('file'))

            conn.commit()
            return jsonify({'ok': True, 'total': total})

        except Exception as e:
            conn.rollback()
            return jsonify({'ok': False, 'error': str(e)}), 500
        finally:
            cursor.close()
            conn.close()