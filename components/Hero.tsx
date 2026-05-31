import Image from "next/image";
import Link from "next/link";
import { profile } from "@/data/profile";
import StatPills from "./StatPills";
import { ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
      <div className="order-2 md:order-1">
        <p
          className="animate-fade-up mb-3 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]"
          style={{ animationDelay: "0ms" }}
        >
          {profile.roleLine}
        </p>
        <h1
          className="animate-fade-up font-heading text-4xl font-bold leading-tight tracking-tight md:text-5xl"
          style={{ animationDelay: "80ms" }}
        >
          {profile.name}
        </h1>
        <p
          className="animate-fade-up mt-5 max-w-prose text-lg leading-relaxed text-[var(--color-secondary)]"
          style={{ animationDelay: "160ms" }}
        >
          {profile.tagline}
        </p>
        <div className="animate-fade-up mt-8 flex flex-wrap gap-4" style={{ animationDelay: "240ms" }}>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
          >
            View LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link
            href="/resume"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            View / print résumé
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            Get in touch
          </Link>
        </div>
        <div className="animate-fade-up mt-10" style={{ animationDelay: "320ms" }}>
          <StatPills />
        </div>
      </div>

      <div className="animate-fade-in order-1 md:order-2" style={{ animationDelay: "120ms" }}>
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--color-border)] transition-transform duration-500 hover:scale-[1.02]">
          <Image
            src={profile.photo}
            alt={`${profile.name}, ${profile.roleLine}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
