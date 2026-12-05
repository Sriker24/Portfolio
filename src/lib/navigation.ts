import type { NavigationItem } from "@/types/portfolio";

/**
 * Primary navigation schema.
 *
 * Implemented sections use root-relative hash links (`/#section`) so navigation
 * works seamlessly from both the homepage and dedicated `/projects/[slug]` pages.
 * Future sections (`contact`) remain explicitly marked `upcoming`.
 */
export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/#home",
    status: "implemented",
  },
  {
    id: "about",
    label: "About",
    href: "/#about",
    status: "implemented",
  },
  {
    id: "skills",
    label: "Skills",
    href: "/#skills",
    status: "implemented",
  },
  {
    id: "projects",
    label: "Projects",
    href: "/#projects",
    status: "implemented",
  },
  {
    id: "resume",
    label: "Resume",
    href: "/#resume",
    status: "implemented",
  },
  {
    id: "profiles",
    label: "Profiles",
    href: "/#profiles",
    status: "implemented",
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact",
    status: "upcoming",
    upcomingNote: "Coming soon",
  },
];

export const IMPLEMENTED_SECTION_IDS = NAVIGATION_ITEMS.filter(
  (item) => item.status === "implemented"
).map((item) => item.id);
