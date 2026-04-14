import jsPDF from "jspdf";
import QRCode from "qrcode";
import { Location } from "./locations";

const LABEL_W = 100; // mm
const LABEL_H = 50;
const PAGE_W = 210; // A4
const PAGE_H = 297;
const GAP_X = 3;
const GAP_Y = 4;
const MARGIN_X = (PAGE_W - 2 * LABEL_W - GAP_X) / 2;
const MARGIN_Y = 12;
const LABELS_PER_COL = Math.floor(
  (PAGE_H - 2 * MARGIN_Y + GAP_Y) / (LABEL_H + GAP_Y)
);
const LABELS_PER_PAGE = 2 * LABELS_PER_COL;

async function qrDataURL(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 200,
    color: { dark: "#000000", light: "#FFFFFF" },
  });
}

function drawLabel(doc: jsPDF, x: number, y: number, loc: Location, qr: string) {
  // Contour
  doc.setDrawColor("#cccccc");
  doc.setLineWidth(0.3);
  doc.rect(x, y, LABEL_W, LABEL_H);

  // Bandeau bleu
  const bw = 8;
  doc.setFillColor("#185FA5");
  doc.rect(x, y, bw, LABEL_H, "F");

  // MEZZANINE vertical
  doc.setTextColor("#FFFFFF");
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text("MEZZANINE", x + bw / 2, y + LABEL_H / 2, {
    angle: 90,
    align: "center",
  });

  // Zone QR
  const qrAreaW = 23;
  const qrX = x + LABEL_W - qrAreaW;
  doc.setFillColor("#f5f8fc");
  doc.rect(qrX, y, qrAreaW, LABEL_H, "F");
  doc.setDrawColor("#dde4ef");
  doc.setLineWidth(0.3);
  doc.line(qrX, y, qrX, y + LABEL_H);

  // QR code image
  const qrSize = 17;
  doc.addImage(
    qr,
    "PNG",
    qrX + (qrAreaW - qrSize) / 2,
    y + (LABEL_H - qrSize) / 2,
    qrSize,
    qrSize
  );

  const txtX = x + bw + 3;

  // Identifiant principal (22pt)
  doc.setTextColor("#000000");
  doc.setFontSize(22);
  doc.setFont("courier", "bold");
  doc.text(loc.id, txtX, y + 18);

  // Séparateur
  doc.setDrawColor("#dddddd");
  doc.setLineWidth(0.3);
  doc.line(txtX, y + 21, qrX - 2, y + 21);

  // Détail
  doc.setTextColor("#555555");
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Allee ${loc.allee}  |  Travee ${loc.travee}  |  Etage ${loc.etage}  |  Position ${loc.position}`,
    txtX,
    y + 27
  );

  // Mention scan
  doc.setTextColor("#999999");
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "italic");
  doc.text("Scanner pour NetSuite WMS", txtX, y + LABEL_H - 5);
}

export async function generatePDF(
  locations: Location[],
  onProgress?: (current: number, total: number) => void
): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const total = locations.length;

  // Pré-générer tous les QR codes par batch
  const qrImages: string[] = [];
  for (let i = 0; i < total; i++) {
    qrImages.push(await qrDataURL(locations[i].id));
    if (onProgress && i % 10 === 0) onProgress(i, total);
    // Laisser respirer le thread UI tous les 50 QR codes
    if (i % 50 === 0) await new Promise((r) => setTimeout(r, 0));
  }

  for (let i = 0; i < total; i++) {
    const idxOnPage = i % LABELS_PER_PAGE;
    if (idxOnPage === 0 && i > 0) doc.addPage();

    const col = idxOnPage % 2;
    const row = Math.floor(idxOnPage / 2);
    const lx = MARGIN_X + col * (LABEL_W + GAP_X);
    const ly = MARGIN_Y + row * (LABEL_H + GAP_Y);

    drawLabel(doc, lx, ly, locations[i], qrImages[i]);

    if (onProgress) onProgress(i + 1, total);
  }

  return doc;
}
