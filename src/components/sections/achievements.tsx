import { Award, Medal, Trophy } from "lucide-react";
import { Container, Section } from "@/components/layout/section";
import { achievements, type Achievement } from "@/content/achievements";

const badges: Record<Achievement["badge"], React.ReactNode> = {
  winner: <Trophy size={18} className="text-amber-500" />,
  finalist: <Medal size={18} className="text-orange-500" />,
  award: <Award size={18} className="text-sky-500" />,
};

export function Achievements() {
  return (
    <Section id="achievements" className="pt-20 sm:pt-24">
      <Container className="pb-14 sm:pb-16">
        <h2 className="text-heading font-medium">Achievements</h2>
      </Container>

      <ol>
        {achievements.map((item) => (
          <li
            key={`${item.title}-${item.year}`}
            className="border-t border-line"
          >
            <Container className="py-8">
              <div className="flex items-center justify-between gap-4">
                <p className="flex items-center gap-2.5 text-lg font-medium">
                  {badges[item.badge]}
                  {item.label}
                </p>
                <span className="text-[15px] text-muted tabular-nums">
                  {item.year}
                </span>
              </div>
              <h3 className="mt-3 font-medium">{item.title}</h3>
              <p className="mt-2 max-w-[40rem] text-[15px] leading-relaxed text-foreground/70">
                {item.project && (
                  <>
                    Built{" "}
                    <a
                      href={item.project.href}
                      className="font-medium text-foreground underline decoration-line decoration-1 underline-offset-4 transition-colors hover:decoration-foreground"
                    >
                      {item.project.name}
                    </a>
                  </>
                )}
                {item.summary}
              </p>
            </Container>
          </li>
        ))}
      </ol>
    </Section>
  );
}
