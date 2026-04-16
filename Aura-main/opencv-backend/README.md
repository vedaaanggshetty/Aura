# OpenCV Emotion Backend

Flask server that streams a live MJPEG webcam feed with real-time DeepFace emotion detection.

## Endpoints

| Route | Method | Description |
|---|---|---|
| `/video_feed` | GET | MJPEG stream with bounding boxes + emotion labels |
| `/emotion_summary` | GET | JSON counts of all detected emotions from the session CSV |

## Setup

```bash
cd opencv-backend

# 1. Create a virtual environment (recommended)
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate      # macOS/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start the server (port 5001)
python app.py
```

The server runs at `http://localhost:5001`.

> **Note:** Requires a webcam. Emotion logs are saved to `emotion_log.csv` in this directory.
> The first run downloads DeepFace model weights (~100 MB).

## Connecting to the frontend

`AnalysisPage` embeds the live feed:
```html
<img src="http://localhost:5001/video_feed" />
```
`AnalysisResult` fetches the emotion summary:
```
GET http://localhost:5001/emotion_summary
```
