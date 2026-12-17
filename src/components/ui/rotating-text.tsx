"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  words: string[];
  /** How long each word stays, in ms. */
  interval?: number;
  className?: string;
};

/**
 * Cycles through words. Each letter rolls up into place one after another,
 * and the old word rolls out the top. The box resizes smoothly to each word.
 */
export function RotatingText({ words, interval = 2400, className }: Props) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % words.length),
      interval,
    );
    return () => clearInterval(id);
  }, [words.length, interval]);

  const word = words[index];

  return (
    <motion.span
      layout
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={cn(
        "relative inline-flex overflow-hidden align-bottom whitespace-pre",
        className,
      )}
    >
      {/* Screen readers get the plain word, not letter fragments */}
      <span className="sr-only" aria-live="polite">
        {word}
      </span>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={word} aria-hidden className="inline-flex">
          {[...word].map((char, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: "-110%", opacity: 0 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 28,
                delay: reduce ? 0 : i * 0.025,
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
