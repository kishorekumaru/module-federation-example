import { useState, useRef, useEffect } from "react";
import { MessagesSquare, Send } from "lucide-react";
import "./App.css";
function standaloneInfo(message) {
  try {
    window.newrelic?.log?.(message, {
      level: "info",
      customAttributes: { microfrontend: "chat" },
    });
  } catch {
    // Telemetry must not interrupt local edits.
  }
}

const standaloneLogger = { info: standaloneInfo };

export default function Chat({ logger = standaloneLogger }) {
  const [messages, setMessages] = useState(() =>
    JSON.parse(localStorage.getItem("orbit.chat") || "[]"),
  );
  const [draft, setDraft] = useState("");
  const log = useRef(null);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  function send(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    const next = [...messages, draft.trim()];
    localStorage.setItem("orbit.chat", JSON.stringify(next));
    setMessages(next);
    logger.info("message.saved");
    setDraft("");
  }
  return (
    <section className="chat-demo">
      <h1>
        <MessagesSquare />
        Chat
      </h1>
      <p>Messages stay in this browser.</p>
      <div role="log" ref={log}>
        <article>
          Welcome! Send a test message, then switch to Notes and back.
        </article>
        {messages.map((message, i) => (
          <article className="mine" key={i}>
            {message}
          </article>
        ))}
      </div>
      <form onSubmit={send}>
        <input
          aria-label="Message"
          placeholder="Type a message…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button disabled={!draft.trim()}>
          <Send size={17} />
          Send
        </button>
      </form>
    </section>
  );
}
