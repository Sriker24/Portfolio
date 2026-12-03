import { portfolioConfig } from "@/config/portfolio";
import type { TimelineEntry } from "@/types/portfolio";

/**
 * Centralized career & academic timeline configuration.
 *
 * Reuses confirmed education and learning focus data from `portfolioConfig`
 * to maintain a single source of truth while supporting future milestones,
 * internships, and professional experience entries.
 */
export const timelineEntries: TimelineEntry[] = [
  {
    id: "btech-aiml-sreenidhi",
    label: "CURRENTLY PURSUING",
    title: "B.Tech — AI & ML",
    organization: portfolioConfig.about.educationCard.institution,
    subtitle: portfolioConfig.about.educationCard.degree,
    dateLabel: portfolioConfig.about.educationCard.expectedGraduation,
    category: "Education",
    status: "In Progress",
    markerAccent: "primary",
    displayOrder: 1,
  },
  {
    id: "technical-development-focus",
    label: "CURRENT FOCUS",
    title: "Technical Development",
    description:
      "Strengthening my foundation in intelligent systems and software development.",
    category: "Learning",
    status: "In Progress",
    technologies: portfolioConfig.about.focusCard.items.map(
      (item) => item.title
    ),
    markerAccent: "secondary",
    displayOrder: 2,
  },
  {
    id: "expected-graduation-2028",
    label: "2028 / EXPECTED",
    title: "Graduation",
    description: "The next chapter of my professional journey.",
    endDate: "2028",
    category: "Milestone",
    status: "Planned",
    markerAccent: "muted",
    displayOrder: 3,
  },
];
