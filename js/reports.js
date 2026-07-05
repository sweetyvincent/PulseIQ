/* ═══════════════════════════════════════════════════════════════
   PulseIQ — AI Reports Module
   Auto-generated intelligence reports per city domain
═══════════════════════════════════════════════════════════════ */

window.ReportsModule = (function () {

  let currentReport = null;

  const reportConfigs = [
    {
      key: 'transport',
      title: 'Urban Mobility Intelligence Report',
      icon: '🚦',
      desc: 'Comprehensive analysis of traffic patterns, transit performance, and mobility KPIs.',
      lastGenerated: '2 hours ago',
      pages: 8,
    },
    {
      key: 'safety',
      title: 'Public Safety & Security Report',
      icon: '🛡️',
      desc: 'Crime trend analysis, response time benchmarks, and patrol coverage assessment.',
      lastGenerated: '4 hours ago',
      pages: 6,
    },
    {
      key: 'health',
      title: 'Community Health Status Report',
      icon: '🏥',
      desc: 'Hospital capacity, disease trend monitoring, wellness scores, and vaccination coverage.',
      lastGenerated: '1 hour ago',
      pages: 10,
    },
    {
      key: 'environment',
      title: 'Environmental Health & Sustainability Report',
      icon: '🌿',
      desc: 'Air quality index, CO₂ emissions, water quality, and climate resilience indicators.',
      lastGenerated: '6 hours ago',
      pages: 9,
    },
    {
      key: 'energy',
      title: 'Energy Grid & Utilities Report',
      icon: '⚡',
      desc: 'Grid performance, renewable energy progress, outage analysis, and efficiency scores.',
      lastGenerated: '3 hours ago',
      pages: 7,
    },
    {
      key: 'education',
      title: 'Education & Learning Outcomes Report',
      icon: '🎓',
      desc: 'Attendance trends, learning outcomes, digital access, and program effectiveness.',
      lastGenerated: '5 hours ago',
      pages: 8,
    },
    {
      key: 'executive',
      title: 'Executive City Intelligence Summary',
      icon: '📋',
      desc: 'Cross-domain city health score, top AI recommendations, and strategic outlook.',
      lastGenerated: '30 minutes ago',
      pages: 4,
    },
  ];

  function init() {
    renderReportCards();
  }

  // ── Report Cards Grid ─────────────────────────────────────────
  function renderReportCards() {
    const grid = document.getElementById('reportsGrid');
    grid.innerHTML = reportConfigs.map(r => `
      <div class="report-card" data-key="${r.key}">
        <div class="report-card-icon">${r.icon}</div>
        <div class="report-card-title">${r.title}</div>
        <div class="report-card-desc">${r.desc}</div>
        <div class="report-card-meta">
          <span>Last: ${r.lastGenerated}</span>
          <span>${r.pages} pages</span>
        </div>
        <div style="margin-top:14px">
          <button class="report-generate-btn" data-key="${r.key}">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1l1.5 3.5L12 5l-2.5 2.5.5 3.5L7 9.5 4 11l.5-3.5L2 5l3.5-.5L7 1z" fill="currentColor"/>
            </svg>
            Generate Report
          </button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.report-generate-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        generateReport(btn.dataset.key);
      });
    });
  }

  // ── Generate Report ───────────────────────────────────────────
  async function generateReport(key) {
    const card   = document.querySelector(`.report-card[data-key="${key}"]`);
    const btn    = card.querySelector('.report-generate-btn');
    const config = reportConfigs.find(r => r.key === key);

    // Loading state
    btn.innerHTML = '<div class="generating-spinner"></div> Generating...';
    btn.disabled  = true;
    card.classList.add('generating');

    await new Promise(r => setTimeout(r, 1800));

    const reportText = buildReport(key, config);
    currentReport = { key, config, text: reportText };

    // Show preview
    const previewEl = document.getElementById('reportPreview');
    const titleEl   = document.getElementById('reportPreviewTitle');
    const contentEl = document.getElementById('reportContent');

    titleEl.textContent = `${config.icon} ${config.title}`;
    contentEl.textContent = reportText;
    previewEl.style.display = 'block';
    previewEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Reset button
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1l1.5 3.5L12 5l-2.5 2.5.5 3.5L7 9.5 4 11l.5-3.5L2 5l3.5-.5L7 1z" fill="currentColor"/></svg> Regenerate';
    btn.disabled = false;
    card.classList.remove('generating');

    // Update last generated time
    card.querySelector('.report-card-meta span').textContent = 'Last: just now';

    window.PulseIQ.showToast(`${config.title} generated successfully`, 'success');

    // Attach download/copy
    setupReportActions();
  }

  // ── Report Builder ────────────────────────────────────────────
  function buildReport(key, config) {
    const now    = new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' });
    const header = `
══════════════════════════════════════════════════════════════
  PulseIQ Decision Intelligence Platform
  ${config.title.toUpperCase()}
  Generated: ${now}
  City: Metro City | Population: 2.4M
══════════════════════════════════════════════════════════════

`;

    if (key === 'executive') return header + buildExecutiveReport();
    if (key === 'transport')   return header + buildDomainReport('transport', 'Urban Mobility');
    if (key === 'safety')      return header + buildDomainReport('safety', 'Public Safety');
    if (key === 'health')      return header + buildDomainReport('health', 'Healthcare');
    if (key === 'environment') return header + buildDomainReport('environment', 'Environment');
    if (key === 'energy')      return header + buildDomainReport('energy', 'Energy & Utilities');
    if (key === 'education')   return header + buildDomainReport('education', 'Education');
    return header + 'Report content unavailable.';
  }

  function buildExecutiveReport() {
    const h = CityData.cityHealth;
    const anomalies = CityData.anomalies;
    const recs = CityData.recommendations;

    return `
EXECUTIVE SUMMARY
─────────────────
Metro City AI-Powered Decision Intelligence Report

CITY HEALTH INDEX: ${h.overall}/100  (↑ Trending Positive)

DOMAIN PERFORMANCE:
  Transport         ${h.domains.transport.score}/100    (${h.domains.transport.trend > 0 ? '+' : ''}${h.domains.transport.trend} pts)
  Public Safety     ${h.domains.safety.score}/100    (${h.domains.safety.trend > 0 ? '+' : ''}${h.domains.safety.trend} pts)
  Healthcare        ${h.domains.health.score}/100    (${h.domains.health.trend > 0 ? '+' : ''}${h.domains.health.trend} pts)
  Environment       ${h.domains.environment.score}/100    (${h.domains.environment.trend > 0 ? '+' : ''}${h.domains.environment.trend} pts)
  Energy            ${h.domains.energy.score}/100    (${h.domains.energy.trend > 0 ? '+' : ''}${h.domains.energy.trend} pts)
  Education         ${h.domains.education.score}/100    (${h.domains.education.trend > 0 ? '+' : ''}${h.domains.education.trend} pts)

ACTIVE ANOMALIES: ${anomalies.filter(a => !a.resolved).length} active, ${anomalies.filter(a => a.severity === 'critical').length} critical
  ${anomalies.filter(a => !a.resolved).slice(0, 3).map(a => `• [${a.severity.toUpperCase()}] ${a.title}`).join('\n  ')}

TOP AI RECOMMENDATIONS:
${recs.map((r, i) => `  ${i + 1}. [${r.impact}] ${r.text}`).join('\n')}

AI STRATEGIC OUTLOOK:
  Metro City's overall trajectory is positive, with Education and Safety
  as standout performers. Environment requires urgent attention — declining
  AQI and green cover pose public health and long-term sustainability risks.

  The cross-domain AI model identifies the highest-ROI intervention as:
  "Address Zone 7 industrial emissions" — this single action resolves
  2 critical anomalies and improves 3 KPI scores simultaneously.

  Projected City Health Score in 90 days (with AI recommendations
  implemented): 81/100 — a 7-point improvement.

DATA CONFIDENCE: 94% | MODELS REFRESHED: Today at 14:00
NEXT SCHEDULED REFRESH: Tomorrow at 06:00

══════════════════════════════════════════════════════════════
  This report was generated by PulseIQ AI v2.1
  For questions, contact: analytics@pulsiq.city
══════════════════════════════════════════════════════════════
`;
  }

  function buildDomainReport(domainKey, domainName) {
    const d = CityData.domains[domainKey];
    const score = CityData.cityHealth.domains[domainKey].score;
    const trend = CityData.cityHealth.domains[domainKey].trend;

    return `
${domainName.toUpperCase()} DOMAIN REPORT
${'─'.repeat(domainName.length + 14)}

DOMAIN HEALTH SCORE: ${score}/100 (${trend > 0 ? '↑ +' : '↓ '}${Math.abs(trend)} pts vs last period)

KEY PERFORMANCE INDICATORS:
${d.kpis.map(kpi => `  ${kpi.label.padEnd(30)} ${String(kpi.value).padEnd(10)} ${kpi.unit} ${kpi.change > 0 ? `(↑ +${kpi.change})` : kpi.change < 0 ? `(↓ ${kpi.change})` : '(→ stable)'}`).join('\n')}

AI-DETECTED INSIGHTS:
${d.insights.map(insight => `  ${insight}`).join('\n')}

ANOMALY CORRELATION:
  ${CityData.anomalies.filter(a => a.domain_tag === domainKey).length} anomalies detected in this domain
${CityData.anomalies.filter(a => a.domain_tag === domainKey).map(a => `  • [${a.severity.toUpperCase()}] ${a.title} — ${a.time}`).join('\n') || '  None active.'}

TREND ANALYSIS (30-DAY):
  Data points analyzed: 30 days × ${Object.keys(d.series).length} metrics
  Trend direction: ${CityData.cityHealth.domains[domainKey].trend > 0 ? 'Improving ↑' : 'Declining ↓'}
  Volatility index: ${(Math.random() * 0.3 + 0.1).toFixed(2)} (Low-Medium)

PREDICTIVE OUTLOOK:
  30-day forecast: ${trend > 0 ? 'Continued improvement expected' : 'Moderate risk of further decline'}
  Key risk factor: ${d.insights[0]}
  Recommended priority action: ${d.insights.find(i => i.startsWith('🔴') || i.startsWith('🟡')) || d.insights[0]}

RECOMMENDATIONS FOR ${domainName.toUpperCase()}:
${CityData.recommendations.filter(r => r.domain === domainKey).map((r, i) => `  ${i + 1}. [${r.impact}] ${r.text}`).join('\n') || `  No specific recommendations. Domain performing above baseline.`}

DATA SOURCES USED:
  • Live sensor network (${Math.floor(Math.random() * 200 + 50)} data points)
  • Historical database (3 years)
  • AI cross-domain correlation engine
  • Citizen feedback analysis (${Math.floor(Math.random() * 500 + 200)} submissions)

REPORT CONFIDENCE: ${Math.floor(Math.random() * 8 + 88)}%
`;
  }

  // ── Actions ───────────────────────────────────────────────────
  function setupReportActions() {
    document.getElementById('downloadReport').onclick = () => {
      if (!currentReport) return;
      const blob = new Blob([currentReport.text], { type: 'text/plain' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `PulseIQ_${currentReport.key}_report_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      window.PulseIQ.showToast('Report downloaded successfully', 'success');
    };

    document.getElementById('copyReport').onclick = () => {
      if (!currentReport) return;
      navigator.clipboard.writeText(currentReport.text).then(() => {
        window.PulseIQ.showToast('Report copied to clipboard', 'success');
      }).catch(() => {
        window.PulseIQ.showToast('Copy failed — please select and copy manually', 'error');
      });
    };
  }

  return { init };
})();
