// Placeholder achievements. "project" is optional: when set, its name links out.

export type Achievement = {
  badge: "winner" | "finalist" | "award";
  label: string; // e.g. "1st Place", "Finalist"
  year: number;
  title: string; // event or award name
  project?: { name: string; href: string };
  summary: string; // reads after "Built <project>" when a project is set
};

export const achievements: Achievement[] = [
  {
    badge: "winner",
    label: "1st Place",
    year: 2026,
    title: "Hackathon or competition name",
    project: { name: "Project", href: "#projects" },
    summary: ", one line on what it does and why it stood out.",
  },
  {
    badge: "finalist",
    label: "Finalist",
    year: 2026,
    title: "Another event name",
    project: { name: "Project", href: "#projects" },
    summary: " for a short description of the problem and approach.",
  },
  {
    badge: "award",
    label: "Award",
    year: 2025,
    title: "Award, scholarship or recognition",
    summary: "One line on what it was for.",
  },
];
