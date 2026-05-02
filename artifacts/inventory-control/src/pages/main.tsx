import { useState } from "react";
import { Plus, Trash2, Trash, FileBarChart2, ChevronDown, ChevronUp } from "lucide-react";
import { useInventoryState } from "@/hooks/use-inventory-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  PizzaFlavor,
  PIZZA_FLAVOR_LIST,
  PIZZA_BASE,
  OrderItem,
  calculateTotals,
} from "@/lib/data";

function fmt(n: number) {
  return Number(n.toFixed(2));
}

function ItemLabel(item: OrderItem): string {
  if (item.type === "Papas") return "Porción de Papas";
  if (item.type === "Hamburguesa")
    return `Hamburguesa ${item.burgerType} × ${item.quantity}`;
  return `Pizza ${item.size} ${item.flavor} × ${item.quantity}`;
}

function PizzaTab({ size }: { size: "X6" | "X4" | "Oso" }) {
  const { addItem } = useInventoryState();
  const [flavor, setFlavor] = useState<PizzaFlavor>("Mario Bros");
  const [qty, setQty] = useState("1");
  const isX6 = size === "X6";
  const base = PIZZA_BASE[size];

  const handleAdd = () => {
    const q = isX6 ? parseFloat(qty) : parseInt(qty);
    if (isNaN(q) || q <= 0) return;
    if (isX6 && q % 0.5 !== 0) return;
    addItem({ type: "Pizza", size, flavor, quantity: q });
    setQty("1");
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 text-sm text-center">
        {[
          ["Masa", base.masa + "g"],
          ["Salsa", base.salsa + "g"],
          ["Queso", base.queso + "g"],
        ].map(([label, val]) => (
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
              {PIZZA_FLAVOR_LIST.map((f) => (
                <SelectItem key={f} value={f}>{f}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>
            Cantidad{isX6 ? " (permite mitades: 0.5, 1, 1.5…)" : ""}
          </Label>
          <Input
            type="number"
            min={isX6 ? "0.5" : "1"}
            step={isX6 ? "0.5" : "1"}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>

        <Button onClick={handleAdd} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar Pizza {size}
        </Button>
      </div>
    </div>
  );
}

function BurgerTab({ burgerType }: { burgerType: "Normal" | "Mini" }) {
  const { addItem } = useInventoryState();
  const [qty, setQty] = useState("1");

  const recipe =
    burgerType === "Normal"
      ? [
          ["Pan Brioche", "80g"],
          ["Carne", "135g"],
          ["Mozzarella", "1 loncha"],
          ["Cheddar", "1 loncha"],
          ["Cebolla caramelizada", "25g"],
          ["Tocineta", "50g"],
          ["Salsa BBQ", "15g"],
          ["Salsa Tocineta", "20g"],
        ]
      : [
          ["Pan Brioche", "50g"],
          ["Carne", "50g"],
          ["Mozzarella", "8.5g"],
          ["Cheddar", "8.5g"],
          ["Cebolla", "8g"],
          ["Tocineta", "16g"],
          ["Salsa BBQ", "5g"],
          ["Salsa Tocineta", "8g"],
        ];

  const handleAdd = () => {
    const q = parseInt(qty);
    if (isNaN(q) || q <= 0) return;
    addItem({ type: "Hamburguesa", burgerType, quantity: q });
    setQty("1");
  };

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
          <Input
            type="number"
            min="1"
            step="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>
        <Button onClick={handleAdd} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar Hamburguesa {burgerType}
        </Button>
      </div>
    </div>
  );
}

function FriesTab() {
  const { addItem } = useInventoryState();
  const [qty, setQty] = useState("1");

  const handleAdd = () => {
    const q = parseInt(qty);
    if (isNaN(q) || q <= 0) return;
    addItem({ type: "Papas", quantity: q });
    setQty("1");
  };

  return (
    <div className="space-y-5">
      <div className="bg-muted/40 rounded-md px-4 py-3 text-sm flex justify-between">
        <span className="text-muted-foreground">Papas por porción</span>
        <span className="font-bold">135g</span>
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label>Cantidad de porciones</Label>
          <Input
            type="number"
            min="1"
            step="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>
        <Button onClick={handleAdd} className="w-full font-semibold">
          <Plus className="w-4 h-4 mr-2" /> Agregar Porción de Papas
        </Button>
      </div>
    </div>
  );
}

function ReportSection() {
  const { items } = useInventoryState();
  const t = calculateTotals(items);

  const totalUnits = items.reduce((acc, i) => acc + i.quantity, 0);

  const pizzaRows: [string, string][] = [];
  if (t.masa > 0) pizzaRows.push(["Masa", `${fmt(t.masa)}g`]);
  if (t.salsa > 0) pizzaRows.push(["Salsa", `${fmt(t.salsa)}g`]);
  if (t.quesoPizza > 0) pizzaRows.push(["Queso (pizza)", `${fmt(t.quesoPizza)}g`]);
  for (const [name, val] of Object.entries(t.toppings)) {
    if (val > 0) pizzaRows.push([name, `${fmt(val)}g`]);
  }

  const burgerRows: [string, string][] = [];
  if (t.panBrioche > 0) burgerRows.push(["Pan Brioche", `${fmt(t.panBrioche)}g`]);
  if (t.carneHamburguesa > 0) burgerRows.push(["Carne", `${fmt(t.carneHamburguesa)}g`]);
  if (t.mozzarellaLonchas > 0) burgerRows.push(["Mozzarella (Normal)", `${fmt(t.mozzarellaLonchas)} lonchas`]);
  if (t.cheddarLonchas > 0) burgerRows.push(["Cheddar (Normal)", `${fmt(t.cheddarLonchas)} lonchas`]);
  if (t.mozzarellaG > 0) burgerRows.push(["Mozzarella (Mini)", `${fmt(t.mozzarellaG)}g`]);
  if (t.cheddarG > 0) burgerRows.push(["Cheddar (Mini)", `${fmt(t.cheddarG)}g`]);
  if (t.cebollaCaramelizada > 0) burgerRows.push(["Cebolla caramelizada", `${fmt(t.cebollaCaramelizada)}g`]);
  if (t.cebolaHamburguesa > 0) burgerRows.push(["Cebolla (Mini)", `${fmt(t.cebolaHamburguesa)}g`]);
  if (t.tocineta > 0) burgerRows.push(["Tocineta", `${fmt(t.tocineta)}g`]);
  if (t.salsaBBQ > 0) burgerRows.push(["Salsa BBQ", `${fmt(t.salsaBBQ)}g`]);
  if (t.salsaTocineta > 0) burgerRows.push(["Salsa Tocineta", `${fmt(t.salsaTocineta)}g`]);

  const friesRows: [string, string][] = [];
  if (t.papas > 0) friesRows.push(["Papas", `${fmt(t.papas)}g`]);

  const hasData = pizzaRows.length > 0 || burgerRows.length > 0 || friesRows.length > 0;

  if (!hasData) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        No hay ventas registradas. Agrega productos en las pestañas de arriba.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight">Reporte de Inventario</h2>
        <div className="text-right">
          <span className="text-3xl font-black text-primary">{fmt(totalUnits)}</span>
          <span className="text-xs uppercase tracking-wider text-muted-foreground ml-2 font-semibold">unidades</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pizzaRows.length > 0 && (
          <Card className="border-border shadow-sm h-max">
            <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
              <CardTitle className="text-base">Ingredientes Pizza</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {pizzaRows.map(([label, val]) => (
                  <div key={label} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono font-bold">{val}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {burgerRows.length > 0 && (
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-muted/30 border-b border-border py-3 px-4">
                <CardTitle className="text-base">Ingredientes Hamburguesa</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {burgerRows.map(([label, val]) => (
                    <div key={label} className="flex justify-between px-4 py-2.5 text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-mono font-bold">{val}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {friesRows.length > 0 && (
            <Card className="border-border shadow-sm border-l-4 border-l-primary">
              <CardContent className="flex justify-between items-center px-4 py-3">
                <span className="font-semibold text-sm">Papas Total</span>
                <span className="font-mono font-bold text-primary">{fmt(t.papas)}g</span>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MainPage() {
  const { items, removeItem, clearAll } = useInventoryState();
  const [showReport, setShowReport] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-border shadow-sm">
            <CardContent className="pt-4 pb-5 px-4">
              <Tabs defaultValue="x6">
                <TabsList className="grid grid-cols-6 mb-5 h-auto gap-1 bg-muted p-1 rounded-md">
                  {[
                    ["x6",    "Pizza X6"],
                    ["x4",    "Pizza X4"],
                    ["oso",   "Pizza Oso"],
                    ["hnorm", "H. Normal"],
                    ["hmini", "H. Mini"],
                    ["papas", "Adiciones"],
                  ].map(([val, label]) => (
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
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Pizza X6</h3>
                    <p className="text-xs text-muted-foreground">Acepta mitades (0.5, 1.5, 2.5…)</p>
                  </div>
                  <PizzaTab size="X6" />
                </TabsContent>
                <TabsContent value="x4">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Pizza X4</h3>
                    <p className="text-xs text-muted-foreground">Unidades enteras</p>
                  </div>
                  <PizzaTab size="X4" />
                </TabsContent>
                <TabsContent value="oso">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Pizza Oso</h3>
                    <p className="text-xs text-muted-foreground">Unidades enteras</p>
                  </div>
                  <PizzaTab size="Oso" />
                </TabsContent>
                <TabsContent value="hnorm">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Hamburguesa Normal</h3>
                    <p className="text-xs text-muted-foreground">135g de carne</p>
                  </div>
                  <BurgerTab burgerType="Normal" />
                </TabsContent>
                <TabsContent value="hmini">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Mini Hamburguesa</h3>
                    <p className="text-xs text-muted-foreground">Combo X3 — 50g de carne</p>
                  </div>
                  <BurgerTab burgerType="Mini" />
                </TabsContent>
                <TabsContent value="papas">
                  <div className="mb-3">
                    <h3 className="font-bold text-base text-primary">Adiciones</h3>
                    <p className="text-xs text-muted-foreground">Porción de Papas</p>
                  </div>
                  <FriesTab />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="border-border shadow-sm h-full">
            <CardHeader className="border-b border-border py-3 px-4 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider">
                Ventas del Día
                {items.length > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {items.length}
                  </span>
                )}
              </CardTitle>
              {items.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 px-2"
                >
                  <Trash className="w-3.5 h-3.5 mr-1" /> Limpiar
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground px-4">
                  Agrega productos usando las pestañas.
                </div>
              ) : (
                <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between px-4 py-2.5 group hover:bg-muted/30 transition-colors"
                    >
                      <span className="text-sm font-medium leading-tight">{ItemLabel(item)}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      <div>
        <Button
          onClick={() => setShowReport(!showReport)}
          size="lg"
          className="w-full font-bold text-base gap-2"
          variant={showReport ? "secondary" : "default"}
        >
          <FileBarChart2 className="w-5 h-5" />
          Generar Reporte de Inventario
          {showReport ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
        </Button>

        {showReport && (
          <div className="mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
            <ReportSection />
          </div>
        )}
      </div>
    </div>
  );
}
