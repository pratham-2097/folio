import { Container, Section } from "@/components/layout/section";
import { achievements, type Achievement } from "@/content/achievements";

const badges: Record<Achievement["badge"], string> = {
  winner: "🏆",
  finalist: "🏅",
  award: "🎖️",
};

export function Achievements() {
  return (
    <Section id="achievements" className="pt-20 sm:pt-28">
      <Container className="pb-12 sm:pb-20">
        <h2 className="text-section font-medium">Achievements</h2>
      </Container>

      <ol>
        {achievements.map((item) => (
          <li
            key={`${item.title}-${item.year}`}
            className="border-t border-line"
          >
            {/* Badge on the left, details in the middle, year on the right */}
            <Container className="grid gap-3 py-8 sm:grid-cols-[minmax(0,15rem)_1fr_auto] sm:gap-8 sm:py-10 lg:grid-cols-[minmax(0,17rem)_1fr_auto]">
              <div className="flex items-center justify-between gap-4 sm:block">
                <p className="flex items-center gap-2.5 text-[1.0625rem] font-medium">
                  <span aria-hidden className="text-lg leading-none">
                    {badges[item.badge]}
                  </span>
                  {item.label}
                </p>
                <span className="text-[15px] text-muted tabular-nums sm:hidden">
                  {item.year}
                </span>
              </div>
              <div>
                <h3 className="text-[1.0625rem] font-medium">{item.title}</h3>
                <p className="mt-3 max-w-[36rem] text-[15px] leading-relaxed text-foreground/70">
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
              </div>
              <span className="hidden text-[15px] text-muted tabular-nums sm:block">
                {item.year}
              </span>
            </Container>
          </li>
        ))}
      </ol>
    </Section>
  );
}
