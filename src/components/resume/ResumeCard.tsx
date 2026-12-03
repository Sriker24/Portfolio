"use client";

import { Eye, FileText } from "lucide-react";
import type { ResumeConfig } from "@/types/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ResumeDownloadButton } from "@/components/resume/ResumeDownloadButton";
import { ResumeThumbnail } from "@/components/resume/ResumeThumbnail";

interface ResumeCardProps {
  resume: ResumeConfig;
  onPreview: (triggerEl?: HTMLElement | null) => void;
}

export function ResumeCard({ resume, onPreview }: ResumeCardProps) {
  const hasMetadata = Boolean(resume.updatedAt || resume.fileSize);

  return (
    <Reveal delay={0.06} className="flex h-full">
      <Card interactive className="flex w-full flex-col justify-between p-6 sm:p-7">
        <div>
          {/* Card Header */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-mono text-xs tracking-wider text-[var(--text-muted)] uppercase">
              RESUME // PDF
            </span>
          </div>

          <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            My Resume
          </h3>

          {/* Actual First-Page Thumbnail */}
          <div className="mt-5">
            <ResumeThumbnail
              thumbnailUrl={resume.thumbnailUrl}
              width={resume.thumbnailWidth}
              height={resume.thumbnailHeight}
              title={resume.title}
              onPreview={(el) => onPreview(el)}
            />
          </div>

          {/* Accurate Optional Metadata */}
          {hasMetadata && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
              {resume.updatedAt && <span>Updated {resume.updatedAt}</span>}
              {resume.updatedAt && resume.fileSize && (
                <span aria-hidden="true">·</span>
              )}
              {resume.fileSize && <span>{resume.fileSize}</span>}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5 sm:flex-row lg:flex-col xl:flex-row">
          <ResumeDownloadButton
            fileUrl={resume.fileUrl}
            fileName={resume.fileName}
            available={resume.available}
            label="Download Resume"
            variant="primary"
            size="lg"
            className="w-full"
          />

          <Button
            variant="secondary"
            size="lg"
            onClick={(event) => onPreview(event.currentTarget)}
            className="w-full"
          >
            <Eye
              className="h-4 w-4 text-[var(--accent-secondary-text)]"
              aria-hidden="true"
            />
            <span>Preview Resume</span>
          </Button>
        </div>
      </Card>
    </Reveal>
  );
}
