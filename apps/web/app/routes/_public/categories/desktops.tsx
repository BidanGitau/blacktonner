import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Desktop Computers in Kenya — Complete Sets & CPU-only | Blacktoner",
    description:
      "Buy desktop computers in Kenya — complete sets with monitor, keyboard and mouse, or CPU-only Dell, HP and Lenovo desktops. Prices from KES 11,000.",
    path: "/desktops",
  });

export default function DesktopsCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="desktops"
      name="Desktops"
      tagline="Complete Sets & CPUs"
      intro="Complete desktop sets with monitor, keyboard, mouse and cables, or CPU-only Dell, HP and Lenovo desktops for the office, school or home."
      highlights={[
        { title: "Complete Sets", body: "CPU, monitor, keyboard, mouse and cables in one package." },
        { title: "CPU-Only Deals", body: "Already have a monitor? Buy just the computer and save." },
        { title: "Popular Models", body: "Dell OptiPlex, HP EliteDesk and ProDesk, and Lenovo ThinkCentre." },
      ]}
    />
  );
}
