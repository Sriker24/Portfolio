"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, FileText } from "lucide-react";

interface ResumeThumbnailProps {
  thumbnailUrl?: string | null;
  width?: number;
  height?: number;
  title: string;
  onPreview: (triggerEl: HTMLButtonElement) => void;
}

/**
 * Renders the actual first-page resume thumbnail preserving original aspect ratio.
 * Keeps a neutral white paper frame in both themes and falls back cleanly to a
 * document icon card if no thumbnail asset is available.
 */
export function ResumeThumbnail({
  thumbnailUrl,
  width = 1191,
  height = 1684,
  title,
  onPreview,
}: ResumeThumbnailProps) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(thumbnailUrl && !hasError);

  return (
    <button
      type="button"
      onClick={(event) => onPreview(event.currentTarget)}
      aria-label={`Preview ${title}`}
      className="group relative mx-auto block w-full max-w-[280px] cursor-pointer overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-2 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:shadow-[var(--shadow-card-hover)]"
    >
      <div
        style={{ aspectRatio: `${width} / ${height}` }}
        className="relative w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white"
      >
        {showImage && thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt="First page preview of P.Sriker's resume"
            fill
            sizes="280px"
            onError={() => setHasError(true)}
            className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--bg-elevated)] p-6 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              PDF Document
            </p>
          </div>
        )}

        {/* Subtle hover preview indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-transparent px-3 pt-8 pb-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/85 px-3 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-xs">
            <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
            Click to preview
          </span>
        </div>
      </div>
    </button>
  );
}
