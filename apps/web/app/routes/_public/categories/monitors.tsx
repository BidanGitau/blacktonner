import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Monitors in Kenya — Dell, HP, Acer & Samsung | Blacktoner",
    description:
      "Buy monitors in Kenya — 17 to 27 inch Dell, HP, Acer, Asus and Samsung screens, including wide and frameless models. Prices from KES 2,500.",
    path: "/monitors",
  });

export default function MonitorsCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="monitors"
      name="Monitors"
      tagline="17 to 27 Inch Screens"
      intro="Ex-UK Dell, HP, Acer, Asus and Samsung monitors from 17 to 27 inches, including wide and frameless models."
      highlights={[
        { title: "Many Sizes", body: "From 17 inch square screens to 27 inch frameless monitors." },
        { title: "Top Brands", body: "Dell, HP, Acer, Asus and Samsung." },
        { title: "Great Value", body: "Affordable screens for offices, schools and home setups." },
      ]}
    />
  );
}
