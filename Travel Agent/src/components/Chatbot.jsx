import { useState, useRef, useEffect } from "react";
import MapView from "./MapView.jsx";

function startVoice(setInput, lang) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech Recognition not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onstart = () => {
    console.log("Voice recognition started, listening...");
  };

  recognition.onresult = (event) => {
    const speech = event.results[0][0].transcript;
    console.log("Recognized speech:", speech);
    setInput(speech);
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
  };

  recognition.onend = () => {
    console.log("Voice recognition ended.");
  };

  recognition.start();
}

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hello! I am your AI Travel Agent. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en-IN");
  const [destinationInput, setDestinationInput] = useState("");
  const [destinationCoords, setDestinationCoords] = useState(null);
  const chatEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // A simple parser for destination input to coordinates
  // For demo purposes, mapping a few hardcoded destinations
  const parseDestinationToCoords = (destination) => {
    const locations = {
      "new york": [40.7128, -74.006],
      "london": [51.5074, -0.1278],
      "paris": [48.8566, 2.3522],
      "tokyo": [35.6895, 139.6917],
      "mumbai": [19.076, 72.8777],
    };
    const key = destination.trim().toLowerCase();
    return locations[key] || null;
  };

  const handleDestinationSubmit = (e) => {
    e.preventDefault();
    const coords = parseDestinationToCoords(destinationInput);
    if (coords) {
      setDestinationCoords(coords);
    } else {
      alert("Sorry, location not recognized. Try New York, London, Paris, Tokyo, Mumbai.");
      setDestinationCoords(null);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { from: "user", text: input };
    const botMsg = { from: "bot", text: "Processing..." };

    setMessages([...messages, userMsg, botMsg]);
    setInput("");

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input })
      });
      const data = await res.json();
      // Replace "Processing..." with real response
      setMessages(prev => [
        ...prev.slice(0, -1),
        { from: "bot", text: data.text }
      ]);
    } catch {
      setMessages(prev => [
        ...prev.slice(0, -1),
        { from: "bot", text: "❌ Sorry, something went wrong!" }
      ]);
    }
  };

  return (
    <div className="chatbot-wrapper">
      <div className="chat-window">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.from}`}>
            {msg.text}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <form className="destination-input-wrapper" onSubmit={handleDestinationSubmit} style={{ marginTop: "10px" }}>
        <input
          type="text"
          value={destinationInput}
          placeholder="Enter your destination (e.g., New York, London)"
          onChange={(e) => setDestinationInput(e.target.value)}
          style={{ width: "70%", padding: "5px" }}
        />
        <button type="submit" style={{ padding: "5px 10px", marginLeft: "5px" }}>
          Set Destination
        </button>
      </form>

      <div className="chat-input-wrapper" style={{ marginTop: "10px" }}>
        <input
          value={input}
          placeholder="Type your message..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="en-IN">English</option>
          <option value="hi-IN">Hindi</option>
          <option value="kn-IN">Kannada</option>
          <option value="mr-IN">Marathi</option>
        </select>

        <button onClick={() => {
          if (!browserSupportsSpeechRecognition) {
            alert("Browser doesn't support speech recognition.");
            return;
          }
          resetTranscript();
          SpeechRecognition.startListening({ language: lang });
        }}>
          {listening ? "🎤 Listening..." : "🎤 Speak"}
        </button>

        <button onClick={sendMessage}>
          Send
        </button>
      </div>

      {destinationCoords && <MapView destination={destinationCoords} />}
    </div>
  );
}
