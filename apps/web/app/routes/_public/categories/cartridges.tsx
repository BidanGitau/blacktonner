import type { MetaFunction } from "react-router";

import { CategoryLandingPage } from "~/components/category/CategoryLandingPage";
import { pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Toner Cartridges & Printer Ink in Kenya | Blacktoner",
    description:
      "Buy original and compatible toner cartridges and printer ink in Kenya. HP, Canon, Brother, Epson and more — fast Nairobi delivery, genuine yields, and bulk pricing for offices.",
    path: "/cartridges",
  });

export default function CartridgesCategoryRoute() {
  return (
    <CategoryLandingPage
      slug="cartridges"
      name="Cartridges & Toner"
      tagline="Ink & Toner Done Right"
      intro="Original and high-quality compatible cartridges for every major printer brand. From HP and Canon to Brother, Epson, Lexmark and Samsung — we hold the cartridges your printer actually uses, with real page-yield estimates and bulk pricing for offices."
      highlights={[
        {
          title: "Find By Printer Model",
          body: "Tell us your printer model and we'll match the exact toner or ink cartridge you need.",
        },
        {
          title: "Original Or Compatible",
          body: "Choose original (OEM) cartridges for warranty work, or quality-tested compatibles to cut cost per page.",
        },
        {
          title: "Office Refill Plans",
          body: "Set up scheduled toner deliveries so your office never runs out mid-print-job.",
        },
      ]}
      faqs={[
        {
          question: "Are compatible cartridges safe for my printer?",
          answer:
            "Yes — the compatible cartridges we stock are quality-tested and won't void most printer warranties. We list yield estimates so you can compare cost per page honestly.",
        },
        {
          question: "How do I find the right cartridge for my printer?",
          answer:
            "Search for your printer model on this page, or open any printer product to see compatible cartridges listed under 'Pairs With'.",
        },
        {
          question: "Do you do office toner contracts?",
          answer:
            "Yes — we set up monthly or quarterly toner refill schedules for offices. You get priority dispatch and bulk pricing. Contact sales for a quote.",
        },
      ]}
    />
  );
}
