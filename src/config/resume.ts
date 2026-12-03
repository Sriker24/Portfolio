import type { ResumeConfig, ResumeSectionConfig } from "@/types/portfolio";

export const resumeSectionConfig: ResumeSectionConfig = {
  eyebrow: "04 / RESUME & JOURNEY",
  heading: "Building my future.",
  subtitle: "My academic journey, technical growth and professional aspirations.",
  unavailableHeading: "Resume coming soon.",
  unavailableDescription:
    "My resume will be available here once it is ready to share.",
};

/**
 * Centralized resume configuration.
 *
 * File verified at `public/resume/P-Sriker-Resume.pdf` (118,209 bytes, 1 page,
 * last modified 2026-04-14). Replace the PDF and regenerate or clear
 * `thumbnailUrl` to update the public resume without changing UI components.
 */
export const resumeConfig: ResumeConfig = {
  id: "p-sriker-resume",
  title: "P.Sriker — Resume",
  subtitle: "PDF Preview",
  fileUrl: "/resume/P-Sriker-Resume.pdf",
  fileName: "P-Sriker-Resume.pdf",
  thumbnailUrl: "/resume/resume-thumbnail.png",
  thumbnailWidth: 1191,
  thumbnailHeight: 1684,
  updatedAt: "Apr 14, 2026",
  fileSize: "115 KB",
  pageCount: 1,
  available: true,
};
