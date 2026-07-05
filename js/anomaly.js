/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Anomaly Detection Module
   Real-time anomaly feed with severity filtering & root-cause AI
═══════════════════════════════════════════════════════════════ */

window.AnomalyModule = (function () {

  let activeFilter = 'all';

  function init() {
    renderStats();
    renderList(activeFilter);
    setupFilters();
    startSimulatedLiveFeed();
  }

  // ── Stats Row ────────────────────────────────────────────────
  function renderStats() {
    const anomalies  = CityData.anomalies;
    const critical   = anomalies.filter(a => a.severity === 'critical').length;
    const warning    = anomalies.filter(a => a.severity === 'warning').length;
    const info       = anomalies.filter(a => a.severity === 'info').length;
    const resolved   = anomalies.filter(a => a.resolved).length;

    const statsEl = document.getElementById('anomalyStatsRow');
    statsEl.innerHTML = [
      { value: anomalies.length, label: 'Total Anomalies', color: '#94a3b8' },
      { value: critical,         label: 'Critical',         color: '#ff6b6b' },
      { value: warning,          label: 'Warnings',         color: '#ffb347' },
      { value: resolved,         label: 'Resolved',         color: '#00c896' },
    ].map(s => `
      <div class="anomaly-stat-card">
        <div class="anomaly-stat-value" style="color:${s.color}">${s.value}</div>
        <div class="anomaly-stat-label">${s.label}</div>
      </div>
    `).join('');
  }

  // ── Anomaly List ─────────────────────────────────────────────
  function renderList(filter) {
    const list = document.getElementById('anomalyList');
    let anomalies = CityData.anomalies;

    if (filter !== 'all') {
      anomalies = anomalies.filter(a => a.severity === filter);
    }

    if (anomalies.length === 0) {
      list.innerHTML = `<div class="sim-results-placeholder" style="text-align:center;padding:40px">
        <div style="font-size:36px;margin-bottom:10px">✅</div>
        <p>No anomalies in this category. All systems nominal.</p>
      </div>`;
      return;
    }

    list.innerHTML = anomalies.map(a => renderAnomalyCard(a)).join('');
    attachActionListeners();
  }

  function renderAnomalyCard(a) {
    const resolvedBadge = a.resolved
      ? `<span class="severity-pill" style="background:rgba(0,200,150,0.1);color:var(--emerald);border-color:rgba(0,200,150,0.3)">✓ Resolved</span>`
      : `<span class="severity-pill ${a.severity}">${a.severity.toUpperCase()}</span>`;

    const magnitudeLabel = a.severity === 'critical' ? `Magnitude: ${a.magnitude}%` : `Impact: ${a.magnitude}x`;

    return `
      <div class="anomaly-card ${a.severity}" data-id="${a.id}">
        <div class="anomaly-card-header">
          <div class="anomaly-card-left">
            <div class="anomaly-icon ${a.severity}">
              <span>${a.icon}</span>
            </div>
            <div>
              <div class="anomaly-title">${a.title}</div>
              <div class="anomaly-desc">${a.desc}</div>
            </div>
          </div>
          ${resolvedBadge}
        </div>

        <div class="anomaly-root-cause">
          <div class="root-cause-label">🧠 AI Root Cause Analysis</div>
          <div class="root-cause-text">${a.rootCause}</div>
        </div>

        <div class="anomaly-meta">
          <span>📍 ${a.domain}</span>
          <span>⏱ ${a.time}</span>
          <span>📊 ${magnitudeLabel}</span>
          <span>🆔 ${a.id}</span>
        </div>

        <div style="margin-top:10px; padding:10px 12px; background:rgba(108,99,255,0.06); border-radius:8px; border:1px solid rgba(108,99,255,0.15)">
          <div class="root-cause-label" style="margin-bottom:4px">✅ Recommended Action</div>
          <div class="root-cause-text" style="color:var(--text-primary)">${a.action}</div>
        </div>

        ${!a.resolved ? `
          <button class="anomaly-action" data-id="${a.id}">
            Mark as Resolved →
          </button>
        ` : ''}
      </div>
    `;
  }

  function attachActionListeners() {
    document.querySelectorAll('.anomaly-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const anomaly = CityData.anomalies.find(a => a.id === id);
        if (anomaly) {
          anomaly.resolved = true;
          btn.closest('.anomaly-card').remove();
          renderStats();
          // Update badge in sidebar
          const badge = document.getElementById('badge-anomaly');
          const activeCount = CityData.anomalies.filter(a => !a.resolved && a.severity === 'critical').length;
          if (badge) badge.textContent = activeCount > 0 ? activeCount : '';
          window.PulseIQ.showToast(`Anomaly ${id} marked as resolved`, 'success');
        }
      });
    });
  }

  // ── Filters ──────────────────────────────────────────────────
  function setupFilters() {
    const filterContainer = document.getElementById('severityFilter');
    if (!filterContainer) return;

    filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.severity;
        renderList(activeFilter);
      });
    });
  }

  // ── Simulated Live Feed ──────────────────────────────────────
  function startSimulatedLiveFeed() {
    // Occasionally show a toast for a "new" anomaly
    const simulatedAlerts = [
      '⚡ New spike detected in Energy Grid — Zone 3',
      '🌡️ Temperature anomaly: +4°C above seasonal norm',
      '🚌 Bus delay exceeding 20 min on Route 18',
    ];

    setTimeout(() => {
      const msg = simulatedAlerts[Math.floor(Math.random() * simulatedAlerts.length)];
      window.PulseIQ.showToast(msg, 'info');
    }, 8000);
  }

  return { init };
})();
