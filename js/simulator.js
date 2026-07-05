/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Scenario Simulator Module
   What-if policy simulations with projected impact & AI analysis
═══════════════════════════════════════════════════════════════ */

window.SimulatorModule = (function () {

  let activeDomain = 'transport';
  let sliderValues  = {};
  let simChart = null;

  function init() {
    renderControls();
    bindEvents();
  }

  // ── Controls ─────────────────────────────────────────────────
  function renderControls() {
    const container = document.getElementById('simulatorControls');
    const scenarios = CityData.simulatorScenarios;

    container.innerHTML = `
      <h3>⚙️ Simulation Controls</h3>

      <div class="sim-domain-select">
        <label>Scenario Domain</label>
        <select id="simDomainSelect">
          ${Object.entries(scenarios).map(([k, s]) =>
            `<option value="${k}" ${k === activeDomain ? 'selected' : ''}>${s.label}</option>`
          ).join('')}
        </select>
      </div>

      <div class="sliders-list" id="slidersList"></div>
    `;

    renderSliders(activeDomain);

    document.getElementById('simDomainSelect').addEventListener('change', e => {
      activeDomain = e.target.value;
      sliderValues = {};
      renderSliders(activeDomain);
      clearResults();
    });
  }

  function renderSliders(domainKey) {
    const scenario = CityData.simulatorScenarios[domainKey];
    const container = document.getElementById('slidersList');
    sliderValues = {};

    container.innerHTML = scenario.sliders.map(s => {
      sliderValues[s.id] = s.default;
      return `
        <div class="slider-group">
          <div class="slider-label-row">
            <span class="slider-label">${s.label}</span>
            <span class="slider-value" id="val-${s.id}">${s.default} ${s.unit}</span>
          </div>
          <input type="range"
            id="slider-${s.id}"
            min="${s.min}" max="${s.max}" step="${s.step}" value="${s.default}"
            data-id="${s.id}" data-unit="${s.unit}"
          />
          <div class="slider-hint">${s.hint}</div>
        </div>
      `;
    }).join('');

    // Attach slider events
    container.querySelectorAll('input[type="range"]').forEach(input => {
      input.addEventListener('input', () => {
        const id   = input.dataset.id;
        const unit = input.dataset.unit;
        sliderValues[id] = parseFloat(input.value);
        document.getElementById(`val-${id}`).textContent = `${input.value} ${unit}`;
      });
    });
  }

  // ── Events ───────────────────────────────────────────────────
  function bindEvents() {
    document.getElementById('runSimulation').addEventListener('click', runSimulation);
    document.getElementById('resetSimulator').addEventListener('click', resetAll);
  }

  // ── Run Simulation ───────────────────────────────────────────
  async function runSimulation() {
    const btn = document.getElementById('runSimulation');
    btn.innerHTML = '<div class="generating-spinner"></div> Running...';
    btn.disabled = true;

    await new Promise(r => setTimeout(r, 1400)); // Simulate processing

    const scenario = CityData.simulatorScenarios[activeDomain];
    const impacts  = scenario.impacts(sliderValues);

    renderResults(impacts, scenario);

    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M5 3l9 5-9 5V3z" fill="currentColor"/></svg> Run Simulation`;
    btn.disabled = false;
    window.PulseIQ.showToast('Simulation complete — results updated', 'success');
  }

  // ── Render Results ───────────────────────────────────────────
  function renderResults(impacts, scenario) {
    const container = document.getElementById('simulatorResults');

    // Build impact cards based on domain
    const impactCards = buildImpactCards(impacts);
    const aiAnalysis  = buildAIAnalysis(impacts, scenario);

    container.innerHTML = `
      <div class="sim-impact-grid" id="simImpactGrid">
        ${impactCards}
      </div>
      <div class="sim-chart-card">
        <div class="card-header">
          <h3 class="card-title"><span class="title-dot dot-cyan"></span>Projected Impact Over 90 Days</h3>
          <div class="ai-powered-label">AI Projection</div>
        </div>
        <div class="chart-container" style="height:220px">
          <canvas id="simChart"></canvas>
        </div>
      </div>
      <div class="sim-ai-analysis">
        <h4>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1l1.5 3.5L12 5l-2.5 2.5.5 3.5L7 9.5 4 11l.5-3.5L2 5l3.5-.5L7 1z" fill="#6c63ff"/>
          </svg>
          AI Cost-Benefit Analysis
        </h4>
        <p>${aiAnalysis}</p>
        <div style="margin-top:16px;display:flex;justify-content:flex-end">
          <button class="btn btn-primary" id="executeSimPlanBtn" style="font-size:13px;padding:8px 16px">
            ⚡ Execute Strategic Plan
          </button>
        </div>
      </div>
    `;

    renderSimChart(impacts);

    // Bind execute strategic plan event
    document.getElementById('executeSimPlanBtn').addEventListener('click', async () => {
      const btn = document.getElementById('executeSimPlanBtn');
      if (btn.disabled) return;
      btn.disabled = true;
      btn.innerHTML = '<div class="generating-spinner" style="width:12px;height:12px;border-width:2px"></div> Processing...';

      const city = CityData.chatContext?.city || 'City';
      window.PulseIQ.showToast(`Drafting execution order for ${city} ${scenario.label} plan…`, 'info');

      await new Promise(r => setTimeout(r, 1200));
      window.PulseIQ.showToast(`Allocating ₹${impacts.costEstimate} Crore from urban development budget…`, 'info');

      await new Promise(r => setTimeout(r, 1000));
      window.PulseIQ.showToast(`🚀 Strategic Plan Executed! City models updating…`, 'success');

      btn.innerHTML = '✓ Plan Executed';
      btn.style.background = 'rgba(0,200,150,0.15)';
      btn.style.color = 'var(--emerald)';
      btn.style.borderColor = 'rgba(0,200,150,0.3)';

      // Push a new alert/notification to show it worked
      CityData.notifications.unshift({
        title: `⚡ Plan Executed: ${scenario.label}`,
        text: `Budget of ₹${impacts.costEstimate}Cr allocated. Targeted satisfaction: ${Math.round(impacts.citizenSatisfaction)}%.`,
        time: 'Just now'
      });

      // Update active notification badge
      if (window.PulseIQ.refreshNotifications) {
        window.PulseIQ.refreshNotifications();
      }
    });
  }

  function buildImpactCards(impacts) {
    const cards = [
      {
        key: 'costEstimate',
        label: 'Est. Investment',
        value: `₹${impacts.costEstimate}Cr`,
        color: '#ffb347',
      },
      {
        key: 'citizenSatisfaction',
        label: 'Citizen Satisfaction',
        value: `${Math.round(impacts.citizenSatisfaction)}%`,
        color: '#00c896',
      },
    ];

    // Domain-specific impact
    if (impacts.congestionChange !== undefined) {
      cards.push({ label: 'Congestion Reduction', value: `${Math.abs(Math.round(impacts.congestionChange))}%`, color: '#00d4ff' });
      cards.push({ label: 'Emission Reduction',   value: `${Math.round(impacts.emissionReduction)} tons/day`, color: '#34d399' });
      cards.push({ label: 'Speed Improvement',    value: `+${impacts.speedChange.toFixed(1)} km/h`, color: '#818cf8' });
    } else if (impacts.aqiImprovement !== undefined) {
      cards.push({ label: 'AQI Improvement',  value: `-${Math.round(impacts.aqiImprovement)} pts`, color: '#34d399' });
      cards.push({ label: 'CO₂ Reduction',    value: `${Math.round(impacts.co2Reduction)} ppm`, color: '#00d4ff' });
      cards.push({ label: 'Green Cover Gain', value: `+${impacts.greenCoverChange.toFixed(1)}%`, color: '#00c896' });
    } else if (impacts.renewableShare !== undefined) {
      cards.push({ label: 'Renewable Share',  value: `${Math.round(impacts.renewableShare)}%`, color: '#ffb347' });
      cards.push({ label: 'Peak Demand Cut',  value: `-${Math.round(impacts.peakDemandCut)} MW`, color: '#00d4ff' });
      cards.push({ label: 'Emission Cut',     value: `${Math.round(impacts.emissionCut)} tons/day`, color: '#34d399' });
    }

    return cards.slice(0, 6).map(c => `
      <div class="sim-impact-card">
        <div class="sim-impact-value" style="color:${c.color}">${c.value}</div>
        <div class="sim-impact-label">${c.label}</div>
      </div>
    `).join('');
  }

  function buildAIAnalysis(impacts, scenario) {
    const investment = parseFloat(impacts.costEstimate);
    const satisfaction = Math.round(impacts.citizenSatisfaction);
    const roi = (satisfaction / investment * 10).toFixed(1);

    let specific = '';
    if (impacts.congestionChange !== undefined) {
      specific = `The proposed transport interventions are projected to reduce city-wide congestion by ${Math.abs(Math.round(impacts.congestionChange))}%, improving average commute time by ${Math.abs(impacts.speedChange.toFixed(1))} km/h. This translates to approximately ₹${(investment * 2.8).toFixed(0)} Crore in economic productivity gains annually through reduced commute time.`;
    } else if (impacts.aqiImprovement !== undefined) {
      specific = `Environmental investments are projected to improve AQI by ${Math.round(impacts.aqiImprovement)} points within 90 days, which correlates with a ${(impacts.aqiImprovement * 0.3).toFixed(0)}% reduction in respiratory emergency admissions. Long-term CO₂ reduction of ${Math.round(impacts.co2Reduction)} ppm supports Metro City's 2025 carbon neutrality targets.`;
    } else if (impacts.renewableShare !== undefined) {
      specific = `Energy transition investments will raise renewable share to ${Math.round(impacts.renewableShare)}%, cutting peak demand by ${Math.round(impacts.peakDemandCut)} MW. This positions Metro City to achieve its first carbon-neutral week within 6 months and reduces energy import costs by an estimated ₹${(investment * 1.5).toFixed(0)} Crore annually.`;
    }

    return `**Investment: ₹${investment} Crore | Projected ROI Score: ${roi}/10**\n\n${specific}\n\n**Citizen Impact**: Satisfaction projected at ${satisfaction}% — a ${(satisfaction - 62).toFixed(0)} point increase from the current baseline. This is above the 80% threshold for positive public perception.\n\n**Timeline**: Full impact expected within 60-90 days of implementation. Recommend phased rollout: 30% in Month 1, 70% by Month 2. Early monitoring checkpoints at Day 15 and Day 30.`;
  }

  function renderSimChart(impacts) {
    if (simChart) { simChart.destroy(); simChart = null; }
    ChartFactory.destroyChart('simChart');

    const ctx = document.getElementById('simChart');
    if (!ctx) return;

    const labels = Array.from({ length: 90 }, (_, i) => i % 10 === 0 ? `Day ${i + 1}` : '');

    // Baseline vs projected (dynamic domain score baseline)
    const baseScore = CityData.cityHealth?.domains?.[activeDomain]?.score || 65;
    const baseline  = Array.from({ length: 90 }, (_, i) => baseScore + Math.sin(i * 0.1) * 4);
    const projected = Array.from({ length: 90 }, (_, i) => {
      const improvement = impacts.citizenSatisfaction - baseScore;
      return baseScore + (improvement * (i / 90)) + Math.sin(i * 0.1) * 2.5;
    });

    simChart = ChartFactory.createLine(
      ctx.getContext('2d'),
      labels,
      [
        { label: 'Projected (With Intervention)', data: projected, color: '#6c63ff', fill: true },
        { label: 'Baseline (No Change)',           data: baseline,  color: '#475569', fill: false },
      ],
      { yLabel: 'City Impact Score' }
    );
  }

  function clearResults() {
    const container = document.getElementById('simulatorResults');
    container.innerHTML = `
      <div class="sim-results-placeholder">
        <div class="placeholder-icon">🎮</div>
        <p>Adjust the sliders above and click <strong>Run Simulation</strong> to see AI-projected outcomes of your policy interventions.</p>
      </div>
    `;
  }

  function resetAll() {
    sliderValues = {};
    renderSliders(activeDomain);
    clearResults();
    window.PulseIQ.showToast('Simulator reset to defaults', 'info');
  }

  return { init };
})();
