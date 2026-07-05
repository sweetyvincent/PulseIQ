/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Simulated City Dataset
   Rich, realistic data for all 6 domains
═══════════════════════════════════════════════════════════════ */

window.CityData = (function () {

  // ── Utility ──────────────────────────────────────────────────
  function rand(min, max, dec = 0) {
    const v = Math.random() * (max - min) + min;
    return dec ? parseFloat(v.toFixed(dec)) : Math.round(v);
  }

  function genTimeSeries(days, base, volatility, trend = 0) {
    const arr = [];
    let val = base;
    for (let i = 0; i < days; i++) {
      val += (Math.random() - 0.48) * volatility + trend;
      val = Math.max(base * 0.5, Math.min(base * 1.6, val));
      arr.push(parseFloat(val.toFixed(1)));
    }
    return arr;
  }

  function last30Days() {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return days;
  }

  function last7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
    }
    return days;
  }

  const LABELS_30 = last30Days();
  const LABELS_7  = last7Days();

  // ── City Health Scores ────────────────────────────────────────
  const cityHealth = {
    overall: 74,
    domains: {
      transport:   { score: 68, trend: +3.2 },
      safety:      { score: 81, trend: +1.1 },
      health:      { score: 72, trend: -0.8 },
      environment: { score: 63, trend: -2.4 },
      energy:      { score: 79, trend: +4.1 },
      education:   { score: 85, trend: +2.7 },
    }
  };

  // ── Domain Datasets ───────────────────────────────────────────

  // 1. Urban Mobility & Transport
  const transport = {
    name: 'Urban Mobility',
    emoji: '🚦',
    color: '#00d4ff',
    gradient: ['rgba(0,212,255,0.3)', 'rgba(0,212,255,0)'],
    kpis: [
      { label: 'Avg Speed (km/h)',    value: 34,   unit: 'km/h',  change: -8,  trend: 'down' },
      { label: 'Transit Delays',      value: 127,  unit: 'today', change: +12, trend: 'up'   },
      { label: 'Congestion Index',    value: 62,   unit: '%',     change: +5,  trend: 'down' },
      { label: 'Active Routes',       value: 248,  unit: 'routes',change: 0,   trend: 'flat' },
      { label: 'Incident Reports',    value: 18,   unit: 'today', change: -3,  trend: 'up'   },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      congestion:  genTimeSeries(30, 62, 8,  +0.1),
      avgSpeed:    genTimeSeries(30, 34, 4,  -0.05),
      incidents:   genTimeSeries(30, 18, 5,   0),
    },
    pieLabels: ['Bus', 'Metro', 'Bike', 'Private', 'Walk'],
    pieData:   [28, 22, 12, 30, 8],
    heatmap: 'Peak congestion zones: Downtown Core (7-9am), Ring Road (5-8pm), Market District (all day)',
    insights: [
      '🔴 Downtown congestion up 12% vs last week',
      '🟡 Bus Route 42 consistently 8 min late',
      '🟢 Bike lane usage +34% this month',
      '🔵 Metro line occupancy optimal at 78%',
    ]
  };

  // 2. Public Safety
  const safety = {
    name: 'Public Safety',
    emoji: '🛡️',
    color: '#ff6b6b',
    gradient: ['rgba(255,107,107,0.3)', 'rgba(255,107,107,0)'],
    kpis: [
      { label: 'Incidents Today',      value: 43,  unit: 'cases', change: -7,  trend: 'up'   },
      { label: 'Avg Response Time',    value: 6.2, unit: 'min',   change: -0.4,trend: 'up'   },
      { label: 'Crime Rate (monthly)', value: 284, unit: 'cases', change: -18, trend: 'up'   },
      { label: 'CCTV Coverage',        value: 87,  unit: '%',     change: +2,  trend: 'up'   },
      { label: 'Patrol Units Active',  value: 62,  unit: 'units', change: +4,  trend: 'up'   },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      incidents:    genTimeSeries(30, 43, 12, -0.2),
      responseTime: genTimeSeries(30, 6.2, 1,  0),
      crimeIndex:   genTimeSeries(30, 55,  8, -0.1),
    },
    pieLabels: ['Theft', 'Vandalism', 'Assault', 'Traffic', 'Other'],
    pieData:   [35, 22, 15, 18, 10],
    insights: [
      '🟢 Crime rate down 6% — lowest in 8 months',
      '🟢 Response time improved to 6.2 min avg',
      '🟡 North District patrol coverage below target',
      '🔴 Cybercrime reports up 28% this month',
    ]
  };

  // 3. Healthcare
  const health = {
    name: 'Healthcare',
    emoji: '🏥',
    color: '#00c896',
    gradient: ['rgba(0,200,150,0.3)', 'rgba(0,200,150,0)'],
    kpis: [
      { label: 'Hospital Occupancy',  value: 78,  unit: '%',      change: +4,  trend: 'down' },
      { label: 'ER Wait Time',        value: 42,  unit: 'min',    change: +8,  trend: 'down' },
      { label: 'Wellness Score',      value: 72,  unit: '/100',   change: -1,  trend: 'flat' },
      { label: 'Active Clinics',      value: 34,  unit: 'clinics',change: 0,   trend: 'flat' },
      { label: 'Vaccination Rate',    value: 84,  unit: '%',      change: +2,  trend: 'up'   },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      occupancy:    genTimeSeries(30, 78, 5,  +0.1),
      erWait:       genTimeSeries(30, 42, 8,  +0.2),
      admissions:   genTimeSeries(30, 120, 25, 0),
    },
    pieLabels: ['Cardiology', 'Respiratory', 'Emergency', 'Mental Health', 'Pediatric'],
    pieData:   [25, 20, 30, 15, 10],
    insights: [
      '🔴 ER wait times up 23% — consider staff augmentation',
      '🟡 Hospital bed occupancy nearing 80% threshold',
      '🟢 Vaccination campaign exceeds 84% coverage',
      '🔵 Mental health referrals up 40% — growing need',
    ]
  };

  // 4. Environment
  const environment = {
    name: 'Environment',
    emoji: '🌿',
    color: '#34d399',
    gradient: ['rgba(52,211,153,0.3)', 'rgba(52,211,153,0)'],
    kpis: [
      { label: 'Air Quality Index',   value: 87,  unit: 'AQI',   change: -5,  trend: 'down' },
      { label: 'CO₂ Level',           value: 418, unit: 'ppm',   change: +2,  trend: 'down' },
      { label: 'Water Quality',       value: 91,  unit: '%',     change: +1,  trend: 'up'   },
      { label: 'Green Cover',         value: 34,  unit: '%',     change: -0.5,trend: 'down' },
      { label: 'Noise Level (dB)',    value: 64,  unit: 'dB',    change: +2,  trend: 'down' },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      aqi:          genTimeSeries(30, 87,  15, +0.2),
      co2:          genTimeSeries(30, 418,  8, +0.05),
      temperature:  genTimeSeries(30, 28,   3, +0.1),
    },
    pieLabels: ['Industrial', 'Transport', 'Residential', 'Agriculture', 'Other'],
    pieData:   [38, 32, 16, 10, 4],
    insights: [
      '🔴 AQI exceeded 100 on 5 days this month — alert',
      '🟡 CO₂ levels trending upward — monitor closely',
      '🟢 Water quality maintained above 90% standard',
      '🔴 Urban green cover declining — reforestation needed',
    ]
  };

  // 5. Energy
  const energy = {
    name: 'Energy & Utilities',
    emoji: '⚡',
    color: '#ffb347',
    gradient: ['rgba(255,179,71,0.3)', 'rgba(255,179,71,0)'],
    kpis: [
      { label: 'Grid Load',           value: 72,  unit: '%',     change: -3,  trend: 'up'   },
      { label: 'Renewable Share',     value: 41,  unit: '%',     change: +5,  trend: 'up'   },
      { label: 'Outages Today',       value: 3,   unit: 'zones', change: -2,  trend: 'up'   },
      { label: 'Peak Demand (MW)',    value: 2840,unit: 'MW',    change: -60, trend: 'up'   },
      { label: 'Efficiency Score',    value: 79,  unit: '/100',  change: +4,  trend: 'up'   },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      gridLoad:   genTimeSeries(30, 72,  8,  -0.1),
      renewable:  genTimeSeries(30, 41,  4,  +0.15),
      consumption:genTimeSeries(30, 2840,200, 0),
    },
    pieLabels: ['Solar', 'Wind', 'Hydro', 'Natural Gas', 'Coal'],
    pieData:   [22, 19, 12, 31, 16],
    insights: [
      '🟢 Renewable energy share hit record 41%',
      '🟢 Peak demand reduced 60MW vs same period',
      '🟡 3 distribution zones on backup — resolve today',
      '🔵 Smart meter rollout 78% complete citywide',
    ]
  };

  // 6. Education
  const education = {
    name: 'Education',
    emoji: '🎓',
    color: '#818cf8',
    gradient: ['rgba(129,140,248,0.3)', 'rgba(129,140,248,0)'],
    kpis: [
      { label: 'Attendance Rate',     value: 91,  unit: '%',     change: +2,  trend: 'up'   },
      { label: 'Learning Score',      value: 77,  unit: '/100',  change: +3,  trend: 'up'   },
      { label: 'Active Programs',     value: 184, unit: 'progs', change: +12, trend: 'up'   },
      { label: 'Digital Access',      value: 88,  unit: '%',     change: +4,  trend: 'up'   },
      { label: 'Teacher Ratio',       value: 22,  unit: 'stu/t', change: -1,  trend: 'up'   },
    ],
    timeSeriesLabels: LABELS_30,
    series: {
      attendance:  genTimeSeries(30, 91, 3,   0),
      performance: genTimeSeries(30, 77, 4, +0.1),
      enrollment:  genTimeSeries(30, 18400, 300, 0),
    },
    pieLabels: ['Primary', 'Secondary', 'Vocational', 'Higher Ed', 'Adult Edu'],
    pieData:   [35, 30, 15, 14, 6],
    insights: [
      '🟢 Citywide attendance reached 91% — new high',
      '🟢 Digital learning adoption up 34% year-on-year',
      '🟡 STEM scores lagging in 3 districts — resources needed',
      '🔵 New vocational programs added — 12 new courses',
    ]
  };

  // ── Anomaly Events ───────────────────────────────────────────
  const anomalies = [
    {
      id: 'ANO-001',
      severity: 'critical',
      domain: 'Environment',
      icon: '🌫️',
      title: 'Air Quality Spike — Industrial Zone',
      desc: 'PM2.5 levels exceeded WHO safe limit by 2.4x in Zone 7 between 14:00–16:00.',
      rootCause: 'Unplanned maintenance burnoff at Northgate Manufacturing Facility combined with low wind speeds (< 3km/h) created a localized smog event. Atmospheric inversion layer trapped pollutants.',
      action: 'Issue air quality advisory, contact facility, increase air monitoring frequency.',
      time: '2h ago',
      domain_tag: 'environment',
      magnitude: 240,
      resolved: false,
    },
    {
      id: 'ANO-002',
      severity: 'critical',
      domain: 'Healthcare',
      icon: '🏥',
      title: 'ER Capacity — Metro General Hospital',
      desc: 'Emergency room occupancy at 98%. Ambulance diversion protocol in effect.',
      rootCause: 'Seasonal flu surge combined with a 3-vehicle road accident (12 casualties) caused simultaneous demand spike. Staff shortage due to ongoing shift change further reduced capacity.',
      action: 'Activate overflow protocol. Redirect non-emergency cases to Westside Clinic. Call backup staff.',
      time: '45m ago',
      domain_tag: 'health',
      magnitude: 98,
      resolved: false,
    },
    {
      id: 'ANO-003',
      severity: 'warning',
      domain: 'Transport',
      icon: '🚌',
      title: 'Major Transit Disruption — Corridor 5',
      desc: 'Bus Corridor 5 experiencing 35-minute average delays due to signal failure at Central Junction.',
      rootCause: 'Traffic signal controller firmware update failed mid-execution, causing 4 intersections to default to manual mode. Peak hour traffic multiplied the impact by 6x.',
      action: 'Deploy traffic officers to Central Junction. Revert firmware. Issue passenger advisory.',
      time: '1h 20m ago',
      domain_tag: 'transport',
      magnitude: 35,
      resolved: false,
    },
    {
      id: 'ANO-004',
      severity: 'warning',
      domain: 'Energy',
      icon: '⚡',
      title: 'Grid Load Imbalance — East Substation',
      desc: 'East substation operating at 91% capacity — 5% above safe threshold. Risk of cascade failure.',
      rootCause: 'Unexpected demand surge from new data center coming online, combined with a solar farm output drop (cloud cover). Load balancing algorithm was slow to redistribute.',
      action: 'Enable demand response program. Notify top 10 industrial consumers. Monitor for next 2h.',
      time: '3h ago',
      domain_tag: 'energy',
      magnitude: 91,
      resolved: false,
    },
    {
      id: 'ANO-005',
      severity: 'warning',
      domain: 'Public Safety',
      icon: '🚨',
      title: 'Elevated Incident Rate — Riverside District',
      desc: 'Riverside District reporting 3x normal incident rate over the past 6 hours.',
      rootCause: 'Large-scale community gathering (concert event) not coordinated with city safety department. Insufficient patrol allocation and limited CCTV coverage in new construction zones.',
      action: 'Redeploy 4 patrol units. Request event organizers share crowd management plan.',
      time: '30m ago',
      domain_tag: 'safety',
      magnitude: 3,
      resolved: false,
    },
    {
      id: 'ANO-006',
      severity: 'info',
      domain: 'Education',
      icon: '🎓',
      title: 'Unusual Attendance Drop — District 4 Schools',
      desc: 'District 4 school attendance fell 14% today vs weekly average.',
      rootCause: 'Correlation with local sporting event (regional championships) and a holiday misalignment in one school\'s calendar. No health concerns detected.',
      action: 'Verify with district coordinators. No immediate action required.',
      time: '4h ago',
      domain_tag: 'education',
      magnitude: 14,
      resolved: true,
    },
    {
      id: 'ANO-007',
      severity: 'info',
      domain: 'Environment',
      icon: '🌊',
      title: 'Water Usage Spike — Residential Zone 3',
      desc: 'Water consumption 28% above baseline in Zone 3 residential area.',
      rootCause: 'Community park irrigation system malfunction detected. No pipe burst indicators present. Likely sensor or valve issue.',
      action: 'Schedule inspection of Zone 3 irrigation system within 24h.',
      time: '5h ago',
      domain_tag: 'environment',
      magnitude: 28,
      resolved: false,
    },
  ];

  // ── AI Recommendations ───────────────────────────────────────
  const recommendations = [
    {
      text: 'Deploy 12 additional buses on Corridor 3 between 7–9am to address 18% overcrowding',
      impact: 'High',
      domain: 'transport',
    },
    {
      text: 'Initiate air quality advisory in Zone 7 and temporarily restrict industrial burnoffs',
      impact: 'Critical',
      domain: 'environment',
    },
    {
      text: 'Increase renewable energy procurement by 8% to meet Q3 sustainability targets',
      impact: 'Medium',
      domain: 'energy',
    },
    {
      text: 'Launch targeted STEM enrichment programs in Districts 2 and 6 to close learning gap',
      impact: 'Medium',
      domain: 'education',
    },
    {
      text: 'Activate overflow capacity protocol at Metro General — consider partnering with private clinics',
      impact: 'High',
      domain: 'health',
    },
  ];

  // ── Activity Chart Data ──────────────────────────────────────
  const activityChart = {
    labels: LABELS_30,
    datasets: [
      { label: 'Transport',   data: genTimeSeries(30, 68, 10, 0),   color: '#00d4ff' },
      { label: 'Safety',      data: genTimeSeries(30, 81, 6,  0),   color: '#ff6b6b' },
      { label: 'Environment', data: genTimeSeries(30, 63, 12, 0),   color: '#34d399' },
    ]
  };

  // ── Predictive Forecasts ─────────────────────────────────────
  function genForecast(base, days, trend, noise) {
    const arr = [];
    const upper = [];
    const lower = [];
    let val = base;
    for (let i = 0; i < days; i++) {
      val += trend + (Math.random() - 0.5) * noise;
      val = Math.max(0, val);
      const conf = noise * 0.8 * (1 + i * 0.02);
      arr.push(parseFloat(val.toFixed(1)));
      upper.push(parseFloat((val + conf).toFixed(1)));
      lower.push(parseFloat((val - conf).toFixed(1)));
    }
    return { forecast: arr, upper, lower };
  }

  function forecastLabels(days) {
    const labels = [];
    for (let i = 1; i <= days; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      if (days <= 30) labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      else if (days <= 60) { if (i % 3 === 0) labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })); else labels.push(''); }
      else { if (i % 7 === 0) labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })); else labels.push(''); }
    }
    return labels;
  }

  const forecasts = {
    transport: {
      title: 'Congestion Index Forecast',
      emoji: '🚦',
      color: '#00d4ff',
      unit: '%',
      direction: 'up',
      narrative30: 'Congestion expected to rise 8% over 30 days driven by school re-opening and upcoming road maintenance on Ring Road. Recommend pre-emptive bus capacity boost.',
      narrative60: 'If current trend continues, peak hour congestion could reach 72% by Day 60. New metro extension opening in Week 7 may partially offset impact.',
      narrative90: 'Long-term modelling suggests sustainable improvement if proposed Park & Ride program launches in Month 2. Without intervention, congestion may peak at 76%.',
      data30: genForecast(62, 30,  0.2, 6),
      data60: genForecast(62, 60,  0.15, 6),
      data90: genForecast(62, 90,  0.1, 6),
    },
    health: {
      title: 'Hospital Occupancy Forecast',
      emoji: '🏥',
      color: '#00c896',
      unit: '%',
      direction: 'up',
      narrative30: 'Occupancy trending toward 84% threshold in 30 days. Seasonal flu and heat-related illness cases are key drivers. Staffing review recommended.',
      narrative60: 'Without intervention, 60-day forecast shows occupancy reaching critical 90% zone. Early discharge program and community clinic diversion could reduce by 6-8%.',
      narrative90: 'AI models suggest occupancy stabilizes around 82% after peak flu season ends (~Day 45). Investing in 2 additional day-care clinics would prevent any critical breaches.',
      data30: genForecast(78, 30,  0.18, 4),
      data60: genForecast(78, 60,  0.12, 4),
      data90: genForecast(78, 90,  0.05, 4),
    },
    environment: {
      title: 'Air Quality Index Forecast',
      emoji: '🌿',
      color: '#34d399',
      unit: 'AQI',
      direction: 'up',
      narrative30: 'AQI projected to worsen over next 30 days due to summer inversion and construction dust. 4 high-risk days forecasted — issue proactive advisories.',
      narrative60: 'If industrial emission restrictions remain in place, AQI improvement of 8% expected by Day 60. Monsoon arrival (Day 35-40) should provide natural air clearing.',
      narrative90: 'Long-term forecast: AQI returns to healthy range (<75) by Day 75 assuming seasonal rains and continued emission monitoring.',
      data30: genForecast(87, 30,  0.3, 10),
      data60: genForecast(87, 60,  0.1, 10),
      data90: genForecast(87, 90, -0.2, 10),
    },
    energy: {
      title: 'Grid Load Forecast',
      emoji: '⚡',
      color: '#ffb347',
      unit: '%',
      direction: 'neutral',
      narrative30: 'Grid load expected to remain stable, with brief peaks during summer heat waves. Renewable share projected to increase as new solar array comes online (Day 18).',
      narrative60: 'Energy efficiency programs should bring overall load down 3-4% by Day 60. New demand response contracts with top 20 commercial users take effect Day 30.',
      narrative90: '90-day outlook is positive — renewable capacity addition of 120MW scheduled for Day 75 will enable first carbon-neutral week in city history.',
      data30: genForecast(72, 30, -0.05, 5),
      data60: genForecast(72, 60, -0.08, 5),
      data90: genForecast(72, 90, -0.1, 5),
    },
  };

  // ── Simulator Scenarios ───────────────────────────────────────
  const simulatorScenarios = {
    transport: {
      label: 'Urban Mobility',
      sliders: [
        { id: 'buses',    label: 'Additional Buses',      min: 0, max: 100, step: 5,  default: 20, unit: 'buses',   hint: 'Add buses to high-demand corridors' },
        { id: 'bikelane', label: 'New Bike Lanes (km)',   min: 0, max: 50,  step: 2,  default: 10, unit: 'km',      hint: 'Dedicated cycling infrastructure' },
        { id: 'signals',  label: 'Smart Signals (%)',     min: 0, max: 100, step: 10, default: 30, unit: '%',       hint: 'AI-controlled traffic signal coverage' },
        { id: 'carfree',  label: 'Car-Free Zones',        min: 0, max: 10,  step: 1,  default: 2,  unit: 'zones',   hint: 'Pedestrianized city centre zones' },
      ],
      impacts: (vals) => ({
        congestionChange:  -(vals.buses * 0.15 + vals.bikelane * 0.2 + vals.signals * 0.12 + vals.carfree * 1.5),
        speedChange:       +(vals.buses * 0.05 + vals.signals * 0.08),
        emissionReduction: +(vals.buses * 0.3 + vals.bikelane * 0.4 + vals.carfree * 2),
        costEstimate:      (vals.buses * 2.5 + vals.bikelane * 1.8 + vals.signals * 0.5 + vals.carfree * 0.8).toFixed(1),
        citizenSatisfaction: Math.min(95, 60 + vals.buses * 0.1 + vals.bikelane * 0.3 + vals.signals * 0.15 + vals.carfree * 1.5),
      })
    },
    environment: {
      label: 'Environment',
      sliders: [
        { id: 'trees',    label: 'Trees Planted (000s)',  min: 0, max: 50,  step: 1,  default: 5,  unit: 'k trees', hint: 'Urban reforestation to absorb CO₂' },
        { id: 'solar',    label: 'Solar Panels (MW)',     min: 0, max: 200, step: 10, default: 50, unit: 'MW',      hint: 'Rooftop and grid solar capacity' },
        { id: 'emission', label: 'Emission Limit (% cut)',min: 0, max: 40,  step: 2,  default: 10, unit: '%',       hint: 'Industrial emission cap reduction' },
        { id: 'waste',    label: 'Recycling Target (%)',  min: 0, max: 80,  step: 5,  default: 40, unit: '%',       hint: 'Municipal solid waste recycling rate' },
      ],
      impacts: (vals) => ({
        aqiImprovement:    +(vals.trees * 0.4 + vals.solar * 0.05 + vals.emission * 0.8),
        co2Reduction:      +(vals.trees * 0.6 + vals.solar * 0.3 + vals.emission * 0.5),
        greenCoverChange:  +(vals.trees * 0.12),
        costEstimate:      (vals.trees * 0.8 + vals.solar * 1.2 + vals.emission * 0.3 + vals.waste * 0.15).toFixed(1),
        citizenSatisfaction: Math.min(98, 65 + vals.trees * 0.3 + vals.solar * 0.05 + vals.emission * 0.4),
      })
    },
    energy: {
      label: 'Energy & Utilities',
      sliders: [
        { id: 'solar2',   label: 'Solar Capacity (MW)',   min: 0, max: 300, step: 10, default: 80,  unit: 'MW',   hint: 'Additional solar generation' },
        { id: 'wind',     label: 'Wind Capacity (MW)',    min: 0, max: 200, step: 10, default: 60,  unit: 'MW',   hint: 'Wind turbine installation' },
        { id: 'storage',  label: 'Battery Storage (MWh)', min: 0, max: 500, step: 20, default: 100, unit: 'MWh',  hint: 'Grid-scale battery storage' },
        { id: 'efficiency',label: 'Efficiency Program (%)',min: 0, max: 30, step: 2,  default: 8,   unit: '%',    hint: 'Building retrofitting & smart meters' },
      ],
      impacts: (vals) => ({
        renewableShare:    Math.min(99, 41 + vals.solar2 * 0.05 + vals.wind * 0.04 + vals.efficiency * 0.2),
        peakDemandCut:     +(vals.storage * 0.1 + vals.efficiency * 15),
        emissionCut:       +(vals.solar2 * 0.2 + vals.wind * 0.2 + vals.efficiency * 0.5),
        costEstimate:      (vals.solar2 * 1.5 + vals.wind * 2.0 + vals.storage * 0.8 + vals.efficiency * 0.4).toFixed(1),
        citizenSatisfaction: Math.min(96, 70 + vals.solar2 * 0.03 + vals.wind * 0.04 + vals.efficiency * 0.5),
      })
    },
  };

  // ── Notifications ─────────────────────────────────────────────
  const notifications = [
    { title: '⚡ Energy Alert', text: 'East substation load at 91%. Action required.', time: '3 min ago' },
    { title: '🌫️ Air Quality', text: 'Zone 7 PM2.5 exceeds safe limit. Advisory issued.', time: '12 min ago' },
    { title: '🏥 Health System', text: 'Metro General ER at 98% capacity. Overflow activated.', time: '45 min ago' },
    { title: '🚦 Transport', text: 'Corridor 5 delay: 35min average. Signal restored.', time: '1h ago' },
    { title: '✅ System', text: 'Daily AI model refresh completed successfully.', time: '2h ago' },
    { title: '📊 Report Ready', text: 'Monthly Environmental Health Report generated.', time: '3h ago' },
  ];

  // ── Chat Knowledge Base ───────────────────────────────────────
  const chatContext = {
    currentDate: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    city: 'Metro City',
    population: '2.4M',
    dataRefresh: 'Every 15 minutes',
    activeAlerts: 5,
    criticalAlerts: 2,
  };

  return {
    cityHealth,
    domains: { transport, safety, health, environment, energy, education },
    anomalies,
    recommendations,
    activityChart,
    forecasts,
    simulatorScenarios,
    notifications,
    chatContext,
    labels: { days30: LABELS_30, days7: LABELS_7 },
    utils: { rand, genTimeSeries, forecastLabels },
  };
})();
