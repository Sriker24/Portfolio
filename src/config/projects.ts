import type { Project, ProjectsSectionConfig } from "@/types/portfolio";

export const projectsSectionConfig: ProjectsSectionConfig = {
  eyebrow: "03 / SELECTED WORK",
  heading: "From ideas to reality.",
  subtitle:
    "A collection of projects, experiments and solutions I've built along the way.",
  emptyState: {
    label: "WORK IN PROGRESS",
    heading: "Something exciting is in the works.",
    description:
      "I'm currently exploring new ideas and building projects. My work will be showcased here as it becomes ready to share.",
    footerCaption: "Always learning. Always building.",
  },
};

/**
 * Centralized project collection.
 *
 * Keep empty until real projects are ready to publish.
 * See README.md for the schema and instructions on adding, featuring,
 * and publishing projects.
 */
export const projectsData: Project[] = [];
