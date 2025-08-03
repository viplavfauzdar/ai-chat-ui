const WebSocket = require("ws");
const { fetch } = global;

const wss = new WebSocket.Server({ port: 3001 }, () => {
  console.log("🔌 WebSocket server running on ws://localhost:3001");
});

wss.on("connection", (ws) => {
  console.log("Client connected to WebSocket");

  ws.on("message", async (message) => {
    try {
      const { prompt, model } = JSON.parse(message.toString());
      console.log("🔍 Prompt received:", prompt);
      console.log("🧠 Model:", model);

      const isChatModel =
        model.toLowerCase().startsWith("llama3") ||
        model.toLowerCase().includes("chat") ||
        model.toLowerCase().startsWith("phi3");

      const payload = isChatModel
        ? {
            model,
            messages: [{ role: "user", content: prompt }],
            stream: true,
          }
        : {
            model,
            prompt,
            stream: true,
          };

      const endpoint = isChatModel ? "chat" : "generate";

      const response = await fetch(`http://localhost:11434/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Ollama fetch failed:", response.status, errorText);
        ws.send(`[[ERROR]]: ${response.status} - ${errorText}`);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        //console.log("📥 Chunk:", chunk);
        ws.send(chunk);
      }

      ws.send("[[DONE]]");
    } catch (err) {
      console.error("❗ WebSocket handler error:", err);
      ws.send("[[ERROR]]: " + err.message);
    }
  });
});