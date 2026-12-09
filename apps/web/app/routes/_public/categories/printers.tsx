import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Printers in Kenya — Inkjet, Laser & Multifunction | Blacktoner",
    description:
      "Buy Epson printers and office printers in Kenya — ink tank, laser and multifunction models, with delivery across Kenya.",
    path: "/printers",
  });

export default function PrintersCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="printers"
      name="Printers"
      tagline="Home, Office & Production"
      intro="Epson ink tank and office printers for home, school and office use, including multifunction models that print, scan and copy."
      highlights={[
        {
          title: "Right Printer, First Time",
          body: "Tell us your monthly page count and we'll match you to a printer that won't bleed you dry on toner.",
        },
        {
          title: "Original Consumables",
          body: "We stock genuine cartridges and toners for every printer we sell — no compatibility headaches.",
        },
        {
          title: "Setup & Support",
          body: "Free phone-based setup help, and on-site setup available within Nairobi for office deployments.",
        },
      ]}
      faqs={[
        {
          question: "Inkjet or laser — which printer should I buy?",
          answer:
            "If you print fewer than 200 pages a month and need colour photos, go inkjet. If you print mostly black text and want lower cost per page, choose a laser printer.",
        },
        {
          question: "Do you sell printers that come with extra ink?",
          answer:
            "Yes — Epson EcoTank and similar refillable-ink models ship with up to 2 years of ink in the box. Look for the 'EcoTank' or 'InkTank' label.",
        },
        {
          question: "Can you set up a printer for our office?",
          answer:
            "Yes — for office deployments within Nairobi we provide on-site setup, network configuration, and staff training. Contact us for a quote.",
        },
        {
          question: "Do printers come with cartridges?",
          answer:
            "All printers ship with starter cartridges from the manufacturer. We'll recommend the right replacement cartridges or toners when you buy.",
        },
      ]}
    />
  );
}
