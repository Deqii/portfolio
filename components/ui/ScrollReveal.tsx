"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
} from "react";

function supportsTimeline() {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return false;
  }
  return CSS.supports("animation-timeline: view()");
}

interface ScrollRevealProps {
  as?: ElementType;
  className?: string;
}

export default function ScrollReveal({
  as = "div",
  className,
  children,
  ...rest
}: ScrollRevealProps & ComponentPropsWithoutRef<"div">) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (supportsTimeline()) {
      el.setAttribute("data-rv", "timeline");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("rv-in");
      return;
    }

    el.setAttribute("data-rv", "observer");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("rv-in");
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as ElementType;

  return (
    <Tag
      ref={ref}
      className={["rv", className ?? ""].filter(Boolean).join(" ")}
      {...rest}
    >
      {children}
    </Tag>
  );
}
