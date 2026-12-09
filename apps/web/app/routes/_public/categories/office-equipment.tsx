import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Office Equipment in Kenya — Paper Cutters, Binders & Shredders | Blacktoner",
    description:
      "Office equipment in Kenya — paper cutters, binding machines, paper shredders, heat presses and vinyl cutting plotters for offices and print shops.",
    path: "/office-equipment",
  });

export default function OfficeEquipmentCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="office-equipment"
      name="Office Equipment"
      tagline="Cutters, Binders & More"
      intro="Paper cutters, binding machines, shredders, heat presses and vinyl plotters for offices, print shops and schools."
      highlights={[
        { title: "Print Shop Essentials", body: "Finishing equipment for printing, binding and cutting work." },
        { title: "Built For Daily Use", body: "Practical machines for busy offices and small print businesses." },
        { title: "Questions?", body: "Contact us for help choosing the right machine." },
      ]}
    />
  );
}
