"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Mail, Copy, Check } from "lucide-react";
import Button from "@/components/ui/Button";

interface ContactActionsProps {
  email: string;
  sendLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyAriaLabel: string;
}

export default function ContactActions({
  email,
  sendLabel,
  copyLabel,
  copiedLabel,
  copyAriaLabel,
}: ContactActionsProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mailto = `mailto:${email}`;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(() => {
    const done = () => {
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    };

    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) done();
      } catch {
        /* clipboard unavailable — leave state unchanged */
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(done, fallback);
    } else {
      fallback();
    }
  }, [email]);

  return (
    <div className="mail-row">
      <a className="mail-big" href={mailto}>
        {email}
      </a>
      <Button href={mailto} variant="line">
        <Mail size={16} className="ic" />
        {sendLabel}
      </Button>
      <button
        type="button"
        className={copied ? "btn btn-line cp done" : "btn btn-line cp"}
        onClick={copy}
        aria-label={copyAriaLabel}
      >
        <span className="cp-ic" aria-hidden="true">
          <Copy className="ic cpy" size={16} />
          <Check className="ic chk" size={16} />
        </span>
        <span className="cp-t">{copied ? copiedLabel : copyLabel}</span>
      </button>
      <span className="sr" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </div>
  );
}
