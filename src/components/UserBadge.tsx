import { TIERS, type Tier } from "@/config/app.config";
import { cn } from "@/lib/utils";

const STYLE: Record<Tier, string> = {
  general: "bg-ink-100 text-ink-700",
  amateur: "bg-emerald-100 text-emerald-700",
  pro: "bg-brand-100 text-brand-700",
  admin: "bg-amber-100 text-amber-700",
};

export function UserBadge({ tier }: { tier: Tier }) {
  return (
    <span
      className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", STYLE[tier])}
    >
      {TIERS[tier].label}
    </span>
  );
}
