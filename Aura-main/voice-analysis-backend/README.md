# Voice Analysis Backend

Flask server that accepts recorded audio (WebM/WAV), transcribes it with Whisper, classifies emotions with a RoBERTa model, and scores vocal stress with librosa.

## Endpoint

```
POST /analyze-audio
  Body: multipart/form-data  { audio: <file> }
  Returns JSON:
    {
      "transcription": "...",
      "language": "en",
      "top_emotions": [{"label": "joy", "score": 0.83}, ...],
      "stress_score": 0.42,
      "final_label": "joy 😄"
    }
```

## Setup

### Prerequisites
- **ffmpeg** must be on your PATH (used to convert WebM → WAV)
  - Windows: `winget install ffmpeg` or download from https://ffmpeg.org/download.html
  - macOS: `brew install ffmpeg`

```bash
cd voice-analysis-backend

# 1. Create a virtual environment (recommended)
python -m venv venv
venv\Scripts\activate           # Windows
# source venv/bin/activate       # macOS/Linux

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Start the server (port 5000)
python api.py
```

The server runs at `http://localhost:5000`.

> **Note:** First run downloads Whisper base model (~150 MB) and the RoBERTa emotion model (~500 MB). Subsequent starts are fast.

## Connecting to the frontend

`AnalysisResult` sends the recorded audio blob here automatically:
```
POST http://localhost:5000/analyze-audio
```
