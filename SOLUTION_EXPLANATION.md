# Solution Explanation — PulseIQ Decision Intelligence Platform

This document explains our approach, real-world impact, and system architecture for our hackathon submission.

---

## 1. Google Cloud Translation & Core Approach
We translated the problem statement into a functional decision platform modeled after the **Google Cloud Data & AI ecosystem**:

*   **Gemini & Vertex AI (Conversational Analytics)**: Custom-built NLP agent simulating a Gemini chatbot. It supports domain Q&A, sentiment evaluation, and policy analysis, delivering transparent replies with real-time confidence scores and citing source datasets.
*   **Retrieval-Augmented Generation (RAG)**: Implemented a visual RAG Vector Index. The application simulates the vector embedding retrieval process, matching query intent to source documents (e.g. `.csv`, `.pdf`, `.json`) and displaying chunk allocations.
*   **BigQuery & Looker (Intelligent Analytics)**: A Looker-inspired multi-city dashboard powered by composite metrics that dynamically update based on live geolocation data.
*   **Google Cloud Functions / PubSub (Intelligent Workflows)**: Action Dispatcher engine that replicates serverless automation by converting recommendations and policy sliders into dispatched work orders and notifications.

---

## 2. Real-World Problem & Practical Impact
Urban data is generated in massive volumes but remains isolated in departments. City administrators make slow, reactive decisions, and citizens lack a transparent way to report issues or see them resolved.

### **Our Impact:**
*   **For Citizens**: A zero-barrier portal with simulated Multimodal computer vision. A user snaps a photo of an issue (e.g. road damage), and the system auto-analyzes the type and severity, populating the report form instantly.
*   **For Communities**: Citizens vote on AI recommendations, giving local governments crowdsourced prioritization metrics on what issues matter most.
*   **For City Stakeholders**: Administrators run scenario simulations (e.g. allocating resources, modifying routes) to see projected cost-benefit scores over 90 days, enabling data-backed proactive policy decisions.

---

## 3. Core Architecture & Workflow
PulseIQ utilizes a closed-loop data pipeline to transform unstructured community metrics into dispatched actions:

```mermaid
graph TD
    A[Raw Data Feeds: GPS, Open-Meteo, Citizen Photos] --> B[Data Ingestion & City Profiles]
    B --> C[Composite City Health Index]
    C --> D[AI Analyst Chatbot RAG]
    C --> E[Scenario Simulator Sandbox]
    D --> F[AI Recommendations & Action Plan]
    E --> G[Cost-Benefit Analysis]
    F --> H[One-Click Dispatch Engine]
    G --> H
    H --> I[Work Orders, Log Entries & Notification Panel]
```

### **The Workflow Pipeline:**
1.  **Ingest & Localize**: Geolocation detects the city, pulling live weather/AQI sensor telemetry from public Open-Meteo APIs.
2.  **Evaluate & Contextualize**: City profiles compute a composite Health Score across 6 active domains (Mobility, Safety, Health, Environment, Energy, Education).
3.  **Chat & Retrieve**: Natural language queries invoke vector retrieval, pulling matching chunks from document stores and outputting responses.
4.  **Simulate & Forecast**: Stakeholders test policies in the sandbox using predictive forecast models.
5.  **Execute & Dispatch**: Users select a recommendation or simulator result, dispatching budget and resources with real-time feedback.
