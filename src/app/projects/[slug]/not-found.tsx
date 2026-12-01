import Link from "next/link";
import { ArrowLeft, FolderX } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Card";

export default function ProjectNotFound() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-primary)]">
      <div
        aria-hidden="true"
        className="bg-architectural-dots pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_40%,transparent_100%)]"
      />

      <Navbar activeRouteSection="projects" />

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-20 sm:px-6"
      >
        <Card className="w-full max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            <FolderX className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="font-mono text-xs tracking-wider text-[var(--accent-secondary-text)] uppercase">
            404 // Project Not Found
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            This project is unavailable.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            The project you requested does not exist or has not been published
            yet.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Projects</span>
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Return Home
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
