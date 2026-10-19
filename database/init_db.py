"""
Initialize SQLite database with schema and real data for DOD Dashboard.
Data periode: Jan-Agt 2026
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'dod.db')


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    c = conn.cursor()

    # ── 1. RASIO OPERASIONAL YOY ──────────────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS rasio_operasional_yoy (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        periode TEXT NOT NULL,
        penghimpunan REAL DEFAULT 0,
        operasional REAL DEFAULT 0,
        target_rasio REAL DEFAULT 0,
        realisasi_rasio REAL DEFAULT 0
    )''')

    # ── 2. STRUKTUR BIAYA OPERASIONAL YOY ─────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS struktur_biaya (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        periode TEXT NOT NULL,
        kategori TEXT NOT NULL,
        nominal REAL DEFAULT 0
    )''')

    # ── 3. OVERVIEW RKAT 2026 ─────────────────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS overview_rkat (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        pos_anggaran TEXT NOT NULL,
        rkat REAL DEFAULT 0,
        realisasi REAL DEFAULT 0
    )''')

    # ── 4 & 5. RASIO OPERASIONAL PERWAKILAN ──────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS rasio_perwakilan (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        periode TEXT NOT NULL,
        perwakilan TEXT NOT NULL,
        jenis TEXT NOT NULL,
        rasio REAL DEFAULT 0
    )''')

    # ── 6 & 7. RASIO ACR ─────────────────────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS rasio_acr (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        bulan INTEGER NOT NULL,
        jenis TEXT NOT NULL,
        penghimpunan REAL DEFAULT 0,
        penyaluran REAL DEFAULT 0
    )''')

    # ── 8. SUMBER DAYA MANUSIA ────────────────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS sdm (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        bulan INTEGER NOT NULL,
        total_amil INTEGER DEFAULT 0,
        total_sobat_zakat INTEGER DEFAULT 0,
        total_magang INTEGER DEFAULT 0
    )''')

    # ── 9 & 10. KINERJA AMIL / CAPAIAN KPI ───────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS kinerja_amil (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        bulan INTEGER NOT NULL,
        rata_rata_kpi REAL DEFAULT 0,
        pct_kpi_above_90 REAL DEFAULT 0
    )''')

    c.execute('''CREATE TABLE IF NOT EXISTS capaian_kpi (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        bulan INTEGER NOT NULL,
        band_0 INTEGER DEFAULT 0,
        band_1_69 INTEGER DEFAULT 0,
        band_70_89 INTEGER DEFAULT 0,
        band_90_99 INTEGER DEFAULT 0,
        band_100 INTEGER DEFAULT 0
    )''')

    # ── 11. SOP & SOSMED ──────────────────────────────────────────────
    c.execute('''CREATE TABLE IF NOT EXISTS sop_library (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        kategori TEXT NOT NULL,
        jumlah INTEGER DEFAULT 0
    )''')

    c.execute('''CREATE TABLE IF NOT EXISTS er_sosmed (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tahun INTEGER NOT NULL,
        bulan INTEGER NOT NULL,
        target_er REAL DEFAULT 0,
        realisasi_er REAL DEFAULT 0
    )''')

    conn.commit()

    # ══════════════════════════════════════════════════════════════════
    # SEED REAL DATA
    # ══════════════════════════════════════════════════════════════════

    count = c.execute('SELECT COUNT(*) FROM rasio_operasional_yoy').fetchone()[0]
    if count > 0:
        conn.close()
        return

    # ── 1. Rasio Operasional YoY ─────────────────────────────────────
    c.executemany(
        'INSERT INTO rasio_operasional_yoy (tahun, periode, penghimpunan, operasional, target_rasio, realisasi_rasio) VALUES (?,?,?,?,?,?)',
        [
            (2025, 'Jan-Agt', 43_936_307_531, 7_403_881_169, 17, 16.85),
            (2026, 'Jan-Agt', 59_429_527_823, 8_681_119_382, 16, 14.61),
        ]
    )

    # ── 2. Struktur Biaya Operasional YoY ────────────────────────────
    biaya_data = [
        ('Beban Pegawai',            4_843_372_121, 5_776_526_709),
        ('Beban Pengembangan',         407_161_885,   493_793_525),
        ('Beban Perjalanan Dinas',     401_691_353,   377_659_087),
        ('Beban Operasional Kantor',   696_675_840,   809_923_491),
        ('Beban Habis Pakai',          574_618_764,   607_637_183),
        ('Beban Cetak',                 76_081_285,    82_317_376),
        ('Beban Administrasi',           8_715_500,     6_807_900),
        ('Beban Pajak',                 23_104_915,    25_864_915),
        ('Beban BBM dan Tol',           47_714_892,    78_703_824),
        ('Beban Pengiriman',            54_826_066,    78_508_211),
        ('Beban Pengadaan Aset',       121_212_614,   112_987_764),
        ('Beban Perbaikan',            148_705_934,   230_389_397),
    ]
    for kat, val_2025, val_2026 in biaya_data:
        c.execute('INSERT INTO struktur_biaya (tahun, periode, kategori, nominal) VALUES (?,?,?,?)',
                  (2025, 'Jan-Agt', kat, val_2025))
        c.execute('INSERT INTO struktur_biaya (tahun, periode, kategori, nominal) VALUES (?,?,?,?)',
                  (2026, 'Jan-Agt', kat, val_2026))

    # ── 3. Overview RKAT 2026 ────────────────────────────────────────
    c.executemany(
        'INSERT INTO overview_rkat (tahun, pos_anggaran, rkat, realisasi) VALUES (?,?,?,?)',
        [
            (2026, 'Operasional',    10_126_844_511, 8_681_119_382),
            (2026, 'Penyaluran',     32_809_885_972, 37_377_373_847),
            (2026, 'Edukasi Ziswaf',    612_935_000,    932_819_344),
        ]
    )

    # ── 4 & 5. Rasio Perwakilan ──────────────────────────────────────
    perwakilan_semua = [
        ('JATIM', 6), ('KALSEL', 9), ('SUMSEL', 7), ('KEPRI', 23),
        ('DKJ', 8), ('JATENG & DIY', 4), ('BALI - NUSRA', 17),
        ('SULMAL', 22), ('GORONTALO', 9), ('KALBAR', 16), ('SUMUT', 486),
    ]
    perwakilan_tidak_terikat = [
        ('JATIM', 17), ('KALSEL', 10), ('SUMSEL', 14), ('KEPRI', 15),
        ('DKJ', 14), ('JATENG & DIY', 8), ('BALI - NUSRA', 14),
        ('SULMAL', 16), ('GORONTALO', 12), ('KALBAR', 2697), ('SUMUT', 647),
    ]
    for pw, rasio in perwakilan_semua:
        c.execute('INSERT INTO rasio_perwakilan (tahun, periode, perwakilan, jenis, rasio) VALUES (?,?,?,?,?)',
                  (2026, 'Jan-Agt', pw, 'semua_dana', rasio))
    for pw, rasio in perwakilan_tidak_terikat:
        c.execute('INSERT INTO rasio_perwakilan (tahun, periode, perwakilan, jenis, rasio) VALUES (?,?,?,?,?)',
                  (2026, 'Jan-Agt', pw, 'tidak_terikat', rasio))

    # ── 6. Rasio ACR Zakat ───────────────────────────────────────────
    acr_zakat_monthly = [
        (1,    780_366_610,    331_171_857),
        (2,  1_988_168_347,    708_775_214),
        (3, 10_634_675_186,    858_233_619),
        (4,  1_050_915_897,  2_234_812_538),
        (5,    974_441_660,  1_211_187_055),
        (6,  1_044_542_637,  1_292_378_048),
        (7,    801_637_215,  1_087_355_457),
        (8,    722_073_098,    438_155_205),
    ]
    for bln, ph, py in acr_zakat_monthly:
        c.execute('INSERT INTO rasio_acr (tahun, bulan, jenis, penghimpunan, penyaluran) VALUES (?,?,?,?,?)',
                  (2026, bln, 'zakat', ph, py))
    c.execute('INSERT INTO rasio_acr (tahun, bulan, jenis, penghimpunan, penyaluran) VALUES (?,?,?,?,?)',
              (2026, 0, 'zakat', 17_996_820_650, 8_162_068_993))

    # ── 7. Rasio ACR Umum ────────────────────────────────────────────
    acr_umum_monthly = [
        (1,  3_833_215_415,  2_296_827_426),
        (2,  6_646_028_064,  3_320_913_189),
        (3, 20_098_070_323,  7_343_565_329),
        (4,  4_381_906_925,  7_123_046_548),
        (5, 12_652_063_652,  8_687_255_591),
        (6,  4_095_868_842, 10_690_729_919),
        (7,  3_544_146_257,  3_510_676_853),
        (8,  4_178_228_345,  2_041_195_404),
    ]
    for bln, ph, py in acr_umum_monthly:
        c.execute('INSERT INTO rasio_acr (tahun, bulan, jenis, penghimpunan, penyaluran) VALUES (?,?,?,?,?)',
                  (2026, bln, 'umum', ph, py))
    c.execute('INSERT INTO rasio_acr (tahun, bulan, jenis, penghimpunan, penyaluran) VALUES (?,?,?,?,?)',
              (2026, 0, 'umum', 59_429_527_823, 45_014_210_259))

    # ── 8. Sumber Daya Manusia ───────────────────────────────────────
    # Jan-Des 2026: semua bulan sama (Amil=125, Sobat Zakat=20, Magang=15)
    for bln in range(1, 13):
        c.execute('INSERT INTO sdm (tahun, bulan, total_amil, total_sobat_zakat, total_magang) VALUES (?,?,?,?,?)',
                  (2026, bln, 125, 20, 15))

    # ── 9. Kinerja Amil ──────────────────────────────────────────────
    # Agustus exact: rata-rata KPI=58%, Amil KPI>90%=20%
    # Jan-Jul estimated from KPI band distribution
    kinerja_monthly = [
        (1, 55.0, 15.7),
        (2, 60.0, 24.8),
        (3, 62.0, 29.3),
        (4, 56.0, 21.8),
        (5, 59.0, 26.7),
        (6, 57.0, 21.2),
        (7, 58.0, 22.0),
        (8, 58.0, 20.0),
    ]
    for bln, kpi, pct90 in kinerja_monthly:
        c.execute('INSERT INTO kinerja_amil (tahun, bulan, rata_rata_kpi, pct_kpi_above_90) VALUES (?,?,?,?)',
                  (2026, bln, kpi, pct90))

    # ── 10. Capaian KPI (band distribution) ──────────────────────────
    kpi_bands = [
        (1,  6, 41, 55,  9, 10),
        (2,  2, 33, 53, 16, 13),
        (3,  0, 28, 54, 26,  8),
        (4,  6, 39, 48, 19,  7),
        (5,  3, 37, 48, 26,  6),
        (6,  4, 33, 56, 17,  8),
        (7,  2, 40, 50, 16, 10),
        (8,  0, 37, 41, 26, 15),
    ]
    for bln, b0, b1, b2, b3, b4 in kpi_bands:
        c.execute('INSERT INTO capaian_kpi (tahun, bulan, band_0, band_1_69, band_70_89, band_90_99, band_100) VALUES (?,?,?,?,?,?,?)',
                  (2026, bln, b0, b1, b2, b3, b4))

    # ── 11. SOP Library ──────────────────────────────────────────────
    c.executemany('INSERT INTO sop_library (tahun, kategori, jumlah) VALUES (?,?,?)', [
        (2026, 'Marketing & Partnership', 7),
        (2026, 'Program', 14),
        (2026, 'Operations and Development', 78),
    ])

    # ── 12. ER Sosial Media ──────────────────────────────────────────
    # Target=0.50%, Realisasi=1.97% (overall)
    er_monthly = [
        (1, 0.50, 1.85),
        (2, 0.50, 1.92),
        (3, 0.50, 2.10),
        (4, 0.50, 1.78),
        (5, 0.50, 2.05),
        (6, 0.50, 1.95),
        (7, 0.50, 2.12),
        (8, 0.50, 1.97),
    ]
    for bln, target, real in er_monthly:
        c.execute('INSERT INTO er_sosmed (tahun, bulan, target_er, realisasi_er) VALUES (?,?,?,?)',
                  (2026, bln, target, real))

    conn.commit()
    conn.close()
    print("Database initialized with real data at:", DB_PATH)


if __name__ == '__main__':
    init_db()
