"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { gmailComposeUrl } from "@/content/site";

/**
 * The email address (opens Gmail compose) with a copy button. On phones it sits in a
 * small frosted pill; from sm up it is plain text.
 */
export function CopyEmail({
  email,
  className = "text-sm",
}: {
  email: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard can be unavailable; the address is still a link
    }
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full bg-background/65 py-1 pr-1.5 pl-3.5 font-medium shadow-[0_2px_10px_rgba(15,23,42,0.10)] backdrop-blur-md sm:gap-2 sm:rounded-none sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none ${className}`}
    >
      <a
        href={gmailComposeUrl(email)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-foreground/40 underline-offset-4 transition-opacity hover:opacity-80 sm:decoration-foreground/25"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        title="Copy email address"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground/85 transition-colors hover:bg-background/65 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
      >
        {copied ? (
          <Check size={14} aria-hidden className="text-emerald-500" />
        ) : (
          <Copy size={14} aria-hidden />
        )}
        <span className="sr-only" aria-live="polite">
          {copied ? "Email copied" : "Copy email address"}
        </span>
      </button>
    </div>
  );
}
