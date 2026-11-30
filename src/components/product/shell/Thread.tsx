import { useEffect, useState, type FormEvent } from "react";
import { useElapsed } from "../../../motion/hooks";
import { cannedReplies, fallbackReply, suggestions } from "../data";
import { Icon } from "../ui";

type Script = { role: "user" | "ai"; text: string; at: number; tools?: string[] };

const TOOL_MS = 700;
const CHAR_MS = 16;

const script: Script[] = [
  {
    role: "user",
    at: 300,
    text: "Will I be okay on attendance in Computer Networks?",
  },
  {
    role: "ai",
    at: 1600,
    tools: ["Reading attendance records", "Checking the next 3 weeks", "Applying the 75% policy"],
    text: "You're at 81% in Computer Networks. You can miss 2 more lectures this month and stay above 75%. I set a reminder for Thursday's 10:00 lecture.",
  },
  {
    role: "user",
    at: 9000,
    text: "Plan my week around the DBMS lab deadline.",
  },
  {
    role: "ai",
    at: 10200,
    tools: ["Reading deadlines", "Finding free blocks"],
    text: "Blocked two focus sessions: Tue 16:00–18:00 and Wed 14:00–16:00. The lab report is due Thu 17:00 — I'll nudge you Wednesday evening.",
  },
];

const last = script[script.length - 1];
const LOOP_MS =
  last.at + (last.tools?.length ?? 0) * TOOL_MS + 200 + last.text.length * CHAR_MS + 4500;

function AiMessage({
  tools = [],
  text,
  instant,
}: {
  tools?: string[];
  text: string;
  instant?: boolean;
}) {
  const toolsEnd = tools.length * TOOL_MS + 200;
  const ms = useElapsed(!instant, toolsEnd + text.length * CHAR_MS + 120, 80);
  const t = instant ? Number.POSITIVE_INFINITY : ms;
  const n = Math.max(0, Math.min(text.length, Math.floor((t - toolsEnd) / CHAR_MS)));
  return (
    <div className="msg msg-ai">
      <span className="msg-avatar" aria-hidden>
        <Icon name="sparkles" size={13} />
      </span>
      <div className="msg-bubble">
        {tools.length > 0 ? (
          <ul className="tools">
            {tools.map((tool, i) =>
              t >= i * TOOL_MS ? (
                <li key={tool} className={t >= (i + 1) * TOOL_MS ? "is-done" : ""}>
                  {t >= (i + 1) * TOOL_MS ? <Icon name="check" size={11} /> : <span className="mini-spin" />}
                  {tool}
                </li>
              ) : null,
            )}
          </ul>
        ) : null}
        {t >= toolsEnd ? (
          <p>
            {text.slice(0, n)}
            {n < text.length ? <span className="caret" aria-hidden /> : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function UserMessage({ text }: { text: string }) {
  return (
    <div className="msg msg-user">
      <div className="msg-bubble">{text}</div>
    </div>
  );
}

function Playback({ instant, onEnd }: { instant: boolean; onEnd: () => void }) {
  const ms = useElapsed(!instant, LOOP_MS, 100);
  const t = instant ? Number.POSITIVE_INFINITY : ms;
  useEffect(() => {
    if (!instant && ms >= LOOP_MS) onEnd();
  }, [instant, ms, onEnd]);
  return (
    <>
      {script.map((m, i) =>
        t >= m.at ? (
          m.role === "user" ? (
            <UserMessage key={i} text={m.text} />
          ) : (
            <AiMessage key={i} tools={m.tools} text={m.text} instant={instant} />
          )
        ) : null,
      )}
    </>
  );
}

type Turn = { id: number; q: string; tools: string[]; a: string };

/** Scripted assistant conversation that loops, and answers real input too. */
export function AssistantThread({ large = false }: { large?: boolean }) {
  const [cycle, setCycle] = useState(0);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");

  function ask(q: string) {
    const text = q.trim();
    if (!text) return;
    const hit = cannedReplies.find((r) => r.match.test(text)) ?? fallbackReply;
    setTurns((t) => [...t.slice(-3), { id: Date.now(), q: text, tools: hit.tools, a: hit.text }]);
    setInput("");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <div className={`thread${large ? " thread-lg" : ""}`}>
      <div className="thread-body">
        <Playback
          key={cycle}
          instant={turns.length > 0}
          onEnd={() => setCycle((c) => c + 1)}
        />
        {turns.map((t) => (
          <div key={t.id} className="thread-turn">
            <UserMessage text={t.q} />
            <AiMessage tools={t.tools} text={t.a} />
          </div>
        ))}
      </div>
      <div className="thread-suggest">
        {suggestions.map((s) => (
          <button key={s} type="button" className="chip" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form className="thread-input" onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about attendance, deadlines, documents…"
          aria-label="Ask Portal AI"
        />
        <button type="submit" className="send" aria-label="Send" disabled={!input.trim()}>
          <Icon name="send" size={15} />
        </button>
      </form>
    </div>
  );
}