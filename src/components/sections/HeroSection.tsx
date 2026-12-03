"use client";

import { useState } from "react";
import { ArrowRight, Clock, FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { portfolioConfig } from "@/config/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Button } from "@/components/ui/Button";
import { NeuralNetworkCanvas } from "@/components/ui/NeuralNetworkCanvas";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { useResumePreview } from "@/components/resume/ResumePreviewContext";
import type { HeroCtaConfig } from "@/types/portfolio";

export function HeroSection() {
  const { hero, socialLinks } = portfolioConfig;
  const { available: resumeAvailable, openPreview } = useResumePreview();
  const [selectedUpcomingCta, setSelectedUpcomingCta] =
    useState<HeroCtaConfig | null>(null);

  const handleUpcomingClick = (cta: HeroCtaConfig) => {
    setSelectedUpcomingCta((current) =>
      current?.targetSectionId === cta.targetSectionId ? null : cta
    );
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-name"
      className="relative scroll-mt-24 pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        {/* Left Column — Personal Introduction & CTAs */}
        <div className="flex flex-col items-start">
          {hero.availability.enabled && (
            <Reveal immediate delay={0}>
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] shadow-xs">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-secondary)] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
                </span>
                <span>{hero.availability.label}</span>
              </div>
            </Reveal>
          )}

          <Reveal immediate delay={0.05}>
            <p className="mb-2 font-mono text-sm font-medium tracking-wide text-[var(--accent-secondary-text)]">
              {hero.greeting}
            </p>
          </Reveal>

          <Reveal immediate delay={0.1}>
            <h1
              id="hero-name"
              className="font-heading text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
            >
              {hero.name}
            </h1>
          </Reveal>

          <Reveal immediate delay={0.15}>
            <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-[var(--text-secondary)] sm:text-3xl lg:text-[2.25rem]">
              {hero.headline.replace(/\.$/, "")}
              <span className="text-[var(--accent-primary)]">.</span>
            </p>
          </Reveal>

          <Reveal immediate delay={0.2}>
            <p className="mt-4 font-mono text-xs tracking-wide text-[var(--text-muted)] sm:text-sm">
              {hero.subtitle}
            </p>
          </Reveal>

          <Reveal immediate delay={0.25}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
              {hero.introduction}
            </p>
          </Reveal>

          {/* Primary & Secondary CTAs */}
          <Reveal immediate delay={0.3} className="mt-8 w-full sm:w-auto">
            <div className="flex flex-wrap items-center gap-3.5">
              {hero.primaryCta.status === "implemented" ? (
                <a
                  href={hero.primaryCta.href ?? "#projects"}
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-transparent bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)] sm:text-[15px]"
                >
                  <span>{hero.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => handleUpcomingClick(hero.primaryCta)}
                  title={`${hero.primaryCta.label} — ${hero.primaryCta.upcomingLabel}`}
                  aria-expanded={
                    selectedUpcomingCta?.targetSectionId ===
                    hero.primaryCta.targetSectionId
                  }
                >
                  <span>{hero.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}

              {hero.secondaryCta.status === "implemented" ? (
                resumeAvailable ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={(event) => openPreview(event.currentTarget)}
                  >
                    <FileText
                      className="h-4 w-4 text-[var(--accent-secondary-text)]"
                      aria-hidden="true"
                    />
                    <span>{hero.secondaryCta.label}</span>
                  </Button>
                ) : (
                  <a
                    href={hero.secondaryCta.href ?? "#resume"}
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)] sm:text-[15px]"
                  >
                    <FileText
                      className="h-4 w-4 text-[var(--accent-secondary-text)]"
                      aria-hidden="true"
                    />
                    <span>{hero.secondaryCta.label}</span>
                  </a>
                )
              ) : (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => handleUpcomingClick(hero.secondaryCta)}
                  title={`${hero.secondaryCta.label} — ${hero.secondaryCta.upcomingLabel}`}
                  aria-expanded={
                    selectedUpcomingCta?.targetSectionId ===
                    hero.secondaryCta.targetSectionId
                  }
                >
                  <FileText
                    className="h-4 w-4 text-[var(--accent-secondary-text)]"
                    aria-hidden="true"
                  />
                  <span>{hero.secondaryCta.label}</span>
                </Button>
              )}
            </div>
          </Reveal>

          {/* Upcoming Availability Notice (prevents broken routes) */}
          <AnimatePresence>
            {selectedUpcomingCta && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 flex w-full max-w-xl items-start justify-between gap-3 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] p-3.5 text-sm shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-medium text-[var(--text-primary)]">
                      {selectedUpcomingCta.label} ·{" "}
                      <span className="font-mono text-xs text-[var(--accent-secondary-text)]">
                        {selectedUpcomingCta.upcomingLabel}
                      </span>
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {selectedUpcomingCta.upcomingDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-0.5">
                      <a
                        href="#about"
                        onClick={() => setSelectedUpcomingCta(null)}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
                      >
                        Explore About Me
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <a
                        href="#skills"
                        onClick={() => setSelectedUpcomingCta(null)}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent-secondary-text)] underline-offset-4 hover:underline"
                      >
                        View Technical Skills
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUpcomingCta(null)}
                  aria-label="Dismiss availability notice"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Social Links */}
          <Reveal immediate delay={0.35} className="mt-8">
            <SocialLinks links={socialLinks} mode="show-disabled" />
          </Reveal>
        </div>

        {/* Right Column — Interactive Neural Network Visualization */}
        <Reveal
          immediate
          delay={0.18}
          className="flex w-full justify-center lg:justify-end"
        >
          <NeuralNetworkCanvas />
        </Reveal>
      </div>
    </section>
  );
}
