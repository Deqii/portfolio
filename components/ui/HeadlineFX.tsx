"use client";

import {
  createElement,
  type ComponentPropsWithoutRef,
  type ElementType,
} from "react";

type Fx = "fx1" | "fx2";

interface HeadlineFXProps {
  text: string;
  fx?: Fx;
  as?: ElementType;
  className?: string;
  ariaLabel?: string;
}

export default function HeadlineFX({
  text,
  fx = "fx1",
  as = "h1",
  className,
  ariaLabel,
  ...rest
}: HeadlineFXProps & ComponentPropsWithoutRef<"h1">) {
  const chars = Array.from(text);
  const cls = ["hd", fx, className ?? ""].filter(Boolean).join(" ");

  const spans = chars.map((char, i) => {
    if (char === " ") {
      return <span key={i} className="hw" aria-hidden="true">{"\u00A0"}</span>;
    }
    return (
      <span key={i} className="hw" aria-hidden="true">
        <span className="ch" style={{ ["--i" as string]: i }}>
          {char}
        </span>
      </span>
    );
  });

  return createElement(
    as,
    { className: cls, "aria-label": ariaLabel ?? text, ...rest },
    spans
  );
}
