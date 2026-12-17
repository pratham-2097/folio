// Placeholder groups. Edit freely: icons come from simple-icons (si + brand name).
import {
  siBun,
  siDatabricks,
  siDocker,
  siFastapi,
  siGooglegemini,
  siHuggingface,
  siLangchain,
  siLanggraph,
  siMistralai,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOllama,
  siPandas,
  siPostgresql,
  siPrisma,
  siPython,
  siPytorch,
  siReact,
  siRedis,
  siScikitlearn,
  siSupabase,
  siTensorflow,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

export type SkillGroup = {
  title: string;
  items: { name: string; icon: SimpleIcon }[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "AI & ML",
    items: [
      { name: "Python", icon: siPython },
      { name: "PyTorch", icon: siPytorch },
      { name: "TensorFlow", icon: siTensorflow },
      { name: "scikit-learn", icon: siScikitlearn },
      { name: "Pandas", icon: siPandas },
      { name: "NumPy", icon: siNumpy },
    ],
  },
  {
    title: "LLMs & Agents",
    items: [
      { name: "Mistral", icon: siMistralai },
      { name: "Gemini", icon: siGooglegemini },
      { name: "LangChain", icon: siLangchain },
      { name: "LangGraph", icon: siLanggraph },
      { name: "Hugging Face", icon: siHuggingface },
      { name: "Ollama", icon: siOllama },
    ],
  },
  {
    title: "Full-Stack",
    items: [
      { name: "TypeScript", icon: siTypescript },
      { name: "Next.js", icon: siNextdotjs },
      { name: "React", icon: siReact },
      { name: "Node.js", icon: siNodedotjs },
      { name: "Bun", icon: siBun },
      { name: "FastAPI", icon: siFastapi },
    ],
  },
  {
    title: "Cloud & Data",
    items: [
      { name: "Docker", icon: siDocker },
      { name: "Supabase", icon: siSupabase },
      { name: "PostgreSQL", icon: siPostgresql },
      { name: "Redis", icon: siRedis },
      { name: "Prisma", icon: siPrisma },
      { name: "Databricks", icon: siDatabricks },
    ],
  },
];
