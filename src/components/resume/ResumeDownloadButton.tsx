"use client";

import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeDownloadButtonProps {
  fileUrl: string;
  fileName: string;
  available?: boolean;
  label?: string;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  className?: string;
}

export function ResumeDownloadButton({
  fileUrl,
  fileName,
  available = true,
  label = "Download Resume",
  variant = "primary",
  size = "lg",
  className,
}: ResumeDownloadButtonProps) {
  if (!available || !fileUrl) {
    return null;
  }

  const variantClasses =
    variant === "primary"
      ? "bg-[var(--accent-primary-solid)] text-white border border-transparent hover:bg-[var(--accent-primary-hover)] shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)]"
      : "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]";

  const sizeClasses =
    size === "md"
      ? "min-h-10 px-3.5 py-2 text-xs sm:text-sm"
      : "min-h-12 px-5 py-2.5 text-sm sm:text-[15px]";

  return (
    <a
      href={fileUrl}
      download={fileName}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 hover:-translate-y-0.5",
        variantClasses,
        sizeClasses,
        className
      )}
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
