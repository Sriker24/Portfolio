"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ResumeConfig } from "@/types/portfolio";
import { ResumeDownloadButton } from "@/components/resume/ResumeDownloadButton";

interface ResumePreviewModalProps {
  isOpen: boolean;
  resume: ResumeConfig;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, iframe, [tabindex]:not([tabindex="-1"])';

export function ResumePreviewModal({
  isOpen,
  resume,
  onClose,
}: ResumePreviewModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the modal on open
    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      // Focus trap inside modal dialog
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          aria-describedby="resume-modal-subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm sm:p-5"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-[94dvh] w-[96vw] max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl sm:h-[90vh] sm:w-[92vw]"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="resume-modal-title"
                    className="truncate font-heading text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg"
                  >
                    {resume.title}
                  </h2>
                  <p
                    id="resume-modal-subtitle"
                    className="truncate font-mono text-[11px] text-[var(--text-muted)]"
                  >
                    {resume.subtitle}
                    {resume.fileSize ? ` · ${resume.fileSize}` : ""}
                    {resume.updatedAt ? ` · Updated ${resume.updatedAt}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <ResumeDownloadButton
                  fileUrl={resume.fileUrl}
                  fileName={resume.fileName}
                  available={resume.available}
                  label="Download"
                  variant="primary"
                  size="md"
                />

                <a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-subtle)] sm:text-sm"
                >
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[var(--accent-secondary-text)]"
                    aria-hidden="true"
                  />
                  <span>Open in New Tab</span>
                </a>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Neutral Document Viewer Stage (never inverts PDF colors) */}
            <div className="relative flex-1 overflow-y-auto bg-[#E2E8F0] p-2 sm:p-4">
              <div className="mx-auto h-full min-h-[480px] w-full max-w-4xl overflow-hidden rounded-lg border border-slate-300 bg-white shadow-md">
                <iframe
                  src={`${resume.fileUrl}#view=FitH`}
                  title={`${resume.title} PDF viewer`}
                  className="h-full w-full border-0 bg-white"
                />
              </div>
            </div>

            {/* Viewer Compatibility Fallback Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs text-[var(--text-secondary)] sm:px-6">
              <span>
                Having trouble viewing inline on mobile? Open the PDF directly
                or download a copy.
              </span>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--accent-secondary-text)] underline-offset-4 hover:underline"
                >
                  Open PDF
                </a>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <a
                  href={resume.fileUrl}
                  download={resume.fileName}
                  className="font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
                >
                  Download ({resume.fileName})
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
