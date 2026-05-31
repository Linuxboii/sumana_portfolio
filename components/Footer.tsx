import { profile } from "@/data/profile";
import { Link as LinkIcon } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-muted)]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-[var(--color-secondary)] sm:flex-row">
        <p>{profile.location}</p>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 transition-colors hover:text-[var(--color-accent)]"
        >
          <LinkIcon size={16} aria-hidden="true" />
          LinkedIn
        </a>
        <p>© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}
