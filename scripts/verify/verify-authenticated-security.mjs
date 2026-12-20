/**
 * Phase 6B Authenticated API & Storage Security Verification Script
 *
 * Uses ONLY NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * (never service-role credentials) with interactive terminal prompts so no
 * passwords or tokens touch chat, source control, CLI history, or logs.
 *
 * Run locally:
 *   node scripts/verify/verify-authenticated-security.mjs
 */

import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import readline from "node:readline";
import { createRequire } from "node:module";

const workspaceRoot = process.cwd();
const require = createRequire(path.join(workspaceRoot, "package.json"));
const { createClient } = require("@supabase/supabase-js");

function loadEnvLocal() {
  const envPath = path.join(workspaceRoot, ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function getPublicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in environment / .env.local."
    );
  }
  return { url, key };
}

function promptLine(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function promptHidden(question) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      // Non-TTY fallback without storing to logs
      promptLine(question).then(resolve);
      return;
    }

    process.stdout.write(question);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();

    let value = "";
    const onData = (chunk) => {
      const str = chunk.toString("utf8");
      for (const ch of str) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(Boolean(wasRaw));
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          stdin.setRawMode(Boolean(wasRaw));
          process.stdout.write("\nAborted.\n");
          process.exit(1);
        }
        if (ch === "\u007f" || ch === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
          }
        } else {
          value += ch;
        }
      }
    };
    stdin.on("data", onData);
  });
}

// Valid minimal 1x1 transparent PNG (67 bytes)
const TINY_VALID_PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex"
);

// Valid minimal single-page PDF header/body
const TINY_VALID_PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\nxref\n0 3\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \ntrailer\n<< /Size 3 /Root 1 0 R >>\nstartxref\n110\n%%EOF\n",
  "utf8"
);

async function main() {
  loadEnvLocal();
  const { url, key } = getPublicSupabaseEnv();

  // Verify public registration remains disabled before testing
  const settingsRes = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: key },
  });
  const settings = await settingsRes.json();
  assert.equal(
    settings.disable_signup,
    true,
    "Public registration (disable_signup) must remain true"
  );

  console.log("\n=== Portfolio Studio Phase 6B Authenticated Security Verification ===");
  console.log("Credentials are read only into memory and are never saved or printed.\n");

  const adminEmail = await promptLine("1) Authorized Administrator Email: ");
  const adminPassword = await promptHidden("2) Authorized Administrator Password (hidden): ");
  if (!adminEmail || !adminPassword) {
    throw new Error("Administrator credentials are required.");
  }

  const nonAdminEmail = await promptLine(
    "3) Temporary Unallowlisted Non-Admin Email (leave blank to skip non-admin suite): "
  );
  const nonAdminPassword = nonAdminEmail
    ? await promptHidden("4) Temporary Non-Admin Password (hidden): ")
    : "";

  const clientOpts = {
    auth: { persistSession: false, autoRefreshToken: false },
  };
  const adminClient = createClient(url, key, clientOpts);
  const nonAdminClient = nonAdminEmail ? createClient(url, key, clientOpts) : null;

  const ts = Date.now();
  const draftSlug = `temp-sec-draft-${ts}`;
  const pubSlug = `temp-sec-pub-${ts}`;
  const mediaPath = `temp-verify/${ts}-probe.png`;
  const resumePath = `temp-verify/${ts}-probe.pdf`;

  let draftProjectId = null;
  let pubProjectId = null;
  let draftImageId = null;
  let inactiveResumeId = null;
  let uploadedMedia = false;
  let uploadedResume = false;

  const summary = {
    signupDisabledConfirmed: true,
    administrator: null,
    nonAdministrator: null,
    cleanupVerified: false,
  };

  try {
    // -----------------------------------------------------------------------
    // A. Authorized Administrator Login, DB & Storage Tests
    // -----------------------------------------------------------------------
    const { data: adminSignIn, error: adminLoginErr } =
      await adminClient.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword,
      });
    assert.equal(adminLoginErr, null, "Administrator sign-in failed");
    const adminUserId = adminSignIn.user?.id;
    assert.ok(adminUserId, "Administrator session missing user ID");

    const { data: adminIsAdmin, error: adminRpcErr } =
      await adminClient.rpc("is_admin");
    assert.equal(adminRpcErr, null, "Admin is_admin() RPC errored");
    assert.equal(adminIsAdmin, true, "Expected public.is_admin() === true");

    // Verify admin read access on protected tables
    for (const table of [
      "admin_users",
      "projects",
      "project_revisions",
      "project_images",
      "resumes",
      "admin_private_settings",
      "admin_activity_logs",
    ]) {
      const { error } = await adminClient.from(table).select("*").limit(1);
      assert.equal(error, null, `Admin read failed on ${table}`);
    }

    // Create isolated populated fixtures (draft project, published project with hidden v2 draft,
    // revision, draft image on published project, inactive resume)
    const { data: draftProj, error: draftInsertErr } = await adminClient
      .from("projects")
      .insert({
        slug: draftSlug,
        title: "Temporary Private Draft Fixture",
        short_description: "Isolated Phase 6B security verification draft.",
        category: "Other",
        publishing_status: "draft",
      })
      .select("id, title")
      .single();
    assert.equal(draftInsertErr, null, "Admin draft project insert failed");
    draftProjectId = draftProj.id;

    const { data: pubProj, error: pubInsertErr } = await adminClient
      .from("projects")
      .insert({
        slug: pubSlug,
        title: "SECRET UNPUBLISHED V2 WORKING TITLE",
        short_description: "Unpublished working draft update.",
        category: "Other",
        publishing_status: "published",
        published_at: new Date().toISOString(),
        published_snapshot: {
          title: "Frozen V1 Public Title",
          short_description: "Frozen V1 public summary.",
          category: "Other",
          project_status: "Completed",
          technologies: [],
        },
      })
      .select("id, title")
      .single();
    assert.equal(pubInsertErr, null, "Admin published fixture insert failed");
    pubProjectId = pubProj.id;

    const { error: revInsertErr } = await adminClient
      .from("project_revisions")
      .insert({
        project_id: pubProjectId,
        revision_number: 1,
        snapshot: { title: "Private Revision Snapshot" },
        is_published_snapshot: false,
        created_by: adminUserId,
      });
    assert.equal(revInsertErr, null, "Admin project_revisions insert failed");

    const { data: imgRow, error: imgInsertErr } = await adminClient
      .from("project_images")
      .insert({
        project_id: pubProjectId,
        storage_bucket: "portfolio-media",
        storage_path: mediaPath,
        alt_text: "Temporary draft image on published project",
        image_role: "screenshot",
        mime_type: "image/png",
        file_size_bytes: TINY_VALID_PNG.length,
        is_published: false,
      })
      .select("id")
      .single();
    assert.equal(imgInsertErr, null, "Admin draft project_images insert failed");
    draftImageId = imgRow.id;

    const { data: resumeRow, error: resumeInsertErr } = await adminClient
      .from("resumes")
      .insert({
        title: "Temporary Inactive Resume",
        storage_bucket: "portfolio-resumes",
        storage_path: resumePath,
        original_filename: "temp-probe.pdf",
        file_size_bytes: TINY_VALID_PDF.length,
        mime_type: "application/pdf",
        version: 99,
        is_active: false,
      })
      .select("id")
      .single();
    assert.equal(resumeInsertErr, null, "Admin inactive resume insert failed");
    inactiveResumeId = resumeRow.id;

    // Admin Storage upload + download verification
    const { error: mediaUpErr } = await adminClient.storage
      .from("portfolio-media")
      .upload(mediaPath, TINY_VALID_PNG, {
        contentType: "image/png",
        upsert: false,
      });
    assert.equal(mediaUpErr, null, "Admin PNG upload to portfolio-media failed");
    uploadedMedia = true;

    const { error: resumeUpErr } = await adminClient.storage
      .from("portfolio-resumes")
      .upload(resumePath, TINY_VALID_PDF, {
        contentType: "application/pdf",
        upsert: false,
      });
    assert.equal(resumeUpErr, null, "Admin PDF upload to portfolio-resumes failed");
    uploadedResume = true;

    const { data: adminMediaBlob, error: adminMediaDlErr } =
      await adminClient.storage.from("portfolio-media").download(mediaPath);
    assert.equal(adminMediaDlErr, null, "Admin download from portfolio-media failed");
    assert.ok(adminMediaBlob && adminMediaBlob.size === TINY_VALID_PNG.length);

    const { data: adminResumeBlob, error: adminResumeDlErr } =
      await adminClient.storage.from("portfolio-resumes").download(resumePath);
    assert.equal(adminResumeDlErr, null, "Admin download from portfolio-resumes failed");
    assert.ok(adminResumeBlob && adminResumeBlob.size === TINY_VALID_PDF.length);

    summary.administrator = {
      isAdmin: true,
      protectedTablesReadable: true,
      draftAndSnapshotWritesSucceeded: true,
      mediaPngUploadAndDownloadSucceeded: true,
      resumePdfUploadAndDownloadSucceeded: true,
    };

    // -----------------------------------------------------------------------
    // B. Authenticated Non-Admin Isolation Tests (WHILE POPULATED FIXTURES EXIST!)
    // -----------------------------------------------------------------------
    if (nonAdminClient) {
      const { data: nonAdminSignIn, error: nonAdminLoginErr } =
        await nonAdminClient.auth.signInWithPassword({
          email: nonAdminEmail,
          password: nonAdminPassword,
        });
      assert.equal(nonAdminLoginErr, null, "Non-admin test user sign-in failed");
      const nonAdminId = nonAdminSignIn.user?.id;
      assert.ok(nonAdminId && nonAdminId !== adminUserId, "Non-admin must have a distinct UUID");

      const { data: nonAdminIsAdmin, error: nonAdminRpcErr } =
        await nonAdminClient.rpc("is_admin");
      assert.equal(nonAdminRpcErr, null);
      assert.equal(nonAdminIsAdmin, false, "Non-admin public.is_admin() must be false");

      // Private table reads must return ZERO unauthorized records even with populated rows present
      const { data: naProjects } = await nonAdminClient
        .from("projects")
        .select("*")
        .in("id", [draftProjectId, pubProjectId]);
      assert.equal(naProjects?.length ?? 0, 0, "Non-admin accessed public.projects rows");

      const { data: naPubView } = await nonAdminClient
        .from("published_projects")
        .select("*")
        .eq("id", pubProjectId);
      assert.equal(naPubView?.length, 1);
      assert.equal(
        JSON.stringify(naPubView[0]).includes("SECRET UNPUBLISHED V2 WORKING TITLE"),
        false,
        "Working-draft title leaked through published_projects"
      );

      const { data: naRevisions } = await nonAdminClient
        .from("project_revisions")
        .select("*")
        .eq("project_id", pubProjectId);
      assert.equal(naRevisions?.length ?? 0, 0, "Non-admin accessed project_revisions");

      const { data: naDraftImages } = await nonAdminClient
        .from("project_images")
        .select("*")
        .eq("id", draftImageId);
      assert.equal(naDraftImages?.length ?? 0, 0, "Non-admin accessed draft project_images");

      const { data: naInactiveResumes } = await nonAdminClient
        .from("resumes")
        .select("*")
        .eq("id", inactiveResumeId);
      assert.equal(naInactiveResumes?.length ?? 0, 0, "Non-admin accessed inactive resumes");

      for (const privTable of [
        "admin_private_settings",
        "admin_activity_logs",
        "admin_users",
      ]) {
        const { data: rows } = await nonAdminClient.from(privTable).select("*");
        assert.equal(rows?.length ?? 0, 0, `Non-admin accessed ${privTable}`);
      }

      // Unauthorized writes & allowlist escalation must be denied
      const { error: escalateErr } = await nonAdminClient
        .from("admin_users")
        .insert({ user_id: nonAdminId, label: "Unauthorized Escalation" });
      assert.ok(escalateErr, "Non-admin allowlist insert must be denied");

      const { error: naWriteProjErr } = await nonAdminClient
        .from("projects")
        .insert({
          slug: `unauth-proj-${ts}`,
          title: "Unauthorized",
          short_description: "Should fail",
          category: "Other",
        });
      assert.ok(naWriteProjErr, "Non-admin project insert must be denied");

      const { data: naUpdateRows } = await nonAdminClient
        .from("projects")
        .update({ title: "Hijacked" })
        .eq("id", pubProjectId)
        .select("id");
      assert.equal(naUpdateRows?.length ?? 0, 0, "Non-admin project update must be blocked");

      // Unauthorized Storage uploads & private object downloads must fail
      const { error: naMediaUpErr } = await nonAdminClient.storage
        .from("portfolio-media")
        .upload(`temp-verify/${ts}-unauth.png`, TINY_VALID_PNG, {
          contentType: "image/png",
        });
      assert.ok(naMediaUpErr, "Non-admin upload to portfolio-media must fail");

      const { error: naResumeUpErr } = await nonAdminClient.storage
        .from("portfolio-resumes")
        .upload(`temp-verify/${ts}-unauth.pdf`, TINY_VALID_PDF, {
          contentType: "application/pdf",
        });
      assert.ok(naResumeUpErr, "Non-admin upload to portfolio-resumes must fail");

      const { data: naMediaDl, error: naMediaDlErr } = await nonAdminClient.storage
        .from("portfolio-media")
        .download(mediaPath);
      assert.equal(naMediaDl, null, "Non-admin downloaded draft media PNG");
      assert.ok(naMediaDlErr, "Non-admin draft media download must error");

      const { data: naResumeDl, error: naResumeDlErr } = await nonAdminClient.storage
        .from("portfolio-resumes")
        .download(resumePath);
      assert.equal(naResumeDl, null, "Non-admin downloaded inactive resume PDF");
      assert.ok(naResumeDlErr, "Non-admin inactive resume download must error");

      summary.nonAdministrator = {
        isAdmin: false,
        privateReadsZeroRowsWhilePopulated: true,
        publishedSnapshotIsolatedFromDraftTitle: true,
        unauthorizedWritesAndEscalationDenied: true,
        storageUploadsDenied: true,
        privateStorageDownloadsDenied: true,
      };
    } else {
      summary.nonAdministrator = { skipped: true };
    }
  } finally {
    // -----------------------------------------------------------------------
    // C. Cleanup all temporary fixtures & Storage objects cleanly
    // -----------------------------------------------------------------------
    const ignoreErr = async (op) => {
      try {
        await op();
      } catch {
        // Ignore cleanup errors during teardown
      }
    };

    if (uploadedMedia) {
      await ignoreErr(() =>
        adminClient.storage.from("portfolio-media").remove([mediaPath])
      );
    }
    if (uploadedResume) {
      await ignoreErr(() =>
        adminClient.storage.from("portfolio-resumes").remove([resumePath])
      );
    }
    if (inactiveResumeId) {
      await ignoreErr(() =>
        adminClient.from("resumes").delete().eq("id", inactiveResumeId)
      );
    }
    if (draftImageId) {
      await ignoreErr(() =>
        adminClient.from("project_images").delete().eq("id", draftImageId)
      );
    }
    if (pubProjectId) {
      await ignoreErr(() =>
        adminClient.from("projects").delete().eq("id", pubProjectId)
      );
    }
    if (draftProjectId) {
      await ignoreErr(() =>
        adminClient.from("projects").delete().eq("id", draftProjectId)
      );
    }

    const { count: remainingProjects } = await adminClient
      .from("projects")
      .select("id", { count: "exact", head: true })
      .in("slug", [draftSlug, pubSlug]);
    const { count: remainingResumes } = await adminClient
      .from("resumes")
      .select("id", { count: "exact", head: true })
      .eq("storage_path", resumePath);

    summary.cleanupVerified =
      (remainingProjects ?? 0) === 0 && (remainingResumes ?? 0) === 0;

    await ignoreErr(() => adminClient.auth.signOut());
    if (nonAdminClient) {
      await ignoreErr(() => nonAdminClient.auth.signOut());
    }
  }

  console.log("\n=== Verification Result Summary ===");
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error("\nVERIFICATION_FAILED:", err?.message || err);
  process.exit(1);
});
