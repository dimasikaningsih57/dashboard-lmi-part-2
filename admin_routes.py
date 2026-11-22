"""
Admin routes — upload & manual input untuk data DP dan DOD.
Import file ini di app.py: from admin_routes import register_admin
Lalu panggil register_admin(app) sebelum app.run().
"""
from flask import render_template, request, jsonify
from database.db_config import get_connection


def register_admin(app):

    # ── Halaman admin ─────────────────────────────────────────
    @app.route('/admin')
    def admin_page():
        return render_template('admin.html')

    # ══════════════════════════════════════════════════════════
    #  UPLOAD DP  — penyaluran_program + capaian_mustahik
    # ══════════════════════════════════════════════════════════

    @app.route('/admin/api/upload-dp', methods=['POST'])
    def api_upload_dp():
        data = request.get_json(force=True)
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
        conn = get_connection()
        cursor = conn.cursor()
        total = 0
        try:
            # ── Keuangan bulanan ──────────────────────────────
            for row in data.get('keuangan', []):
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
                jenis_val = 'semua_dana' if 'semua' in jenis_key else 'infak'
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

            conn.commit()
            return jsonify({'ok': True, 'total': total})

        except Exception as e:
            conn.rollback()
            return jsonify({'ok': False, 'error': str(e)}), 500
        finally:
            cursor.close()
            conn.close()
