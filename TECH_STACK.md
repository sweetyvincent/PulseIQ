# Technologies, Google, and NVIDIA Services Blueprint

This document details the selected AI stack, system design rationale, and scalability mechanisms for PulseIQ.

---

## 1. Google Cloud Services Architecture
We chose Google Cloud Platform (GCP) to form the scalable backend backbone:
*   **Vertex AI (Gemini 1.5 Flash)**: High-speed, cost-efficient LLM orchestration for natural language reasoning in the conversational analyst chatbot.
*   **Vertex AI Vector Search**: High-performance vector database to execute Retrieval-Augmented Generation (RAG) at scale.
*   **BigQuery**: Serverless data warehouse storing multi-gigabyte historical sensor logs, executing SQL and machine learning (BigQuery ML) forecasts.
*   **AlloyDB**: PostgreSQL-compatible database offering low-latency transaction processing for citizen feedback logs and alert databases.
*   **Cloud Run**: High-performance serverless containers hosting frontend routing and API middleware, auto-scaling to zero to optimize resources.

---

## 2. NVIDIA Edge & Vision AI Stack
For real-time visual parsing of urban mobility (traffic lanes) and public safety (incident detection), we incorporate the **NVIDIA Metropolis** edge computing ecosystem:
*   **NVIDIA Jetson AGX Orin**: High-performance AI edge processors deployed locally on traffic signal control boxes and CCTV junctions to run computer vision at the edge, conserving WAN bandwidth.
*   **NVIDIA DeepStream SDK**: Multistream video analytics pipeline that decodes, pre-processes, and runs visual models (e.g. counting vehicles, detecting smoke/floods) in real-time.
*   **NVIDIA NIMs (NVIDIA Inference Microservices)**: Used to deploy local LLMs and embeddings (e.g., Llama-3-8B) on-premises in secure public safety departments, guaranteeing zero-latency offline performance.
*   **NVIDIA Triton Inference Server**: Standardizes ML model serving across CPU and GPU pools for predictive forecasting engines.

---

## 3. System Design Rationale & Scalability

### **Why this design?**
*   **Hybrid Edge-Cloud Topology**: Video and camera streams are dense and expensive to upload to the cloud. By using **NVIDIA Jetson** at the edge, video frames are processed locally. Only metadata (e.g., `"lane_1_delay: 20s"`) is uploaded to **GCP Pub/Sub**, cutting cloud network costs by 99%.
*   **RAG for Zero-Hallucination Policy**: General LLMs hallucinate municipal parameters. By implementing **Vertex AI Vector Search**, the model is constrained to retrieve information only from audited city files (`.pdf`, `.csv`), ensuring responsible, explainable answers.
*   **Serverless Auto-Scaling**: Cloud Run and Cloud Functions handle spikes in traffic (e.g., during monsoons or heavy floods) automatically, scaling down when the storm clears to reduce maintenance costs.
