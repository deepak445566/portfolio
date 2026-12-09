import { notFound } from "next/navigation";

/** Any unknown URL under a locale (e.g. /en/does-not-exist) renders app/[lang]/not-found.tsx. */
export function generateStaticParams() {
  return [{ rest: ["not-found"] }];
}

export default function CatchAll() {
  notFound();
}
