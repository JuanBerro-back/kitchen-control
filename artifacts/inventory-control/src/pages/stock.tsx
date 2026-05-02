import { useState, useEffect } from "react";
import { Save, RefreshCw, Package } from "lucide-react";
import { useGetStock, useUpdateStock } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInventoryState } from "@/hooks/use-inventory-state";
import { calculateTotals, STOCK_INGREDIENT_DEFS } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function fmt(n: number) { return Number(n.toFixed(2)); }

interface StockRow {
  ingredient: string;
  amountG: number;
  unit: string;
}

export default function StockPage() {
  const { data: savedStock, isLoading } = useGetStock();
  const updateStock = useUpdateStock();
  const queryClient = useQueryClient();
  const { items } = useInventoryState();
  const { toast } = useToast();

  const totals = calculateTotals(items);

  const [stock, setStock] = useState<StockRow[]>([]);

  useEffect(() => {
    const base: StockRow[] = STOCK_INGREDIENT_DEFS.map((d) => ({ ingredient: d.label, amountG: 0, unit: d.unit }));
    if (savedStock && savedStock.length > 0) {
      const map = new Map(savedStock.map((s) => [s.ingredient, s.amountG]));
      setStock(base.map((b) => ({ ...b, amountG: map.get(b.ingredient) ?? 0 })));
    } else {
      setStock(base);
    }
  }, [savedStock]);

  const handleSave = () => {
    updateStock.mutate(
      { data: stock },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/stock"] });
          toast({ title: "Stock guardado correctamente" });
        },
        onError: () => toast({ title: "Error al guardar stock", variant: "destructive" }),
      },
    );
  };

  const handleRollover = () => {
    setStock((prev) =>
      prev.map((row) => {
        const def = STOCK_INGREDIENT_DEFS.find((d) => d.label === row.ingredient);
        const consumed = def ? def.getTotal(totals) : 0;
        const remaining = Math.max(0, row.amountG - consumed);
        return { ...row, amountG: fmt(remaining) };
      }),
    );
    toast({ title: "Stock actualizado", description: "El stock ahora refleja el teórico final del día." });
  };

  const updateRow = (ingredient: string, val: string) => {
    const num = parseFloat(val);
    setStock((prev) => prev.map((r) => r.ingredient === ingredient ? { ...r, amountG: isNaN(num) ? 0 : num } : r));
  };

  if (isLoading) {
    return <div className="text-center py-16 text-muted-foreground">Cargando stock…</div>;
  }

  const hasVentas = items.length > 0;

  const rows = stock.map((row) => {
    const def = STOCK_INGREDIENT_DEFS.find((d) => d.label === row.ingredient);
    const consumed = def ? def.getTotal(totals) : 0;
    const remaining = row.amountG - consumed;
    const pct = row.amountG > 0 ? remaining / row.amountG : 1;
    const isOver = consumed > 0 && remaining < 0;
    const isLow = !isOver && consumed > 0 && pct < 0.2;
    return { ...row, consumed, remaining, isOver, isLow };
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Control de Stock</h1>
          <p className="text-sm text-muted-foreground mt-1">Ingresa el stock inicial y compara con el gasto del día.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {hasVentas && (
            <Button variant="outline" onClick={handleRollover} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Usar Stock Teórico Final
            </Button>
          )}
          <Button onClick={handleSave} disabled={updateStock.isPending} className="gap-2">
            <Save className="w-4 h-4" /> {updateStock.isPending ? "Guardando…" : "Guardar Stock"}
          </Button>
        </div>
      </div>

      {!hasVentas && (
        <div className="flex items-center gap-3 bg-muted/50 border border-border rounded-lg px-4 py-3 text-sm text-muted-foreground">
          <Package className="w-4 h-4 flex-shrink-0" />
          Registra ventas en la pestaña de Ventas para ver la columna de comparativa.
        </div>
      )}

      <Card className="border-border shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
          <div className={cn("grid text-xs font-semibold uppercase tracking-wider text-muted-foreground", hasVentas ? "grid-cols-12" : "grid-cols-8")}>
            <span className="col-span-4">Ingrediente</span>
            <span className="col-span-2 text-center">Unidad</span>
            <span className="col-span-2 text-center">Stock Inicial</span>
            {hasVentas && <>
              <span className="col-span-2 text-center">Consumido Hoy</span>
              <span className="col-span-2 text-center">Stock Teórico Final</span>
            </>}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {rows.map((row) => (
              <div
                key={row.ingredient}
                className={cn(
                  "grid items-center px-4 py-2 text-sm transition-colors",
                  hasVentas ? "grid-cols-12" : "grid-cols-8",
                  row.isOver && "bg-red-50 dark:bg-red-950/20",
                  row.isLow && !row.isOver && "bg-amber-50 dark:bg-amber-950/20",
                )}
              >
                <span className="col-span-4 font-medium">{row.ingredient}</span>
                <span className="col-span-2 text-center text-xs text-muted-foreground">{row.unit}</span>
                <div className="col-span-2 flex justify-center">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    value={row.amountG === 0 ? "" : row.amountG}
                    placeholder="0"
                    onChange={(e) => updateRow(row.ingredient, e.target.value)}
                    className="w-24 h-7 text-center text-sm"
                  />
                </div>
                {hasVentas && <>
                  <span className={cn("col-span-2 text-center font-mono", row.consumed > 0 ? "font-bold" : "text-muted-foreground")}>
                    {row.consumed > 0 ? fmt(row.consumed) : "—"}
                  </span>
                  <span className={cn("col-span-2 text-center font-mono font-bold", row.isOver ? "text-red-600 dark:text-red-400" : row.isLow ? "text-amber-600 dark:text-amber-400" : row.consumed > 0 ? "text-green-700 dark:text-green-400" : "text-muted-foreground")}>
                    {row.consumed > 0 ? fmt(row.remaining) : "—"}
                  </span>
                </>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {hasVentas && (
        <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-100 dark:bg-red-950/40 border border-red-200 inline-block" /> Stock superado (gasto mayor al stock)</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-100 dark:bg-amber-950/40 border border-amber-200 inline-block" /> Stock bajo (menos del 20% restante)</span>
        </div>
      )}
    </div>
  );
}
