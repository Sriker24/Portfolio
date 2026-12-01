# P.Sriker — AI & ML Student Portfolio

A modular, responsive personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Motion**, **Lucide React**, and **next-themes**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 with CSS design tokens
- **Animations:** Motion (`motion/react` with `reducedMotion="user"`)
- **Icons:** Lucide React + locally bundled official technology SVG marks
- **Theme Management:** `next-themes` (dark mode default, light mode toggle)
- **Package Manager:** npm

---

## Setup Instructions

### 1. Prerequisites

- **Node.js:** v20+ (tested on Node v24)
- **npm:** v10+

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Other Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint checks |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Folder Structure & Project Architecture

```text
src/
├── app/
│   ├── globals.css           # Design tokens (dark/light palettes, radii, shadows, motion)
│   ├── layout.tsx            # Root layout, Google Fonts (Space Grotesk, Inter, JetBrains Mono), SEO metadata
│   ├── page.tsx              # Home page composition (Hero, Focus Overview, About, Skills, Projects)
│   └── projects/
│       └── [slug]/
│           ├── page.tsx      # Dynamic case study route (/projects/[slug])
│           └── not-found.tsx # Custom 404 page for invalid or unpublished slugs
├── components/
│   ├── animations/
│   │   └── Reveal.tsx        # Reusable scroll/entrance animation wrapper
│   ├── layout/
│   │   ├── Footer.tsx        # Minimal footer with copyright, social links, and back-to-top
│   │   ├── Navbar.tsx        # Sticky floating glass navbar with active section tracking & mobile menu
│   │   ├── ThemeProvider.tsx # next-themes + MotionConfig reducedMotion provider
│   │   └── ThemeToggle.tsx   # Hydration-safe dark/light theme switcher
│   ├── projects/
│   │   ├── FeaturedProject.tsx     # Horizontal featured project spotlight card
│   │   ├── ProjectCard.tsx         # Gallery card with 16:9 cover/fallback and external links
│   │   ├── ProjectDetail.tsx       # Conditional 10-section case study layout
│   │   ├── ProjectEmptyState.tsx   # Professional "WORK IN PROGRESS" state when projectsData is empty
│   │   ├── ProjectFilters.tsx      # Dynamic category filter pills
│   │   ├── ProjectGrid.tsx         # Responsive gallery grid + empty search state
│   │   ├── ProjectImageGallery.tsx # Screenshot grid with accessible keyboard lightbox
│   │   └── ProjectSearch.tsx       # Case-insensitive project search input
│   ├── sections/
│   │   ├── AboutSection.tsx    # 01 / ABOUT ME bento grid
│   │   ├── BentoSection.tsx    # Focus overview bento cards
│   │   ├── HeroSection.tsx     # Two-column hero (#home) with CTAs and neural visualization
│   │   ├── ProjectsSection.tsx # 03 / SELECTED WORK showcase section (#projects)
│   │   └── SkillsSection.tsx   # 02 / TECHNICAL SKILLS filterable technology grid
│   └── ui/
│       ├── Badge.tsx               # Technical mono / status badge
│       ├── Button.tsx              # Reusable primary/secondary/ghost button
│       ├── Card.tsx                # Architectural surface card
│       ├── NeuralNetworkCanvas.tsx # 3D-projected interactive Canvas neural manifold + static fallback
│       ├── ProjectCoverImage.tsx   # 16:9 Next.js Image + neutral architectural fallback
│       ├── ProjectStatus.tsx       # Completed / In Development / Experimental badge
│       ├── SectionHeading.tsx      # Reusable section eyebrow, heading, and subtitle
│       ├── SocialLinks.tsx         # Configurable GitHub, LinkedIn, and Email links
│       ├── TechIcons.tsx           # Bundled vector logos for Python, C++, Java, HTML, CSS, Git, GitHub
│       └── TechnologyTags.tsx      # Reusable technology tag pill list
├── config/
│   ├── portfolio.ts          # Centralized personal info, hero copy, about, skills, and social URLs
│   └── projects.ts           # Centralized project data array (`projectsData`) and section copy
├── lib/
│   ├── navigation.ts         # Navigation schema separating implemented vs. upcoming sections
│   ├── projects.ts           # Project data-access, validation, sorting, filtering, and search helpers
│   └── utils.ts              # Shared className helper (`cn`)
└── types/
    └── portfolio.ts          # TypeScript interfaces for portfolio config and Project case studies
```

---

## Updating Personal Information

All personal content is centralized in [`src/config/portfolio.ts`](src/config/portfolio.ts) so you do not need to modify UI components to update content.

1. **SEO & Branding:** Update `seo` (`title`, `description`, `keywords`) and `brand` (`initials`, `name`, `tagline`).
2. **Hero & Availability:** Edit `hero` (`availability`, `greeting`, `name`, `headline`, `subtitle`, `introduction`).
3. **About Me:** Update `about` (`introCard`, `educationCard`, `locationCard`, and `focusCard`).
4. **Technical Skills:** Add or update categories and skill items under `skills` (matching icon keys in [`src/components/ui/TechIcons.tsx`](src/components/ui/TechIcons.tsx)).
5. **Social Links:** In `socialLinks`, replace `href: null` with your real profile URLs when ready. Links with `href: null` are safely disabled in the Hero section and hidden in the Footer.

---

## Managing Projects

### Project Data Architecture & Configuration Location

- **Project configuration file:** [`src/config/projects.ts`](src/config/projects.ts) (`projectsData: Project[]`)
- **Data-access & validation layer:** [`src/lib/projects.ts`](src/lib/projects.ts) (`getPublishedProjects`, `getFeaturedProject`, `getProjectBySlug`, `getAvailableProjectCategories`, `filterAndSearchProjects`, `sortProjects`, `validateProjects`)
- **Type definitions:** [`src/types/portfolio.ts`](src/types/portfolio.ts) (`Project`, `ProjectCategory`, `ProjectStatus`, `ProjectScreenshot`)

Presentation components consume data exclusively through `src/lib/projects.ts`, allowing the local TypeScript config to be swapped for a database (e.g., Supabase) in a future phase without rewriting UI components.

### Adding a New Project Manually

1. Place any cover image or screenshots inside `public/images/projects/<slug>/` (optional—if omitted, a neutral theme-aware blueprint fallback is rendered automatically).
2. Add a new `Project` object to `projectsData` in [`src/config/projects.ts`](src/config/projects.ts).
3. Ensure `id` is unique and `slug` is unique and URL-safe (lowercase letters, numbers, and hyphens only, e.g., `smart-attendance-vision`). `validateProjects()` automatically flags duplicate IDs, duplicate slugs, or invalid slug characters.
4. Once at least one project has `published: true`, the empty state (`"WORK IN PROGRESS"`) is automatically replaced by the featured project spotlight (if applicable), category filters, search bar, and project gallery.

### Marking a Project as Featured

- Set `featured: true` on a published project.
- If multiple published projects have `featured: true`, the deterministic sorter selects the primary featured project by lowest `displayOrder` (followed by `createdAt` descending, then `title`).
- If no published project has `featured: true`, the featured spotlight is hidden cleanly.

### Publishing and Unpublishing Projects

- Set `published: true` to display the project in the homepage gallery, category filters, search results, and `/projects/[slug]`.
- Set `published: false` to hide a draft from the public homepage and make `/projects/[slug]` show the not-found page.

### Adding Screenshots

Add entries to the optional `screenshots` array using `{ src, alt, caption? }`. Clicking any screenshot opens an accessible lightbox with keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`). If `screenshots` is omitted or empty, the screenshots section is hidden automatically.

### Adding GitHub and Live Demo URLs

Set optional `githubUrl` and/or `liveDemoUrl` strings on the project object. Corresponding buttons/links appear on the featured card, gallery card, and detail page only when present.

### Example Project Configuration (Documentation Only)

> **Note:** The snippet below is documentation only and is **not** included in `src/config/projects.ts`. Production `projectsData` remains `[]` until you add real projects.

```ts
// Example entry for src/config/projects.ts (documentation only)
{
  id: "example-project-1",
  slug: "example-ml-pipeline",
  title: "Example ML Pipeline",
  shortDescription: "Concise one-to-two sentence summary shown on cards and SEO metadata.",
  description: "Detailed project overview paragraph for the dedicated case study page.",
  category: "AI / ML", // "AI / ML" | "Web Development" | "Data Science" | "Computer Vision" | "Other"
  technologies: ["Python", "Git", "GitHub"],
  status: "Completed", // "Completed" | "In Development" | "Experimental"
  featured: true,
  published: true,
  displayOrder: 1,
  coverImage: "/images/projects/example-ml-pipeline/cover.png",
  coverImageAlt: "Architecture preview of Example ML Pipeline",
  screenshots: [
    {
      src: "/images/projects/example-ml-pipeline/shot-1.png",
      alt: "Model evaluation output screen",
      caption: "Evaluation workflow view",
    },
  ],
  githubUrl: "https://github.com/your-username/example-ml-pipeline",
  liveDemoUrl: "https://example-demo-url.com",
  problemStatement: "Describe the core problem this project addresses.",
  approach: "Explain your design and implementation approach.",
  features: ["Modular preprocessing", "Reproducible evaluation"],
  architecture: "Input Ingestion -> Feature Extraction -> Model Inference -> Output",
  challenges: [
    {
      challenge: "Handling noisy edge-case inputs",
      solution: "Added deterministic validation and fallback handling.",
    },
  ],
  results: ["Clean modular baseline ready for further iteration"],
  learnings: ["Importance of data validation before training"],
  futureImprovements: ["Add automated benchmark scripts"],
  createdAt: "2026-12-01",
  updatedAt: "2026-12-01",
}
```
