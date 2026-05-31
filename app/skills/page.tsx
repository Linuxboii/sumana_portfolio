import type { Metadata } from "next";
import { profile } from "@/data/profile";
import SkillGroup from "@/components/SkillGroup";
import SectionReveal from "@/components/SectionReveal";

export const metadata: Metadata = { title: "Skills · Sumana Kasturi" };

export default function SkillsPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">Skills</h1>
      <p className="mt-3 text-[var(--color-secondary)]">
        Core competencies and the domains where they get applied.
      </p>
      <div className="mt-12 space-y-12">
        <SectionReveal>
          <SkillGroup title="Core" skills={profile.coreSkills} />
        </SectionReveal>
        <SectionReveal>
          <SkillGroup title="Domains" skills={profile.domains} />
        </SectionReveal>
        <SectionReveal>
          <SkillGroup title="Tools" skills={profile.tools} />
        </SectionReveal>
      </div>
    </section>
  );
}
