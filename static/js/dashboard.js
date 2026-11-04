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
const MONTHS_AVAIL = MONTHS.slice(0, 8); // Jan-Agt available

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
function fmtFull(n) { return 'Rp ' + n.toLocaleString('id-ID', {minimumFractionDigits: 0, maximumFractionDigits: 0}); }
const state = { tahun: 2026 };
// Plugin: tampilkan nilai di ujung tiap bar (dipasang per chart lewat plugins: [barValueLabels])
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
// di atas garis Rp 0, kalau tidak muat dipindah ke sisi kanan titik.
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
            if (!chart.isDatasetVisible(i)) return;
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
// Doughnut komposisi per pos anggaran (persen di legenda, nominal di tooltip)
function buatDonutPos(canvasId, labels, values, warna) {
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
                            text: `${l}: ${fmtPct(values[i] / total * 100)}`,
                            fillStyle: warna[i],
                            strokeStyle: warna[i],
                            pointStyle: 'circle',
                            hidden: !chart.getDataVisibility(i),
                            index: i,
                        })),
                    },
                },
                tooltip: { callbacks: { label: ctx => `${ctx.label}: ${fmtFull(ctx.parsed)} (${fmtPct(ctx.parsed / total * 100)})` } },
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

// Label periode diambil dari data, jadi ikut berubah kalau tim IT memperbarui periodenya
async function updatePeriodeBadge() {
    const rasio = await fetch('/api/rasio-operasional').then(r => r.json());
    const d = rasio.find(r => r.tahun === state.tahun);
    document.getElementById('periode-badge').textContent =
        d ? `Periode: ${d.periode} ${state.tahun}` : `Periode: ${state.tahun}`;
}

function reloadAll() {
    state.tahun = parseInt(document.getElementById('filter-tahun').value, 10);
    updatePeriodeBadge();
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
    const titles = {keuangan:'Keuangan', perwakilan:'Perwakilan', acr:'ACR', sdm:'SDM & Kinerja'};
    document.getElementById('page-title').textContent = titles[name] || name;
    loadSection(name);
}

function loadSection(name) {
    switch(name) {
        case 'keuangan':   loadKeuangan(); break;
        case 'perwakilan': loadPerwakilan('semua_dana'); break;
        case 'acr':        loadACR('zakat'); break;
        case 'sdm':        loadSDM(); break;
    }
}
async function loadKeuangan() {
    const [rasio, biaya, rkat] = await Promise.all([
        fetch('/api/rasio-operasional').then(r=>r.json()),
        fetch('/api/struktur-biaya').then(r=>r.json()),
        fetch('/api/overview-rkat').then(r=>r.json()),
    ]);

    const th = state.tahun;
    const thLalu = th - 1;
    const dIni  = rasio.find(r => r.tahun === th);
    const dLalu = rasio.find(r => r.tahun === thLalu);
    const idCharts = ['chart-rasio-yoy', 'chart-komposisi-rkat', 'chart-komposisi-realisasi', 'chart-rkat', 'chart-biaya-yoy'];    if (!dIni) {
        const pesan = `Data keuangan ${th} belum tersedia`;
        document.getElementById('kpi-rasio').innerHTML = `<div class="empty-state">${pesan}</div>`;
        idCharts.forEach(id => { destroyChart(id); setEmpty(id, true, pesan); });
        return;
    }
    idCharts.forEach(id => setEmpty(id, false));

    const label = dIni.periode;      // contoh: Jan-Agt
    document.getElementById('title-komposisi').textContent = `Komposisi RKAT vs Realisasi ${th}`;    document.getElementById('title-rkat').textContent  = `Overview RKAT ${th}`;
    document.getElementById('title-biaya').textContent = `Perbandingan Biaya Operasioanal ${thLalu} vs ${th} (${label})`;

    // ── KPI ──
    const pct = (a, b) => (a != null && b) ? ((a - b) / b * 100) : null;
    const pctPH = dLalu ? pct(dIni.penghimpunan, dLalu.penghimpunan) : null;
    const pctOp = dLalu ? pct(dIni.operasional, dLalu.operasional) : null;
    const realisasi = dIni.penghimpunan ? dIni.operasional / dIni.penghimpunan * 100 : 0;
    const target = Number(dIni.target_rasio);
    const targetMet = realisasi < target;
    const rasioIdeal = 1;
    const capaian = (pctPH !== null && pctPH !== 0 && pctOp !== null) ? pctOp / pctPH : null;

    const sub = (p, naikBagus) => {
        if (p === null) return `<div class="kpi-sub text-muted">Data ${thLalu} belum tersedia</div>`;
        const naik = p >= 0;
        return `<div class="kpi-sub ${naik === naikBagus ? 'up' : 'down'}">${naik ? '▲' : '▼'} ${fmtDec(Math.abs(p))}% vs ${thLalu}</div>`;
    };

    document.getElementById('kpi-rasio').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Penghimpunan ${label} ${th}</div>
            <div class="kpi-value small">${fmtFull(dIni.penghimpunan)}</div>
            ${sub(pctPH, true)}
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Operasional ${label} ${th}</div>
            <div class="kpi-value small">${fmtFull(dIni.operasional)}</div>
            ${sub(pctOp, false)}
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Target Rasio Operasional</div>
            <div class="kpi-value">${fmtDec(target)}%</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Realisasi Rasio</div>
            <div class="kpi-value">${fmtDec(realisasi)}%</div>
            <div class="kpi-sub" style="color:${targetMet ? '#0D9488' : '#E74C3C'}">${targetMet ? 'Mencapai target' : 'Belum mencapai target'}</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Rasio Pertumbuhan Ideal</div>
            <div class="kpi-value">&lt; ${rasioIdeal}</div>
        </div>
        <div class="kpi-card ${capaian === null ? '' : (capaian < rasioIdeal ? 'accent-teal' : 'accent-red')}">
            <div class="kpi-label">Capaian Rasio Pertumbuhan</div>
            <div class="kpi-value">${capaian === null ? '-' : fmtDec(capaian)}</div>
            ${capaian === null
                ? `<div class="kpi-sub text-muted">Data ${thLalu} belum tersedia</div>`
                : `<div class="kpi-sub" style="color:${capaian < rasioIdeal ? '#0D9488' : '#E74C3C'}">${capaian < rasioIdeal ? 'Ideal (< 1)' : 'Di atas ideal'}</div>`}
        </div>
    `;

    // ── Chart Penghimpunan vs Operasional ──
    destroyChart('chart-rasio-yoy');
    charts['chart-rasio-yoy'] = new Chart(document.getElementById('chart-rasio-yoy'), {
        type: 'bar',
        data: {
            labels: [String(thLalu), String(th)],
            datasets: [
                { label: 'Penghimpunan', data: [dLalu ? dLalu.penghimpunan : null, dIni.penghimpunan], backgroundColor: C.blue, borderRadius: 6 },
                { label: 'Operasional', data: [dLalu ? dLalu.operasional : null, dIni.operasional], backgroundColor: C.yellow, borderRadius: 6 },
            ]
        },
        plugins: [barValueLabels],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.y)}` } },
            },
            scales: { y: { beginAtZero: true, grace: '15%', ticks: { callback: v => fmtRp(v) } } },
        },
    });

    // ── Chart RKAT (komposisi + overview) ──
    destroyChart('chart-komposisi-rkat');
    destroyChart('chart-komposisi-realisasi');
    destroyChart('chart-rkat');
    const rkatTh = rkat.filter(r => r.tahun === th);
    if (rkatTh.length === 0) {
        setEmpty('chart-komposisi-rkat', true, `Data RKAT ${th} belum tersedia`);
        setEmpty('chart-komposisi-realisasi', true, `Data RKAT ${th} belum tersedia`);
        setEmpty('chart-rkat', true, `Data RKAT ${th} belum tersedia`);
    } else {
        const labelPos = rkatTh.map(r => r.pos_anggaran);
        const warnaPos = [C.blue, C.teal, C.yellow, C.purple, C.gray].slice(0, rkatTh.length);
        const nilaiRkat = rkatTh.map(r => Number(r.rkat));
        const nilaiReal = rkatTh.map(r => Number(r.realisasi));
        const sum = a => a.reduce((s, v) => s + v, 0);

        document.getElementById('donut-title-rkat').textContent = `RKAT · ${fmtRp(sum(nilaiRkat))}`;
        document.getElementById('donut-title-real').textContent = `Realisasi · ${fmtRp(sum(nilaiReal))}`;

        charts['chart-komposisi-rkat'] = buatDonutPos('chart-komposisi-rkat', labelPos, nilaiRkat, warnaPos);
        charts['chart-komposisi-realisasi'] = buatDonutPos('chart-komposisi-realisasi', labelPos, nilaiReal, warnaPos);

        // RKAT vs Realisasi (label Realisasi + persen capaian)
        charts['chart-rkat'] = new Chart(document.getElementById('chart-rkat'), {
            type: 'bar',
            data: {
                labels: rkatTh.map(r => r.pos_anggaran),
                datasets: [
                    { label: 'RKAT', data: rkatTh.map(r => r.rkat), backgroundColor: C.bluePale, borderRadius: 6 },
                    { label: 'Realisasi', data: rkatTh.map(r => r.realisasi), backgroundColor: C.blue, borderRadius: 6 },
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
                        formatter: (v, di, i) => (di === 1 && rkatTh[i].rkat)
                            ? `${fmt(v)} (${fmtPct(v / rkatTh[i].rkat * 100)})`
                            : fmt(v),
                    },
                },
                scales: { x: { beginAtZero: true, grace: '40%', ticks: { callback: v => fmtRp(v) } } },
            },
        });
    }

    // ── Chart Struktur Biaya (horizontal, nama disingkat) ──
    destroyChart('chart-biaya-yoy');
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

    const kategori = [...new Set(biaya.filter(b => b.tahun === th || b.tahun === thLalu).map(b => b.kategori))];
    if (kategori.length === 0) {
        setEmpty('chart-biaya-yoy', true, `Data struktur biaya ${th} belum tersedia`);
    } else {
        const nilai = (tahun, k) => { const r = biaya.find(b => b.tahun === tahun && b.kategori === k); return r ? r.nominal : null; };
        // urutkan dari biaya terkecil (paling efisien) di atas
        const urut = k => nilai(th, k) ?? nilai(thLalu, k) ?? 0;
        kategori.sort((a, b) => urut(a) - urut(b));

        const datasets = [
            { label: String(thLalu), data: kategori.map(k => nilai(thLalu, k)), backgroundColor: C.bluePale, borderRadius: 4 },
            { label: String(th),     data: kategori.map(k => nilai(th, k)),     backgroundColor: C.blue,     borderRadius: 4 },
        ].filter(d => d.data.some(v => v !== null));

        charts['chart-biaya-yoy'] = new Chart(document.getElementById('chart-biaya-yoy'), {
            type: 'bar',
            data: { labels: kategori.map(singkat), datasets },
            plugins: [barValueLabels],
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: { callbacks: {
                        title: items => kategori[items[0].dataIndex],
                        label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.x)}`,
                    } },
                    barValueLabels: { fontSize: 10 },
                },
                scales: {
                    x: { beginAtZero: true, grace: '12%', ticks: { callback: v => fmtRp(v) } },
                    y: { ticks: { font: { size: 11 } } },
                },
            },
        });
    }
}

// Nama tampilan perwakilan (di database tetap DKJ)
const NAMA_PERWAKILAN = { 'DKJ': 'Jakarta' };
const namaPw = n => NAMA_PERWAKILAN[n] || n;
const BATAS_RASIO = 10; // <= 10% hijau, > 10% merah

async function loadPerwakilan(jenis, btn) {
    if (btn) {
        btn.parentElement.querySelectorAll('.toggle-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
    }
    const raw = await fetch(`/api/rasio-perwakilan?jenis=${jenis}`).then(r=>r.json());
    // paling efisien (rasio terendah) di atas
    const data = raw.map(d => ({ ...d, rasio: Number(d.rasio) })).sort((a, b) => a.rasio - b.rasio);
    const warna = r => r <= BATAS_RASIO ? C.teal : C.red;

    destroyChart('chart-perwakilan');
    charts['chart-perwakilan'] = new Chart(document.getElementById('chart-perwakilan'), {
        type: 'bar',
        data: {
            labels: data.map(d => namaPw(d.perwakilan)),
            datasets: [{ label: 'Rasio Operasional (%)', data: data.map(d => d.rasio), backgroundColor: data.map(d => warna(d.rasio)), borderRadius: 6 }]
        },
        plugins: [barValueLabels],
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => `Rasio Operasional: ${fmtPct(ctx.parsed.x)}` } },
                barValueLabels: { formatter: v => fmtPct(v) },
            },
            scales: { x: { beginAtZero: true, grace: '15%' } },
        },
    });

    const tbody = document.querySelector('#tbl-perwakilan tbody');
    tbody.innerHTML = data.map((d, i) => {
        const baik = d.rasio <= BATAS_RASIO;
        const cls = baik ? 'green' : 'red';
        const statusLabel = baik ? 'Efisien' : 'Tidak Efisien';
        const statusColor = baik ? '#0D9488' : '#E74C3C';
        return `<tr>
            <td>${i+1}</td><td>${namaPw(d.perwakilan)}</td><td>${fmtPct(d.rasio)}</td>
            <td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${statusColor};margin-right:6px;vertical-align:middle;"></span>${statusLabel}</td>
            <td><div class="progress-bar"><div class="progress-fill ${cls}" style="width:${Math.min(d.rasio*4,100)}%"></div></div></td>
        </tr>`;
    }).join('');
}

const NAMA_JENIS_ACR = { zakat: 'Zakat', umum: 'Keseluruhan' };   // untuk kartu KPI
const JUDUL_ACR = { zakat: 'Zakat', umum: 'Umum' };               // untuk judul grafik

// Kriteria efektivitas ACR (dari LMI), dicek dari batas bawah
function statusACR(r) {
    if (r >= 90) return { teks: 'Sangat Efektif', warna: C.teal,   kelas: 'accent-teal' };
    if (r >= 70) return { teks: 'Efektif',        warna: C.blue,   kelas: '' };
    if (r >= 50) return { teks: 'Cukup Efektif',  warna: C.yellow, kelas: 'accent-yellow' };
    if (r >= 20) return { teks: 'Kurang Efektif', warna: C.orange, kelas: 'accent-orange' };
    return            { teks: 'Tidak Efektif',  warna: C.red,    kelas: 'accent-red' };
}

async function loadACR(jenis) {
    // tombol yang menyala selalu mengikuti jenis yang sedang tampil
    document.querySelectorAll('#sec-acr .toggle-btn').forEach(b => b.classList.toggle('active', b.dataset.jenis === jenis));
    document.getElementById('title-acr').textContent = `Rasio ACR ${JUDUL_ACR[jenis] || jenis}`;

    const data = await fetch(`/api/rasio-acr?jenis=${jenis}`).then(r=>r.json());
    const monthly = data.filter(d => d.bulan > 0).sort((a, b) => a.bulan - b.bulan);
    const labels = monthly.map(d => MONTHS[d.bulan - 1]);
    const nama = NAMA_JENIS_ACR[jenis] || jenis;

    // total kumulatif = jumlah semua bulan (tabel acr_bulanan tidak punya baris kumulatif)
    const totalPH = monthly.reduce((s, d) => s + Number(d.penghimpunan), 0);
    const totalPS = monthly.reduce((s, d) => s + Number(d.penyaluran), 0);
    const cumRasio = totalPH ? totalPS / totalPH * 100 : 0;
    const periode = monthly.length ? `${labels[0]}–${labels[labels.length - 1]} ${monthly[0].tahun}` : '-';
    const st = statusACR(cumRasio);

    document.getElementById('kpi-acr').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Total Penghimpunan ${nama}</div>
            <div class="kpi-value small">${fmtFull(totalPH)}</div>
            <div class="kpi-sub text-muted">${periode}</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Total Penyaluran ${nama}</div>
            <div class="kpi-value small">${fmtFull(totalPS)}</div>
            <div class="kpi-sub text-muted">${periode}</div>
        </div>
        <div class="kpi-card ${st.kelas}">
            <div class="kpi-label">Rasio ACR ${nama}</div>
            <div class="kpi-value">${fmtPct(cumRasio)}</div>
            <div class="kpi-sub" style="color:${st.warna}; font-weight:600">${st.teks}</div>
        </div>
    `;

    // Penghimpunan vs Penyaluran: line chart
    destroyChart('chart-acr');
    charts['chart-acr'] = new Chart(document.getElementById('chart-acr'), {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label: 'Penghimpunan', data: monthly.map(d => Number(d.penghimpunan)), borderColor: C.blue,   backgroundColor: C.blue,   pointBackgroundColor: C.blue,   borderWidth: 3, cubicInterpolationMode: 'monotone', pointRadius: 5 },
                { label: 'Penyaluran',   data: monthly.map(d => Number(d.penyaluran)),   borderColor: C.orange, backgroundColor: C.orange, pointBackgroundColor: C.orange, borderWidth: 3, cubicInterpolationMode: 'monotone', pointRadius: 5 },
            ]
        },
        plugins: [lineValueLabels],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 16, right: 24, left: 8 } },
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtFull(ctx.parsed.y)}` } },
            },
            scales: {
                y: { beginAtZero: true, grace: '12%', ticks: { callback: v => fmtRp(v) } },
                x: { offset: true, ticks: { padding: 10 } },
            },
        },
    });
}

// Band KPI beserta titik tengahnya. Database hanya menyimpan jumlah amil per band (bukan KPI per amil),
// jadi rata-rata KPI adalah estimasi dari titik tengah tiap band.
const BAND_KPI = [
    { kolom: 'band_0',     tengah: 0 },
    { kolom: 'band_1_69',  tengah: 35 },
    { kolom: 'band_70_89', tengah: 79.5 },
    { kolom: 'band_90_99', tengah: 94.5 },
    { kolom: 'band_100',   tengah: 100 },
];

function hitungKPI(k) {
    const total = BAND_KPI.reduce((s, b) => s + Number(k[b.kolom]), 0);
    const bobot = BAND_KPI.reduce((s, b) => s + Number(k[b.kolom]) * b.tengah, 0);
    const atas90 = Number(k.band_90_99) + Number(k.band_100);
    return { total, atas90, rata: total ? bobot / total : 0, pct90: total ? atas90 / total * 100 : 0 };
}

async function loadSDM() {
    const [sdm, kpi, er] = await Promise.all([
        fetch('/api/sdm').then(r=>r.json()).catch(()=>([])),
        fetch('/api/capaian-kpi').then(r=>r.json()).catch(()=>([])),
        fetch('/api/er-sosmed').then(r=>r.json()).catch(()=>([])),
    ]);

    const th = state.tahun;
    const urutBulan = (a, b) => a.bulan - b.bulan;

    // Bulan laporan terbaru = bulan terakhir yang punya data KPI (ikut maju otomatis tiap bulan)
    const kpiTh = kpi.filter(k => k.tahun === th && hitungKPI(k).total > 0).sort(urutBulan);
    const bulanAkhir = kpiTh.length ? kpiTh[kpiTh.length - 1].bulan : 12;

    // ── Sumber Daya Manusia: 4 kartu untuk bulan laporan, dibandingkan dengan akhir tahun lalu ──
    const sdmTh = sdm.filter(d => d.tahun === th && d.bulan <= bulanAkhir).sort(urutBulan);
    const sdmBulan = sdmTh[sdmTh.length - 1];
    const sdmLaluList = sdm.filter(d => d.tahun === th - 1).sort(urutBulan);
    const sdmLalu = sdmLaluList[sdmLaluList.length - 1];

    const elSdm = document.getElementById('kpi-sdm');
    if (!sdmBulan) {
        elSdm.innerHTML = `<div class="empty-state">Data SDM ${th} belum tersedia</div>`;
    } else {
        const per = `${MONTHS[sdmBulan.bulan - 1]} ${th}`;
        const nfI = n => n.toLocaleString('id-ID');
        const hitung = d => {
            const a = Number(d.amil), s = Number(d.sobat_zakat), m = Number(d.magang);
            return { amil: a, sobat: s, magang: m, total: a + s + m };
        };
        const now = hitung(sdmBulan);
        const prev = sdmLalu ? hitung(sdmLalu) : null;
        const sub = k => {
            let teks = per;
            if (prev) {
                const d = now[k] - prev[k];
                teks = `${d === 0 ? `Sama dengan ${th - 1}` : `${d > 0 ? '▲' : '▼'} ${nfI(Math.abs(d))} vs ${th - 1}`} · ${per}`;
            }
            return `<div class="kpi-sub text-muted">${teks}</div>`;
        };
        elSdm.innerHTML = `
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

    // ── Kinerja Amil (dihitung dari tabel capaian_kpi) ──
    const elKin = document.getElementById('kpi-kinerja');
    if (kpiTh.length === 0) {
        elKin.innerHTML = `<div class="empty-state">Data KPI amil ${th} belum tersedia</div>`;
    } else {
        const hasil = kpiTh.map(hitungKPI);
        const h = hasil[hasil.length - 1];
        const akhir = kpiTh[kpiTh.length - 1];
        const rata = hasil.reduce((s, x) => s + x.rata, 0) / hasil.length;
        const rentang = kpiTh.length === 1
            ? `${MONTHS[akhir.bulan - 1]} ${th}`
            : `${MONTHS[kpiTh[0].bulan - 1]}–${MONTHS[akhir.bulan - 1]} ${th}`;
        elKin.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-label">Rata-rata KPI Amil ${th}</div>
                <div class="kpi-value">${fmtPct(rata)}</div>
                <div class="kpi-sub text-muted">Estimasi dari sebaran band · ${rentang}</div>
            </div>
            <div class="kpi-card accent-teal">
                <div class="kpi-label">Amil dengan KPI &gt; 90%</div>
                <div class="kpi-value">${fmtPct(h.pct90)}</div>
                <div class="kpi-sub text-muted">${h.atas90} dari ${h.total} amil · ${MONTHS[akhir.bulan - 1]} ${th}</div>
            </div>
        `;
    }

    // ── Capaian KPI (tampilan tetap, bulannya ikut data) ──
    destroyChart('chart-kpi-band');
    if (kpiTh.length === 0) {
        setEmpty('chart-kpi-band', true, `Data KPI ${th} belum tersedia`);
    } else {
        setEmpty('chart-kpi-band', false);
        charts['chart-kpi-band'] = new Chart(document.getElementById('chart-kpi-band'), {
            type: 'bar',
            data: {
                labels: kpiTh.map(k => MONTHS[k.bulan - 1]),
                datasets: [
                    { label: '0%', data: kpiTh.map(k=>k.band_0), backgroundColor: C.gray },
                    { label: '1-69%', data: kpiTh.map(k=>k.band_1_69), backgroundColor: C.red },
                    { label: '70-89%', data: kpiTh.map(k=>k.band_70_89), backgroundColor: C.yellow },
                    { label: '90-99%', data: kpiTh.map(k=>k.band_90_99), backgroundColor: C.blueLight },
                    { label: '100%', data: kpiTh.map(k=>k.band_100), backgroundColor: C.teal },
                ]
            },
            options: { responsive: true, plugins: { legend: { position: 'top' } }, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } } }
        });
    }

    // ── Kinerja Sosmed (Engagement Rate) ──
    const elSos = document.getElementById('kpi-sosmed');
    const e = er.find(x => x.tahun === th);
    if (!e) {
        elSos.innerHTML = `<div class="empty-state">Data kinerja sosmed ${th} belum tersedia</div>`;
    } else {
        const target = Number(e.target_er);
        const real = Number(e.realisasi_er);
        const tercapai = real >= target;
        const capaian = target ? ` · ${fmtPct(real / target * 100)} dari target` : '';
        elSos.innerHTML = `
            <div class="kpi-card accent-teal">
                <div class="kpi-label">Target Engagement Rate ${e.tahun}</div>
                <div class="kpi-value">${fmtPct(target)}</div>
            </div>
            <div class="kpi-card ${tercapai ? 'accent-yellow' : 'accent-red'}">
                <div class="kpi-label">Realisasi Engagement Rate ${e.tahun}</div>
                <div class="kpi-value">${fmtPct(real)}</div>
                <div class="kpi-sub" style="color:${tercapai ? '#0D9488' : '#E74C3C'}">${tercapai ? '▲ Mencapai target' : '▼ Belum mencapai target'}${capaian}</div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updatePeriodeBadge();
    loadKeuangan();
});