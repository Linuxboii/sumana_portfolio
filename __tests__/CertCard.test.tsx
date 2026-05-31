import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CertCard from "@/components/CertCard";

const cert = {
  title: "Certified Scrum Product Owner (CSPO)",
  issuer: "Scrum Alliance",
  issued: "Oct 2025",
  expires: "Oct 2027",
  credentialId: "001792547",
};

describe("CertCard", () => {
  it("renders title, issuer, and credential id", () => {
    render(<CertCard cert={cert} />);
    expect(screen.getByText(/Certified Scrum Product Owner/)).toBeInTheDocument();
    expect(screen.getByText(/Scrum Alliance/)).toBeInTheDocument();
    expect(screen.getByText(/001792547/)).toBeInTheDocument();
  });
});
