import Image from "next/image";
import Link from "next/link";
import { profile } from "@/data/profile";
import StatPills from "./StatPills";
import { ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
      <div className="order-2 md:order-1">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          {profile.roleLine}
        </p>
        <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-[var(--color-secondary)]">
          {profile.tagline}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
          >
            View LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            Get in touch
          </Link>
        </div>
        <div className="mt-10">
          <StatPills />
        </div>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--color-border)]">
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
