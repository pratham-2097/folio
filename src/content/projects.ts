// Placeholder projects. Swap in real ones: card fields up top, and the
// case study that opens on /work/<slug> below each one.

export type Tint = "sky" | "amber" | "mint" | "violet";

export type CaseStudy = {
  headline: string; // two short lines work best
  meta: string; // event · track · team, or company · role · year
  github?: string;
  overview: string;
  stats: { value: string; label: string }[]; // keep to three
  highlights: string[];
  context: { idea: string; problem: string; approach: string };
  architecture: string[];
  stack: string[];
  results: string;
  limitations: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  tint: Tint;
  caseStudy: CaseStudy;
};

// Shared filler text until each project gets its own write-up.
const placeholder = (title: string): CaseStudy => ({
  headline: `${title} in one line,\nand why it matters.`,
  meta: "Where it was built · Track or role · Team",
  github: "https://github.com/pratham-2097",
  overview:
    "Two or three sentences on what this is and who it is for. Say what the problem looked like before, what you built, and the one idea that makes it work.",
  stats: [
    { value: "00%", label: "A result worth leading with" },
    { value: "0 / 0", label: "Something counted or measured" },
    { value: "$0.00", label: "Cost, speed or scale" },
  ],
  highlights: [
    "The most impressive thing it does, in one line",
    "A number that proves it works",
    "Something hard you solved along the way",
    "How someone else can run or verify it",
  ],
  context: {
    idea: "What sparked the project and what you wanted to be true when it was done.",
    problem:
      "Why the obvious approach falls short. Be specific about the failure modes.",
    approach:
      "How you designed around those problems, and which parts you built yourself.",
  },
  architecture: [
    "First stage of the pipeline or system",
    "What happens next and why it is separate",
    "The core logic or model step",
    "How results are checked or validated",
    "How it is packaged, stored or served",
  ],
  stack: ["TypeScript", "Next.js", "Python", "Postgres"],
  results:
    "What happened when it ran for real: numbers, time, cost, and anything a reader should be able to reproduce.",
  limitations:
    "Where it is not proven yet, what assumptions it makes, and what you would change next.",
});

export const projects: Project[] = [
  {
    slug: "project-one",
    title: "Project One",
    summary: "One line on what it does and who it helps.",
    tint: "sky",
    caseStudy: placeholder("Project One"),
  },
  {
    slug: "project-two",
    title: "Project Two",
    summary: "One line on the problem it solves and how.",
    tint: "amber",
    caseStudy: placeholder("Project Two"),
  },
  {
    slug: "project-three",
    title: "Project Three",
    summary: "One line on the result, ideally with a number.",
    tint: "mint",
    caseStudy: placeholder("Project Three"),
  },
  {
    slug: "project-four",
    title: "Project Four",
    summary: "One line on what makes it interesting to build.",
    tint: "violet",
    caseStudy: placeholder("Project Four"),
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
