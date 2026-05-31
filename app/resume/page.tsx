import type { Metadata } from "next";
import { profile } from "@/data/profile";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = { title: "Résumé · Sumana Kasturi" };

export default function ResumePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-12 print:py-0">
      <div className="no-print mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-[var(--color-secondary)]">
          Print-ready résumé. Download the formatted PDF.
        </p>
        <PrintButton />
      </div>

      <article id="resume" className="space-y-8 print:text-[11px]">
        {/* Header */}
        <header className="border-b border-[var(--color-border)] pb-5">
          <h1 className="font-heading text-3xl font-bold tracking-tight print:text-2xl">
            {profile.name}
          </h1>
          <p className="mt-1 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
            {profile.roleLine}
          </p>
          <p className="mt-2 text-sm text-[var(--color-secondary)]">
            {profile.location} · {profile.email} ·{" "}
            <a href={profile.linkedin} className="underline">
              linkedin.com/in/sumana-kasturi
            </a>
          </p>
        </header>

        {/* Summary */}
        <p className="text-[var(--color-secondary)]">{profile.tagline}</p>

        {/* Experience */}
        <section>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Experience
          </h2>
          <div className="mt-3 space-y-5">
            {profile.experience.map((e) => (
              <div key={`${e.company}-${e.dates}`} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-semibold">{e.role}</h3>
                  <span className="text-sm text-[var(--color-secondary)]">{e.dates}</span>
                </div>
                <p className="text-sm text-[var(--color-secondary)]">
                  {e.company} · {e.location}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--color-secondary)]">
                  {e.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section className="break-inside-avoid">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Key Product Achievements
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--color-secondary)]">
            {profile.achievements.map((a) => (
              <li key={a.title}>
                <span className="font-semibold text-[var(--color-foreground)]">{a.title}:</span>{" "}
                {a.detail}
              </li>
            ))}
          </ul>
        </section>

        {/* Skills */}
        <section className="break-inside-avoid">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Skills &amp; Tools
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="min-w-24 font-semibold">Core</dt>
              <dd className="text-[var(--color-secondary)]">{profile.coreSkills.join(" · ")}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="min-w-24 font-semibold">Domains</dt>
              <dd className="text-[var(--color-secondary)]">{profile.domains.join(" · ")}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="min-w-24 font-semibold">Tools</dt>
              <dd className="text-[var(--color-secondary)]">{profile.tools.join(" · ")}</dd>
            </div>
          </dl>
        </section>

        {/* Education + Certifications */}
        <section className="grid gap-8 break-inside-avoid sm:grid-cols-2">
          <div>
            <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              Education
            </h2>
            <ul className="mt-3 space-y-3 text-sm">
              {profile.education.map((e) => (
                <li key={e.institution}>
                  <p className="font-semibold">{e.institution}</p>
                  {e.degree && <p className="text-[var(--color-secondary)]">{e.degree}</p>}
                  <p className="text-xs text-[var(--color-secondary)]">{e.dates}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              Certifications
            </h2>
            <ul className="mt-3 space-y-3 text-sm">
              {profile.certifications.map((c) => (
                <li key={c.credentialId}>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-xs text-[var(--color-secondary)]">
                    {c.issuer} · {c.issued}
                    {c.expires ? ` – ${c.expires}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </article>
    </section>
  );
}
