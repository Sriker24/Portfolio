import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminAuthStatus } from "@/lib/auth/admin";
import {
  ADMIN_BASE_PATH,
  sanitizeAdminRedirectPath,
} from "@/lib/auth/redirects";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { LoginForm } from "@/components/admin/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

interface AdminLoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
    message?: string;
  }>;
}

function getBannerFromQuery(
  error?: string,
  message?: string
): { tone: "error" | "success" | "info"; text: string } | null {
  if (error === "unauthorized") {
    return {
      tone: "error",
      text: "Access denied. This account is not authorized to enter Portfolio Studio.",
    };
  }
  if (error === "oauth_error") {
    return {
      tone: "error",
      text: "Google authentication could not be completed. Please try again.",
    };
  }
  if (error === "session_expired") {
    return {
      tone: "error",
      text: "Your authentication session expired or could not be verified. Please sign in again.",
    };
  }
  if (error === "not_configured") {
    return {
      tone: "error",
      text: "Supabase environment configuration is missing. Check your deployment environment variables.",
    };
  }
  if (message === "signed_out") {
    return {
      tone: "info",
      text: "You have signed out of Portfolio Studio.",
    };
  }
  if (message === "password_updated") {
    return {
      tone: "success",
      text: "Your password was updated. Sign in again with your new password.",
    };
  }
  return null;
}

async function LoginContent({ searchParams }: AdminLoginPageProps) {
  await connection();
  const params = await searchParams;
  const safeNext = sanitizeAdminRedirectPath(params.next, ADMIN_BASE_PATH);
  const configured = isSupabaseConfigured();

  if (configured) {
    const authStatus = await getAdminAuthStatus();
    if (authStatus.authenticated && authStatus.authorized) {
      redirect(safeNext);
    }
  }

  return (
    <LoginForm
      supabaseConfigured={configured}
      nextPath={safeNext}
      initialBanner={getBannerFromQuery(params.error, params.message)}
    />
  );
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <AdminAuthShell
      title="Sign in to Portfolio Studio"
      subtitle="Manage portfolio content, projects, resume assets, and configuration."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
            <div className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
            <div className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
          </div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AdminAuthShell>
  );
}
