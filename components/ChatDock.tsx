"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Bot, Send, X } from "lucide-react";

type Role = "bot" | "me";
interface Message {
  role: Role;
  text: string;
}

type AnswerKey =
  | "availability"
  | "contact"
  | "stack"
  | "projects"
  | "experience"
  | "certificates";

export default function ChatDock() {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    t("suggestions.built"),
    t("suggestions.stack"),
    t("suggestions.availability"),
    t("suggestions.contact"),
  ];

  function answer(q: string): string {
    const s = q.toLowerCase();
    const has = (...w: string[]) => w.some((x) => s.includes(x));
    let key: AnswerKey | null = null;
    if (has("open to work", "available", "availability", "hire", "hiring", "freelance", "remote", "kerja", "tersedia"))
      key = "availability";
    else if (has("contact", "email", "reach", "linkedin", "github", "hubung", "kontak"))
      key = "contact";
    else if (has("stack", "skill", "tech", "language", "framework", "tools", "keahlian"))
      key = "stack";
    else if (has("melinjo", "thesis", "skripsi", "accuracy", "classifier", "machine learning", "project", "built", "build", "portfolio", "proyek"))
      key = "projects";
    else if (has("experience", "intern", "background", "education", "study", "university", "graduate", "pengalaman", "kuliah"))
      key = "experience";
    else if (has("certificate", "certification", "course", "sertifikat"))
      key = "certificates";
    return key ? t(`answers.${key}`) : t("fallback");
  }

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: "me", text: trimmed }]);
    setTyping(true);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { role: "bot", text: answer(trimmed) }]);
      setTyping(false);
    }, 450);
  }

  function sendFrom() {
    ask(input);
    setInput("");
  }

  function openChat() {
    setOut(false);
    setOpen(true);
  }

  function close() {
    setOut(true);
    window.setTimeout(() => {
      setOpen(false);
      setOut(false);
    }, 200);
  }

  if (!open) {
    return (
      <div className="dock">
        <div className="dock-in">
          <button className="chat-btn" type="button" onClick={openChat}>
            <Bot size={20} />
            {t("openButton")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dock">
      <div className="dock-in">
        <section
          className={out ? "chat out" : "chat fresh"}
          role="dialog"
          aria-label={t("assistantAria")}
        >
          <div className="chat-h">
            <div className="chat-av" aria-hidden="true">
              <Bot size={22} />
            </div>
            <div className="chat-t">
              <b>{t("title")}</b>
              <span>{t("subtitle")}</span>
            </div>
            <button
              type="button"
              aria-label={t("close")}
              className="icon-btn"
              onClick={close}
            >
              <X size={18} />
            </button>
          </div>

          <div className="msgs" aria-live="polite" ref={scrollRef}>
            {typing ? <div className="msg bot">{t("typing")}</div> : null}
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.text}
              </div>
            ))}
            <div className="msg bot">{t("greeting")}</div>
          </div>

          <div className="sugg">
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>

          <div className="chat-f">
            <input
              type="text"
              aria-label={t("messageAria")}
              placeholder={t("inputPlaceholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  sendFrom();
                }
              }}
            />
            <button
              type="button"
              className="send"
              aria-label={t("send")}
              onClick={sendFrom}
            >
              <Send size={18} />
            </button>
          </div>

          <p className="chat-note">{t("note")}</p>
        </section>
      </div>
    </div>
  );
}
