"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyEmail({
  email,
  className = "gap-3 text-[1.0625rem]",
}: {
  email: string;
  className?: string;
}) {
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
    <div className={`inline-flex items-center font-medium ${className}`}>
      <a
        href={`mailto:${email}`}
        className="underline decoration-foreground/25 underline-offset-[6px] transition-colors hover:decoration-foreground"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="rounded p-1 text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
      >
        {copied ? (
          <Check size={17} aria-hidden />
        ) : (
          <Copy size={17} aria-hidden />
        )}
        <span className="sr-only" aria-live="polite">
          {copied ? "Email copied" : "Copy email address"}
        </span>
      </button>
    </div>
  );
}
