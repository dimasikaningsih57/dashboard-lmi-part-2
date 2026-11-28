/**
 * Dashboard DOD — LMI
 */

const C = {
    navy:      '#1B2A4A',
    blue:      '#2E5FA1',
    blueLight: '#4A90D9',
    bluePale:  '#B8D4F0',
    yellow:    '#F5A623',
    teal:      '#0D9488',
    red:       '#E74C3C',
    orange:    '#F39C12',
    green:     '#27AE60',
    purple:    '#8E44AD',
    gray:      '#95A5A6',
    pink:      '#E91E8C',
};

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
// Target penghimpunan per tahun (Rp). Tampil sebagai keterangan kecil di kartu Penghimpunan saat tanpa perbandingan.
const TARGET_PENGHIMPUNAN = { 2026: 80000000000 };

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#718096';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.backgroundColor = '#1B2A4A';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

const charts = {};
function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

const $ = id => document.getElementById(id);

// Desimal gaya Indonesia (koma), selalu 2 angka di belakang koma
function fmtDec(n, d = 2) {
    return Number(n).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmt(n) {
    if (n >= 1e9) return fmtDec(n/1e9) + ' M';
    if (n >= 1e6) return (n/1e6).toFixed(0) + ' Jt';
    if (n >= 1e3) return (n/1e3).toFixed(0) + ' Rb';
    return n.toLocaleString('id-ID');
}
function fmtRp(n) { return 'Rp ' + fmt(n); }
function fmtPct(n) { return fmtDec(n) + '%'; }
function fmtFull(n) { return 'Rp ' + Number(n).toLocaleString('id-ID', {minimumFractionDigits: 0, maximumFractionDigits: 0}); }
// Label sumbu rupiah: "20 M", "2,5 M", "500 Jt" (tanpa "Rp" dan tanpa ",00")
function fmtAxis(n) {
    const a = Math.abs(n);
    if (a >= 1e9) return Number(n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M';
    if (a >= 1e6) return Number(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' Jt';
    return Number(n).toLocaleString('id-ID');
}
const sum = (arr, k) => arr.reduce((s, r) => s + (Number(r[k]) || 0), 0);

// ── STATE FILTER ──────────────────────────────────────────────────────
const state = {
    tahun: null,                 // tahun utama (default: tahun terbaru di database)
    banding: null,               // tahun pembanding (null = tanpa perbandingan)
    dari: 1,                     // bulan awal rentang
    sampai: 12,                  // bulan akhir rentang (default: bulan terakhir di database)
    periode: [],                 // dari /api/periode: [{tahun, bulan_terakhir}]
    jenisPerwakilan: 'semua_dana',
    jenisACR: 'zakat',
};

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
// Plugin: nilai di tiap titik line chart (opsi: plugins.lineValueLabels.formatter / fontSize)
// Titik tertinggi di tiap bulan: label di atas. Yang lebih rendah: label di bawah titik kalau muat
// di atas garis 0, kalau tidak muat dipindah ke sisi kanan titik. Dataset dengan noLabel: true dilewati.
const lineValueLabels = {
    id: 'lineValueLabels',
    afterDatasetsDraw(chart, args, opts) {
        opts = opts || {};
        const { ctx, chartArea } = chart;
        const format = opts.formatter || (v => fmt(v));
        const fontSize = opts.fontSize || 11;
        const setengah = fontSize / 2 + 1;   // perkiraan setengah tinggi teks
        ctx.save();
        ctx.font = `600 ${fontSize}px 'Inter', sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.fillStyle = '#2D3748';
        chart.data.datasets.forEach((ds, i) => {
            if (!chart.isDatasetVisible(i) || ds.noLabel) return;
            chart.getDatasetMeta(i).data.forEach((pt, j) => {
                const v = ds.data[j];
                if (v === null || v === undefined) return;
                const tertinggi = chart.data.datasets.every((o, k) => {
                    if (k === i || !chart.isDatasetVisible(k) || o.data[j] == null) return true;
                    return Number(v) > Number(o.data[j]) || (Number(v) === Number(o.data[j]) && i < k);
                });

                let x = pt.x, y, align = 'center';
                if (tertinggi) {
                    y = pt.y - 14;
                } else if (pt.y + 14 + setengah <= chartArea.bottom - 2) {
                    y = pt.y + 14;                                   // muat di bawah titik
                } else {
                    align = 'left';                                  // tidak muat: taruh di kanan titik
                    x = pt.x + 11;
                    y = Math.min(pt.y, chartArea.bottom - setengah - 2);
                }

                const text = format(v, i, j);
                ctx.textAlign = align;
                ctx.strokeText(text, x, y);
                ctx.fillText(text, x, y);
            });
        });
        ctx.restore();
    }
};
// Plugin: total di atas tumpukan batang (opsi: plugins.stackTotalLabels.formatter)
const stackTotalLabels = {
    id: 'stackTotalLabels',
    afterDatasetsDraw(chart, args, opts) {
        opts = opts || {};
        const { ctx } = chart;
        const format = opts.formatter || (v => fmt(v));
        const bars = chart.data.datasets
            .map((ds, i) => ({ ds, i }))
            .filter(x => chart.isDatasetVisible(x.i));
        if (!bars.length) return;
        ctx.save();
        ctx.font = "600 11px 'Inter', sans-serif";
        ctx.fillStyle = '#2D3748';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        chart.data.labels.forEach((_, j) => {
            let total = 0, top = null;
            bars.forEach(({ ds, i }) => {
                total += Number(ds.data[j]) || 0;
                const bar = chart.getDatasetMeta(i).data[j];
                if (bar && (top === null || bar.y < top)) top = bar.y;
            });
            const first = chart.getDatasetMeta(bars[0].i).data[j];
            if (total > 0 && top !== null && first) ctx.fillText(format(total), first.x, top - 4);
        });
        ctx.restore();
    }
};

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

// ── DATA & FILTER ─────────────────────────────────────────────────────
// Semua endpoint DoD menerima ?tahun=&dari=&sampai= (lihat app.py)
async function getData(path, tahun = state.tahun, extra = '') {
    const r = await fetch(`${path}?tahun=${tahun}&dari=${state.dari}&sampai=${state.sampai}${extra}`);
    if (!r.ok) throw new Error(`${path} → ${r.status}`);
    return r.json();
}

// Label rentang yang dipakai di judul/KPI: dipotong di bulan terakhir yang ada datanya.
// Kalau seluruh rentang yang dipilih di luar data, tampilkan rentang pilihan (untuk pesan "belum tersedia").
const labelRentang = () => {
    const ada = Math.min(state.sampai, bulanTerakhir(state.tahun));
    const akhir = state.dari > ada ? state.sampai : ada;
    return state.dari === akhir
        ? MONTHS[state.dari - 1]
        : `${MONTHS[state.dari - 1]}–${MONTHS[akhir - 1]}`;
};

function bulanTerakhir(tahun) {
    const p = state.periode.find(x => x.tahun === tahun);
    return p ? p.bulan_terakhir : 12;
}

// Isi ulang dropdown filter sesuai state (12 bulan selalu tersedia, termasuk yang datanya belum ada)
function isiFilter() {
    const tahunList = state.periode.map(p => p.tahun);
    const opt = (v, teks, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${teks}</option>`;

    $('filter-tahun').innerHTML = [...tahunList].reverse().map(t => opt(t, t, t === state.tahun)).join('');

    const opsiBulan = pilih => MONTHS.map((m, i) => opt(i + 1, m, i + 1 === pilih)).join('');
    $('filter-dari').innerHTML = opsiBulan(state.dari);
    $('filter-sampai').innerHTML = opsiBulan(state.sampai);

    const lain = tahunList.filter(t => t !== state.tahun).reverse();
    $('filter-banding').innerHTML = opt('', 'Tanpa perbandingan', state.banding === null)
        + lain.map(t => opt(t, t, t === state.banding)).join('');
    $('filter-banding').disabled = lain.length === 0;
}

// Default: tahun terbaru, Januari s.d. bulan terakhir yang ada di database, tanpa perbandingan
async function initFilter() {
    state.periode = await fetch('/api/periode').then(r => r.json()).catch(() => []);
    if (!state.periode.length) return;
    state.tahun = Math.max(...state.periode.map(p => p.tahun));
    state.dari = 1;
    state.sampai = bulanTerakhir(state.tahun);
    state.banding = null;
    isiFilter();
}

function onFilterChange() {
    const tahun = parseInt($('filter-tahun').value, 10);
    let dari = parseInt($('filter-dari').value, 10);
    let sampai = parseInt($('filter-sampai').value, 10);
    const banding = $('filter-banding').value ? parseInt($('filter-banding').value, 10) : null;

    if (dari > sampai) {                    // rentang terbalik: ikuti dropdown yang baru diubah
        if (dari !== state.dari) sampai = dari; else dari = sampai;
    }

    state.tahun = tahun;
    state.dari = dari;
    state.sampai = sampai;
    state.banding = banding === tahun ? null : banding;
    isiFilter();
    reloadAll();
}

function reloadAll() {
    const aktif = document.querySelector('.section.active');
    if (aktif) loadSection(aktif.id.replace('sec-', ''));
}
function toggleSidebar() {
    document.body.classList.toggle('sidebar-open');
}
function switchSection(name, el) {
    document.body.classList.remove('sidebar-open');
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('sec-' + name).classList.add('active');
    el.classList.add('active');
    const titles = {keuangan:'Keuangan', perwakilan:'Perwakilan', acr:'Rasio Penyaluran', sdm:'SDM & Kinerja'};
    document.getElementById('page-title').textContent = titles[name] || name;
    loadSection(name);
}

// Banner peringatan kalau rentang bulan yang dipilih melewati bulan terakhir yang ada datanya
function tampilkanPeringatan(name) {
    const aktif = document.getElementById('sec-' + name);
    if (!aktif) return;
    const pesan = [];
    const cek = t => {
        const ada = bulanTerakhir(t);
        if (state.sampai > ada) {
            const awal = Math.max(state.dari, ada + 1);
            const bln = awal === state.sampai ? MONTHS[awal - 1] : `${MONTHS[awal - 1]}–${MONTHS[state.sampai - 1]}`;
            pesan.push(`Data ${bln} ${t} belum tersedia`);
        }
    };
    cek(state.tahun);
    if (state.banding !== null) cek(state.banding);

    let el = $('peringatan-data');
    if (!pesan.length) { if (el) el.remove(); return; }
    if (!el) {
        el = document.createElement('div');
        el.id = 'peringatan-data';
        el.style.cssText = 'background:#FFF8E6;border:1px solid #F5A623;color:#7A5200;border-radius:8px;padding:10px 14px;margin-bottom:16px;font-size:13px;';
    }
    el.textContent = '⚠ ' + pesan.join('. ') + '. Grafik dan angka hanya mencakup bulan yang datanya sudah ada.';
    aktif.prepend(el);
}

function loadSection(name) {
    if (state.tahun === null) return;
    tampilkanPeringatan(name);
    switch(name) {
        case 'keuangan':   loadKeuangan(); break;
        case 'perwakilan': loadPerwakilan(state.jenisPerwakilan); loadDanaAmil(); break;
        case 'acr':        loadACR(state.jenisACR); break;
        case 'sdm':        loadSDM(); break;
    }
}

// ══════════════════════════════════════════════════════════════════════
// KEUANGAN
// ══════════════════════════════════════════════════════════════════════
const SINGKAT_BIAYA = {
    'Beban Pegawai': 'Pegawai',
    'Beban Pengembangan': 'Pengembangan',
    'Beban Perjalanan Dinas': 'Dinas',
    'Beban Operasional Kantor': 'Ops Kantor',
    'Beban Habis Pakai': 'Habis Pakai',
    'Beban Cetak': 'Cetak',
    'Beban Administrasi': 'Administrasi',
    'Beban Pajak': 'Pajak',
    'Beban BBM dan Tol': 'BBM & Tol',
    'Beban Pengiriman': 'Pengiriman',
    'Beban Pengadaan Aset': 'Aset',
    'Beban Perbaikan': 'Perbaikan',
};
const singkat = k => SINGKAT_BIAYA[k] || k.replace('Beban ', '');

async function loadKeuangan() {
    const th = state.tahun;
    const tb = state.banding;
    const rentang = labelRentang();
    const idCharts = ['chart-rasio-bulanan', 'chart-rkat', 'chart-biaya'];

    let rasio, rkat, biaya, rasioB = null, rkatB = [];
    try {
        [rasio, rkat, biaya] = await Promise.all([
            getData('/api/rasio-operasional'),
            getData('/api/overview-rkat'),
            getData('/api/struktur-biaya'),
        ]);
        if (tb !== null) {
            [rasioB, rkatB] = await Promise.all([
                getData('/api/rasio-operasional', tb),
                getData('/api/overview-rkat', tb),
            ]);
        }
    } catch (e) {
        console.error(e);
        $('kpi-rasio').innerHTML = `<div class="empty-state">Data keuangan belum bisa dimuat</div>`;
        idCharts.forEach(id => { destroyChart(id); setEmpty(id, true, 'Data belum bisa dimuat'); });
        return;
    }

    if (rasio.bulanan.length === 0) {
        const pesan = `Data keuangan ${th} (${rentang}) belum tersedia`;
        $('kpi-rasio').innerHTML = `<div class="empty-state">${pesan}</div>`;
        $('hint-banding').textContent = '';
        idCharts.forEach(id => { destroyChart(id); setEmpty(id, true, pesan); });
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));

    const bandingAda = tb !== null && rasioB.bulanan.length > 0;

    // ── 8 KPI ──
    const ph = rasio.total.penghimpunan;
    const op = rasio.total.operasional;
    const target = Number(rasio.total.target_rasio);
    const realisasiRasio = ph ? op / ph * 100 : 0;
    const targetMet = realisasiRasio < target;
    const rasioIdeal = 1;

    const rkatTotal = sum(rkat, 'rkat');
    const realTotal = sum(rkat, 'realisasi');
    const pctRkat = rkatTotal ? realTotal / rkatTotal * 100 : null;

    const pct = (a, b) => (a != null && b) ? ((a - b) / b * 100) : null;
    const pctPH = bandingAda ? pct(ph, rasioB.total.penghimpunan) : null;
    const pctOp = bandingAda ? pct(op, rasioB.total.operasional) : null;
    const pctRk = bandingAda && rkatB.length ? pct(rkatTotal, sum(rkatB, 'rkat')) : null;
    const pctRe = bandingAda && rkatB.length ? pct(realTotal, sum(rkatB, 'realisasi')) : null;
    const capaian = (pctPH !== null && pctPH !== 0 && pctOp !== null) ? pctOp / pctPH : null;

    // naikBagus: true = naik itu baik (hijau), false = naik itu buruk (merah), null = netral
    const sub = (p, naikBagus) => {
        if (tb === null) return '';
        if (p === null) return `<div class="kpi-sub text-muted">Data ${tb} belum tersedia</div>`;
        const naik = p >= 0;
        const kelas = naikBagus === null ? 'text-muted' : (naik === naikBagus ? 'up' : 'down');
        return `<div class="kpi-sub ${kelas}">${naik ? '▲' : '▼'} ${fmtDec(Math.abs(p))}% vs ${tb}</div>`;
    };
    const subCapaian = capaian !== null
        ? `<div class="kpi-sub" style="color:${capaian < rasioIdeal ? '#0D9488' : '#E74C3C'}">${capaian < rasioIdeal ? 'Ideal (< 1)' : 'Di atas ideal'}</div>`
        : `<div class="kpi-sub text-muted">${tb === null ? 'Pilih tahun pembanding di filter' : `Data ${tb} belum tersedia`}</div>`;
    const targetPH = TARGET_PENGHIMPUNAN[th];
    const subTarget = targetPH ? `<div class="kpi-sub text-muted">Target ${th}: ${fmtFull(targetPH)}</div>` : '';
    $('kpi-rasio').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Penghimpunan ${rentang} ${th}</div>
            <div class="kpi-value small">${fmtFull(ph)}</div>
            ${tb === null ? subTarget : sub(pctPH, true)}
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Operasional ${rentang} ${th}</div>
            <div class="kpi-value small">${fmtFull(op)}</div>
            ${sub(pctOp, false)}
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">RKAT ${rentang} ${th}</div>
            <div class="kpi-value small">${rkat.length ? fmtFull(rkatTotal) : '-'}</div>
            ${sub(pctRk, true)}
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Realisasi Pengeluaran ${rentang} ${th}</div>
            <div class="kpi-value small">${rkat.length ? fmtFull(realTotal) : '-'}</div>
            ${pctRkat === null ? '' : `<div class="kpi-sub text-muted">Terpakai ${fmtPct(pctRkat)} dari RKAT</div>`}
            ${sub(pctRe, false)}
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Target Rasio Operasional</div>
            <div class="kpi-value">${fmtDec(target)}%</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Realisasi Rasio</div>
            <div class="kpi-value">${fmtDec(realisasiRasio)}%</div>
            <div class="kpi-sub" style="color:${targetMet ? '#0D9488' : '#E74C3C'}">${targetMet ? 'Mencapai target' : 'Belum mencapai target'}</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Rasio Pertumbuhan Ideal</div>
            <div class="kpi-value">&lt; ${rasioIdeal}</div>
        </div>
        <div class="kpi-card ${capaian === null ? '' : (capaian < rasioIdeal ? 'accent-teal' : 'accent-red')}">
            <div class="kpi-label">Capaian Rasio Pertumbuhan</div>
            <div class="kpi-value">${capaian === null ? '-' : fmtDec(capaian)}</div>
            ${subCapaian}
        </div>
    `;

    // ── Line chart Penghimpunan vs Operasional per bulan ──
    $('title-rasio-bulanan').textContent =
        `Penghimpunan vs Operasional per Bulan (${rentang} ${th}${tb !== null ? ` vs ${tb}` : ''})`;
    $('hint-banding').textContent = tb === null ? '' : (bandingAda
        ? (rasioB.ada_dummy ? `Data ${tb} masih dummy (bukan data asli).` : '')
        : `Data ${tb} untuk periode ini belum tersedia.`);

    // hanya bulan yang ada datanya (di tahun utama atau tahun pembanding)
    const bulanRange = [];
    for (let b = state.dari; b <= state.sampai; b++) {
        if (rasio.bulanan.some(r => r.bulan === b) || (bandingAda && rasioB.bulanan.some(r => r.bulan === b))) bulanRange.push(b);
    }
    const seri = (data, kolom) => bulanRange.map(b => {
        const r = data.bulanan.find(x => x.bulan === b);
        return r ? Number(r[kolom]) : null;
    });
    const gaya = { borderWidth: 3, cubicInterpolationMode: 'monotone', pointRadius: 5 };
    const gayaBanding = { borderWidth: 2, borderDash: [6, 4], cubicInterpolationMode: 'monotone', pointRadius: 3 };
    const sufiks = (t) => tb !== null ? ` ${t}` : '';

    const datasetsLine = [
        { label: 'Penghimpunan' + sufiks(th), data: seri(rasio, 'penghimpunan'), borderColor: C.blue, backgroundColor: C.blue, pointBackgroundColor: C.blue, ...gaya },
        { label: 'Operasional' + sufiks(th), data: seri(rasio, 'operasional'), borderColor: C.orange, backgroundColor: C.orange, pointBackgroundColor: C.orange, ...gaya },
    ];
    if (bandingAda) {
        datasetsLine.push(
            { label: `Penghimpunan ${tb}`, data: seri(rasioB, 'penghimpunan'), borderColor: C.blueLight, backgroundColor: C.blueLight, pointBackgroundColor: C.blueLight, ...gayaBanding },
            { label: `Operasional ${tb}`, data: seri(rasioB, 'operasional'), borderColor: '#D35400', backgroundColor: '#D35400', pointBackgroundColor: '#D35400', ...gayaBanding },        );
    }

    destroyChart('chart-rasio-bulanan');
    charts['chart-rasio-bulanan'] = new Chart($('chart-rasio-bulanan'), {
        type: 'line',
        data: { labels: bulanRange.map(b => MONTHS[b - 1]), datasets: datasetsLine },
        plugins: bandingAda ? [] : [lineValueLabels],     // mode perbandingan: nilai lewat tooltip saja
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 16, right: 24, left: 8 } },
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.y)}` } },
            },
            scales: {
                y: { beginAtZero: true, grace: '12%', ticks: { callback: v => fmtAxis(v) } },
                x: { offset: true, ticks: { padding: 10 } },
            },
        },
    });

    // ── Overview RKAT vs Realisasi (bar horizontal) ──
    destroyChart('chart-rkat');
    $('title-rkat').textContent = `Overview RKAT ${th} (${rentang})`;
    if (rkat.length === 0) {
        setEmpty('chart-rkat', true, `Data RKAT ${th} (${rentang}) belum tersedia`);
    } else {
        rkat.sort((a, b) => Number(a.rkat) - Number(b.rkat));   // batang terkecil di atas
        charts['chart-rkat'] = new Chart($('chart-rkat'), {
            type: 'bar',
            data: {
                labels: rkat.map(r => r.pos_anggaran),
                datasets: [
                    { label: 'RKAT', data: rkat.map(r => Number(r.rkat)), backgroundColor: C.bluePale, borderRadius: 6 },
                    { label: 'Realisasi', data: rkat.map(r => Number(r.realisasi)), backgroundColor: C.blue, borderRadius: 6 },
                ]
            },
            plugins: [barValueLabels],
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
                    barValueLabels: {
                        formatter: (v, di, i) => (di === 1 && rkat[i].rkat)
                            ? `${fmt(v)} (${fmtPct(v / rkat[i].rkat * 100)})`
                            : fmt(v),
                    },
                },
                scales: { x: { beginAtZero: true, grace: '40%', ticks: { callback: v => fmtAxis(v) } } },
            },
        });
    }

    // ── Struktur Biaya Operasional (horizontal, nama disingkat, terkecil di atas) ──
    destroyChart('chart-biaya');
    $('title-biaya').textContent = `Struktur Biaya Operasional ${th} (${rentang})`;
    if (biaya.length === 0) {
        setEmpty('chart-biaya', true, `Data struktur biaya ${th} (${rentang}) belum tersedia`);
    } else {
        biaya.sort((a, b) => Number(a.nominal) - Number(b.nominal));   // batang terkecil di atas
        const totalBiaya = sum(biaya, 'nominal');
        const porsi = v => totalBiaya ? v / totalBiaya * 100 : 0;
        charts['chart-biaya'] = new Chart($('chart-biaya'), {
            type: 'bar',
            data: {
                labels: biaya.map(b => singkat(b.kategori)),
                datasets: [{ label: String(th), data: biaya.map(b => Number(b.nominal)), backgroundColor: C.blue, borderRadius: 4 }],
            },
            plugins: [barValueLabels],
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { callbacks: {
                        title: items => biaya[items[0].dataIndex].kategori,
                        label: ctx => `${fmtFull(ctx.parsed.x)} (${fmtPct(porsi(ctx.parsed.x))})`,
                    } },
                    barValueLabels: { fontSize: 10, formatter: v => `${fmt(v)} (${fmtPct(porsi(v))})` },
                },
                scales: {
                    x: { beginAtZero: true, grace: '30%', ticks: { callback: v => fmtAxis(v) } },
                    y: { ticks: { font: { size: 11 } } },
                },
            },
        });
    }
}

// ══════════════════════════════════════════════════════════════════════
// PERWAKILAN: rasio operasional + summary dana amil
// ══════════════════════════════════════════════════════════════════════
// Nama tampilan perwakilan (DKJ / JAKARTA / Jakarta di database → "Jakarta")
const namaPw = n => /^(jakarta|dkj)$/i.test(String(n).trim()) ? 'Jakarta' : n;
const BATAS_RASIO = 10; // <= 10% hijau, > 10% merah

// ── PERBANDINGAN ANTAR TAHUN UNTUK TAB SELAIN KEUANGAN ────────────────
// Selisih persen a terhadap b (null kalau salah satunya tidak ada)
const pctBeda = (a, b) => (a != null && b) ? ((a - b) / b * 100) : null;

// Baris kecil "▲ 11,11% vs 2025" di bawah angka KPI.
// naikBagus: true = naik itu baik (hijau), false = naik itu buruk (merah), null = netral.
// satuan: '%' untuk selisih persen, ' poin' untuk selisih angka yang sudah berupa persen (mis. rasio).
function subVs(p, naikBagus, satuan = '%') {
    const tb = state.banding;
    if (tb === null) return '';
    if (p === null) return `<div class="kpi-sub text-muted">Data ${tb} belum tersedia</div>`;
    const sama = Math.abs(p) < 0.005;          // tampil 0,00 → tidak naik dan tidak turun
    const naik = p >= 0;
    const kelas = (naikBagus === null || sama) ? 'text-muted' : (naik === naikBagus ? 'up' : 'down');
    const simbol = sama ? '▬' : (naik ? '▲' : '▼');
    return `<div class="kpi-sub ${kelas}">${simbol} ${fmtDec(Math.abs(p))}${satuan} vs ${tb}</div>`;
}

async function loadPerwakilan(jenis, btn) {
    if (btn) {
        btn.parentElement.querySelectorAll('.toggle-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
    }
    if (jenis) state.jenisPerwakilan = jenis;
    const tb = state.banding;

    let raw, rawB = [];
    try {
        raw = await getData('/api/rasio-perwakilan', state.tahun, `&jenis=${state.jenisPerwakilan}`);
        if (tb !== null) rawB = await getData('/api/rasio-perwakilan', tb, `&jenis=${state.jenisPerwakilan}`).catch(() => []);
    } catch (e) {
        console.error(e);
        raw = [];
    }
    destroyChart('chart-perwakilan');
    if (raw.length === 0) {
        setEmpty('chart-perwakilan', true, `Data perwakilan ${state.tahun} (${labelRentang()}) belum tersedia`);
        return;
    }
    setEmpty('chart-perwakilan', false);

    // paling efisien (rasio terendah) di atas
    const data = raw.map(d => ({ ...d, rasio: Number(d.rasio) })).sort((a, b) => a.rasio - b.rasio);
    const warna = r => r <= BATAS_RASIO ? C.teal : C.red;
    const rasioB = {};
    rawB.forEach(d => { rasioB[namaPw(d.perwakilan)] = Number(d.rasio); });

    const datasets = [{
        label: tb === null ? 'Rasio Operasional' : `Rasio Operasional ${state.tahun}`,
        data: data.map(d => d.rasio),
        backgroundColor: data.map(d => warna(d.rasio)),
        borderRadius: 6,
    }];
    if (tb !== null) {
        datasets.push({
            label: `Rasio Operasional ${tb}`,
            data: data.map(d => rasioB[namaPw(d.perwakilan)] ?? null),
            backgroundColor: C.gray,
            borderRadius: 6,
        });
    }

    // mode perbandingan: legenda manual karena batang tahun utama berwarna hijau/merah per perwakilan
    const legend = tb === null ? { display: false } : {
        position: 'top',
        labels: {
            generateLabels: chart => [
                { text: `${state.tahun} (hijau = efisien, merah = tidak efisien)`, fillStyle: C.teal, strokeStyle: C.teal, pointStyle: 'circle', hidden: !chart.isDatasetVisible(0), datasetIndex: 0 },
                { text: rawB.length ? String(tb) : `${tb} (data belum tersedia)`, fillStyle: C.gray, strokeStyle: C.gray, pointStyle: 'circle', hidden: !chart.isDatasetVisible(1), datasetIndex: 1 },
            ],
        },
    };

    charts['chart-perwakilan'] = new Chart($('chart-perwakilan'), {
        type: 'bar',
        data: { labels: data.map(d => namaPw(d.perwakilan)), datasets },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend,
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtPct(ctx.parsed.x)}` } },
                barValueLabels: { fontSize: tb === null ? 11 : 10, formatter: v => fmtPct(v) },
            },
            scales: { x: { beginAtZero: true, grace: '15%' } },
        },
    });
}

async function loadDanaAmil() {
    const th = state.tahun;
    const tb = state.banding;
    let rows, rowsB = [];
    try {
        rows = await getData('/api/dana-amil');
        if (tb !== null) rowsB = await getData('/api/dana-amil', tb).catch(() => []);
    } catch (e) {
        console.error(e);
        rows = [];
    }
    const tbody = document.querySelector('#tbl-dana-amil tbody');
    destroyChart('chart-dana-amil');
    if (rows.length === 0) {
        const pesan = `Data dana amil ${state.tahun} (${labelRentang()}) belum tersedia`;
        setEmpty('chart-dana-amil', true, pesan);
        tbody.innerHTML = `<tr><td colspan="6" class="text-muted">${pesan}</td></tr>`;
        return;
    }
    setEmpty('chart-dana-amil', false);

    // batang terkecil di atas: urut PHP Hak Amil dari yang terkecil
    rows.sort((a, b) => Number(a.php_hak_amil) - Number(b.php_hak_amil));

    // data tahun pembanding dicocokkan per perwakilan
    const byPw = {};
    rowsB.forEach(r => { byPw[namaPw(r.perwakilan)] = r; });
    const nilaiB = (r, kolom) => {
        const b = byPw[namaPw(r.perwakilan)];
        return b ? Number(b[kolom]) : null;
    };

    const datasets = [
        { label: tb === null ? 'PHP Hak Amil' : `PHP Hak Amil ${th}`, data: rows.map(r => Number(r.php_hak_amil)), backgroundColor: C.blue, borderRadius: 4 },
        { label: tb === null ? 'Penyaluran Hak Amil' : `Penyaluran Hak Amil ${th}`, data: rows.map(r => Number(r.penyaluran_hak_amil)), backgroundColor: C.yellow, borderRadius: 4 },
    ];
    if (tb !== null) {
        datasets.push(
            { label: `PHP Hak Amil ${tb}`, data: rows.map(r => nilaiB(r, 'php_hak_amil')), backgroundColor: C.bluePale, borderRadius: 4 },
            { label: `Penyaluran Hak Amil ${tb}`, data: rows.map(r => nilaiB(r, 'penyaluran_hak_amil')), backgroundColor: '#FBE0A8', borderRadius: 4 },
        );
    }

    charts['chart-dana-amil'] = new Chart($('chart-dana-amil'), {
        type: 'bar',
        data: { labels: rows.map(r => namaPw(r.perwakilan)), datasets },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}` } },
                barValueLabels: { fontSize: tb === null ? 10 : 8 },
            },
            scales: {
                x: { beginAtZero: true, grace: '15%', ticks: { callback: v => fmtAxis(v) } },
                y: { ticks: { font: { size: 11 } } },
            },
        },
    });

    // ── Tabel summary (format slide Canva) — selalu tahun utama ──
    const totPHP = sum(rows, 'php_hak_amil');
    const totPeny = sum(rows, 'penyaluran_hak_amil');
    const warnaSaldo = v => v < 0 ? ' style="color:#E74C3C"' : '';
    tbody.innerHTML = rows.map((r, i) => `<tr>
        <td>${i + 1}</td>
        <td>${namaPw(r.perwakilan)}</td>
        <td>${fmtFull(r.php_hak_amil)}</td>
        <td>${fmtFull(r.penyaluran_hak_amil)}</td>
        <td${warnaSaldo(r.saldo_ops)}>${fmtFull(r.saldo_ops)}</td>
        <td>${r.pemenuhan === null ? '-' : fmtPct(r.pemenuhan)}</td>
    </tr>`).join('') + `<tr class="total-row">
        <td></td><td>Total</td><td>${fmtFull(totPHP)}</td><td>${fmtFull(totPeny)}</td>
        <td>${fmtFull(totPHP - totPeny)}</td><td>${totPeny ? fmtPct(totPHP / totPeny * 100) : '-'}</td>
    </tr>`;
}

// ══════════════════════════════════════════════════════════════════════
// ACR
// ══════════════════════════════════════════════════════════════════════
const NAMA_JENIS_ACR = { zakat: 'Zakat', umum: 'Keseluruhan' };   // untuk kartu KPI
const JUDUL_ACR = { zakat: 'Zakat', umum: 'Umum' };               // untuk judul grafik
const NAMA_RASIO_ACR = { zakat: 'Rasio DCR', umum: 'Net Rasio ACR' };   // judul kartu & grafik
const KETERANGAN_ACR = {
    zakat: 'Rasio DCR menunjukkan penyaluran zakat terhadap penghimpunan zakat.',
    umum:  'Net Rasio ACR menunjukkan penyaluran keseluruhan (di luar operasional) terhadap penghimpunan.',
};

// Kriteria efektivitas ACR (dari LMI), dicek dari batas bawah
function statusACR(r) {
    if (r >= 90) return { teks: 'Sangat Efektif', warna: C.teal,   kelas: 'accent-teal' };
    if (r >= 70) return { teks: 'Efektif',        warna: C.blue,   kelas: '' };
    if (r >= 50) return { teks: 'Cukup Efektif',  warna: C.yellow, kelas: 'accent-yellow' };
    if (r >= 20) return { teks: 'Kurang Efektif', warna: C.orange, kelas: 'accent-orange' };
    return            { teks: 'Tidak Efektif',  warna: C.red,    kelas: 'accent-red' };
}

async function loadACR(jenis) {
    state.jenisACR = jenis;
    // tombol yang menyala selalu mengikuti jenis yang sedang tampil
    document.querySelectorAll('#sec-acr .toggle-btn').forEach(b => b.classList.toggle('active', b.dataset.jenis === jenis));
    $('title-acr').textContent = NAMA_RASIO_ACR[jenis] || jenis;
    $('hint-acr').textContent = KETERANGAN_ACR[jenis] || '';
    const tb = state.banding;

    let data, dataB = [];
    try {
        data = await getData('/api/rasio-acr', state.tahun, `&jenis=${jenis}`);
        if (tb !== null) dataB = await getData('/api/rasio-acr', tb, `&jenis=${jenis}`).catch(() => []);
    } catch (e) {
        console.error(e);
        data = [];
    }
    const monthly = data.slice().sort((a, b) => a.bulan - b.bulan);
    const monthlyB = dataB.slice().sort((a, b) => a.bulan - b.bulan);
    destroyChart('chart-acr');
    if (monthly.length === 0) {
        const pesan = `Data ${NAMA_RASIO_ACR[jenis] || 'rasio'} ${state.tahun} (${labelRentang()}) belum tersedia`;
        $('kpi-acr').innerHTML = `<div class="empty-state">${pesan}</div>`;
        setEmpty('chart-acr', true, pesan);
        return;
    }
    setEmpty('chart-acr', false);

    const bandingAda = tb !== null && monthlyB.length > 0;
    const labels = monthly.map(d => MONTHS[d.bulan - 1]);
    const nama = NAMA_JENIS_ACR[jenis] || jenis;
    const jumlah = (arr, kolom) => arr.reduce((s, d) => s + Number(d[kolom]), 0);

    // total kumulatif = jumlah semua bulan pada rentang yang dipilih
    const totalPH = jumlah(monthly, 'penghimpunan');
    const totalPS = jumlah(monthly, 'penyaluran');
    const cumRasio = totalPH ? totalPS / totalPH * 100 : 0;
    const periode = labels.length > 1
        ? `${labels[0]}–${labels[labels.length - 1]} ${monthly[0].tahun}`
        : `${labels[0]} ${monthly[0].tahun}`;
    const st = statusACR(cumRasio);

    // perbandingan dengan tahun pembanding (rentang bulan yang sama)
    const phB = bandingAda ? jumlah(monthlyB, 'penghimpunan') : null;
    const psB = bandingAda ? jumlah(monthlyB, 'penyaluran') : null;
    const rasioB = bandingAda && phB ? psB / phB * 100 : null;
    const subPH = subVs(bandingAda ? pctBeda(totalPH, phB) : null, true);
    const subPS = subVs(bandingAda ? pctBeda(totalPS, psB) : null, true);
    const subRasio = subVs(rasioB !== null ? cumRasio - rasioB : null, true, ' poin');

    $('kpi-acr').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Total Penghimpunan ${nama}</div>
            <div class="kpi-value small">${fmtFull(totalPH)}</div>
            <div class="kpi-sub text-muted">${periode}</div>
            ${subPH}
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Total Penyaluran ${nama}</div>
            <div class="kpi-value small">${fmtFull(totalPS)}</div>
            <div class="kpi-sub text-muted">${periode}</div>
            ${subPS}
        </div>
        <div class="kpi-card ${st.kelas}">
            <div class="kpi-label">${NAMA_RASIO_ACR[jenis] || jenis}</div>
            <div class="kpi-value">${fmtPct(cumRasio)}</div>
            <div class="kpi-sub" style="color:${st.warna}; font-weight:600">${st.teks}</div>
            ${subRasio}
        </div>
    `;

    // hanya bulan yang ada datanya (di tahun utama atau tahun pembanding)
    const bulanRange = [];
    for (let b = state.dari; b <= state.sampai; b++) {
        if (monthly.some(d => d.bulan === b) || (bandingAda && monthlyB.some(d => d.bulan === b))) bulanRange.push(b);
    }
    const seri = (arr, kolom) => bulanRange.map(b => {
        const r = arr.find(x => x.bulan === b);
        return r ? Number(r[kolom]) : null;
    });
    const gaya = { borderWidth: 3, cubicInterpolationMode: 'monotone', pointRadius: 5 };
    const gayaBanding = { borderWidth: 2, borderDash: [6, 4], cubicInterpolationMode: 'monotone', pointRadius: 3 };
    const sufiks = t => tb !== null ? ` ${t}` : '';

    // Penghimpunan vs Penyaluran: line chart
    const datasets = [
        { label: 'Penghimpunan' + sufiks(state.tahun), data: seri(monthly, 'penghimpunan'), borderColor: C.blue,   backgroundColor: C.blue,   pointBackgroundColor: C.blue,   ...gaya },
        { label: 'Penyaluran' + sufiks(state.tahun),   data: seri(monthly, 'penyaluran'),   borderColor: C.orange, backgroundColor: C.orange, pointBackgroundColor: C.orange, ...gaya },
    ];
    if (bandingAda) {
        datasets.push(
            { label: `Penghimpunan ${tb}`, data: seri(monthlyB, 'penghimpunan'), borderColor: C.blueLight, backgroundColor: C.blueLight, pointBackgroundColor: C.blueLight, ...gayaBanding },
            { label: `Penyaluran ${tb}`,   data: seri(monthlyB, 'penyaluran'),   borderColor: '#D35400',   backgroundColor: '#D35400',   pointBackgroundColor: '#D35400',   ...gayaBanding },
        );
    }

    charts['chart-acr'] = new Chart($('chart-acr'), {
        type: 'line',
        data: { labels: bulanRange.map(b => MONTHS[b - 1]), datasets },
        plugins: bandingAda ? [] : [lineValueLabels],     // mode perbandingan: nilai lewat tooltip saja
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 16, right: 24, left: 8 } },
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.y)}` } },
            },
            scales: {
                y: { beginAtZero: true, grace: '12%', ticks: { callback: v => fmtAxis(v) } },
                x: { offset: true, ticks: { padding: 10 } },
            },
        },
    });
}

// ══════════════════════════════════════════════════════════════════════
// SDM & KINERJA
// ══════════════════════════════════════════════════════════════════════
// Database hanya menyimpan jumlah amil per band KPI; dipakai untuk persentase amil dengan KPI > 90%
function hitungBand(k) {
    const total = Number(k.band_0) + Number(k.band_1_69) + Number(k.band_70_89) + Number(k.band_90_99) + Number(k.band_100);
    const atas90 = Number(k.band_90_99) + Number(k.band_100);
    return { total, atas90, pct90: total ? atas90 / total * 100 : 0 };
}

async function loadSDM() {
    const th = state.tahun;
    const tb = state.banding;
    const rentang = `${labelRentang()} ${th}`;
    const ambil = (path, tahun) => getData(path, tahun).catch(() => []);
    const [sdm, kpi, er, sdmB, kpiB, erB] = await Promise.all([
        ambil('/api/sdm', th),
        ambil('/api/capaian-kpi', th),
        ambil('/api/er-sosmed', th),
        tb !== null ? ambil('/api/sdm', tb) : [],
        tb !== null ? ambil('/api/capaian-kpi', tb) : [],
        tb !== null ? ambil('/api/er-sosmed', tb) : [],
    ]);
    const urutBulan = (a, b) => a.bulan - b.bulan;
    [sdm, kpi, er, sdmB, kpiB, erB].forEach(arr => arr.sort(urutBulan));
    const nfI = n => Number(n).toLocaleString('id-ID');
    const rataRata = (arr, kolom) => arr.length ? arr.reduce((s, x) => s + Number(x[kolom]), 0) / arr.length : null;

    // ── Sumber Daya Manusia: 4 kartu untuk bulan terakhir pada rentang ──
    const elSdm = $('kpi-sdm');
    if (sdm.length === 0) {
        elSdm.innerHTML = `<div class="empty-state">Data SDM ${rentang} belum tersedia</div>`;
    } else {
        const hitung = d => {
            const a = Number(d.amil), s = Number(d.sobat_zakat), m = Number(d.magang);
            return { amil: a, sobat: s, magang: m, total: a + s + m };
        };
        const akhir = sdm[sdm.length - 1];
        const now = hitung(akhir);
        const barisB = sdmB.find(d => d.bulan === akhir.bulan);     // dibandingkan dengan bulan yang sama
        const nowB = barisB ? hitung(barisB) : null;
        const per = `${MONTHS[akhir.bulan - 1]} ${th}`;
        const sub = k => `<div class="kpi-sub text-muted">${per}</div>` + subVs(nowB ? pctBeda(now[k], nowB[k]) : null, true);        elSdm.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-label">Total SDM</div>
                <div class="kpi-value">${nfI(now.total)}</div>
                ${sub('total')}
            </div>
            <div class="kpi-card accent-teal">
                <div class="kpi-label">Total Amil</div>
                <div class="kpi-value">${nfI(now.amil)}</div>
                ${sub('amil')}
            </div>
            <div class="kpi-card accent-yellow">
                <div class="kpi-label">Total Sobat Zakat</div>
                <div class="kpi-value">${nfI(now.sobat)}</div>
                ${sub('sobat')}
            </div>
            <div class="kpi-card accent-orange">
                <div class="kpi-label">Total Magang</div>
                <div class="kpi-value">${nfI(now.magang)}</div>
                ${sub('magang')}
            </div>
        `;
    }

    // ── Kinerja Amil + grouped bar capaian KPI per bulan (jumlah amil per band) ──
    const elKin = $('kpi-kinerja');
    destroyChart('chart-kpi-rata');
    if (kpi.length === 0) {
        elKin.innerHTML = `<div class="empty-state">Data KPI amil ${rentang} belum tersedia</div>`;
        setEmpty('chart-kpi-rata', true, `Data KPI ${rentang} belum tersedia`);
    } else {
        setEmpty('chart-kpi-rata', false);
        const rata = rataRata(kpi, 'rata_rata_kpi');
        const akhir = kpi[kpi.length - 1];
        const h = hitungBand(akhir);
        const rataB = rataRata(kpiB, 'rata_rata_kpi');
        const barisB = kpiB.find(k => k.bulan === akhir.bulan);    // % amil > 90% dibandingkan di bulan yang sama
        const pct90B = barisB ? hitungBand(barisB).pct90 : null;
        elKin.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-label">Rata-rata KPI Amil</div>
                <div class="kpi-value">${fmtPct(rata)}</div>
                <div class="kpi-sub text-muted">Rata-rata ${kpi.length} bulan · ${rentang}</div>
                ${subVs(rataB !== null ? rata - rataB : null, true, ' poin')}
            </div>
            <div class="kpi-card accent-teal">
                <div class="kpi-label">Amil dengan KPI &gt; 90%</div>
                <div class="kpi-value">${fmtPct(h.pct90)}</div>
                <div class="kpi-sub text-muted">${h.atas90} dari ${h.total} amil · ${MONTHS[akhir.bulan - 1]} ${th}</div>
                ${subVs(pct90B !== null ? h.pct90 - pct90B : null, true, ' poin')}
            </div>
        `;

        // grouped bar: satu kelompok per bulan, satu batang per band capaian (gelap = capaian lebih tinggi)
        // (grafik ini selalu menampilkan tahun utama; perbandingan ada di kartu di atasnya)
        const BAND_KPI = [
            { kolom: 'band_0',     label: '0%',     warna: C.red },
            { kolom: 'band_1_69',  label: '1–69%',  warna: C.yellow },
            { kolom: 'band_70_89', label: '70–89%', warna: C.blueLight },
            { kolom: 'band_90_99', label: '90–99%', warna: C.blue },
            { kolom: 'band_100',   label: '100%',   warna: C.navy },
        ];
        charts['chart-kpi-rata'] = new Chart($('chart-kpi-rata'), {
            type: 'bar',
            data: {
                labels: kpi.map(k => MONTHS[k.bulan - 1]),
                datasets: BAND_KPI.map(b => ({
                    label: b.label,
                    data: kpi.map(k => Number(k[b.kolom])),
                    backgroundColor: b.warna,
                    borderRadius: 3,
                    categoryPercentage: 0.85,
                    barPercentage: 0.95,
                })),
            },
            plugins: [barValueLabels],
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top', title: { display: true, text: 'Capaian KPI:', padding: { right: 4 } } },
                    tooltip: { callbacks: { label: ctx => `Capaian ${ctx.dataset.label}: ${nfI(ctx.parsed.y)} amil` } },
                    barValueLabels: { fontSize: 9 },
                },
                scales: {
                    y: { beginAtZero: true, grace: '12%', ticks: { precision: 0 }, title: { display: true, text: 'Jumlah amil' } },
                },
            },
        });
    }

    // ── Kinerja Sosmed (Engagement Rate) ──
    const elSos = $('kpi-sosmed');
    destroyChart('chart-er');
    if (er.length === 0) {
        elSos.innerHTML = `<div class="empty-state">Data kinerja sosmed ${rentang} belum tersedia</div>`;
        setEmpty('chart-er', true, `Data kinerja sosmed ${rentang} belum tersedia`);
    } else {
        setEmpty('chart-er', false);
        const target = Number(er[er.length - 1].target_er);
        const real = rataRata(er, 'realisasi_er');
        const realB = rataRata(erB, 'realisasi_er');
        const bandingAda = tb !== null && erB.length > 0;
        const tercapai = real >= target;
        const capaian = target ? ` · ${fmtPct(real / target * 100)} dari target` : '';
        elSos.innerHTML = `
            <div class="kpi-card accent-teal">
                <div class="kpi-label">Target Engagement Rate</div>
                <div class="kpi-value">${fmtPct(target)}</div>
                <div class="kpi-sub text-muted">per bulan</div>
            </div>
            <div class="kpi-card ${tercapai ? 'accent-yellow' : 'accent-red'}">
                <div class="kpi-label">Realisasi Engagement Rate</div>
                <div class="kpi-value">${fmtPct(real)}</div>
                <div class="kpi-sub" style="color:${tercapai ? '#0D9488' : '#E74C3C'}">${tercapai ? '▲ Mencapai target' : '▼ Belum mencapai target'}${capaian}</div>
                <div class="kpi-sub text-muted">Rata-rata ${er.length} bulan · ${rentang}</div>
                ${subVs(realB !== null ? real - realB : null, true, ' poin')}
            </div>
        `;

        // hanya bulan yang ada datanya (di tahun utama atau tahun pembanding)
        const bulanRange = [];
        for (let b = state.dari; b <= state.sampai; b++) {
            if (er.some(x => x.bulan === b) || (bandingAda && erB.some(x => x.bulan === b))) bulanRange.push(b);
        }
        const seri = (arr, kolom) => bulanRange.map(b => {
            const r = arr.find(x => x.bulan === b);
            return r ? Number(r[kolom]) : null;
        });
        const datasets = [
            { label: bandingAda ? `Realisasi ER ${th}` : 'Realisasi ER', data: seri(er, 'realisasi_er'), borderColor: C.teal, backgroundColor: C.teal, pointBackgroundColor: C.teal, borderWidth: 3, cubicInterpolationMode: 'monotone', pointRadius: 5 },
            { label: 'Target ER', data: seri(er, 'target_er'), borderColor: C.red, backgroundColor: C.red, pointBackgroundColor: C.red, borderWidth: 2, borderDash: [6, 4], pointRadius: bulanRange.length === 1 ? 5 : 0, noLabel: true },
        ];
        if (bandingAda) {
            datasets.push({ label: `Realisasi ER ${tb}`, data: seri(erB, 'realisasi_er'), borderColor: '#5FBFB5', backgroundColor: '#5FBFB5', pointBackgroundColor: '#5FBFB5', borderWidth: 2, borderDash: [6, 4], cubicInterpolationMode: 'monotone', pointRadius: 3 });
        }

        charts['chart-er'] = new Chart($('chart-er'), {
            type: 'line',
            data: { labels: bulanRange.map(b => MONTHS[b - 1]), datasets },
            plugins: bandingAda ? [] : [lineValueLabels],     // mode perbandingan: nilai lewat tooltip saja
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 16, right: 24, left: 8 } },
                plugins: {
                    legend: { position: 'top' },
                    tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtPct(ctx.parsed.y)}` } },
                    lineValueLabels: { formatter: v => fmtPct(v) },
                },
                scales: {
                    y: { beginAtZero: true, grace: '15%', ticks: { callback: v => fmtDec(v, 1) + '%' } },
                    x: { offset: true, ticks: { padding: 10 } },
                },
            },
        });
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await initFilter();
    if (state.tahun === null) {
        $('kpi-rasio').innerHTML = '<div class="empty-state">Data keuangan belum tersedia</div>';
        return;
    }
    loadKeuangan();
});