import { useState } from "react";
import { Trash2, FileSpreadsheet, FileText, FileCode, ChevronDown, ChevronRight, History } from "lucide-react";
import { useListReports, useDeleteReport, useGetReport } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STOCK_INGREDIENT_DEFS } from "@/lib/data";
import type { InventoryTotals } from "@/lib/data";
import { exportToExcel, exportToPDF, exportToXML } from "@/lib/exports";
import { useToast } from "@/hooks/use-toast";

function fmt(n: number) { return Number(n.toFixed(2)); }

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-ES", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function ReportDetail({ id }: { id: number }) {
  const { data, isLoading } = useGetReport(id, { query: { enabled: true } });

  if (isLoading) return <div className="px-4 py-3 text-sm text-muted-foreground">Cargando…</div>;
  if (!data) return null;

  const totals = data.totals as unknown as InventoryTotals;
  const rows = STOCK_INGREDIENT_DEFS.filter((d) => d.getTotal(totals) > 0);
  const date = formatDate(typeof data.createdAt === "string" ? data.createdAt : data.createdAt.toISOString());
  const filename = `reporte-${id}-${date.replace(/[\/:, ]/g, "-")}`;

  return (
    <div className="border-t border-border bg-muted/20 px-4 py-4 space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => exportToExcel(date, totals, filename)}>
          <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> Excel
        </Button>
        <Button size="sm" variant="outline" onClick={() => exportToPDF(date, totals, filename)}>
          <FileText className="w-3.5 h-3.5 mr-1.5" /> PDF
        </Button>
        <Button size="sm" variant="outline" onClick={() => exportToXML(date, totals, filename)}>
          <FileCode className="w-3.5 h-3.5 mr-1.5" /> XML
        </Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {rows.map((d) => (
          <div key={d.label} className="flex justify-between bg-card border border-border rounded px-3 py-2 text-sm">
            <span className="text-muted-foreground">{d.label}</span>
            <span className="font-mono font-bold ml-2">{fmt(d.getTotal(totals))} <span className="text-xs font-normal text-muted-foreground">{d.unit}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { data: reports, isLoading } = useListReports();
  const deleteReport = useDeleteReport();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    deleteReport.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
        if (expanded === id) setExpanded(null);
        toast({ title: "Reporte eliminado" });
      },
      onError: () => toast({ title: "Error al eliminar", variant: "destructive" }),
    });
  };

  if (isLoading) {
    return <div className="text-center py-16 text-muted-foreground">Cargando historial…</div>;
  }

  if (!reports || reports.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center space-y-4">
        <div className="inline-flex p-4 rounded-full bg-muted text-muted-foreground">
          <History className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold">Sin reportes guardados</h2>
        <p className="text-muted-foreground text-sm">Usa el botón "Finalizar Día" en la pestaña de Ventas para guardar el primer reporte.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Historial de Reportes</h1>
          <p className="text-sm text-muted-foreground mt-1">{reports.length} reporte{reports.length !== 1 ? "s" : ""} guardado{reports.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <Card className="border-border shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
          <div className="grid grid-cols-12 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="col-span-1"></span>
            <span className="col-span-5">Fecha y Hora</span>
            <span className="col-span-3 text-center">Unidades</span>
            <span className="col-span-3 text-right">Acciones</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {[...reports].reverse().map((r) => (
              <div key={r.id}>
                <div
                  className="grid grid-cols-12 items-center px-4 py-3 hover:bg-muted/20 transition-colors cursor-pointer"
                  onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                >
                  <span className="col-span-1 text-muted-foreground">
                    {expanded === r.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                  <span className="col-span-5 text-sm font-medium">{formatDate(typeof r.createdAt === "string" ? r.createdAt : r.createdAt.toISOString())}</span>
                  <span className="col-span-3 text-center font-mono font-bold text-primary">{fmt(r.totalUnits)}</span>
                  <span className="col-span-3 flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7 text-muted-foreground hover:text-destructive"
                      onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </span>
                </div>
                {expanded === r.id && <ReportDetail id={r.id} />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
