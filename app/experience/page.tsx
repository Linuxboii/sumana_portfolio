import type { Metadata } from "next";
import { profile } from "@/data/profile";
import TimelineItem from "@/components/TimelineItem";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Experience · Sumana Kasturi" };

export default function ExperiencePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">Experience</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Product, project, and business analysis roles across healthcare and enterprise SaaS.
      </p>

      <SectionReveal>
        <h2 className="mt-12 font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Key Product Achievements
        </h2>
        <ul className="mt-4 space-y-5">
          {profile.achievements.map((a) => (
            <li key={a.title} className="border-l border-[var(--color-border)] pl-5">
              <p className="font-semibold">{a.title}</p>
              <p className="mt-1 text-sm text-[var(--color-secondary)]">{a.detail}</p>
            </li>
          ))}
        </ul>
      </SectionReveal>

      <h2 className="mt-14 font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
        Timeline
      </h2>
      <div className="mt-6">
        {profile.experience.map((e) => (
          <SectionReveal key={`${e.company}-${e.dates}`}>
            <TimelineItem entry={e} />
          </SectionReveal>
        ))}
      </div>
    </section>
  );
}
