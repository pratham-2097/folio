import { Container, Section } from "@/components/layout/section";
import { BrandIcon } from "@/components/ui/brand-icon";
import { skillGroups } from "@/content/skills";

export function Skills() {
  return (
    <Section id="skills" className="pt-20 sm:pt-28">
      <Container className="pb-12 sm:pb-20">
        <h2 className="text-section font-medium">Technologies I work with</h2>
      </Container>

      {/* One row per group: name on the left, tools on the right */}
      {skillGroups.map((group) => (
        <div key={group.title} className="border-t border-line">
          <Container className="grid gap-4 py-7 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center sm:gap-8 sm:py-10 lg:grid-cols-[minmax(0,17rem)_1fr]">
            <h3 className="text-[1.0625rem] font-medium">{group.title}</h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center gap-2 text-[15px] text-foreground/75"
                >
                  <BrandIcon icon={item.icon} size={15} />
                  {item.name}
                </li>
              ))}
            </ul>
          </Container>
        </div>
      ))}
    </Section>
  );
}
