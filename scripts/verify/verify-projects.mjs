import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const workspaceRoot = process.cwd();
const require = createRequire(path.join(workspaceRoot, "package.json"));
const ts = require("typescript");

function loadTsModule(relPath, mocks = {}) {
  const fullPath = path.join(workspaceRoot, relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    outputText
  );
  const customRequire = (id) => {
    if (id in mocks) return mocks[id];
    if (id.startsWith("@/")) {
      return loadTsModule("src/" + id.slice(2) + ".ts", mocks);
    }
    return require(id);
  };
  fn(mod.exports, customRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

const configMod = loadTsModule("src/config/projects.ts");
const libMod = loadTsModule("src/lib/projects.ts");

// 1. Verify production collection is empty
assert.equal(configMod.projectsData.length, 0, "Production projectsData must be empty");
assert.equal(libMod.getPublishedProjects().length, 0);
assert.equal(libMod.getFeaturedProject(), null);
assert.deepEqual(libMod.getAvailableProjectCategories(), []);
assert.equal(libMod.getProjectBySlug("anything"), null);

// 2. Verify populated fixtures
const fixtures = [
  {
    id: "proj-1",
    slug: "neural-ranker",
    title: "Neural Ranker",
    shortDescription: "Learning-to-rank experiment in Python.",
    category: "AI / ML",
    technologies: ["Python", "PyTorch-style Math"],
    status: "Experimental",
    featured: true,
    published: true,
    displayOrder: 2,
    createdAt: "2026-10-01",
    githubUrl: "https://github.com/example/neural-ranker",
  },
  {
    id: "proj-2",
    slug: "vision-inspector",
    title: "Vision Inspector",
    shortDescription: "Edge detection pipeline for laboratory images.",
    category: "Computer Vision",
    technologies: ["Python", "C++"],
    status: "Completed",
    featured: true,
    published: true,
    displayOrder: 1,
    createdAt: "2026-11-01",
    coverImage: "/next.svg",
    coverImageAlt: "Vision Inspector cover",
    screenshots: [
      { src: "/globe.svg", alt: "Pipeline diagram", caption: "Pipeline view" },
    ],
    liveDemoUrl: "https://example.com/demo",
    problemStatement: "Need fast inspection.",
    approach: "Built deterministic pipeline.",
    features: ["Fast filtering", "Batch export"],
    architecture: "Input -> Filter -> Output",
    challenges: [{ challenge: "Memory spikes", solution: "Streamed frames." }],
    results: ["Stable throughput"],
    learnings: ["Profiling matters"],
    futureImprovements: ["Add batch CLI"],
  },
  {
    id: "proj-3",
    slug: "draft-secret",
    title: "Unpublished Draft",
    shortDescription: "Should stay hidden from public routes.",
    category: "Web Development",
    technologies: ["HTML", "CSS"],
    status: "In Development",
    featured: true,
    published: false,
    displayOrder: 0,
    createdAt: "2026-12-01",
  },
  {
    id: "proj-4",
    slug: "minimal-web",
    title: "Portfolio Layout Study",
    shortDescription: "Responsive CSS grid benchmark.",
    category: "Web Development",
    technologies: ["HTML", "CSS", "Git"],
    status: "In Development",
    featured: false,
    published: true,
    displayOrder: 3,
    createdAt: "2026-09-15",
  },
];

const published = libMod.getPublishedProjects(fixtures);
assert.equal(published.length, 3, "Unpublished draft must be excluded");
assert.deepEqual(
  published.map((p) => p.slug),
  ["vision-inspector", "neural-ranker", "minimal-web"],
  "Must sort deterministically by displayOrder"
);

// Primary featured project must be vision-inspector (displayOrder 1 < 2, ignoring unpublished displayOrder 0)
const featured = libMod.getFeaturedProject(fixtures);
assert.equal(featured?.slug, "vision-inspector");

// Slug retrieval: published returns project, unpublished & unknown return null
assert.equal(libMod.getProjectBySlug("neural-ranker", fixtures)?.id, "proj-1");
assert.equal(libMod.getProjectBySlug("draft-secret", fixtures), null);
assert.equal(libMod.getProjectBySlug("does-not-exist", fixtures), null);

// Categories generated strictly from published projects (Data Science & Other omitted)
assert.deepEqual(libMod.getAvailableProjectCategories(fixtures), [
  "All",
  "AI / ML",
  "Web Development",
  "Computer Vision",
]);

// Filtering & searching
assert.equal(
  libMod.filterAndSearchProjects(published, { category: "Web Development" }).length,
  1
);
assert.equal(
  libMod.filterAndSearchProjects(published, { query: "c++" })[0]?.slug,
  "vision-inspector"
);
assert.equal(
  libMod.filterAndSearchProjects(published, {
    category: "AI / ML",
    query: "vision",
  }).length,
  0
);
assert.equal(
  libMod.filterAndSearchProjects(published, { query: "COMPUTER VISION" })[0]?.slug,
  "vision-inspector"
);

// Validation errors: duplicate slug, invalid slug, duplicate id
const dupSlugValidation = libMod.validateProjects([
  fixtures[0],
  { ...fixtures[1], slug: "neural-ranker" },
]);
assert.equal(dupSlugValidation.valid, false);
assert.ok(dupSlugValidation.errors.some((e) => e.includes("Duplicate project slug")));

const badSlugValidation = libMod.validateProjects([
  { ...fixtures[0], slug: "Invalid Slug!" },
]);
assert.equal(badSlugValidation.valid, false);
assert.ok(badSlugValidation.errors.some((e) => e.includes("invalid slug")));

console.log("ALL_PROJECT_DATA_ACCESS_ASSERTIONS_PASSED");
