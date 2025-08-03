

# 🧠 AI Chat UI with Ollama + WebSockets

This is a lightweight React-based chat UI powered by local LLMs via [Ollama](https://ollama.com). It uses a custom WebSocket server for streaming responses token-by-token.

## 🚀 Features

- Real-time AI chat using local models like `mistral:7b` or `llama3:8b`
- WebSocket-based token streaming from Ollama
- Model selection and prompt-based interaction
- Fully offline-capable with no OpenAI dependency
- Built with Next.js (frontend) and Node.js (backend)

## 🛠 Requirements

- Node.js 18+
- Ollama installed locally (`https://ollama.com`)
- Model pulled, e.g.:
  ```bash
  ollama pull mistral
  ollama pull llama3
  ```

## 🧪 Development

Start the WebSocket server:
```bash
node ws-server.js
```

Start the Next.js frontend:
```bash
npm run dev
```

Open your browser at: `http://localhost:3000`

## ⚙️ Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_MODEL=llama3:8b
```

You can change the model by updating this variable.

## 🧩 File Structure

- `pages/index.js` – Chat UI
- `ws-server.js` – WebSocket server that proxies to Ollama
- `.env.local` – Model config
- `.gitignore` – Standard Node/Next setup

## 📦 Deployment

For local network access:
- Replace `localhost` with your machine IP in `index.js`:
  ```js
  const ws = new WebSocket("ws://192.168.xx.xx:3001");
  ```

Or use:
```js
const ws = new WebSocket(`ws://${window.location.hostname}:3001`);
```

## 📄 License

MIT – use, modify, and enjoy!