# Dashboard Tata Kelola LMI (DOD & DP)

Panduan singkat cara membuka dan menggunakan Dashboard DOD, Dashboard DP, dan menu Admin.

---

## 1. Membuka Dashboard

### Pertama kali (cukup sekali)

1. Pasang library Python. Buka terminal di folder `dashboard-dod`, lalu jalankan:
   ```bash
   pip install -r requirements.txt
   ```
2. Pastikan database `dod_dp_database` sudah ada di MariaDB.
3. Salin `database/db_config.example.py` menjadi `database/db_config.py`, lalu isi password MariaDB jika ada.

### Setiap kali ingin membuka dashboard

1. Buka **XAMPP Control Panel**, lalu klik **Start** pada **MySQL**.
2. Di terminal folder `dashboard-dod`, jalankan:
   ```bash
   python app.py
   ```
3. Tunggu sampai muncul `Running on http://127.0.0.1:5000`.
4. Buka browser:

   | Halaman | Alamat |
   |---|---|
   | Dashboard DOD | http://localhost:5000/ |
   | Dashboard DP | http://localhost:5000/penyaluran |
   | Admin | http://localhost:5000/admin |

5. Untuk mematikan, tekan `Ctrl + C` di terminal.

---

## 2. Menggunakan Dashboard DOD

### Memilih periode

Di bagian atas halaman:

1. **Tahun** — pilih tahun data.
2. **Rentang bulan** — pilih bulan awal dan akhir.
3. **Bandingkan** — pilih tahun pembanding untuk melihat perbandingan dengan tahun lalu. Pilih *Tanpa perbandingan* untuk menyembunyikannya.

Semua grafik dan angka otomatis menyesuaikan.

### Submenu (sidebar kiri)

| Submenu | Isi |
|---|---|
| **Keuangan** | Penghimpunan, operasional, rasio operasional, RKAT, dan struktur biaya |
| **Perwakilan** | Rasio operasional per perwakilan (hijau = efisien ≤ 10%, merah = > 10%) dan summary dana amil. Pilih basis dana *Semua Jenis Dana* atau *Tidak Terikat*. |
| **Rasio Penyaluran** | Rasio ACR Zakat dan ACR Umum beserta kriteria efektivitasnya |
| **SDM & Kinerja** | Jumlah amil, sobat zakat, magang, capaian KPI amil, dan engagement rate media sosial |

Arahkan kursor ke grafik untuk melihat angka lengkapnya.

---

## 3. Menggunakan Dashboard DP

Buka http://localhost:5000/penyaluran, atau klik **Dept. Program (DP)** di sidebar.

| Submenu | Isi |
|---|---|
| **Penyaluran Program** | Penerima manfaat dan dana tersalurkan per program per bulan |
| **Ringkasan Target** | Target penyaluran 2026 dan realisasinya |
| **Per Program** | Target dan realisasi per program |
| **Per Perwakilan** | Target dana dan penerima manfaat per perwakilan |
| **Skenario 64 M** | Proyeksi penyaluran bulanan |
| **Pengentasan** | Jumlah jiwa terentaskan per perwakilan |

---

## 4. Menggunakan Menu Admin

### Masuk dan keluar

1. Buka http://localhost:5000/admin.
2. Isi **Username** dan **Password**, lalu klik **Masuk**.
3. Untuk keluar, klik **Keluar** di kanan atas.

Login berlaku 8 jam. Setelah itu Anda perlu login lagi.

### Memilih departemen

Pilih tab **Departemen Program (DP)** atau **Tata Kelola & Keuangan (DOD)**. Setiap tab punya tiga sub-tab:

- **Input Data** — menambah atau memperbarui data.
- **Data Tersimpan** — melihat, mengubah, dan menghapus data.
- **Riwayat** — melihat siapa yang menyimpan atau menghapus data.

### Input data satu per satu

1. Buka sub-tab **Input Data**.
2. Cari kartu **Input Manual** untuk data yang ingin diisi, misalnya *Input Manual — SDM Bulanan*.
3. Isi **Tahun**, **Bulan**, dan angka-angkanya.
4. Klik **Tambah / Update Data**.

Catatan:

- Jika bulan itu sudah ada datanya, data lama akan **diganti**.
- **Target Rasio** dan **Rata-rata KPI** diisi dalam persen. Contoh: isi `16` untuk 16%.
- **Dana Amil** cukup diisi PHP Hak Amil. Penyaluran hak amil dihitung otomatis.

### Upload file Excel (DOD)

1. Buka sub-tab **Input Data**, lalu cari kartu **Upload File Excel**.
2. Klik kotak upload atau seret file Excel ke sana.
3. Periksa preview:
   - **Baru** (hijau) — bulan belum ada di database.
   - **Menimpa** (oranye) — bulan sudah ada dan akan diganti.
   - Baris yang salah ditampilkan di kotak kuning beserta nomor barisnya.
4. Hilangkan centang pada data yang tidak ingin disimpan.
5. Klik **Simpan ke Database**, lalu konfirmasi.

**Format file Excel DOD** bisa berupa:

- **Setiap data di sheet terpisah**, atau
- **Semua data dalam satu sheet**, dipisah satu baris kosong antar data.

Baris pertama setiap data harus berisi judul kolom berikut:

| Data | Judul kolom |
|---|---|
| Keuangan | `tahun, bulan, penghimpunan, operasional, target_rasio` |
| RKAT | `tahun, bulan, pos_anggaran, rencana_bulanan, realisasi` |
| Struktur Biaya | `tahun, bulan, kategori, nominal` |
| Rasio Perwakilan | `tahun, bulan, perwakilan, jenis, penghimpunan, operasional` |
| Dana Amil | `tahun, bulan, perwakilan, php_hak_amil` |
| ACR | `tahun, bulan, jenis, penghimpunan, penyaluran` |
| SDM | `tahun, bulan, amil, sobat_zakat, magang` |
| Capaian KPI | `tahun, bulan, band_0, band_1_69, band_70_89, band_90_99, band_100, rata_rata_kpi` |
| ER Sosmed | `tahun, bulan, target_er, realisasi_er` |

Hal yang perlu diperhatikan:

- **bulan** boleh angka (`1`–`12`) atau nama bulan (`Jan`, `Januari`).
- **jenis** Rasio Perwakilan: `semua_dana` atau `tidak_terikat`. **jenis** ACR: `zakat` atau `umum`.
- Nama **kategori**, **perwakilan**, dan **pos anggaran** harus sama persis dengan yang sudah ada di dashboard (contoh: `Beban Pegawai`, `Jawa Timur`, `Operasional`).

### Upload file Excel (DP)

Gunakan format `DATA_DASHBOARD_DP1.xlsx`: kolom **Program | Metrik | Jan | Feb | ...**, dengan metrik *Penerima Manfaat* dan *Dana Tersalurkan* untuk setiap program.

### Melihat, mengubah, dan menghapus data

1. Buka sub-tab **Data Tersimpan**.
2. Pilih **Jenis Data** dan **Tahun**. Daftar bulan yang ada datanya akan muncul.
3. Pilih tindakan:

   | Tindakan | Caranya |
   |---|---|
   | **Melihat isi** | Klik **Lihat** pada bulan yang dipilih |
   | **Mengubah** | Klik **Lihat** → **Edit** pada baris yang ingin diubah → ubah angkanya di form → klik **Tambah / Update Data** |
   | **Menghapus satu bulan** | Klik **Hapus** pada bulan tersebut → konfirmasi |
   | **Menghapus satu baris** | Klik **Lihat** → **Hapus** pada baris tersebut → konfirmasi |

- Saat mengedit, ubah **angkanya saja**. Jika tahun, bulan, atau nama diganti, data tersimpan sebagai baris baru.
- Data yang dihapus **tidak bisa dikembalikan**.

### Melihat riwayat

1. Buka sub-tab **Riwayat**.
2. Tabel menampilkan 10 aktivitas terakhir: waktu, nama admin, aksi (Simpan/Hapus, Manual/Excel), data, periode, dan jumlah baris.
3. Klik **Muat lebih banyak** untuk melihat aktivitas sebelumnya.

---

## 5. Menambah Admin

1. Di terminal folder `dashboard-dod`, jalankan:
   ```bash
   python buat_admin.py
   ```
2. Isi pertanyaan yang muncul:
   ```
   Username: yasika
   Nama (tampil di riwayat): Yasika Widiyastuti
   Password (tidak tampil saat diketik): ********
   Ulangi password: ********
   Akun "yasika" siap dipakai.
   ```
3. Admin baru bisa langsung login di http://localhost:5000/admin.

Catatan:

- Password minimal 8 karakter. Layar memang tidak menampilkan apa pun saat password diketik.
- **Lupa password:** jalankan `python buat_admin.py` lagi dengan username yang sama. Password lama akan diganti.
- **Menonaktifkan admin:** jalankan di MariaDB:
  ```sql
  UPDATE admin_users SET aktif = 0 WHERE username = 'yasika';
  ```
  Ganti `0` menjadi `1` untuk mengaktifkannya kembali.

---

## 6. Jika Ada Masalah

| Masalah | Solusi |
|---|---|
| Halaman tidak bisa dibuka | Pastikan MySQL di XAMPP sudah **Start** dan `python app.py` masih berjalan |
| `ModuleNotFoundError` | Jalankan `pip install -r requirements.txt` |
| `Can't connect to MySQL server` | Nyalakan MySQL di XAMPP, lalu cek isi `database/db_config.py` |
| Login gagal | Periksa username dan password. Jika lupa, buat ulang dengan `python buat_admin.py` |
| Grafik kosong | Tidak ada data pada periode itu. Ganti filter tahun atau bulan. |
| Upload Excel tidak terbaca | Cek judul kolom di file sesuai tabel di bagian 4 |
| Tampilan belum berubah setelah data diperbarui | Tekan `Ctrl + Shift + R` di browser |
