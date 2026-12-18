"use client";

import { AnimatePresence, motion } from "motion/react";
import { Loader2, Send, X } from "lucide-react";
import { useState } from "react";
import { Container, Section } from "@/components/layout/section";
import { SkyTone } from "@/components/nature/sky-tone";
import { CopyEmail } from "@/components/sections/copy-email";
import { gmailComposeUrl, site } from "@/content/site";

// Set NEXT_PUBLIC_WEB3FORMS_KEY (a free key from web3forms.com) to have the form send
// the message straight to your inbox. Without it, the form opens the message in Gmail.
const FORM_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

type Status = "idle" | "sending" | "sent" | "error";

const pill =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-85";
const chipLink =
  "inline-flex items-center rounded-full bg-background/80 px-4 py-2.5 text-sm font-medium text-foreground shadow-[0_4px_16px_rgba(15,23,42,0.10)] backdrop-blur-md transition-colors hover:bg-background dark:bg-white/12";
const field =
  "w-full rounded-xl border border-foreground/12 bg-background/70 px-3.5 py-2 text-sm text-foreground transition-colors placeholder:text-foreground/55 focus:border-foreground/30 focus:outline-none";

export function Contact() {
  const [composerOpen, setComposerOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [data, setData] = useState({ name: "", email: "", message: "" });
  const [handoff, setHandoff] = useState(false);

  const change = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  function finish(next: Status, ms: number, close: boolean) {
    setStatus(next);
    setTimeout(() => {
      setStatus("idle");
      if (close) setComposerOpen(false);
    }, ms);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!FORM_KEY) {
      // No form service set up: hand the message to the visitor's own email
      window.open(
        gmailComposeUrl(
          site.email,
          `New message from ${data.name}`,
          `${data.message}\n\n${data.name} (${data.email})`,
        ),
        "_blank",
        "noopener,noreferrer",
      );
      setHandoff(true);
      finish("sent", 2400, true);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: FORM_KEY,
          name: data.name,
          email: data.email,
          message: data.message,
          from_name: "Portfolio Contact Form",
          subject: `New message from ${data.name}`,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setHandoff(false);
        setData({ name: "", email: "", message: "" });
        finish("sent", 2400, true);
      } else {
        finish("error", 4000, false);
      }
    } catch {
      finish("error", 4000, false);
    }
  }

  return (
    <Section
      id="contact"
      data-footer-sky
      className="min-h-[calc(62svh+24px)] pt-16 pb-[28svh] sm:min-h-[calc(62svh+80px)] sm:pt-[120px]"
    >
      <Container className="relative z-10 text-center">
        {/* Fades and sharpens in as the lake rises; the scene sets --footer-contact-reveal */}
        <SkyTone
          data-sky-text="footer"
          className="mx-auto flex max-w-xl flex-col items-center transition-[opacity,transform,filter] duration-150 ease-out"
          style={{
            opacity: "var(--footer-contact-reveal, 1)",
            transform:
              "translate3d(0, calc((1 - var(--footer-contact-reveal, 1)) * 18px), 0)",
            filter: "blur(calc((1 - var(--footer-contact-reveal, 1)) * 6px))",
          }}
        >
          <h2
            data-sky-block
            className="font-display text-3xl leading-tight font-medium tracking-[-0.02em] sm:text-[2.75rem]"
          >
            Get in touch
          </h2>
          <p
            data-sky-block
            className="mt-3.5 max-w-md text-[14px] leading-relaxed text-foreground/90 sm:text-[15px] sm:text-foreground/80"
          >
            Working on something interesting, or hiring for a role I might fit?
            Send me a note and tell me a bit about it.
          </p>

          <div data-sky-block className="mt-4 flex justify-center">
            <CopyEmail email={site.email} />
          </div>

          <div
            data-sky-block
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => setComposerOpen((open) => !open)}
              aria-expanded={composerOpen}
              className={`${pill} cursor-pointer bg-foreground text-background`}
            >
              Let&apos;s connect
              <Send size={14} className="opacity-80" />
            </button>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={chipLink}
            >
              LinkedIn
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className={chipLink}
            >
              GitHub
            </a>
          </div>

          {/* A compact glass message form opens under the buttons */}
          <AnimatePresence>
            {composerOpen && (
              <motion.form
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                onSubmit={submit}
                className="mt-6 w-full rounded-2xl border border-foreground/10 bg-background/60 p-5 text-left shadow-[0_20px_50px_rgba(0,0,0,0.14)] backdrop-blur-xl sm:p-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground/85">
                    Send a quick note
                  </span>
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    aria-label="Close message form"
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1 block text-xs font-medium text-foreground/85"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      placeholder="Your name"
                      value={data.name}
                      onChange={change}
                      className={field}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1 block text-xs font-medium text-foreground/85"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={data.email}
                      onChange={change}
                      className={field}
                    />
                  </div>
                </div>

                <div className="mt-3.5">
                  <label
                    htmlFor="contact-message"
                    className="mb-1 block text-xs font-medium text-foreground/85"
                  >
                    Message
                  </label>
                  <textarea
                    data-lenis-prevent
                    id="contact-message"
                    name="message"
                    required
                    rows={3}
                    placeholder="What would you like to say?"
                    value={data.message}
                    onChange={change}
                    className={`${field} resize-none`}
                  />
                </div>

                <div className="mt-4 flex justify-end">
                  <motion.button
                    type="submit"
                    whileTap={status === "idle" ? { scale: 0.96 } : undefined}
                    disabled={status === "sending" || status === "sent"}
                    className={`group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2 text-xs font-medium shadow-sm backdrop-blur-md transition-[background-color,border-color,color,opacity] duration-150 ${
                      status === "error"
                        ? "border-red-500/40 bg-red-500/15"
                        : "border-foreground/20 bg-background/70 hover:bg-background"
                    } ${
                      status === "sending"
                        ? "cursor-wait opacity-75"
                        : status === "sent"
                          ? "cursor-default"
                          : ""
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {status === "sending" && (
                        <motion.span
                          key="sending"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Loader2 size={14} className="animate-spin opacity-80" />
                          Sending...
                        </motion.span>
                      )}
                      {status === "idle" && (
                        <motion.span
                          key="idle"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Send
                            size={14}
                            className="opacity-80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                          Send message
                        </motion.span>
                      )}
                      {status === "sent" && (
                        <motion.span
                          key="sent"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {handoff ? "Opened in your email" : "Message sent"}
                        </motion.span>
                      )}
                      {status === "error" && (
                        <motion.span
                          key="error"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          Couldn&apos;t send, please try again
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </SkyTone>
      </Container>
    </Section>
  );
}
