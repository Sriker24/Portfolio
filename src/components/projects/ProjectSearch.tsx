"use client";

import { Search, X } from "lucide-react";

interface ProjectSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function ProjectSearch({ query, onQueryChange }: ProjectSearchProps) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <label htmlFor="project-search-input" className="sr-only">
        Search projects by title, description, technology, or category
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
      />
      <input
        id="project-search-input"
        type="text"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search projects or tech..."
        className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-200 hover:border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:outline-none"
      />
      {query.length > 0 && (
        <button
          type="button"
          onClick={() => onQueryChange("")}
          aria-label="Clear project search"
          className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
