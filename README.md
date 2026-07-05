# ⚡ PulseIQ — Real-Time City Pulse Meets AI Decision Intelligence

PulseIQ is an AI-powered Decision Intelligence Platform designed for citizens, community leaders, and municipal stakeholders. It transforms massive, fragmented urban data streams into real-time, actionable insights. By fusing **real-time live sensor telemetry** with **Generative AI (RAG chatbot)** and **predictive modeling**, PulseIQ bridges the gap between citizens reporting local issues and administrators orchestrating data-backed policy actions.

---

## 🌐 Live Deployment
👉 **Web Application**: [https://sweetyvincent.github.io/PulseIQ/](https://sweetyvincent.github.io/PulseIQ/)

---

## 🛠️ Key Features

### 1. 📡 Live Telemetry & Geolocation
*   **Auto-Detection**: Instantly geolocates users via GPS coordinates, matching them to localized city profiles.
*   **Live Sensor Feeds**: Keyless connection to public APIs (Open-Meteo) dynamically fetches real-time temperature, local weather, PM2.5, and US Air Quality Index (AQI) data.
*   **Live Pulse Badge**: Top-bar widget showing a pulsing green online indicator and color-coded live AQI values.

### 2. 🤖 Conversational AI Analyst & RAG Vector Index
*   **NL Chatbot**: Conversational interface resolving city query parameters.
*   **RAG Vector Index Sidebar**: Simulates semantic vector search, showing retrieved source files (e.g. `.pdf`, `.csv`) and match percentages in real-time as users query the chatbot.
*   **Responsible AI Badges**: Visual indicators showing response confidence level and citations for every reply.

### 3. 📸 Multimodal Citizen Feedback Portal (Crowdsourced Telemetry)
*   **Multimodal AI Image Analysis**: Dropping photos of local issues (e.g., potholes, waste overflow) simulates computer vision to auto-fill category, severity, and description.
*   **Recommendation Prioritization**: Panel letting citizens vote (upvote/downvote) on AI recommendations to shape city priorities.
*   **Real-time Anomaly Sync**: Submitting reports injects them into the Anomaly alerts database and increments alert badge counts.

### 4. 🔮 Predictive Forecasting & Sandbox Simulator
*   **Time Series Projections**: Toggle 30, 60, and 90-day future trends complete with upper/lower confidence bands.
*   **Policy Simulator Sandbox**: Slide controls to simulate interventions (e.g., planting trees, adding EV transit).
*   **AI Cost-Benefit Estimator**: Instant budget and citizen satisfaction impact calculations.

### 5. ⚡ One-Click Workflow Execution
*   **Action Dispatcher**: "▶ Execute" recommendation buttons and "⚡ Execute Strategic Plan" simulator buttons.
*   **Live Audit Trail**: Event logs and notifications logging dispatch timelines and budget allocations.

---

## ⚙️ Tech Stack & Architecture

### **Google Cloud Services (Cloud Core)**
*   **Vertex AI & Gemini 1.5 Flash**: Natural language processing chatbot.
*   **Vertex AI Vector Search**: Indexes reference files to run RAG queries.
*   **BigQuery & Looker**: Data warehousing and business intelligence.
*   **AlloyDB**: High-performance PostgreSQL transactional database.

### **NVIDIA Services (Edge & Vision AI)**
*   **NVIDIA Jetson AGX Orin**: High-performance AI hardware deployed for local edge processing.
*   **NVIDIA DeepStream SDK**: Multistream video analytics pipeline.
*   **NVIDIA Triton Inference Server**: High-speed model serving for predictive analytics.

---

## 📁 Repository Structure
```bash
PulseIQ/
├── css/
│   └── style.css            # Premium dark glassmorphism styling
├── js/
│   ├── app.js               # Main application routing and core logic
│   ├── ai-engine.js         # Chatbot NLP replies and citation weights
│   ├── anomaly.js           # Anomaly alerts panel controller
│   ├── charts.js            # ChartFactory Chart.js config wrappers
│   ├── citizen-feedback.js  # Feedback form and photo upload handler
│   ├── city-manager.js      # City profiles and coordinates
│   ├── dashboard.js         # Smart dashboard widgets controller
│   ├── data.js              # In-memory mock datasets
│   ├── domain-explorer.js   # Domain Deep-dive metric explorer
│   ├── predictor.js         # Forecast charts controller
│   ├── reports.js           # Document PDF reports generator
│   └── simulator.js         # Scenario slide sandbox calculator
├── index.html               # Main Single-Page Application container
└── README.md                # Submission Documentation
```
