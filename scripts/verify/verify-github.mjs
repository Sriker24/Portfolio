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

const service = loadTsModule("src/lib/github/service.ts");
const client = loadTsModule("src/lib/github/client.ts");

// 1. Test repo sorting (stars desc, updatedAt desc, name asc), 0-star, <4 repos, archived excluded
const sampleRepos = [
  service.normalizeGitHubRepo({
    id: 1,
    name: "zeta",
    full_name: "u/zeta",
    description: null,
    html_url: "https://github.com/u/zeta",
    language: "Python",
    stargazers_count: 0,
    forks_count: 1,
    updated_at: "2026-11-01T00:00:00Z",
    archived: false,
    fork: false,
    size: 10,
  }),
  service.normalizeGitHubRepo({
    id: 2,
    name: "alpha",
    full_name: "u/alpha",
    description: "Alpha project",
    html_url: "https://github.com/u/alpha",
    language: "C++",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-11-01T00:00:00Z",
    archived: false,
    fork: false,
    size: 20,
  }),
  service.normalizeGitHubRepo({
    id: 3,
    name: "forked-popular",
    full_name: "u/forked-popular",
    description: "Fork should be excluded",
    html_url: "https://github.com/u/forked-popular",
    language: "Java",
    stargazers_count: 500,
    forks_count: 99,
    updated_at: "2026-12-01T00:00:00Z",
    archived: false,
    fork: true,
    size: 30,
  }),
  service.normalizeGitHubRepo({
    id: 4,
    name: "archived-starred",
    full_name: "u/archived-starred",
    description: "Archived should be excluded from showcase",
    html_url: "https://github.com/u/archived-starred",
    language: "Python",
    stargazers_count: 50,
    forks_count: 2,
    updated_at: "2026-11-20T00:00:00Z",
    archived: true,
    fork: false,
    size: 40,
  }),
  service.normalizeGitHubRepo({
    id: 5,
    name: "beta",
    full_name: "u/beta",
    description: "Beta",
    html_url: "https://github.com/u/beta",
    language: "HTML",
    stargazers_count: 3,
    forks_count: 1,
    updated_at: "2026-10-01T00:00:00Z",
    archived: false,
    fork: false,
    size: 50,
  }),
];

const owned = service.getOwnedNonForkRepos(sampleRepos);
assert.equal(owned.length, 4, "Fork must be excluded from owned non-fork repos");

const top = service.selectTopRepositories(owned, { limit: 4, excludeArchived: true });
assert.deepEqual(
  top.map((r) => r.name),
  ["beta", "alpha", "zeta"],
  "Must exclude archived, include 0-star, sort by stars -> updatedAt -> name"
);
assert.equal(service.selectTopRepositories([], { limit: 4 }).length, 0);

// Stats aggregate across ALL owned non-fork repos (including archived, excluding fork)
const stats = service.computeGitHubStats(
  { login: "Sriker24", followers: 5, public_repos: 4, html_url: "https://github.com/Sriker24" },
  owned
);
assert.equal(stats.publicRepos, 4);
assert.equal(stats.followers, 5);
assert.equal(stats.totalStars, 53);
assert.equal(stats.totalForks, 4);

// Stats when repos unavailable -> totalStars/totalForks must be null (not misleading 0)
const unavailableStats = service.computeGitHubStats(
  { login: "Sriker24", followers: 5, public_repos: 4, html_url: "https://github.com/Sriker24" },
  null
);
assert.equal(unavailableStats.totalStars, null);
assert.equal(unavailableStats.totalForks, null);

// 2. Test language byte aggregation (top 5 + Other + partial flag)
const langAgg = service.aggregateLanguageBytes(
  [
    { Python: 5000, "C++": 2000, Java: 1000, HTML: 800, CSS: 600, Shell: 400, Makefile: 200 },
  ],
  2
);
assert.equal(langAgg.totalBytes, 10000);
assert.equal(langAgg.slices.length, 6);
assert.equal(langAgg.slices[0].name, "Python");
assert.equal(langAgg.slices[0].percentage, 50);
assert.equal(langAgg.slices[5].name, "Other");
assert.equal(langAgg.slices[5].percentage, 6);
assert.equal(langAgg.isPartial, true);

// 3. Test contribution calendar normalization
const cal = service.processContributionCalendar({
  totalContributions: 12,
  weeks: [
    {
      contributionDays: [
        { date: "2026-01-04", contributionCount: 0, contributionLevel: "NONE" },
        { date: "2026-01-05", contributionCount: 3, contributionLevel: "SECOND_QUARTILE" },
      ],
    },
    {
      contributionDays: [
        { date: "2026-01-11", contributionCount: 9, contributionLevel: "FOURTH_QUARTILE" },
      ],
    },
  ],
});
assert.equal(cal.totalContributions, 12);
assert.equal(cal.weeks[0][1].level, 2);
assert.equal(cal.weeks[1][0].level, 4);
assert.equal(cal.months[0].label, "Jan");

// 4. Test client behavior with mocked fetch: pagination, expired token fallback, rate limit, network error
const originalFetch = globalThis.fetch;

async function runMockClientTests() {
  // 4a. Missing token -> GraphQL returns unauthenticated without throwing
  const noTokenCal = await client.fetchContributionCalendar("Sriker24", undefined);
  assert.equal(noTokenCal.status, "unauthenticated");
  assert.equal(noTokenCal.data, null);

  // 4b. Pagination across 2 pages (100 + 5 repos)
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.endsWith("page=1")) {
      const page1 = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `repo-${i + 1}`,
        full_name: `Sriker24/repo-${i + 1}`,
        description: null,
        html_url: `https://github.com/Sriker24/repo-${i + 1}`,
        language: "Python",
        stargazers_count: 1,
        forks_count: 0,
        updated_at: "2026-11-01T00:00:00Z",
        archived: false,
        fork: false,
        size: 10,
      }));
      return new Response(JSON.stringify(page1), {
        status: 200,
        headers: {
          "content-type": "application/json",
          link: '<https://api.github.com/users/Sriker24/repos?page=2>; rel="next"',
        },
      });
    }
    const page2 = Array.from({ length: 5 }, (_, i) => ({
      id: 101 + i,
      name: `repo-${101 + i}`,
      full_name: `Sriker24/repo-${101 + i}`,
      description: null,
      html_url: `https://github.com/Sriker24/repo-${101 + i}`,
      language: "Python",
      stargazers_count: 2,
      forks_count: 1,
      updated_at: "2026-11-02T00:00:00Z",
      archived: false,
      fork: false,
      size: 10,
    }));
    return new Response(JSON.stringify(page2), { status: 200 });
  };
  const paged = await client.fetchAllPublicRepos("Sriker24", undefined);
  assert.equal(paged.status, "ok");
  assert.equal(paged.data.length, 105);

  // 4c. Expired token (401) -> REST falls back cleanly to unauthenticated public REST
  let callCount = 0;
  globalThis.fetch = async (_url, init) => {
    callCount++;
    const auth = init?.headers?.Authorization;
    if (auth) {
      return new Response(JSON.stringify({ message: "Bad credentials" }), { status: 401 });
    }
    return new Response(
      JSON.stringify({
        login: "Sriker24",
        followers: 3,
        public_repos: 2,
        html_url: "https://github.com/Sriker24",
      }),
      { status: 200 }
    );
  };
  const userFallback = await client.fetchGitHubUser("Sriker24", "expired_dummy");
  assert.equal(userFallback.status, "ok");
  assert.equal(userFallback.data.login, "Sriker24");
  assert.equal(callCount, 2, "Should retry once without token on 401");

  // 4d. Rate-limit (403 remaining=0) -> no infinite retry, returns rate_limited
  let rlCalls = 0;
  globalThis.fetch = async () => {
    rlCalls++;
    return new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
      status: 403,
      headers: { "x-ratelimit-remaining": "0" },
    });
  };
  const rlRes = await client.fetchGitHubUser("Sriker24", undefined);
  assert.equal(rlRes.status, "rate_limited");
  assert.equal(rlCalls, 1, "Must not retry on rate limit");

  // 4e. Network failure -> returns unavailable without throwing
  globalThis.fetch = async () => {
    throw new Error("ECONNREFUSED");
  };
  const netRes = await client.fetchGitHubUser("Sriker24", undefined);
  assert.equal(netRes.status, "unavailable");

  globalThis.fetch = originalFetch;
  console.log("ALL_GITHUB_UNIT_AND_FAILURE_ASSERTIONS_PASSED");
}

await runMockClientTests();
