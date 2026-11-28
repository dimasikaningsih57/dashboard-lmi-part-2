/* ══════════════════════════════════════════════════════════════
   Admin Panel — Upload & Manual Input for DP and DOD
   ══════════════════════════════════════════════════════════════ */

const BULAN_NAMA = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];

// Sesi login habis (server membalas 401) → arahkan ke halaman login
const fetchAsli = window.fetch.bind(window);
window.fetch = async (...args) => {
    const res = await fetchAsli(...args);
    if (res.status === 401) {
        setTimeout(() => { window.location.href = '/admin/login?next=/admin'; }, 1500);
    }
    return res;
};

// ── Sidebar toggle (sama seperti dashboard utama) ────────────
function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
    document.querySelector('.sidebar-overlay').classList.toggle('show');
}

// ── Tab switching ─────────────────────────────────────────────
function switchAdminTab(tab, btn) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-dp').style.display = tab === 'dp' ? '' : 'none';
    document.getElementById('tab-dod').style.display = tab === 'dod' ? '' : 'none';
}

// ── Toast notification ────────────────────────────────────────
function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast ' + type + ' show';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 4000);
}

// ── Drag & drop setup ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    setupDropZone('drop-dp', 'file-dp', previewDP);
    setupDropZone('drop-dod', 'file-dod', previewDOD);
});

function setupDropZone(zoneId, inputId, handler) {
    const zone = document.getElementById(zoneId);
    if (!zone) return;
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('dragover');
        const input = document.getElementById(inputId);
        input.files = e.dataTransfer.files;
        handler(input);
    });
}

// ── Format angka ──────────────────────────────────────────────
function fmtNum(v) {
    if (v === null || v === undefined || v === '') return '-';
    const n = Number(v);
    if (isNaN(n)) return v;
    return n.toLocaleString('id-ID');
}

function fmtRp(v) {
    if (v === null || v === undefined || v === '') return '-';
    const n = Number(v);
    if (isNaN(n)) return v;
    return 'Rp ' + n.toLocaleString('id-ID');
}

// ══════════════════════════════════════════════════════════════
//  DP: Departemen Program
// ══════════════════════════════════════════════════════════════

let dpData = null; // parsed excel data

function previewDP(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const wb = XLSX.read(e.target.result, { type: 'array' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });

            // Parse: format DATA_DASHBOARD_DP1.xlsx
            // Row 0: title
            // Row 1: Program, metric, Jan, Feb, Mar, ...
            // Data rows: program name or null, metric type, values...
            dpData = parseDP(rows);

            if (dpData.penyaluran.length === 0) {
                showToast('Tidak ada data penyaluran yang terdeteksi di file ini', 'error');
                return;
            }

            // Build preview table
            const table = document.getElementById('table-dp-preview');
            let html = '<thead><tr><th>Program</th><th>Bulan</th><th>Penerima Manfaat</th><th>Dana Tersalurkan</th></tr></thead><tbody>';
            dpData.penyaluran.forEach(r => {
                html += `<tr><td>${r.program}</td><td>${BULAN_NAMA[r.bulan]}</td><td>${fmtNum(r.penerima_manfaat)}</td><td>${fmtRp(r.dana_tersalurkan)}</td></tr>`;
            });
            html += '</tbody>';
            table.innerHTML = html;

            if (dpData.mustahik.length > 0) {
                html = '<br><h4 style="margin:8px 0">Capaian Mustahik:</h4><table><thead><tr><th>Kategori</th><th>Periode</th><th>Target</th><th>Capaian</th></tr></thead><tbody>';
                dpData.mustahik.forEach(r => {
                    html += `<tr><td>${r.kategori}</td><td>${r.periode}</td><td>${fmtNum(r.target)}</td><td>${fmtNum(r.capaian)}</td></tr>`;
                });
                html += '</tbody></table>';
                table.insertAdjacentHTML('afterend', html);
            }

            document.getElementById('preview-dp').style.display = '';
            showToast(`${dpData.penyaluran.length} baris data penyaluran terdeteksi`, 'info');
        } catch (err) {
            showToast('Gagal membaca file: ' + err.message, 'error');
        }
    };
    reader.readAsArrayBuffer(file);
}

function parseDP(rows) {
    const penyaluran = [];
    const mustahik = [];

    // Detect bulan columns from header row (row index 1)
    const headerRow = rows[1] || [];
    const bulanMap = {};
    const bulanNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
    headerRow.forEach((cell, idx) => {
        if (cell) {
            const name = String(cell).trim();
            const bi = bulanNames.indexOf(name);
            if (bi >= 0) bulanMap[idx] = bi + 1;
        }
    });

    // Parse penyaluran rows
    let currentProgram = null;
    for (let i = 2; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.every(c => c === null || c === undefined)) continue;

        const col0 = row[0] ? String(row[0]).trim() : null;
        const col1 = row[1] ? String(row[1]).trim() : null;

        // Check for mustahik section markers
        if (col0 && (col0.includes('TERENTASKAN') || col0.includes('MUNFIQ') || col0.includes('MUZAKKI'))) {
            let kategori = 'terentaskan';
            if (col0.includes('MUNFIQ')) kategori = 'munfiq';
            if (col0.includes('MUZAKKI')) kategori = 'muzakki';

            // Next rows have: header, then data
            if (i + 2 < rows.length) {
                const dataRow = rows[i + 2];
                if (dataRow) {
                    mustahik.push({
                        kategori: kategori,
                        periode: dataRow[0] ? String(dataRow[0]).trim() : '',
                        target: dataRow[1],
                        capaian: dataRow[2]
                    });
                }
            }
            continue;
        }

        // Skip section titles
        if (col0 && (col0.includes('JUMLAH PENERIMA') || col0.includes('GRAFIK') || col0.includes('PERSENTASE'))) continue;

        // Program name in col0
        if (col0 && !col0.includes('Total') && col1) {
            currentProgram = col0;
        }

        if (!currentProgram) continue;
        if (!col1) continue;

        const metrik = col1;
        if (metrik !== 'Penerima Manfaat' && metrik !== 'Dana Tersalurkan') continue;

        for (const [colIdx, bulan] of Object.entries(bulanMap)) {
            const val = row[Number(colIdx)];
            if (val === null || val === undefined) continue;

            // Find or create entry for this program+bulan
            let entry = penyaluran.find(p => p.program === currentProgram && p.bulan === bulan);
            if (!entry) {
                entry = { program: currentProgram, bulan: bulan, tahun: 2026, penerima_manfaat: 0, dana_tersalurkan: null };
                penyaluran.push(entry);
            }

            if (metrik === 'Penerima Manfaat') {
                entry.penerima_manfaat = Number(val) || 0;
            } else {
                entry.dana_tersalurkan = Number(val) || null;
            }
        }
    }

    return { penyaluran, mustahik };
}

function resetDP() {
    document.getElementById('preview-dp').style.display = 'none';
    document.getElementById('file-dp').value = '';
    dpData = null;
}

async function submitDP(mode) {
    if (!dpData) return;
    try {
        const res = await fetch('/admin/api/upload-dp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...dpData,
                _meta: { sumber: 'excel', file: (document.getElementById('file-dp').files[0] || {}).name || '' }
            })
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Berhasil! ${result.inserted} baris disimpan.`, 'success');
            resetDP();
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function submitDPManual(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
        penyaluran: [{
            tahun: Number(form.tahun.value),
            bulan: Number(form.bulan.value),
            program: form.program.value,
            penerima_manfaat: Number(form.penerima_manfaat.value) || 0,
            dana_tersalurkan: form.dana_tersalurkan.value ? Number(form.dana_tersalurkan.value) : null
        }],
        mustahik: []
    };
    try {
        const res = await fetch('/admin/api/upload-dp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Data ${data.penyaluran[0].program} bulan ${BULAN_NAMA[data.penyaluran[0].bulan]} berhasil disimpan!`, 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function submitMustahik(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
        penyaluran: [],
        mustahik: [{
            tahun: Number(form.tahun.value),
            periode: form.periode.value,
            kategori: form.kategori.value,
            target: Number(form.target.value),
            capaian: Number(form.capaian.value)
        }]
    };
    try {
        const res = await fetch('/admin/api/upload-dp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (result.ok) {
            showToast('Data capaian mustahik berhasil disimpan!', 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}


// ══════════════════════════════════════════════════════════════
//  DOD: Upload Excel (format kolom database)
//  File yang diterima:
//    - 1 sheet per jenis data, atau
//    - 1 sheet berisi beberapa (atau semua) jenis data, tiap blok dipisah 1 baris kosong.
//  Tiap blok dikenali dari baris judul kolomnya: tahun | bulan | kolom-kolom database.
// ══════════════════════════════════════════════════════════════

let dodJenis = [];        // daftar jenis data DOD dari server (kolom = kolom database)
let dodData = null;       // hasil baca file: { key: [baris, ...] }
let dodCek = null;        // { ada: periode yang sudah ada di database, masalah: [...] }
let dodFileName = '';

const KOLOM_TEKS = new Set(['perwakilan', 'jenis', 'kategori', 'pos_anggaran']);
const KOLOM_BOLEH_KOSONG = new Set(['target_rasio', 'rata_rata_kpi']);   // kosong = pakai nilai lama
const NILAI_JENIS = {
    'semua_dana': 'semua_dana', 'semua dana': 'semua_dana', 'seluruh dana': 'semua_dana',
    'tidak_terikat': 'tidak_terikat', 'tidak terikat': 'tidak_terikat', 'infak tidak terikat': 'tidak_terikat',
    'zakat': 'zakat', 'umum': 'umum', 'zis': 'umum',
};
const JENIS_SAH = { rasio_perwakilan: ['semua_dana', 'tidak_terikat'], acr: ['zakat', 'umum'] };

function normKolom(v) {
    return String(v ?? '').trim().toLowerCase().replace(/[\s\-–]+/g, '_');
}

function selKosong(v) {
    return v === null || v === undefined || String(v).trim() === '';
}

function bacaBulan(v) {
    if (selKosong(v)) return null;
    const n = Number(v);
    if (Number.isInteger(n) && n >= 1 && n <= 12) return n;
    const peta = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8,
                   agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
    return peta[String(v).trim().toLowerCase().slice(0, 3)] || null;
}

function bacaAngka(v) {
    if (selKosong(v)) return null;
    if (typeof v === 'number') return v;
    let s = String(v).replace(/rp|%|\s/gi, '');
    s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.')        // 1.234,56
                        : s.replace(/\.(?=\d{3}(\D|$))/g, '');          // 1.234.567
    const n = Number(s);
    return Number.isNaN(n) ? NaN : n;
}

// Baris judul kolom cocok dengan jenis data mana? (jenis dengan kolom terbanyak yang cocok menang)
function cocokHeader(sel, daftarJenis) {
    let terbaik = null;
    for (const j of daftarJenis) {
        const perlu = [{ nama: 'tahun', label: 'tahun' }, { nama: 'bulan', label: 'bulan' }, ...j.kolom];
        const peta = {};
        let lengkap = true;
        for (const k of perlu) {
            const idx = sel.findIndex(c => c === k.nama || c === normKolom(k.label));
            if (idx < 0) { lengkap = false; break; }
            peta[k.nama] = idx;
        }
        if (lengkap && (!terbaik || perlu.length > terbaik.jumlah)) terbaik = { jenis: j, peta, jumlah: perlu.length };
    }
    return terbaik;
}

// Baca seluruh workbook → { hasil: {key: [baris]}, masalah: [teks] }
function bacaWorkbookDOD(wb, daftarJenis) {
    const hasil = {};
    const masalah = [];
    daftarJenis.forEach(j => { hasil[j.key] = []; });

    wb.SheetNames.forEach(namaSheet => {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[namaSheet], { header: 1, defval: null, raw: true });
        let aktif = null;
        rows.forEach((row, i) => {
            row = row || [];
            const lokasi = `Sheet "${namaSheet}" baris ${i + 1}`;
            if (row.every(selKosong)) { aktif = null; return; }

            const h = cocokHeader(row.map(normKolom), daftarJenis);
            if (h) { aktif = h; return; }
            if (row.filter(c => !selKosong(c)).length === 1) { aktif = null; return; }   // judul blok
            if (!aktif) return;                                   // catatan di luar blok

            const selTahun = row[aktif.peta.tahun];
            const selBulan = row[aktif.peta.bulan];
            if (selKosong(selTahun) && selKosong(selBulan)) { aktif = null; return; }   // akhir blok

            const tahun = Number(selTahun);
            const bulan = bacaBulan(selBulan);
            if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100 || !bulan) {
                masalah.push(`${lokasi}: tahun/bulan tidak valid`);
                return;
            }

            const baris = { tahun, bulan };
            for (const k of aktif.jenis.kolom) {
                const v = row[aktif.peta[k.nama]];
                if (KOLOM_TEKS.has(k.nama)) {
                    let teks = selKosong(v) ? '' : String(v).trim();
                    if (k.nama === 'jenis') teks = NILAI_JENIS[teks.toLowerCase()] || teks;
                    const sah = k.nama === 'jenis' ? JENIS_SAH[aktif.jenis.key] : null;
                    if (!teks || (sah && !sah.includes(teks))) {
                        masalah.push(`${lokasi}: kolom ${k.nama} kosong atau tidak dikenal ("${v ?? ''}")`);
                        return;
                    }
                    baris[k.nama] = teks;
                } else {
                    const n = bacaAngka(v);
                    if (Number.isNaN(n)) {
                        masalah.push(`${lokasi}: kolom ${k.nama} bukan angka ("${v}")`);
                        return;
                    }
                    baris[k.nama] = n === null ? (KOLOM_BOLEH_KOSONG.has(k.nama) ? null : 0) : n;
                }
            }
            hasil[aktif.jenis.key].push(baris);
        });
    });
    return { hasil, masalah };
}

// ── Bagian yang menyentuh halaman ─────────────────────────────

async function siapkanUploadDOD() {
    const res = await fetch('/admin/api/kelola/jenis?departemen=DOD');
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
    dodJenis = data.items;
    document.getElementById('dod-cek-jenis').innerHTML = dodJenis.map(j =>
        `<label class="check-label"><input type="checkbox" id="cek-dod-${j.key}" checked onchange="if (dodData) renderPreviewDOD()"> ${escapeHtml(j.label)}</label>`
    ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    siapkanUploadDOD().catch(err => showToast('Gagal memuat daftar data DOD: ' + err.message, 'error'));
});

function dicentangDOD(key) {
    const el = document.getElementById(`cek-dod-${key}`);
    return el ? el.checked : false;
}

async function previewDOD(input) {
    const file = input.files[0];
    if (!file) return;
    try {
        if (!dodJenis.length) await siapkanUploadDOD();
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const { hasil, masalah } = bacaWorkbookDOD(wb, dodJenis);
        dodData = hasil;
        dodFileName = file.name;

        let ada = {};
        const res = await fetch('/admin/api/kelola/periode-ada?departemen=DOD');
        const data = await res.json();
        if (res.ok && data.ok) ada = data.items;
        dodCek = { ada, masalah };
        renderPreviewDOD();
    } catch (err) {
        showToast('Gagal membaca file: ' + err.message, 'error');
    }
}

function renderPreviewDOD() {
    const { ada, masalah } = dodCek;
    const ringkas = [];
    const rincian = [];
    let total = 0;

    dodJenis.forEach(j => {
        const rows = dodData[j.key] || [];
        if (!rows.length) {
            ringkas.push(`<tr><td>${escapeHtml(j.label)}</td><td><span class="badge badge-abu">Tidak ada di file</span></td><td class="num">-</td><td>-</td></tr>`);
            return;
        }
        if (!dicentangDOD(j.key)) {
            ringkas.push(`<tr><td>${escapeHtml(j.label)}</td><td><span class="badge badge-abu">Dilewati (tidak dicentang)</span></td><td class="num">${fmtNum(rows.length)}</td><td>-</td></tr>`);
            return;
        }
        total += rows.length;
        const sudahAda = new Set(ada[j.key] || []);
        const periode = [...new Set(rows.map(r => `${r.tahun}-${r.bulan}`))]
            .sort((a, b) => { const [ta, ba] = a.split('-').map(Number); const [tb, bb] = b.split('-').map(Number); return ta - tb || ba - bb; });
        const chip = periode.map(p => {
            const [t, b] = p.split('-').map(Number);
            const timpa = sudahAda.has(p);
            return `<span class="badge ${timpa ? 'badge-timpa' : 'badge-baru'}">${BULAN_NAMA[b]} ${t} · ${timpa ? 'Menimpa' : 'Baru'}</span>`;
        }).join(' ');
        ringkas.push(`<tr><td>${escapeHtml(j.label)}</td><td><span class="badge badge-simpan">Akan disimpan</span></td><td class="num">${fmtNum(rows.length)}</td><td class="periode-chip">${chip}</td></tr>`);

        const kepala = ['Tahun', 'Bulan', ...j.kolom.map(k => k.label)];
        rincian.push(`<div class="preview-section">
            <h5>${escapeHtml(j.label)} (${rows.length} baris)</h5>
            <div class="table-scroll"><table>
                <thead><tr>${kepala.map(k => `<th>${escapeHtml(k)}</th>`).join('')}</tr></thead>
                <tbody>${rows.map(r => `<tr><td>${r.tahun}</td><td>${BULAN_NAMA[r.bulan]}</td>${j.kolom.map(k => `<td>${tampilNilai(r[k.nama])}</td>`).join('')}</tr>`).join('')}</tbody>
            </table></div>
        </div>`);
    });

    let html = '';
    if (masalah.length) {
        html += `<div class="preview-peringatan"><strong>${masalah.length} baris tidak dibaca:</strong><ul>${masalah.slice(0, 10).map(m => `<li>${escapeHtml(m)}</li>`).join('')}</ul>${masalah.length > 10 ? `<small>dan ${masalah.length - 10} baris lainnya</small>` : ''}</div>`;
    }
    html += `<div class="table-scroll"><table class="riwayat-table preview-ringkas">
        <thead><tr><th>Jenis Data</th><th>Status</th><th class="num">Baris</th><th>Periode</th></tr></thead>
        <tbody>${ringkas.join('')}</tbody>
    </table></div>`;
    html += rincian.join('');

    document.getElementById('dod-preview-sections').innerHTML = html;
    document.getElementById('preview-dod').style.display = '';
    document.getElementById('btn-simpan-dod').disabled = total === 0;
    if (total === 0) showToast('Tidak ada data yang bisa disimpan. Cek judul kolom dan centang bagian data.', 'error');
}

function resetDOD() {
    document.getElementById('preview-dod').style.display = 'none';
    document.getElementById('file-dod').value = '';
    document.getElementById('dod-preview-sections').innerHTML = '';
    dodData = null;
    dodCek = null;
}

async function submitDOD() {
    if (!dodData) return;
    const payload = {};
    const tambah = (k, row) => (payload[k] = payload[k] || []).push(row);
    let total = 0;
    let menimpa = 0;

    dodJenis.forEach(j => {
        if (!dicentangDOD(j.key)) return;
        const sudahAda = new Set(dodCek.ada[j.key] || []);
        const periode = new Set();
        dodData[j.key].forEach(r => {
            total += 1;
            periode.add(`${r.tahun}-${r.bulan}`);
            // sesuaikan dengan format yang diterima /admin/api/upload-dod
            if (j.key === 'struktur_biaya') tambah('struktur_biaya', { tahun: r.tahun, bulan: r.bulan, [r.kategori]: r.nominal });
            else if (j.key === 'rasio_perwakilan') tambah(r.jenis === 'tidak_terikat' ? 'rasio_perwakilan_infak' : 'rasio_perwakilan_semua', r);
            else if (j.key === 'acr') tambah(r.jenis === 'zakat' ? 'acr_zakat' : 'acr_umum', r);
            else tambah(j.key, r);
        });
        periode.forEach(p => { if (sudahAda.has(p)) menimpa += 1; });
    });

    if (total === 0) {
        showToast('Tidak ada data yang dicentang untuk disimpan.', 'error');
        return;
    }
    const pesanTimpa = menimpa ? `\n\n${menimpa} periode sudah ada di database dan akan ditimpa.` : '';
    if (!confirm(`Simpan ${total} baris ke database?${pesanTimpa}`)) return;

    payload._meta = { sumber: 'excel', file: dodFileName };
    try {
        const res = await fetch('/admin/api/upload-dod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Berhasil! ${result.total} baris disimpan.`, 'success');
            resetDOD();
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}


// ── Manual DOD forms ──────────────────────────────────────────

async function submitKeuangan(e) {
    e.preventDefault();
    const form = e.target;
    const payload = {
        keuangan: [{
            tahun: Number(form.tahun.value),
            bulan: Number(form.bulan.value),
            penghimpunan: Number(form.penghimpunan.value) || 0,
            operasional: Number(form.operasional.value) || 0,
            target_rasio: form.target_rasio.value ? Number(form.target_rasio.value) : null
        }]
    };
    try {
        const res = await fetch('/admin/api/upload-dod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Data keuangan bulan ${BULAN_NAMA[payload.keuangan[0].bulan]} berhasil disimpan!`, 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function submitSDM(e) {
    e.preventDefault();
    const form = e.target;
    const payload = {
        sdm: [{
            tahun: Number(form.tahun.value),
            bulan: Number(form.bulan.value),
            amil: Number(form.amil.value) || 0,
            sobat_zakat: Number(form.sobat_zakat.value) || 0,
            magang: Number(form.magang.value) || 0
        }]
    };
    try {
        const res = await fetch('/admin/api/upload-dod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Data SDM bulan ${BULAN_NAMA[payload.sdm[0].bulan]} berhasil disimpan!`, 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function submitKPI(e) {
    e.preventDefault();
    const form = e.target;
    const payload = {
        kpi: [{
            tahun: Number(form.tahun.value),
            bulan: Number(form.bulan.value),
            band_0: Number(form.band_0.value) || 0,
            band_1_69: Number(form.band_1_69.value) || 0,
            band_70_89: Number(form.band_70_89.value) || 0,
            band_90_99: Number(form.band_90_99.value) || 0,
            band_100: Number(form.band_100.value) || 0,
            rata_rata_kpi: form.rata_rata_kpi.value ? Number(form.rata_rata_kpi.value) : null
        }]
    };
    try {
        const res = await fetch('/admin/api/upload-dod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(`Data KPI bulan ${BULAN_NAMA[payload.kpi[0].bulan]} berhasil disimpan!`, 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}


// ── Manual DOD forms (tambahan) ───────────────────────────────

async function postDODManual(payload, successMsg, form) {
    try {
        const res = await fetch('/admin/api/upload-dod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.ok) {
            showToast(successMsg, 'success');
            form.reset();
            form.tahun.value = '2026';
        } else {
            showToast('Gagal: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function submitRKAT(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const payload = {
        rkat: [{
            tahun: Number(form.tahun.value),
            bulan: bulan,
            pos_anggaran: form.pos_anggaran.value,
            rencana_bulanan: Number(form.rencana_bulanan.value) || 0,
            realisasi: Number(form.realisasi.value) || 0
        }]
    };
    await postDODManual(payload, `Data RKAT ${form.pos_anggaran.value} bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitACR(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const jenis = form.jenis.value; // 'zakat' | 'umum'
    const payload = {};
    payload['acr_' + jenis] = [{
        tahun: Number(form.tahun.value),
        bulan: bulan,
        penghimpunan: Number(form.penghimpunan.value) || 0,
        penyaluran: Number(form.penyaluran.value) || 0
    }];
    await postDODManual(payload, `Data ACR ${jenis} bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitStrukturBiaya(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const row = {
        tahun: Number(form.tahun.value),
        bulan: bulan
    };
    // backend membaca key selain tahun/bulan sebagai nama kategori
    row[form.kategori.value] = Number(form.nominal.value) || 0;
    const payload = { struktur_biaya: [row] };
    await postDODManual(payload, `Data ${form.kategori.value} bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitRasioPerwakilan(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const key = form.jenis.value === 'semua_dana'
        ? 'rasio_perwakilan_semua'
        : 'rasio_perwakilan_infak';
    const payload = {};
    payload[key] = [{
        tahun: Number(form.tahun.value),
        bulan: bulan,
        perwakilan: form.perwakilan.value,
        penghimpunan: Number(form.penghimpunan.value) || 0,
        operasional: Number(form.operasional.value) || 0
    }];
    await postDODManual(payload, `Rasio ${form.perwakilan.value} bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitDanaAmil(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const payload = {
        dana_amil: [{
            tahun: Number(form.tahun.value),
            bulan: bulan,
            perwakilan: form.perwakilan.value,
            php_hak_amil: Number(form.php_hak_amil.value) || 0,
        }]
    };
    await postDODManual(payload, `Dana amil ${form.perwakilan.value} bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitERSosmed(e) {
    e.preventDefault();
    const form = e.target;
    const bulan = Number(form.bulan.value);
    const payload = {
        er_sosmed: [{
            tahun: Number(form.tahun.value),
            bulan: bulan,
            target_er: Number(form.target_er.value) || 0,
            realisasi_er: Number(form.realisasi_er.value) || 0
        }]
    };
    await postDODManual(payload, `Data ER Sosmed bulan ${BULAN_NAMA[bulan]} berhasil disimpan!`, form);
}

async function submitSOP(e) {
    e.preventDefault();
    const form = e.target;
    const payload = {
        sop_library: [{
            tahun: Number(form.tahun.value),
            departemen: form.departemen.value,
            jumlah: Number(form.jumlah.value) || 0
        }]
    };
    await postDODManual(payload, `Data SOP ${form.departemen.value} berhasil disimpan!`, form);
}
// ══════════════════════════════════════════════════════════════
//  Sub-tab & Riwayat aktivitas
// ══════════════════════════════════════════════════════════════

function switchSubTab(dept, nama, btn) {
    btn.parentElement.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll(`[data-sub="${dept}"]`).forEach(el => {
        el.style.display = el.id === `${dept}-sub-${nama}` ? '' : 'none';
    });
    if (nama === 'riwayat') loadRiwayat(dept, true);
    if (nama === 'tersimpan') initKelola(dept);
}

const LIMIT_RIWAYAT = 10;
const offsetRiwayat = {};

function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtWaktu(s) {
    const d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d)) return s;
    const jam = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return `${d.getDate()} ${BULAN_NAMA[d.getMonth() + 1]} ${d.getFullYear()} · ${jam}`;
}

function barisRiwayat(r) {
    const hapus = r.aksi === 'hapus';
    const label = `${hapus ? 'Hapus' : 'Simpan'} · ${r.sumber === 'excel' ? 'Excel' : 'Manual'}`;
    const ket = r.keterangan ? `<span class="riwayat-ket">${escapeHtml(r.keterangan)}</span>` : '';
    return `<tr>
        <td>${fmtWaktu(r.waktu)}</td>
        <td>${escapeHtml(r.pengguna)}</td>
        <td><span class="badge ${hapus ? 'badge-hapus' : 'badge-simpan'}">${label}</span></td>
        <td>${escapeHtml(r.jenis_data)}${ket}</td>
        <td>${escapeHtml(r.periode || '-')}</td>
        <td class="num">${fmtNum(r.jumlah_baris)}</td>
    </tr>`;
}

async function loadRiwayat(dept, ulang = true) {
    const tbody = document.querySelector(`#tbl-riwayat-${dept} tbody`);
    const btnMore = document.getElementById(`more-riwayat-${dept}`);
    if (ulang) {
        offsetRiwayat[dept] = 0;
        tbody.innerHTML = '<tr><td colspan="6" class="kosong">Memuat...</td></tr>';
    }
    try {
        const url = `/admin/api/riwayat?departemen=${dept.toUpperCase()}&limit=${LIMIT_RIWAYAT}&offset=${offsetRiwayat[dept]}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        if (ulang) tbody.innerHTML = '';
        if (ulang && data.items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="kosong">Belum ada aktivitas.</td></tr>';
        }
        tbody.insertAdjacentHTML('beforeend', data.items.map(barisRiwayat).join(''));
        offsetRiwayat[dept] += data.items.length;
        btnMore.style.display = data.ada_lagi ? '' : 'none';
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" class="kosong">Gagal memuat riwayat: ${escapeHtml(err.message)}</td></tr>`;
        btnMore.style.display = 'none';
    }
}
// ══════════════════════════════════════════════════════════════
//  Data Tersimpan: daftar per bulan, rincian, edit, hapus
// ══════════════════════════════════════════════════════════════

const BULAN_LENGKAP = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
                       'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const LABEL_NILAI = { semua_dana: 'Seluruh Dana', tidak_terikat: 'Infak Tidak Terikat', zakat: 'Zakat', umum: 'Umum' };
const kelolaState = {};   // per departemen: { jenis, tahun, bulanDetail, detailRows }

function jenisAktif(dept) {
    const key = document.getElementById(`kelola-jenis-${dept}`).value;
    return kelolaState[dept].jenis.find(j => j.key === key);
}

function tampilNilai(v) {
    if (v === null || v === undefined) return '-';
    if (typeof v === 'number') return fmtNum(v);
    return escapeHtml(LABEL_NILAI[v] || v);
}

async function initKelola(dept) {
    const st = kelolaState[dept] || (kelolaState[dept] = {});
    if (!st.jenis) {
        try {
            const res = await fetch(`/admin/api/kelola/jenis?departemen=${dept.toUpperCase()}`);
            const data = await res.json();
            if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
            st.jenis = data.items;
        } catch (err) {
            showToast('Gagal memuat daftar data: ' + err.message, 'error');
            return;
        }
        document.getElementById(`kelola-jenis-${dept}`).innerHTML =
            st.jenis.map(j => `<option value="${j.key}">${escapeHtml(j.label)}</option>`).join('');
    }
    await loadRingkasan(dept);
}

async function loadRingkasan(dept) {
    const st = kelolaState[dept];
    const cfg = jenisAktif(dept);
    const selTahun = document.getElementById(`kelola-tahun-${dept}`);
    const tbody = document.querySelector(`#tbl-ringkasan-${dept} tbody`);
    document.getElementById(`detail-${dept}`).style.display = 'none';
    tbody.innerHTML = '<tr><td colspan="4" class="kosong">Memuat...</td></tr>';

    const tahun = selTahun.value ? `&tahun=${selTahun.value}` : '';
    try {
        const res = await fetch(`/admin/api/kelola/ringkasan?departemen=${dept.toUpperCase()}&jenis=${cfg.key}${tahun}`);
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        st.tahun = data.tahun;
        selTahun.innerHTML = data.tahun_tersedia
            .map(t => `<option value="${t}" ${t === data.tahun ? 'selected' : ''}>${t}</option>`).join('');
        if (data.items.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="kosong">Belum ada data ${escapeHtml(cfg.label)}.</td></tr>`;
            return;
        }
        tbody.innerHTML = data.items.map(r => `<tr>
            <td>${BULAN_LENGKAP[r.bulan]} ${data.tahun}</td>
            <td class="num">${fmtNum(r.jumlah)}</td>
            <td>${fmtWaktu(r.diubah)}</td>
            <td class="aksi">
                <button class="btn-link" onclick="lihatDetail('${dept}', ${r.bulan})">Lihat</button>
                <button class="btn-link danger" onclick="hapusBulan('${dept}', ${r.bulan}, ${r.jumlah})">Hapus</button>
            </td>
        </tr>`).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="4" class="kosong">Gagal memuat data: ${escapeHtml(err.message)}</td></tr>`;
    }
}

async function lihatDetail(dept, bulan) {
    const st = kelolaState[dept];
    const cfg = jenisAktif(dept);
    const box = document.getElementById(`detail-${dept}`);
    const thead = document.querySelector(`#tbl-detail-${dept} thead`);
    const tbody = document.querySelector(`#tbl-detail-${dept} tbody`);
    const kolomSpan = cfg.kolom.length + 1;
    st.bulanDetail = bulan;

    document.getElementById(`detail-judul-${dept}`).textContent =
        `Rincian ${cfg.label} — ${BULAN_LENGKAP[bulan]} ${st.tahun}`;
    thead.innerHTML = `<tr>${cfg.kolom.map(k => `<th>${escapeHtml(k.label)}</th>`).join('')}<th>Aksi</th></tr>`;
    tbody.innerHTML = `<tr><td colspan="${kolomSpan}" class="kosong">Memuat...</td></tr>`;
    box.style.display = '';

    try {
        const res = await fetch(`/admin/api/kelola/detail?departemen=${dept.toUpperCase()}&jenis=${cfg.key}&tahun=${st.tahun}&bulan=${bulan}`);
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        st.detailRows = data.items;
        if (data.items.length === 0) {
            tbody.innerHTML = `<tr><td colspan="${kolomSpan}" class="kosong">Tidak ada data di bulan ini.</td></tr>`;
            return;
        }
        tbody.innerHTML = data.items.map(r => `<tr>
            ${cfg.kolom.map(k => `<td class="${typeof r[k.nama] === 'number' ? 'num' : ''}">${tampilNilai(r[k.nama])}</td>`).join('')}
            <td class="aksi">
                <button class="btn-link" onclick="editBaris('${dept}', ${r.id})">Edit</button>
                <button class="btn-link danger" onclick="hapusBaris('${dept}', ${r.id})">Hapus</button>
            </td>
        </tr>`).join('');
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="${kolomSpan}" class="kosong">Gagal memuat rincian: ${escapeHtml(err.message)}</td></tr>`;
    }
}

function editBaris(dept, id) {
    const st = kelolaState[dept];
    const cfg = jenisAktif(dept);
    const row = (st.detailRows || []).find(r => r.id === id);
    const form = document.getElementById(cfg.form);
    if (!row || !form) {
        showToast('Form untuk data ini tidak ditemukan.', 'error');
        return;
    }
    form.reset();
    // nama kolom database = name="" di form, jadi bisa diisi otomatis
    Object.entries(row).forEach(([k, v]) => {
        if (form.elements[k] && v !== null && v !== undefined) form.elements[k].value = v;
    });

    const btnInput = document.querySelector(`#tab-${dept} .sub-tab[data-nama="input"]`);
    switchSubTab(dept, 'input', btnInput);
    const kartu = form.closest('.admin-card');
    kartu.scrollIntoView({ behavior: 'smooth', block: 'center' });
    kartu.classList.add('sorot');
    setTimeout(() => kartu.classList.remove('sorot'), 2500);
    showToast('Ubah angkanya, lalu klik Tambah / Update Data.', 'info');
}

async function hapusBulan(dept, bulan, jumlah) {
    const st = kelolaState[dept];
    const cfg = jenisAktif(dept);
    const periode = `${BULAN_LENGKAP[bulan]} ${st.tahun}`;
    if (!confirm(`Hapus ${jumlah} baris data ${cfg.label} ${periode}?\n\nData yang dihapus tidak bisa dikembalikan.`)) return;
    await kirimHapus(dept, { jenis: cfg.key, tahun: st.tahun, bulan }, false);
}

async function hapusBaris(dept, id) {
    const st = kelolaState[dept];
    const cfg = jenisAktif(dept);
    const row = (st.detailRows || []).find(r => r.id === id);
    if (!row) return;
    const penanda = cfg.nama.length
        ? cfg.nama.map(k => LABEL_NILAI[row[k]] || row[k]).join(' · ')
        : `${cfg.label} ${BULAN_LENGKAP[st.bulanDetail]}`;
    if (!confirm(`Hapus baris "${penanda}" (${BULAN_LENGKAP[st.bulanDetail]} ${st.tahun})?\n\nData yang dihapus tidak bisa dikembalikan.`)) return;
    await kirimHapus(dept, { jenis: cfg.key, tahun: st.tahun, bulan: st.bulanDetail, id }, true);
}

async function kirimHapus(dept, body, bukaLagi) {
    try {
        const res = await fetch('/admin/api/kelola/hapus', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ departemen: dept.toUpperCase(), ...body })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        showToast(`${data.terhapus} baris berhasil dihapus.`, 'success');
        await loadRingkasan(dept);
        if (bukaLagi) await lihatDetail(dept, body.bulan);
    } catch (err) {
        showToast('Gagal menghapus: ' + err.message, 'error');
    }
}