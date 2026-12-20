import { useState, useEffect, useRef } from "react";
import { ChatReply } from "./ChatReply";
import { displayMarkdown, replyText } from "./chatFormat";
import {
  ArrowRight,
  Mail,
  Layers,
  FileText,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  X,
  Square,
  Plus,
  Minus,
} from "lucide-react";
import { Dialog, CopyButton, Prompt } from "./Shared";
import { answer, matchSkills, type Message } from "./knowledge";
import { readStream, payload } from "./stream";
import { RoleSelector, viewer } from "./Recruiter";
import {
  identifyRole,
  rolePrompt,
  roleRequirements,
  mailFor,
  type Role,
} from "./knowledge";
import { Art } from "./Art";
import profile from "../../backend/profile.json" with { type: "json" };

const endpoint = import.meta.env.VITE_API_URL?.trim().replace(/\/$/, "");
const suggestions = [
  "Which roles fit Rudra?",
  "Why hire Rudra?",
  "Explain CareerPilot AI",
  "Achievements",
  "Interview questions",
];
function load(): Message[] {
  try {
    const values = JSON.parse(sessionStorage.getItem("chat") || "[]");
    if (
      Array.isArray(values) &&
      values.every(
        (v) =>
          ["assistant", "user"].includes(v.role) &&
          typeof v.content === "string",
      )
    )
      return values.slice(-40);
  } catch {}
  return [];
}

function Evidence({ project }: { project: (typeof profile.projects)[number] }) {
  return (
    <div className="proof">
      <Art id={project.id} />
      <strong>{project.name}</strong>
      <a href={project.github} target="_blank" rel="noreferrer">
        GitHub <ArrowUpRight size={13} />
      </a>
      {project.live && (
        <a href={project.live} target="_blank" rel="noreferrer">
          Demo <ArrowUpRight size={13} />
        </a>
      )}
    </div>
  );
}

function Matcher({ initial }: { initial?: Role }) {
  const [role, choose] = useState<Role | undefined>(initial);
  const [jd, input] = useState(initial ? roleRequirements(initial) : "");
  const [example, mark] = useState(!!initial);
  const [report, show] = useState<ReturnType<typeof matchSkills> | null>(
    initial ? matchSkills(roleRequirements(initial)) : null,
  );
  const strongest = profile.projects
    .map((project) => ({
      project,
      skills:
        report?.matched
          .filter((skill) => skill.evidence.includes(project.name))
          .map((s) => s.name) ?? [],
    }))
    .sort((a, b) => b.skills.length - a.skills.length)[0];
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [report]);
  return (
    <div className="matcher scroll" ref={panel}>
      {!report ? (
        <>
          <h3>How does the role fit?</h3>
          <p>
            Paste a job description to check which technical skills appear in
            Rudra’s profile and which projects demonstrate them.
          </p>
          <label htmlFor="preset">
            Start with an example or paste your own requirements
          </label>
          <select
            id="preset"
            value={example ? role?.id || "" : ""}
            onChange={(e) => {
              const value = profile.roles.find((r) => r.id === e.target.value);
              choose(value);
              mark(!!value);
              input(value ? roleRequirements(value) : "");
            }}
          >
            <option value="">Custom job description</option>
            {profile.roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <label htmlFor="jd">Job description or skill list</label>
          <textarea
            id="jd"
            maxLength={16000}
            value={jd}
            onChange={(e) => {
              input(e.target.value);
              mark(false);
              choose(identifyRole(e.target.value) || role);
            }}
            placeholder="For example, we’re looking for a backend developer with Python, FastAPI, PostgreSQL and AWS…"
          />
          <div className="row">
            <button
              className="text"
              onClick={() => {
                mark(true);
                choose(undefined);
                input(
                  "Backend developer with Python, FastAPI, PostgreSQL, REST APIs, AWS and Redis.",
                );
              }}
            >
              Try an example
            </button>
            <small>{jd.length} / 16000</small>
          </div>
          <button
            disabled={!jd.trim()}
            className="primary"
            onClick={() => show(matchSkills(jd))}
          >
            Compare skills <ArrowRight size={17} />
          </button>
          <p className="fine">
            Processed in this tab only. The description is never uploaded or
            saved.
          </p>
        </>
      ) : (
        <>
          <div className="row">
            <h3>Skill coverage</h3>
            <button className="text" onClick={() => show(null)}>
              Edit description
            </button>
          </div>
          <div className="matchHeading">
            <span>
              {example ? "Example requirements" : "Your requirements"}
              {role ? " · " + role.title : ""}
            </span>
            <a href={mailFor(role)}>
              <Mail size={16} />
              Contact Rudra
            </a>
          </div>
          {report.score === null ? (
            <p>
              No recognised technical skills. Try adding specific terms like
              React, Python or AWS.
            </p>
          ) : (
            <>
              <div className="score">
                <div
                  style={{
                    background:
                      "conic-gradient(#428bff " +
                      report.score +
                      "%, var(--border) 0)",
                  }}
                >
                  <strong>{report.score}%</strong>
                </div>
                <div>
                  <strong>
                    {report.matched.length} of {report.rows.length} recognised
                    skills
                  </strong>
                  <p>
                    {report.matched.filter((r) => r.evidence.length).length}{" "}
                    tied to projects · {report.missing.length} unverified
                  </p>
                </div>
              </div>
              {report.matched.map((r) => (
                <div className="evidence" key={r.name}>
                  <Check size={17} />
                  <strong>{r.name}</strong>
                  <p>
                    {r.domain
                      ? "Self-reported knowledge"
                      : r.evidence.join(" · ") || "Skills list only"}
                  </p>
                </div>
              ))}
              {report.missing.map((r) => (
                <div className="evidence absent" key={r.name}>
                  <Minus size={17} />
                  <strong>{r.name}</strong>
                  <p>No profile evidence</p>
                </div>
              ))}
              <p className="fine">
                Each recognised skill or self-reported domain counts once. This
                check can miss synonyms, negation and skills outside its
                dictionary. It ignores seniority and weighting. A missing
                keyword means there’s no evidence here, not that Rudra lacks the
                skill.
              </p>
              {strongest.skills.length > 0 && (
                <>
                  <h4>Project to explore</h4>
                  <Evidence project={strongest.project} />
                  <p>
                    {strongest.project.intro} It covers{" "}
                    {strongest.skills.join(", ")}.
                  </p>
                </>
              )}
              <h4>Questions for the interview</h4>
              {profile.projects
                .filter((p) =>
                  report.matched.some((r) => r.evidence.includes(p.name)),
                )
                .slice(0, 2)
                .map((p) => (
                  <p key={p.id}>{p.interview}</p>
                ))}
              <p>
                {report.missing.length
                  ? "What experience, if any, do you have with " +
                    report.missing
                      .slice(0, 3)
                      .map((r) => r.name)
                      .join(", ") +
                    "?"
                  : "Which project best reflects the engineering work in this role, and what would you change today?"}
              </p>
            </>
          )}
          <button
            className="text"
            onClick={() => {
              input("");
              mark(false);
              choose(undefined);
              show(null);
            }}
          >
            <Plus size={16} />
            New comparison
          </button>
        </>
      )}
    </div>
  );
}

type Tab = "chat" | "match" | "roles";
export function Assistant({
  initial,
  close,
}: {
  initial: { tab: Tab; q: string; role?: Role };
  close: (has: boolean) => void;
}) {
  const [tab, mode] = useState(initial.tab);
  const [selection, select] = useState<Role | undefined>(initial.role);
  const [preset, updatePreset] = useState({ role: initial.role, n: 0 });
  function compare(r: Role) {
    stopVoice();
    mode("match");
    select(r);
    updatePreset((prev) => ({ role: r, n: prev.n + 1 }));
  }
  function chooseRole(r: Role) {
    stopVoice();
    select(r);
    autoScroll.current = true;
    mode("chat");
    void send(rolePrompt(r));
  }
  const [messages, set] = useState<Message[]>(load),
    [busy, wait] = useState(false);
  const [speaking, speak] = useState(-1),
    [notice, status] = useState("");
  const box = useRef<HTMLDivElement>(null),
    lastQuestion = useRef<HTMLDivElement>(null),
    task = useRef<AbortController | null>(null),
    autoScroll = useRef(true);
  const stopVoice = () => {
    window.speechSynthesis?.cancel();
    speak(-1);
  };
  const responseText = (i: number, withLinks: boolean) => {
    const body = box.current?.querySelector<HTMLElement>(
      `[data-reply="${i}"] .replyBody`,
    );
    return body ? replyText(body, withLinks) : "";
  };
  const read = (i: number) => {
    stopVoice();
    if (speaking === i) return;
    const s = responseText(i, false);
    const phrase = new SpeechSynthesisUtterance(s);
    phrase.lang = /[\u0900-\u097F]/.test(s) ? "hi-IN" : "en-IN";
    phrase.onend = phrase.onerror = () => speak(-1);
    speak(i);
    speechSynthesis.speak(phrase);
  };
  async function send(question: string, base = messages) {
    if (!question || task.current) return;
    stopVoice();
    status("");
    if (identifyRole(question)) select(identifyRole(question));
    const controller = new AbortController();
    task.current = controller;
    const next: Message[] = [
      ...base.slice(-38),
      { role: "user", content: question },
    ];
    function update(content: string, source?: Message["source"]) {
      set([...next, { role: "assistant", content, source }]);
    }
    wait(true);
    autoScroll.current = true;
    update("");
    let partial = "",
      timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 30000);
    try {
      if (!endpoint) throw Error("Local");
      const res = await fetch(endpoint + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload(question, base)),
        signal: controller.signal,
      });
      const full = await readStream(res, (s) => {
        partial = s;
        update(s);
      });
      update(full, "Groq");
    } catch {
      if (controller.signal.aborted && !timedOut) {
        update(
          displayMarkdown(partial, true) || "Response stopped.",
          "Stopped",
        );
        return;
      }
      if (endpoint)
        status("Live AI unavailable. Showing a local profile answer.");
      update(answer(question, base), "Profile");
    } finally {
      clearTimeout(timer);
      task.current = null;
      wait(false);
    }
  }
  useEffect(() => {
    if (initial.q) void send(initial.q);
    return () => {
      task.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    if (!busy)
      try {
        if (messages.length)
          sessionStorage.setItem("chat", JSON.stringify(messages));
        else sessionStorage.removeItem("chat");
      } catch {}
    // Keep the start of a long reply in view, even when cards and shortcuts
    // appear after streaming. A visitor can still scroll through it freely.
    const panel = box.current;
    if (autoScroll.current && panel && tab === "chat") {
      const question = lastQuestion.current;
      const top = question
        ? question.getBoundingClientRect().top -
          panel.getBoundingClientRect().top +
          panel.scrollTop -
          16
        : 0;
      panel.scrollTop = Math.min(panel.scrollHeight, Math.max(0, top));
    }
  }, [messages, busy, tab]);
  const dismiss = () => close(messages.length > (busy ? 2 : 0));
  const last = messages.at(-1);
  return (
    <Dialog label="Rudra AI" close={dismiss}>
      <div className="chatTop row">
        <div>
          <Sparkles size={21} />
          Rudra AI
        </div>
        <div>
          {tab === "chat" && messages.length > 0 && (
            <>
              <button
                className="icon"
                title="Print or save PDF"
                aria-label="Print or save PDF"
                disabled={busy}
                onClick={() => window.print()}
              >
                <Printer size={17} />
              </button>
              <button
                className="icon"
                title="Clear chat"
                aria-label="Clear chat"
                disabled={busy}
                onClick={() => {
                  stopVoice();
                  set([]);
                  select(undefined);
                  status("");
                }}
              >
                <Trash2 size={17} />
              </button>
            </>
          )}
          <button
            className="icon"
            aria-label="Close assistant"
            onClick={dismiss}
          >
            <X size={20} />
          </button>
        </div>
      </div>
      <div className="tabs">
        {(["chat", "roles", "match"] as const).map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              mode(t);
              stopVoice();
              autoScroll.current = true;
            }}
          >
            {t === "chat" ? (
              <>
                <Sparkles size={16} />
                Chat
              </>
            ) : t === "roles" ? (
              <>
                <Layers size={16} />
                Roles
              </>
            ) : (
              <>
                <BriefcaseBusiness size={16} />
                Match a job
              </>
            )}
          </button>
        ))}
      </div>
      <div hidden={tab !== "match"} className="tabBody">
        <Matcher key={preset.n} initial={preset.role} />
      </div>
      {tab === "roles" && (
        <div className="chatRoles scroll">
          <h3>Which role are you hiring for?</h3>
          <p>
            Choose a role to see relevant projects, match requirements or ask a
            follow-up question.
          </p>
          <RoleSelector selected={selection} choose={select} />
          {selection && (
            <div className="chatRoleInfo" aria-live="polite">
              <h4>{selection.title}</h4>
              <p>{selection.evidence}</p>
              <div className="roleactions">
                <button className="primary" onClick={() => compare(selection)}>
                  Match skills <ArrowRight size={15} />
                </button>
                <button disabled={busy} onClick={() => chooseRole(selection)}>
                  <Sparkles size={16} />
                  Ask in chat
                </button>
                <a href={mailFor(selection)}>
                  <Mail size={16} />
                  Contact Rudra
                </a>
              </div>
            </div>
          )}
        </div>
      )}
      <div hidden={tab !== "chat"} className="tabBody">
        <div
          className="scroll conversation"
          ref={box}
          onScroll={(e) => {
            const el = e.currentTarget;
            autoScroll.current =
              el.scrollHeight - el.clientHeight - el.scrollTop < 90;
          }}
        >
          {!messages.length && (
            <div className="empty">
              <Sparkles />
              <h3>What would you like to know?</h3>
              <p>Ask about Rudra’s projects, skills or education.</p>
            </div>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div
                className="bubble"
                key={i}
                ref={i === messages.length - 2 ? lastQuestion : undefined}
              >
                {m.content}
              </div>
            ) : (
              <div className="response" data-reply={i} key={i}>
                <div className="byline">
                  <Sparkles size={16} />
                  Rudra AI{" "}
                  <small>
                    {m.source === "Profile" ? "Local profile" : m.source}
                  </small>
                </div>
                <ChatReply
                  content={m.content}
                  streaming={busy && i === messages.length - 1}
                />
                {m.source &&
                  m.source !== "Stopped" &&
                  profile.projects
                    .filter(
                      (p) =>
                        m.content.includes(p.name) &&
                        !m.content.includes(p.github),
                    )
                    .map((p) => <Evidence key={p.id} project={p} />)}
                {m.source && (
                  <div className="actions">
                    <CopyButton text={() => responseText(i, true)} />
                    {"speechSynthesis" in window && (
                      <button
                        className="icon"
                        aria-label={
                          speaking === i ? "Stop reading" : "Read aloud"
                        }
                        onClick={() => read(i)}
                      >
                        {speaking === i ? (
                          <Square size={15} />
                        ) : (
                          <Volume2 size={17} />
                        )}
                      </button>
                    )}
                    {i === messages.length - 1 && !busy && (
                      <button
                        className="icon"
                        title="Retry"
                        aria-label="Retry"
                        onClick={() =>
                          void send(
                            messages[i - 1].content,
                            messages.slice(0, i - 1),
                          )
                        }
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ),
          )}
          {!busy && (
            <div className="chatShortcuts">
              {selection ? (
                <button onClick={() => compare(selection)}>
                  <BriefcaseBusiness size={15} />
                  Match {selection.title} skills
                </button>
              ) : (
                <button onClick={() => mode("roles")}>
                  <Layers size={15} />
                  Explore all six roles
                </button>
              )}
              <a href={viewer} target="_blank" rel="noopener">
                <FileText size={15} />
                Résumé.pdf
              </a>
              <a href={mailFor(selection)}>
                <Mail size={15} />
                Contact Rudra
              </a>
            </div>
          )}
          {!busy && (
            <div className="chips">
              {suggestions
                .filter((q) => q !== messages.at(-2)?.content)
                .map((q) => (
                  <button key={q} onClick={() => void send(q)}>
                    {q}
                  </button>
                ))}
            </div>
          )}
        </div>
        <div className="compose">
          <Prompt
            submit={(q) => void send(q)}
            busy={busy}
            stop={() => task.current?.abort()}
          />
          <div className="fine" aria-live="polite">
            {notice ||
              (!endpoint
                ? "Local profile mode · Answers use profile keywords."
                : last?.source === "Groq"
                  ? "AI can make mistakes. Verify details in the résumé."
                  : "Chat uses Groq. Avoid sharing private information.")}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
