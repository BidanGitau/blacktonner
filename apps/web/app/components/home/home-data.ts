import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  Briefcase,
  Copy,
  Cpu,
  Laptop,
  Monitor,
  Droplets,
  Headphones,
  Printer,
  ShieldCheck,
  Wrench,
  Truck,
} from "lucide-react";

export const CATEGORIES: Array<{
  name: string;
  slug: string;
  icon: LucideIcon;
  desc: string;
  from: string;
  to: string;
  light: string;
}> = [
  { name: "Laptops", slug: "laptops", icon: Laptop, desc: "Dell, HP & Lenovo business laptops", from: "from-blue-600", to: "to-blue-400", light: "bg-blue-50 text-blue-600" },
  { name: "Desktops", slug: "desktops", icon: Cpu, desc: "Complete sets & CPU-only deals", from: "from-slate-700", to: "to-slate-500", light: "bg-slate-100 text-slate-700" },
  { name: "Monitors", slug: "monitors", icon: Monitor, desc: "17\" to 27\" Dell, HP & more", from: "from-emerald-600", to: "to-emerald-400", light: "bg-emerald-50 text-emerald-600" },
  { name: "Toners", slug: "cartridges", icon: Droplets, desc: "HP, Kyocera, Ricoh & Konica Minolta", from: "from-cyan-600", to: "to-cyan-400", light: "bg-cyan-50 text-cyan-600" },
  { name: "Photocopiers", slug: "photocopiers", icon: Copy, desc: "Kyocera, Ricoh & Konica Minolta", from: "from-blue-600", to: "to-blue-400", light: "bg-blue-50 text-blue-600" },
  { name: "Printers", slug: "printers", icon: Printer, desc: "Epson ink tank & office printers", from: "from-violet-600", to: "to-violet-400", light: "bg-violet-50 text-violet-600" },
  { name: "Spare Parts", slug: "spare-parts", icon: Wrench, desc: "Rollers, drums, fusers & more", from: "from-amber-500", to: "to-yellow-400", light: "bg-amber-50 text-amber-600" },
  { name: "Office Equipment", slug: "office-equipment", icon: Briefcase, desc: "Cutters, binders & shredders", from: "from-rose-600", to: "to-rose-400", light: "bg-rose-50 text-rose-600" },
];

export const TRUST: Array<{
  icon: LucideIcon;
  title: string;
  sub: string;
}> = [
  { icon: Truck, title: "Same-day Delivery", sub: "Within Nairobi" },
  { icon: Banknote, title: "Cash on Delivery", sub: "Pay when you receive" },
  { icon: ShieldCheck, title: "Genuine Products", sub: "100% authentic" },
  { icon: Headphones, title: "Support", sub: "Mon–Sat 8am–6pm" },
];
