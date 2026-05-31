import { profile } from "@/data/profile";

export default function StatPills() {
  return (
    <ul className="flex flex-wrap gap-3">
      {profile.stats.map((s) => (
        <li
          key={s.label}
          className="rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-accent)]"
        >
          <span className="font-semibold">{s.value}</span>{" "}
          <span className="text-[var(--color-secondary)]">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
