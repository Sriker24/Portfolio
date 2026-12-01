"use client";

import { useState } from "react";
import Image from "next/image";
import { Layers3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectCoverImageProps {
  src?: string;
  alt?: string;
  title: string;
  category: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * Renders a 16:9 project cover image using Next.js `<Image>` when available,
 * and falls back cleanly to a neutral architectural blueprint graphic when
 * no image is configured or loading fails.
 */
export function ProjectCoverImage({
  src,
  alt,
  title,
  category,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px",
  priority = false,
  className,
  imageClassName,
}: ProjectCoverImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim();
  const showImage = Boolean(trimmedSrc) && failedSrc !== trimmedSrc;

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden bg-[var(--bg-primary)]",
        className
      )}
    >
      {showImage && trimmedSrc ? (
        <Image
          src={trimmedSrc}
          alt={alt?.trim() || `${title} preview`}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={trimmedSrc.startsWith("http")}
          onError={() => setFailedSrc(trimmedSrc)}
          className={cn(
            "object-cover transition-transform duration-500 ease-out",
            imageClassName
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className="bg-architectural-dots relative flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
        >
          {/* Subtle neutral geometric lattice */}
          <div className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-[var(--border-subtle)]" />
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-secondary-text)] shadow-xs">
            <Layers3 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
              {category}
            </p>
            <p className="line-clamp-1 max-w-[240px] font-heading text-sm font-medium text-[var(--text-secondary)]">
              {title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
