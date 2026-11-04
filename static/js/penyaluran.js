/**
 * Departemen Program — LMI (templates/penyaluran.html)
 * Satu file untuk seluruh halaman:
 *   1. Umum                : warna, format angka, pengaturan Chart.js
 *   2. Penyaluran Program  : beranda Departemen Program
 *   3. Proyeksi 2026       : Ringkasan Target, Per Program, Per Perwakilan, Skenario 64 M, Pengentasan
 *   4. Sidebar & inisialisasi
 */

// ══════════════════════════════════════════════════════════════════════
// 1. UMUM
// ══════════════════════════════════════════════════════════════════════

const C = {
    navy: '#1B2A4A', blue: '#2E5FA1', blueLight: '#4A90D9', bluePale: '#B8D4F0',
    yellow: '#F5A623', teal: '#0D9488', red: '#E74C3C', purple: '#8E44AD', gray: '#95A5A6',
    orange: '#F39C12', pink: '#E91E8C',
};

const PROGRAM_COLOR = {
    'Dakwah': C.blue,
    'Ekonomi': C.yellow,
    'Kemanusiaan': C.teal,
    'Kesehatan': C.purple,
    'Pendidikan': C.blueLight,
    'Lingkungan': C.gray,
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt'];

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#718096';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.backgroundColor = '#1B2A4A';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

const nf = new Intl.NumberFormat('id-ID');
const nf2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function fmtShort(n) {
    if (n >= 1e9) return nf2.format(n / 1e9) + ' M';
    if (n >= 1e6) return (n / 1e6).toFixed(0) + ' Jt';
    if (n >= 1e3) return (n / 1e3).toFixed(0) + ' Rb';
    return nf.format(n);
}
const fmtRp = n => 'Rp ' + fmtShort(n);
const fmtRpFull = n => 'Rp ' + nf.format(Math.round(n));
const fmtPct = n => nf2.format(n) + '%';

// ══════════════════════════════════════════════════════════════════════
// 2. PENYALURAN PROGRAM (beranda Departemen Program)
// ══════════════════════════════════════════════════════════════════════
async function loadPenyaluran() {
    const rows = await fetch('/api/penyaluran-program').then(r => r.json());

    // ── Susun per program (DISESUAIKAN DENGAN NAMA KOLOM BARU) ──
    const programs = [...new Set(rows.map(r => r.program))];
    const by = {};
    programs.forEach(p => {
        const pr = rows.filter(r => r.program === p).sort((a, b) => a.bulan - b.bulan);
        by[p] = {
            penerima: pr.map(r => r.penerima_manfaat),
            dana: pr.map(r => r.dana_tersalurkan), 
            totalPenerima: pr.reduce((s, r) => s + (r.penerima_manfaat || 0), 0),
            totalDana: pr.reduce((s, r) => s + (r.dana_tersalurkan || 0), 0),
        };
    });

    const totalPenerima = programs.reduce((s, p) => s + by[p].totalPenerima, 0);
    const totalDana = programs.reduce((s, p) => s + by[p].totalDana, 0);
    const topDana = [...programs].sort((a, b) => by[b].totalDana - by[a].totalDana)[0];
    const topPenerima = [...programs].sort((a, b) => by[b].totalPenerima - by[a].totalPenerima)[0];

    const missingMonths = MONTHS.filter((m, i) => programs.every(p => by[p].dana[i] === null));

    // KPI Ringkasan
    document.getElementById('kpi-ringkasan').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Total Penerima Manfaat</div>
            <div class="kpi-value">${nf.format(totalPenerima)}</div>
            <div class="kpi-sub text-muted">orang · 6 pilar program</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Total Dana Tersalurkan</div>
            <div class="kpi-value small">${fmtRpFull(totalDana)}</div>
            <div class="kpi-sub text-muted">${fmtRp(totalDana)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Dana Terbesar</div>
            <div class="kpi-value">${topDana}</div>
            <div class="kpi-sub text-muted">${fmtRp(by[topDana].totalDana)} · ${fmtPct(by[topDana].totalDana / totalDana * 100)} dari total</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Penerima Terbanyak</div>
            <div class="kpi-value">${topPenerima}</div>
            <div class="kpi-sub text-muted">${nf.format(by[topPenerima].totalPenerima)} penerima</div>
        </div>
    `;
    
    if (missingMonths.length) {
        document.getElementById('note-dana').textContent =
            `* Total dana belum mencakup bulan ${missingMonths.join(' dan ')} (data belum tersedia).`;
    }

    new Chart(document.getElementById('chart-penerima-bulan'), {
        type: 'bar',
        data: {
            labels: MONTHS,
            datasets: programs.map(p => ({
                label: p, data: by[p].penerima,
                backgroundColor: PROGRAM_COLOR[p] || C.gray, borderRadius: 3,
            })),
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${nf.format(ctx.parsed.y)}` } } },
            scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtShort(v) } } },
        },
    });

    const sortedP = [...programs].sort((a, b) => by[b].totalPenerima - by[a].totalPenerima);
    new Chart(document.getElementById('chart-penerima-total'), {
        type: 'bar',
        data: {
            labels: sortedP,
            datasets: [{ data: sortedP.map(p => by[p].totalPenerima), backgroundColor: sortedP.map(p => PROGRAM_COLOR[p] || C.gray), borderRadius: 6 }],
        },
        options: {
            indexAxis: 'y', responsive: true,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => nf.format(ctx.parsed.x) + ' penerima' } } },
            scales: { x: { beginAtZero: true, ticks: { callback: v => fmtShort(v) } } },
        },
    });

    const sortedD = [...programs].sort((a, b) => by[b].totalDana - by[a].totalDana);
    new Chart(document.getElementById('chart-dana-share'), {
        type: 'doughnut',
        data: {
            labels: sortedD,
            datasets: [{ data: sortedD.map(p => by[p].totalDana), backgroundColor: sortedD.map(p => PROGRAM_COLOR[p] || C.gray), borderWidth: 0 }],
        },
        options: {
            responsive: true, cutout: '58%',
            plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${fmtRp(ctx.parsed)} (${fmtPct(ctx.parsed / totalDana * 100)})` } } },
        },
    });

    new Chart(document.getElementById('chart-dana-bulan'), {
        type: 'bar',
        data: {
            labels: MONTHS,
            datasets: programs.map(p => ({
                label: p, data: by[p].dana,
                backgroundColor: PROGRAM_COLOR[p] || C.gray, borderRadius: 3,
            })),
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtRp(ctx.parsed.y)}` } } },
            scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtRp(v) } } },
        },
    });

    document.querySelector('#tbl-program tbody').innerHTML = sortedD.map(p => {
        const pct = by[p].totalDana / totalDana * 100;
        return `<tr>
            <td><span class="dot" style="background:${PROGRAM_COLOR[p] || C.gray}"></span>${p}</td>
            <td>${nf.format(by[p].totalPenerima)}</td>
            <td>${fmtRpFull(by[p].totalDana)}</td>
            <td>${fmtPct(pct)}</td>
            <td><div class="progress-bar"><div class="progress-fill blue" style="width:${Math.max(pct, 0.5)}%"></div></div></td>
        </tr>`;
    }).join('') + `<tr class="total-row">
        <td>Total</td><td>${nf.format(totalPenerima)}</td><td>${fmtRpFull(totalDana)}</td><td>100%</td><td></td>
    </tr>`;
}

// ══════════════════════════════════════════════════════════════════════
// 3. PROYEKSI 2026 (submenu Departemen Program)
//    Data: /api/proyeksi/* (view v_proyeksi_* dari 01_proyeksi_2026.sql)
// ══════════════════════════════════════════════════════════════════════
const KATEGORI_COLOR = { pemberdayaan: C.teal, pendistribusian: C.blue };
const KATEGORI_NAMA  = { pemberdayaan: 'Pemberdayaan', pendistribusian: 'Pendistribusian' };
const SUMBER_COLOR = {
    'Zakat':               C.blue,
    'Infaq Tidak Terikat': C.blueLight,
    'Infaq Terikat':       C.yellow,
    'Qurban':              C.teal,
    'CSR':                 C.purple,
    'Ramadhan':            C.pink,
};
const BULAN_12 = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];

// Nama tampilan perwakilan (di database tetap DK Jakarta)
const NAMA_PERWAKILAN = { 'DK Jakarta': 'Jakarta' };
const namaPw = n => NAMA_PERWAKILAN[n] || n;

const charts = {};
function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

// Desimal gaya Indonesia (koma), selalu 2 angka di belakang koma
function fmtDec(n, d = 2) {
    return Number(n).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
}
// fmt, fmtRp, fmtPct memakai fungsi yang sama dengan bagian Penyaluran Program (fmtShort, fmtRp, fmtPct)
const fmt = fmtShort;
function fmtFull(n) { return 'Rp ' + Number(n).toLocaleString('id-ID', {minimumFractionDigits: 0, maximumFractionDigits: 0}); }
function fmtInt(n) { return Number(n).toLocaleString('id-ID', {minimumFractionDigits: 0, maximumFractionDigits: 0}); }
const sum = (arr, k) => arr.reduce((s, r) => s + (Number(r[k]) || 0), 0);

// Plugin: tampilkan nilai di ujung tiap bar (opsi per chart: plugins.barValueLabels.formatter / fontSize)
const barValueLabels = {
    id: 'barValueLabels',
    afterDatasetsDraw(chart, args, opts) {
        opts = opts || {};
        const { ctx } = chart;
        const horizontal = chart.options.indexAxis === 'y';
        const format = opts.formatter || (v => fmt(v));
        ctx.save();
        ctx.font = `600 ${opts.fontSize || 11}px 'Inter', sans-serif`;
        ctx.fillStyle = '#2D3748';
        ctx.textBaseline = 'middle';
        chart.data.datasets.forEach((ds, i) => {
            if (!chart.isDatasetVisible(i)) return;
            const meta = chart.getDatasetMeta(i);
            meta.data.forEach((bar, j) => {
                const v = ds.data[j];
                if (v === null || v === undefined) return;
                const text = format(v, i, j);
                if (horizontal) {
                    ctx.textAlign = 'left';
                    ctx.fillText(text, bar.x + 6, bar.y);
                } else {
                    ctx.textAlign = 'center';
                    ctx.fillText(text, bar.x, bar.y - 10);
                }
            });
        });
        ctx.restore();
    }
};

// Plugin: total di atas tumpukan batang (dataset bertipe line tidak ikut dihitung)
const stackTotalLabels = {
    id: 'stackTotalLabels',
    afterDatasetsDraw(chart) {
        const { ctx } = chart;
        const bars = chart.data.datasets
            .map((ds, i) => ({ ds, i }))
            .filter(x => x.ds.type !== 'line' && chart.isDatasetVisible(x.i));
        if (!bars.length) return;
        ctx.save();
        ctx.font = "600 10px 'Inter', sans-serif";
        ctx.fillStyle = '#2D3748';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        chart.data.labels.forEach((_, j) => {
            let total = 0, top = null;
            bars.forEach(({ ds, i }) => {
                total += Number(ds.data[j]) || 0;
                const el = chart.getDatasetMeta(i).data[j];
                if (el && (top === null || el.y < top)) top = el.y;
            });
            const first = chart.getDatasetMeta(bars[0].i).data[j];
            if (total > 0 && top !== null && first) ctx.fillText(fmt(total), first.x, top - 4);
        });
        ctx.restore();
    }
};

// Doughnut komposisi (persen di legenda, nominal di tooltip)
function buatDonut(canvasId, labels, values, warna) {
    const total = values.reduce((s, v) => s + v, 0);
    return new Chart(document.getElementById(canvasId), {
        type: 'doughnut',
        data: { labels, datasets: [{ data: values, backgroundColor: warna, borderWidth: 0 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '58%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        generateLabels: chart => chart.data.labels.map((l, i) => ({
                            text: `${l}: ${fmtPct(total ? values[i] / total * 100 : 0)}`,
                            fillStyle: warna[i],
                            strokeStyle: warna[i],
                            pointStyle: 'circle',
                            hidden: !chart.getDataVisibility(i),
                            index: i,
                        })),
                    },
                },
                tooltip: { callbacks: { label: ctx => `${ctx.label}: ${fmtFull(ctx.parsed)} (${fmtPct(total ? ctx.parsed / total * 100 : 0)})` } },
            },
        },
    });
}

function setEmpty(canvasId, isEmpty, msg) {
    const canvas = document.getElementById(canvasId);
    let el = canvas.parentElement.querySelector('.empty-state');
    if (isEmpty) {
        if (!el) { el = document.createElement('div'); el.className = 'empty-state'; canvas.after(el); }
        el.textContent = msg || 'Data belum tersedia';
        canvas.style.display = 'none';
    } else {
        if (el) el.remove();
        canvas.style.display = '';
    }
}

async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} → ${r.status}`);
    return r.json();
}

function tampilkanGalat(kpiId, canvasIds) {
    const pesan = 'Data proyeksi belum tersedia. Pastikan 01_proyeksi_2026.sql sudah diimpor ke MariaDB.';
    if (kpiId) document.getElementById(kpiId).innerHTML = `<div class="empty-state">${pesan}</div>`;
    canvasIds.forEach(id => { destroyChart(id); setEmpty(id, true, pesan); });
}

// ── NAVIGASI ─────────────────────────────────────────────────────────
const JUDUL = {
    penyaluran:  'Penyaluran Program',
    ringkasan:   'Ringkasan Target',
    program:     'Per Program',
    perwakilan:  'Per Perwakilan',
    skenario:    'Skenario 64 M',
    pengentasan: 'Pengentasan',
};
const BADGE = {
    penyaluran: 'Periode: Jan — Agt 2026',
};
const BADGE_PROYEKSI = 'Proyeksi Penyaluran 2026';

function switchSection(name, el) {
    const sec = document.getElementById('sec-' + name);
    if (!sec) return;
    document.body.classList.remove('sidebar-open');
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    sec.classList.add('active');
    (el || document.querySelector(`.nav-item[data-section="${name}"]`)).classList.add('active');
    document.getElementById('page-title').textContent = JUDUL[name] || name;
    document.getElementById('periode-badge').textContent = BADGE[name] || BADGE_PROYEKSI;
    history.replaceState(null, '', name === 'penyaluran' ? location.pathname : '#' + name);
    loadSection(name);
}
// 'penyaluran' sudah dimuat oleh penyaluran.js, jadi tidak ada di sini
function loadSection(name) {
    switch (name) {
        case 'ringkasan':   loadRingkasan(); break;
        case 'program':     loadProgram(); break;
        case 'perwakilan':  loadPerwakilan(); break;
        case 'skenario':    loadSkenario(); break;
        case 'pengentasan': loadPengentasan(); break;
    }
}

// ══════════════════════════════════════════════════════════════════════
// 3.1 RINGKASAN TARGET
// ══════════════════════════════════════════════════════════════════════
async function loadRingkasan() {
    const idCharts = ['chart-target-realisasi', 'chart-komposisi-target'];
    let d;
    try {
        d = await getJSON('/api/proyeksi/program');
    } catch (e) {
        console.error(e);
        tampilkanGalat('kpi-target', idCharts);
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));

    const prog = d.program;
    const totalNominal = Number(d.total.nominal);
    const totalPM = Number(d.total.penerima_manfaat);
    const rutin = sum(prog, 'nominal_reguler');
    const khusus = sum(prog, 'nominal_khusus');
    const realisasi = sum(prog, 'realisasi_nominal');
    const realisasiPM = sum(prog, 'realisasi_pm');
    const capaian = totalNominal ? realisasi / totalNominal * 100 : 0;
    const periode = d.bulan_terakhir ? `Jan–${BULAN_12[d.bulan_terakhir - 1]} 2026` : '2026';

    document.getElementById('kpi-target').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Target Dana Penyaluran 2026</div>
            <div class="kpi-value small">${fmtFull(totalNominal)}</div>
            <div class="kpi-sub text-muted">${fmtRp(totalNominal)}</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Target Penerima Manfaat</div>
            <div class="kpi-value">${fmtInt(totalPM)}</div>
            <div class="kpi-sub text-muted">orang · ${prog.length} pilar program</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Dana Rutin</div>
            <div class="kpi-value small">${fmtRp(rutin)}</div>
            <div class="kpi-sub text-muted">${fmtPct(totalNominal ? rutin / totalNominal * 100 : 0)} dari target</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Dana Khusus</div>
            <div class="kpi-value small">${fmtRp(khusus)}</div>
            <div class="kpi-sub text-muted">${fmtPct(totalNominal ? khusus / totalNominal * 100 : 0)} dari target</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Realisasi Dana ${periode}</div>
            <div class="kpi-value small">${fmtRp(realisasi)}</div>
            <div class="progress-bar mt-4"><div class="progress-fill blue" style="width:${Math.min(capaian, 100)}%"></div></div>
            <div class="kpi-sub text-muted">Capaian ${fmtPct(capaian)} dari target</div>
        </div>
    `;

    const kosong = d.bulan_dana_kosong.map(b => BULAN_12[b - 1]);
    document.getElementById('hint-realisasi').textContent =
        `Realisasi dana ${periode} dibandingkan target setahun.` +
        (kosong.length ? ` Data dana bulan ${kosong.join(' dan ')} belum tersedia.` : '');

    // ── Target vs Realisasi (bar horizontal) ──
    destroyChart('chart-target-realisasi');
    charts['chart-target-realisasi'] = new Chart(document.getElementById('chart-target-realisasi'), {
        type: 'bar',
        data: {
            labels: prog.map(p => p.program),
            datasets: [
                { label: 'Target 2026', data: prog.map(p => Number(p.nominal_total)), backgroundColor: C.bluePale, borderRadius: 4 },
                { label: `Realisasi ${periode}`, data: prog.map(p => Number(p.realisasi_nominal)), backgroundColor: C.blue, borderRadius: 4 },
            ],
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
                barValueLabels: { fontSize: 10 },
            },
            scales: {
                x: { beginAtZero: true, grace: '25%', ticks: { callback: v => fmtRp(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Komposisi target ──
    destroyChart('chart-komposisi-target');
    charts['chart-komposisi-target'] = buatDonut(
        'chart-komposisi-target',
        prog.map(p => p.program),
        prog.map(p => Number(p.nominal_total)),
        prog.map(p => PROGRAM_COLOR[p.program] || C.gray)
    );

    // ── Tabel ──
    document.getElementById('hint-tabel-ringkasan').textContent =
        'Realisasi PM belum dipersentasekan: definisi penerima manfaat di file proyeksi dan di data bulanan perlu disamakan dulu.';
    document.querySelector('#tbl-ringkasan tbody').innerHTML = prog.map(p => {
        const pct = Number(p.nominal_total) ? Number(p.realisasi_nominal) / Number(p.nominal_total) * 100 : 0;
        return `<tr>
            <td><span class="dot" style="background:${PROGRAM_COLOR[p.program] || C.gray}"></span>${p.program}</td>
            <td>${fmtFull(p.nominal_total)}</td>
            <td>${fmtFull(p.realisasi_nominal)}</td>
            <td><div class="flex items-center gap-2"><div class="progress-bar" style="flex:1;min-width:80px"><div class="progress-fill ${pct >= 100 ? 'green' : 'blue'}" style="width:${Math.min(pct, 100)}%"></div></div><span>${fmtPct(pct)}</span></div></td>
            <td>${fmtInt(p.penerima_manfaat)}</td>
            <td>${fmtInt(p.realisasi_pm)}</td>
        </tr>`;
    }).join('') + `<tr class="total-row">
        <td>Total</td><td>${fmtFull(totalNominal)}</td><td>${fmtFull(realisasi)}</td><td>${fmtPct(capaian)}</td><td>${fmtInt(totalPM)}</td><td>${fmtInt(realisasiPM)}</td>
    </tr>`;
}

// ══════════════════════════════════════════════════════════════════════
// 3.2 PER PROGRAM
// ══════════════════════════════════════════════════════════════════════
let SUB_ROWS = [];
let SUB_AKTIF = null;

async function loadProgram() {
    const idCharts = ['chart-rutin-khusus', 'chart-pm-program', 'chart-kategori-total', 'chart-kategori-program', 'chart-subprogram'];
    let d, sub;
    try {
        [d, sub] = await Promise.all([getJSON('/api/proyeksi/program'), getJSON('/api/proyeksi/sub-program')]);
    } catch (e) {
        console.error(e);
        tampilkanGalat(null, idCharts);
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));
    const prog = d.program;   // sudah urut dari target dana terbesar

    // ── Dana rutin vs khusus ──
    destroyChart('chart-rutin-khusus');
    charts['chart-rutin-khusus'] = new Chart(document.getElementById('chart-rutin-khusus'), {
        type: 'bar',
        data: {
            labels: prog.map(p => p.program),
            datasets: [
                { label: 'Dana Rutin',  data: prog.map(p => Number(p.nominal_reguler)), backgroundColor: C.blue,   borderRadius: 4 },
                { label: 'Dana Khusus', data: prog.map(p => Number(p.nominal_khusus)),  backgroundColor: C.yellow, borderRadius: 4 },
            ],
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
                barValueLabels: { fontSize: 10 },
            },
            scales: {
                x: { beginAtZero: true, grace: '25%', ticks: { callback: v => fmtRp(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Target PM per program ──
    const byPM = [...prog].sort((a, b) => Number(b.penerima_manfaat) - Number(a.penerima_manfaat));
    destroyChart('chart-pm-program');
    charts['chart-pm-program'] = new Chart(document.getElementById('chart-pm-program'), {
        type: 'bar',
        data: {
            labels: byPM.map(p => p.program),
            datasets: [{ data: byPM.map(p => Number(p.penerima_manfaat)), backgroundColor: byPM.map(p => PROGRAM_COLOR[p.program] || C.gray), borderRadius: 6 }],
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `${fmtInt(ctx.parsed.x)} penerima` } },
                barValueLabels: { formatter: v => fmtInt(v) },
            },
            scales: {
                x: { beginAtZero: true, grace: '20%', ticks: { callback: v => fmtInt(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Pemberdayaan vs pendistribusian ──
    const katTotal = { pemberdayaan: 0, pendistribusian: 0 };
    sub.forEach(s => { katTotal[s.kategori] += Number(s.nominal_total); });
    destroyChart('chart-kategori-total');
    charts['chart-kategori-total'] = buatDonut(
        'chart-kategori-total',
        [KATEGORI_NAMA.pemberdayaan, KATEGORI_NAMA.pendistribusian],
        [katTotal.pemberdayaan, katTotal.pendistribusian],
        [KATEGORI_COLOR.pemberdayaan, KATEGORI_COLOR.pendistribusian]
    );

    const nilaiKat = (program, kat) => sub
        .filter(s => s.program === program && s.kategori === kat)
        .reduce((s, r) => s + Number(r.nominal_total), 0);
    destroyChart('chart-kategori-program');
    charts['chart-kategori-program'] = new Chart(document.getElementById('chart-kategori-program'), {
        type: 'bar',
        data: {
            labels: prog.map(p => p.program),
            datasets: ['pemberdayaan', 'pendistribusian'].map(k => ({
                label: KATEGORI_NAMA[k],
                data: prog.map(p => nilaiKat(p.program, k)),
                backgroundColor: KATEGORI_COLOR[k],
            })),
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
            },
            scales: {
                x: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtRp(v) } },
                y: { stacked: true, ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Rincian sub-program ──
    SUB_ROWS = sub;
    const tg = document.getElementById('toggle-subprogram');
    tg.innerHTML = prog.map(p =>
        `<button class="toggle-btn" data-program="${p.program}" onclick="renderSubProgram('${p.program}')">${p.program}</button>`
    ).join('');
    renderSubProgram(prog.some(p => p.program === SUB_AKTIF) ? SUB_AKTIF : prog[0].program);
}

function renderSubProgram(nama) {
    SUB_AKTIF = nama;
    document.querySelectorAll('#toggle-subprogram .toggle-btn')
        .forEach(b => b.classList.toggle('active', b.dataset.program === nama));

    const rows = SUB_ROWS.filter(s => s.program === nama)
        .sort((a, b) => Number(b.nominal_total) - Number(a.nominal_total));

    document.getElementById('title-subprogram').textContent = `Target Dana per Sub-program — ${nama}`;
    document.getElementById('hint-subprogram').textContent =
        nama === 'Lingkungan'
            ? 'Di file proyeksi, dana Lingkungan baru ditetapkan di level program (belum dirinci per sub-program).'
            : '';

    const kategori = ['pemberdayaan', 'pendistribusian'].filter(k => rows.some(r => r.kategori === k));
    destroyChart('chart-subprogram');
    charts['chart-subprogram'] = new Chart(document.getElementById('chart-subprogram'), {
        type: 'bar',
        data: {
            labels: rows.map(r => r.sub_program),
            datasets: kategori.map(k => ({
                label: KATEGORI_NAMA[k],
                data: rows.map(r => r.kategori === k ? Number(r.nominal_total) : null),
                backgroundColor: KATEGORI_COLOR[k],
                borderRadius: 6,
            })),
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
                barValueLabels: { fontSize: 10 },
            },
            scales: {
                x: { stacked: true, beginAtZero: true, grace: '15%', ticks: { callback: v => fmtRp(v) } },
                y: { stacked: true, ticks: { font: { size: 11 } } },
            },
        },
    });

    document.querySelector('#tbl-subprogram tbody').innerHTML = rows.map(r => `<tr>
        <td>${r.sub_program}</td>
        <td><span class="dot" style="background:${KATEGORI_COLOR[r.kategori]}"></span>${KATEGORI_NAMA[r.kategori]}</td>
        <td>${fmtFull(r.nominal_reguler)}</td>
        <td>${fmtFull(r.nominal_khusus)}</td>
        <td>${fmtFull(r.nominal_total)}</td>
        <td>${fmtInt(r.penerima_manfaat)}</td>
    </tr>`).join('') + `<tr class="total-row">
        <td>Total ${nama}</td><td></td>
        <td>${fmtFull(sum(rows, 'nominal_reguler'))}</td>
        <td>${fmtFull(sum(rows, 'nominal_khusus'))}</td>
        <td>${fmtFull(sum(rows, 'nominal_total'))}</td>
        <td>${fmtInt(sum(rows, 'penerima_manfaat'))}</td>
    </tr>`;
}

// ══════════════════════════════════════════════════════════════════════
// 3.3 PER PERWAKILAN
// ══════════════════════════════════════════════════════════════════════
let PW_DATA = null;
let PW_MODE = 'nominal';

async function loadPerwakilan() {
    const idCharts = ['chart-pw-total', 'chart-pw-program'];
    try {
        PW_DATA = await getJSON('/api/proyeksi/perwakilan');
    } catch (e) {
        console.error(e);
        PW_DATA = null;
        tampilkanGalat(null, idCharts);
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));
    renderPerwakilan(PW_MODE);
}

function renderPerwakilan(mode) {
    if (!PW_DATA) return;
    PW_MODE = mode;
    document.querySelectorAll('#sec-perwakilan .toggle-btn')
        .forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

    const isRp = mode === 'nominal';
    const nilai = r => Number(isRp ? r.nominal_total : r.penerima_manfaat);
    const fNilai = isRp ? fmtRp : fmtInt;
    const fTip = isRp ? fmtFull : (v => `${fmtInt(v)} penerima`);

    const wilayah = PW_DATA.total.filter(r => r.tipe !== 'belum_dialokasi').sort((a, b) => nilai(b) - nilai(a));
    const belum = PW_DATA.total.find(r => r.tipe === 'belum_dialokasi');

    document.getElementById('title-pw-total').textContent = isRp ? 'Target Dana per Perwakilan' : 'Target Penerima Manfaat per Perwakilan';
    document.getElementById('title-pw-program').textContent = isRp ? 'Komposisi Dana per Program' : 'Komposisi Penerima Manfaat per Program';

    destroyChart('chart-pw-total');
    charts['chart-pw-total'] = new Chart(document.getElementById('chart-pw-total'), {
        type: 'bar',
        data: {
            labels: wilayah.map(r => namaPw(r.perwakilan)),
            datasets: [{
                data: wilayah.map(nilai),
                backgroundColor: wilayah.map(r => r.tipe === 'pusat' ? C.navy : C.blue),
                borderRadius: 6,
            }],
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => fTip(ctx.parsed.x) } },
                barValueLabels: { formatter: v => fNilai(v) },
            },
            scales: {
                x: { beginAtZero: true, grace: '20%', ticks: { callback: v => isRp ? fmtRp(v) : fmtInt(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    const programs = [...new Set(PW_DATA.per_program.map(r => r.program))];
    const nilaiPP = (pw, prog) => {
        const x = PW_DATA.per_program.find(r => r.perwakilan === pw && r.program === prog);
        return x ? Number(isRp ? x.nominal : x.penerima_manfaat) : 0;
    };
    destroyChart('chart-pw-program');
    charts['chart-pw-program'] = new Chart(document.getElementById('chart-pw-program'), {
        type: 'bar',
        data: {
            labels: wilayah.map(r => namaPw(r.perwakilan)),
            datasets: programs.map(p => ({
                label: p,
                data: wilayah.map(r => nilaiPP(r.perwakilan, p)),
                backgroundColor: PROGRAM_COLOR[p] || C.gray,
            })),
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fTip(ctx.parsed.x)}` } },
            },
            scales: {
                x: { stacked: true, beginAtZero: true, ticks: { callback: v => isRp ? fmtRp(v) : fmtInt(v) } },
                y: { stacked: true, ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Tabel (selalu menampilkan dana & PM) ──
    const totalDana = sum(PW_DATA.total, 'nominal_total');
    const totalPM = sum(PW_DATA.total, 'penerima_manfaat');
    const baris = (r, no, redup) => {
        const share = totalDana ? Number(r.nominal_total) / totalDana * 100 : 0;
        return `<tr${redup ? ' class="text-muted"' : ''}>
            <td>${no}</td><td>${namaPw(r.perwakilan)}</td>
            <td>${fmtFull(r.nominal_total)}</td><td>${fmtPct(share)}</td><td>${fmtInt(r.penerima_manfaat)}</td>
            <td><div class="progress-bar"><div class="progress-fill blue" style="width:${Math.max(share, 0.5)}%"></div></div></td>
        </tr>`;
    };
    document.querySelector('#tbl-perwakilan tbody').innerHTML =
        wilayah.map((r, i) => baris(r, i + 1, false)).join('') +
        (belum ? baris(belum, '–', true) : '') +
        `<tr class="total-row"><td></td><td>Total</td><td>${fmtFull(totalDana)}</td><td>100,00%</td><td>${fmtInt(totalPM)}</td><td></td></tr>`;

    document.getElementById('hint-pw').textContent = belum
        ? `"Belum Dialokasi" = selisih antara total target resmi dan rincian per perwakilan di file proyeksi (${fmtRp(belum.nominal_total)} dan ${fmtInt(belum.penerima_manfaat)} PM). Tidak ikut digambar di grafik.`
        : '';
}

// ══════════════════════════════════════════════════════════════════════
// 3.4 SKENARIO 64 M (fasing bulanan + sumber dana)
// ══════════════════════════════════════════════════════════════════════
let SK_DATA = null;
let FASING_MODE = 'semua';

async function loadSkenario() {
    const idCharts = ['chart-fasing', 'chart-sumber-total', 'chart-sumber-program'];
    try {
        SK_DATA = await getJSON('/api/proyeksi/skenario');
        if (!SK_DATA.skenario || !SK_DATA.bulanan.length) throw new Error('skenario kosong');
    } catch (e) {
        console.error(e);
        SK_DATA = null;
        tampilkanGalat('kpi-skenario', idCharts);
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));

    const sk = SK_DATA.skenario;
    const pengh = Number(sk.proyeksi_penghimpunan);
    const ops = Number(sk.proyeksi_operasional);
    const rutin = sum(SK_DATA.bulanan, 'nominal_reguler');
    const khusus = sum(SK_DATA.bulanan, 'nominal_khusus');
    const salur = rutin + khusus;

    document.getElementById('kpi-skenario').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Proyeksi Penghimpunan</div>
            <div class="kpi-value small">${fmtRp(pengh)}</div>
            <div class="kpi-sub text-muted">${fmtFull(pengh)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Proyeksi Operasional</div>
            <div class="kpi-value small">${fmtRp(ops)}</div>
            <div class="kpi-sub text-muted">${fmtFull(ops)} · ${fmtPct(pengh ? ops / pengh * 100 : 0)} dari penghimpunan</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Proyeksi Penyaluran</div>
            <div class="kpi-value small">${fmtRp(salur)}</div>
            <div class="kpi-sub text-muted">${fmtFull(salur)}</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Penyaluran Dana Rutin</div>
            <div class="kpi-value small">${fmtRp(rutin)}</div>
            <div class="kpi-sub text-muted">${fmtPct(salur ? rutin / salur * 100 : 0)} dari penyaluran</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Penyaluran Dana Khusus</div>
            <div class="kpi-value small">${fmtRp(khusus)}</div>
            <div class="kpi-sub text-muted">${fmtPct(salur ? khusus / salur * 100 : 0)} dari penyaluran</div>
        </div>
    `;

    renderFasing(FASING_MODE);

    // ── Sumber dana ──
    const sd = SK_DATA.sumber_dana;
    const namaSumber = Object.keys(SUMBER_COLOR).filter(n => sd.some(r => r.sumber_dana === n));
    const totalSumber = n => sd.filter(r => r.sumber_dana === n).reduce((s, r) => s + Number(r.nominal), 0);
    destroyChart('chart-sumber-total');
    charts['chart-sumber-total'] = buatDonut(
        'chart-sumber-total',
        namaSumber,
        namaSumber.map(totalSumber),
        namaSumber.map(n => SUMBER_COLOR[n])
    );

    const totalProgram = p => sd.filter(r => r.program === p).reduce((s, r) => s + Number(r.nominal), 0);
    const programs = [...new Set(sd.map(r => r.program))].sort((a, b) => totalProgram(b) - totalProgram(a));
    destroyChart('chart-sumber-program');
    charts['chart-sumber-program'] = new Chart(document.getElementById('chart-sumber-program'), {
        type: 'bar',
        data: {
            labels: programs,
            datasets: namaSumber.map(n => ({
                label: n,
                data: programs.map(p => sd.filter(r => r.program === p && r.sumber_dana === n).reduce((s, r) => s + Number(r.nominal), 0)),
                backgroundColor: SUMBER_COLOR[n],
            })),
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
            },
            scales: {
                x: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtRp(v) } },
                y: { stacked: true, ticks: { font: { size: 11 } } },
            },
        },
    });
}

function renderFasing(mode) {
    if (!SK_DATA) return;
    FASING_MODE = mode;
    document.querySelectorAll('#sec-skenario .toggle-btn')
        .forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

    const field = { semua: 'nominal_total', reguler: 'nominal_reguler', khusus: 'nominal_khusus' }[mode];
    const programs = [...new Set(SK_DATA.bulanan.map(r => r.program))];

    const datasets = programs.map(p => ({
        type: 'bar',
        label: p,
        data: BULAN_12.map((_, i) => {
            const r = SK_DATA.bulanan.find(x => x.program === p && x.bulan === i + 1);
            return r ? Number(r[field]) : 0;
        }),
        backgroundColor: PROGRAM_COLOR[p] || C.gray,
        stack: 'target',
        order: 2,
    }));

    if (mode === 'semua') {
        datasets.push({
            type: 'line',
            label: 'Realisasi Dana',
            data: BULAN_12.map((_, i) => {
                const r = SK_DATA.realisasi.find(x => x.bulan === i + 1);
                return r && r.dana !== null ? Number(r.dana) : null;
            }),
            borderColor: C.navy,
            backgroundColor: C.navy,
            borderWidth: 2.5,
            pointRadius: 4,
            tension: 0,
            spanGaps: false,
            order: 1,
        });
    }

    document.getElementById('hint-fasing').textContent = mode === 'semua'
        ? 'Batang = target skenario 64 M per program; garis = realisasi dana seluruh program (bulan tanpa data dana tidak digambar).'
        : 'Batang = target dana per program. Realisasi tidak dipisah rutin/khusus, jadi hanya ditampilkan pada pilihan Semua Dana.';

    destroyChart('chart-fasing');
    charts['chart-fasing'] = new Chart(document.getElementById('chart-fasing'), {
        type: 'bar',
        data: { labels: BULAN_12, datasets },
        plugins: [stackTotalLabels],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: {
                    label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.y)}`,
                    footer: items => 'Total target: ' + fmtFull(items.filter(i => i.dataset.type !== 'line').reduce((s, i) => s + i.parsed.y, 0)),
                } },
            },
            scales: {
                x: { stacked: true },
                y: { stacked: true, beginAtZero: true, grace: '12%', ticks: { callback: v => fmtRp(v) } },
            },
        },
    });
}

// ══════════════════════════════════════════════════════════════════════
// 3.5 PENGENTASAN
// ══════════════════════════════════════════════════════════════════════
async function loadPengentasan() {
    let rows;
    try {
        rows = await getJSON('/api/proyeksi/pengentasan');
        if (!rows.length) throw new Error('pengentasan kosong');
    } catch (e) {
        console.error(e);
        tampilkanGalat('kpi-pengentasan', ['chart-pengentasan']);
        return;
    }
    setEmpty('chart-pengentasan', false);

    const total = sum(rows, 'jumlah_jiwa');
    const top = rows[0];

    document.getElementById('kpi-pengentasan').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Target Penerima Pengentasan</div>
            <div class="kpi-value">${fmtInt(total)}</div>
            <div class="kpi-sub text-muted">jiwa · 2026</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Alokasi Terbesar</div>
            <div class="kpi-value">${namaPw(top.perwakilan)}</div>
            <div class="kpi-sub text-muted">${fmtInt(top.jumlah_jiwa)} jiwa · ${fmtPct(top.persen)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Jumlah Perwakilan</div>
            <div class="kpi-value">${rows.length}</div>
            <div class="kpi-sub text-muted">termasuk Kantor Pusat</div>
        </div>
    `;

    destroyChart('chart-pengentasan');
    charts['chart-pengentasan'] = new Chart(document.getElementById('chart-pengentasan'), {
        type: 'bar',
        data: {
            labels: rows.map(r => namaPw(r.perwakilan)),
            datasets: [{
                data: rows.map(r => Number(r.jumlah_jiwa)),
                backgroundColor: rows.map(r => r.perwakilan === 'Kantor Pusat' ? C.navy : C.blue),
                borderRadius: 6,
            }],
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `${fmtInt(ctx.parsed.x)} jiwa (${fmtPct(rows[ctx.dataIndex].persen)})` } },
                barValueLabels: { formatter: v => fmtInt(v) },
            },
            scales: {
                x: { beginAtZero: true, grace: '15%', ticks: { callback: v => fmtInt(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    document.querySelector('#tbl-pengentasan tbody').innerHTML = rows.map((r, i) => `<tr>
        <td>${i + 1}</td><td>${namaPw(r.perwakilan)}</td><td>${fmtInt(r.jumlah_jiwa)}</td><td>${fmtPct(r.persen)}</td>
        <td><div class="progress-bar"><div class="progress-fill blue" style="width:${Math.max(r.persen, 0.5)}%"></div></div></td>
    </tr>`).join('') + `<tr class="total-row"><td></td><td>Total</td><td>${fmtInt(total)}</td><td>100,00%</td><td></td></tr>`;
}

// Buka submenu langsung dari URL, mis. /penyaluran#ringkasan
function bukaDariHash() {
    const h = location.hash.slice(1) || 'penyaluran';
    const aktif = document.querySelector('.section.active');
    if (JUDUL[h] && (!aktif || aktif.id !== 'sec-' + h)) switchSection(h);
}

// ══════════════════════════════════════════════════════════════════════
// 4. SIDEBAR (MOBILE) & INISIALISASI
// ══════════════════════════════════════════════════════════════════════
function toggleSidebar() {
    document.body.classList.toggle('sidebar-open');
}

document.addEventListener('DOMContentLoaded', () => {
    loadPenyaluran();
    bukaDariHash();
});
window.addEventListener('hashchange', bukaDariHash);