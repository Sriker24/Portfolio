import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { portfolioConfig } from "@/config/portfolio";
import { getProjectBySlug } from "@/lib/projects";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProjectDetail } from "@/components/projects/ProjectDetail";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: `Project Not Found — ${portfolioConfig.brand.name}`,
      description: "The requested project could not be found.",
    };
  }

  return {
    title: `${project.title} — ${portfolioConfig.brand.name}`,
    description: project.shortDescription,
    openGraph: {
      title: `${project.title} — ${portfolioConfig.brand.name}`,
      description: project.shortDescription,
      type: "article",
    },
  };
}

async function ProjectDetailContent({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetail project={project} />;
}

function ProjectDetailFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="h-10 w-36 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
      <div className="mt-8 h-12 w-2/3 rounded-xl bg-[var(--bg-elevated)]" />
      <div className="mt-6 aspect-video w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
    </div>
  );
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-primary)]">
      <div
        aria-hidden="true"
        className="bg-architectural-dots pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_40%,transparent_100%)]"
      />

      <Navbar activeRouteSection="projects" />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<ProjectDetailFallback />}>
          <ProjectDetailContent params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
