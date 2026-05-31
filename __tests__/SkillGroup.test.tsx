import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SkillGroup from "@/components/SkillGroup";

describe("SkillGroup", () => {
  it("renders the group title and each skill", () => {
    render(<SkillGroup title="Core" skills={["Scrum", "Agile"]} />);
    expect(screen.getByRole("heading", { name: "Core" })).toBeInTheDocument();
    expect(screen.getByText("Scrum")).toBeInTheDocument();
    expect(screen.getByText("Agile")).toBeInTheDocument();
  });
});
