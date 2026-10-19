/**
 * Dashboard DOD — LMI
 * Chart.js visualizations with consistent LMI color palette
 */

// ── LMI Palette ──────────────────────────────────────────────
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

// Chart.js global defaults
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#718096';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.backgroundColor = '#1B2A4A';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

// Store chart instances for cleanup
const charts = {};

function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

function fmt(n) {
    if (n >= 1e9) return (n/1e9).toFixed(1) + ' M';
    if (n >= 1e6) return (n/1e6).toFixed(0) + ' Jt';
    if (n >= 1e3) return (n/1e3).toFixed(0) + ' Rb';
    return n.toLocaleString('id-ID');
}
function fmtRp(n) { return 'Rp ' + fmt(n); }
function fmtPct(n) { return n.toFixed(1) + '%'; }

// ── NAVIGATION ───────────────────────────────────────────────
function switchSection(name, el) {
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

function reloadAll() {
    const active = document.querySelector('.nav-item.active');
    if (active) loadSection(active.dataset.section);
}

// ═══════════════════════════════════════════════════════════════
// SECTION: KEUANGAN
// ═══════════════════════════════════════════════════════════════
async function loadKeuangan() {
    const [rasio, biaya, rkat] = await Promise.all([
        fetch('/api/rasio-operasional').then(r=>r.json()),
        fetch('/api/struktur-biaya').then(r=>r.json()),
        fetch('/api/overview-rkat').then(r=>r.json()),
    ]);

    // KPI Cards
    const d25 = rasio.find(r=>r.tahun===2025) || {};
    const d26 = rasio.find(r=>r.tahun===2026) || {};
    const selisihPH = d26.penghimpunan - d25.penghimpunan;
    const pctPH = d25.penghimpunan ? ((selisihPH/d25.penghimpunan)*100) : 0;

    document.getElementById('kpi-rasio').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Penghimpunan Jan-Agt 2026</div>
            <div class="kpi-value small">${fmtRp(d26.penghimpunan)}</div>
            <div class="kpi-sub ${pctPH>=0?'up':'down'}">${pctPH>=0?'▲':'▼'} ${fmtPct(Math.abs(pctPH))} vs 2025</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Operasional Jan-Agt 2026</div>
            <div class="kpi-value small">${fmtRp(d26.operasional)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Target Rasio Operasional</div>
            <div class="kpi-value">${d26.target_rasio}%</div>
        </div>
        <div class="kpi-card accent-orange">
            <div class="kpi-label">Realisasi Rasio</div>
            <div class="kpi-value">${d26.realisasi_rasio}%</div>
            <div class="kpi-sub up">Di bawah target</div>
        </div>
    `;

    // Chart: Rasio YoY
    destroyChart('chart-rasio-yoy');
    charts['chart-rasio-yoy'] = new Chart(document.getElementById('chart-rasio-yoy'), {
        type: 'bar',
        data: {
            labels: ['2025', '2026'],
            datasets: [
                { label: 'Penghimpunan', data: [d25.penghimpunan, d26.penghimpunan], backgroundColor: C.blue, borderRadius: 6 },
                { label: 'Operasional', data: [d25.operasional, d26.operasional], backgroundColor: C.yellow, borderRadius: 6 },
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true, ticks: { callback: v => fmtRp(v) } } }
        }
    });

    // Chart: RKAT
    destroyChart('chart-rkat');
    const rkatLabels = rkat.map(r => r.pos_anggaran);
    charts['chart-rkat'] = new Chart(document.getElementById('chart-rkat'), {
        type: 'bar',
        data: {
            labels: rkatLabels,
            datasets: [
                { label: 'RKAT', data: rkat.map(r=>r.rkat), backgroundColor: C.bluePale, borderRadius: 6 },
                { label: 'Realisasi', data: rkat.map(r=>r.realisasi), backgroundColor: C.blue, borderRadius: 6 },
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { x: { ticks: { callback: v => fmtRp(v) } } }
        }
    });

    // Chart: Struktur Biaya YoY
    destroyChart('chart-biaya-yoy');
    const cats2025 = biaya.filter(b=>b.tahun===2025);
    const cats2026 = biaya.filter(b=>b.tahun===2026);
    const catLabels = cats2025.map(b => b.kategori.replace('Beban ',''));
    charts['chart-biaya-yoy'] = new Chart(document.getElementById('chart-biaya-yoy'), {
        type: 'bar',
        data: {
            labels: catLabels,
            datasets: [
                { label: '2025', data: cats2025.map(b=>b.nominal), backgroundColor: C.bluePale, borderRadius: 4 },
                { label: '2026', data: cats2026.map(b=>b.nominal), backgroundColor: C.blue, borderRadius: 4 },
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: {
                y: { beginAtZero: true, ticks: { callback: v => fmtRp(v) } },
                x: { ticks: { maxRotation: 45, minRotation: 30, font: { size: 11 } } }
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// SECTION: PERWAKILAN
// ═══════════════════════════════════════════════════════════════
async function loadPerwakilan(jenis, btn) {
    if (btn) {
        btn.parentElement.querySelectorAll('.toggle-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
    }
    const data = await fetch(`/api/rasio-perwakilan?jenis=${jenis}`).then(r=>r.json());

    destroyChart('chart-perwakilan');
    const colors = data.map(d => d.rasio > 10 ? C.red : (d.rasio > 7 ? C.yellow : C.teal));
    charts['chart-perwakilan'] = new Chart(document.getElementById('chart-perwakilan'), {
        type: 'bar',
        data: {
            labels: data.map(d=>d.perwakilan),
            datasets: [{
                label: 'Rasio Operasional (%)',
                data: data.map(d=>d.rasio),
                backgroundColor: colors,
                borderRadius: 6,
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false },
                annotation: {
                    annotations: {
                        line1: { type: 'line', xMin: 10, xMax: 10, borderColor: C.red, borderWidth: 2, borderDash: [6,4],
                            label: { display: true, content: 'Batas 10%', position: 'end', backgroundColor: C.red, font: {size:11} } }
                    }
                }
            },
            scales: { x: { beginAtZero: true, title: { display: true, text: 'Rasio (%)' } } }
        }
    });

    // Table
    const tbody = document.querySelector('#tbl-perwakilan tbody');
    tbody.innerHTML = data.map((d, i) => {
        const cls = d.rasio > 10 ? 'red' : (d.rasio > 7 ? 'yellow' : 'green');
        const statusLabel = d.rasio > 10 ? 'Tinggi' : (d.rasio > 7 ? 'Sedang' : 'Baik');
        const statusColor = d.rasio > 10 ? '#E74C3C' : (d.rasio > 7 ? '#F5A623' : '#0D9488');
        return `<tr>
            <td>${i+1}</td><td>${d.perwakilan}</td><td>${fmtPct(d.rasio)}</td>
            <td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${statusColor};margin-right:6px;vertical-align:middle;"></span>${statusLabel}</td>
            <td><div class="progress-bar"><div class="progress-fill ${cls}" style="width:${Math.min(d.rasio*4,100)}%"></div></div></td>
        </tr>`;
    }).join('');
}

// ═══════════════════════════════════════════════════════════════
// SECTION: ACR
// ═══════════════════════════════════════════════════════════════
async function loadACR(jenis, btn) {
    if (btn) {
        btn.parentElement.querySelectorAll('.toggle-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
    }
    const data = await fetch(`/api/rasio-acr?jenis=${jenis}`).then(r=>r.json());
    const cumRow = data.find(d=>d.bulan===0);
    const monthly = data.filter(d=>d.bulan>0 && d.bulan<=8);

    // KPI
    const cumRasio = cumRow && cumRow.penghimpunan ? (cumRow.penyaluran/cumRow.penghimpunan*100) : 0;
    document.getElementById('kpi-acr').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Total Penghimpunan (Kumulatif)</div>
            <div class="kpi-value small">${fmtRp(cumRow?.penghimpunan||0)}</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Total Penyaluran (Kumulatif)</div>
            <div class="kpi-value small">${fmtRp(cumRow?.penyaluran||0)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Rasio ACR Kumulatif</div>
            <div class="kpi-value">${fmtPct(cumRasio)}</div>
        </div>
    `;

    // Chart: PH vs PY
    destroyChart('chart-acr');
    charts['chart-acr'] = new Chart(document.getElementById('chart-acr'), {
        type: 'bar',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [
                { label: 'Penghimpunan', data: monthly.map(d=>d.penghimpunan), backgroundColor: C.blue, borderRadius: 6 },
                { label: 'Penyaluran', data: monthly.map(d=>d.penyaluran), backgroundColor: C.teal, borderRadius: 6 },
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true, ticks: { callback: v => fmtRp(v) } } }
        }
    });

    // Chart: Rasio line
    destroyChart('chart-acr-ratio');
    const ratios = monthly.map(d => d.penghimpunan ? (d.penyaluran/d.penghimpunan*100) : 0);
    charts['chart-acr-ratio'] = new Chart(document.getElementById('chart-acr-ratio'), {
        type: 'line',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [{
                label: 'Rasio ACR (%)',
                data: ratios,
                borderColor: C.blue,
                backgroundColor: C.bluePale + '40',
                fill: true,
                tension: 0.3,
                pointRadius: 5,
                pointBackgroundColor: C.blue,
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Rasio (%)' } }
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// SECTION: SDM & KINERJA
// ═══════════════════════════════════════════════════════════════
async function loadSDM() {
    const [sdm, kinerja, kpi, sopRes, er] = await Promise.all([
        fetch('/api/sdm').then(r=>r.json()),
        fetch('/api/kinerja-amil').then(r=>r.json()),
        fetch('/api/capaian-kpi').then(r=>r.json()),
        fetch('/api/sop-library').then(r=>r.json()),
        fetch('/api/er-sosmed').then(r=>r.json()),
    ]);

    const sdmAvail = sdm.filter(d=>d.bulan<=8);

    // Chart: SDM stacked
    destroyChart('chart-sdm');
    charts['chart-sdm'] = new Chart(document.getElementById('chart-sdm'), {
        type: 'bar',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [
                { label: 'Amil', data: sdmAvail.map(d=>d.total_amil), backgroundColor: C.blue, borderRadius: 4 },
                { label: 'Sobat Zakat', data: sdmAvail.map(d=>d.total_sobat_zakat), backgroundColor: C.teal, borderRadius: 4 },
                { label: 'Magang', data: sdmAvail.map(d=>d.total_magang), backgroundColor: C.yellow, borderRadius: 4 },
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { x: {}, y: { stacked: true, beginAtZero: true } },
        }
    });
    // Make it stacked
    charts['chart-sdm'].options.scales.x.stacked = true;
    charts['chart-sdm'].update();

    // Kinerja KPI Cards
    const latestKinerja = kinerja.filter(k=>k.bulan<=8).pop() || {};
    document.getElementById('kpi-kinerja').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Rata-rata KPI (Agt)</div>
            <div class="kpi-value">${fmtPct(latestKinerja.rata_rata_kpi||0)}</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Amil KPI >90%</div>
            <div class="kpi-value">${fmtPct(latestKinerja.pct_kpi_above_90||0)}</div>
        </div>
    `;

    // Chart: KPI trend
    destroyChart('chart-kpi-trend');
    const kAvail = kinerja.filter(k=>k.bulan<=8);
    charts['chart-kpi-trend'] = new Chart(document.getElementById('chart-kpi-trend'), {
        type: 'line',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [{
                label: 'Rata-rata KPI (%)',
                data: kAvail.map(k=>k.rata_rata_kpi),
                borderColor: C.blue,
                pointBackgroundColor: C.blue,
                tension: 0.3,
                pointRadius: 4,
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { min: 0, max: 100, title: { display: true, text: '%' } } }
        }
    });

    // Chart: KPI Band stacked
    destroyChart('chart-kpi-band');
    const kpiAvail = kpi.filter(k=>k.bulan<=8);
    charts['chart-kpi-band'] = new Chart(document.getElementById('chart-kpi-band'), {
        type: 'bar',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [
                { label: '0%', data: kpiAvail.map(k=>k.band_0), backgroundColor: C.gray },
                { label: '1-69%', data: kpiAvail.map(k=>k.band_1_69), backgroundColor: C.red },
                { label: '70-89%', data: kpiAvail.map(k=>k.band_70_89), backgroundColor: C.yellow },
                { label: '90-99%', data: kpiAvail.map(k=>k.band_90_99), backgroundColor: C.blueLight },
                { label: '100%', data: kpiAvail.map(k=>k.band_100), backgroundColor: C.teal },
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Jumlah Amil' } } }
        }
    });

    // SOP & ER KPI
    const sopItems = sopRes.items || [];
    const erAvail = er.filter(e=>e.bulan<=8);
    const latestER = erAvail[erAvail.length-1] || {};
    document.getElementById('kpi-sop-er').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Total SOP Library</div>
            <div class="kpi-value">${sopRes.total || 99}</div>
        </div>
        <div class="kpi-card accent-teal">
            <div class="kpi-label">Target ER Sosmed</div>
            <div class="kpi-value">${fmtPct(latestER.target_er||0.5)}</div>
        </div>
        <div class="kpi-card accent-yellow">
            <div class="kpi-label">Realisasi ER (Agt)</div>
            <div class="kpi-value">${fmtPct(latestER.realisasi_er||0)}</div>
            <div class="kpi-sub up">▲ Di atas target</div>
        </div>
    `;

    // Chart: SOP donut
    destroyChart('chart-sop');
    charts['chart-sop'] = new Chart(document.getElementById('chart-sop'), {
        type: 'doughnut',
        data: {
            labels: sopItems.map(s=>s.kategori),
            datasets: [{ data: sopItems.map(s=>s.jumlah), backgroundColor: [C.blue, C.teal, C.yellow], borderWidth: 0 }]
        },
        options: {
            responsive: true,
            cutout: '60%',
            plugins: { legend: { position: 'bottom' } }
        }
    });

    // Chart: ER line
    destroyChart('chart-er');
    charts['chart-er'] = new Chart(document.getElementById('chart-er'), {
        type: 'line',
        data: {
            labels: MONTHS_AVAIL,
            datasets: [
                {
                    label: 'Realisasi ER (%)',
                    data: erAvail.map(e=>e.realisasi_er),
                    borderColor: C.blue,
                    backgroundColor: C.bluePale + '40',
                    fill: true,
                    tension: 0.3,
                    pointRadius: 5,
                    pointBackgroundColor: C.blue,
                },
                {
                    label: 'Target ER (%)',
                    data: erAvail.map(e=>e.target_er),
                    borderColor: C.red,
                    borderDash: [6,4],
                    pointRadius: 0,
                    fill: false,
                }
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true, title: { display: true, text: '%' } } }
        }
    });
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadKeuangan();
});
