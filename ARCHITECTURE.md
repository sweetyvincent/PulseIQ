# Technical Architecture Diagram (Google Cloud Platform Blueprint)

This document outlines the cloud infrastructure blueprint for deploying **PulseIQ** at scale in production.

---

## ☁️ Google Cloud Platform Architecture Diagram

PulseIQ is designed to map directly onto a modern, serverless Google Cloud architecture:

```mermaid
graph TD
    %% Users & Inputs
    subgraph Clients [1. Presentation & Input]
        User[Citizen / Administrator] -->|Web Application| CDN[Cloud CDN / Firebase Hosting]
        Sensor[IoT Sensors / Open-Meteo] -->|HTTP Feeds| PubSub[Cloud Pub/Sub]
        Photos[Citizen Issue Photos] -->|Binary Stream| GCS[Cloud Storage Bucket]
    end

    %% Ingestion & API Gateway
    subgraph Ingestion [2. Ingestion & Routing]
        CDN -->|API Requests| Gateway[Apigee / Cloud API Gateway]
        Gateway -->|Trigger Tasks| Run[Cloud Run: Core API Service]
        PubSub -->|Stream Data| Dataflow[Cloud Dataflow]
    end

    %% Storage & Analytics
    subgraph Storage [3. Storage & Analytics Layer]
        GCS -->|Trigger Event| Functions[Cloud Functions: Image Classifier Trigger]
        Dataflow -->|Structured Writes| BigQuery[BigQuery Data Warehouse]
        Run -->|Read/Write Logs| AlloyDB[AlloyDB: Transactional DB]
        Run -->|User Sessions & Chat Logs| Firestore[Cloud Firestore]
    end

    %% AI & ML Processing
    subgraph AI_Layer [4. AI & Inference Layer]
        Functions -->|Image Embeddings| VertexVector[Vertex AI Vector Search]
        Run -->|Prompt Context & RAG| Gemini[Vertex AI: Gemini 1.5 Flash API]
        BigQuery -->|Batch Model Training| VertexML[Vertex AI Auto-ML Forecasting]
    end

    %% BI & Reporting
    subgraph Reporting [5. Output & BI]
        BigQuery -->|Visual Dashboards| Looker[Looker BI Engine]
    end

    %% Workflow Dispatch
    subgraph Workflows [6. Workflow Automation]
        Gemini -->|Action Triggers| Tasks[Cloud Tasks]
        Tasks -->|Webhook Push| OperationsLog[Operations Control Dispatch]
    end
```

---

## 🛠️ Infrastructure Component Breakdown

1.  **Presentation (Firebase Hosting & Cloud CDN)**: Serves the web-based Single Page Application (SPA), guaranteeing sub-millisecond load times.
2.  **Streaming Ingestion (Cloud Pub/Sub & Cloud Dataflow)**: Ingests real-time IoT feeds (air quality sensors, weather stations, transit loops) and streams them continuously into data warehouses.
3.  **Blob Storage (Cloud Storage)**: Stores citizen-uploaded images of infrastructure damage. This triggers an automated Cloud Function to generate vector embeddings.
4.  **AI & RAG Processing (Vertex AI & Gemini)**:
    *   **Gemini 1.5 Flash**: Processes natural language queries in the AI Analyst chatbot.
    *   **Vertex AI Vector Search**: Indexes reference files (`.pdf`, `.csv`, `.json`) and performs cosine-similarity matching to execute Retrieval-Augmented Generation (RAG).
5.  **Data Warehouse (BigQuery)**: Houses historical datasets (millions of rows of daily sensor data) and hosts ML forecasting pipelines.
6.  **Transactional Database (AlloyDB)**: Manages fast, relational tables storing citizen reports, upvote metrics, and dispatched notifications.
