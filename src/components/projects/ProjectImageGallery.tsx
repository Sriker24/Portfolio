"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ProjectScreenshot } from "@/types/portfolio";

interface ProjectImageGalleryProps {
  screenshots?: ProjectScreenshot[];
  projectTitle: string;
}

export function ProjectImageGallery({
  screenshots,
  projectTitle,
}: ProjectImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const items = screenshots ?? [];
  const total = items.length;

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + total) % total
    );
  }, [total]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % total));
  }, [total]);

  useEffect(() => {
    if (activeIndex === null) return;

    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft" && total > 1) {
        event.preventDefault();
        showPrevious();
      } else if (event.key === "ArrowRight" && total > 1) {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrevious, total]);

  if (total === 0) {
    return null;
  }

  const activeScreenshot =
    activeIndex !== null ? items[activeIndex] ?? null : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((shot, index) => {
          const isBroken = Boolean(failedImages[index]);

          return (
            <figure
              key={`${shot.src}-${index}`}
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-[var(--shadow-card)]"
            >
              <button
                type="button"
                onClick={(event) => {
                  lastTriggerRef.current = event.currentTarget;
                  setActiveIndex(index);
                }}
                aria-label={`Open screenshot ${index + 1} of ${total}: ${shot.alt}`}
                className="relative block aspect-video w-full cursor-pointer overflow-hidden bg-[var(--bg-primary)] text-left"
              >
                {!isBroken ? (
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                    unoptimized={shot.src.startsWith("http")}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [index]: true }))
                    }
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="bg-architectural-dots flex h-full w-full items-center justify-center p-4 text-center font-mono text-xs text-[var(--text-muted)]">
                    Screenshot unavailable
                  </div>
                )}

                <span
                  aria-hidden="true"
                  className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-glass)] text-[var(--text-primary)] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>

              {shot.caption && (
                <figcaption className="border-t border-[var(--border-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {shot.caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>

      {/* Accessible Screenshot Lightbox */}
      <AnimatePresence>
        {activeScreenshot && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
            >
              {/* Dialog Header */}
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p
                    id="lightbox-title"
                    className="truncate font-heading text-sm font-semibold text-[var(--text-primary)]"
                  >
                    {projectTitle} — Screenshot {activeIndex + 1} of {total}
                  </p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {activeScreenshot.caption || activeScreenshot.alt}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close screenshot preview"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Image Viewport */}
              <div className="relative aspect-video w-full bg-[var(--bg-primary)]">
                {!failedImages[activeIndex] ? (
                  <Image
                    src={activeScreenshot.src}
                    alt={activeScreenshot.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 896px"
                    unoptimized={activeScreenshot.src.startsWith("http")}
                    className="object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[var(--text-muted)]">
                    Screenshot unavailable
                  </div>
                )}
              </div>

              {/* Navigation Controls */}
              {total > 1 && (
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Previous screenshot"
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-accent)]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {activeIndex + 1} / {total}
                  </span>

                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next screenshot"
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-accent)]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
