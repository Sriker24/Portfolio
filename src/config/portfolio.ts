import type { PortfolioConfig } from "@/types/portfolio";
import { developerPresenceConfig } from "@/config/socials";

/**
 * Centralized portfolio configuration.
 *
 * Update this file to customize personal branding, hero copy, availability,
 * about details, technical skills, and social profile URLs without editing
 * presentation components.
 */
export const portfolioConfig: PortfolioConfig = {
  seo: {
    title: "P.Sriker — AI & ML Student Portfolio",
    description:
      "Portfolio of P.Sriker, an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University in Hyderabad, India.",
    keywords: [
      "P.Sriker",
      "Artificial Intelligence",
      "Machine Learning",
      "Sreenidhi University",
      "Hyderabad",
      "Portfolio",
    ],
  },
  brand: {
    initials: "PS",
    name: "P.Sriker",
    tagline: "AI & ML Engineering Portfolio",
  },
  hero: {
    availability: {
      enabled: true,
      label: "Open to AI/ML learning & collaborative projects",
    },
    greeting: "Hello, World! I'm",
    name: "P.Sriker",
    headline: "Building intelligence.",
    subtitle: "AI & ML Student · Developer · Problem Solver",
    introduction:
      "I'm an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University, building a strong foundation across machine learning, deep learning, data structures and algorithms, and full-stack development.",
    primaryCta: {
      label: "Explore My Work",
      targetSectionId: "projects",
      href: "#projects",
      status: "implemented",
      upcomingLabel: "Available",
      upcomingDescription: "",
    },
    secondaryCta: {
      label: "View Resume",
      targetSectionId: "resume",
      href: "#resume",
      status: "implemented",
      upcomingLabel: "Available",
      upcomingDescription: "",
    },
  },
  bento: {
    eyebrow: "Focus Overview",
    heading: "Where theory meets engineering.",
    description:
      "A foundation built across machine learning concepts, disciplined software craftsmanship, and analytical problem solving.",
    cards: [
      {
        id: "artificial-intelligence",
        title: "Artificial Intelligence",
        description:
          "Studying machine learning foundations, deep learning principles, and how neural models learn patterns from structured and unstructured data.",
        icon: "brain-circuit",
        focusAreas: [
          "Machine Learning",
          "Deep Learning",
          "Neural Foundations",
        ],
        actionHref: "#projects",
        actionLabel: "Explore selected work",
        layoutSpan: "wide",
        accent: "primary",
      },
      {
        id: "software-development",
        title: "Software Development",
        description:
          "Building clean, structured programs and sharpening algorithmic problem solving with a focus on full-stack fundamentals.",
        icon: "code-2",
        focusAreas: [
          "Data Structures & Algorithms",
          "Full Stack Development",
          "Clean Code",
        ],
        actionHref: "#skills",
        actionLabel: "View technical toolkit",
        layoutSpan: "compact",
        accent: "secondary",
      },
      {
        id: "data-science",
        title: "Data Science",
        description:
          "Developing analytical reasoning to understand datasets, identify meaningful patterns, and support data-driven solutions.",
        icon: "database",
        focusAreas: [
          "Analytical Thinking",
          "Pattern Discovery",
          "Structured Problem Solving",
        ],
        layoutSpan: "compact",
        accent: "secondary",
      },
      {
        id: "currently-exploring",
        title: "Currently Exploring",
        description:
          "Deepening my practical understanding across core computer science and AI disciplines while turning concepts into working applications.",
        icon: "compass",
        focusAreas: [
          "Machine Learning",
          "Deep Learning",
          "Full Stack Development",
        ],
        actionHref: "#about",
        actionLabel: "See current focus",
        layoutSpan: "wide",
        accent: "primary",
      },
    ],
  },
  about: {
    eyebrow: "01 / ABOUT ME",
    heading: "The person behind the code.",
    subtitle: "Driven by curiosity. Inspired by technology.",
    introCard: {
      heading: "Hey, I'm P.Sriker.",
      paragraphs: [
        "I'm an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University, passionate about building intelligent solutions and solving real-world problems through technology.",
        "I'm currently strengthening my knowledge of machine learning, deep learning, data structures and full-stack development. I enjoy exploring new technologies and turning ideas into practical applications.",
      ],
      tags: ["Curious learner", "Problem solver", "AI enthusiast"],
    },
    educationCard: {
      institution: "Sreenidhi University",
      degree: "B.Tech — Artificial Intelligence and Machine Learning",
      expectedGraduation: "Expected graduation: 2028",
    },
    locationCard: {
      location: "Hyderabad, India",
    },
    focusCard: {
      heading: "Currently exploring",
      items: [
        {
          id: "ml",
          title: "Machine Learning",
          icon: "brain-circuit",
          accent: "primary",
        },
        {
          id: "dl",
          title: "Deep Learning",
          icon: "network",
          accent: "secondary",
        },
        {
          id: "dsa",
          title: "Data Structures & Algorithms",
          icon: "binary",
          accent: "primary",
        },
        {
          id: "fullstack",
          title: "Full Stack Development",
          icon: "layers",
          accent: "secondary",
        },
      ],
    },
  },
  skills: {
    eyebrow: "02 / TECHNICAL SKILLS",
    heading: "My technical toolkit.",
    subtitle: "Technologies I use to turn ideas into reality.",
    footerCaption: "Always learning. Always building.",
    categories: [
      { id: "all", label: "All" },
      { id: "programming", label: "Programming" },
      { id: "web", label: "Web Development" },
      { id: "tools", label: "Developer Tools" },
    ],
    items: [
      {
        id: "python",
        name: "Python",
        category: "programming",
        categoryLabel: "Programming",
        accent: "primary",
      },
      {
        id: "cpp",
        name: "C++",
        category: "programming",
        categoryLabel: "Programming",
        accent: "secondary",
      },
      {
        id: "java",
        name: "Java",
        category: "programming",
        categoryLabel: "Programming",
        accent: "primary",
      },
      {
        id: "html",
        name: "HTML",
        category: "web",
        categoryLabel: "Web Development",
        accent: "secondary",
      },
      {
        id: "css",
        name: "CSS",
        category: "web",
        categoryLabel: "Web Development",
        accent: "primary",
      },
      {
        id: "git",
        name: "Git",
        category: "tools",
        categoryLabel: "Developer Tools",
        accent: "secondary",
      },
      {
        id: "github",
        name: "GitHub",
        category: "tools",
        categoryLabel: "Developer Tools",
        accent: "primary",
      },
    ],
  },
  socialLinks: [
    {
      platform: "github",
      label: `GitHub — @${developerPresenceConfig.github.username}`,
      href: developerPresenceConfig.github.enabled
        ? developerPresenceConfig.github.profileUrl
        : null,
    },
    {
      platform: "linkedin",
      label: `LinkedIn — ${developerPresenceConfig.linkedin.name}`,
      href: developerPresenceConfig.linkedin.enabled
        ? developerPresenceConfig.linkedin.profileUrl
        : null,
    },
    {
      platform: "email",
      label: "Email",
      // Will be enabled in the Contact System phase
      href: null,
    },
  ],
  footer: {
    copyrightHolder: "P.Sriker",
    note: "All rights reserved.",
  },
};
