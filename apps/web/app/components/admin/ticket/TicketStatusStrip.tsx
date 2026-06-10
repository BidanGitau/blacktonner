import { X } from "lucide-react";
import { TICKET_STATUS_LABELS, type TicketStatus } from "~/types";

const PIPELINE_ORDER: TicketStatus[] = [
  "new_ticket", "assigned", "in_progress", "awaiting_parts", "resolved", "closed",
];

interface Props {
  current: TicketStatus;
  hasReport: boolean;
  hasPendingReport: boolean;
  onAdvance: (next: TicketStatus) => void;
  disabled?: boolean;
  canCancel?: boolean;
  allowedNextStatuses?: TicketStatus[];
}

export function TicketStatusStrip({
  current,
  hasReport,
  hasPendingReport,
  onAdvance,
  disabled,
  canCancel = true,
  allowedNextStatuses,
}: Props) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2">
      {PIPELINE_ORDER.map((s) => {
        const isCurrent = s === current;
        const isPast = PIPELINE_ORDER.indexOf(s) < PIPELINE_ORDER.indexOf(current);
        const isResolveLocked = s === "resolved" && !hasReport && !hasPendingReport;
        const isAllowed = isCurrent || !allowedNextStatuses || allowedNextStatuses.includes(s);
        const isDisabled = disabled || !isAllowed || isResolveLocked;
        return (
          <button
            key={s}
            type="button"
            onClick={() => onAdvance(s)}
            disabled={isDisabled}
            title={
              isResolveLocked
                ? "Attach a resolution report first"
                : !isAllowed
                ? "Not available at this step"
                : undefined
            }
            className={`px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
              isCurrent
                ? "bg-black text-white"
              : isPast
                ? `bg-stone-100 text-black/55 ${isDisabled ? "" : "hover:bg-stone-200"}`
                : isDisabled
                ? "border border-stone-200 bg-white text-black/30"
                : "border border-stone-200 bg-white text-black/55 hover:border-black hover:text-black"
            }`}
          >
            {TICKET_STATUS_LABELS[s]}
          </button>
        );
      })}
      {canCancel && (
        <>
          <span className="mx-1 h-4 w-px bg-stone-200" />
          <button
            type="button"
            onClick={() => onAdvance("cancelled")}
            disabled={disabled || current === "cancelled" || (allowedNextStatuses ? !allowedNextStatuses.includes("cancelled") : false)}
            className={`inline-flex items-center gap-1 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
              current === "cancelled"
                ? "bg-red-600 text-white"
                : "border border-stone-200 bg-white text-black/55 hover:border-red-600 hover:text-red-600 disabled:text-black/30 disabled:hover:border-stone-200"
            }`}
          >
            <X className="h-3 w-3" /> Cancel
          </button>
        </>
      )}
    </nav>
  );
}
