import { memo, useEffect, useState } from "react";
import { Gift, Sparkles } from "lucide-react";
import { Link } from "react-router";

/**
 * Seasonal highlight for the home hero. To run a different celebration, edit
 * CELEBRATION below — it hides itself automatically after `endsAt`.
 */
export const CELEBRATION = {
  label: "Festive Season Deals",
  tagline: "Gift the office, the home & yourself",
  to: "/products",
  endsAt: "2027-01-03T00:00:00+03:00",
  // Countdown targets in order; the first one still in the future is shown.
  milestones: [
    { name: "Jamhuri Day", at: "2026-12-12T00:00:00+03:00" },
    { name: "Christmas", at: "2026-12-25T00:00:00+03:00" },
    { name: "New Year", at: "2027-01-01T00:00:00+03:00" },
  ],
} as const;

function remaining(target: number, now: number) {
  const ms = Math.max(0, target - now);
  return {
    d: Math.floor(ms / 86_400_000),
    h: Math.floor((ms % 86_400_000) / 3_600_000),
    m: Math.floor((ms % 3_600_000) / 60_000),
  };
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-11 flex-col items-center rounded-xl border border-black/10 bg-white/70 px-2 py-1.5 shadow-sm backdrop-blur-md">
      <span className="font-mono text-base font-black tabular-nums leading-none text-black sm:text-lg">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-black/45">{label}</span>
    </div>
  );
}

function FestiveBannerImpl() {
  // Computed after mount so server and client markup match.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  if (now !== null && now >= Date.parse(CELEBRATION.endsAt)) return null;

  const next = now === null ? null : CELEBRATION.milestones.find((m) => Date.parse(m.at) > now) ?? null;
  const t = next && now !== null ? remaining(Date.parse(next.at), now) : null;

  return (
    <div className="mb-5" style={{ animation: "fade-up 0.5s ease forwards" }}>
      <Link
        to={CELEBRATION.to}
        className="festive-pill group relative inline-flex max-w-full items-center gap-2.5 overflow-hidden rounded-full border border-brand/70 bg-white/70 py-1.5 pl-2 pr-4 shadow-sm backdrop-blur-md transition-colors hover:border-brand"
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-black">
          <Gift className="h-4 w-4" strokeWidth={2.2} />
          <Sparkles className="festive-twinkle absolute -right-1 -top-1 h-3 w-3 text-amber-500" />
        </span>
        <span className="min-w-0">
          <span className="festive-text block truncate text-[11px] font-black uppercase tracking-[0.18em] sm:text-xs">
            {CELEBRATION.label}
          </span>
          <span className="block truncate text-[10px] font-medium text-black/55">{CELEBRATION.tagline}</span>
        </span>
      </Link>

      {t && next && (
        <div className="mt-3 flex items-center gap-2" aria-label={`${next.name} countdown`}>
          <span className="mr-1 text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">{next.name} in</span>
          <Unit value={t.d} label="days" />
          <Unit value={t.h} label="hrs" />
          <Unit value={t.m} label="min" />
        </div>
      )}
    </div>
  );
}

export const FestiveBanner = memo(FestiveBannerImpl);

/** Twinkling sparkles layered behind the hero text (pure CSS, no JS). */
export function FestiveSparkles() {
  const dots = [
    { l: "6%", t: "14%", s: 6, d: "0s" }, { l: "22%", t: "78%", s: 4, d: "0.8s" }, { l: "38%", t: "18%", s: 5, d: "1.4s" },
    { l: "47%", t: "62%", s: 7, d: "0.3s" }, { l: "12%", t: "52%", s: 4, d: "1.9s" }, { l: "30%", t: "40%", s: 3, d: "1.1s" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {dots.map((d, i) => (
        <span
          key={i}
          className="festive-twinkle absolute rounded-full bg-brand"
          style={{ left: d.l, top: d.t, width: d.s, height: d.s, animationDelay: d.d, boxShadow: "0 0 12px 2px rgba(250,200,0,.55)" }}
        />
      ))}
    </div>
  );
}
