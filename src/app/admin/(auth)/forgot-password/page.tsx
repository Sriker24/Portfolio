import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { ForgotPasswordForm } from "@/components/admin/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();

  return (
    <AdminAuthShell
      title="Reset administrator password"
      subtitle="Enter your administrator email address to receive a recovery link."
    >
      <ForgotPasswordForm supabaseConfigured={configured} />
    </AdminAuthShell>
  );
}
