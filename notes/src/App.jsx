import { useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";
import "./App.css";
function standaloneInfo(message) {
  try {
    window.newrelic?.log?.(message, {
      level: "info",
      customAttributes: { microfrontend: "notes" },
    });
  } catch {
    // Telemetry must not interrupt local edits.
  }
}

const standaloneLogger = { info: standaloneInfo };

export default function Notes({ logger = standaloneLogger }) {
  const [notes, setNotes] = useState(() =>
    JSON.parse(localStorage.getItem("orbit.notes") || "[]"),
  );
  const [draft, setDraft] = useState("");
  function save(next) {
    localStorage.setItem("orbit.notes", JSON.stringify(next));
    setNotes(next);
    logger.info(next.length > notes.length ? "note.created" : "note.deleted");
  }
  function add(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    save([draft.trim(), ...notes]);
    setDraft("");
  }
  return (
    <section className="notes-demo">
      <h1>
        <NotebookPen />
        Notes
      </h1>
      <p>Notes stay in this browser.</p>
      <form onSubmit={add}>
        <textarea
          rows={4}
          aria-label="Note"
          placeholder="Write a note…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button disabled={!draft.trim()}>
          <Plus size={18} />
          Add note
        </button>
      </form>
      {notes.map((note, i) => (
        <article key={i}>
          {note}
          <button
            aria-label="Delete note"
            onClick={() => save(notes.filter((_, index) => index !== i))}
          >
            <Trash2 size={18} />
          </button>
        </article>
      ))}
    </section>
  );
}
