import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { BRAND } from "~/lib/brand";
import type { Invoice } from "~/types";

async function loadLogoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch("/logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result as string);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch { return null; }
}

const fmt = (n: number) => `KES ${Number(n).toLocaleString()}`;
const formatDate = (date: string | null | undefined) =>
  date ? new Date(date).toLocaleDateString("en-KE", { day: "2-digit", month: "short", year: "numeric" }) : "—";

function drawFooter(
  doc: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  page: number,
  totalPages: number,
) {
  const footerY = pageHeight - 44;

  doc.setDrawColor(232);
  doc.setLineWidth(0.5);
  doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(55);
  doc.text(`${BRAND.name} · ${BRAND.address}`, margin, footerY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(130);
  doc.text(BRAND.domain, margin, footerY + 11);
  doc.text(`${BRAND.phone} · ${BRAND.email}`, pageWidth - margin, footerY, { align: "right" });
  doc.text(`Page ${page} of ${totalPages}`, pageWidth - margin, footerY + 11, { align: "right" });
}

function drawLabelValue(
  doc: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  opts: { bold?: boolean; muted?: boolean; large?: boolean } = {},
) {
  doc.setFont("helvetica", opts.bold ? "bold" : "normal");
  doc.setFontSize(opts.large ? 12 : 9);
  doc.setTextColor(opts.muted ? 120 : 45);
  doc.text(label, x, y);
  doc.setFont("helvetica", opts.bold ? "bold" : "normal");
  doc.setFontSize(opts.large ? 13 : 9.5);
  doc.setTextColor(opts.bold ? 20 : 50);
  doc.text(value, x + width, y, { align: "right" });
}

export async function exportInvoicePdf(invoice: Invoice) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;

  // Header — logo + wordmark
  const logo = await loadLogoDataUrl();
  if (logo) { try { doc.addImage(logo, "PNG", margin, 36, 36, 36); } catch {} }

  doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(20);
  doc.text(BRAND.name, margin + 48, 56);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120);
  doc.text("INVOICE", margin + 48, 70, { charSpace: 1.5 });
  doc.text(`${BRAND.phone}  ·  ${BRAND.email}`, margin + 48, 82);

  // Right meta
  doc.setFontSize(8).setTextColor(120);
  doc.text("INVOICE NO.", pageWidth - margin, 50, { align: "right", charSpace: 1.5 });
  doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(20);
  doc.text(invoice.number, pageWidth - margin, 66, { align: "right" });

  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120);
  doc.text("DATE", pageWidth - margin, 82, { align: "right", charSpace: 1.5 });
  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(20);
  doc.text(formatDate(invoice.createdAt), pageWidth - margin, 95, { align: "right" });

  // Divider
  doc.setDrawColor(220).setLineWidth(0.5);
  doc.line(margin, 110, pageWidth - margin, 110);

  // Bill-to / due
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120);
  doc.text("BILL TO", margin, 130, { charSpace: 1.5 });
  doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(20);
  doc.text(invoice.customer?.name ?? "", margin, 145);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(80);
  let yCursor = 158;
  if (invoice.customer?.company) { doc.text(invoice.customer.company, margin, yCursor); yCursor += 12; }
  if (invoice.customer?.phone)   { doc.text(invoice.customer.phone, margin, yCursor); yCursor += 12; }
  if (invoice.customer?.email)   { doc.text(invoice.customer.email, margin, yCursor); yCursor += 12; }
  if (invoice.customer?.address) {
    const split = doc.splitTextToSize(invoice.customer.address, 220);
    doc.text(split, margin, yCursor); yCursor += split.length * 12;
  }

  if (invoice.dueDate) {
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120);
    doc.text("DUE DATE", pageWidth - margin, 130, { align: "right", charSpace: 1.5 });
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(20);
    doc.text(formatDate(invoice.dueDate), pageWidth - margin, 145, { align: "right" });
  }

  const statusLabel = invoice.status.toUpperCase();
  const statusWidth = Math.max(72, doc.getTextWidth(statusLabel) + 24);
  const statusX = pageWidth - margin - statusWidth;
  doc.setFillColor(250, 250, 249);
  doc.setDrawColor(225);
  doc.roundedRect(statusX, 162, statusWidth, 24, 4, 4, "FD");
  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(70);
  doc.text(statusLabel, pageWidth - margin - 12, 177, { align: "right", charSpace: 1 });

  // Items table
  const startY = Math.max(yCursor + 20, 204);
  autoTable(doc, {
    startY,
    head: [["#", "Description", "Qty", "Unit Price", "Line Total"]],
    body: (invoice.items ?? []).map((it, i) => [
      String(i + 1).padStart(2, "0"),
      it.sku ? `${it.description}\n${it.sku}` : it.description,
      String(it.quantity),
      fmt(Number(it.unitPrice)),
      fmt(Number(it.total)),
    ]),
    theme: "plain",
    margin: { left: margin, right: margin },
    styles: {
      font: "helvetica",
      fontSize: 9,
      textColor: [40, 40, 40],
      cellPadding: { top: 9, right: 7, bottom: 9, left: 7 },
      overflow: "linebreak",
      lineColor: [232, 232, 232],
      lineWidth: 0,
    },
    headStyles: {
      fillColor: [250, 250, 249],
      textColor: [120, 120, 120],
      fontStyle: "bold",
      fontSize: 8,
      cellPadding: { top: 8, right: 7, bottom: 8, left: 7 },
      lineWidth: { bottom: 0.75 },
      lineColor: [20, 20, 20],
    },
    bodyStyles: { lineWidth: { bottom: 0.5 }, lineColor: [235, 235, 235] },
    columnStyles: {
      0: { cellWidth: 28, textColor: [150, 150, 150] },
      1: { cellWidth: "auto" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 88, halign: "right" },
      4: { cellWidth: 96, halign: "right", fontStyle: "bold" },
    },
  });

  const tableEndY = (doc as any).lastAutoTable.finalY ?? startY + 40;
  const footerTop = pageHeight - 72;

  // Totals block
  const paidAmount = Number(invoice.paidAmount);
  const balance = Number(invoice.total) - paidAmount;
  const hasTax = Number(invoice.taxAmount) > 0;
  const hasPayment = paidAmount > 0;
  const summaryWidth = 244;
  const summaryHeight = 126 + (hasTax ? 16 : 0) + (hasPayment ? 34 : 0);
  const summaryX = pageWidth - margin - summaryWidth;
  let summaryY = tableEndY + 18;
  if (summaryY + summaryHeight > footerTop) {
    doc.addPage();
    summaryY = margin;
  }

  doc.setFillColor(250, 250, 249);
  doc.rect(summaryX, summaryY, summaryWidth, summaryHeight, "F");
  doc.setDrawColor(226);
  doc.setLineWidth(0.5);
  doc.rect(summaryX, summaryY, summaryWidth, summaryHeight);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text("INVOICE SUMMARY", summaryX + 14, summaryY + 17, { charSpace: 1.1 });

  let rowY = summaryY + 39;
  drawLabelValue(doc, "Subtotal", fmt(Number(invoice.subtotal)), summaryX + 14, rowY, summaryWidth - 28, { muted: true });
  rowY += 16;
  if (hasTax) {
    drawLabelValue(doc, `Tax (${Number(invoice.taxRate)}%)`, fmt(Number(invoice.taxAmount)), summaryX + 14, rowY, summaryWidth - 28, { muted: true });
    rowY += 16;
  }

  doc.setFillColor(20, 20, 20);
  doc.rect(summaryX, rowY + 2, summaryWidth, 32, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255);
  doc.text("TOTAL", summaryX + 14, rowY + 23, { charSpace: 1.1 });
  doc.setFontSize(13);
  doc.text(fmt(Number(invoice.total)), summaryX + summaryWidth - 14, rowY + 23, { align: "right" });
  rowY += 52;

  if (hasPayment) {
    drawLabelValue(doc, "Paid", `- ${fmt(paidAmount)}`, summaryX + 14, rowY, summaryWidth - 28, { muted: true });
    rowY += 17;
    drawLabelValue(doc, "Balance due", fmt(Math.max(balance, 0)), summaryX + 14, rowY, summaryWidth - 28, { bold: true, large: true });
  } else {
    drawLabelValue(doc, "Amount due", fmt(Math.max(balance, 0)), summaryX + 14, rowY, summaryWidth - 28, { bold: true, large: true });
  }

  // Notes
  let contentY = summaryY + summaryHeight + 26;
  if (invoice.notes) {
    const split = doc.splitTextToSize(invoice.notes, pageWidth - margin * 2);
    if (contentY + split.length * 11 + 22 > footerTop) {
      doc.addPage();
      contentY = margin;
    }
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(120);
    doc.text("NOTES", margin, contentY, { charSpace: 1.5 });
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(40);
    doc.text(split, margin, contentY + 15);
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    drawFooter(doc, pageWidth, pageHeight, margin, page, totalPages);
  }

  doc.save(`${invoice.number}.pdf`);
}
