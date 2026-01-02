import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/gemini", async (req, res) => {
  try {
    const userPrompt = req.body.prompt || "Plan a travel trip";

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: userPrompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500
        }
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const botReplyText =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini";

    res.json({ text: botReplyText });
  } catch (err) {
    console.error("Gemini API error:", err.response?.data || err.message);
    res.status(500).json({
      text: "API error",
      details: err.response?.data || err.message
    });
  }
});

app.post("/api/emotion-suggest", async (req, res) => {
  try {
    const userText = req.body.text;

    const prompt = `
      Analyze the user's mood from this text: "${userText}".
      Suggest 3 travel destinations that match this emotion.
      Provide a short reason for each destination.
    `;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300
        }
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const suggestions =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, couldn't suggest places.";

    res.json({ text: suggestions });
  } catch (err) {
    console.error("Gemini API error:", err.response?.data || err.message);
    res.status(500).json({
      text: "API error",
      details: err.response?.data || err.message
    });
  }
});

app.post("/api/book-trip", async (req, res) => {
  try {
    const { trip } = req.body;

    // Save booking to database (optional)
    // e.g., await db.bookings.insert(trip);

    res.json({
      message: `✅ Your trip to ${trip.name} has been successfully booked from ${trip.startDate} to ${trip.endDate}. Total cost: ₹${trip.price}`
    });
  } catch (err) {
    res.status(500).json({
      message: "❌ Booking failed. Please try again."
    });
  }
});

app.listen(5000, () => console.log("Backend running on port 5000"));
