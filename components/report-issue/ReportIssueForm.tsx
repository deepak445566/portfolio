"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bug,
  CircleCheck,
  CircleExclamationPoint,
  CircleQuestionMark,
  FileImage,
  FileVideoCamera,
  Lightbulb,
  LoaderCircle,
  Mail,
  Palette,
  Plus,
  RotateCcw,
  Send,
  Shield,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { makeT, type Translator } from "@/lib/format";
import { href, type Locale } from "@/lib/i18n";
import { site } from "@/content/site";
import type { AppMessages } from "@/lib/messages";

/* ------------------------------------------------------------------ *
 * Limits & options (same as the original form)
 * ------------------------------------------------------------------ */

const LIMITS = {
  name: 100,
  project: 200,
  title: 200,
  description: 5000,
  steps: 3000,
  expectedResult: 2000,
  actualResult: 2000,
  additionalNotes: 2000,
} as const;
const MAX_STEPS = 10;
const MAX_FILES = 5;
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm", "video/quicktime"];
const DRAFT_KEY = "report-issue-draft";

const issueTypes = [
  { value: "bug", icon: Bug },
  { value: "performance", icon: Zap },
  { value: "ui-ux", icon: Palette },
  { value: "feature", icon: Lightbulb },
  { value: "security", icon: Shield },
  { value: "other", icon: CircleQuestionMark },
] as const;
const firstNoticedOptions = ["today", "yesterday", "this-week", "earlier", "not-sure"] as const;
const frequencyOptions = ["every-time", "sometimes", "rarely", "only-once"] as const;

/* ------------------------------------------------------------------ *
 * Form state
 * ------------------------------------------------------------------ */

type Step = { id: number; text: string };

type Values = {
  name: string;
  project: string;
  issueType: string;
  title: string;
  description: string;
  steps: Step[];
  expectedResult: string;
  actualResult: string;
  firstNoticed: string;
  frequency: string;
  additionalNotes: string;
};

type FieldKey = keyof Values;
type Errors = Partial<Record<FieldKey, string>>;

/** Order used for the error summary and for focusing the first invalid field. */
const fieldOrder: FieldKey[] = [
  "name",
  "project",
  "issueType",
  "title",
  "description",
  "steps",
  "expectedResult",
  "actualResult",
  "firstNoticed",
  "frequency",
  "additionalNotes",
];
const requiredFields = ["name", "project", "issueType", "title", "description", "firstNoticed", "frequency"] as const;

let stepSeq = 0;
const newStep = (text = ""): Step => ({ id: ++stepSeq, text });

function emptyValues(): Values {
  return {
    name: "",
    project: "",
    issueType: "",
    title: "",
    description: "",
    steps: [newStep()],
    expectedResult: "",
    actualResult: "",
    firstNoticed: "",
    frequency: "",
    additionalNotes: "",
  };
}

const stepsText = (steps: Step[]) =>
  steps
    .map((s) => s.text.trim())
    .filter(Boolean)
    .join("\n");

function hasContent(v: Values) {
  return fieldOrder.some((key) => (key === "steps" ? stepsText(v.steps).length > 0 : (v[key] as string).trim().length > 0));
}

function validate(v: Values, t: Translator): Errors {
  const e: Errors = {};
  const req = (key: FieldKey, value: string, message: string) => {
    if (!value.trim()) e[key] = message;
  };
  const max = (key: keyof typeof LIMITS, value: string, message: string) => {
    if (!e[key] && value.length > LIMITS[key]) e[key] = message;
  };
  req("name", v.name, t("errors.nameRequired"));
  max("name", v.name, t("errors.nameMax"));
  req("project", v.project, t("errors.projectRequired"));
  max("project", v.project, t("errors.projectMax"));
  req("issueType", v.issueType, t("errors.issueTypeRequired"));
  req("title", v.title, t("errors.titleRequired"));
  max("title", v.title, t("errors.titleMax"));
  req("description", v.description, t("errors.descriptionRequired"));
  max("description", v.description, t("errors.descriptionMax"));
  max("steps", stepsText(v.steps), t("errors.stepsMax"));
  max("expectedResult", v.expectedResult, t("errors.expectedMax"));
  max("actualResult", v.actualResult, t("errors.actualMax"));
  req("firstNoticed", v.firstNoticed, t("errors.firstNoticedRequired"));
  req("frequency", v.frequency, t("errors.frequencyRequired"));
  max("additionalNotes", v.additionalNotes, t("errors.additionalNotesMax"));
  return e;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ------------------------------------------------------------------ *
 * Sending the report
 * ------------------------------------------------------------------ */

type Report = {
  reference: string;
  values: Values;
  files: File[];
};

/** Plain-text version of the report, written with the visitor's language labels. */
function reportText({ reference, values: v, files }: Report, t: Translator) {
  const lines: string[] = [];
  const add = (label: string, value: string) => {
    if (value.trim()) lines.push(`${label}: ${value.trim()}`);
  };
  add(t("fields.name"), v.name);
  add(t("fields.project"), v.project);
  add(t("fields.issueType"), t(`issueTypes.${v.issueType}`));
  add(t("fields.firstNoticed"), t(`firstNoticedOptions.${v.firstNoticed}`));
  add(t("fields.frequency"), t(`frequencyOptions.${v.frequency}`));
  lines.push("", `${t("fields.title")}:`, v.title.trim(), "", `${t("fields.description")}:`, v.description.trim());
  const steps = v.steps.map((s) => s.text.trim()).filter(Boolean);
  if (steps.length) lines.push("", `${t("fields.steps")}:`, ...steps.map((s, i) => `${i + 1}. ${s}`));
  if (v.expectedResult.trim()) lines.push("", `${t("fields.expected")}:`, v.expectedResult.trim());
  if (v.actualResult.trim()) lines.push("", `${t("fields.actual")}:`, v.actualResult.trim());
  if (v.additionalNotes.trim()) lines.push("", `${t("fields.notesLabel")}:`, v.additionalNotes.trim());
  if (files.length) lines.push("", `${t("upload.listLabel")}:`, ...files.map((f) => `- ${f.name} (${formatSize(f.size)})`));
  lines.push("", "—", t("success.reference", { reference }));
  return lines.join("\n");
}

/**
 * 🔌 WHERE TO PLUG IN A REAL BACKEND
 * The original site posts the report to its own API. This clone has no backend, so the report is handed to
 * the visitor's email app with a prefilled `mailto:` addressed to `site.email` (content/site.ts).
 * Attachments can't be added to a mailto link, so the success screen reminds the visitor to attach them.
 *
 * To use an API instead, replace the body of this function, for example:
 *
 *   const body = new FormData();
 *   body.append("report", JSON.stringify({ ...report.values, steps: report.values.steps.map((s) => s.text), reference: report.reference }));
 *   report.files.forEach((file) => body.append("attachments", file));
 *   const res = await fetch("/api/report-issue", { method: "POST", body });
 *   if (res.status === 503) throw new ReportError("serviceUnavailable");
 *   if (!res.ok) throw new ReportError("server");
 *
 * and add the matching route handler in app/api/report-issue/route.ts.
 * Return "" when there is no mailto link, so the success screen hides the "Open email again" button.
 */
async function sendReport(report: Report, t: Translator, subjectPrefix: string): Promise<string> {
  const subject = `[${subjectPrefix} ${report.reference}] ${report.values.title.trim()} — ${report.values.project.trim()}`;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(reportText(report, t))}`;
  window.location.href = mailto;
  return mailto;
}

class ReportError extends Error {
  kind: "server" | "serviceUnavailable";
  constructor(kind: "server" | "serviceUnavailable") {
    super(kind);
    this.kind = kind;
  }
}

/* ------------------------------------------------------------------ *
 * Class names (copied from the original markup)
 * ------------------------------------------------------------------ */

const labelCls =
  "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50";
const inputCls =
  "w-full min-w-0 rounded-lg border border-input px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 h-11 bg-background";
const textareaCls =
  "flex field-sizing-content w-full rounded-lg border border-input px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";
const buttonBase =
  "group/button inline-flex items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-primary text-primary-foreground hover:bg-primary/80 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2";
const submitCls = "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-primary text-primary-foreground hover:bg-primary/80 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 h-12 w-full cursor-pointer gap-2 rounded-xl text-base font-semibold sm:w-auto sm:px-8";
const ringWithin =
  "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background focus-within:outline-none";

/* ------------------------------------------------------------------ *
 * Component
 * ------------------------------------------------------------------ */

export function ReportIssueForm({
  locale,
  messages,
  extra,
}: {
  locale: Locale;
  messages: AppMessages["ReportIssue"];
  extra: AppMessages["ReportIssueExtra"];
}) {
  const t = useMemo(() => makeT(messages, locale), [messages, locale]);
  const x = useMemo(() => makeT(extra, locale), [extra, locale]);
  const uid = useId();
  const ids = {
    stepsLabel: `${uid}-steps-label`,
    stepsHint: `${uid}-steps-hint`,
    stepsCount: `${uid}-steps-count`,
    file: `${uid}-file`,
    fileHint: `${uid}-file-hint`,
  };

  const [values, setValues] = useState<Values>(emptyValues);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState<Values | null>(null);
  const [draftChecked, setDraftChecked] = useState(false);
  const [success, setSuccess] = useState<{ reference: string; mailto: string; fileCount: number } | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef(new Map<number, HTMLInputElement>());
  const focusStep = useRef<number | null>(null);

  // Errors are only shown after the first submit attempt; then they update live.
  const errors = useMemo<Errors>(() => (attempted ? validate(values, t) : {}), [attempted, values, t]);
  const remaining = requiredFields.filter((key) => !values[key].trim()).length;
  const stepsLength = stepsText(values.steps).length;

  /* ---------- draft (localStorage) ---------- */

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<Omit<Values, "steps">> & { steps?: string[] };
        const restored: Values = {
          ...emptyValues(),
          ...(Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === "string")) as Partial<
            Omit<Values, "steps">
          >),
          steps: Array.isArray(saved.steps) && saved.steps.length ? saved.steps.map((s) => newStep(String(s))) : [newStep()],
        };
        if (hasContent(restored)) setDraft(restored);
      }
    } catch {
      window.localStorage.removeItem(DRAFT_KEY);
    }
    setDraftChecked(true);
  }, []);

  useEffect(() => {
    // Wait until the visitor has answered the "restore draft?" notice, so an old draft isn't overwritten.
    if (!draftChecked || draft || success) return;
    const timer = window.setTimeout(() => {
      try {
        if (hasContent(values)) {
          window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, steps: values.steps.map((s) => s.text) }));
        } else {
          window.localStorage.removeItem(DRAFT_KEY);
        }
      } catch {
        /* storage full or blocked: drafts are optional */
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [values, draftChecked, draft, success]);

  function restoreDraft() {
    if (draft) setValues(draft);
    setDraft(null);
  }

  function discardDraft() {
    window.localStorage.removeItem(DRAFT_KEY);
    setDraft(null);
  }

  /* ---------- fields ---------- */

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setFormError("");
  }

  /* ---------- steps ---------- */

  useEffect(() => {
    if (focusStep.current === null) return;
    stepRefs.current.get(focusStep.current)?.focus();
    focusStep.current = null;
  }, [values.steps]);

  function updateSteps(next: Step[], focusId?: number) {
    if (focusId !== undefined) focusStep.current = focusId;
    set("steps", next.length ? next : [newStep()]);
  }

  function insertStep(at: number) {
    if (values.steps.length >= MAX_STEPS) return;
    const step = newStep();
    updateSteps([...values.steps.slice(0, at), step, ...values.steps.slice(at)], step.id);
  }

  function removeStep(index: number) {
    const next = values.steps.filter((_, i) => i !== index);
    updateSteps(next, next[Math.max(0, index - 1)]?.id);
  }

  function onStepKeyDown(e: KeyboardEvent<HTMLInputElement>, index: number) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      insertStep(index + 1);
    } else if (e.key === "Backspace" && !values.steps[index].text && values.steps.length > 1) {
      e.preventDefault();
      removeStep(index);
    }
  }

  function onStepPaste(e: ClipboardEvent<HTMLInputElement>, index: number) {
    const text = e.clipboardData.getData("text");
    if (!/\r?\n/.test(text.trim())) return;
    e.preventDefault();
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, "").trim())
      .filter(Boolean);
    if (!lines.length) return;
    const current = values.steps[index];
    const keepCurrent = current.text.trim().length > 0;
    const room = MAX_STEPS - values.steps.length + (keepCurrent ? 0 : 1);
    const added = lines.slice(0, Math.max(0, room)).map((line) => newStep(line));
    if (!added.length) return;
    const next = [
      ...values.steps.slice(0, index),
      ...(keepCurrent ? [current] : []),
      ...added,
      ...values.steps.slice(index + 1),
    ];
    updateSteps(next, added[added.length - 1].id);
  }

  /* ---------- files ---------- */

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const incoming = Array.from(list);
    const valid = incoming.filter((f) => ACCEPTED_TYPES.includes(f.type) && f.size <= MAX_FILE_SIZE);
    const rejected = incoming.filter((f) => !valid.includes(f));
    if (rejected.length === 1) setFileError(t("errors.fileValidationSingle", { name: rejected[0].name }));
    else if (rejected.length > 1) setFileError(t("errors.fileValidationMultiple", { count: rejected.length }));
    else setFileError("");
    setFiles((current) => {
      const known = new Set(current.map((f) => `${f.name}:${f.size}:${f.lastModified}`));
      const fresh = valid.filter((f) => !known.has(`${f.name}:${f.size}:${f.lastModified}`));
      return [...current, ...fresh].slice(0, MAX_FILES);
    });
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  /* ---------- submit ---------- */

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setAttempted(true);
    setFormError("");
    const found = validate(values, t);
    const invalid = fieldOrder.filter((key) => found[key]);
    if (invalid.length) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${invalid[0]}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    const reference = `RI-${Date.now().toString(36).toUpperCase()}`;
    try {
      const mailto = await sendReport({ reference, values, files }, t, x("emailSubject"));
      window.localStorage.removeItem(DRAFT_KEY);
      setSuccess({ reference, mailto, fileCount: files.length });
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setFormError(err instanceof ReportError && err.kind === "serviceUnavailable" ? t("errors.serviceUnavailable") : t("errors.server"));
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------- success ---------- */

  if (success) {
    return (
      <div ref={topRef} className="scroll-mt-28">
        <div role="status" aria-live="polite" className="rounded-2xl border border-border bg-card p-6 text-center sm:p-8 md:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CircleCheck className="size-7" aria-hidden="true" />
          </span>
          <h2 className="font-display mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{t("success.title")}</h2>
          <p className="mx-auto mt-3 max-w-[56ch] leading-relaxed text-muted">{t("success.description")}</p>
          {success.mailto && <p className="mx-auto mt-3 max-w-[56ch] text-sm leading-relaxed text-muted">{x("emailOpened")}</p>}
          {success.mailto && success.fileCount > 0 && (
            <p className="mx-auto mt-4 max-w-[56ch] rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm leading-relaxed text-foreground">
              {x("attachReminder", { count: success.fileCount })}
            </p>
          )}
          <p className="mt-5 font-mono text-xs text-muted" dir="ltr">
            {t("success.reference", { reference: success.reference })}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={href(locale)} className={`${buttonBase} h-11 gap-2 rounded-xl px-6 text-sm font-semibold`}>
              <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
              {t("success.backButton")}
            </Link>
            {success.mailto && (
              <a
                href={success.mailto}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-foreground/5"
              >
                <Mail className="size-4" aria-hidden="true" />
                {x("openAgain")}
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- form ---------- */

  const requiredMark = (
    <>
      {" "}
      <span aria-hidden="true" className="text-destructive">
        *
      </span>
      <span className="sr-only">({t("required")})</span>
    </>
  );
  const optionalMark = (
    <>
      {" "}
      <span className="font-normal text-muted">({t("optional")})</span>
    </>
  );

  const field = (
    key: "name" | "project" | "title" | "description" | "expectedResult" | "actualResult" | "additionalNotes",
    opts: { id: string; label: string; placeholder: string; required?: boolean; textarea?: "lg" | "sm"; autoComplete?: string },
  ) => {
    const error = errors[key];
    const countId = `${opts.id}-count`;
    const errorId = `${opts.id}-error`;
    const common = {
      id: opts.id,
      name: key,
      placeholder: opts.placeholder,
      maxLength: LIMITS[key],
      value: values[key],
      "aria-describedby": error ? `${countId} ${errorId}` : countId,
      "aria-invalid": error ? true : undefined,
      "data-field": key,
    };
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label data-slot="label" htmlFor={opts.id} className={labelCls}>
            {opts.label}
            {opts.required ? requiredMark : optionalMark}
          </label>
          <span id={countId} className="text-xs tabular-nums text-muted">
            {values[key].length}/{LIMITS[key]}
          </span>
        </div>
        {opts.textarea ? (
          <textarea
            data-slot="textarea"
            className={`${textareaCls} ${opts.textarea === "lg" ? "min-h-[120px]" : "min-h-[80px]"} resize-y bg-background`}
            onChange={(e) => set(key, e.target.value)}
            {...common}
          />
        ) : (
          <input
            data-slot="input"
            className={inputCls}
            autoComplete={opts.autoComplete}
            onChange={(e) => set(key, e.target.value)}
            {...common}
          />
        )}
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </div>
    );
  };

  const choiceGroup = (
    key: "firstNoticed" | "frequency",
    legend: string,
    options: readonly string[],
    labels: "firstNoticedOptions" | "frequencyOptions",
  ) => {
    const error = errors[key];
    const errorId = `${uid}-${key}-error`;
    return (
      <fieldset className="space-y-3" aria-describedby={error ? errorId : undefined}>
        <legend className="text-sm font-medium text-foreground">
          {legend}
          {requiredMark}
        </legend>
        <div className="flex flex-wrap gap-2">
          {options.map((option, i) => {
            const checked = values[key] === option;
            return (
              <label
                key={option}
                className={`flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors duration-200 hover:border-primary/60 hover:text-foreground ${ringWithin} ${
                  checked ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted"
                }`}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name={key}
                  value={option}
                  checked={checked}
                  onChange={() => set(key, option)}
                  data-field={i === 0 ? key : undefined}
                />
                <span>{t(`${labels}.${option}`)}</span>
              </label>
            );
          })}
        </div>
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </fieldset>
    );
  };

  const submitIcon = submitting ? (
    <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
  ) : (
    <Send className="size-5" aria-hidden="true" />
  );

  return (
    <div ref={topRef} className="scroll-mt-28">
      {draft && (
        <div
          role="status"
          className="mb-6 flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-foreground">
            <RotateCcw className="size-4 shrink-0 text-primary" aria-hidden="true" />
            {t("draft.notice")}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={restoreDraft} className={`${buttonBase} h-9 cursor-pointer gap-2 rounded-lg px-3 text-sm font-semibold`}>
              {t("draft.restore")}
            </button>
            <button
              type="button"
              onClick={discardDraft}
              className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border px-3 text-sm font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground"
            >
              {t("draft.dismiss")}
            </button>
          </div>
        </div>
      )}

      <form ref={formRef} noValidate className="min-w-0" onSubmit={onSubmit}>
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 md:p-10">
          {attempted && Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="mb-8 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <CircleExclamationPoint className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>{t("form.errorSummary", { count: Object.keys(errors).length })}</p>
            </div>
          )}

          <div className="space-y-10">
            {/* 01 — Client information */}
            <section aria-labelledby="ri-section-client" className="space-y-6">
              <SectionHead num={t("sections.numClient")} id="ri-section-client" title={t("sections.clientInfo")} sub={t("sections.clientInfoSub")} />
              <div className="grid gap-6 sm:grid-cols-2">
                {field("name", {
                  id: "report-name",
                  label: t("fields.name"),
                  placeholder: t("fields.namePlaceholder"),
                  required: true,
                  autoComplete: "name",
                })}
                {field("project", {
                  id: "report-project",
                  label: t("fields.project"),
                  placeholder: t("fields.projectPlaceholder"),
                  required: true,
                  autoComplete: "organization",
                })}
              </div>
            </section>

            {/* 02 — Issue details */}
            <section aria-labelledby="ri-section-details" className="space-y-6 border-t border-border pt-10">
              <SectionHead num={t("sections.numDetails")} id="ri-section-details" title={t("sections.issueDetails")} sub={t("sections.issueDetailsSub")} />

              <fieldset className="space-y-3" aria-describedby={errors.issueType ? `${uid}-issueType-error` : undefined}>
                <legend className="text-sm font-medium text-foreground">
                  {t("fields.issueType")}
                  {requiredMark}
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                  {issueTypes.map(({ value, icon: Icon }, i) => {
                    const checked = values.issueType === value;
                    return (
                      <label
                        key={value}
                        className={`relative flex min-h-[44px] cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center transition-colors duration-200 hover:border-primary/50 hover:bg-primary/5 ${ringWithin} ${
                          checked ? "border-primary bg-primary/10" : "border-border bg-card"
                        }`}
                      >
                        <input
                          className="sr-only"
                          type="radio"
                          name="issueType"
                          value={value}
                          checked={checked}
                          onChange={() => set("issueType", value)}
                          data-field={i === 0 ? "issueType" : undefined}
                        />
                        <Icon className={`size-6 ${checked ? "text-primary" : "text-muted"}`} aria-hidden="true" />
                        <span className={`text-sm font-medium ${checked ? "text-foreground" : "text-muted"}`}>{t(`issueTypes.${value}`)}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.issueType && <FieldError id={`${uid}-issueType-error`}>{errors.issueType}</FieldError>}
              </fieldset>

              {field("title", { id: "report-title", label: t("fields.title"), placeholder: t("fields.titlePlaceholder"), required: true })}
              {field("description", {
                id: "report-description",
                label: t("fields.description"),
                placeholder: t("fields.descriptionPlaceholder"),
                required: true,
                textarea: "lg",
              })}

              {/* Steps to reproduce: one input per step */}
              <div className="space-y-2" role="group" aria-labelledby={ids.stepsLabel} aria-describedby={`${ids.stepsHint} ${ids.stepsCount}`}>
                <div className="flex items-center justify-between gap-2">
                  <p id={ids.stepsLabel} className="text-sm font-medium text-foreground">
                    {t("fields.steps")}
                    {optionalMark}
                  </p>
                  <span id={ids.stepsCount} className="text-xs tabular-nums text-muted">
                    {stepsLength}/{LIMITS.steps}
                  </span>
                </div>
                <p id={ids.stepsHint} className="text-xs leading-relaxed text-muted">
                  {t("steps.hint")}
                </p>
                <div className="space-y-2">
                  {values.steps.map((step, i) => (
                    <div key={step.id} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-sm font-semibold text-primary"
                      >
                        {i + 1}
                      </span>
                      <input
                        ref={(el) => {
                          if (el) stepRefs.current.set(step.id, el);
                          else stepRefs.current.delete(step.id);
                        }}
                        className="h-11 w-full min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-base md:text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        type="text"
                        aria-label={t("steps.stepLabel", { index: i + 1 })}
                        aria-invalid={errors.steps ? true : undefined}
                        placeholder={t("fields.stepsPlaceholder")}
                        maxLength={LIMITS.steps}
                        value={step.text}
                        data-field={i === 0 ? "steps" : undefined}
                        onChange={(e) =>
                          set(
                            "steps",
                            values.steps.map((s) => (s.id === step.id ? { ...s, text: e.target.value } : s)),
                          )
                        }
                        onKeyDown={(e) => onStepKeyDown(e, i)}
                        onPaste={(e) => onStepPaste(e, i)}
                      />
                      {values.steps.length > 1 && (
                        <button
                          type="button"
                          aria-label={t("steps.removeStep", { index: i + 1 })}
                          onClick={() => removeStep(i)}
                          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {values.steps.length >= MAX_STEPS && <p className="text-xs text-muted">{t("steps.limit", { max: MAX_STEPS })}</p>}
                <button
                  type="button"
                  disabled={values.steps.length >= MAX_STEPS}
                  onClick={() => insertStep(values.steps.length)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-sm font-medium text-muted transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {t("fields.addStep")}
                </button>
                {errors.steps && <FieldError id={`${uid}-steps-error`}>{errors.steps}</FieldError>}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {field("expectedResult", {
                  id: "report-expected",
                  label: t("fields.expected"),
                  placeholder: t("fields.expectedPlaceholder"),
                  textarea: "sm",
                })}
                {field("actualResult", {
                  id: "report-actual",
                  label: t("fields.actual"),
                  placeholder: t("fields.actualPlaceholder"),
                  textarea: "sm",
                })}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {choiceGroup("firstNoticed", t("fields.firstNoticed"), firstNoticedOptions, "firstNoticedOptions")}
                {choiceGroup("frequency", t("fields.frequency"), frequencyOptions, "frequencyOptions")}
              </div>
            </section>

            {/* 03 — Attachments */}
            <section aria-labelledby="ri-section-attachments" className="space-y-6 border-t border-border pt-10">
              <SectionHead
                num={t("sections.numAttachments")}
                id="ri-section-attachments"
                title={t("sections.attachments")}
                sub={t("sections.attachmentsSub")}
              />
              <div className="space-y-3">
                <div
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
                  }}
                  onDrop={onDrop}
                >
                  <label
                    htmlFor={ids.file}
                    className={`relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 transition-colors duration-200 hover:border-primary/50 hover:bg-primary/5 ${ringWithin} ${
                      dragging ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                      <Upload className="size-5 text-primary" aria-hidden="true" />
                    </span>
                    <span className="text-center">
                      <span className="block text-sm font-medium text-foreground">
                        {t("upload.dragDrop")} <span className="text-primary underline">{t("upload.browse")}</span>
                      </span>
                      <span id={ids.fileHint} className="mt-1 block text-xs text-muted">
                        {t("upload.hint", { count: MAX_FILES })}
                      </span>
                    </span>
                  </label>
                  <input
                    id={ids.file}
                    className="sr-only"
                    type="file"
                    multiple
                    accept={ACCEPTED_TYPES.join(",")}
                    aria-labelledby="ri-section-attachments"
                    aria-describedby={ids.fileHint}
                    disabled={files.length >= MAX_FILES}
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>
                {fileError && <FieldError id={`${uid}-file-error`}>{fileError}</FieldError>}
                {files.length > 0 && (
                  <ul aria-label={t("upload.listLabel")} className="space-y-2">
                    {files.map((file, i) => {
                      const Icon = file.type.startsWith("video/") ? FileVideoCamera : FileImage;
                      return (
                        <li
                          key={`${file.name}-${file.size}-${file.lastModified}`}
                          className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2"
                        >
                          <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate text-sm text-foreground" dir="auto">
                            {file.name}
                          </span>
                          <span className="shrink-0 text-xs tabular-nums text-muted" dir="ltr">
                            {formatSize(file.size)}
                          </span>
                          <button
                            type="button"
                            aria-label={t("upload.removeFile", { name: file.name })}
                            onClick={() => setFiles((list) => list.filter((_, j) => j !== i))}
                            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>

            {/* 04 — Additional notes */}
            <section aria-labelledby="ri-section-notes" className="space-y-6 border-t border-border pt-10">
              <SectionHead num={t("sections.numNotes")} id="ri-section-notes" title={t("sections.additionalNotes")} />
              {field("additionalNotes", {
                id: "report-notes",
                label: t("fields.notesLabel"),
                placeholder: t("fields.additionalNotesPlaceholder"),
                textarea: "sm",
              })}
            </section>

            <div className="pt-2">
              {formError && (
                <p role="alert" className="mb-4 flex items-start gap-2 text-sm text-destructive">
                  <CircleExclamationPoint className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {formError}
                </p>
              )}
              <button id="report-submit" type="submit" data-slot="button" aria-busy={submitting} disabled={submitting} className={submitCls}>
                {submitIcon}
                {submitting ? t("submitting") : t("submit")}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: sticky progress bar with a second submit button */}
        <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 mt-6 lg:hidden">
          <div role="group" aria-label={t("progress.label")} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 pe-20 ps-4 shadow-lg lg:pe-3">
            <p aria-live="polite" className={`min-w-0 flex-1 truncate text-sm ${remaining ? "text-muted" : "text-success"}`}>
              {remaining ? t("progress.remaining", { count: remaining }) : t("progress.complete")}
            </p>
            <button
              type="submit"
              data-slot="button"
              aria-busy={submitting}
              disabled={submitting}
              className={`${buttonBase} text-sm h-11 shrink-0 cursor-pointer gap-2 rounded-xl font-semibold`}
            >
              {submitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
              {submitting ? t("submitting") : t("submit")}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function SectionHead({ num, id, title, sub }: { num: string; id: string; title: string; sub?: string }) {
  return (
    <div>
      <p className="font-display text-xs font-semibold tracking-[0.2em] text-primary uppercase">{num}</p>
      <h2 id={id} className="font-display mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h2>
      {sub && <p className="mt-1 text-sm leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-sm text-destructive">
      {children}
    </p>
  );
}
