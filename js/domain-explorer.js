/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Domain Explorer Module
   Deep-dive analytics across all 6 city domains
═══════════════════════════════════════════════════════════════ */

window.DomainExplorerModule = (function () {

  const domainOrder = ['transport', 'safety', 'health', 'environment', 'energy', 'education'];
  let activeTab = 'transport';
  let mainChart = null;
  let pieChart  = null;
  let radarChart = null;

  const tabConfig = [
    { key: 'transport',   label: 'Urban Mobility',   emoji: '🚦' },
    { key: 'safety',      label: 'Public Safety',    emoji: '🛡️' },
    { key: 'health',      label: 'Healthcare',       emoji: '🏥' },
    { key: 'environment', label: 'Environment',      emoji: '🌿' },
    { key: 'energy',      label: 'Energy',           emoji: '⚡' },
    { key: 'education',   label: 'Education',        emoji: '🎓' },
  ];

  function init(domainKey) {
    activeTab = domainKey || activeTab || 'transport';
    renderTabs();
    renderDomainContent(activeTab);
  }

  // ── Tabs ─────────────────────────────────────────────────────
  function renderTabs() {
    const container = document.getElementById('domainTabs');
    container.innerHTML = tabConfig.map(t => `
      <button class="domain-tab ${t.key === activeTab ? 'active' : ''}" data-domain="${t.key}">
        <span class="tab-emoji">${t.emoji}</span>
        ${t.label}
      </button>
    `).join('');

    container.querySelectorAll('.domain-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.domain;
        renderTabs();
        renderDomainContent(activeTab);
      });
    });
  }

  // ── Domain Content ───────────────────────────────────────────
  function renderDomainContent(domainKey) {
    const d = CityData.domains[domainKey];
    const container = document.getElementById('domainContent');
    container.innerHTML = `
      <div class="domain-content-area">
        <div class="domain-kpi-row" id="domainKpiRow"></div>
        <div class="domain-charts-grid">
          <div class="glass-card">
            <div class="card-header">
              <h3 class="card-title"><span class="title-dot" style="background:${d.color}; box-shadow: 0 0 8px ${d.color}50"></span>${d.name} — 30-Day Trends</h3>
            </div>
            <div class="chart-container"><canvas id="domainMainChart"></canvas></div>
          </div>
          <div class="glass-card">
            <div class="card-header">
              <h3 class="card-title"><span class="title-dot dot-purple"></span>Distribution</h3>
            </div>
            <div class="chart-container"><canvas id="domainPieChart"></canvas></div>
          </div>
        </div>
        <div class="glass-card domain-insights">
          <div class="card-header">
            <h3 class="card-title">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="color:var(--violet)">
                <path d="M8 1l1.5 3.5L13 5l-2.5 2.5.5 3.5L8 9.5 5 11l.5-3.5L3 5l3.5-.5L8 1z" fill="currentColor"/>
              </svg>
              AI Insights
            </h3>
            <div class="ai-powered-label">AI Generated</div>
          </div>
          <div id="domainInsightChips"></div>
        </div>
      </div>
    `;

    renderKPIs(d);
    renderMainChart(d, domainKey);
    renderPieChart(d);
    renderInsights(d);
  }

  // ── KPIs ─────────────────────────────────────────────────────
  function renderKPIs(d) {
    const row = document.getElementById('domainKpiRow');
    row.innerHTML = d.kpis.map(kpi => {
      const changeSign   = kpi.change > 0 ? '+' : '';
      const positiveGood = kpi.trend === 'up';
      const changeColor  = kpi.change === 0 ? 'var(--amber)' : positiveGood ? 'var(--emerald)' : 'var(--rose)';
      return `
        <div class="kpi-card">
          <div class="kpi-value" style="color:${d.color}">${kpi.value}</div>
          <div class="kpi-label">${kpi.label}</div>
          <div class="kpi-change" style="color:${changeColor}">
            ${changeSign}${kpi.change} ${kpi.unit} vs last week
          </div>
        </div>
      `;
    }).join('');
  }

  // ── Main Chart ───────────────────────────────────────────────
  function renderMainChart(d, domainKey) {
    if (mainChart) { mainChart.destroy(); mainChart = null; }
    ChartFactory.destroyChart('domainMainChart');

    const ctx = document.getElementById('domainMainChart').getContext('2d');
    const seriesEntries = Object.entries(d.series);

    const domainColors = ['#6c63ff', '#00d4ff', '#00c896'];
    const datasets = seriesEntries.map(([key, data], i) => ({
      label: key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()),
      data,
      color: i === 0 ? d.color : domainColors[i],
      fill: i === 0,
    }));

    mainChart = ChartFactory.createLine(ctx, d.timeSeriesLabels, datasets, { yLabel: '' });
  }

  // ── Pie Chart ────────────────────────────────────────────────
  function renderPieChart(d) {
    if (pieChart) { pieChart.destroy(); pieChart = null; }
    ChartFactory.destroyChart('domainPieChart');

    const pieColors = ['#6c63ff', '#00d4ff', '#00c896', '#ffb347', '#ff6b6b'];
    const ctx = document.getElementById('domainPieChart').getContext('2d');
    pieChart = ChartFactory.createDoughnut(ctx, d.pieLabels, d.pieData, pieColors, { legendPos: 'bottom' });
  }

  // ── Insights ─────────────────────────────────────────────────
  function renderInsights(d) {
    const container = document.getElementById('domainInsightChips');
    container.innerHTML = d.insights.map(insight => `
      <span class="insight-chip">${insight}</span>
    `).join('');
  }

  return { init };
})();
