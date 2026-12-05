"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { portfolioConfig } from "@/config/portfolio";
import { IMPLEMENTED_SECTION_IDS, NAVIGATION_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface NavbarProps {
  /**
   * When provided (e.g. `"projects"` on detail pages), locks the active nav item
   * instead of tracking in-page homepage sections via IntersectionObserver.
   */
  activeRouteSection?: string;
}

export function Navbar({ activeRouteSection }: NavbarProps) {
  const isRouteLocked = Boolean(activeRouteSection);
  const [observedSection, setObservedSection] = useState<string>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection = activeRouteSection ?? observedSection;

  // Track which implemented section is currently in view on the homepage
  useEffect(() => {
    if (isRouteLocked) return;

    const sections = IMPLEMENTED_SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setObservedSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.08, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isRouteLocked]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3.5 py-2.5 shadow-[var(--shadow-nav)] backdrop-blur-md sm:px-5"
      >
        {/* Brand Identity */}
        <Link
          href="/#home"
          onClick={() => {
            setObservedSection("home");
            setMobileMenuOpen(false);
          }}
          className="group flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-1 py-1 transition-colors sm:gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] font-mono text-xs font-semibold tracking-wider text-[var(--accent-primary)] transition-transform duration-200 group-hover:scale-105">
            {portfolioConfig.brand.initials}
          </span>
          <span className="font-heading text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
            {portfolioConfig.brand.name}
          </span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-0.5 md:flex lg:gap-1">
          {NAVIGATION_ITEMS.map((item) => {
            const isImplemented = item.status === "implemented";
            const isActive = isImplemented && activeSection === item.id;

            if (!isImplemented) {
              return (
                <li key={item.id}>
                  <span
                    aria-disabled="true"
                    title={item.upcomingNote ?? "Coming soon"}
                    className="inline-flex h-10 cursor-not-allowed items-center gap-1.5 rounded-xl px-2 text-[13px] font-medium text-[var(--text-muted)] opacity-60 select-none lg:px-3 lg:text-sm"
                  >
                    <span>{item.label}</span>
                    <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] leading-none tracking-wide uppercase">
                      Soon
                    </span>
                  </span>
                </li>
              );
            }

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setObservedSection(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative isolate inline-flex h-10 items-center rounded-xl px-2 text-[13px] font-medium transition-colors duration-200 lg:px-3 lg:text-sm",
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 z-0 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors duration-200 hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/95 p-3 shadow-[var(--shadow-nav)] backdrop-blur-md md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAVIGATION_ITEMS.map((item) => {
                const isImplemented = item.status === "implemented";
                const isActive = isImplemented && activeSection === item.id;

                if (!isImplemented) {
                  return (
                    <li key={item.id}>
                      <div
                        aria-disabled="true"
                        className="flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-muted)] opacity-65"
                      >
                        <span>{item.label}</span>
                        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px]">
                          {item.upcomingNote ?? "Coming soon"}
                        </span>
                      </div>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => {
                        setObservedSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
