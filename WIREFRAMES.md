# Wireframe & Layout Mockups

This document details the user interface layout and design structure for the PulseIQ platform.

---

## 🎨 Premium UI Dashboard Mockup

Below is the high-fidelity UI mockup generated for the PulseIQ Platform, showcasing the dark-mode glassmorphic cards and telemetry layout:

![PulseIQ Dashboard Mockup](file:///C:/Users/Lenovo/.gemini/antigravity/brain/56b65502-bec5-4c29-95a2-e5c90ad2afcc/pulseiq_dashboard_mockup_1783260277785.png)

---

## 📐 Wireframe Layout Structures

### 1. Main Dashboard Layout (Admin Overview)
```
+-----------------------------------------------------------------------------+
| ⚡ PulseIQ | Overview [Dashboard] [Citizen Feedback]                        |
|            | Intelligence [AI Analyst] [Domain Explorer]                    |
|            | Analytics [Predictive Analytics] [Anomaly Alerts]               |
|            | Tools [Scenario Simulator] [AI Reports]                        |
|                                                                             |
| [Breadcrumb: Dashboard]                   [🌤️ 28°C | 🍃 AQI 42] [🇮🇳 Mumbai 🔻] |
+-----------------------------------------------------------------------------+
|                                                                             |
|  +-----------------------------------------------------------------------+  |
|  | Composite Health Index Hero                                           |  |
|  |  (Circular Ring Chart)                                                |  |
|  |  [Score: 71/100]                                                      |  |
|  |  [Domains Bar Checklist: Transport | Safety | Health ...]             |  |
|  +-----------------------------------------------------------------------+  |
|                                                                             |
|  +---------------------------+ +---------------------------+                |
|  | Domain Card: Mobility     | | Domain Card: Public Safety|                |
|  | Avg Speed: 22 km/h        | | Incidents: 68 cases       |                |
|  | (7-day sparkline chart)   | | (7-day sparkline chart)   |                |
|  +---------------------------+ +---------------------------+                |
|                                                                             |
|  +---------------------------+ +---------------------------+                |
|  | Live Alerts Feed          | | AI Recommendations        |                |
|  | 🔴 Dharavi Flooding       | | 1. Expand Western local   |                |
|  | 🟡 Western Rail Disruption| |    transit lines [▶ Execute]|                |
|  +---------------------------+ +---------------------------+                |
|                                                                             |
+-----------------------------------------------------------------------------+
```

---

### 2. AI Analyst & RAG Vector Index Layout
```
+-----------------------------------------------------------------------------+
| [Breadcrumb: AI Analyst]                                       [🇮🇳 Mumbai]   |
+-----------------------------------------------------------------------------+
|                                                           |                 |
|  CHAT PANEL                                               | RAG SIDEBAR     |
|  +-----------------------------------------------------+  | +-------------+ |
|  | AI: Welcome! Ask me about city data...              |  | | Context     | |
|  |                                                     |  | | City: Mumbai| |
|  | User: What is the PM2.5 level today?                |  | | Pop: 20.7M  | |
|  |                                                     |  | +-------------+ |
|  | AI: Today's PM2.5 in Andheri is 165 µg/m³.          |  |                 |
|  | (Source: Andheri Sensor Node | Conf: 96%)           |  | +-------------+ |
|  +-----------------------------------------------------+  | | RAG Index   | |
|                                                           | | 📄 epa_air_  | |
|  [Suggested prompt chips: Forecast AQI | Flooding Alerts]  | |    std.pdf    | |
|  +-----------------------------------------------------+  | |    (98% match)| |
|  | Ask about city data...                           [>]|  | | 📄 satellite| |
|  +-----------------------------------------------------+  | |    _raster  | |
|                                                           | |    (86% match)| |
|                                                           | +-------------+ |
+-----------------------------------------------------------------------------+
```

---

### 3. Citizen Feedback & Image Upload Layout
```
+-----------------------------------------------------------------------------+
| [Breadcrumb: Citizen Feedback]                                 [🇮🇳 Mumbai]   |
+-----------------------------------------------------------------------------+
|                                                           |                 |
|  REPORT FORM                                              | CROWD FEED      |
|  +-----------------------------------------------------+  | +-------------+ |
|  | 📸 Upload Image (Drag & Drop Photo of Issue)        |  | | AI Rec Votes| |
|  |  +-----------------------------------------------+  |  | | 👍 / 👎 on  | |
|  |  | [Camera Icon] Drag or click to upload         |  |  | | recommendations|
|  |  +-----------------------------------------------+  |  | +-------------+ |
|  |                                                     |  |                 |
|  |  (Form Auto-fills on image detection upload)        |  | +-------------+ |
|  |  Category: [🛣️ Road & Footpath 🔻]                   |  | | Recent Feed | |
|  |  Severity: [🔴 Critical 🔻]                          |  | | 🛣️ Pothole  | |
|  |  Location: [Main St outside Andheri Station     ]   |  | |    in Vashi   | |
|  |  Desc:     [Large pothole blocking local lane    ]   |  | |    (Submitted)| |
|  |                                                     |  | | 💧 Leakage  | |
|  |  [ Submit Report ]                                  |  | |    in Thane   | |
|  +-----------------------------------------------------+  | |    (Resolved) | |
|                                                           | +-------------+ |
+-----------------------------------------------------------------------------+
```
