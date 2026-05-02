import { useInventoryState } from "@/hooks/use-inventory-state";
import { PIZZA_BASE, PIZZA_FLAVORS, BURGER_BASE, FRIES_PORTION } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pizza, Utensils, UtensilsCrossed } from "lucide-react";

export default function InventoryPage() {
  const { items } = useInventoryState();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto mt-12 text-center space-y-4">
        <div className="inline-flex p-4 rounded-full bg-muted text-muted-foreground mb-4">
          <UtensilsCrossed className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold">Sin datos para calcular</h2>
        <p className="text-muted-foreground">Registra ventas en la pestaña "Registro de Ventas" para ver el reporte de inventario.</p>
      </div>
    );
  }

  const totals = {
    masa: 0,
    salsa: 0,
    quesoPizza: 0,
    papas: 0,
    toppings: {} as Record<string, number>,
    burger: {
      pan: 0,
      carne: 0,
      tocineta: 0,
      quesoLonchas: 0,
      cebolla: 0,
    }
  };

  items.forEach(item => {
    if (item.type === "Papas") {
      totals.papas += item.quantity * FRIES_PORTION;
    } else if (item.type === "Pizza") {
      const base = PIZZA_BASE[item.size];
      totals.masa += base.masa * item.quantity;
      totals.salsa += base.salsa * item.quantity;
      totals.quesoPizza += base.queso * item.quantity;

      const flavorMap = PIZZA_FLAVORS[item.flavor];
      if (flavorMap) {
        Object.entries(flavorMap).forEach(([toppingName, weights]) => {
          const weight = weights[item.size];
          if (!totals.toppings[toppingName]) totals.toppings[toppingName] = 0;
          totals.toppings[toppingName] += weight * item.quantity;
        });
      }
    } else if (item.type === "Hamburguesa") {
      const base = BURGER_BASE[item.size];
      totals.burger.pan += base.pan * item.quantity;
      totals.burger.carne += base.carne * item.quantity;
      totals.burger.tocineta += base.tocineta * item.quantity;
      totals.burger.quesoLonchas += base.quesoLonchas * item.quantity;
      totals.burger.cebolla += base.cebolla * item.quantity;
    }
  });

  const hasPizzaData = totals.masa > 0 || totals.salsa > 0 || totals.quesoPizza > 0;
  const hasBurgerData = totals.burger.pan > 0;
  const hasFriesData = totals.papas > 0;

  const totalItemsSold = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex items-center justify-between pb-6 border-b border-border">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reporte de Inventario</h1>
          <p className="text-muted-foreground mt-1">Uso de ingredientes basado en ventas</p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-black text-primary">{totalItemsSold}</div>
          <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Productos Vendidos</div>
        </div>
      </div>

      <div className="bg-primary/10 border border-primary/20 text-primary-foreground p-4 rounded-lg flex items-start gap-3">
        <div className="bg-primary rounded-full p-1.5 mt-0.5">
          <Utensils className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h4 className="font-semibold text-primary">Ejemplo de Cálculo</h4>
          <p className="text-sm text-primary/80 mt-1">Si vendiste 1.5 X6 Bob Esponja + 1 Oso Bob Esponja → Masa total: (240g × 1.5) + (80g × 1) = 440g</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {hasPizzaData && (
          <Card className="border-border shadow-sm h-max">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="flex items-center gap-2">
                <Pizza className="w-5 h-5 text-primary" /> Ingredientes Pizza
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 p-0">
              <div className="divide-y divide-border">
                <div className="flex justify-between p-4 bg-primary/5">
                  <span className="font-semibold">Masa total</span>
                  <span className="font-mono font-bold">{totals.masa}g</span>
                </div>
                <div className="flex justify-between p-4">
                  <span className="font-semibold">Salsa total</span>
                  <span className="font-mono font-bold">{totals.salsa}g</span>
                </div>
                <div className="flex justify-between p-4">
                  <span className="font-semibold">Queso (Pizza)</span>
                  <span className="font-mono font-bold">{totals.quesoPizza}g</span>
                </div>
                {Object.entries(totals.toppings).filter(([, val]) => val > 0).map(([name, val]) => (
                  <div key={name} className="flex justify-between p-4 text-sm">
                    <span className="text-muted-foreground">{name}</span>
                    <span className="font-mono font-semibold">{val}g</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-6">
          {hasBurgerData && (
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-muted/30 border-b border-border">
                <CardTitle className="flex items-center gap-2">
                  Ingredientes Hamburguesa
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 p-0">
                <div className="divide-y divide-border">
                  <div className="flex justify-between p-4">
                    <span className="font-semibold">Pan</span>
                    <span className="font-mono font-bold">{totals.burger.pan}g</span>
                  </div>
                  <div className="flex justify-between p-4 bg-primary/5">
                    <span className="font-semibold">Carne</span>
                    <span className="font-mono font-bold">{totals.burger.carne}g</span>
                  </div>
                  <div className="flex justify-between p-4">
                    <span className="font-semibold">Tocineta</span>
                    <span className="font-mono font-bold">{totals.burger.tocineta}g</span>
                  </div>
                  <div className="flex justify-between p-4">
                    <span className="font-semibold">Cebolla</span>
                    <span className="font-mono font-bold">{totals.burger.cebolla}g</span>
                  </div>
                  <div className="flex justify-between p-4 bg-secondary/30">
                    <span className="font-semibold">Queso (Lonchas)</span>
                    <span className="font-mono font-bold text-primary">{Number(totals.burger.quesoLonchas.toFixed(2))}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {hasFriesData && (
            <Card className="border-border shadow-sm border-l-4 border-l-primary">
              <CardContent className="p-4 flex justify-between items-center">
                <span className="font-semibold text-lg">Papas Total</span>
                <span className="font-mono font-bold text-xl text-primary">{totals.papas}g</span>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
