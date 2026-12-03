"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getResumeConfig, isResumeAvailable } from "@/lib/resume";
import type { ResumeConfig } from "@/types/portfolio";
import { ResumePreviewModal } from "@/components/resume/ResumePreviewModal";

interface ResumePreviewContextValue {
  resume: ResumeConfig;
  available: boolean;
  isOpen: boolean;
  openPreview: (triggerEl?: HTMLElement | null) => void;
  closePreview: () => void;
}

const ResumePreviewContext = createContext<ResumePreviewContextValue | null>(
  null
);

interface ResumePreviewProviderProps {
  children: ReactNode;
  resumeOverride?: ResumeConfig;
}

/**
 * Provides a single shared Resume Preview Modal instance across the page
 * (used by both the Hero CTA and the Resume Section card).
 */
export function ResumePreviewProvider({
  children,
  resumeOverride,
}: ResumePreviewProviderProps) {
  const resume = getResumeConfig(resumeOverride);
  const available = isResumeAvailable(resume);
  const [isOpen, setIsOpen] = useState(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const openPreview = useCallback(
    (triggerEl?: HTMLElement | null) => {
      if (!available) return;
      lastTriggerRef.current =
        triggerEl ?? (document.activeElement as HTMLElement | null);
      setIsOpen(true);
    },
    [available]
  );

  const closePreview = useCallback(() => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const value = useMemo(
    () => ({
      resume,
      available,
      isOpen,
      openPreview,
      closePreview,
    }),
    [resume, available, isOpen, openPreview, closePreview]
  );

  return (
    <ResumePreviewContext.Provider value={value}>
      {children}
      {available && (
        <ResumePreviewModal
          isOpen={isOpen}
          resume={resume}
          onClose={closePreview}
        />
      )}
    </ResumePreviewContext.Provider>
  );
}

export function useResumePreview(): ResumePreviewContextValue {
  const ctx = useContext(ResumePreviewContext);
  if (!ctx) {
    throw new Error(
      "useResumePreview must be used within a ResumePreviewProvider"
    );
  }
  return ctx;
}
