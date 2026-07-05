/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Predictive Analytics Module
   AI-powered forecasts with confidence bands
═══════════════════════════════════════════════════════════════ */

window.PredictorModule = (function () {

  let activeDays  = 30;
  const chartInstances = {};

  const forecastDomains = [
    { key: 'transport',   emoji: '🚦' },
    { key: 'health',      emoji: '🏥' },
    { key: 'environment', emoji: '🌿' },
    { key: 'energy',      emoji: '⚡' },
  ];

  function init() {
    renderPredictorContent();
    setupToggle();
  }

  function setupToggle() {
    const toggle = document.getElementById('forecastToggle');
    if (!toggle) return;
    toggle.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggle.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeDays = parseInt(btn.dataset.days, 10);
        updateAllCharts();
      });
    });
  }

  function renderPredictorContent() {
    const container = document.getElementById('predictorContent');
    container.innerHTML = `
      <div class="predictor-grid" id="predictorGrid"></div>
    `;

    const grid = document.getElementById('predictorGrid');

    forecastDomains.forEach(fd => {
      const f = CityData.forecasts[fd.key];
      if (!f) return;

      const direction = f.direction === 'up' ? '↑ Rising' : f.direction === 'down' ? '↓ Falling' : '→ Stable';
      const badgeClass = f.direction === 'up' ? 'down' : f.direction === 'down' ? '' : 'neutral';

      const card = document.createElement('div');
      card.className = 'predictor-card';
      card.dataset.domain = fd.key;
      card.innerHTML = `
        <div class="predictor-card-header">
          <div class="predictor-title">
            <span>${fd.emoji}</span>
            ${f.title}
          </div>
          <span class="forecast-badge ${badgeClass}">${direction}</span>
        </div>
        <p class="predictor-summary" id="narrative-${fd.key}"></p>
        <div class="chart-container" style="height:200px">
          <canvas id="forecast-chart-${fd.key}"></canvas>
        </div>
        <div class="ai-narrative">
          <div class="ai-narrative-label">⚡ AI Narrative</div>
          <p id="ai-narrative-${fd.key}"></p>
        </div>
      `;
      grid.appendChild(card);
    });

    // Render charts after DOM is painted
    requestAnimationFrame(() => {
      updateAllCharts();
    });
  }

  function updateAllCharts() {
    forecastDomains.forEach(fd => renderForecastChart(fd.key));
  }

  function renderForecastChart(domainKey) {
    const f  = CityData.forecasts[domainKey];
    if (!f) return;

    const dayKey = `data${activeDays}`;
    const fData  = f[dayKey];
    if (!fData) return;

    // Update narrative
    const narrativeEl = document.getElementById(`narrative-${domainKey}`);
    if (narrativeEl) {
      narrativeEl.textContent = '';
      typeText(narrativeEl, `${activeDays}-day forecast for ${f.title.split(' ')[0]} metrics.`, 20);
    }
    const aiNarrativeEl = document.getElementById(`ai-narrative-${domainKey}`);
    if (aiNarrativeEl) {
      aiNarrativeEl.textContent = '';
      setTimeout(() => typeText(aiNarrativeEl, f[`narrative${activeDays}`], 15), 200);
    }

    // Destroy existing chart
    const existing = Chart.getChart(`forecast-chart-${domainKey}`);
    if (existing) existing.destroy();

    const ctx = document.getElementById(`forecast-chart-${domainKey}`);
    if (!ctx) return;

    const labels = CityData.utils.forecastLabels(activeDays);

    ChartFactory.createForecastLine(
      ctx.getContext('2d'),
      labels,
      fData.forecast,
      fData.upper,
      fData.lower,
      f.color,
      f.unit
    );
  }

  // ── Typewriter effect ────────────────────────────────────────
  function typeText(el, text, speed = 20) {
    el.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i++];
      } else {
        clearInterval(interval);
      }
    }, speed);
  }

  return { init };
})();
