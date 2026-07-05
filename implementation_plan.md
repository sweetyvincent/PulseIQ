# AI-Powered Decision Intelligence Platform — PulseIQ

## Overview

**PulseIQ** is a full-stack, browser-based Decision Intelligence Platform that transforms raw community data into actionable insights through AI-powered analysis, natural language Q&A, predictive analytics, and intelligent dashboards. It targets city planners, community leaders, healthcare workers, emergency responders, and engaged citizens.

The platform demonstrates key GenAI capabilities:
- Conversational analytics (NLP chat with data)
- Multi-domain dashboard with live metrics
- AI-generated insights & recommendations
- Predictive trend forecasting
- Anomaly detection & alerts
- Scenario simulation
- Responsible/Explainable AI outputs

---

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                      PulseIQ Platform                     │
├─────────────────────────────────────────────────────────────┤
│  FRONTEND (HTML + Vanilla CSS + JavaScript)                │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  Navigation  │  │  Dashboard   │  │   AI Chat Panel  │ │
│  │  Sidebar     │  │  Overview    │  │  (NL Interface)  │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  Domain      │  │  Predictive  │  │  Scenario        │ │
│  │  Explorer    │  │  Analytics   │  │  Simulator       │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  Anomaly     │  │  Insights    │  │  Reports &       │ │
│  │  Alerts      │  │  Generator   │  │  Export          │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Pages & Modules

### 1. 🏠 Home Dashboard (Overview)
- City health score (composite KPI)
- Domain cards: Transport, Health, Safety, Environment, Energy, Education
- Live metric ticker
- Recent AI-generated alerts
- Top-3 AI recommendations

### 2. 💬 AI Analyst (Chat Interface)
- Natural language Q&A over simulated city data
- Context-aware follow-up questions
- Suggested queries
- Exportable answers
- Sources & confidence display (Explainable AI)

### 3. 📊 Domain Explorer
- 6 domains with deep-dive analytics:
  - **Urban Mobility**: Traffic flow, transit delays, incident heatmaps
  - **Public Safety**: Crime trends, response times, patrol coverage
  - **Healthcare**: Bed occupancy, disease outbreak indicators, wellness scores
  - **Environment**: AQI, temperature anomalies, water quality
  - **Energy & Utilities**: Consumption trends, outages, peak load
  - **Education**: Attendance, learning outcomes, resource gaps

### 4. 🔮 Predictive Analytics
- 30/60/90-day forecasts per domain
- Confidence interval bands
- Trend arrows & anomaly annotations
- AI narrative summary of predictions

### 5. ⚠️ Anomaly & Alert Center
- Real-time anomaly feed
- Severity classification (Critical/Warning/Info)
- AI root-cause explanation
- Recommended action per alert

### 6. 🎮 Scenario Simulator
- "What-if" policy simulation
- Sliders for interventions (e.g., add 50 buses, plant 1000 trees)
- Projected impact visualization
- AI cost-benefit analysis summary

### 7. 📝 Insight Reports
- Auto-generated AI reports per domain
- One-click download (formatted text)
- Share/email placeholder

---

## File Structure

```
project/
├── index.html              # Main app shell
├── css/
│   └── style.css           # Complete design system
├── js/
│   ├── app.js              # Router, navigation, state
│   ├── data.js             # Simulated city dataset
│   ├── ai-engine.js        # Simulated AI chat & insights engine
│   ├── charts.js           # Chart rendering (Chart.js CDN)
│   ├── dashboard.js        # Home dashboard module
│   ├── domain-explorer.js  # Domain deep-dive module
│   ├── predictor.js        # Predictive analytics module
│   ├── anomaly.js          # Anomaly detection module
│   ├── simulator.js        # Scenario simulation module
│   └── reports.js          # Report generation module
└── assets/
    └── icons/              # SVG icons (inline)
```

---

## Design System

- **Color Palette**: Deep space dark theme (`#0a0f1e` base), electric violet (`#6c63ff`), cyan accent (`#00d4ff`), emerald (`#00c896`), amber (`#ffb347`), rose (`#ff6b6b`)
- **Typography**: Google Fonts — Inter (UI) + JetBrains Mono (data/code)
- **Visual Style**: Glassmorphism cards, animated gradient backgrounds, neon glow effects
- **Animations**: Smooth page transitions, counter animations, pulse effects on alerts, animated charts
- **Charts**: Chart.js for line, bar, doughnut, radar charts with custom dark theme

---

## Proposed Files

### Core

#### [NEW] [index.html](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/index.html)
Main app shell with sidebar navigation, page containers, and CDN imports (Chart.js, Google Fonts).

#### [NEW] [css/style.css](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/css/style.css)
Complete design system: CSS custom properties, glassmorphism components, animations, responsive grid, dark theme.

### JavaScript Modules

#### [NEW] [js/data.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/data.js)
Rich simulated city dataset: time-series metrics, domain KPIs, anomaly events, citizen feedback samples.

#### [NEW] [js/ai-engine.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/ai-engine.js)
Simulated AI engine: intent recognition, contextual responses, insight generation, recommendation engine.

#### [NEW] [js/charts.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/charts.js)
Chart factory: unified dark-theme chart creation utilities used across all modules.

#### [NEW] [js/app.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/app.js)
SPA router, navigation logic, page lifecycle management, global state.

#### [NEW] [js/dashboard.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/dashboard.js)
Home dashboard: city health score, domain cards, alerts feed, AI recommendations.

#### [NEW] [js/domain-explorer.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/domain-explorer.js)
Domain deep-dive: tab switching, domain-specific charts and KPIs.

#### [NEW] [js/predictor.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/predictor.js)
Predictive analytics: forecast charts, confidence bands, AI narrative summaries.

#### [NEW] [js/anomaly.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/anomaly.js)
Anomaly detection feed: real-time simulation, severity classification, explanations.

#### [NEW] [js/simulator.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/simulator.js)
Scenario simulator: slider controls, impact projections, AI cost-benefit analysis.

#### [NEW] [js/reports.js](file:///c:/Users/Lenovo/Desktop/GenAI%20Acadamy/js/reports.js)
AI report generation: domain summaries, downloadable text reports.

---

## Verification Plan

### Manual Verification
- Open `index.html` in browser → verify full layout renders
- Navigate all 7 sections → verify smooth transitions
- Use AI Chat with sample queries → verify intelligent responses
- Switch domain explorer tabs → verify charts render
- Toggle scenario sliders → verify projected impact updates
- Click "Generate Report" → verify AI report content downloads

### Visual Verification
- Dark theme consistency across all panels
- Glassmorphism effects visible on cards
- Chart animations play on load
- Alert pulse animations active
- Mobile responsiveness (basic)
