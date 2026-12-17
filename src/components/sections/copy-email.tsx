"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-background px-5 text-[15px] text-foreground shadow-[0_0_0_1px_var(--line),0_1px_3px_rgb(0_0_0/0.06)] transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <span>{email}</span>
      {copied ? (
        <Check size={15} aria-hidden />
      ) : (
        <Copy size={15} aria-hidden className="text-foreground/60" />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Email copied" : "Copy email address"}
      </span>
    </button>
  );
}
