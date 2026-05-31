import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TimelineItem from "@/components/TimelineItem";

const entry = {
  role: "Associate Project Manager",
  company: "Touchcore Systems",
  dates: "Jan 2022 – Apr 2024",
  location: "Pune, Maharashtra, India",
  responsibilities: ["Facilitate sprint planning and retrospectives."],
  skills: ["Scrum"],
};

describe("TimelineItem", () => {
  it("renders role, company, dates, and a responsibility", () => {
    render(<TimelineItem entry={entry} />);
    expect(screen.getByText("Associate Project Manager")).toBeInTheDocument();
    expect(screen.getByText(/Touchcore Systems/)).toBeInTheDocument();
    expect(screen.getByText(/Jan 2022/)).toBeInTheDocument();
    expect(screen.getByText(/sprint planning/)).toBeInTheDocument();
    expect(screen.getByText("Scrum")).toBeInTheDocument();
  });
});
