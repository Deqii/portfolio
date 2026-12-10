"use client";

import { useRef, type ComponentPropsWithoutRef } from "react";

type TiltCardProps = ComponentPropsWithoutRef<"article">;

export default function TiltCard({
  className,
  children,
  ...rest
}: TiltCardProps) {
  const ref = useRef<HTMLElement>(null);

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.removeAttribute("data-on");
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none)").matches
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--rx", `${((0.5 - y) * 8).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--s", "1.015");
    el.setAttribute("data-on", "1");
  };

  return (
    <article
      ref={ref as React.Ref<HTMLElement>}
      data-tilt=""
      className={["pj", className ?? ""].filter(Boolean).join(" ")}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      {...rest}
    >
      {children}
    </article>
  );
}
