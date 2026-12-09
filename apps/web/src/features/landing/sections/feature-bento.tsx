import {
  FindVisual,
  LeadsVisual,
  LimitsVisual,
  OnceVisual,
  RestartVisual,
  ScheduleVisual,
} from "../components";
import { FEATURES } from "../content";
import { BentoTile, Container, PageSection, SectionHeading } from "../ui";

export function FeatureBento() {
  const t = FEATURES.tiles;
  return (
    <PageSection id="features" labelledBy="features-heading" className="py-24 md:py-32">
      <Container>
        <SectionHeading id="features-heading" title={FEATURES.title} />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <BentoTile
            {...t.schedule}
            visual={<ScheduleVisual />}
            className="md:col-span-2 lg:row-span-2 lg:p-8"
          />
          <BentoTile {...t.limits} visual={<LimitsVisual />} />
          <BentoTile {...t.restarts} visual={<RestartVisual />} />
          <BentoTile {...t.once} visual={<OnceVisual />} />
          <BentoTile {...t.leads} visual={<LeadsVisual />} />
          <BentoTile {...t.find} visual={<FindVisual />} />
        </div>
      </Container>
    </PageSection>
  );
}
