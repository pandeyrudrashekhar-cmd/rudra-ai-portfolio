import { useState, useRef, useEffect, type ReactNode } from "react";
import { Sparkles, Check, Copy, Mic, Square, ArrowUp } from "lucide-react";
export function CopyButton({
  text,
  label,
}: {
  text: string | (() => string);
  label?: string;
}) {
  const [state, set] = useState("");
  return (
    <button
      className="icon"
      aria-label={label || "Copy to clipboard"}
      title="Copy"
      onClick={async () => {
        const value = typeof text === "function" ? text() : text;
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          window.prompt("Copy this text", value);
        }
        setTimeout(() => set(""), 1700);
      }}
    >
      {label}
      {state ? (
        <>
          <Check size={17} />
          <span role="status">{state}</span>
        </>
      ) : (
        <Copy size={16} />
      )}
    </button>
  );
}
export function Dialog({
  label,
  close,
  children,
  small = false,
}: {
  label: string;
  close: () => void;
  children: ReactNode;
  small?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={small ? "small" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">{children}</div>
    </dialog>
  );
}
type Speech = {
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onend: () => void;
  onerror: () => void;
};
export function Prompt({
  submit,
  busy,
  stop,
  home = false,
}: {
  submit: (value: string) => void;
  busy?: boolean;
  stop?: () => void;
  home?: boolean;
}) {
  const [q, set] = useState(""),
    [listening, listen] = useState(false),
    [error, err] = useState("");
  const w = window as unknown as Record<string, new () => Speech>;
  const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
  const speech = useRef<Speech | null>(null),
    input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => speech.current?.abort(), []);
  function voice() {
    if (listening) {
      speech.current?.stop();
      return;
    }
    err("");
    try {
      const r = (speech.current = new Recognition());
      r.lang = "en-IN";
      r.onresult = (e) => {
        set((q + " " + e.results[0][0].transcript).trim().slice(0, 1500));
        input.current?.focus();
      };
      r.onend = () => listen(false);
      r.onerror = () => {
        listen(false);
        err("Voice unavailable. Check microphone access or type a question.");
      };
      r.start();
      listen(true);
    } catch {
      listen(false);
      err("Voice input unavailable. Try typing.");
    }
  }
  function send() {
    if (busy) return;
    if (!q.trim() && !home) {
      input.current?.focus();
      return;
    }
    speech.current?.abort();
    err("");
    submit(q.trim());
    set("");
  }
  return (
    <div className="promptWrap">
      <div className="prompt">
        {home && <Sparkles className="spark" size={23} />}
        <textarea
          autoFocus={!home}
          ref={input}
          aria-label="Ask about Rudra"
          placeholder={
            listening
              ? "Listening…"
              : home
                ? "Ask my AI anything about me…"
                : "Ask a follow-up…"
          }
          rows={1}
          maxLength={1500}
          value={q}
          onChange={(e) => {
            set(e.target.value);
            err("");
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              send();
            }
          }}
        />
        {Recognition && !busy && (
          <button
            title="Voice input"
            className={"icon " + (listening ? "live" : "")}
            onClick={voice}
            aria-label={listening ? "Stop recording" : "Voice input"}
          >
            <Mic size={19} />
          </button>
        )}
        {busy ? (
          <button className="send" aria-label="Stop generating" onClick={stop}>
            <Square fill="currentColor" size={14} />
          </button>
        ) : (
          <button
            className="send"
            aria-label={home && !q ? "Open chat" : "Send question"}
            onClick={send}
          >
            <ArrowUp size={22} />
          </button>
        )}
      </div>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
