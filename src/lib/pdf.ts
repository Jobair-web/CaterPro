import { jsPDF } from "jspdf";
import type { Booking } from "@/types";
import {
  bookingGuests, bookingId, bookingManagerName, bookingMenu,
  bookingPricePerPerson, bookingStatusLabel, bookingTitle, bookingTotal,
  bookingCustomerName, bookingPaymentStatus,
} from "./normalize";
import { formatBDT, formatDate } from "./utils";

/** Download a quotation / receipt PDF for a booking. */
export function downloadBookingPdf(booking: Booking) {
  const paid = bookingPaymentStatus(booking) === "Paid";
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const forest: [number, number, number] = [15, 46, 34];
  const brass: [number, number, number] = [185, 151, 91];

  doc.setFillColor(...forest); doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(247, 243, 234); doc.setFont("times", "bold"); doc.setFontSize(24);
  doc.text("CaterPro", 15, 16);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(...brass);
  doc.text(paid ? "PAYMENT RECEIPT" : "BOOKING QUOTATION", 15, 24);
  doc.setTextColor(247, 243, 234); doc.setFontSize(9);
  doc.text(`Booking #${bookingId(booking).slice(-8).toUpperCase()}`, 150, 16);
  doc.text(`Issued ${formatDate(new Date().toISOString())}`, 150, 22);

  let y = 46;
  doc.setTextColor(28, 36, 32); doc.setFont("times", "bold"); doc.setFontSize(17);
  doc.text(bookingTitle(booking), 15, y); y += 8;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10.5);
  const rows: [string, string][] = [
    ["Customer", bookingCustomerName(booking)],
    ["Catering partner", bookingManagerName(booking)],
    ["Event type", booking.eventType || "—"],
    ["Event date", formatDate(booking.eventDate)],
    ["Location", booking.location || "—"],
    ["Guests", String(bookingGuests(booking))],
    ["Price per person", formatBDT(bookingPricePerPerson(booking))],
    ["Booking status", bookingStatusLabel(booking)],
    ["Payment status", bookingPaymentStatus(booking)],
  ];
  for (const [k, v] of rows) {
    doc.setTextColor(110, 110, 100); doc.text(k, 15, y);
    doc.setTextColor(28, 36, 32); doc.text(String(v), 65, y); y += 6.5;
  }
  const menu = bookingMenu(booking);
  if (menu.length) {
    y += 4; doc.setFont("times", "bold"); doc.setFontSize(14); doc.text("Menu", 15, y); y += 7;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10.5);
    for (const item of menu) {
      if (y > 255) { doc.addPage(); y = 20; }
      doc.text(`•  ${item.name}`, 18, y);
      doc.setTextColor(110, 110, 100); doc.text(String(item.category ?? ""), 150, y);
      doc.setTextColor(28, 36, 32); y += 6;
    }
  }
  y += 6; doc.setDrawColor(...brass); doc.setLineWidth(0.6); doc.line(15, y, 195, y); y += 9;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text(paid ? "Total paid" : "Total payable after event completion", 15, y);
  doc.text(formatBDT(bookingTotal(booking)), 195, y, { align: "right" }); y += 12;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(110, 110, 100);
  doc.text("Payment is collected only after your event is completed — never in advance. Thank you for choosing CaterPro.", 15, y, { maxWidth: 180 });
  doc.save(`caterpro-${paid ? "receipt" : "quotation"}-${bookingId(booking).slice(-8)}.pdf`);
}
