from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from analysis_core import *

app = Flask(__name__)
CORS(app)

@app.route("/analyze-audio", methods=["POST"])
def analyze_audio():
    if "audio" not in request.files:
        return jsonify({"error": "No audio file"}), 400

    audio = request.files["audio"]
    audio.save(RAW_AUDIO_PATH)

    if not convert_to_wav(RAW_AUDIO_PATH, TEMP_AUDIO_FILE_PATH):
        return jsonify({"error": "Audio conversion failed"}), 500

    if os.path.getsize(TEMP_AUDIO_FILE_PATH) < MIN_WAV_SIZE_BYTES:
        return jsonify({"error": "Audio too short"}), 400

    text, lang = transcribe_audio(TEMP_AUDIO_FILE_PATH)
    emotions = analyze_emotions_topk(text)
    stress_features = extract_stress_features(TEMP_AUDIO_FILE_PATH)
    stress = stress_score_from_audio(stress_features)
    final = final_feeling(emotions, stress)

    return jsonify({
        "transcription": text,
        "language": lang,
        "top_emotions": emotions,
        "stress_score": stress,
        "final_label": final
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
