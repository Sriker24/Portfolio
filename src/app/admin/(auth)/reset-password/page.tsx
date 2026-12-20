import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getAdminAuthStatus } from "@/lib/auth/admin";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { ResetPasswordForm } from "@/components/admin/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
};

async function ResetPasswordContent() {
  await connection();
  const status = await getAdminAuthStatus();

  return (
    <ResetPasswordForm
      hasValidRecoverySession={status.authenticated}
      isAuthorizedAdmin={status.authorized}
    />
  );
}

export default function ResetPasswordPage() {
  return (
    <AdminAuthShell
      title="Choose a new password"
      subtitle="Set a strong password for your Portfolio Studio administrator account."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
            <div className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
            <div className="h-24 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
          </div>
        }
      >
        <ResetPasswordContent />
      </Suspense>
    </AdminAuthShell>
  );
}
