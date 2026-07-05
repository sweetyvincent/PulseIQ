/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Dashboard Module
   City health score, domain cards, alerts feed, recommendations
═══════════════════════════════════════════════════════════════ */

window.DashboardModule = (function () {

  let healthChart = null;
  let activityChart = null;
  const sparklines = {};

  const domainConfig = [
    { key: 'transport',   name: 'Urban Mobility',   emoji: '🚦', color: '#00d4ff', valueKey: 0, seriesKey: 'congestion' },
    { key: 'safety',      name: 'Public Safety',    emoji: '🛡️', color: '#ff6b6b', valueKey: 0, seriesKey: 'incidents' },
    { key: 'health',      name: 'Healthcare',       emoji: '🏥', color: '#00c896', valueKey: 0, seriesKey: 'occupancy' },
    { key: 'environment', name: 'Environment',      emoji: '🌿', color: '#34d399', valueKey: 0, seriesKey: 'aqi' },
    { key: 'energy',      name: 'Energy',           emoji: '⚡', color: '#ffb347', valueKey: 0, seriesKey: 'gridLoad' },
    { key: 'education',   name: 'Education',        emoji: '🎓', color: '#818cf8', valueKey: 0, seriesKey: 'attendance' },
  ];

  function init() {
    renderCityHealthHero();
    renderDomainCards();
    renderAlertsFeed();
    renderRecommendations();
    renderActivityChart();
    updateLastUpdated();
    animateCounters();
  }

  // ── City Health Hero ─────────────────────────────────────────
  function renderCityHealthHero() {
    const score    = CityData.cityHealth.overall;
    const domains  = CityData.cityHealth.domains;
    const cityName = CityData.chatContext?.city || 'Metro City';

    // Update city name in hero title
    const titleEl = document.getElementById('cityHealthTitle');
    if (titleEl) titleEl.textContent = `${cityName} Health Index`;

    // Ring chart
    ChartFactory.destroyChart('healthRingChart');
    if (healthChart) { try { healthChart.destroy(); } catch(e){} healthChart = null; }
    const ctx = document.getElementById('healthRingChart').getContext('2d');
    healthChart = ChartFactory.createHealthRing(ctx, score);

    // Animate score counter
    const scoreEl = document.getElementById('healthScoreValue');
    animateCounter(scoreEl, 0, score, 1200);

    // Domain bars
    const domainColors = {
      transport: '#00d4ff', safety: '#ff6b6b', health: '#00c896',
      environment: '#34d399', energy: '#ffb347', education: '#818cf8',
    };
    const barContainer = document.getElementById('healthDomainBars');
    barContainer.innerHTML = Object.entries(domains).map(([key, val]) => `
      <div class="domain-bar-item">
        <span class="domain-bar-label">${key.charAt(0).toUpperCase() + key.slice(1)}</span>
        <div class="domain-bar-track">
          <div class="domain-bar-fill" data-width="${val.score}"
               style="background: ${domainColors[key]}; width: 0%"></div>
        </div>
        <span class="domain-bar-value">${val.score}</span>
      </div>
    `).join('');

    setTimeout(() => {
      barContainer.querySelectorAll('.domain-bar-fill').forEach(el => {
        el.style.width = el.dataset.width + '%';
      });
    }, 200);

    // AI Insight
    document.getElementById('healthInsightText').textContent = AIEngine.generateCityInsight();
  }

  // ── Domain Cards ─────────────────────────────────────────────
  function renderDomainCards() {
    const grid = document.getElementById('domainCardsGrid');
    grid.innerHTML = '';

    domainConfig.forEach(cfg => {
      const domain = CityData.domains[cfg.key];
      const score  = CityData.cityHealth.domains[cfg.key].score;
      const trend  = CityData.cityHealth.domains[cfg.key].trend;
      const kpi    = domain.kpis[0];

      const statusClass = score >= 75 ? 'status-good' : score >= 55 ? 'status-warning' : 'status-critical';
      const statusText  = score >= 75 ? 'Good' : score >= 55 ? 'Warning' : 'Critical';
      const trendArrow  = trend > 0 ? '↑' : trend < 0 ? '↓' : '→';
      const trendClass  = trend > 0 ? 'trend-up' : trend < 0 ? 'trend-down' : 'trend-flat';

      const card = document.createElement('div');
      card.className = 'domain-card';
      card.dataset.domain = cfg.key;
      card.innerHTML = `
        <div class="domain-card-header">
          <div class="domain-card-icon" style="background: ${ChartFactory.hexToRgba(cfg.color, 0.15)}">
            <span style="font-size:20px">${cfg.emoji}</span>
          </div>
          <span class="domain-card-status ${statusClass}">${statusText}</span>
        </div>
        <div class="domain-card-name">${cfg.name}</div>
        <div class="domain-card-value" style="color: ${cfg.color}">${kpi.value}</div>
        <div class="domain-card-unit">${kpi.unit} — ${kpi.label}</div>
        <div class="domain-card-trend ${trendClass}">
          <span>${trendArrow}</span>
          <span>${Math.abs(trend)} pts this week</span>
          <span style="margin-left:auto; color: var(--text-muted); font-weight:400; font-size:11px">Score: ${score}/100</span>
        </div>
        <div class="domain-card-mini-chart">
          <canvas id="spark-${cfg.key}"></canvas>
        </div>
      `;

      card.addEventListener('click', () => window.PulseIQ.navigate('domains', cfg.key));
      grid.appendChild(card);
    });

    // Render sparklines after DOM is ready
    requestAnimationFrame(() => {
      domainConfig.forEach(cfg => {
        const domain = CityData.domains[cfg.key];
        const series = domain.series[cfg.seriesKey];
        const last7  = series.slice(-7);
        const canvasId = `spark-${cfg.key}`;
        // Destroy old sparkline instance first
        if (sparklines[cfg.key]) { try { sparklines[cfg.key].destroy(); } catch(e){} delete sparklines[cfg.key]; }
        ChartFactory.destroyChart(canvasId);
        const ctx = document.getElementById(canvasId);
        if (ctx) sparklines[cfg.key] = ChartFactory.createSparkline(ctx.getContext('2d'), last7, cfg.color);
      });
    });
  }

  // ── Alerts Feed ──────────────────────────────────────────────
  function renderAlertsFeed() {
    const feed = document.getElementById('dashboardAlertsFeed');
    const alerts = CityData.anomalies.filter(a => !a.resolved).slice(0, 4);

    feed.innerHTML = alerts.map(a => {
      const sevClass = a.severity === 'critical' ? 'sev-critical' : a.severity === 'warning' ? 'sev-warning' : 'sev-info';
      return `
        <div class="alert-item" onclick="window.PulseIQ.navigate('anomaly')">
          <div class="alert-severity-dot ${sevClass}"></div>
          <div class="alert-body">
            <div class="alert-title">${a.title}</div>
            <div class="alert-meta">${a.domain} · ${a.desc.substring(0, 55)}...</div>
          </div>
          <div class="alert-time">${a.time}</div>
        </div>
      `;
    }).join('');
  }

  // ── Recommendations ──────────────────────────────────────────
  function renderRecommendations() {
    const list = document.getElementById('recommendationsList');
    const recs = CityData.recommendations.slice(0, 4);

    list.innerHTML = recs.map((rec, i) => {
      const impactColor = rec.impact === 'Critical' ? '#ff6b6b' : rec.impact === 'High' ? '#ffb347' : '#00c896';
      return `
        <div class="recommendation-item">
          <div class="rec-number">${i + 1}</div>
          <div class="rec-text">${rec.text}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0">
            <div class="rec-impact" style="color:${impactColor}; border-color:${ChartFactory.hexToRgba(impactColor, 0.3)}; background:${ChartFactory.hexToRgba(impactColor, 0.1)}">${rec.impact}</div>
            <button class="rec-execute-btn" data-index="${i}" data-text="${encodeURIComponent(rec.text)}">
              ▶ Execute
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach execute handlers
    list.querySelectorAll('.rec-execute-btn').forEach(btn => {
      btn.addEventListener('click', () => executeRecommendation(btn));
    });
  }

  // ── Workflow Execution ──────────────────────────────────────────────
  async function executeRecommendation(btn) {
    if (btn.disabled) return;
    const text = decodeURIComponent(btn.dataset.text);
    const city = CityData.chatContext?.city || 'City';

    btn.innerHTML = '<div class="generating-spinner" style="width:10px;height:10px;border-width:1.5px"></div>';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    // Simulate workflow execution stages
    const stages = [
      `📡 Dispatching action to ${city} operations team…`,
      `✅ Action plan created and assigned to department`,
      `📊 Tracking started — ETA: 72 hours`,
    ];

    await new Promise(r => setTimeout(r, 1400));

    stages.forEach((msg, i) => {
      setTimeout(() => window.PulseIQ.showToast(msg, i === 1 ? 'success' : 'info'), i * 800);
    });

    btn.innerHTML = '✓ Dispatched';
    btn.style.background = 'rgba(0,200,150,0.15)';
    btn.style.color = 'var(--emerald)';
    btn.style.borderColor = 'rgba(0,200,150,0.3)';

    // Log to action trail
    logExecutedAction(text, city);
  }

  const executedActions = [];
  function logExecutedAction(text, city) {
    executedActions.unshift({ text, city, time: new Date().toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }) });
    // If action log panel exists, refresh it
    const logEl = document.getElementById('actionLog');
    if (logEl) {
      logEl.innerHTML = executedActions.slice(0, 5).map(a =>
        `<div class="action-log-item">✅ ${a.text.substring(0, 60)}… <span>(${a.time})</span></div>`
      ).join('');
    }
  }

  // ── Activity Chart ───────────────────────────────────────────
  function renderActivityChart() {
    ChartFactory.destroyChart('activityChart');
    const ctx = document.getElementById('activityChart').getContext('2d');
    const data = CityData.activityChart;

    activityChart = ChartFactory.createLine(
      ctx,
      data.labels,
      data.datasets.map(ds => ({
        label: ds.label,
        data:  ds.data,
        color: ds.color,
        fill:  true,
      }))
    );

    // Legend
    const legendEl = document.getElementById('activityLegend');
    legendEl.innerHTML = data.datasets.map(ds => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${ds.color}"></div>
        <span>${ds.label}</span>
      </div>
    `).join('');
  }

  // ── Counter Animation ─────────────────────────────────────────
  function animateCounter(el, from, to, duration) {
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function animateCounters() {
    document.querySelectorAll('.count-up').forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      animateCounter(el, 0, target, 1000);
    });
  }

  // ── Refresh ──────────────────────────────────────────────────
  function refresh() {
    // Safely destroy all chart instances
    Object.entries(sparklines).forEach(([k, chart]) => {
      if (chart) { try { chart.destroy(); } catch(e){} }
      delete sparklines[k];
    });
    if (healthChart)   { try { healthChart.destroy(); }   catch(e){} healthChart   = null; }
    if (activityChart) { try { activityChart.destroy(); } catch(e){} activityChart = null; }

    // Jitter the live metrics slightly to simulate a data refresh
    jitterMetrics();

    document.getElementById('healthInsightText').textContent = 'Refreshing city data...';
    setTimeout(() => {
      init();
      window.PulseIQ.showToast('Dashboard refreshed with latest data', 'success');
    }, 600);
  }

  // ── Jitter Metrics (simulates live data update) ──────────────
  function jitterMetrics() {
    const domains = CityData.domains;
    if (!domains) return;
    Object.values(domains).forEach(d => {
      if (!d.kpis) return;
      d.kpis.forEach(kpi => {
        if (typeof kpi.value === 'number') {
          const delta = (Math.random() - 0.5) * 4;
          kpi.value = parseFloat((kpi.value + delta).toFixed(1));
        }
      });
    });
    // Also slightly adjust city health score
    const delta = (Math.random() - 0.5) * 2;
    CityData.cityHealth.overall = Math.round(Math.min(99, Math.max(1, CityData.cityHealth.overall + delta)));
  }

  function updateLastUpdated() {
    const el = document.getElementById('lastUpdated');
    if (el) {
      const now = new Date();
      el.textContent = `Updated ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }
  }

  return { init, refresh };
})();
