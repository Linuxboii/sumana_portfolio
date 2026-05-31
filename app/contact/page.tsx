import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { ExternalLink, Mail, MapPin } from "lucide-react";

export const metadata: Metadata = { title: "Contact · Sumana Kasturi" };

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">Get in touch</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Open to product ownership, business analysis, and PMO conversations.
      </p>

      <div className="mt-10 space-y-4">
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-accent)]"
        >
          <ExternalLink size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-medium">LinkedIn</span>
            <span className="block text-sm text-[var(--color-secondary)]">
              linkedin.com/in/sumana-kasturi
            </span>
          </span>
        </a>

        <a
          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
            profile.email,
          )}&su=${encodeURIComponent("Hello Sumana, opportunity to discuss")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-accent)]"
        >
          <Mail size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-medium">Email</span>
            <span className="block text-sm text-[var(--color-secondary)]">{profile.email}</span>
          </span>
        </a>

        <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] p-5">
          <MapPin size={22} className="text-[var(--color-accent)]" aria-hidden="true" />
          <span>
            <span className="block font-medium">Location</span>
            <span className="block text-sm text-[var(--color-secondary)]">{profile.location}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
