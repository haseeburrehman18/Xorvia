"use client";

export default function Error({ reset }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground">
      <section
        className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl sm:p-10"
        role="alert"
      >
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-destructive">Something went wrong</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">We couldn&apos;t load this page</h1>
        <p className="mt-3 text-muted-foreground">Please try again or return to the previous page.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
