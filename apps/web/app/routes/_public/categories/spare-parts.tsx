import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Photocopier Spare Parts in Kenya — Rollers, Drums & Fusers | Blacktoner",
    description:
      "Photocopier and printer spare parts in Kenya — upper fuser rollers, pressure rollers, drum units, developer units, fuser films, feed rollers and more for Kyocera, Ricoh and Konica Minolta.",
    path: "/spare-parts",
  });

export default function SparePartsCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="spare-parts"
      name="Spare Parts"
      tagline="Rollers, Drums & Fusers"
      intro="Rollers, drum units, developer units, fuser units and more for Kyocera, Ricoh and Konica Minolta machines. Search by your machine model to find the right part."
      highlights={[
        { title: "Model-Specific Parts", body: "Each listing names the machines it fits, so you can match parts to your photocopier." },
        { title: "Wide Range", body: "Upper and lower rollers, drums, blades, belts, gears, chips and maintenance kits." },
        { title: "Need Help Matching?", body: "Send us your machine model and we will confirm the part before you order." },
      ]}
    />
  );
}
