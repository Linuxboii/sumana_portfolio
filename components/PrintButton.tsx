import { Download } from "lucide-react";

export default function PrintButton() {
  return (
    <a
      href="/Sumana_Kasturi_Resume.pdf"
      download
      className="no-print inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-6 py-3 text-sm font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
    >
      <Download size={16} aria-hidden="true" />
      Download PDF
    </a>
  );
}
