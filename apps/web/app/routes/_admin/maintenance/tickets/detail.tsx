import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { AlertTriangle, ArrowLeft, Loader2, Plus } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { TicketResolutionPanel } from "~/components/admin/ticket/TicketResolutionPanel";
import { TicketSidebar } from "~/components/admin/ticket/TicketSidebar";
import { TicketStatusStrip } from "~/components/admin/ticket/TicketStatusStrip";
import { TicketTimeline } from "~/components/admin/ticket/TicketTimeline";
import { useAuthStore } from "~/store/auth";
import {
  useAddTicketPart, useAddTicketUpdate, useDeleteTicket, useTicket, useTicketTechnicians,
  useUpdateTicketPart,
  useUpdateTicket, useUpload,
} from "~/lib/queries";
import {
  TICKET_PRIORITY_COLORS, TICKET_PRIORITY_LABELS,
  TICKET_PART_STATUS_LABELS,
  TICKET_STATUS_COLORS, TICKET_STATUS_LABELS,
  type TicketPartStatus,
  type TicketStatus,
} from "~/types";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: ticket, isLoading } = useTicket(id ?? "");
  const { data: techs = [] } = useTicketTechnicians();
  const update = useUpdateTicket();
  const addUpdate = useAddTicketUpdate();
  const addPart = useAddTicketPart();
  const updatePart = useUpdateTicketPart();
  const remove = useDeleteTicket();
  const upload = useUpload();

  const [updateBody, setUpdateBody] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [reportNotes, setReportNotes] = useState("");
  const [partDescription, setPartDescription] = useState("");
  const [partQuantity, setPartQuantity] = useState(1);
  const [signoffName, setSignoffName] = useState("");
  const [signoffNotes, setSignoffNotes] = useState("");
  const [transitionError, setTransitionError] = useState<string | null>(null);

  if (isLoading || !ticket) {
    return (
      <div className="px-6 py-8 lg:px-10 lg:py-10 space-y-4">
        <div className="h-8 w-64 animate-pulse bg-stone-100" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="h-96 animate-pulse rounded-md bg-stone-100" />
          <div className="h-72 animate-pulse rounded-md bg-stone-100" />
        </div>
      </div>
    );
  }

  function handleAdvance(next: TicketStatus) {
    if (!ticket) return;
    if (next === ticket.status) return;
    setTransitionError(null);

    if (next === "resolved" && !ticket.reportUrl && !reportNotes.trim() && !reportFile) {
      setTransitionError("Attach a resolution report (file or notes) before marking resolved.");
      return;
    }

    update.mutate({ id: ticket.id, status: next });
  }

  function handlePostUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!ticket || !updateBody.trim()) return;
    addUpdate.mutate(
      { ticketId: ticket.id, body: updateBody.trim(), authorId: user?.id },
      { onSuccess: () => setUpdateBody("") },
    );
  }

  async function handleSubmitReport(opts: { resolve: boolean }) {
    if (!ticket) return;
    setTransitionError(null);

    let reportUrl = ticket.reportUrl;
    if (reportFile) {
      try {
        const dataUrl = await readAsDataUrl(reportFile);
        const result = await upload.mutateAsync({ filename: reportFile.name, data: dataUrl });
        reportUrl = result.url;
      } catch (err: any) {
        setTransitionError(err?.message ?? "Upload failed");
        return;
      }
    }

    if (opts.resolve && !reportUrl && !reportNotes.trim()) {
      setTransitionError("Attach a file or write resolution notes before resolving.");
      return;
    }

    update.mutate(
      {
        id: ticket.id,
        reportUrl: reportUrl ?? undefined,
        reportNotes: reportNotes.trim() || undefined,
        ...(opts.resolve ? { status: "resolved" } : {}),
      },
      { onSuccess: () => { setReportFile(null); setReportNotes(""); } },
    );
  }

  function handleAddPart(e: React.FormEvent) {
    e.preventDefault();
    if (!ticket || !partDescription.trim()) return;
    addPart.mutate(
      {
        ticketId: ticket.id,
        description: partDescription.trim(),
        quantity: partQuantity,
      },
      { onSuccess: () => { setPartDescription(""); setPartQuantity(1); } },
    );
  }

  function handlePartStatus(partId: string, status: TicketPartStatus) {
    if (!ticket) return;
    updatePart.mutate({ ticketId: ticket.id, partId, status });
  }

  function handleCloseTicket() {
    if (!ticket) return;
    setTransitionError(null);
    const existingName = ticket.customerSignoffName?.trim();
    const nextName = signoffName.trim() || existingName;
    if (!nextName) {
      setTransitionError("Capture the customer's sign-off name before admin close-out.");
      return;
    }
    update.mutate({
      id: ticket.id,
      status: "closed",
      customerSignoffName: nextName,
      customerSignoffNotes: signoffNotes.trim() || ticket.customerSignoffNotes || null,
    });
  }

  const showResolutionPanel = ["in_progress", "awaiting_parts", "resolved", "closed"].includes(ticket.status);
  const showUpdateForm = ticket.status !== "closed" && ticket.status !== "cancelled";
  const reportPanelPending = upload.isPending || update.isPending;
  const isAdmin = user?.role === "admin";
  const canRoute = user?.role === "admin" || user?.role === "sales";
  const canCancel = canRoute;
  const canDelete = isAdmin;
  const canClose = isAdmin;
  const canManageParts = canRoute;
  const canRequestParts = ["in_progress", "awaiting_parts"].includes(ticket.status);
  const showPartsPanel = canRequestParts || (ticket.partRequests ?? []).length > 0;
  const allowedNextStatuses = allowedTicketTransitions(ticket.status, user?.role);

  return (
    <div className="px-6 py-8 lg:px-10 lg:py-10">
      <header className="mb-6 flex flex-wrap items-center gap-4 border-b border-stone-200 pb-6">
        <Link
          to="/admin/maintenance/tickets"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-200 text-black/55 hover:border-black hover:text-black"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">
            <span>Ticket</span>
            <span className="font-mono text-black/65">{ticket.number}</span>
          </p>
          <h1 className="truncate font-black tracking-tight text-black" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)" }}>
            {ticket.title}
          </h1>
        </div>
        <Badge variant="outline" className={TICKET_PRIORITY_COLORS[ticket.priority]}>
          {TICKET_PRIORITY_LABELS[ticket.priority]}
        </Badge>
        <Badge variant="outline" className={TICKET_STATUS_COLORS[ticket.status]}>
          {TICKET_STATUS_LABELS[ticket.status]}
        </Badge>
      </header>

      <TicketStatusStrip
        current={ticket.status}
        hasReport={!!ticket.reportUrl}
        hasPendingReport={!!reportFile || !!reportNotes.trim()}
        onAdvance={handleAdvance}
        disabled={update.isPending}
        canCancel={canCancel}
        allowedNextStatuses={allowedNextStatuses}
      />

      {transitionError && (
        <div className="mb-6 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600" strokeWidth={1.8} />
          <p className="text-sm text-red-700">{transitionError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-md border border-stone-200 bg-white p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/45">Description</p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-black/80">{ticket.description}</p>
          </section>

          {showResolutionPanel && (
            <TicketResolutionPanel
              ticket={ticket}
              reportFile={reportFile}
              reportNotes={reportNotes}
              onFileChange={setReportFile}
              onNotesChange={setReportNotes}
              onSave={() => handleSubmitReport({ resolve: false })}
              onResolve={() => handleSubmitReport({ resolve: true })}
              pending={reportPanelPending}
            />
          )}

          {showPartsPanel && (
            <section className="rounded-md border border-stone-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/45">Parts</p>
                {(ticket.partRequests ?? []).length > 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35">
                    {ticket.partRequests!.length} request{ticket.partRequests!.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <form onSubmit={handleAddPart} className="mt-4 grid gap-2 sm:grid-cols-[1fr_90px_auto]">
                <input
                  value={partDescription}
                  onChange={(e) => setPartDescription(e.target.value)}
                  placeholder="Fuser unit, pickup roller, toner cartridge…"
                  disabled={addPart.isPending || !canRequestParts}
                  className="h-10 border border-stone-200 bg-white px-3 text-sm focus:border-black focus:outline-none disabled:bg-stone-50"
                />
                <input
                  type="number"
                  min={1}
                  value={partQuantity}
                  onChange={(e) => setPartQuantity(Number(e.target.value || 1))}
                  disabled={addPart.isPending || !canRequestParts}
                  className="h-10 border border-stone-200 bg-white px-3 text-sm focus:border-black focus:outline-none disabled:bg-stone-50"
                />
                <Button type="submit" disabled={addPart.isPending || !canRequestParts || !partDescription.trim()}>
                  Request Part
                </Button>
              </form>

              {(ticket.partRequests ?? []).length > 0 && (
                <div className="mt-4 divide-y divide-stone-100 rounded-md border border-stone-200">
                  {ticket.partRequests!.map((part) => (
                    <div key={part.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-black">{part.description}</p>
                        <p className="text-xs text-black/45">
                          Qty {part.quantity}
                          {part.requestedBy?.name ? ` · requested by ${part.requestedBy.name}` : ""}
                        </p>
                      </div>
                      {canManageParts ? (
                        <select
                          value={part.status}
                          onChange={(e) => handlePartStatus(part.id, e.target.value as TicketPartStatus)}
                          disabled={updatePart.isPending}
                          className="h-9 rounded-md border border-stone-200 bg-white px-3 text-xs font-semibold uppercase tracking-[0.12em] text-black/65 focus:outline-none focus:ring-1 focus:ring-black/40"
                        >
                          {(Object.entries(TICKET_PART_STATUS_LABELS) as [TicketPartStatus, string][]).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
                          {TICKET_PART_STATUS_LABELS[part.status]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {ticket.status === "resolved" && isAdmin && (
            <section className="rounded-md border border-emerald-200 bg-emerald-50 p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700">Customer Sign-Off</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  value={signoffName}
                  onChange={(e) => setSignoffName(e.target.value)}
                  placeholder={ticket.customerSignoffName || "Customer name"}
                  className="h-10 border border-emerald-200 bg-white px-3 text-sm focus:border-emerald-700 focus:outline-none"
                />
                <input
                  value={signoffNotes}
                  onChange={(e) => setSignoffNotes(e.target.value)}
                  placeholder="Sign-off notes"
                  className="h-10 border border-emerald-200 bg-white px-3 text-sm focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </section>
          )}

          {showUpdateForm && (
            <section className="rounded-md border border-stone-200 bg-white p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/45">Post Update</p>
              <form onSubmit={handlePostUpdate} className="mt-3 space-y-3">
                <textarea
                  value={updateBody}
                  onChange={(e) => setUpdateBody(e.target.value)}
                  rows={3}
                  placeholder="Spoke to customer, ETA tomorrow 10am · waiting for fuser part to arrive…"
                  className="w-full resize-none border border-stone-200 bg-white p-3 text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
                <Button type="submit" disabled={addUpdate.isPending || !updateBody.trim()}>
                  {addUpdate.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Post
                </Button>
              </form>
            </section>
          )}

          <TicketTimeline updates={ticket.updates} />
        </div>

        <TicketSidebar
          ticket={ticket}
          techs={techs}
          pending={update.isPending}
          onPriorityChange={(priority) => update.mutate({ id: ticket.id, priority })}
          onAssign={(agentId) => update.mutate({ id: ticket.id, assignedToId: agentId || null })}
          onSchedule={(value) => update.mutate({ id: ticket.id, scheduledFor: value || null })}
          onClose={handleCloseTicket}
          onDelete={() => {
            if (!confirm(`Delete ticket ${ticket.number}? Updates and report will be lost.`)) return;
            remove.mutate(ticket.id, { onSuccess: () => navigate("/admin/maintenance/tickets") });
          }}
          deletePending={remove.isPending}
          canRoute={canRoute}
          canClose={canClose}
          canDelete={canDelete}
        />
      </div>
    </div>
  );
}

function allowedTicketTransitions(status: TicketStatus, role?: string): TicketStatus[] {
  if (role === "technician") {
    const transitions: Record<TicketStatus, TicketStatus[]> = {
      new_ticket: [],
      assigned: ["in_progress"],
      in_progress: ["awaiting_parts", "resolved"],
      awaiting_parts: ["in_progress"],
      resolved: [],
      closed: [],
      cancelled: [],
    };
    return transitions[status];
  }

  const transitions: Record<TicketStatus, TicketStatus[]> = {
    new_ticket: ["assigned", "cancelled"],
    assigned: ["in_progress", "new_ticket", "cancelled"],
    in_progress: ["awaiting_parts", "resolved", "cancelled"],
    awaiting_parts: ["in_progress", "cancelled"],
    resolved: role === "admin" ? ["closed", "in_progress"] : ["in_progress"],
    closed: [],
    cancelled: [],
  };

  return transitions[status] ?? [];
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Couldn't read file"));
    reader.readAsDataURL(file);
  });
}
