import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { InventoryTotals } from "./data";
import { STOCK_INGREDIENT_DEFS } from "./data";

export function exportToExcel(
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
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToPDF(date: string, totals: InventoryTotals, filename: string) {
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

  doc.save(`${filename}.pdf`);
}

export function exportToXML(date: string, totals: InventoryTotals, filename: string) {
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

  const blob = new Blob([xml], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.xml`;
  a.click();
  URL.revokeObjectURL(url);
}
