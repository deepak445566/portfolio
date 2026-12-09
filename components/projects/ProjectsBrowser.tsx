"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Check, ChevronDown, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { formatMessage } from "@/lib/format";
import type { Project } from "@/content/projects";
import { FolderCard } from "./FolderCard";

export type ProjectsBrowserLabels = {
  year: string;
  allYears: string;
  clearYear: string;
  /** ICU plural: "{count, plural, one {# project} other {# projects}}" */
  projectsCount: string;
  /** "Showing {shown} of {total} projects" */
  showing: string;
};

type Option = { value: number | null; label: string; count: number };

/** "All work" page body: year filter (custom listbox) + folder-card grid. */
export function ProjectsBrowser({
  projects,
  locale,
  labels,
}: {
  projects: Project[];
  locale: Locale;
  labels: ProjectsBrowserLabels;
}) {
  const [year, setYear] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const count = (n: number) => formatMessage(labels.projectsCount, { count: n }, locale);

  const options = useMemo<Option[]>(() => {
    const byYear = new Map<number, number>();
    for (const p of projects) byYear.set(p.year, (byYear.get(p.year) ?? 0) + 1);
    const years = [...byYear.keys()].sort((a, b) => b - a);
    return [
      { value: null, label: labels.allYears, count: projects.length },
      ...years.map((y) => ({ value: y, label: String(y), count: byYear.get(y) ?? 0 })),
    ];
  }, [projects, labels.allYears]);

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === year));
  const selected = options[selectedIndex];
  const visible = year === null ? projects : projects.filter((p) => p.year === year);

  const openList = () => {
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (i: number) => {
    setYear(options[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    }
  };

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1;
    if (e.key === "ArrowDown") setActive((i) => Math.min(last, i + 1));
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="relative w-full max-w-xs" ref={rootRef}>
          <span className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{labels.year}</span>
          {year !== null && (
            <button
              type="button"
              aria-label={labels.clearYear}
              title={labels.clearYear}
              onClick={() => setYear(null)}
              className="absolute end-0 top-0 inline-flex h-4 w-6 items-center justify-end text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <button
            ref={buttonRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={`${labels.year}: ${selected.label}`}
            onClick={() => (open ? setOpen(false) : openList())}
            onKeyDown={onButtonKey}
            className={`group flex min-h-[52px] w-full items-center gap-3 rounded-2xl border bg-card-bg px-4 py-3 text-start text-sm font-semibold outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 ${
              open ? "border-primary" : "border-border hover:border-border-strong"
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20" aria-hidden="true">
              <Calendar size={17} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-foreground">{selected.label}</span>
              <span className="block text-xs font-medium text-muted">{count(selected.count)}</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-muted">
              <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </span>
          </button>
          <AnimatePresence>
            {open && (
              <motion.ul
                ref={listRef}
                id={listId}
                role="listbox"
                tabIndex={-1}
                aria-label={labels.year}
                aria-activedescendant={`${listId}-${active}`}
                onKeyDown={onListKey}
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute start-0 top-full z-30 mt-2 max-h-72 w-full origin-top overflow-y-auto rounded-2xl border border-border bg-card-bg p-1.5 shadow-2xl shadow-black/20 outline-none"
              >
                {options.map((o, i) => {
                  const isSelected = i === selectedIndex;
                  return (
                    <li
                      key={o.label}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => choose(i)}
                      onPointerMove={() => setActive(i)}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                        i === active ? "bg-foreground/5" : ""
                      } ${isSelected ? "text-primary" : "text-foreground"}`}
                    >
                      <span className="min-w-0 flex-1 truncate">{o.label}</span>
                      <span className="font-mono text-xs font-medium text-muted">{o.count}</span>
                      <span className="flex w-4 justify-center" aria-hidden="true">
                        {isSelected && <Check size={15} aria-hidden="true" />}
                      </span>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {formatMessage(labels.showing, { shown: visible.length, total: projects.length }, locale)}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((project, i) => (
          <FolderCard key={project.slug} project={project} index={i} locale={locale} headingLevel="h2" />
        ))}
      </div>
    </>
  );
}
