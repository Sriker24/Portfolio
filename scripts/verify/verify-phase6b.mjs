import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const workspaceRoot = process.cwd();
const require = createRequire(path.join(workspaceRoot, "package.json"));
const ts = require("typescript");

const moduleCache = new Map();
function loadTsModule(relPath, mocks = {}) {
  if (moduleCache.has(relPath)) return moduleCache.get(relPath);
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
  moduleCache.set(relPath, mod.exports);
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
  moduleCache.set(relPath, mod.exports);
  return mod.exports;
}

// 1. Redirect sanitization (anti-open-redirect & loop prevention)
const redirects = loadTsModule("src/lib/auth/redirects.ts");

assert.equal(redirects.sanitizeAdminRedirectPath("/admin"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/admin/projects"), "/admin/projects");
assert.equal(
  redirects.sanitizeAdminRedirectPath("/admin/settings?tab=security"),
  "/admin/settings?tab=security"
);

// Reject malicious or non-admin redirects
assert.equal(redirects.sanitizeAdminRedirectPath("https://evil.com/admin"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("//evil.com/admin"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/\\evil.com"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/projects"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("javascript:alert(1)"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/admin\r\nLocation: evil"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/admin/auth/callback"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/admin/login"), "/admin");
assert.equal(redirects.sanitizeAdminRedirectPath("/admin/forgot-password"), "/admin");

// Reset-password destination must be permitted when explicitly requested post-callback
assert.equal(
  redirects.sanitizeAdminRedirectPath("/admin/reset-password"),
  "/admin/reset-password"
);

// 2. Sanitized error handling
assert.equal(
  redirects.sanitizeAuthError({ message: "Invalid login credentials" }, "login"),
  "Invalid email or password, or account not authorized."
);
assert.equal(
  redirects.sanitizeAuthError({ message: "Unsupported provider: provider is not enabled" }, "oauth"),
  "Google sign-in is not yet enabled in the Supabase Auth provider settings."
);
assert.equal(
  redirects.sanitizeAuthError({ message: "SQLSTATE 42501 relation admin_users denied" }, "login"),
  "Unable to sign in right now. Verify your credentials and try again."
);
assert.equal(
  redirects.sanitizeAuthError({ message: "Auth session missing!" }, "reset"),
  "Your recovery session has expired or is invalid. Request a new password reset link."
);

// 3. Auth form Zod validation
const validation = loadTsModule("src/lib/auth/validation.ts");

assert.equal(
  validation.loginFormSchema.safeParse({
    email: "admin@example.com",
    password: "StrongPassword123",
  }).success,
  true
);
assert.equal(
  validation.loginFormSchema.safeParse({
    email: "not-an-email",
    password: "StrongPassword123",
  }).success,
  false
);
assert.equal(
  validation.loginFormSchema.safeParse({
    email: "admin@example.com",
    password: "",
  }).success,
  false
);

assert.equal(
  validation.forgotPasswordFormSchema.safeParse({ email: "admin@example.com" }).success,
  true
);
assert.equal(
  validation.forgotPasswordFormSchema.safeParse({ email: "invalid" }).success,
  false
);

assert.equal(
  validation.resetPasswordFormSchema.safeParse({
    password: "ValidPassword2026",
    confirmPassword: "ValidPassword2026",
  }).success,
  true
);
assert.equal(
  validation.resetPasswordFormSchema.safeParse({
    password: "short",
    confirmPassword: "short",
  }).success,
  false
);
assert.equal(
  validation.resetPasswordFormSchema.safeParse({
    password: "nouppercase123",
    confirmPassword: "nouppercase123",
  }).success,
  false
);
assert.equal(
  validation.resetPasswordFormSchema.safeParse({
    password: "ValidPassword2026",
    confirmPassword: "MismatchPassword2026",
  }).success,
  false
);

// 4. Route & component security invariants
const protectedPages = [
  "src/app/admin/(protected)/layout.tsx",
  "src/app/admin/(protected)/page.tsx",
  "src/app/admin/(protected)/profile/page.tsx",
  "src/app/admin/(protected)/skills/page.tsx",
  "src/app/admin/(protected)/projects/page.tsx",
  "src/app/admin/(protected)/resume/page.tsx",
  "src/app/admin/(protected)/timeline/page.tsx",
  "src/app/admin/(protected)/socials/page.tsx",
  "src/app/admin/(protected)/settings/page.tsx",
];

for (const relPath of protectedPages) {
  const src = fs.readFileSync(path.join(workspaceRoot, relPath), "utf8");
  assert.ok(
    src.includes("requireAdminPageSession"),
    `${relPath} must independently call requireAdminPageSession()`
  );
  assert.ok(
    src.includes("<Suspense"),
    `${relPath} must wrap dynamic session access in <Suspense> for Next.js 16 Cache Components`
  );
}

// Verify Next.js 16 request-time connection() boundaries before time-dependent auth checks
for (const relPath of [
  "src/app/admin/(auth)/reset-password/page.tsx",
  "src/app/admin/(auth)/login/page.tsx",
  "src/app/admin/(protected)/layout.tsx",
  "src/lib/auth/admin.ts",
]) {
  const src = fs.readFileSync(path.join(workspaceRoot, relPath), "utf8");
  assert.ok(
    src.includes("await connection()"),
    `${relPath} must await connection() before Supabase auth checks that touch Date.now()`
  );
}

const securityScannedFiles = [
  "src/proxy.ts",
  "src/lib/auth/admin.ts",
  "src/lib/auth/actions.ts",
  "src/lib/data/admin-dashboard.ts",
  "src/app/admin/auth/callback/route.ts",
  "src/app/admin/auth/signout/route.ts",
  "src/components/admin/auth/LoginForm.tsx",
  "src/components/admin/auth/ForgotPasswordForm.tsx",
  "src/components/admin/auth/ResetPasswordForm.tsx",
  "src/components/admin/dashboard/AdminShell.tsx",
];

for (const relPath of securityScannedFiles) {
  const src = fs.readFileSync(path.join(workspaceRoot, relPath), "utf8");
  assert.equal(
    src.includes("SERVICE_ROLE"),
    false,
    `${relPath} must never reference service-role keys`
  );
  assert.equal(
    src.includes("getSession("),
    false,
    `${relPath} must not rely on getSession(); use getUser()`
  );
  assert.equal(
    src.includes("verifySupabaseConnection"),
    false,
    `${relPath} must not use dev-only verifySupabaseConnection()`
  );
}

const loginSource = fs.readFileSync(
  path.join(workspaceRoot, "src/components/admin/auth/LoginForm.tsx"),
  "utf8"
);
assert.equal(/create\s+account|sign\s+up\s+for/i.test(loginSource), false);
assert.equal(loginSource.includes("Continue with Google"), true);
assert.equal(loginSource.includes("Forgot password?"), true);

const publicNavbarSource = fs.readFileSync(
  path.join(workspaceRoot, "src/components/layout/Navbar.tsx"),
  "utf8"
);
assert.equal(
  publicNavbarSource.includes("/admin"),
  false,
  "Public Navbar must not include /admin links"
);

console.log("ALL_PHASE6B_AUTH_AND_SECURITY_ASSERTIONS_PASSED");
