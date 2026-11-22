/* ══════════════════════════════════════════════════════════════
   Admin Panel — Upload & Manual Input for DP and DOD
   ══════════════════════════════════════════════════════════════ */

const BULAN_NAMA = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];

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
            body: JSON.stringify(dpData)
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
//  DOD: Tata Kelola & Keuangan
// ══════════════════════════════════════════════════════════════

let dodData = null;

function previewDOD(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const wb = XLSX.read(e.target.result, { type: 'array' });

            // Try to find the right sheet
            let ws = null;
            const targetNames = ['DASH MENTAH REV01 BULANAN', 'DASH MENTAH'];
            for (const name of targetNames) {
                if (wb.SheetNames.includes(name)) {
                    ws = wb.Sheets[name];
                    break;
                }
            }
            if (!ws) ws = wb.Sheets[wb.SheetNames[0]];

            const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
            dodData = parseDOD(rows);

            // Build preview
            const container = document.getElementById('dod-preview-sections');
            container.innerHTML = '';

            const sections = [
                { key: 'keuangan', label: 'Penghimpunan & Operasional', chk: 'chk-keuangan',
                  cols: ['Bulan', 'Penghimpunan', 'Operasional'] },
                { key: 'struktur_biaya', label: 'Struktur Biaya Operasional', chk: 'chk-struktur',
                  cols: ['Bulan', 'Beban Pegawai', 'Pengembangan', 'Perjalanan Dinas', 'Op. Kantor', 'Habis Pakai', 'Cetak', 'Admin', 'Pajak', 'BBM & Tol', 'Pengiriman', 'Pengadaan Aset', 'Perbaikan'] },
                { key: 'acr_zakat', label: 'ACR Zakat', chk: 'chk-acr',
                  cols: ['Bulan', 'Penghimpunan', 'Penyaluran'] },
                { key: 'acr_umum', label: 'ACR Umum (ZIS)', chk: 'chk-acr',
                  cols: ['Bulan', 'Penghimpunan', 'Penyaluran'] },
                { key: 'sdm', label: 'SDM', chk: 'chk-sdm',
                  cols: ['Bulan', 'Amil', 'Sobat Zakat', 'Magang'] },
                { key: 'kpi', label: 'Capaian KPI', chk: 'chk-kpi',
                  cols: ['Bulan', 'Band 0', 'Band 1-69', 'Band 70-89', 'Band 90-99', 'Band 100'] },
            ];

            let totalRows = 0;
            sections.forEach(sec => {
                const data = dodData[sec.key];
                if (!data || data.length === 0) return;
                if (!document.getElementById(sec.chk).checked) return;

                totalRows += data.length;

                const div = document.createElement('div');
                div.className = 'preview-section';
                let html = `<h5>${sec.label} (${data.length} baris)</h5>`;
                html += '<div class="table-scroll"><table><thead><tr>';
                sec.cols.forEach(c => html += `<th>${c}</th>`);
                html += '</tr></thead><tbody>';
                data.forEach(row => {
                    html += '<tr>';
                    html += `<td>${BULAN_NAMA[row.bulan] || row.bulan}</td>`;
                    Object.keys(row).filter(k => k !== 'bulan' && k !== 'tahun').forEach(k => {
                        html += `<td>${fmtNum(row[k])}</td>`;
                    });
                    html += '</tr>';
                });
                html += '</tbody></table></div>';
                div.innerHTML = html;
                container.appendChild(div);
            });

            document.getElementById('preview-dod').style.display = '';
            showToast(`${totalRows} baris data DOD terdeteksi`, 'info');
        } catch (err) {
            showToast('Gagal membaca file: ' + err.message, 'error');
        }
    };
    reader.readAsArrayBuffer(file);
}

function parseDOD(rows) {
    const result = {
        keuangan: [],
        struktur_biaya: [],
        rkat: [],
        rasio_perwakilan_semua: [],
        rasio_perwakilan_infak: [],
        dana_amil: [],
        acr_zakat: [],
        acr_umum: [],
        sdm: [],
        kpi: []
    };

    const bulanLookup = {
        'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'Mei': 5,
        'Jun': 6, 'Juni': 6, 'Jul': 7, 'Juli': 7, 'Ags': 8, 'Agustus': 8,
        'Sep': 9, 'September': 9, 'Okt': 10, 'Oktober': 10,
        'Nov': 11, 'November': 11, 'Des': 12, 'Desember': 12,
        'Januari': 1, 'Februari': 2, 'Maret': 3, 'April': 4
    };

    // Find sections by scanning first column
    let sectionMap = {};
    for (let i = 0; i < rows.length; i++) {
        const cell = rows[i] && rows[i][0] ? String(rows[i][0]).trim() : '';
        if (cell.startsWith('PENGHIMPUNAN BULANAN')) sectionMap.keuangan_php = i;
        if (cell.startsWith('OPERASIONAL BULANAN')) sectionMap.keuangan_ops = i;
        if (cell.startsWith('RKAT PENGELUARAN')) sectionMap.rkat = i;
        if (cell.startsWith('Struktur biaya')) sectionMap.struktur = i;
        if (cell.startsWith('Rasio operasional perwakilan berdasar seluruh')) sectionMap.rasio_semua = i;
        if (cell.startsWith('Rasio operasional perwakilan berdasar infak')) sectionMap.rasio_infak = i;
        if (cell.startsWith('Summary dana amil')) sectionMap.dana_amil = i;
        if (cell === 'RASIO ACR ZAKAT') sectionMap.acr_zakat = i;
        if (cell === 'RASIO ACR') sectionMap.acr_umum = i;
        if (cell === 'SUMBER DAYA MANUSIA') sectionMap.sdm = i;
        if (cell === 'CAPAIAN KINERJA (KPI)') sectionMap.kpi = i;
    }

    // Parse penghimpunan + operasional
    if (sectionMap.keuangan_php !== undefined && sectionMap.keuangan_ops !== undefined) {
        const phpRows = extractMonthlyRows(rows, sectionMap.keuangan_php + 2, bulanLookup);
        const opsRows = extractMonthlyRows(rows, sectionMap.keuangan_ops + 1, bulanLookup);
        phpRows.forEach(p => {
            const o = opsRows.find(x => x.bulan === p.bulan);
            result.keuangan.push({
                bulan: p.bulan,
                tahun: 2026,
                penghimpunan: p.value,
                operasional: o ? o.value : 0
            });
        });
    }

    // Parse struktur biaya
    if (sectionMap.struktur !== undefined) {
        const headerRow = rows[sectionMap.struktur + 1];
        const kategoriCols = [];
        if (headerRow) {
            for (let c = 1; c < headerRow.length; c++) {
                if (headerRow[c]) kategoriCols.push({ idx: c, name: String(headerRow[c]).trim() });
            }
        }
        for (let i = sectionMap.struktur + 2; i < sectionMap.struktur + 14; i++) {
            const row = rows[i];
            if (!row) continue;
            const bulanStr = row[0] ? String(row[0]).trim() : '';
            const bulan = bulanLookup[bulanStr];
            if (!bulan) continue;
            const entry = { bulan, tahun: 2026 };
            kategoriCols.forEach(col => {
                entry[col.name] = row[col.idx] || 0;
            });
            result.struktur_biaya.push(entry);
        }
    }

    // Parse ACR Zakat
    if (sectionMap.acr_zakat !== undefined) {
        for (let i = sectionMap.acr_zakat + 2; i < sectionMap.acr_zakat + 15; i++) {
            const row = rows[i];
            if (!row) continue;
            const bulanStr = row[0] ? String(row[0]).trim() : '';
            const bulan = bulanLookup[bulanStr];
            if (!bulan) continue;
            if (row[1] === null && row[2] === null) continue;
            result.acr_zakat.push({ bulan, tahun: 2026, penghimpunan: row[1] || 0, penyaluran: row[2] || 0 });
        }
    }

    // Parse ACR Umum
    if (sectionMap.acr_umum !== undefined) {
        for (let i = sectionMap.acr_umum + 2; i < sectionMap.acr_umum + 15; i++) {
            const row = rows[i];
            if (!row) continue;
            const bulanStr = row[0] ? String(row[0]).trim() : '';
            const bulan = bulanLookup[bulanStr];
            if (!bulan) continue;
            if (row[1] === null && row[2] === null) continue;
            result.acr_umum.push({ bulan, tahun: 2026, penghimpunan: row[1] || 0, penyaluran: row[2] || 0 });
        }
    }

    // Parse SDM
    if (sectionMap.sdm !== undefined) {
        for (let i = sectionMap.sdm + 2; i < sectionMap.sdm + 15; i++) {
            const row = rows[i];
            if (!row) continue;
            const bulanStr = row[0] ? String(row[0]).trim() : '';
            const bulan = bulanLookup[bulanStr];
            if (!bulan) continue;
            if (row[1] === null) continue;
            result.sdm.push({ bulan, tahun: 2026, amil: row[1] || 0, sobat_zakat: row[2] || 0, magang: row[3] || 0 });
        }
    }

    // Parse KPI
    if (sectionMap.kpi !== undefined) {
        for (let i = sectionMap.kpi + 2; i < sectionMap.kpi + 14; i++) {
            const row = rows[i];
            if (!row) continue;
            const bulanStr = row[0] ? String(row[0]).trim() : '';
            const bulan = bulanLookup[bulanStr];
            if (!bulan) continue;
            if (row[1] === null && row[2] === null) continue;
            result.kpi.push({
                bulan, tahun: 2026,
                band_0: row[1] || 0, band_1_69: row[2] || 0,
                band_70_89: row[3] || 0, band_90_99: row[4] || 0, band_100: row[5] || 0
            });
        }
    }

    return result;
}

function extractMonthlyRows(rows, startRow, bulanLookup) {
    const result = [];
    for (let i = startRow; i < startRow + 13; i++) {
        const row = rows[i];
        if (!row) continue;
        const bulanStr = row[0] ? String(row[0]).trim() : '';
        const bulan = bulanLookup[bulanStr];
        if (!bulan) continue;
        if (row[1] === null || row[1] === undefined) continue;
        result.push({ bulan, value: Number(row[1]) || 0 });
    }
    return result;
}

function resetDOD() {
    document.getElementById('preview-dod').style.display = 'none';
    document.getElementById('file-dod').value = '';
    document.getElementById('dod-preview-sections').innerHTML = '';
    dodData = null;
}

async function submitDOD(mode) {
    if (!dodData) return;

    // Filter by checkboxes
    const payload = {};
    if (document.getElementById('chk-keuangan').checked) payload.keuangan = dodData.keuangan;
    if (document.getElementById('chk-rkat').checked) payload.rkat = dodData.rkat;
    if (document.getElementById('chk-struktur').checked) payload.struktur_biaya = dodData.struktur_biaya;
    if (document.getElementById('chk-rasio-perw').checked) {
        payload.rasio_perwakilan_semua = dodData.rasio_perwakilan_semua;
        payload.rasio_perwakilan_infak = dodData.rasio_perwakilan_infak;
    }
    if (document.getElementById('chk-dana-amil').checked) payload.dana_amil = dodData.dana_amil;
    if (document.getElementById('chk-acr').checked) {
        payload.acr_zakat = dodData.acr_zakat;
        payload.acr_umum = dodData.acr_umum;
    }
    if (document.getElementById('chk-sdm').checked) payload.sdm = dodData.sdm;
    if (document.getElementById('chk-kpi').checked) payload.kpi = dodData.kpi;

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
