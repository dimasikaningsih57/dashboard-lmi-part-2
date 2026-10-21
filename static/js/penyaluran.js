/**
 * Dashboard Penyaluran Program — LMI
 * Halaman terpisah dari dashboard.js (tidak mengubah dashboard utama).
 */

const C = {
    navy: '#1B2A4A', blue: '#2E5FA1', blueLight: '#4A90D9', bluePale: '#B8D4F0',
    yellow: '#F5A623', teal: '#0D9488', red: '#E74C3C', purple: '#8E44AD', gray: '#95A5A6',
};

// Warna tetap per program (konsisten di semua chart)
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

function fmtShort(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',') + ' M';
    if (n >= 1e6) return (n / 1e6).toFixed(0) + ' Jt';
    if (n >= 1e3) return (n / 1e3).toFixed(0) + ' Rb';
    return nf.format(n);
}
const fmtRp = n => 'Rp ' + fmtShort(n);
const fmtRpFull = n => 'Rp ' + nf.format(Math.round(n));
const fmtPct = n => n.toFixed(1).replace('.', ',') + '%';

async function loadPenyaluran() {
    const [rows, mustahik] = await Promise.all([
        fetch('/api/penyaluran-program').then(r => r.json()),
        fetch('/api/capaian-mustahik').then(r => r.json()),
    ]);

    // ── Susun per program ───────────────────────────────────────
    const programs = [...new Set(rows.map(r => r.program))];
    const by = {};
    programs.forEach(p => {
        const pr = rows.filter(r => r.program === p).sort((a, b) => a.bulan - b.bulan);
        by[p] = {
            penerima: pr.map(r => r.penerima),
            dana: pr.map(r => r.dana),            // null = belum ada data
            totalPenerima: pr.reduce((s, r) => s + (r.penerima || 0), 0),
            totalDana: pr.reduce((s, r) => s + (r.dana || 0), 0),
        };
    });

    const totalPenerima = programs.reduce((s, p) => s + by[p].totalPenerima, 0);
    const totalDana = programs.reduce((s, p) => s + by[p].totalDana, 0);
    const topDana = [...programs].sort((a, b) => by[b].totalDana - by[a].totalDana)[0];
    const topPenerima = [...programs].sort((a, b) => by[b].totalPenerima - by[a].totalPenerima)[0];

    // Bulan yang dananya kosong di semua program
    const missingMonths = MONTHS.filter((m, i) => programs.every(p => by[p].dana[i] === null));

    // ── KPI ─────────────────────────────────────────────────────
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

    // ── Chart: penerima per bulan (stacked) ─────────────────────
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
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${nf.format(ctx.parsed.y)}` } },
            },
            scales: {
                x: { stacked: true },
                y: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtShort(v) } },
            },
        },
    });

    // ── Chart: total penerima per program (horizontal) ──────────
    const sortedP = [...programs].sort((a, b) => by[b].totalPenerima - by[a].totalPenerima);
    new Chart(document.getElementById('chart-penerima-total'), {
        type: 'bar',
        data: {
            labels: sortedP,
            datasets: [{
                data: sortedP.map(p => by[p].totalPenerima),
                backgroundColor: sortedP.map(p => PROGRAM_COLOR[p] || C.gray),
                borderRadius: 6,
            }],
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => nf.format(ctx.parsed.x) + ' penerima' } },
            },
            scales: { x: { beginAtZero: true, ticks: { callback: v => fmtShort(v) } } },
        },
    });

    // ── Chart: persentase dana per program (doughnut) ───────────
    const sortedD = [...programs].sort((a, b) => by[b].totalDana - by[a].totalDana);
    new Chart(document.getElementById('chart-dana-share'), {
        type: 'doughnut',
        data: {
            labels: sortedD,
            datasets: [{
                data: sortedD.map(p => by[p].totalDana),
                backgroundColor: sortedD.map(p => PROGRAM_COLOR[p] || C.gray),
                borderWidth: 0,
            }],
        },
        options: {
            responsive: true,
            cutout: '58%',
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.label}: ${fmtRp(ctx.parsed)} (${fmtPct(ctx.parsed / totalDana * 100)})`,
                    },
                },
            },
        },
    });

    // ── Chart: dana per bulan (stacked, null = celah) ───────────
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
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtRp(ctx.parsed.y)}` } },
            },
            scales: {
                x: { stacked: true },
                y: { stacked: true, beginAtZero: true, ticks: { callback: v => fmtRp(v) } },
            },
        },
    });

    // ── Tabel ringkasan ─────────────────────────────────────────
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

    // ── Capaian mustahik ────────────────────────────────────────
    const accents = ['', 'accent-teal', 'accent-yellow'];
    document.getElementById('kpi-mustahik').innerHTML = mustahik.map((m, i) => {
        const pct = m.target ? m.capaian / m.target * 100 : 0;
        const cls = pct >= 90 ? 'green' : (pct >= 50 ? 'yellow' : 'red');
        return `<div class="kpi-card ${accents[i] || ''}">
            <div class="kpi-label">${m.indikator}</div>
            <div class="kpi-value">${nf.format(m.capaian)} <span class="kpi-of">/ ${nf.format(m.target)}</span></div>
            <div class="progress-bar mt-4"><div class="progress-fill ${cls}" style="width:${Math.min(pct, 100)}%"></div></div>
            <div class="kpi-sub text-muted">Capaian ${fmtPct(pct)} dari target · Jan–Agt 2026</div>
        </div>`;
    }).join('');
}

document.addEventListener('DOMContentLoaded', loadPenyaluran);