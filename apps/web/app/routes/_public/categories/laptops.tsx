import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Laptops in Kenya — Dell, HP & Lenovo Business Laptops | Blacktoner",
    description:
      "Buy business laptops in Kenya — Dell Latitude, HP EliteBook, ProBook and ZBook, Lenovo ThinkPad. Clear specs and prices from KES 20,000.",
    path: "/laptops",
  });

export default function LaptopsCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="laptops"
      name="Laptops"
      tagline="Dell, HP & Lenovo"
      intro="Dell Latitude, HP EliteBook, ProBook and ZBook, and Lenovo ThinkPad laptops with the processor, memory and storage listed on every product."
      highlights={[
        { title: "Clear Specifications", body: "Processor, RAM and storage are listed on every laptop so you know what you are buying." },
        { title: "Business Brands", body: "Dell Latitude, HP EliteBook, ProBook and ZBook, and Lenovo ThinkPad." },
        { title: "Ask Us", body: "Not sure which laptop fits your work? Chat with us on WhatsApp and we will help you choose." },
      ]}
    />
  );
}
