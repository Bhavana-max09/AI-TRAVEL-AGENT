import React from "react";
import "./App.css";
import Chatbot from "./components/Chatbot.jsx";

export default function App() {
  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>Travel Agent Bot</h2>
        <p>Plan your trip, see routes, images, and book easily!</p>
      </aside>
      <main className="chat-container">
        <Chatbot />
      </main>
    </div>
  );
}
