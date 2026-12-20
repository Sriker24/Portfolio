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

// 1. Verify Supabase config module with missing / present / legacy env vars
const configMod = loadTsModule("src/lib/supabase/config.ts");

const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

try {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  assert.equal(configMod.isSupabaseConfigured(), false);
  assert.deepEqual(configMod.getMissingSupabaseEnvVars(), [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ]);
  assert.throws(() => configMod.requireSupabaseConfig(), /NEXT_PUBLIC_SUPABASE_URL/);

  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "legacy_anon_placeholder";
  assert.equal(configMod.isSupabaseConfigured(), true);
  assert.equal(configMod.getSupabaseConfig().keySource, "legacy-anon");

  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_placeholder";
  assert.equal(configMod.getSupabaseConfig().keySource, "publishable");
} finally {
  if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
  else delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (prevPub !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
  else delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  else delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

// 2. Verify Zod validation schemas
const schemas = loadTsModule("src/lib/validation/schemas.ts");

assert.equal(schemas.httpUrlSchema.safeParse("https://github.com/Sriker24").success, true);
assert.equal(schemas.httpUrlSchema.safeParse("javascript:alert(1)").success, false);
assert.equal(schemas.httpUrlSchema.safeParse("data:text/html,<script>").success, false);

assert.equal(schemas.slugSchema.safeParse("ai-defect-detector").success, true);
assert.equal(schemas.slugSchema.safeParse("Bad Slug!").success, false);

assert.equal(
  schemas.safeStoragePathSchema.safeParse("projects/123/cover.webp").success,
  true
);
assert.equal(
  schemas.safeStoragePathSchema.safeParse("../etc/passwd").success,
  false
);

assert.equal(
  schemas.richTextDocumentSchema.safeParse({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Valid text",
            marks: [{ type: "link", attrs: { href: "https://example.com" } }],
          },
        ],
      },
    ],
  }).success,
  true
);

assert.equal(
  schemas.richTextDocumentSchema.safeParse({
    type: "doc",
    content: [{ type: "rawHtml", text: "<script>alert(1)</script>" }],
  }).success,
  false
);

assert.equal(
  schemas.richTextDocumentSchema.safeParse({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Unsafe link",
            marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
          },
        ],
      },
    ],
  }).success,
  false
);

const validImageParse = schemas.projectImageSchema.safeParse({
  project_id: "11111111-1111-4111-8111-111111111111",
  storage_bucket: "portfolio-media",
  storage_path: "projects/demo/cover.png",
  alt_text: "Cover image",
  display_order: 0,
  image_role: "cover",
  mime_type: "image/png",
  file_size_bytes: 1024,
});
assert.equal(validImageParse.success, true);
assert.equal(
  validImageParse.data.is_published,
  false,
  "New project images must default to is_published = false"
);

assert.equal(
  schemas.projectImageSchema.safeParse({
    project_id: "11111111-1111-4111-8111-111111111111",
    storage_bucket: "portfolio-media",
    storage_path: "projects/demo/icon.svg",
    alt_text: "SVG blocked",
    display_order: 0,
    image_role: "cover",
    mime_type: "image/svg+xml",
    file_size_bytes: 1024,
  }).success,
  false
);

assert.equal(
  schemas.timelineEntrySchema.safeParse({
    label: "TEST",
    title: "Invalid range",
    milestone_type: "Education",
    status: "Planned",
    start_date: "2026-06-01",
    end_date: "2025-01-01",
    display_order: 1,
  }).success,
  false
);

// 3. Verify seed mapping preserves exact Phase 1–5 data & empty projects
const seedMod = loadTsModule("src/lib/data/seed-mapping.ts");
const bundle = seedMod.buildPortfolioSeedBundle();
assert.equal(bundle.siteProfile.display_name, "P.Sriker");
assert.equal(bundle.siteProfile.university, "Sreenidhi University");
assert.equal(bundle.siteProfile.expected_graduation_year, 2028);
assert.equal(bundle.skills.length, 7);
assert.equal(bundle.projects.length, 0, "Seed bundle must not invent projects");
assert.equal(bundle.timelineEntries.length, 3);
assert.equal(bundle.socialLinks.length, 2);
assert.equal(schemas.profileSchema.safeParse(bundle.siteProfile).success, true);

// 4. Verify SQL migrations & seed SQL structure
const schemaSql = fs.readFileSync(
  path.join(workspaceRoot, "supabase/migrations/202612070001_initial_schema.sql"),
  "utf8"
);
const rlsSql = fs.readFileSync(
  path.join(workspaceRoot, "supabase/migrations/202612070002_rls_and_storage.sql"),
  "utf8"
);
const seedSql = fs.readFileSync(
  path.join(workspaceRoot, "supabase/seed/portfolio_seed.sql"),
  "utf8"
);

const expectedTables = [
  "admin_users",
  "site_profile",
  "skills",
  "projects",
  "project_revisions",
  "project_images",
  "resumes",
  "timeline_entries",
  "social_links",
  "site_settings",
  "admin_private_settings",
  "admin_activity_logs",
];

for (const table of expectedTables) {
  assert.ok(
    schemaSql.includes(`CREATE TABLE IF NOT EXISTS public.${table}`),
    `Missing table in schema SQL: ${table}`
  );
  assert.ok(
    rlsSql.includes(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`),
    `Missing RLS enablement for table: ${table}`
  );
}

assert.ok(schemaSql.includes("SECURITY DEFINER"));
assert.ok(schemaSql.includes("SET search_path = ''"));
assert.ok(rlsSql.includes("portfolio-media"));
assert.ok(rlsSql.includes("portfolio-resumes"));
assert.ok(seedSql.includes("ON CONFLICT"));

// 5. Verify Phase 6A corrective publishing security hardening migration & repository usage
const hardeningSql = fs.readFileSync(
  path.join(workspaceRoot, "supabase/migrations/202612110001_publishing_security_hardening.sql"),
  "utf8"
);
assert.ok(hardeningSql.includes("REVOKE SELECT ON TABLE public.projects FROM anon"));
assert.ok(hardeningSql.includes("CREATE OR REPLACE VIEW public.published_projects"));
assert.ok(hardeningSql.includes("security_barrier = true"));
assert.ok(hardeningSql.includes("security_invoker = false"));
assert.ok(hardeningSql.includes("ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT false"));
assert.ok(hardeningSql.includes("FROM public.published_projects AS pp"));
assert.ok(hardeningSql.includes("INNER JOIN public.published_projects AS pp"));

const repoSource = fs.readFileSync(
  path.join(workspaceRoot, "src/lib/data/repositories.ts"),
  "utf8"
);
assert.ok(repoSource.includes('.from("published_projects")'));
assert.equal(repoSource.includes('.from("projects")'), false);

console.log("ALL_PHASE6A_VALIDATION_AND_SQL_ASSERTIONS_PASSED");
