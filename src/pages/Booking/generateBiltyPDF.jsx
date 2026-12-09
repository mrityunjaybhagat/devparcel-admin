
import { jsPDF } from "jspdf";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;

const LEFT = 5;
const WIDTH = 200;
const COPY_HEIGHT = 94;
const GAP = 2;
const START_Y = 4;

const money = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(2) : "0.00";
};

const value = (data, key) => {
  return data?.[key] === undefined || data?.[key] === null
    ? ""
    : String(data[key]);
};

const drawLine = (pdf, x1, y1, x2, y2) => {
  pdf.line(x1, y1, x2, y2);
};

const drawField = (
  pdf,
  label,
  fieldValue,
  x,
  y,
  width,
  options = {}
) => {
  const {
    labelSize = 5,
    valueSize = 7,
    maxLines = 2,
  } = options;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(labelSize);
  pdf.text(label, x, y);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(valueSize);

  const text = fieldValue ? String(fieldValue) : "-";
  const lines = pdf.splitTextToSize(text, width);

  pdf.text(lines.slice(0, maxLines), x, y + 3.2);
};

const drawCopy = (pdf, form, copyName, y) => {
  const x = LEFT;
  const w = WIDTH;
  const h = COPY_HEIGHT;
  const right = x + w;

  // Outer border
  pdf.setLineWidth(0.35);
  pdf.rect(x, y, w, h);

  // Header
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(190, 30, 30);
  pdf.text("DEV PARCEL SERVICES", x + 4, y + 7);

  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(7);
  pdf.text(copyName, right - 4, y + 7, {
    align: "right",
  });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(5.5);

  const companyDetails = [
    value(form, "company_address"),
    value(form, "company_phone"),
    value(form, "company_gstin")
      ? `GSTIN: ${value(form, "company_gstin")}`
      : "",
  ]
    .filter(Boolean)
    .join(" | ");

  if (companyDetails) {
    pdf.text(companyDetails, x + 4, y + 11);
  }

  // Consignment number and date
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text(
    `BILTY NO: ${value(form, "consignment_no") || "-"}`,
    x + 4,
    y + 16
  );

  pdf.text(
    `DATE: ${value(form, "date") || "-"}`,
    right - 4,
    y + 16,
    { align: "right" }
  );

  drawLine(pdf, x, y + 18, right, y + 18);

  // Consignor and consignee columns
  const innerX = x + 4;
  const colGap = 5;
  const colWidth = (w - 13) / 2;
  const secondCol = innerX + colWidth + colGap;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7);
  pdf.text("CONSIGNOR", innerX, y + 23);
  pdf.text("CONSIGNEE", secondCol, y + 23);

  drawLine(pdf, innerX, y + 24.5, innerX + colWidth, y + 24.5);
  drawLine(pdf, secondCol, y + 24.5, right - 4, y + 24.5);

  drawField(
    pdf,
    "NAME",
    value(form, "consignor_name"),
    innerX,
    y + 28,
    colWidth - 2
  );

  drawField(
    pdf,
    "NAME",
    value(form, "consignee_name"),
    secondCol,
    y + 28,
    colWidth - 2
  );

  drawField(
    pdf,
    "ADDRESS",
    value(form, "consignor_address"),
    innerX,
    y + 37,
    colWidth - 2,
    { valueSize: 6, maxLines: 2 }
  );

  drawField(
    pdf,
    "ADDRESS",
    value(form, "consignee_address"),
    secondCol,
    y + 37,
    colWidth - 2,
    { valueSize: 6, maxLines: 2 }
  );

  // GSTIN and phone
  pdf.setFontSize(5.5);
  pdf.setFont("helvetica", "normal");

  pdf.text(
    `GSTIN: ${value(form, "consignor_gstin") || "-"}  PHONE: ${value(form, "consignor_phone") || "-"}`,
    innerX,
    y + 49
  );

  pdf.text(
    `GSTIN: ${value(form, "consignee_gstin") || "-"}  PHONE: ${value(form, "consignee_phone") || "-"}`,
    secondCol,
    y + 49
  );

  drawLine(pdf, x, y + 52, right, y + 52);

  // Booking details
  const bookingY = y + 56;
  const widths = [31, 31, 31, 31, 31, 31];
  const labels = [
    "FROM",
    "TO",
    "INVOICE NO",
    "PAYMENT",
    "ARTICLES",
    "DESCRIPTION",
  ];

  const keys = [
    "from_city",
    "to_city",
    "invoice_no",
    "payment_type",
    "articles",
    "description",
  ];

  let currentX = x + 4;

  for (let i = 0; i < labels.length; i++) {
    drawField(
      pdf,
      labels[i],
      value(form, keys[i]),
      currentX,
      bookingY,
      widths[i] - 2,
      { labelSize: 5, valueSize: 6, maxLines: 2 }
    );

    currentX += widths[i] + 1;
  }

  drawLine(pdf, x, y + 67, right, y + 67);

  // Weight and value details
  const rowY = y + 71;
  const detailColumns = [
    ["ACTUAL WT.", value(form, "actual_weight")],
    ["CHARGEABLE WT.", value(form, "chargeable_weight")],
    ["RATE", money(form.rate)],
    ["GOODS VALUE", money(form.value)],
    ["BILTY CHARGE", money(form.bilti_charge)],
    ["FREIGHT", money(Number(form.rate || 0) * Number(form.actual_weight || 0))],
  ];

  const detailWidth = (w - 8) / detailColumns.length;

  detailColumns.forEach(([label, val], index) => {
    drawField(
      pdf,
      label,
      val,
      x + 4 + index * detailWidth,
      rowY,
      detailWidth - 2,
      { labelSize: 4.8, valueSize: 6.5 }
    );
  });

  // Charges and total
  drawLine(pdf, x, y + 81, right, y + 81);

  const charges = [
    `Insurance: ${money(form.insurance)}`,
    `Pickup: ${money(form.pickup_charge)}`,
    `GST: ${money(form.gst)}`,
    `GST Payable By: ${value(form, "gst_payable_by") || "-"}`,
    `Risk: ${form.owner_risk ? "Owner" : "Carrier"}`,
  ];

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(5.5);
  pdf.text(charges.join("     |     "), x + 4, y + 85);

  const freight =
    Number(form.rate || 0) * Number(form.actual_weight || 0);

  const total =
    freight +
    Number(form.bilti_charge || 0) +
    Number(form.insurance || 0) +
    Number(form.pickup_charge || 0) +
    Number(form.gst || 0);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.text(
    `TOTAL: Rs. ${money(total)}`,
    right - 4,
    y + 91,
    { align: "right" }
  );

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(5);
  pdf.text(
    `Entered By: ${value(form, "entered_by") || "-"}`,
    x + 4,
    y + 91
  );

  // Restore default text color
  pdf.setTextColor(0, 0, 0);
};

export const generateBiltyPDF = (form) => {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const copies = [
    "OFFICE COPY",
    "CONSIGNEE COPY",
    "CONSIGNOR COPY",
  ];

  copies.forEach((copyName, index) => {
    const y = START_Y + index * (COPY_HEIGHT + GAP);
    drawCopy(pdf, form, copyName, y);

    // Dashed cut line between copies
    if (index < copies.length - 1) {
      pdf.setLineWidth(0.2);
      pdf.setLineDashPattern([2, 1], 0);
      pdf.line(
        LEFT,
        y + COPY_HEIGHT + GAP / 2,
        LEFT + WIDTH,
        y + COPY_HEIGHT + GAP / 2
      );
      pdf.setLineDashPattern([], 0);
    }
  });

  const filename = `DevParcel-${value(form, "consignment_no") || "Consignment"}.pdf`;

  pdf.save(filename);
};

export default generateBiltyPDF;
