export async function askGemini(question) {
  try {
    const response = await fetch("http://localhost:5000/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: question })
    });
    const data = await response.json();
    const botReplyText = data.text || "Sorry, I couldn't get an answer.";
    return botReplyText;
  } catch (err) {
    console.error("Gemini API error:", err);
    return "Sorry, something went wrong with the AI.";
  }
}
