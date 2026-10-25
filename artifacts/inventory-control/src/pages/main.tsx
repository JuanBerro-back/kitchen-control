import { useState } from "react";
import { Plus, Trash2, Trash, FileBarChart2, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";
import { useInventoryState } from "@/hooks/use-inventory-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useSaveReport } from "@workspace/api-client-react";
import {
  PizzaFlavor,
  PIZZA_FLAVOR_LIST,
  PIZZA_BASE,
  PIZZA_CHEESE_BY_FLAVOR,
  OrderItem,
  calculateTotals,
  STOCK_INGREDIENT_DEFS,
} from "@/lib/data";

function fmt(n: number) {
  return Number(n.toFixed(2));
}

function ItemLabel(item: OrderItem): string {
  if (item.type === "Papas") return `Porción de Papas × ${item.quantity}`;
  if (item.type === "Hamburguesa") return `Hamburguesa ${item.burgerType} × ${item.quantity}`;
  const sizeLabel = item.size === "Promo4" ? "Promo 4P" : `Pizza ${item.size}`;
  return `${sizeLabel} ${item.flavor} × ${item.quantity}`;
}

function PizzaTab({ size }: { size: "X6" | "X4" | "Oso" | "Promo4" }) {
  const { addItem } = useInventoryState();
  const [flavor, setFlavor] = useState<PizzaFlavor>("Mario Bros");
  const [qty, setQty] = useState("1");
  const isX6 = size === "X6";
  const base = PIZZA_BASE[size];

  const handleAdd = () => {
    const q = isX6 ? parseFloat(qty) : parseInt(qty);
    if (isNaN(q) || q <= 0) return;
    addItem({ type: "Pizza", size, flavor, quantity: q });
    setQty("1");
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 text-sm text-center">
        {([
          ["Masa", base.masa + "g"],
          ["Salsa", base.salsa + "g"],
          ["Queso", PIZZA_CHEESE_BY_FLAVOR[flavor][size] + "g"],
        ] as [string, string][]).map(([label, val]) => (
          <div key={label} className="bg-muted/50 rounded-md p-2">
            <div className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
            <div className="font-bold text-base mt-0.5">{val}</div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label>Sabor</Label>
          <Select value={flavor} onValueChange={(v: PizzaFlavor) => setFlavor(v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PIZZA_FLAVOR_LIST.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{isX6 ? "Cantidad (mitades: 0.5, 1, 1.5…)" : "Cantidad"}</Label>
          <Input type="number" min={isX6 ? "0.5" : "1"} step={isX6 ? "0.5" : "1"} value={qty} onChange={(e) => setQty(e.target.value)} />
        </div>
        <Button onClick={handleAdd} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar {size === "Promo4" ? "Pizza Promo 4P" : `Pizza ${size}`}
        </Button>
      </div>
    </div>
  );
}

function BurgerTab({ burgerType }: { burgerType: "Normal" | "Mini" }) {
  const { addItem } = useInventoryState();
  const [qty, setQty] = useState("1");

  const recipe: [string, string][] = burgerType === "Normal"
    ? [["Pan Brioche", "80g"], ["Carne", "135g"], ["Mozzarella", "1 loncha"], ["Cheddar", "1 loncha"], ["Cebolla caramelizada", "25g"], ["Tocineta", "50g"], ["Salsa BBQ", "15g"], ["Salsa Tocineta", "20g"]]
    : [["Pan Brioche", "50g"], ["Carne", "50g"], ["Mozzarella", "8.5g"], ["Cheddar", "8.5g"], ["Cebolla", "8g"], ["Tocineta", "16g"], ["Salsa BBQ", "5g"], ["Salsa Tocineta", "8g"]];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 text-sm">
        {recipe.map(([ing, amt]) => (
          <div key={ing} className="flex justify-between bg-muted/40 rounded-md px-3 py-1.5">
            <span className="text-muted-foreground">{ing}</span>
            <span className="font-semibold">{amt}</span>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label>Cantidad de unidades</Label>
          <Input type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </div>
        <Button onClick={() => { const q = parseInt(qty); if (!isNaN(q) && q > 0) { addItem({ type: "Hamburguesa", burgerType, quantity: q }); setQty("1"); } }} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar Hamburguesa {burgerType}
        </Button>
      </div>
    </div>
  );
}

function FriesTab() {
  const { addItem } = useInventoryState();
  const [qty, setQty] = useState("1");
  return (
    <div className="space-y-5">
      <div className="bg-muted/40 rounded-md px-4 py-3 text-sm flex justify-between">
        <span className="text-muted-foreground">Papas por porción</span>
        <span className="font-bold">135g</span>
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label>Cantidad de porciones</Label>
          <Input type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </div>
        <Button onClick={() => { const q = parseInt(qty); if (!isNaN(q) && q > 0) { addItem({ type: "Papas", quantity: q }); setQty("1"); } }} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar Porción de Papas
        </Button>
      </div>
    </div>
  );
}

function ReportSection({ totals }: { totals: ReturnType<typeof calculateTotals> }) {
  const rows = STOCK_INGREDIENT_DEFS.filter((d) => d.getTotal(totals) > 0);
  const pizzaDefs = rows.filter((d) => ["Masa","Salsa","Queso (Pizza)","Pollo","Champiñones","Piña","Jamón","Tocineta (Pizza)","Cabano","Chorizo","Queso Parmesano","Queso Holandés","Maíz","Maduro","Carne Molida","Jalapeño","Nachos"].includes(d.label));
  const burgerDefs = rows.filter((d) => ["Pan Brioche","Carne (Hamburguesa)","Mozzarella (Normal)","Cheddar (Normal)","Mozzarella (Mini)","Cheddar (Mini)","Cebolla caramelizada","Cebolla (Mini)","Tocineta (Hamburguesa)","Salsa BBQ","Salsa Tocineta"].includes(d.label));
  const friesDefs = rows.filter((d) => d.label === "Papas");

  if (rows.length === 0) {
    return <div className="text-center py-8 text-muted-foreground text-sm">No hay ventas registradas aún.</div>;
  }

  const IngRow = ({ label, val, unit }: { label: string; val: number; unit: string }) => (
    <div className="flex justify-between px-4 py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-bold">{fmt(val)} {unit}</span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {pizzaDefs.length > 0 && (
        <Card className="border-border shadow-sm h-max">
          <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
            <CardTitle className="text-base">Ingredientes Pizza</CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-border">
            {pizzaDefs.map((d) => <IngRow key={d.label} label={d.label} val={d.getTotal(totals)} unit={d.unit} />)}
          </CardContent>
        </Card>
      )}
      <div className="space-y-4">
        {burgerDefs.length > 0 && (
          <Card className="border-border shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
              <CardTitle className="text-base">Ingredientes Hamburguesa</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {burgerDefs.map((d) => <IngRow key={d.label} label={d.label} val={d.getTotal(totals)} unit={d.unit} />)}
            </CardContent>
          </Card>
        )}
        {friesDefs.map((d) => (
          <Card key={d.label} className="border-border shadow-sm border-l-4 border-l-primary">
            <CardContent className="flex justify-between items-center px-4 py-3">
              <span className="font-semibold text-sm">Papas Total</span>
              <span className="font-mono font-bold text-primary">{fmt(d.getTotal(totals))}g</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function MainPage() {
  const { items, removeItem, clearAll } = useInventoryState();
  const [showReport, setShowReport] = useState(false);
  const { toast } = useToast();
  const saveReport = useSaveReport();

  const totals = calculateTotals(items);
  const totalUnits = items.reduce((acc, i) => acc + i.quantity, 0);

  const handleFinalizarDia = () => {
    if (items.length === 0) {
      toast({ title: "Sin ventas", description: "No hay ventas registradas para guardar.", variant: "destructive" });
      return;
    }
    saveReport.mutate(
      { data: { items: items as unknown as Parameters<typeof saveReport.mutate>[0]["data"]["items"], totals } },
      {
        onSuccess: () => {
          toast({ title: "Dia cerrado", description: "El reporte fue guardado en el historial." });
          clearAll();
          setShowReport(false);
        },
        onError: () => {
          toast({ title: "Error al guardar", description: "No se pudo guardar el reporte.", variant: "destructive" });
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-border shadow-sm">
            <CardContent className="pt-4 pb-5 px-4">
              <Tabs defaultValue="x6">
                <TabsList className="grid grid-cols-7 mb-5 h-auto gap-1 bg-muted p-1 rounded-md">
                  {([
                    ["x6",    "Pizza X6"],
                    ["x4",    "Pizza X4"],
                    ["oso",   "Pizza Oso"],
                    ["p4",    "Promo 4P"],
                    ["hnorm", "H. Normal"],
                    ["hmini", "H. Mini"],
                    ["papas", "Adiciones"],
                  ] as [string, string][]).map(([val, label]) => (
                    <TabsTrigger
                      key={val}
                      value={val}
                      className="text-xs font-semibold py-1.5 px-1 data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm rounded-sm"
                    >
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="x6">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Pizza X6</h3><p className="text-xs text-muted-foreground">Acepta mitades (0.5, 1.5, 2.5…)</p></div>
                  <PizzaTab size="X6" />
                </TabsContent>
                <TabsContent value="x4">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Pizza X4</h3><p className="text-xs text-muted-foreground">Unidades enteras</p></div>
                  <PizzaTab size="X4" />
                </TabsContent>
                <TabsContent value="oso">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Pizza Oso</h3><p className="text-xs text-muted-foreground">Unidades enteras</p></div>
                  <PizzaTab size="Oso" />
                </TabsContent>
                <TabsContent value="p4">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Pizza Promoción 4 Porciones</h3>
                    <p className="text-xs text-muted-foreground">Base: 100g masa · 70g salsa · 80g queso</p>
                  </div>
                  <PizzaTab size="Promo4" />
                </TabsContent>
                <TabsContent value="hnorm">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Hamburguesa Normal</h3><p className="text-xs text-muted-foreground">135g de carne</p></div>
                  <BurgerTab burgerType="Normal" />
                </TabsContent>
                <TabsContent value="hmini">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Mini Hamburguesa</h3><p className="text-xs text-muted-foreground">Combo X3 — 50g de carne</p></div>
                  <BurgerTab burgerType="Mini" />
                </TabsContent>
                <TabsContent value="papas">
                  <div className="mb-3"><h3 className="font-bold text-base text-primary">Adiciones</h3><p className="text-xs text-muted-foreground">Porción de Papas</p></div>
                  <FriesTab />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border py-3 px-4 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider">
                Ventas del Día
                {items.length > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full">{items.length}</span>
                )}
              </CardTitle>
              {items.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAll} className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 px-2">
                  <Trash className="w-3.5 h-3.5 mr-1" /> Limpiar
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground px-4">Agrega productos usando las pestañas.</div>
              ) : (
                <div className="divide-y divide-border max-h-[320px] overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-4 py-2.5 group hover:bg-muted/30 transition-colors">
                      <span className="text-sm font-medium leading-tight">{ItemLabel(item)}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button
            onClick={handleFinalizarDia}
            disabled={items.length === 0 || saveReport.isPending}
            className="w-full font-bold bg-green-700 hover:bg-green-800 text-white gap-2"
            size="lg"
          >
            <CheckCircle className="w-5 h-5" />
            {saveReport.isPending ? "Guardando…" : "Finalizar Día"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">Guarda el reporte en el historial y limpia las ventas.</p>
        </div>
      </div>

      <Separator />

      <div>
        <Button onClick={() => setShowReport(!showReport)} size="lg" className="w-full font-bold text-base gap-2" variant={showReport ? "secondary" : "default"}>
          <FileBarChart2 className="w-5 h-5" />
          {showReport ? "Ocultar Reporte" : "Generar Reporte de Inventario"}
          {showReport ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
        </Button>
        {showReport && (
          <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">Reporte del Día</h2>
              <div className="text-right">
                <span className="text-3xl font-black text-primary">{fmt(totalUnits)}</span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground ml-2 font-semibold">unidades</span>
              </div>
            </div>
            <ReportSection totals={totals} />
          </div>
        )}
      </div>
    </div>
  );
}
