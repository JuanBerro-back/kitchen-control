import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { InventoryTotals } from "./data";
import { STOCK_INGREDIENT_DEFS } from "./data";

type AndroidSaverBridge = {
  saveBase64: (base64: string, fileName: string, mime: string) => void;
};

declare global {
  interface Window {
    AndroidSaver?: AndroidSaverBridge;
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Guarda un archivo. En el navegador dispara una descarga normal; dentro de la
 * APK usa el puente nativo, que lo escribe en la carpeta Descargas del teléfono.
 */
export async function saveBlob(blob: Blob, filename: string): Promise<void> {
  const bridge = typeof window !== "undefined" ? window.AndroidSaver : undefined;
  if (bridge?.saveBase64) {
    bridge.saveBase64(
      await blobToBase64(blob),
      filename,
      blob.type || "application/octet-stream",
    );
    return;
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportToExcel(
  date: string,
  totals: InventoryTotals,
  filename: string,
) {
  const rows = STOCK_INGREDIENT_DEFS.map((d) => ({
    Ingrediente: d.label,
    Cantidad: d.getTotal(totals),
    Unidad: d.unit,
  })).filter((r) => r.Cantidad > 0);

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Reporte");
  XLSX.utils.sheet_add_aoa(ws, [["Reporte de Inventario — " + date]], { origin: -1 });

  const data = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  await saveBlob(
    new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${filename}.xlsx`,
  );
}

export async function exportToPDF(date: string, totals: InventoryTotals, filename: string) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Reporte de Inventario", 14, 18);
  doc.setFontSize(11);
  doc.text("Fecha: " + date, 14, 26);

  const rows = STOCK_INGREDIENT_DEFS.map((d) => [d.label, d.getTotal(totals).toFixed(2), d.unit]).filter(
    (r) => Number(r[1]) > 0,
  );

  autoTable(doc, {
    head: [["Ingrediente", "Cantidad", "Unidad"]],
    body: rows,
    startY: 32,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [185, 74, 22] },
  });

  await saveBlob(doc.output("blob"), `${filename}.pdf`);
}

export async function exportToXML(date: string, totals: InventoryTotals, filename: string) {
  const rows = STOCK_INGREDIENT_DEFS.filter((d) => d.getTotal(totals) > 0);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<ReporteInventario>",
    `  <Fecha>${date}</Fecha>`,
    "  <Ingredientes>",
    ...rows.map(
      (d) =>
        `    <Ingrediente nombre="${d.label}" cantidad="${d.getTotal(totals).toFixed(2)}" unidad="${d.unit}" />`,
    ),
    "  </Ingredientes>",
    "</ReporteInventario>",
  ].join("\n");

  await saveBlob(new Blob([xml], { type: "application/xml" }), `${filename}.xml`);
}
