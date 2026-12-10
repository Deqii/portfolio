"use client";

import {
  createElement,
  useEffect,
  useId,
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
  swell?: boolean;
}

export default function HeadlineFX({
  text,
  fx = "fx1",
  as = "h1",
  className,
  ariaLabel,
  swell = false,
  ...rest
}: HeadlineFXProps & ComponentPropsWithoutRef<"h1">) {
  const uid = useId();
  const chars = Array.from(text);
  const cls = ["hd", fx, swell ? "swell" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (!swell) return;
    const root = document.querySelector<HTMLElement>(`[data-hd="${uid}"]`);
    if (!root) return;
    if (
      window.matchMedia("(hover: none)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let raf = 0;
    let tx: number | null = null;
    let ty: number | null = null;
    let state: {
      chars: HTMLElement[];
      k: number[];
      centers: { x: number; y: number }[];
      sigma: number;
    } | null = null;

    const measure = () => {
      const els = Array.from(root.querySelectorAll<HTMLElement>(".ch"));
      const fs = parseFloat(getComputedStyle(root).fontSize) || 100;
      state = {
        chars: els,
        k: els.map(() => 0),
        centers: els.map((c) => ({
          x: c.offsetLeft + c.offsetWidth / 2,
          y: c.offsetTop + c.offsetHeight / 2,
        })),
        sigma: fs * 0.5,
      };
    };

    const frame = () => {
      if (!state) return;
      let moving = false;
      state.chars.forEach((c, i) => {
        let target = 0;
        if (tx !== null && ty !== null) {
          const dx = tx - state!.centers[i].x;
          const dy = (ty - state!.centers[i].y) * 0.5;
          target = Math.exp(
            -(dx * dx + dy * dy) / (2 * state!.sigma * state!.sigma)
          );
        }
        state!.k[i] += (target - state!.k[i]) * 0.2;
        if (Math.abs(target - state!.k[i]) > 0.003) moving = true;
        else state!.k[i] = target;
        c.style.setProperty("--k", state!.k[i].toFixed(3));
      });
      raf = moving ? requestAnimationFrame(frame) : 0;
    };

    const onEnter = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!state) measure();
      const r = root.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => {
      tx = null;
      ty = null;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    return () => {
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [swell, uid]);

  const spans = chars.map((char, i) => {
    if (char === " ") {
      return (
        <span key={i} className="hw" aria-hidden="true">
          {"\u00A0"}
        </span>
      );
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
    {
      "data-hd": swell ? uid : undefined,
      className: cls,
      "aria-label": ariaLabel ?? text,
      ...rest,
    },
    spans
  );
}
