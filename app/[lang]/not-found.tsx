import Link from "next/link";

/** 404 page (shown for unknown URLs and for missing projects / posts). */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors duration-300 relative flex items-center">
      <main id="main" className="portfolio-container w-full py-32 flex flex-col items-center text-center gap-6">
        <span className="portfolio-eyebrow">404</span>
        <h1 className="portfolio-hero-title text-foreground">Page not found</h1>
        <p className="text-base md:text-lg text-muted leading-relaxed max-w-[46ch]">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full font-semibold text-sm md:text-base transition-[transform,background-color,border-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary touch-manipulation select-none active:scale-[0.97] bg-primary text-primary-foreground hover:bg-primary-strong shadow-lg shadow-primary/20"
        >
          Back to home
        </Link>
      </main>
    </div>
  );
}
