"use client";

import { resumeSectionConfig } from "@/config/resume";
import { getTimelineEntries, isResumeAvailable } from "@/lib/resume";
import type { ResumeConfig, TimelineEntry } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CareerTimeline } from "@/components/resume/CareerTimeline";
import { ResumeCard } from "@/components/resume/ResumeCard";
import { ResumeEmptyState } from "@/components/resume/ResumeEmptyState";
import { useResumePreview } from "@/components/resume/ResumePreviewContext";

interface ResumeSectionProps {
  /** Optional override for testing missing-resume and custom timeline states. */
  resumeOverride?: ResumeConfig;
  timelineOverride?: TimelineEntry[];
}

export function ResumeSection({
  resumeOverride,
  timelineOverride,
}: ResumeSectionProps) {
  const { resume: contextResume, openPreview } = useResumePreview();
  const resume = resumeOverride ?? contextResume;
  const available = isResumeAvailable(resume);
  const entries = getTimelineEntries(timelineOverride);

  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={resumeSectionConfig.eyebrow}
          heading={resumeSectionConfig.heading}
          subtitle={resumeSectionConfig.subtitle}
          headingId="resume-heading"
          className="mb-10 sm:mb-12"
        />

        {/* 40% / 60% Responsive Two-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            {available ? (
              <ResumeCard resume={resume} onPreview={openPreview} />
            ) : (
              <ResumeEmptyState />
            )}
          </div>

          <div className="lg:col-span-7">
            <CareerTimeline entries={entries} />
          </div>
        </div>
      </div>
    </section>
  );
}
