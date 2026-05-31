import type { Certification } from "@/data/profile.types";
import { BadgeCheck } from "lucide-react";

export default function CertCard({ cert }: { cert: Certification }) {
  return (
    <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-accent)]">
      <div className="flex items-start gap-3">
        <BadgeCheck size={20} className="mt-0.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
        <div>
          <h3 className="font-heading text-base font-semibold">{cert.title}</h3>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">{cert.issuer}</p>
          <p className="mt-2 text-xs text-[var(--color-secondary)]">
            Issued {cert.issued}
            {cert.expires ? ` · Expires ${cert.expires}` : ""}
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">ID: {cert.credentialId}</p>
        </div>
      </div>
    </article>
  );
}
