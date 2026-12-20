"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Route as RouteIcon,
  Settings,
  Share2,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { signOutAction } from "@/lib/auth/actions";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  admin: {
    displayName: string;
    email: string | null;
    label: string;
  };
  children: ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, badge: null },
  { href: "/admin/profile", label: "Profile", icon: User, badge: "6D" },
  { href: "/admin/skills", label: "Skills", icon: Cpu, badge: "6D" },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, badge: "6C" },
  { href: "/admin/resume", label: "Resume", icon: FileText, badge: "6D" },
  { href: "/admin/timeline", label: "Timeline", icon: RouteIcon, badge: "6D" },
  { href: "/admin/socials", label: "Social Links", icon: Share2, badge: "6D" },
  { href: "/admin/settings", label: "Settings", icon: Settings, badge: "6D" },
] as const;

function getPageTitle(pathname: string): string {
  const match = ADMIN_NAV_ITEMS.find((item) => item.href === pathname);
  if (match) return match.label;
  return "Dashboard";
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitle(pathname);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileDrawerOpen(false);
        setAccountMenuOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const renderSidebarLinks = (collapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Portfolio Studio navigation" className="flex-1 space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150",
              collapsed && "justify-center px-2",
              isActive
                ? "border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--text-primary)]"
                : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            )}
          >
            <Icon
              className={cn(
                "h-[18px] w-[18px] shrink-0 transition-colors",
                isActive
                  ? "text-[var(--accent-primary)]"
                  : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
              )}
              aria-hidden="true"
            />
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (collapsed: boolean, onNavigate?: () => void) => (
    <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
      <Link
        href="/"
        onClick={onNavigate}
        title={collapsed ? "View Portfolio" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]",
          collapsed && "justify-center px-2"
        )}
      >
        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        {!collapsed && <span>View Portfolio</span>}
      </Link>

      <form action={signOutAction}>
        <button
          type="submit"
          title={collapsed ? "Sign Out" : undefined}
          className={cn(
            "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          "hidden shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-[width] duration-200 lg:flex",
          sidebarCollapsed ? "w-[78px] px-3 py-5" : "w-64 p-5"
        )}
      >
        <div
          className={cn(
            "mb-6 flex items-center justify-between gap-2",
            sidebarCollapsed && "flex-col gap-3"
          )}
        >
          <Link
            href="/admin"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] font-heading text-sm font-bold text-[var(--accent-primary)]">
              PS
            </span>
            {!sidebarCollapsed && (
              <div>
                <p className="font-heading text-sm font-bold tracking-tight text-[var(--text-primary)]">
                  Portfolio Studio
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-secondary-text)]">
                  Admin Console
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderSidebarLinks(sidebarCollapsed)}
        {renderSidebarFooter(sidebarCollapsed)}
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Portfolio Studio navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] font-heading text-sm font-bold text-[var(--accent-primary)]">
                    PS
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
                      Portfolio Studio
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-secondary-text)]">
                      Admin Console
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {renderSidebarLinks(false, () => setMobileDrawerOpen(false))}
              {renderSidebarFooter(false, () => setMobileDrawerOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Portfolio Studio / {pageTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />

              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-left transition-colors hover:border-[var(--border-accent)]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary-soft)] font-mono text-xs font-semibold text-[var(--accent-primary)]">
                    PS
                  </span>
                  <div className="hidden sm:block">
                    <p className="text-xs font-semibold leading-none text-[var(--text-primary)]">
                      {admin.displayName}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-none text-[var(--text-muted)]">
                      {admin.label}
                    </p>
                  </div>
                  <ChevronDown
                    className="h-3.5 w-3.5 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 shadow-xl"
                  >
                    <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                        <ShieldCheck
                          className="h-3.5 w-3.5 text-[var(--accent-secondary)]"
                          aria-hidden="true"
                        />
                        <span>{admin.displayName}</span>
                      </div>
                      {admin.email && (
                        <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-muted)]">
                          {admin.email}
                        </p>
                      )}
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-secondary-text)]">
                        Allowlist Verified
                      </p>
                    </div>

                    <div className="pt-1.5">
                      <Link
                        href="/admin/settings"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      >
                        <Settings className="h-4 w-4" aria-hidden="true" />
                        <span>Studio Settings</span>
                      </Link>

                      <form action={signOutAction}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300"
                        >
                          <LogOut className="h-4 w-4" aria-hidden="true" />
                          <span>Sign Out</span>
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
