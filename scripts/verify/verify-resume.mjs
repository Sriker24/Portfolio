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

const resumeLib = loadTsModule("src/lib/resume.ts");
const resumeConfigMod = loadTsModule("src/config/resume.ts");
const timelineConfigMod = loadTsModule("src/config/timeline.ts");

// 1. Verify configured resume asset exists & is valid PDF
const cfg = resumeLib.getResumeConfig();
assert.equal(resumeLib.isResumeAvailable(cfg), true);
assert.equal(cfg.fileUrl, "/resume/P-Sriker-Resume.pdf");
assert.equal(cfg.fileName, "P-Sriker-Resume.pdf");

const pdfDiskPath = path.join(workspaceRoot, "public", cfg.fileUrl);
assert.equal(fs.existsSync(pdfDiskPath), true, "PDF file must exist on disk");
const pdfBytes = fs.readFileSync(pdfDiskPath);
assert.ok(pdfBytes.subarray(0, 5).toString("ascii").startsWith("%PDF-"));

const thumbDiskPath = path.join(workspaceRoot, "public", cfg.thumbnailUrl);
assert.equal(fs.existsSync(thumbDiskPath), true, "Thumbnail PNG must exist");

// 2. Verify unavailable resume handling
assert.equal(
  resumeLib.isResumeAvailable({ ...resumeConfigMod.resumeConfig, available: false }),
  false
);
assert.equal(
  resumeLib.isResumeAvailable({ ...resumeConfigMod.resumeConfig, fileUrl: "" }),
  false
);

// 3. Verify timeline entries sorting & structure
const entries = resumeLib.getTimelineEntries();
assert.equal(entries.length, 3);
assert.deepEqual(
  entries.map((e) => e.id),
  [
    "btech-aiml-sreenidhi",
    "technical-development-focus",
    "expected-graduation-2028",
  ]
);
assert.equal(entries[0].organization, "Sreenidhi University");
assert.equal(entries[1].technologies.length, 4);
assert.equal(entries[2].status, "Planned");

// Verify custom timeline sorting works deterministically
const reversed = [...timelineConfigMod.timelineEntries].reverse();
assert.deepEqual(
  resumeLib.getTimelineEntries(reversed).map((e) => e.displayOrder),
  [1, 2, 3]
);

console.log("ALL_RESUME_AND_TIMELINE_ASSERTIONS_PASSED");
