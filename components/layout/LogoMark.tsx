/** Brand mark shown in the header (and as the favicon in app/icon.svg). Swap the shapes for your own logo. */
export function LogoMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <rect width="64" height="64" fill="#101113" />
      <path fillRule="evenodd" clipRule="evenodd" d="M11 13 H27 A20 20 0 0 1 27 53 H11 Z M21 23 H27 A10 10 0 0 1 27 43 H21 Z" fill="#ff7340" />
      <circle cx="48" cy="16" r="4.5" fill="#f4f1eb" />
    </svg>
  );
}
