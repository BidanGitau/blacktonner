import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Laptop & Office Accessories in Kenya | Blacktoner",
    description:
      "Laptop bags, chargers, docking stations, cables, mice, keyboards and more — genuine accessories for your laptop and office setup. Same-day Nairobi delivery.",
    path: "/accessories",
  });

export default function AccessoriesCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="accessories"
      name="Accessories"
      tagline="Round Out Your Setup"
      intro="Genuine accessories to keep your laptop, printer and office working smoothly — bags, chargers, docking stations, cables, mice, keyboards and more. All accessories are sourced from authorised distributors and ship the same day within Nairobi."
      highlights={[
        {
          title: "Made To Match",
          body: "Looking for a charger or dock? We'll point you to the exact accessory your laptop model needs.",
        },
        {
          title: "Genuine Or Quality Compatible",
          body: "OEM accessories for total peace of mind, plus tested compatible options when you want to save.",
        },
        {
          title: "Fast Restocks",
          body: "Popular cables, chargers and bags are restocked weekly so they're rarely out of stock.",
        },
      ]}
      faqs={[
        {
          question: "Will this charger work with my laptop?",
          answer:
            "Open the charger product and check the 'Compatible Laptops' list, or send us your laptop model — we'll confirm before you buy.",
        },
        {
          question: "Do you stock docking stations for MacBooks?",
          answer:
            "Yes — we carry USB-C and Thunderbolt docks compatible with modern MacBooks and Windows ultrabooks.",
        },
      ]}
    />
  );
}
