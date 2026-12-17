// Placeholder projects. Swap in real ones: title, one-line summary, slug
// (used for the case study URL later) and a cover tint.

export type Tint = "sky" | "amber" | "mint" | "violet";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  tint: Tint;
};

export const projects: Project[] = [
  {
    slug: "project-one",
    title: "Project One",
    summary: "One line on what it does and who it helps.",
    tint: "sky",
  },
  {
    slug: "project-two",
    title: "Project Two",
    summary: "One line on the problem it solves and how.",
    tint: "amber",
  },
  {
    slug: "project-three",
    title: "Project Three",
    summary: "One line on the result, ideally with a number.",
    tint: "mint",
  },
  {
    slug: "project-four",
    title: "Project Four",
    summary: "One line on what makes it interesting to build.",
    tint: "violet",
  },
];
