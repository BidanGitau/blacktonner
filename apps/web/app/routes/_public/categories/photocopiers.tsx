import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Photocopiers in Kenya — Kyocera, Ricoh & Konica Minolta | Blacktoner",
    description:
      "Buy photocopiers and multifunction machines in Kenya — Kyocera TASKalfa, Ricoh MP and Konica Minolta Bizhub. Colour and black & white models for every office.",
    path: "/photocopiers",
  });

export default function PhotocopiersCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="photocopiers"
      name="Photocopiers"
      tagline="Kyocera, Ricoh & Konica Minolta"
      intro="Photocopiers and multifunction machines from Kyocera, Ricoh and Konica Minolta for offices, schools and print shops. Browse colour and black and white models and request a quote for the right machine."
      highlights={[
        { title: "Leading Brands", body: "Kyocera, Ricoh and Konica Minolta machines for small offices up to busy print rooms." },
        { title: "Toners & Parts Available", body: "Order matching toners and spare parts for your machine from the same place." },
        { title: "Ask Before You Buy", body: "Not sure which model fits your volume? Contact us and we will help you choose." },
      ]}
    />
  );
}
