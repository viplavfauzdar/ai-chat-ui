import { useEffect, useRef, useState } from "react";

export default function Home() {
  const socketRef = useRef(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    const wsUrl = `ws://${window.location.hostname}:3001`;
    socketRef.current = new WebSocket(wsUrl);

    socketRef.current.onopen = () => {
      console.log("✅ WebSocket connected");
    };

    socketRef.current.onmessage = (event) => {
      if (event.data === "[[DONE]]") {
        setIsStreaming(false);
        return;
      }

      try {
        const parsed = JSON.parse(event.data);
        const text =
          parsed?.response ??
          parsed?.message?.content ??
          parsed?.content ??
          parsed?.text ??
          "";
        if (!text) return;

        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last?.role === "assistant") {
            updated[updated.length - 1] = {
              ...last,
              content: last.content + text,
            };
          }
          return updated;
        });
      } catch (err) {
        console.error("⚠️ Failed to parse chunk:", event.data);
      }
    };

    socketRef.current.onclose = () => {
      console.log("❌ WebSocket disconnected");
    };

    return () => {
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: input },
      { role: "assistant", content: "" },
    ]);
    setIsStreaming(true);

    if (
      socketRef.current &&
      socketRef.current.readyState === WebSocket.OPEN
    ) {
      console.log("🛰 Sending prompt:", input);
      socketRef.current.send(JSON.stringify({ prompt: input, model: process.env.NEXT_PUBLIC_MODEL }));
    } else {
      console.warn("⚠️ WebSocket not ready");
    }

    setInput("");
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>🧠 AI Chat (Ollama Streaming)</h1>
        <p style={{ fontSize: "0.9rem", color: "#666" }}>
          Model: {process.env.NEXT_PUBLIC_MODEL}
        </p>
      <div>
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.role === "user" ? "You" : "AI"}:</strong> {msg.content}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          style={{ padding: "0.5rem", width: "60%" }}
        />
        <button type="submit" style={{ padding: "0.5rem", marginLeft: "0.5rem" }}>
          Send
        </button>
      </form>
      {isStreaming && <p>⏳ AI is thinking...</p>}
    </div>
  );
}