import { Container, Section } from "@/components/layout/section";
import { BrandIcon } from "@/components/ui/brand-icon";
import { skillGroups } from "@/content/skills";

export function Skills() {
  return (
    <Section id="skills" className="pt-20 sm:pt-24">
      <Container className="pb-14 sm:pb-16">
        <h2 className="text-heading font-medium">Technologies I work with</h2>
      </Container>

      {/* Each group is a row separated by a hairline the width of the frame */}
      {skillGroups.map((group) => (
        <div key={group.title} className="border-t border-line">
          <Container className="py-8">
            <h3 className="text-lg font-medium">{group.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center gap-2 text-[15px] text-foreground/80"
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
