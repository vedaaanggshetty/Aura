import React, { useEffect, useMemo, useState } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
import { getGeminiAnalysis } from "../services/geminiService";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

type EmotionCounts = Record<string, number>;

export default function AnalysisResult() {
  const [payload, setPayload] = useState<any>(null);
  const [emotionCounts, setEmotionCounts] = useState<EmotionCounts>({});
  const [loadingEmotions, setLoadingEmotions] = useState(true);
  const [aiCsvSummary, setAiCsvSummary] = useState<string | null>(null);
  const [aiTextSummary, setAiTextSummary] = useState<string | null>(null);
  const [aiCombined, setAiCombined] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [audioResult, setAudioResult] = useState<any>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Custom color palette (user requested custom colors)
  const chartColors = [
    "#6D28D9", // purple
    "#0EA5A4", // teal
    "#F59E0B", // amber
    "#EF4444", // red
    "#3B82F6", // blue
    "#10B981", // green
  ];

  useEffect(() => {
    const raw = sessionStorage.getItem("analysis_payload");
    if (!raw) {
      setPayload(null);
      return;
    }
    setPayload(JSON.parse(raw));
  }, []);

  // fetch emotion counts from Flask
  useEffect(() => {
    const fetchEmotions = async () => {
      setLoadingEmotions(true);
      try {
        const res = await fetch("http://localhost:5001/emotion_summary");
        if (!res.ok) throw new Error("Failed to fetch emotion summary");
        const data = await res.json();
        setEmotionCounts(data || {});
      } catch (err) {
        console.error(err);
        setEmotionCounts({});
      } finally {
        setLoadingEmotions(false);
      }
    };
    fetchEmotions();
  }, []);

  useEffect(() => {
    const runAudioAnalysis = async () => {
      const audioDataUrl = sessionStorage.getItem("analysis_audio");
      if (!audioDataUrl) return;

      setAudioLoading(true);
      setAudioError(null);

      try {
        // Convert base64 → File
        const arr = audioDataUrl.split(",");
        const mime = arr[0].match(/:(.*?);/)![1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) u8arr[n] = bstr.charCodeAt(n);

        const file = new File([u8arr], "voice_input.webm", { type: mime });

        const formData = new FormData();
        formData.append("audio", file);

        const res = await fetch("http://localhost:5000/analyze-audio", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const t = await res.text();
          throw new Error(t || "Audio analysis failed");
        }

        const json = await res.json();
        setAudioResult(json);
      } catch (err: any) {
        console.error(err);
        setAudioError("Failed to analyze audio input.");
      } finally {
        setAudioLoading(false);
      }
    };

    runAudioAnalysis();
  }, []);

  // Build chart data
  const chartData = useMemo(() => {
    const labels = Object.keys(emotionCounts);
    const values = labels.map((k) => emotionCounts[k] || 0);
    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: labels.map(
            (_, i) => chartColors[i % chartColors.length],
          ),
          borderColor: labels.map((_, i) => "#ffffff"),
          borderWidth: 2,
        },
      ],
    };
  }, [emotionCounts]);

  // compute questionnaire analysis locally
  const analysis = useMemo(() => {
    if (!payload) return null;
    const answers: string[] = payload.answers || [];

    const optionScore = (opt: string) => {
      switch (opt) {
        case "Never": return 0;
        case "Rarely": return 1;
        case "Sometimes": return 2;
        case "Often": return 3;
        case "Always": return 4;
        default: return 2;
      }
    };

    let emotionalStability = 0, sociability = 0, planning = 0, irritability = 0;
    let emotionalAwareness = 0, structure = 0, motivation = 0;

    answers.forEach((ans, idx) => {
      const s = optionScore(ans);
      switch (idx) {
        case 0: emotionalStability += 4 - s; break;
        case 1: emotionalAwareness += 4 - s; break;
        case 2: emotionalStability += 4 - s; break;
        case 3: sociability += s; break;
        case 4: sociability += 4 - s; break;
        case 5: sociability += s; break;
        case 6: emotionalStability += 4 - s; break;
        case 7: emotionalStability += s; break;
        case 8: planning += s; structure += s; break;
        case 9: irritability += s; break;
        case 10: emotionalAwareness += s; break;
        case 11: emotionalStability += 4 - s; break;
        case 12: motivation += s; break;
        case 13: motivation += s; break;
        case 14: sociability += 4 - s; break;
        case 15: emotionalAwareness += s; break;
        case 16: irritability += 4 - s; break;
        case 17: sociability += s; break;
        case 18: motivation += 4 - s; break;
        case 19: emotionalAwareness += s; break;
      }
    });

    const normalize = (val: number, items: number) => items ? val / (items * 4) : 0;

    const traitScores = {
      emotionalStability: normalize(emotionalStability, 6),
      sociability: normalize(sociability, 6),
      planning: normalize(planning, 2),
      irritability: normalize(irritability, 2),
      emotional_awareness: normalize(emotionalAwareness, 6),
      structure: normalize(structure, 2),
      motivation: normalize(motivation, 3),
    };

    const EI = traitScores.sociability * 4 >= 2.5 ? "E" : "I";
    const SN = traitScores.planning * 4 >= 2.5 ? "S" : "N";
    const TF = traitScores.emotional_awareness * 4 >= 2.5 ? "F" : "T";
    const JP = traitScores.structure * 4 >= 2.5 ? "J" : "P";
    const mbti = `${EI}${SN}${TF}${JP}`;

    const wellBeing = Math.round((traitScores.emotionalStability * 0.4 + traitScores.motivation * 0.25 + traitScores.emotional_awareness * 0.25 + (1 - traitScores.irritability) * 0.1) * 100);

    return { traitScores, mbti, wellBeing };
  }, [payload]);

  // Call Gemini logic
  useEffect(() => {
    if (!payload || loadingEmotions) return;

    const runAi = async () => {
      setAiLoading(true);
      try {
        const csv = await getGeminiAnalysis("csv_summary", { emotionSummary: emotionCounts });
        setAiCsvSummary(csv);

        const textRes = await getGeminiAnalysis("text", { text: payload.text });
        setAiTextSummary(textRes);

        const combined = await getGeminiAnalysis("combined", {
          questionnaire: payload.answers,
          emotionSummary: emotionCounts,
          text: payload.text
        });
        setAiCombined(combined);
      } catch (err) {
        console.error("AI fetch error", err);
      } finally {
        setAiLoading(false);
      }
    };

    runAi();
  }, [payload, emotionCounts, loadingEmotions]);

  const totalEmotionEvents = Object.values(emotionCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="p-6 min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#eef2ff] overflow-y-auto">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1f1147]">
            Personality & Mental Health Report
          </h1>
          <p className="text-sm text-[#4b5563] mt-1">
            A combined analysis of questionnaire, facial-emotion logs and your written description.
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm text-[#6b7280]">
            Generated: {payload?.timestamp ? new Date(payload.timestamp).toLocaleString() : "—"}
          </p>
          <p className="text-sm mt-2">
            <span className="font-medium text-[#111827]">MBTI (estimate)</span>{" "}
            <span className="ml-2 text-[#7c3aed] font-semibold">{analysis?.mbti ?? "—"}</span>
          </p>
        </div>
      </header>

      <main className="space-y-6">
        {/* SECTION 1: Questionnaire */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#1f1147]">Questionnaire Results</h2>
            <div className="text-right">
              <p className="text-xs text-[#6b7280]">Well-being score</p>
              <p className="text-2xl font-bold text-[#0ea5a4]">{analysis?.wellBeing ?? "—"}/100</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <StatCard title="Emotional Stability" val={Math.round((analysis?.traitScores?.emotionalStability ?? 0) * 100)} color="#7c3aed" desc="Lower values indicate higher stress and anxiety." />
            <StatCard title="Sociability" val={Math.round((analysis?.traitScores?.sociability ?? 0) * 100)} color="#3b82f6" desc="Extroversion vs Introversion." />
            <StatCard title="Motivation" val={Math.round((analysis?.traitScores?.motivation ?? 0) * 100)} color="#0ea5a4" desc="Energy & drive level." />
          </div>

          <div className="mt-6">
            <h4 className="font-medium">Personality Type (MBTI estimate)</h4>
            <p className="mt-2 text-[#374151]">
              {analysis?.mbti ?? "—"} — <span className="text-[#6b7280]">{getMbtiDescription(analysis?.mbti ?? "")}</span>
            </p>
          </div>
        </section>

        {/* SECTION 2: Camera / Emotion logs */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-[#1f1147]">Camera Insights</h2>
          <div className="md:flex md:items-center md:gap-6 mt-4">
            <div className="md:w-1/3 flex justify-center p-4 bg-[#faf5ff] rounded-lg">
              {loadingEmotions ? (
                <p className="text-[#6b7280]">Loading emotion logs...</p>
              ) : Object.keys(emotionCounts).length === 0 ? (
                <p className="text-[#6b7280]">No emotion logs found.</p>
              ) : (
                <div className="w-48 h-48">
                  <Pie data={chartData as any} options={{ plugins: { legend: { position: "bottom" } } }} />
                </div>
              )}
            </div>
            <div className="md:flex-1 mt-4 md:mt-0">
              <h4 className="font-medium">Summary</h4>
              <p className="text-[#374151] mt-2">{emotionSummaryText(emotionCounts)}</p>
              <div className="mt-4">
                <h5 className="font-medium">Raw counts</h5>
                <ul className="mt-2 text-sm text-[#374151]">
                  {Object.entries(emotionCounts).map(([k, v]) => (
                    <li key={k} className="py-1">{k}: <strong>{v}</strong> ({totalPercent(v, totalEmotionEvents)}%)</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Text analysis */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-[#1f1147]">Text Insights</h2>
          <div className="md:flex md:gap-6 mt-4">
            <div className="md:flex-1">
              <h4 className="font-medium">AI Text Analysis</h4>
              <div className="mt-2 p-4 bg-[#f8fafc] rounded-lg min-h-[120px]">
                {aiLoading && !aiTextSummary ? (
                  <p className="text-[#6b7280]">Analyzing text…</p>
                ) : (
                  <pre className="whitespace-pre-wrap text-sm text-[#374151]">{aiTextSummary ?? "No text analysis available."}</pre>
                )}
              </div>
              <div className="mt-4">
                <h5 className="font-medium">Keywords from text</h5>
                <div className="mt-2 text-sm text-[#374151]">
                  {Object.keys(textKeywords(payload?.text || "")).length === 0 ? (
                    <p className="text-[#6b7280]">No prominent keywords found.</p>
                  ) : (
                    <ul>
                      {Object.entries(textKeywords(payload?.text || "")).map(([k, v]) => (
                        <li key={k}>{k} — {v}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
            <div className="md:flex-1 mt-4 md:mt-0">
              <h4 className="font-medium">User text (excerpt)</h4>
              <div className="mt-2 p-3 bg-[#fff] rounded-lg border min-h-[120px]">
                <p className="text-sm text-[#374151] whitespace-pre-wrap">{payload?.text || "No text provided."}</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3.5: Voice / Audio Analysis */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-[#1f1147]">Voice & Speech Analysis</h2>
          {audioLoading ? (
            <p className="mt-4 text-[#6b7280]">Analyzing voice input…</p>
          ) : audioError ? (
            <p className="mt-4 text-red-600 font-medium">Error: {audioError}</p>
          ) : !audioResult ? (
            <p className="mt-4 text-[#6b7280]">No voice input was provided.</p>
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <h4 className="font-medium">Transcription</h4>
                <div className="mt-2 p-3 bg-[#f8fafc] rounded-lg text-sm whitespace-pre-wrap">{audioResult.transcription || "—"}</div>
                <p className="text-xs text-[#6b7280] mt-1">Detected language: {audioResult.language}</p>
              </div>
              <div>
                <h4 className="font-medium">Detected Emotions (from speech)</h4>
                {audioResult.top_emotions?.length ? (
                  <ul className="mt-2 text-sm">
                    {audioResult.top_emotions.map((e: any) => (
                      <li key={e.label} className="py-1">{e.label} — {(e.score * 100).toFixed(1)}%</li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-[#6b7280] mt-1">No strong emotional signals detected.</p>}
              </div>
              <div>
                <h4 className="font-medium">Voice Stress Level</h4>
                <p className="text-sm mt-1">Stress score: <strong>{audioResult.stress_score.toFixed(2)}</strong></p>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                  <div className="bg-[#ef4444] h-3 rounded-full" style={{ width: `${Math.round(audioResult.stress_score * 100)}%` }} />
                </div>
              </div>
              <div className="p-4 bg-[#fafafa] border rounded-lg">
                <h4 className="font-medium">Overall Voice Interpretation</h4>
                <p className="mt-2 text-[#374151]">{audioResult.final_label}</p>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 4: Combined / Final summary */}
        <section className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-[#1f1147]">Final Summary & Recommendations</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#f8fafc] rounded-lg">
              <h4 className="font-medium">AI Combined Report</h4>
              <div className="mt-2 text-sm text-[#374151] min-h-[140px]">
                {aiLoading && !aiCombined ? (
                  <p className="text-[#6b7280]">Generating combined report…</p>
                ) : (
                  <pre className="whitespace-pre-wrap">{aiCombined ?? "No combined report yet."}</pre>
                )}
              </div>
            </div>
            <div className="p-4 bg-[#fff] rounded-lg border">
              <h4 className="font-medium">Quick Actions</h4>
              <ul className="mt-2 text-sm">
                <li className="py-1">• Try relaxation exercises (5-min breathing).</li>
                <li className="py-1">• Keep a daily mood journal.</li>
                <li className="py-1">• If symptoms persist, consult a mental health professional.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* ---------- sub-components ---------- */

function StatCard({ title, val, color, desc }: any) {
  return (
    <div className="p-4 rounded-xl border">
      <h3 className="font-medium text-[#374151]">{title}</h3>
      <p className="text-3xl font-bold" style={{ color }}>{val}%</p>
      <p className="text-sm text-[#6b7280] mt-2">{desc}</p>
    </div>
  );
}


/* ---------- helpers ---------- */

function getMbtiDescription(mbti: string) {
  const map: Record<string, string> = {
    ESTJ: "Organized, practical, task-focused.",
    ISTJ: "Responsible, reliable, structured.",
    ENFP: "Enthusiastic, imaginative, people-oriented.",
    INFP: "Idealistic, introspective, sensitive.",
  };
  return map[mbti] ?? "A balanced personality type based on questionnaire tendencies.";
}

function emotionSummaryText(counts: EmotionCounts) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return "No recorded emotion events to analyze.";
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [topEmotion, topCount] = entries[0];
  const percent = Math.round((topCount / total) * 100);
  return `Most frequent detected emotion: '${topEmotion}' (${topCount} events, ~${percent}% of total).`;
}

function totalPercent(v: number, total: number) {
  if (!total) return 0;
  return Math.round((v / total) * 100);
}

function textKeywords(text: string) {
  if (!text) return {};
  const words = text.toLowerCase().split(/\W+/).filter(Boolean);
  const keys: Record<string, number> = {};
  const interesting = ["stress", "anxiety", "depressed", "sad", "happy", "angry", "sleep", "insomnia", "work", "relationship"];
  words.forEach(w => { if (interesting.includes(w)) keys[w] = (keys[w] || 0) + 1; });
  return keys;
}
