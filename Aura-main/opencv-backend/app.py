from flask import Flask, Response
from flask_cors import CORS
import cv2
from deepface import DeepFace
import csv
import os
from datetime import datetime

app = Flask(__name__)

# Enable CORS so Next.js can load video stream
CORS(app)

# Load face model
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

# Webcam
cap = cv2.VideoCapture(0)

# CSV file to store logs
CSV_FILE = "emotion_log.csv"


# --------------------------------
# Helper: write emotion to CSV
# --------------------------------
def log_emotion(emotion):
    file_exists = os.path.isfile(CSV_FILE)

    with open(CSV_FILE, "a", newline="") as f:
        writer = csv.writer(f)
        if not file_exists:
            writer.writerow(["timestamp", "emotion"])

        writer.writerow([datetime.now().strftime("%Y-%m-%d %H:%M:%S"), emotion])


# --------------------------------
# MJPEG streaming generator
# --------------------------------
def generate_frames():
    while True:
        success, frame = cap.read()
        if not success:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        rgb = cv2.cvtColor(gray, cv2.COLOR_GRAY2RGB)

        faces = face_cascade.detectMultiScale(gray, 1.1, 5)

        detected_emotion = "No Face"

        for (x, y, w, h) in faces:
            roi = rgb[y:y + h, x:x + w]

            try:
                result = DeepFace.analyze(
                    roi,
                    actions=['emotion'],
                    enforce_detection=False
                )
                detected_emotion = result[0]['dominant_emotion']
            except:
                detected_emotion = "Error"

            # Log the emotion
            log_emotion(detected_emotion)

            # Draw face box + label
            cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 0, 255), 2)
            cv2.putText(frame, detected_emotion, (x, y - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)

        # Encode to JPG
        ret, buffer = cv2.imencode('.jpg', frame)
        frame_bytes = buffer.tobytes()

        # Stream frame
        yield (
            b'--frame\r\n'
            b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n'
        )


# --------------------------------
# Route: video feed
# --------------------------------
@app.route("/video_feed")
def video_feed():
    return Response(
        generate_frames(),
        mimetype="multipart/x-mixed-replace; boundary=frame"
    )

@app.route("/emotion_summary")
def emotion_summary():
    import pandas as pd

    try:
        df = pd.read_csv("emotion_log.csv")
    except FileNotFoundError:
        return {"error": "CSV not found"}, 404

    # Count occurrences of each emotion
    counts = df["emotion"].value_counts().to_dict()

    return counts



# --------------------------------
# Start server
# --------------------------------
if __name__ == "__main__":
    app.run(host="localhost", port=5001, debug=False)
