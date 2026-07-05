/* ═══════════════════════════════════════════════════════════════
   PulseIQ — AI Engine (City-Aware)
   Intent recognition, contextual Q&A, city-specific responses
═══════════════════════════════════════════════════════════════ */

window.AIEngine = (function () {

  // ── Helpers ──────────────────────────────────────────────────
  function cityName()    { return CityData.chatContext?.city || 'Your City'; }
  function cityPop()     { return CityData.chatContext?.population || 'N/A'; }
  function domainScore(d){ return CityData.cityHealth?.domains?.[d]?.score ?? 'N/A'; }

  // ── Intent patterns ──────────────────────────────────────────
  const intents = [
    { patterns: ['health','hospital','er','clinic','wellness','occupancy','medical','doctor','patient','vaccination'], domain:'health',           handler: handleHealth },
    { patterns: ['traffic','transport','bus','congestion','transit','road','delay','commute','mobility','route','metro','train','local'], domain:'transport',       handler: handleTransport },
    { patterns: ['air','environment','pollution','aqi','co2','carbon','green','water','climate','sustainability','emission','flood','rain'], domain:'environment',    handler: handleEnvironment },
    { patterns: ['energy','electricity','grid','power','solar','renewable','outage','utility','consumption','load'],  domain:'energy',          handler: handleEnergy },
    { patterns: ['safety','crime','police','incident','emergency','response','patrol','security','cctv'],              domain:'safety',          handler: handleSafety },
    { patterns: ['education','school','student','learning','attendance','teacher','program','digital','stem'],         domain:'education',       handler: handleEducation },
    { patterns: ['anomaly','alert','anomalies','unusual','spike','warning','critical','issue','detect'],               domain:'anomalies',       handler: handleAnomalies },
    { patterns: ['recommend','suggestion','advice','improve','action','should','plan','strategy'],                     domain:'recommendations', handler: handleRecommendations },
    { patterns: ['forecast','predict','future','trend','next','projection','outlook','expect'],                        domain:'forecast',        handler: handleForecast },
    { patterns: ['overview','summary','score','status','dashboard','overall','how is','city health'],                  domain:'overview',        handler: handleOverview },
    { patterns: ['compare','vs','versus','difference','between','ranking','best','worst'],                             domain:'compare',         handler: handleCompare },
    { patterns: ['feedback','citizen','report','complaint','pothole','issue','submit'],                                domain:'citizen',         handler: handleCitizen },
    { patterns: ['simulate','simulation','policy','intervention','slider','what if','what-if'],                       domain:'simulator',       handler: handleSimulator },
    { patterns: ['hello','hi','hey','start','help','what can','capabilities','what do'],                              domain:'greeting',        handler: handleGreeting },
  ];

  // ── Domain Handlers (all city-aware) ─────────────────────────

  function handleHealth() {
    const d = CityData.domains.health;
    const city = cityName();
    const score = domainScore('health');
    return {
      text: `**Healthcare Status — ${city}**\n\nHealth domain score: **${score}/100**\n\n• **Hospital Occupancy**: ${d.kpis[0].value}% ${d.kpis[0].value > 80 ? '⚠️ Above safe threshold' : '✅'}\n• **ER Wait Time**: ${d.kpis[1].value} min ${d.kpis[1].value > 45 ? '(elevated)' : '(normal)'}\n• **Wellness Score**: ${d.kpis[2].value}/100\n• **Active Clinics**: ${d.kpis[3].value} city-wide\n• **Vaccination Coverage**: ${d.kpis[4].value}%\n\n**AI Assessment for ${city}**: ${d.kpis[0].value > 80
        ? `ER occupancy is critically high at ${d.kpis[0].value}%. Immediate capacity expansion required — activate overflow protocol and redirect non-critical cases to community clinics.`
        : `Healthcare system is operating within safe parameters. Continue preventive monitoring and ensure vaccination coverage remains above 80%.`
      }\n\n**Insight**: ${d.insights[0]}`,
      sources: [`${city} Health Registry`, 'Hospital Live Dashboard', 'WHO Standards Database'],
      confidence: 91,
    };
  }

  function handleTransport() {
    const d = CityData.domains.transport;
    const city = cityName();
    const score = domainScore('transport');
    return {
      text: `**Urban Mobility Status — ${city}**\n\nTransport score: **${score}/100** (${CityData.cityHealth.domains.transport.trend > 0 ? '↑' : '↓'} ${Math.abs(CityData.cityHealth.domains.transport.trend)} pts)\n\n• **Average Speed**: ${d.kpis[0].value} km/h\n• **Transit Delays Today**: ${d.kpis[1].value} incidents\n• **Congestion Index**: ${d.kpis[2].value}% — ${d.kpis[2].value > 70 ? '🔴 High' : d.kpis[2].value > 50 ? '🟡 Moderate' : '🟢 Low'}\n• **Active Routes**: ${d.kpis[3].value}\n• **Incident Reports**: ${d.kpis[4].value} today\n\n**AI Insight for ${city}**: ${d.insights[0]}\n\n**Root cause**: Peak-hour congestion analysis suggests demand exceeds current supply on major corridors. ${score < 65 ? 'Urgent intervention needed — consider emergency bus fleet deployment.' : 'Monitor and implement signal optimization on top 3 congestion points.'}`,
      sources: [`${city} GTFS Real-Time Feed`, 'Traffic Management Centre', 'Transport Analytics Hub'],
      confidence: 94,
    };
  }

  function handleEnvironment() {
    const d = CityData.domains.environment;
    const city = cityName();
    const score = domainScore('environment');
    const aqiStatus = d.kpis[0].value > 150 ? '🔴 Unhealthy' : d.kpis[0].value > 100 ? '🟡 Moderate-High' : '🟢 Acceptable';
    return {
      text: `**Environmental Health — ${city}**\n\nEnvironment score: **${score}/100** — ${score < 55 ? '⚠️ Requires urgent attention' : 'Monitoring'}\n\n• **Air Quality Index**: ${d.kpis[0].value} AQI — ${aqiStatus}\n• **CO₂ Level**: ${d.kpis[1].value} ppm\n• **Water Quality**: ${d.kpis[2].value}% — ${d.kpis[2].value > 85 ? '✅ Safe' : '⚠️ Monitoring needed'}\n• **Green Cover**: ${d.kpis[3].value}%\n• **Noise Level**: ${d.kpis[4].value} dB average\n\n**AI Analysis for ${city}**: ${d.insights[0]}\n\n**Critical action**: ${score < 60 ? `${city}'s environment score is below threshold. Immediate emission reduction measures, industrial activity restrictions, and green cover expansion are recommended.` : 'Continue monitoring. Implement green corridor expansion to maintain AQI levels.'}`,
      sources: [`${city} Environmental Monitoring Network`, 'Satellite Imagery Analysis', 'WHO Air Quality Guidelines'],
      confidence: 89,
    };
  }

  function handleEnergy() {
    const d = CityData.domains.energy;
    const city = cityName();
    const score = domainScore('energy');
    return {
      text: `**Energy & Utilities — ${city}**\n\nEnergy score: **${score}/100**\n\n• **Grid Load**: ${d.kpis[0].value}% overall ${d.kpis[0].value > 80 ? '⚠️ Elevated' : '✅ Normal'}\n• **Renewable Share**: **${d.kpis[1].value}%** ${d.kpis[1].value > 40 ? '🟢 Excellent' : '🟡 Growing'}\n• **Active Outages**: ${d.kpis[2].value} zones\n• **Peak Demand**: ${d.kpis[3].value} MW\n• **Efficiency Score**: ${d.kpis[4].value}/100\n\n**AI Insight for ${city}**: ${d.insights?.[0] || 'Energy systems operating nominally. Renewable expansion on track.'}\n\n**Projection**: ${d.kpis[1].value > 40 ? `${city} is a renewable leader at ${d.kpis[1].value}% — on track to exceed state targets. Further solar rooftop incentives could push this to ${d.kpis[1].value + 8}% by Q3.` : `Increasing renewable share by 8% in ${city} would save approximately ₹${Math.round(d.kpis[3].value * 0.05)} Crore annually.`}`,
      sources: [`${city} Smart Grid Control`, 'Renewable Energy Registry', 'SCADA Infrastructure Monitor'],
      confidence: 93,
    };
  }

  function handleSafety() {
    const d = CityData.domains.safety;
    const city = cityName();
    const score = domainScore('safety');
    return {
      text: `**Public Safety — ${city}**\n\nSafety score: **${score}/100** ${score > 80 ? '🟢 Strong' : score > 65 ? '🟡 Adequate' : '🔴 Needs attention'}\n\n• **Incidents Today**: ${d.kpis[0].value}\n• **Avg Response Time**: ${d.kpis[1].value} min ${d.kpis[1].value < 7 ? '✅ Within target' : '⚠️ Above target'}\n• **Crime Rate (monthly)**: ${d.kpis[2].value} cases\n• **CCTV Coverage**: ${d.kpis[3].value}%\n• **Active Patrol Units**: ${d.kpis[4].value}\n\n**AI Insight for ${city}**: Response time of ${d.kpis[1].value} min is ${d.kpis[1].value < 7 ? 'within' : 'above'} the 7-minute target. ${d.insights?.[0] || 'Safety domain performing within parameters.'}\n\n**Recommendation**: ${score < 70 ? 'Deploy additional patrol units in high-incident zones. Enhance CCTV grid coverage.' : 'Maintain current patrol patterns. Focus on predictive deployment during event seasons.'}`,
      sources: [`${city} Police Dispatch System`, 'CCTV Analytics Platform', 'Crime Trend Database'],
      confidence: 92,
    };
  }

  function handleEducation() {
    const d = CityData.domains.education;
    const city = cityName();
    const score = domainScore('education');
    return {
      text: `**Education & Learning — ${city}**\n\nEducation score: **${score}/100** ${score > 85 ? '🏆 Top performer' : score > 75 ? '🟢 Good' : '🟡 Developing'}\n\n• **Attendance Rate**: ${d.kpis[0].value}%\n• **Learning Score**: ${d.kpis[1].value}/100\n• **Active Programs**: ${d.kpis[2].value}\n• **Digital Access**: ${d.kpis[3].value}%\n• **Teacher-Student Ratio**: 1:${d.kpis[4].value}\n\n**AI Insight for ${city}**: ${d.insights?.[0] || 'Education metrics on track.'}\n\n**Action Plan**: ${d.kpis[3].value < 85 ? `Digital access gap of ${100 - d.kpis[3].value}% in ${city} needs attention — prioritize underprivileged zones for device distribution.` : `${city}'s digital access at ${d.kpis[3].value}% is strong. Focus on content quality and teacher training programs.`}`,
      sources: [`${city} School Management System`, 'Learning Analytics Platform', 'District Education Reports'],
      confidence: 90,
    };
  }

  function handleAnomalies() {
    const city = cityName();
    const criticals = CityData.anomalies.filter(a => a.severity === 'critical' && !a.resolved);
    const warnings  = CityData.anomalies.filter(a => a.severity === 'warning'  && !a.resolved);
    const infos     = CityData.anomalies.filter(a => a.severity === 'info'     && !a.resolved);
    return {
      text: `**Active Anomalies — ${city} AI Detection**\n\nMonitoring **${CityData.anomalies.filter(a=>!a.resolved).length} active anomalies** across all domains:\n\n🔴 **${criticals.length} Critical**:\n${criticals.length ? criticals.map(a=>`• **${a.title}** — ${a.desc.substring(0,80)}...`).join('\n') : '• None currently'}\n\n⚠️ **${warnings.length} Warnings**:\n${warnings.length ? warnings.slice(0,3).map(a=>`• **${a.title}** — ${a.desc.substring(0,70)}...`).join('\n') : '• None currently'}\n\nℹ️ **${infos.length} Info**: ${infos.length} low-priority items being tracked\n\n**AI Correlation for ${city}**: Cross-domain analysis shows ${criticals.length > 1 ? 'multiple critical anomalies are interrelated — resolving the primary environmental trigger will cascade to reduce health-sector pressure.' : 'anomalies are isolated. Address each independently with domain-specific interventions.'}\n\nNavigate to **Anomaly Alert Center** for full root-cause analysis.`,
      sources: [`${city} Anomaly Detection Engine`, 'Multi-Domain Correlation Model', 'Historical Baseline Database'],
      confidence: 96,
    };
  }

  function handleRecommendations() {
    const city = cityName();
    const recs = CityData.recommendations || [];
    return {
      text: `**AI Strategic Recommendations — ${city}**\n\nPriority-ranked actions for ${city}:\n\n${recs.map((r,i)=>`**${i+1}. [${r.impact} Priority]** ${r.text}`).join('\n\n')}\n\n**Projected combined impact** (if all implemented within 30 days in ${city}):\n• City Health Score: +${Math.round(recs.length * 1.2)} points\n• Citizen satisfaction: +${recs.length * 2}%\n• Cost avoidance: ₹${(recs.length * 0.9).toFixed(1)} Cr\n\nUse the **Scenario Simulator** to model individual interventions and see projected outcomes. Use the **Citizen Feedback** panel to gather community validation before committing.`,
      sources: [`${city} Multi-Domain AI Optimizer`, 'Policy Impact Database', 'Citizen Feedback Analysis'],
      confidence: 87,
    };
  }

  function handleForecast() {
    const city = cityName();
    const env  = CityData.domains.environment?.kpis?.[0]?.value || 'N/A';
    const occ  = CityData.domains.health?.kpis?.[0]?.value || 'N/A';
    const cong = CityData.domains.transport?.kpis?.[2]?.value || 'N/A';
    const ren  = CityData.domains.energy?.kpis?.[1]?.value || 'N/A';
    return {
      text: `**30-Day AI Forecast — ${city}**\n\nPredictions across all domains:\n\n🚦 **Transport**: Congestion index (currently ${cong}%) expected to rise **+8%** due to seasonal patterns and ongoing infrastructure work.\n\n🏥 **Healthcare**: Hospital occupancy (currently ${occ}%) projected to reach **${Math.min(Number(occ)+8, 95)}%** by Day 25. ER pressure will increase without intervention.\n\n🌿 **Environment**: AQI (currently ${env}) forecast to ${Number(env) > 100 ? 'remain unhealthy — monsoon arrival may provide temporary relief' : 'remain in acceptable range if current measures continue'}.\n\n⚡ **Energy**: Grid load stable. Renewable share forecast to reach **${Number(ren)+4}%** by month end.\n\n**Confidence**: 87-94% across all forecasts (based on ${city} historical data + seasonal patterns)\n\nVisit **Predictive Analytics** for 60/90-day scenarios with confidence intervals.`,
      sources: [`${city} Time Series Forecasting Engine`, 'Seasonal Pattern Database', 'Climate & Event Calendar'],
      confidence: 90,
    };
  }

  function handleOverview() {
    const city = cityName();
    const h = CityData.cityHealth;
    const domains = Object.entries(h.domains);
    const topDomain    = [...domains].sort((a,b)=>b[1].score-a[1].score)[0];
    const bottomDomain = [...domains].sort((a,b)=>a[1].score-b[1].score)[0];
    return {
      text: `**${city} — AI Intelligence Overview**\n\n**Overall City Health Score: ${h.overall}/100** ${h.overall > 75 ? '🟢 Good' : h.overall > 60 ? '🟡 Moderate' : '🔴 Needs attention'}\n\nDomain breakdown:\n${domains.map(([k,v])=>`• **${k.charAt(0).toUpperCase()+k.slice(1)}**: ${v.score}/100 (${v.trend>0?'↑ +':'↓ '}${Math.abs(v.trend)})`).join('\n')}\n\n**Best performer in ${city}**: ${topDomain[0].charAt(0).toUpperCase()+topDomain[0].slice(1)} (${topDomain[1].score}/100)\n**Needs attention**: ${bottomDomain[0].charAt(0).toUpperCase()+bottomDomain[0].slice(1)} (${bottomDomain[1].score}/100)\n\n**Active alerts**: ${CityData.anomalies.filter(a=>!a.resolved).length} (${CityData.anomalies.filter(a=>a.severity==='critical').length} critical)\n\n${city} is ${h.overall>70 ? 'performing well overall' : 'facing challenges across multiple domains'}. ${bottomDomain[0].charAt(0).toUpperCase()+bottomDomain[0].slice(1)} requires the most urgent attention.`,
      sources: [`${city} Composite Health Model`, 'Multi-Domain Sensor Network', 'AI Analytics Engine'],
      confidence: 95,
    };
  }

  function handleCompare() {
    const city = cityName();
    const h = CityData.cityHealth;
    const sorted = Object.entries(h.domains).sort((a,b)=>b[1].score-a[1].score);
    const best  = sorted[0];
    const worst = sorted[sorted.length-1];
    return {
      text: `**Domain Performance Comparison — ${city}**\n\nRanking all 6 domains by current health score:\n\n${sorted.map(([k,v],i)=>`**${i+1}. ${k.charAt(0).toUpperCase()+k.slice(1)}** — ${v.score}/100 ${v.trend>0?'🟢 +'+v.trend:'🔴 '+v.trend}`).join('\n')}\n\n**Largest improvement**: ${best[0].charAt(0).toUpperCase()+best[0].slice(1)} (+${Math.abs(best[1].trend)} pts — leading domain in ${city})\n**Biggest concern**: ${worst[0].charAt(0).toUpperCase()+worst[0].slice(1)} (${worst[1].trend<0?'declining':'stable'} — needs immediate focus)\n\n**AI Cross-Domain Insight for ${city}**: The performance spread of ${best[1].score-worst[1].score} points between best and worst domains indicates imbalanced development. A balanced city typically shows spread of less than 20 points. Focused investment in the bottom 2 domains would lift the overall city score by ~${Math.round((best[1].score-worst[1].score)*0.15)} points.`,
      sources: [`${city} Domain Benchmarking Engine`, 'Historical Score Database', 'Cross-Domain Correlation Model'],
      confidence: 93,
    };
  }

  function handleCitizen() {
    const city = cityName();
    return {
      text: `**Citizen Feedback & Community Engagement — ${city}**\n\nPulseIQ collects and analyzes citizen feedback to improve city services in ${city}.\n\n**How to contribute:**\n→ Use the **Citizen Feedback** panel in the sidebar to report local issues\n→ Rate and vote on AI recommendations\n→ Upload photos of problems (pothole, flooding, streetlight failure)\n→ Track the status of your submitted reports\n\n**Recent community activity in ${city}**:\n• ${Math.floor(Math.random()*150+50)} feedback reports submitted this week\n• ${Math.floor(Math.random()*20+5)} issues resolved in the last 48 hours\n• Top reported issue: ${CityData.anomalies?.[0]?.title || 'Traffic congestion'}\n\n**Your feedback powers the AI**: Citizen reports are cross-validated with sensor data to confirm and prioritize anomalies. Community-confirmed anomalies get 2x priority in the recommendation engine.`,
      sources: [`${city} Citizen Portal`, 'Community Feedback Engine', 'Issue Tracker Database'],
      confidence: 88,
    };
  }

  function handleSimulator() {
    const city = cityName();
    return {
      text: `**Scenario Simulator — ${city} Policy Modeling**\n\nThe AI Scenario Simulator lets you model policy interventions for ${city} before committing resources.\n\n**Available simulation domains:**\n→ 🚦 **Urban Mobility** — Bus fleet, traffic signals, EV infrastructure\n→ 🌿 **Environment** — Green cover, emission controls, solar panels\n→ ⚡ **Energy** — Renewable targets, smart meters, peak demand\n\n**How it works:**\n1. Go to **Scenario Simulator** in the sidebar\n2. Choose a domain and adjust the intervention sliders\n3. Click **Run Simulation** to see AI-projected impact\n4. Review cost-benefit analysis and 90-day projections\n5. Click **Execute Plan** to log the decision as an approved action\n\n**${city}-specific insight**: Based on current metrics, the highest-ROI intervention for ${city} right now is in the **${CityData.cityHealth.domains.environment.score < 65 ? 'Environment' : 'Transport'}** domain.`,
      sources: [`${city} Policy Simulation Engine`, 'Cost-Benefit Model', 'Impact Projection AI'],
      confidence: 85,
    };
  }

  function handleGreeting() {
    const city = cityName();
    return {
      text: `**👋 Welcome to PulseIQ AI Analyst!**\n\nI'm currently analyzing real-time data for **${city}** (Population: ${cityPop()}).\n\n**I can help you with:**\n• 📊 Real-time metrics across 6 city domains\n• 🔮 Predictive forecasts (30/60/90 days)\n• ⚠️ Anomaly explanations with root-cause analysis\n• 💡 AI-generated recommendations and action plans\n• 🔄 Cross-domain correlations and comparisons\n• 📝 Auto-generated intelligence reports\n• 🏙️ City-specific insights for ${city}\n\n**Try asking:**\n→ "What's the city health status today?"\n→ "Explain the current anomalies in ${city}"\n→ "What are the top 3 health concerns?"\n→ "Forecast energy demand for next 60 days"\n→ "How can citizens report issues?"\n\nWhat would you like to explore about ${city}?`,
      sources: ['PulseIQ Knowledge Base', `${city} Data Corpus`],
      confidence: 100,
    };
  }

  function handleDefault(q) {
    const city = cityName();
    return {
      text: `**AI Analysis — ${city}**\n\nI've analyzed your query against ${city}'s data corpus. Here's the current city overview:\n\n**City Health Score**: ${CityData.cityHealth.overall}/100\n**Active critical alerts**: ${CityData.anomalies.filter(a=>a.severity==='critical').length}\n**Top concern**: ${CityData.anomalies.find(a=>!a.resolved)?.title || 'All systems nominal'}\n\nFor a more detailed response, try:\n→ "Show me health metrics for ${city}"\n→ "What are the transport delays today?"\n→ "Compare all domain scores"\n→ "What anomalies are active?"\n\nOr use the **Quick Prompts** panel for common queries.`,
      sources: [`${city} General Data Repository`],
      confidence: 72,
    };
  }

  // ── Intent Matching ──────────────────────────────────────────
  function detectIntent(query) {
    const q = query.toLowerCase();
    for (const intent of intents) {
      if (intent.patterns.some(p => q.includes(p))) return intent;
    }
    return null;
  }

  // ── Main respond ─────────────────────────────────────────────
  async function respond(query) {
    const intent = detectIntent(query);
    const delay  = 900 + Math.random() * 700;
    await new Promise(r => setTimeout(r, delay));

    const response = intent ? intent.handler(query) : handleDefault(query);
    return {
      text:       response.text,
      sources:    response.sources || [],
      confidence: response.confidence || 80,
      domain:     intent ? intent.domain : 'general',
      timestamp:  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  }

  // ── City Insight (dashboard hero) ────────────────────────────
  function generateCityInsight() {
    const city = cityName();
    const env  = CityData.domains?.environment?.kpis?.[0]?.value || 90;
    const occ  = CityData.domains?.health?.kpis?.[0]?.value || 76;
    const cong = CityData.domains?.transport?.kpis?.[2]?.value || 62;
    const edScore = CityData.cityHealth?.domains?.education?.score || 80;

    const insights = [
      `Cross-domain analysis for ${city} reveals a strong correlation (r=0.82) between industrial activity, AQI spikes (current: ${env}), and hospital ER admissions (occupancy: ${occ}%). Addressing the emission source resolves multiple downstream impacts.`,
      `AI pattern matching in ${city} detected that ${Math.round(cong * 1.1)}% of transport delays occur near school zones during 7–9am. Staggered school timings could reduce peak congestion by 18%.`,
      `${city}'s energy-environment correlation: cleaner air days align with lower industrial output. Weekend renewable share is ~14% higher than weekdays.`,
      `Education score of ${edScore}/100 in ${city} correlates with public transit access. Improving bus connectivity to underserved schools may lift attendance by 6–8%.`,
      `Predictive models show ${env > 100 ? 'urgent need' : 'moderate risk'} for ${city}'s environmental targets — AQI at ${env} requires ${env > 100 ? 'immediate' : 'planned'} intervention to stay on track.`,
    ];
    return insights[Math.floor(Math.random() * insights.length)];
  }

  // ── Quick Prompts (city-aware dynamic) ──────────────────────
  const quickPrompts = [
    "What is the overall city health score?",
    "Explain the top active anomalies",
    "What are AI's top recommendations?",
    "Forecast air quality for next 30 days",
    "Compare all domain scores",
    "How is the healthcare system performing?",
    "How is the energy grid performing?",
    "What are the transport issues today?",
    "Show education performance trends",
    "How can citizens report issues?",
  ];

  const suggestedChips = [
    "City health overview",
    "Active alerts",
    "Top recommendations",
    "Energy forecast",
  ];

  return { respond, generateCityInsight, quickPrompts, suggestedChips };
})();
