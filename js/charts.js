/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Chart Factory
   Unified dark-theme chart utilities using Chart.js
═══════════════════════════════════════════════════════════════ */

window.ChartFactory = (function () {

  // ── Global defaults ─────────────────────────────────────────
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.font.size = 12;

  const gridColor  = 'rgba(255,255,255,0.05)';
  const tickColor  = '#475569';

  function commonAxes(yLabel = '', xLabel = '') {
    return {
      x: {
        grid: { color: gridColor, drawBorder: false },
        ticks: { color: tickColor, maxTicksLimit: 8, maxRotation: 0 },
        ...(xLabel && { title: { display: true, text: xLabel, color: tickColor } }),
      },
      y: {
        grid: { color: gridColor, drawBorder: false },
        ticks: { color: tickColor },
        beginAtZero: false,
        ...(yLabel && { title: { display: true, text: yLabel, color: tickColor } }),
      },
    };
  }

  function commonLegend(display = true) {
    return {
      display,
      labels: {
        color: '#94a3b8',
        usePointStyle: true,
        pointStyleWidth: 8,
        padding: 20,
        font: { size: 12 },
      },
    };
  }

  function commonTooltip() {
    return {
      backgroundColor: 'rgba(13,18,37,0.95)',
      borderColor: 'rgba(108,99,255,0.3)',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 12,
      cornerRadius: 8,
      displayColors: true,
    };
  }

  // ── Line Chart ───────────────────────────────────────────────
  function createLine(ctx, labels, datasets, options = {}) {
    const chartDatasets = datasets.map(ds => ({
      label: ds.label,
      data:  ds.data,
      borderColor: ds.color,
      backgroundColor: ds.fill
        ? (typeof ds.fill === 'string' ? ds.fill : createGradient(ctx, ds.color))
        : 'transparent',
      borderWidth: ds.borderWidth || 2,
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: ds.color,
      tension: 0.4,
      fill: !!ds.fill,
    }));

    return new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: chartDatasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800, easing: 'easeInOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: commonLegend(datasets.length > 1),
          tooltip: commonTooltip(),
        },
        scales: commonAxes(options.yLabel, options.xLabel),
        ...options.extra,
      },
    });
  }

  // ── Line Chart with Confidence Band ─────────────────────────
  function createForecastLine(ctx, labels, forecast, upper, lower, color, unit = '') {
    return new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Forecast',
            data: forecast,
            borderColor: color,
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            pointRadius: 0,
            pointHoverRadius: 5,
            tension: 0.4,
            order: 0,
          },
          {
            label: 'Upper Bound',
            data: upper,
            borderColor: 'transparent',
            backgroundColor: hexToRgba(color, 0.12),
            borderWidth: 0,
            pointRadius: 0,
            tension: 0.4,
            fill: '+1',
            order: 1,
          },
          {
            label: 'Lower Bound',
            data: lower,
            borderColor: 'transparent',
            backgroundColor: hexToRgba(color, 0.12),
            borderWidth: 0,
            pointRadius: 0,
            tension: 0.4,
            fill: false,
            order: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000, easing: 'easeInOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...commonTooltip(),
            callbacks: {
              label: ctx => {
                if (ctx.dataset.label === 'Forecast') return ` ${ctx.dataset.label}: ${ctx.parsed.y} ${unit}`;
                if (ctx.dataset.label === 'Upper Bound') return ` Confidence Upper: ${ctx.parsed.y} ${unit}`;
                return null;
              },
              filter: item => item.dataset.label !== 'Lower Bound',
            },
          },
        },
        scales: commonAxes(unit),
      },
    });
  }

  // ── Bar Chart ────────────────────────────────────────────────
  function createBar(ctx, labels, datasets, options = {}) {
    const chartDatasets = datasets.map(ds => ({
      label: ds.label,
      data:  ds.data,
      backgroundColor: ds.colors || ds.color,
      borderRadius: 4,
      borderSkipped: false,
    }));

    return new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: chartDatasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 700 },
        plugins: {
          legend: commonLegend(datasets.length > 1),
          tooltip: commonTooltip(),
        },
        scales: {
          ...commonAxes(options.yLabel),
          x: { ...commonAxes().x, grid: { display: false } },
        },
        ...options.extra,
      },
    });
  }

  // ── Doughnut Chart ───────────────────────────────────────────
  function createDoughnut(ctx, labels, data, colors, options = {}) {
    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors.map(c => hexToRgba(c, 0.8)),
          borderColor: colors,
          borderWidth: 1,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        animation: { duration: 900, animateRotate: true },
        plugins: {
          legend: {
            ...commonLegend(true),
            position: options.legendPos || 'right',
          },
          tooltip: commonTooltip(),
        },
      },
    });
  }

  // ── Radar Chart ──────────────────────────────────────────────
  function createRadar(ctx, labels, datasets) {
    return new Chart(ctx, {
      type: 'radar',
      data: {
        labels,
        datasets: datasets.map(ds => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color,
          backgroundColor: hexToRgba(ds.color, 0.1),
          borderWidth: 2,
          pointBackgroundColor: ds.color,
          pointRadius: 4,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 900 },
        plugins: {
          legend: commonLegend(datasets.length > 1),
          tooltip: commonTooltip(),
        },
        scales: {
          r: {
            grid: { color: gridColor },
            angleLines: { color: gridColor },
            pointLabels: { color: '#94a3b8', font: { size: 12 } },
            ticks: { color: tickColor, backdropColor: 'transparent' },
            min: 0, max: 100,
          },
        },
      },
    });
  }

  // ── Doughnut Ring (City Health Score) ────────────────────────
  function createHealthRing(ctx, score) {
    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [score, 100 - score],
          backgroundColor: [
            createRingGradient(ctx, score),
            'rgba(255,255,255,0.04)',
          ],
          borderWidth: 0,
          hoverOffset: 0,
        }],
      },
      options: {
        responsive: false,
        cutout: '75%',
        animation: { duration: 1200, animateRotate: true, easing: 'easeInOutQuart' },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
      },
    });
  }

  // ── Mini Sparkline (for domain cards) ────────────────────────
  function createSparkline(ctx, data, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 50);
    gradient.addColorStop(0, hexToRgba(color, 0.3));
    gradient.addColorStop(1, hexToRgba(color, 0));

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map((_, i) => i),
        datasets: [{
          data,
          borderColor: color,
          backgroundColor: gradient,
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { display: false },
          y: { display: false },
        },
      },
    });
  }

  // ── Helpers ──────────────────────────────────────────────────
  function createGradient(ctx, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, hexToRgba(color, 0.25));
    gradient.addColorStop(1, hexToRgba(color, 0));
    return gradient;
  }

  function createRingGradient(ctx, score) {
    const color = score >= 75 ? '#00c896' : score >= 50 ? '#ffb347' : '#ff6b6b';
    return color;
  }

  function hexToRgba(hex, alpha) {
    if (hex.startsWith('rgba') || hex.startsWith('rgb')) {
      // Already rgba — just adjust alpha
      return hex.replace(/[\d.]+\)$/, `${alpha})`);
    }
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function destroyChart(canvasId) {
    const existing = Chart.getChart(canvasId);
    if (existing) existing.destroy();
  }

  return {
    createLine,
    createForecastLine,
    createBar,
    createDoughnut,
    createRadar,
    createHealthRing,
    createSparkline,
    hexToRgba,
    destroyChart,
  };
})();
