"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const emptySubscribe = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Accessible dark/light theme toggle using `next-themes`.
 * Uses `useSyncExternalStore` to avoid hydration mismatches without effect state.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();

  const isDark = mounted ? resolvedTheme !== "light" : true;
  const nextTheme = isDark ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={
        mounted
          ? `Switch to ${nextTheme} mode`
          : "Toggle color theme"
      }
      title={mounted ? `Switch to ${nextTheme} mode` : "Toggle theme"}
      className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors duration-200 hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted ? (
          isDark ? (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: -30, scale: 0.85 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 30, scale: 0.85 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-center"
            >
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: 30, scale: 0.85 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -30, scale: 0.85 }}
              transition={{ duration: 0.16 }}
              className="flex items-center justify-center"
            >
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            </motion.span>
          )
        ) : (
          <span
            aria-hidden="true"
            className="h-[18px] w-[18px] rounded-full border border-[var(--border-strong)]"
          />
        )}
      </AnimatePresence>
    </button>
  );
}
