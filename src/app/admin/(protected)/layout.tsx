import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { portfolioConfig } from "@/config/portfolio";
import { AdminShell } from "@/components/admin/dashboard/AdminShell";

function AdminShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <div className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:block">
        <div className="h-10 w-40 rounded-xl bg-[var(--bg-subtle)]" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 w-full rounded-xl bg-[var(--bg-subtle)]"
            />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 sm:p-8">
        <div className="h-12 w-full rounded-xl bg-[var(--bg-elevated)]" />
        <div className="mt-6 h-44 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}

async function ProtectedAdminGate({ children }: { children: ReactNode }) {
  await connection();
  const admin = await requireAdminPageSession();
  const supabase = await createServerSupabaseClient();
  const { data: adminRecord } = await supabase
    .from("admin_users")
    .select("label")
    .eq("user_id", admin.userId)
    .maybeSingle();

  return (
    <AdminShell
      admin={{
        displayName: portfolioConfig.brand.name,
        email: admin.email,
        label: adminRecord?.label ?? "Primary Administrator",
      }}
    >
      {children}
    </AdminShell>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
