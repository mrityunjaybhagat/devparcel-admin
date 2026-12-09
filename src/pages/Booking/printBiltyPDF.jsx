
import { jsPDF } from "jspdf";
import { getData } from "../../api/apiAxios";

const COPIES = ["OFFICE COPY", "CONSIGNEE COPY", "CONSIGNOR COPY"];

const n = (v) => Number(v) || 0;
const money = (v) => n(v).toFixed(2);
const txt = (v) =>
  v === undefined || v === null || String(v).trim() === "" ? "-" : String(v);

const fmtDate = (d) => {
  if (!d) return "-";
  const [y, m, day] = String(d).slice(0, 10).split("-");
  return `${day}-${m}-${y}`;
};

const L = 8;
const W = 194;
const H = 93;
const STEP = 97;

function cell(doc, label, value, x, y, w) {
  doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(100);
  doc.text(label, x, y);
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(0);
  doc.text(doc.splitTextToSize(txt(value), w - 2)[0], x, y + 4.5);
}

function party(doc, title, name, address, gstin, phone, x, top) {
  const w = W / 2 - 6;
  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(100);
  doc.text(title, x, top + 22);
  doc.setFontSize(9).setTextColor(0);
  doc.text(doc.splitTextToSize(txt(name), w)[0], x, top + 27);
  doc.setFont("helvetica", "normal").setFontSize(8);
  doc.text(doc.splitTextToSize(txt(address), w).slice(0, 2), x, top + 31);
  doc.text(`GSTIN: ${txt(gstin)}`, x, top + 43);
  doc.text(`PHONE: ${txt(phone)}`, x + w / 2 + 6, top + 43);
}

function drawCopy(doc, b, label, top) {
  doc.setDrawColor(0).setLineWidth(0.3);
  doc.rect(L, top, W, H);

  // Header
  doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(0);
  doc.text("DEV PARCEL SERVICES", L + 3, top + 7);
  doc.setFontSize(9);
  doc.text(label, L + W - 3, top + 7, { align: "right" });
  doc.line(L, top + 10, L + W, top + 10);

  // Bilty no / date
  doc.setFontSize(9);
  doc.text(`BILTY NO: ${txt(b.consignment_no)}`, L + 3, top + 15);
  doc.text(`DATE: ${fmtDate(b.date)}`, L + W - 3, top + 15, { align: "right" });
  doc.line(L, top + 18, L + W, top + 18);

  // Consignor / Consignee
  doc.line(L + W / 2, top + 18, L + W / 2, top + 46);

  party(
    doc, "CONSIGNOR",
    b.consignor_name, b.consignor_address,
    b.consignor_gstin, b.consignor_phone,
    L + 3, top
  );

  party(
    doc, "CONSIGNEE",
    b.consignee_name, b.consignee_address,
    b.consignee_gstin, b.consignee_phone,
    L + W / 2 + 3, top
  );

  doc.line(L, top + 46, L + W, top + 46);

  // From / To
  doc.setFont("helvetica", "bold").setFontSize(9);
  doc.text(`FROM: ${txt(b.from_city)}`, L + 3, top + 51);
  doc.text(`TO: ${txt(b.to_city)}`, L + W / 2 + 3, top + 51);
  doc.line(L, top + 54, L + W, top + 54);

  // Row 1
  const w4 = W / 4;
  cell(doc, "INVOICE NO", b.invoice_no, L + 3, top + 58, w4);
  cell(doc, "PAYMENT", b.payment_type, L + w4 + 3, top + 58, w4);
  cell(doc, "ARTICLES", b.articles, L + w4 * 2 + 3, top + 58, w4);
  cell(doc, "DESCRIPTION", b.description, L + w4 * 3 + 3, top + 58, w4);

  // Row 2
  const w6 = W / 6;
  const row2 = [
    ["ACTUAL WT.", b.actual_weight ? `${b.actual_weight} kg` : "-"],
    ["CHARGEABLE WT.", b.chargeable_weight ? `${b.chargeable_weight} kg` : "-"],
    ["RATE", money(b.rate)],
    ["GOODS VALUE", money(b.value)],
    ["BILTY CHARGE", money(b.bilti_charge)],
    ["FREIGHT", money(b.freight)],
  ];

  row2.forEach(([lbl, val], i) =>
    cell(doc, lbl, val, L + w6 * i + 3, top + 69, w6)
  );

  doc.line(L, top + 77, L + W, top + 77);

  // Extras
  doc.setFont("helvetica", "normal").setFontSize(8);
  doc.text(
    `Insurance: ${money(b.insurance)} | Pickup: ${money(b.pickup_charge)} | GST: ${money(b.gst)} | GST Payable By: ${txt(b.gst_payable_by)} | Risk: Carrier`,
    L + 3,
    top + 82
  );

  doc.line(L, top + 85, L + W, top + 85);

  // Footer
  doc.setFont("helvetica", "normal").setFontSize(8);
  doc.text(`Entered By: ${txt(b.entered_by)}`, L + 3, top + 90);

  doc.setFont("helvetica", "bold").setFontSize(11);
  doc.text(`TOTAL: Rs. ${money(b.grand_total)}`, L + W - 3, top + 90, {
    align: "right",
  });
}

// Flatten consignor / consignee data
export const flattenBooking = (b = {}) => ({
  ...b,

  consignor_name: b.consignor_name || b.consignor?.name || "",
  consignor_address: b.consignor_address || b.consignor?.address || "",
  consignor_gstin: b.consignor_gstin || b.consignor?.gstin || "",
  consignor_phone: b.consignor_phone || b.consignor?.phone || "",

  consignee_name: b.consignee_name || b.consignee?.name || "",
  consignee_address: b.consignee_address || b.consignee?.address || "",
  consignee_gstin: b.consignee_gstin || b.consignee?.gstin || "",
  consignee_phone: b.consignee_phone || b.consignee?.phone || "",
});

export function buildBiltyPDF(booking) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  COPIES.forEach((label, i) => {
    drawCopy(doc, booking, label, 5 + i * STEP);
  });

  return doc;
}

export const downloadBiltyPDF = (booking) =>
  buildBiltyPDF(booking).save(
    `Bilty-${booking.consignment_no || "new"}.pdf`
  );

// Fetch booking by ID and print directly
export async function printBiltyPDF(id) {
  try {


    const response = await getData(`bookings/${id}`);

    const bookingData =
      response.data?.data ?? response.data ?? response;

    if (!bookingData || !bookingData.id) {
      throw new Error("Booking record not found.");
    }

    const booking = flattenBooking(bookingData);
    const fileName = `Bilty-${booking.consignment_no || "new"}.pdf`;
    const pdfBlob = buildBiltyPDF(booking).output("blob");
    const url = URL.createObjectURL(pdfBlob);

    const iframe = document.createElement("iframe");

    iframe.style.cssText =
      "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0";

    iframe.src = url;

    iframe.onload = () => {
      iframe.contentWindow.document.title = fileName.replace(".pdf", "");
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };

    document.body.appendChild(iframe);

    setTimeout(() => {
      URL.revokeObjectURL(url);
      iframe.remove();
    }, 60000);

  } catch (error) {
    console.error("Failed to print bilty:", error);
    throw error;
  }
}
