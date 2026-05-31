import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-32 text-center">
      <h1 className="font-heading text-4xl font-bold">404</h1>
      <p className="mt-3 text-[var(--color-secondary)]">This page does not exist.</p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-medium text-[var(--color-background)]"
      >
        Back home
      </Link>
    </section>
  );
}
