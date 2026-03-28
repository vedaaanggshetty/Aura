import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const QUESTIONS: string[] = [
  "I feel stressed or anxious frequently.",
  "I find it difficult to express my emotions.",
  "I feel overwhelmed by responsibilities in daily life.",
  "I am usually confident in my decisions.",
  "I tend to avoid social situations.",
  "I enjoy meeting new people and communicating.",
  "I often feel sad or hopeless without clear reason.",
  "I stay calm even in stressful situations.",
  "I prefer planning everything ahead rather than acting spontaneously.",
  "I get irritated easily by small things.",
  "I forgive people quickly.",
  "I often overthink situations.",
  "I can focus on tasks without getting distracted.",
  "I feel energetic and enthusiastic most of the time.",
  "I worry about what others think of me.",
  "I can identify and understand my own feelings clearly.",
  "I avoid conflict whenever possible.",
  "I trust people easily.",
  "I find it difficult to motivate myself sometimes.",
  "I feel comfortable sharing my problems with others.",
];

const OPTIONS = ["Never", "Rarely", "Sometimes", "Often", "Always"];

declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export default function AnalysisPage() {
  const navigate = useNavigate();

  const [answers, setAnswers] = useState<string[]>(
    Array(QUESTIONS.length).fill("Sometimes"),
  );

  const [text, setText] = useState("");

  /* ---------- Voice Recording ---------- */

  const [isRecording, setIsRecording] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  /* ---------- Speech Recognition ---------- */

  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef<string>("");

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) return;

    const recognition = new window.webkitSpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscriptRef.current += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }

      setText(finalTranscriptRef.current + interimTranscript);
    };

    recognitionRef.current = recognition;
  }, []);

  const setAnswer = (i: number, val: string) => {
    const a = [...answers];
    a[i] = val;
    setAnswers(a);
  };

  const startRecording = async () => {
    finalTranscriptRef.current = "";

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (e: BlobEvent) => {
      audioChunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunksRef.current, {
        type: "audio/webm",
      });

      const file = new File([blob], "voice_input.webm", {
        type: "audio/webm",
      });

      setAudioFile(file);

      const reader = new FileReader();

      reader.onloadend = () => {
        sessionStorage.setItem("analysis_audio", reader.result as string);
      };

      reader.readAsDataURL(blob);

      setText(finalTranscriptRef.current.trim());
    };

    mediaRecorder.start();
    recognitionRef.current?.start();

    setIsRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    recognitionRef.current?.stop();

    setIsRecording(false);
  };

  const handleAnalyse = () => {
    const payload = {
      answers,
      text,
      hasAudio: !!audioFile,
      timestamp: new Date().toISOString(),
    };

    sessionStorage.setItem("analysis_payload", JSON.stringify(payload));

    navigate("/analysis/result");
  };

  return (
    <div className="flex h-screen">
      {/* LEFT */}

      <div className="w-[70%] p-6 overflow-y-auto bg-gray-50">
        <h1 className="text-3xl font-bold mb-2">
          Self-Assessment Questionnaire
        </h1>

        <p className="text-gray-600 mb-6">
          Answer honestly. These responses will be used to compute your
          personality & mental health profile.
        </p>

        <div className="grid gap-4">
          {QUESTIONS.map((q, i) => (
            <div key={i} className="p-4 bg-white rounded-xl shadow">
              <p className="font-medium">
                {i + 1}. {q}
              </p>

              <div className="flex flex-wrap gap-3 mt-3">
                {OPTIONS.map((opt) => (
                  <label key={opt} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`q${i}`}
                      value={opt}
                      checked={answers[i] === opt}
                      onChange={() => setAnswer(i, opt)}
                      className="accent-blue-600"
                    />

                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT */}

      <div className="w-[30%] flex flex-col border-l">
        <div className="h-[40%] p-4 bg-white border-b">
          <h2 className="text-xl font-semibold mb-3">Live Emotion Tracking</h2>

          <div className="w-full h-[78%] bg-gray-100 rounded-lg overflow-hidden">
            <img
              src="http://localhost:5001/video_feed"
              alt="Emotion Detection Camera"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="h-[60%] p-4 bg-gray-100 flex flex-col">
          <h2 className="text-xl font-semibold mb-2">Describe Yourself</h2>

          <p className="text-sm text-gray-600 mb-3">
            Speak or type. Speech is transcribed live.
          </p>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`mb-3 w-full py-2 rounded-lg font-medium ${
              isRecording
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {isRecording ? "Stop Recording" : "Start Voice Recording"}
          </button>

          {audioFile && (
            <audio
              controls
              src={URL.createObjectURL(audioFile)}
              className="mb-2"
            />
          )}

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Speak or write freely..."
            className="flex-1 p-3 border rounded-xl outline-none resize-none bg-white"
          />

          <button
            onClick={handleAnalyse}
            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
          >
            Analyse
          </button>
        </div>
      </div>
    </div>
  );
}
