import type { ExperienceEntry } from "@/data/profile.types";

export default function TimelineItem({ entry }: { entry: ExperienceEntry }) {
  return (
    <article className="relative border-l border-[var(--color-border)] pl-6 pb-12 last:pb-0">
      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-heading text-xl font-semibold">{entry.role}</h3>
        <span className="text-sm text-[var(--color-secondary)]">{entry.dates}</span>
      </div>
      <p className="mt-1 text-sm text-[var(--color-secondary)]">
        {entry.company} · {entry.location}
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--color-secondary)]">
        {entry.responsibilities.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-2">
        {entry.skills.map((s) => (
          <li
            key={s}
            className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-xs text-[var(--color-secondary)]"
          >
            {s}
          </li>
        ))}
      </ul>
    </article>
  );
}
