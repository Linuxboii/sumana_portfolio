import type { Metadata } from "next";
import { profile } from "@/data/profile";
import CertCard from "@/components/CertCard";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Education & Certifications · Sumana Kasturi" };

export default function EducationPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
        Education &amp; Certifications
      </h1>

      <SectionReveal>
        <h2 className="mt-12 font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Education
        </h2>
        <ul className="mt-4 space-y-5">
          {profile.education.map((e) => (
            <li key={e.institution} className="border-l border-[var(--color-border)] pl-5">
              <p className="font-semibold">{e.institution}</p>
              {e.degree && <p className="text-sm text-[var(--color-secondary)]">{e.degree}</p>}
              {e.field && <p className="text-sm text-[var(--color-secondary)]">{e.field}</p>}
              <p className="text-xs text-[var(--color-secondary)]">{e.dates}</p>
            </li>
          ))}
        </ul>
      </SectionReveal>

      <SectionReveal>
        <h2 className="mt-14 font-heading text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Certifications
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {profile.certifications.map((c) => (
            <CertCard key={c.credentialId} cert={c} />
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
