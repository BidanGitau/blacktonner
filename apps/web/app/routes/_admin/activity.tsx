import { useState } from "react";
import { Activity, Filter } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { useActivity } from "~/lib/queries";
import { formatDate } from "~/lib/admin-ui";

const selectCls = "h-9 rounded-md border border-stone-200 bg-white px-3 text-sm text-black focus:outline-none focus:ring-1 focus:ring-black/40";

export default function ActivityPage() {
  const [module, setModule] = useState("all");
  const { data: events = [], isLoading } = useActivity({ module, limit: 120 });

  return (
    <div className="px-6 py-8 lg:px-10 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Admin</p>
          <h1 className="font-black uppercase tracking-tight text-black" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)" }}>
            Activity
          </h1>
        </div>
        <label className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-black/35" />
          <select value={module} onChange={(e) => setModule(e.target.value)} className={selectCls}>
            <option value="all">All modules</option>
            <option value="sales">Sales</option>
            <option value="maintenance">Maintenance</option>
            <option value="orders">Orders</option>
            <option value="inventory">Inventory</option>
          </select>
        </label>
      </header>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-md bg-stone-100" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 border border-stone-200 bg-stone-50 py-16 text-center">
          <Activity className="h-7 w-7 text-black/35" strokeWidth={1.5} />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black">No activity yet</p>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-md border border-stone-200 bg-white">
          {events.map((event) => (
            <li key={event.id} className="border-b border-stone-100 px-5 py-4 last:border-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-stone-200 bg-stone-50 text-black/60">
                      {event.module}
                    </Badge>
                    <p className="text-sm font-semibold text-black">{event.summary}</p>
                  </div>
                  <p className="mt-1 text-xs text-black/50">
                    {event.actor?.name ?? event.actorName ?? "System"}
                    {event.customer ? ` · ${event.customer.name}` : ""}
                  </p>
                </div>
                <p className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.18em] text-black/35">
                  {formatDate(event.createdAt, "long")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
