"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { tools } from "@/lib/tools";

/**
 * Site-wide search dialog. The header search icon and the mobile bottom-dock
 * Search tab open this on EVERY page — the old behaviour jumped to the
 * homepage (/#search), which on phones pointed at a hidden desktop hero and
 * looked like a dead button. Same matching as the hero search.
 */
export function SiteSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return tools
      .filter((tool) => `${tool.title} ${tool.description} ${tool.keywords.join(" ")}`.toLowerCase().includes(normalized))
      .slice(0, 8);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlight(-1);
      inputRef.current?.focus();
    }
  }, [open ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const goTo = (index: number) => {
    const target = matches[index];
    if (target) {
      onClose();
      router.push(target.href);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Search tools" className="fixed inset-0 z-[70]">
      <button type="button" aria-label="Close search" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="relative mx-auto mt-20 w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:mt-24">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (matches.length) goTo(highlight >= 0 ? highlight : 0);
          }}
        >
          <div className="flex items-center gap-2 border-b border-outline-variant px-4 py-3">
            <Icon name="search" className="h-5 w-5 shrink-0 text-outline" />
            <label htmlFor="site-search-input" className="sr-only">
              Search tools
            </label>
            <input
              id="site-search-input"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setHighlight(-1);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setHighlight((current) => Math.min(current + 1, matches.length - 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setHighlight((current) => Math.max(current - 1, -1));
                } else if (event.key === "Enter") {
                  const target = highlight >= 0 ? matches[highlight] : matches[0];
                  if (target) {
                    event.preventDefault();
                    goTo(highlight >= 0 ? highlight : 0);
                  }
                }
              }}
              placeholder="Search tools…"
              autoComplete="off"
              className="w-full bg-transparent font-body-md text-body-md text-on-surface outline-none placeholder:text-outline"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={onClose}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-outline transition-colors hover:bg-surface-container-high hover:text-on-surface"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </form>
        <div role="listbox" className="max-h-[60vh] overflow-y-auto">
          {query.trim().length === 0 ? (
            <p className="px-4 py-3 text-sm text-on-surface-variant">Try “BMI Calculator”, “EMI” or “Word Counter”.</p>
          ) : matches.length ? (
            matches.map((tool, index) => (
              <button
                key={tool.id}
                type="button"
                role="option"
                aria-selected={highlight === index}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => goTo(index)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-colors ${
                  highlight === index ? "bg-primary-fixed" : ""
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-on-surface">{tool.title}</span>
                  <span className="block truncate text-on-surface-variant">{tool.description}</span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-primary">
                  →
                </span>
              </button>
            ))
          ) : (
            <p className="px-4 py-3 text-sm text-on-surface-variant">No tools found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
