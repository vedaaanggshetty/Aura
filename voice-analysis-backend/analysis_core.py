import whisper
from transformers import pipeline
import numpy as np
import librosa
import subprocess
import os

RAW_AUDIO_PATH = "./recording.webm"
TEMP_AUDIO_FILE_PATH = "./output.wav"
MIN_WAV_SIZE_BYTES = 30000

# ---------- Load models once ----------
model = whisper.load_model("base")

emotion_pipe = pipeline(
    "text-classification",
    model="SamLowe/roberta-base-go_emotions",
    framework="pt",
    top_k=None
)

# ---------- Emoji ----------
def get_sentiment_emoji(sentiment):
    emoji_mapping = {
        "sadness": "😢",
        "anger": "😡",
        "joy": "😄",
        "fear": "😨",
        "neutral": "😐",
        "nervousness": "😬",
        "optimism": "😊",
        "love": "❤️",
        "gratitude": "🙏",
    }
    return emoji_mapping.get(sentiment, "🧠")

# ---------- Audio processing ----------
def convert_to_wav(input_path, output_wav):
    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-ar", "16000",
        "-ac", "1",
        output_wav
    ]
    subprocess.run(cmd, capture_output=True)
    return os.path.exists(output_wav)

# ---------- Whisper ----------
def transcribe_audio(filepath):
    result = model.transcribe(
    filepath,
    fp16=False,
    condition_on_previous_text=False,
    verbose=False
    )

    return result.get("text", "").strip(), result.get("language", "unknown")

# ---------- Emotions ----------
def analyze_emotions_topk(text, top_k=5):
    if not text:
        return []

    results = emotion_pipe(text)
    if isinstance(results[0], list):
        results = results[0]

    results = sorted(results, key=lambda x: x["score"], reverse=True)
    return results[:top_k]

# ---------- Stress ----------
def extract_stress_features(wav_path):
    y, sr = librosa.load(wav_path, sr=None)

    rms = float(np.mean(librosa.feature.rms(y=y)))
    f0 = librosa.yin(y, fmin=50, fmax=400, sr=sr)
    f0 = f0[np.isfinite(f0)]

    return {
        "rms": rms,
        "pitch_mean": float(np.mean(f0)) if len(f0) else 0.0,
        "pitch_std": float(np.std(f0)) if len(f0) else 0.0,
    }

def stress_score_from_audio(f):
    return min(max(
        0.4 * f["rms"] +
        0.3 * (f["pitch_mean"] / 200) +
        0.3 * (f["pitch_std"] / 50),
        0
    ), 1)

# ---------- Final ----------
def final_feeling(top_emotions, stress):
    if stress > 0.75:
        return "High stress 😬"
    if top_emotions:
        label = top_emotions[0]["label"]
        return f"{label} {get_sentiment_emoji(label)}"
    return "Neutral 😐"
