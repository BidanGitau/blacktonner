import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Laptops in Kenya — Business, Student & Gaming | Blacktoner",
    description:
      "Buy genuine laptops in Kenya — HP, Dell, Lenovo, Apple and more. Business notebooks, student laptops and gaming rigs with same-day Nairobi delivery and pay-on-delivery.",
    path: "/laptops",
  });

export default function LaptopsCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="laptops"
      name="Laptops"
      tagline="Built For Work, Study & Play"
      intro="Shop a curated range of genuine laptops in Kenya — business notebooks for the office, lightweight ultrabooks for students, and high-performance gaming machines. Every laptop comes with manufacturer warranty, same-day Nairobi dispatch, and pay-on-delivery."
      highlights={[
        {
          title: "Genuine Stock",
          body: "Sourced directly from authorised distributors. No grey-market imports, no surprises.",
        },
        {
          title: "Warranty Backed",
          body: "Every laptop ships with the original manufacturer warranty and full local support.",
        },
        {
          title: "Fast Delivery",
          body: "Same-day dispatch within Nairobi for orders placed before 1pm. Countrywide in 1–3 days.",
        },
      ]}
      faqs={[
        {
          question: "Are these laptops brand new and genuine?",
          answer:
            "Yes. Every laptop we list is brand new, sealed, and sourced from authorised distributors. You get the full manufacturer warranty.",
        },
        {
          question: "Which laptop brands do you stock?",
          answer:
            "We regularly stock HP, Dell, Lenovo, Apple, Acer and ASUS — covering business, student and gaming use cases.",
        },
        {
          question: "Can I pay on delivery?",
          answer:
            "Yes, pay-on-delivery is available within Nairobi. For upcountry orders, we accept M-Pesa, bank transfer and card.",
        },
        {
          question: "Do you offer business bulk pricing?",
          answer:
            "Yes — for orders of 5+ units we offer corporate pricing, free delivery and a single dedicated account manager. Use our catalogue builder to request a quote.",
        },
      ]}
    />
  );
}
