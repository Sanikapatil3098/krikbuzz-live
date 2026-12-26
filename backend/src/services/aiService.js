const generateAI = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) return null;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + process.env.GEMINI_API_KEY,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 300 }
      })
    }
  );

  if (!response.ok) throw new Error("AI provider request failed");

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
};

const moderateMessage = async (message) => {
  const blockedWords = /\b(fuck|shit|bitch|asshole|motherfucker)\b/i;
  if (blockedWords.test(message)) return false;

  const result = await generateAI(
    `Moderate this cricket fan message for hate, harassment, threats and abuse. Return only SAFE or UNSAFE.\nMessage: ${message}`
  );

  if (!result) return true;

  const decision = result.trim().toUpperCase();
  return decision === "SAFE";
};

module.exports = { generateAI, moderateMessage };
