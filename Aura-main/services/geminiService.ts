const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

export async function callGoogleGenerative(prompt: string) {
  if (!GOOGLE_API_KEY) {
    throw new Error("VITE_GOOGLE_API_KEY not set in environment variables");
  }

  // Using Gemini 1.5 Flash as it's faster and usually available
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GOOGLE_API_KEY}`;

  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 800,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Generative API error: ${res.status} ${text}`);
  }

  const json = await res.json();
  
  try {
    return json.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI.";
  } catch (e) {
    return JSON.stringify(json);
  }
}

export async function getGeminiAnalysis(type: "text" | "csv_summary" | "combined", data: any) {
  let prompt = "";

  if (type === "text") {
    prompt = `Analyze the user's written paragraph for personality traits, mental health indicators, sentiment, and suggestions. Provide:
1) A short (2-3 sentence) summary,
2) A list of detected traits/keywords,
3) A 2-3 sentence recommendation or next step.
User text:
${data.text || ""}`;
  } else if (type === "csv_summary") {
    const lines = Object.entries(data.emotionSummary || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");
    prompt = `You are an expert psychologist assistant. Given the following counts of detected facial emotions from a session:
${lines}
1) Provide a short analysis (2-3 sentences) about what these counts imply about the user's mood during the session.
2) Provide the percent distribution for each emotion.
3) Provide a short recommendation.`;
  } else {
    // combined
    const q = data.questionnaire
      ? `Questionnaire (brief): ${JSON.stringify(data.questionnaire)}`
      : "";
    const lines = Object.entries(data.emotionSummary || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");
    prompt = `You are a professional psychologist. Combine these sources to produce a comprehensive personality & mental health summary:
1) Questionnaire answers: ${q}
2) Emotion counts: ${lines}
3) User paragraph: ${data.text || ""}

Produce sections:
- Short summary (3-4 sentences),
- Key personality traits (bullet list),
- Mental health score out of 100 (explain reasoning briefly),
- Warnings/risks (if any),
- Concrete next steps and resources.`;
  }

  return await callGoogleGenerative(prompt);
}
