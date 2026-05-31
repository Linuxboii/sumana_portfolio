import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ContactPage from "@/app/contact/page";

describe("ContactPage", () => {
  it("renders LinkedIn and email links", () => {
    render(<ContactPage />);
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      expect.stringContaining("linkedin.com"),
    );
    const email = screen.getByRole("link", { name: /email/i });
    expect(email).toHaveAttribute("href", expect.stringContaining("mailto:"));
  });
});
