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

### 3. Configure Environment Variables (Optional for GitHub GraphQL Contributions)

Copy [`.env.example`](.env.example) to `.env.local` and supply a minimal read-only GitHub token if you want the contribution heatmap and authenticated rate limits enabled:

```bash
GITHUB_USERNAME=Sriker24
GITHUB_TOKEN=your_read_only_github_token_here
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Other Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint checks |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Folder Structure & Architecture

```text
public/
└── resume/
    ├── P-Sriker-Resume.pdf   # Active resume PDF asset
    └── resume-thumbnail.png  # First-page PNG preview rendered from P-Sriker-Resume.pdf
src/
├── app/
│   ├── globals.css           # Design tokens (dark/light palettes, heatmap levels, radii, shadows)
│   ├── layout.tsx            # Root layout, Google Fonts (Space Grotesk, Inter, JetBrains Mono), SEO metadata
│   ├── page.tsx              # Home page composition (Hero, Focus, About, Skills, Projects, Resume, Profiles)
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
│   ├── profiles/
│   │   ├── ContributionHeatmap.tsx        # Responsive 5-level GitHub contribution calendar
│   │   ├── DeveloperPresenceDashboard.tsx # Server Component rendering cached GitHub metrics
│   │   ├── GitHubErrorState.tsx           # Fallback card when GitHub API is unavailable
│   │   ├── GitHubLoadingState.tsx         # Theme-aware Suspense loading skeletons
│   │   ├── GitHubProfileCard.tsx          # GitHub identity & CTA card
│   │   ├── GitHubStatCard.tsx             # Compact stat display with full accessible value
│   │   ├── GitHubStats.tsx                # 4-metric "GitHub at a glance" card
│   │   ├── LanguageDistribution.tsx       # Byte-weighted stacked language bar & legend
│   │   ├── LinkedInProfileCard.tsx        # LinkedIn identity & CTA card
│   │   ├── RepositoryCard.tsx             # Individual repository showcase card
│   │   └── TopRepositories.tsx            # Top 4 most-starred repositories grid
│   ├── projects/
│   │   ├── FeaturedProject.tsx     # Horizontal featured project spotlight card
│   │   ├── ProjectCard.tsx         # Gallery card with 16:9 cover/fallback and external links
│   │   ├── ProjectDetail.tsx       # Conditional 10-section case study layout
│   │   ├── ProjectEmptyState.tsx   # Professional "WORK IN PROGRESS" state when projectsData is empty
│   │   ├── ProjectFilters.tsx      # Dynamic category filter pills
│   │   ├── ProjectGrid.tsx         # Responsive gallery grid + empty search state
│   │   ├── ProjectImageGallery.tsx # Screenshot grid with accessible keyboard lightbox
│   │   └── ProjectSearch.tsx       # Case-insensitive project search input
│   ├── resume/
│   │   ├── CareerTimeline.tsx       # Vertical academic & learning timeline card ("My Journey")
│   │   ├── ResumeCard.tsx           # Resume PDF summary card with thumbnail, metadata & actions
│   │   ├── ResumeDownloadButton.tsx # Direct download link for P-Sriker-Resume.pdf
│   │   ├── ResumeEmptyState.tsx     # Clean fallback card when resume is unavailable
│   │   ├── ResumePreviewContext.tsx # Shared modal state between Hero CTA & Resume Card
│   │   ├── ResumePreviewModal.tsx   # Accessible PDF preview dialog (focus trap, Escape, scroll lock)
│   │   ├── ResumeThumbnail.tsx      # First-page PNG preview with aspect ratio preservation & fallback
│   │   └── TimelineItem.tsx         # Individual timeline entry with purple/cyan/muted markers
│   ├── sections/
│   │   ├── AboutSection.tsx             # 01 / ABOUT ME bento grid
│   │   ├── BentoSection.tsx             # Focus overview bento cards
│   │   ├── DeveloperPresenceSection.tsx # 05 / DEVELOPER PRESENCE (#profiles)
│   │   ├── HeroSection.tsx              # Two-column hero (#home) with CTAs and neural visualization
│   │   ├── ProjectsSection.tsx          # 03 / SELECTED WORK showcase section (#projects)
│   │   ├── ResumeSection.tsx            # 04 / RESUME & JOURNEY two-column section (#resume)
│   │   └── SkillsSection.tsx            # 02 / TECHNICAL SKILLS filterable technology grid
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
│   ├── portfolio.ts          # Centralized personal info, hero copy, about, skills, and social links
│   ├── projects.ts           # Centralized project data array (`projectsData`) and section copy
│   ├── resume.ts             # Centralized resume metadata and PDF/thumbnail asset paths
│   ├── socials.ts            # Centralized GitHub & LinkedIn profile URLs and section toggles
│   └── timeline.ts           # Centralized academic & career timeline entries
├── lib/
│   ├── github/
│   │   ├── cache.ts          # 60-minute Next.js `'use cache'` + deduplication + stale fallback
│   │   ├── client.ts         # Server-only GitHub REST & GraphQL client with pagination & retries
│   │   ├── service.ts        # Normalization, sorting, stats, language bytes & calendar processing
│   │   └── types.ts          # GitHub API and normalized dashboard TypeScript types
│   ├── navigation.ts         # Navigation schema separating implemented vs. upcoming sections
│   ├── projects.ts           # Project data-access, validation, sorting, filtering, and search helpers
│   ├── resume.ts             # Resume availability & timeline retrieval layer
│   └── utils.ts              # Shared className helper (`cn`)
└── types/
    └── portfolio.ts          # TypeScript interfaces for portfolio, projects, resume, and timeline
```

---

## Updating Personal Information & Social Profiles

- **Personal details, bio, and skills:** Update [`src/config/portfolio.ts`](src/config/portfolio.ts).
- **GitHub & LinkedIn URLs:** Update `developerPresenceConfig` in [`src/config/socials.ts`](src/config/socials.ts). Hero and Footer social links read from this same configuration automatically. Email remains disabled (`href: null`) until the Contact phase.

---

## Managing Projects

- **Project configuration file:** [`src/config/projects.ts`](src/config/projects.ts) (`projectsData: Project[]`)
- **Data-access & validation layer:** [`src/lib/projects.ts`](src/lib/projects.ts)

Curated portfolio projects remain strictly separated from live GitHub repositories. To publish a curated project, add a `Project` entry to `projectsData` with `published: true` (and `featured: true` to spotlight it). Set `published: false` to hide drafts. Add optional `coverImage`, `screenshots` (`{ src, alt, caption? }`), `githubUrl`, and `liveDemoUrl` fields as needed.

### Example Project Configuration (Documentation Only)

```ts
// Example entry for src/config/projects.ts (documentation only)
{
  id: "example-project-1",
  slug: "example-ml-pipeline",
  title: "Example ML Pipeline",
  shortDescription: "Concise summary shown on cards and SEO metadata.",
  description: "Detailed project overview paragraph for the dedicated case study page.",
  category: "AI / ML",
  technologies: ["Python", "Git", "GitHub"],
  status: "Completed",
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
  createdAt: "2026-12-01",
}
```

---

## Managing Resume & Career Timeline

- **Active PDF:** [`public/resume/P-Sriker-Resume.pdf`](public/resume/P-Sriker-Resume.pdf)
- **Thumbnail:** [`public/resume/resume-thumbnail.png`](public/resume/resume-thumbnail.png)
- **Configuration:** [`src/config/resume.ts`](src/config/resume.ts) & [`src/config/timeline.ts`](src/config/timeline.ts)

To replace the resume PDF, overwrite `public/resume/P-Sriker-Resume.pdf`, update `updatedAt` and `fileSize` in [`src/config/resume.ts`](src/config/resume.ts), and regenerate `public/resume/resume-thumbnail.png` (or set `thumbnailUrl: null` for the document icon fallback). Set `available: false` to display `"Resume coming soon."`. Edit `timelineEntries` in [`src/config/timeline.ts`](src/config/timeline.ts) to add future education, internship, or experience milestones.

[`ResumePreviewModal.tsx`](src/components/resume/ResumePreviewModal.tsx) renders the PDF via native browser `<iframe>` rendering on a neutral light document backdrop, with persistent **Open in New Tab** and **Download** fallback links for mobile browsers that restrict inline PDF embedding.

---

## GitHub Integration & Security

### Architecture

- **Server-only client:** [`src/lib/github/client.ts`](src/lib/github/client.ts) calls `https://api.github.com` (REST v2022-11-28) and `https://api.github.com/graphql` strictly on the server, enforcing an 8-second timeout and bounded single retry on transient `5xx`/network errors (never retrying `401`, `403`, `404`, or `429`).
- **Service & normalization:** [`src/lib/github/service.ts`](src/lib/github/service.ts) validates payloads, filters forks/archived repos, computes stats, aggregates language bytes, and normalizes the contribution calendar.
- **Caching:** [`src/lib/github/cache.ts`](src/lib/github/cache.ts) caches responses for 60 minutes via Next.js `'use cache'` + `cacheLife("hours")`, deduplicates concurrent in-flight requests, and falls back to the last successful snapshot (`isStale: true`) if GitHub becomes temporarily unreachable.

### Required Environment Variables & Minimal-Permission Token Setup

1. Create a read-only GitHub Personal Access Token (Fine-grained PAT scoped to public repositories only with no write permissions, or a classic token with `read:user` only—sufficient for public GraphQL `contributionsCollection` queries and `5,000 req/hr` rate limits).
2. Add the variables to `.env.local` (never `.env.example`, and never prefix with `NEXT_PUBLIC_`):
   ```env
   GITHUB_USERNAME=Sriker24
   GITHUB_TOKEN=<your-read-only-token>
   ```
3. **Security precautions:** `.env*` is ignored in [`.gitignore`](.gitignore). Never commit `.env.local`, never log `GITHUB_TOKEN`, and never return it from API responses or client components.
4. **Token expiration & replacement:** If `GITHUB_TOKEN` expires or is invalid (`401`), REST public profile/repository requests automatically fall back to unauthenticated public requests while the contribution heatmap safely displays `"Contribution activity is temporarily unavailable."` Replace `GITHUB_TOKEN` in `.env.local` (or your hosting provider's secret settings) and restart/redeploy to restore authenticated GraphQL queries.

### Data Calculation & Selection Rules

- **Statistics (`GitHub at a glance`):** `Public Repositories` and `Followers` come from `GET /users/Sriker24`. `Total Stars` and `Total Forks` are aggregated across **all** fetched pages (`per_page=100` pagination) of public, owned, non-fork repositories—not just the four showcased cards.
- **Language distribution:** Calculated from actual byte counts via `GET /repos/Sriker24/{repo}/languages` across public, owned, non-fork repositories using bounded concurrency (`5` at a time), showing the top 5 languages plus `"Other"`.
- **Top repositories:** Displays up to 4 public, owned, non-fork, non-archived repositories sorted by `stargazersCount` descending, `updatedAt` descending, and `name` ascending (including 0-star repositories).
- **Contribution calendar:** Uses official GitHub GraphQL `contributionsCollection.contributionCalendar` (total contributions, dates, counts, and 5 intensity levels without exposing private repository names).

### Known Limitations

- Without `GITHUB_TOKEN`, GitHub's GraphQL API is unavailable (contribution heatmap falls back to its unavailable message) and unauthenticated REST calls are capped at 60 requests/hour per IP.
- Because the dashboard is cached on the server (`cacheLife("hours")`), newly pushed repositories or commits appear after the hourly revalidation window.

---

## Supabase Backend Foundation (Phase 6A)

The backend foundation for **Portfolio Studio** (Supabase SSR clients, PostgreSQL schema migrations, Row Level Security policies, private Storage buckets, administrator allowlist authorization, Zod validation schemas, and idempotent seed mapping) is documented in [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md). Public pages continue reading from local TypeScript configuration until Phase 6E.
