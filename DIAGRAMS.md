# Process Flow and Use-Case Diagrams

This document contains visual diagrams mapping PulseIQ's data flows and system actions.

---

## 1. Process Flow Diagram (Dynamic Telemetry & Workflow Pipeline)

This diagram shows how data is captured, analyzed, and translated into a dispatched city intervention:

```mermaid
graph TD
    %% Input Layer
    subgraph Input Layer [1. Input Layer]
        A[GPS Location coordinates] --> B[Open-Meteo Weather/AQI APIs]
        C[Citizen Uploads Photo of Issue] --> D[Simulated Multimodal AI Parse]
    end

    %% Ingestion Layer
    subgraph Ingestion Layer [2. Core Processing Engine]
        B --> E[City Profile Matrix]
        D --> F[Anomaly Database Injector]
        E --> G[Composite Health Index Calculator]
    end

    %% Interface Layer
    subgraph Interface Layer [3. User Experience Panels]
        G --> H[Smart Dashboard KPI Cards]
        G --> I[AI Analyst RAG Search Chatbot]
        G --> J[Scenario Simulator Sandbox]
    end

    %% Decision & Action Layer
    subgraph Execution Layer [4. Decision & Dispatch]
        I --> K[AI Recommended Action Cards]
        J --> L[90-day Cost-Benefit Models]
        K --> M[One-Click Dispatch Engine]
        L --> M[One-Click Dispatch Engine]
        M --> N[Operations Log, Notifications & Badges]
    end
```

---

## 2. Use-Case Diagram

This diagram maps how the two primary actors (Citizens and City Administrators) interact with the PulseIQ platform:

```mermaid
left_to_right_direction
graph TD
    %% Actors
    ActorC(Citizen / Community User)
    ActorA(City Administrator / Stakeholder)

    %% Citizen Use Cases
    subgraph Citizen Portal [Citizen Portal Use Cases]
        UC1(Report Local Issues with Photo)
        UC2(Vote on AI Policy Recommendations)
        UC3(Track Community Alert Feeds)
    end

    %% Administrator Use Cases
    subgraph Administrator Console [Admin Decision Console]
        UC4(Monitor Multi-City Health Index)
        UC5(Interact with Conversational RAG Chatbot)
        UC6(Simulate Interventions & Cost Estimates)
        UC7(Execute Policy & Dispatch Department Assets)
    end

    %% Connections
    ActorC --> UC1
    ActorC --> UC2
    ActorC --> UC3

    ActorA --> UC4
    ActorA --> UC5
    ActorA --> UC6
    ActorA --> UC7
```
