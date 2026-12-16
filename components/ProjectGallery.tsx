"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ProjectGalleryImage } from "@/lib/data/projects";

interface ProjectGalleryProps {
  images: ProjectGalleryImage[];
  projectName: string;
  locale: "en" | "id";
}

export default function ProjectGallery({
  images,
  projectName,
  locale,
}: ProjectGalleryProps) {
  const t = useTranslations("projects.detail");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const dragState = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const movedRef = useRef(false);

  const isOpen = openIndex !== null;
  const total = images.length;
  const isZoomed = zoom > 1;

  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setDragging(false);
    movedRef.current = false;
  };

  const clampOffset = (x: number, y: number) => {
    const el = viewportRef.current;
    if (!el) return { x, y };
    const maxX = ((zoom - 1) * el.clientWidth) / 2;
    const maxY = ((zoom - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const toggleZoom = () => {
    if (isZoomed) {
      resetZoom();
    } else {
      setZoom(2.5);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    movedRef.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragState.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedRef.current = true;
    setOffset(clampOffset(drag.originX + dx, drag.originY + dy));
  };

  const endDrag = () => {
    if (!dragState.current) return;
    dragState.current = null;
    setDragging(false);
  };

  const handleImageClick = () => {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    toggleZoom();
  };

  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const previousStyles = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
    };
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    closeRef.current?.focus();

    const step = (amount: number) => {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setDragging(false);
      movedRef.current = false;
      setOpenIndex((current) =>
        current === null ? current : (current + amount + total) % total
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenIndex(null);
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousStyles.overflow;
      document.body.style.position = previousStyles.position;
      document.body.style.top = previousStyles.top;
      document.body.style.left = previousStyles.left;
      document.body.style.right = previousStyles.right;
      document.body.style.width = previousStyles.width;
      window.scrollTo(0, scrollY);
      lastFocused.current?.focus?.();
    };
  }, [isOpen, total]);

  if (total === 0) return null;

  const currentIndex = openIndex ?? 0;
  const activeImage = openIndex === null ? null : images[openIndex];

  return (
    <section className="project-gallery" aria-labelledby="project-gallery-title">
      <div className="pg-head">
        <h2 id="project-gallery-title">{t("galleryTitle")}</h2>
        <p>{t("galleryHint")}</p>
      </div>

      <ul className="pg-grid">
        {images.map((image, index) => (
          <li key={image.src}>
            <button
              type="button"
              className="pg-thumb group block w-full cursor-pointer rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              onClick={(event) => {
                lastFocused.current = event.currentTarget;
                resetZoom();
                setOpenIndex(index);
              }}
              aria-label={t("enlarge", { name: image.alt[locale] })}
            >
              <span className="pg-thumb-frame relative block aspect-[16/10] overflow-hidden rounded-lg">
                <Image
                  src={image.src}
                  alt={image.alt[locale]}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {isOpen &&
        activeImage &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${projectName} - ${t("lightboxLabel")}`}
            onClick={() => setOpenIndex(null)}
            className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/80 p-6"
          >
            <div
              ref={dialogRef}
              onClick={(event) => event.stopPropagation()}
              className="relative flex h-[70vh] w-full max-w-4xl cursor-default flex-col items-center justify-center overflow-hidden"
            >
              <div
                ref={viewportRef}
                role="button"
                tabIndex={0}
                aria-label={isZoomed ? t("zoomOut") : t("zoomIn")}
                onClick={handleImageClick}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleZoom();
                  }
                }}
                className="absolute inset-0 touch-none select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{
                  cursor: isZoomed ? (dragging ? "grabbing" : "grab") : "zoom-in",
                }}
              >
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt[locale]}
                  fill
                  sizes="(max-width: 768px) 100vw, 1024px"
                  draggable={false}
                  className="object-contain"
                  style={{
                    transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                    transformOrigin: "center",
                    transition: dragging ? "none" : "transform 200ms ease",
                  }}
                />
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label={t("close")}
                className="absolute right-0 top-0 z-10 cursor-pointer p-2 text-white transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
              >
                <X size={28} />
              </button>

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      resetZoom();
                      setOpenIndex((current) =>
                        current === null
                          ? current
                          : (current - 1 + total) % total
                      );
                    }}
                    aria-label={t("prev")}
                    className="absolute left-0 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    <ChevronLeft size={28} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetZoom();
                      setOpenIndex((current) =>
                        current === null ? current : (current + 1) % total
                      );
                    }}
                    aria-label={t("next")}
                    className="absolute right-0 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    <ChevronRight size={28} />
                  </button>
                </>
              )}

              <p
                aria-live="polite"
                className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 text-sm text-white"
              >
                {t("counter", { current: currentIndex + 1, total })}
              </p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
