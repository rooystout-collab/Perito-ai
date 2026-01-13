import { useState } from "react";

export default function App() {
  const [mode, setMode] = useState("chat");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const sendChat = async () => {
    if (!input) return;
    const userMsg = { role: "user", content: input };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });
      const data = await res.json();
      setMessages(m => [...m, { role: "ai", content: data.reply }]);
    } catch (e) {
      setMessages(m => [...m, { role: "ai", content: "Error contacting AI" }]);
    }
    setLoading(false);
  };

  const generateImage = async () => {
    if (!input) return;
    setLoading(true);
    setImageUrl(null);

    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input })
      });
      const data = await res.json();
      setImageUrl(data.url);
    } catch (e) {
      alert("Error generating image");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-6 gap-4">
      <h1 className="text-2xl font-bold">AI Perito</h1>

      <div className="flex gap-2">
        <button onClick={() => setMode("chat")} className="px-4 py-2 rounded-xl border">Chat</button>
        <button onClick={() => setMode("image")} className="px-4 py-2 rounded-xl border">Image</button>
      </div>

      {mode === "chat" && (
        <div className="w-full max-w-md">
          <div className="border rounded-xl p-3 h-64 overflow-y-auto mb-2">
            {messages.map((m, i) => (
              <div key={i} className="mb-1"><b>{m.role}:</b> {m.content}</div>
            ))}
            {loading && <div>AI is typing...</div>}
          </div>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type a message"
            className="w-full border rounded-xl p-2"
          />
          <button onClick={sendChat} className="mt-2 w-full border rounded-xl p-2">Send</button>
        </div>
      )}

      {mode === "image" && (
        <div className="w-full max-w-md">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Describe an image"
            className="w-full border rounded-xl p-2"
          />
          <button onClick={generateImage} className="mt-2 w-full border rounded-xl p-2">Generate</button>
          {loading && <div className="mt-2">Generating...</div>}
          {imageUrl && <img src={imageUrl} alt="AI generated" className="mt-4 rounded-xl" />}
        </div>
      )}
    </div>
  );
}
