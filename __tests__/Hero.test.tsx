import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Hero from "@/components/Hero";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...(props as object)} />;
  },
}));

describe("Hero", () => {
  it("renders name as h1 and the role line", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1, name: /Sumana Kasturi/ })).toBeInTheDocument();
    expect(screen.getByText(/AI-Powered HR Tech/)).toBeInTheDocument();
  });

  it("renders the photo with descriptive alt", () => {
    render(<Hero />);
    expect(screen.getByAltText(/Sumana Kasturi/)).toBeInTheDocument();
  });

  it("has a LinkedIn CTA", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: /LinkedIn/i })).toHaveAttribute(
      "href",
      expect.stringContaining("linkedin.com"),
    );
  });
});
