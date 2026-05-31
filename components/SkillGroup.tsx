export default function SkillGroup({ title, skills }: { title: string; skills: string[] }) {
  return (
    <div>
      <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
        {title}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {skills.map((s) => (
          <li
            key={s}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2 text-sm transition-colors duration-200 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
