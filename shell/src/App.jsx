import { useEffect, lazy, Suspense, Component, useSyncExternalStore } from "react";
import {
  Layers,
  LayoutGrid,
  MessagesSquare,
  NotebookPen,
  ArrowUpRight,
} from "lucide-react";
import "./style.css";
import { Logger } from "./services/Logger";

const logger = new Logger("shell");
const apps = [
  {
    id: "chat",
    logger: new Logger("chat"),
    title: "Chat",
    icon: MessagesSquare,
    url: window.APP_CONFIG.CHAT_URL,
    description: "Try a local conversation.",
    View: lazy(() => import("chat/App")),
  },
  {
    id: "notes",
    logger: new Logger("notes"),
    title: "Notes",
    icon: NotebookPen,
    url: window.APP_CONFIG.NOTES_URL,
    description: "Capture ideas and quick reminders.",
    View: lazy(() => import("notes/App")),
  },
];
function subscribe(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    logger.error("remote.failed", { page: this.props.app.id });
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        Couldn’t open {this.props.app.title}. Check {this.props.app.url} and{" "}
        <button onClick={() => location.reload()}>reload</button>.
      </p>
    ) : (
      this.props.children
    );
  }
}
export default function App() {
  const route = useSyncExternalStore(subscribe, () => location.hash.slice(1));
  const active = apps.find((a) => a.id === route);
  useEffect(() => {
    logger.info("page.selected", { page: active?.id ?? "home" });
  }, [active]);
  return (
    <div className="portal">
      <header>
        <a className="brand" href="#home">
          <Layers size={29} strokeWidth={2.6} />
          Orbit
        </a>
        <nav>
          {[{ id: "home", title: "Home", icon: LayoutGrid }, ...apps].map(
            ({ id, title, icon: Icon }) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={
                  (active?.id ?? "home") === id ? "page" : undefined
                }
              >
                <Icon size={18} />
                {title}
              </a>
            ),
          )}
        </nav>
        <span className="avatar">KK</span>
      </header>
      <main>
        {active ? (
          <Boundary key={active.id} app={active}>
            <Suspense fallback={<p>Loading {active.title}…</p>}>
              <active.View logger={active.logger} />
            </Suspense>
          </Boundary>
        ) : (
          <section className="launcher">
            <small>WORKSPACE PORTAL</small>
            <h1>Your apps</h1>
            <div className="cards">
              {apps.map(({ id, title, description, url }) => (
                <a key={id} className={"tile " + id} href={"#" + id}>
                  <ArrowUpRight className="arrow" />
                  <img alt="" src={id === "chat" ? chatImage : notesImage} />
                  <h2>{title}</h2>
                  <p>{description}</p>
                  <code>{new URL(url).host}</code>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
import chatImage from "./chat.svg";
import notesImage from "./notes.svg";
