"use client";

import { useState } from "react";
import { Copy } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button aria-live="polite" className="utility-button" onClick={copyEmail} type="button">
      <Copy aria-hidden="true" size={15} strokeWidth={1.5} /> {copied ? "Email copied" : "Copy email"}
    </button>
  );
}
