import { TESTIMONIALS } from "../content";
import { Container, PageSection, SectionHeading, TestimonialCard } from "../ui";

export function Testimonials() {
  return (
    <PageSection labelledBy="testimonials-heading" className="py-24 md:py-32">
      <Container>
        <SectionHeading id="testimonials-heading" title={TESTIMONIALS.title} />
        <TestimonialCard testimonial={TESTIMONIALS.featured} featured className="mt-12" />
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.grid.map((t) => (
            <TestimonialCard key={t.name} testimonial={t} />
          ))}
        </div>
      </Container>
    </PageSection>
  );
}
