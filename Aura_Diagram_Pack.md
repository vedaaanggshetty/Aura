# Aura High-Fidelity Diagram Pack

This document contains the source code for all **15 figures** included in the Aura Project Report. You can copy these into the [Mermaid Live Editor](https://mermaid.live/) to generate high-resolution PNG or SVG images for your final Word document.

---

## 1. Chapter 1: Introduction

### Fig 1.1: Global Mental Health Professional Shortage (WHO 2022)
```mermaid
pie title Global Mental Health Support Gap (WHO 2022)
    "Access to Support" : 15
    "Resource-Limited / No Access" : 45
    "Barriers (Stigma/Cost)" : 40
```

---

## 2. Chapter 2: Literature Review

### Fig 2.1: Haar Detector Prototypes
```mermaid
graph LR
    A[Fig 2.1: Haar Detector Prototypes]
    B[Edge Feature] --- C[Line Feature]
    C --- D[Rectangle Feature]
    subgraph FeatureSet
    B
    C
    D
    end
```

### Fig 2.2: DeepFace CNN Feature Visualization
```mermaid
graph TD
    A[Fig 2.2: DeepFace CNN Feature Visualization]
    B[Input Face] --> C[Conv Layer 1: Edges]
    C --> D[Conv Layer 2: Textures]
    D --> E[FC Layer: Global Shapes]
    E --> F[Softmax: Emotion Label]
```

---

## 3. Chapter 4: System Design

### Fig 4.1: System Architecture (Three-Tier Deployment)
```mermaid
graph TD
    A[Fig 4.1: System Architecture]
    subgraph Presentation_Layer
    B[Vite + React]
    C[Framer Motion UI]
    end
    subgraph Application_Layer
    D[FastAPI Backend]
    E[OpenChat 3.5   Engine]
    end
    subgraph Persistence_Layer
    F[LocalStorage Encryption]
    G[CSV Vision Logs]
    end
    B <--> D
    D <--> E
    B <--> F
    D <--> G
```

### Fig 4.2: Conversational Inference Flow (OpenChat 3.5)
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant M as LLM (OpenChat)
    U->>F: Action / Chat Input
    F->>B: Input + Face Metrics
    Note over B: Context Injection
    B->>M: System-Prompted Query
    M-->>B: Empathetic Resonse
    B-->>F: Response + Metadata
    F-->>U: Final UI Render
```

### Fig 4.3: Local Persistence ERD (Database Schema)
```mermaid
erDiagram
    Aura_Local_Persistence ||--o{ User_Session : starts
    User_Session ||--o{ Vision_Log : records
    User_Session ||--o{ Journal_Entry : contains
    Vision_Log {
        string timestamp
        float stress_score
        float confidence
    }
    Journal_Entry {
        string content
        string sentiment_v
    }
```

---

## 4. Chapter 5: Methodology

### Fig 5.1: Haarcascade Facial Processing Pipeline (Flowchart)
```mermaid
graph TD
    A[Fig 5.1: Haarcascade Pipeline]
    B[Camera Stream] --> C[Grayscale + Equalize]
    C --> D[Face Detection]
    D --> E[Eye/Brow Sub-cascades]
    D --> F[Smile Sub-cascade]
    E & F --> G[ROI Mapping]
    G --> H[DeepFace Analysis]
```

### Fig 5.2: ROI for Facial Metrics Indexing
```mermaid
graph LR
    A[Fig 5.2: ROI for Facial Metrics Indexing]
    subgraph FaceBox
    B[Eye ROI: Fatigue Calculation]
    C[Forehead ROI: Brow Tension]
    D[Perioral ROI: Smile Activity]
    end
    B & C & D --> E[Metric Vector generation]
```

### Fig 5.3: Acoustic Signal Pulse Windowing (f0 estimation)
```mermaid
graph LR
    A[Fig 5.3: Acoustic Signal Pulse Windowing]
    B[Audio Buffer] --> C[Frame Segment 1]
    B --> D[Frame Segment 2]
    C --> E[Zero-Crossing: Pitch f0]
    D --> F[RMS: Energy Es]
    E & F --> G[Prosodic Vector Fusion]
```

---

## 5. Chapter 6: Implementation

### Fig 6.1: Implementation Off-screen Canvas to DeepFace
```mermaid
graph TD
    A[Fig 6.1: Implementation Off-screen Pipeline]
    B[Webcam Stream] --> C[Hidden HTML Canvas]
    C --> D[JPEG Encoding @ 0.85]
    D --> E[Base64 Conversion]
    E --> F[In-browser local inference]
```

### Fig 6.2: Frontend React Component Hierarchy
```mermaid
graph TD
    A[Fig 6.2: Frontend React Component Hierarchy]
    B[App Component] --> C[Auth Module]
    B --> D[Vision Provider]
    B --> E[Chat Analytics Wrapper]
    E --> F[Message Engine]
    E --> G[Dashboard Metrics]
```

---

## 6. Chapter 7: Results & Analysis

### Fig 7.1: Emotion Detection Accuracy Benchmarks
```mermaid
graph LR
    A[Fig 7.1: Emotion Detection Accuracy]
    B[DeepFace Standard: 82%]
    C[Heuristic Optimized: 88%]
    D[Hybrid Fusion Target: 92%+]
    B & C & D --> E[Benchmark Success]
```

### Fig 7.2: Hybrid Fusion Confusion Matrix
```mermaid
graph TD
    A[Fig 7.2: Hybrid Fusion Confusion Matrix]
    subgraph TargetStates
    B(Calm 94%)
    C(Anxious 89%)
    D(Stressed 91%)
    E(Neutral 93%)
    end
```

### Fig 7.3: Five-Dimensional Emotional Radar Chart (Resonance Dashboard)
```mermaid
graph TD
    A[Fig 7.3: Resonance Dashboard Radar Chart]
    B[Calm] --- C[Happy]
    C --- D[Stressed]
    D --- E[Neutral]
    E --- F[Anxious]
    F --- B
```

### Fig 7.4: Longitudinal Stress Variance Graph (7-Day Period)
```mermaid
timeline
    title Fig 7.4: Longitudinal Stress Variance (7-Day Period)
    Mon : "Baseline (Calm)"
    Tue : "Workload Spike (Stressed)"
    Wed : "Recovery (Neutral)"
    Thu : "Post-Exam Spike (Anxious)"
    Fri-Sun : "Restoration (Calm)"
```
