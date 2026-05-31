import { describe, it, expect } from "vitest";
import { profile } from "@/data/profile";

describe("profile data", () => {
  it("has core identity", () => {
    expect(profile.name).toBe("Sumana Kasturi");
    expect(profile.location).toMatch(/Hyderabad/);
    expect(profile.linkedin).toMatch(/linkedin\.com\/in\/sumana-kasturi/);
  });

  it("has four experience entries newest-first", () => {
    expect(profile.experience).toHaveLength(4);
    expect(profile.experience[0].role).toMatch(/Business Analyst/);
    expect(profile.experience[3].company).toBe("RapidQuest Solutions");
  });

  it("every experience entry has required fields", () => {
    for (const e of profile.experience) {
      expect(e.role).toBeTruthy();
      expect(e.company).toBeTruthy();
      expect(e.dates).toBeTruthy();
      expect(e.location).toBeTruthy();
      expect(e.responsibilities.length).toBeGreaterThan(0);
      expect(e.skills.length).toBeGreaterThan(0);
    }
  });

  it("has core and domain skill groups", () => {
    expect(profile.coreSkills.length).toBeGreaterThan(0);
    expect(profile.domains.length).toBeGreaterThan(0);
  });

  it("has three certifications with credential ids", () => {
    expect(profile.certifications).toHaveLength(3);
    for (const c of profile.certifications) {
      expect(c.title).toBeTruthy();
      expect(c.issuer).toBeTruthy();
      expect(c.credentialId).toBeTruthy();
    }
  });

  it("has education entries", () => {
    expect(profile.education.length).toBeGreaterThanOrEqual(2);
  });
});
