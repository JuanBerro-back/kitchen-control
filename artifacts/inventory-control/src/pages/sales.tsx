import { useState } from "react";
import { Plus, Trash2, Trash } from "lucide-react";
import { useInventoryState } from "@/hooks/use-inventory-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PizzaSize, PizzaFlavor, BurgerSize, BurgerFlavor } from "@/lib/data";
import { Separator } from "@/components/ui/separator";

export default function SalesPage() {
  const { items, addItem, removeItem, clearAll } = useInventoryState();
  const [productType, setProductType] = useState<"Pizza" | "Hamburguesa">("Pizza");
  
  // Pizza State
  const [pizzaSize, setPizzaSize] = useState<PizzaSize>("X6");
  const [pizzaFlavor, setPizzaFlavor] = useState<PizzaFlavor>("Bob Esponja");
  const [pizzaQty, setPizzaQty] = useState<string>("1");
  
  // Burger State
  const [burgerSize, setBurgerSize] = useState<BurgerSize>("Normal");
  const [burgerFlavor, setBurgerFlavor] = useState<BurgerFlavor>("Mario Bros");
  const [burgerQty, setBurgerQty] = useState<string>("1");
  
  // Fries State
  const [friesQty, setFriesQty] = useState<string>("1");

  const handleAddProduct = () => {
    if (productType === "Pizza") {
      const qty = parseFloat(pizzaQty);
      if (isNaN(qty) || qty <= 0) return;
      addItem({ type: "Pizza", size: pizzaSize, flavor: pizzaFlavor, quantity: qty });
      setPizzaQty("1");
    } else {
      const qty = parseInt(burgerQty);
      if (isNaN(qty) || qty <= 0) return;
      addItem({ type: "Hamburguesa", size: burgerSize, flavor: burgerFlavor, quantity: qty });
      setBurgerQty("1");
    }
  };

  const handleAddFries = () => {
    const qty = parseInt(friesQty);
    if (isNaN(qty) || qty <= 0) return;
    addItem({ type: "Papas", quantity: qty });
    setFriesQty("1");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Main Form */}
        <Card className="border-border shadow-sm">
          <CardHeader className="bg-muted/30 border-b border-border pb-4">
            <CardTitle className="text-xl text-primary">Registrar Venta</CardTitle>
            <CardDescription>Añadir un producto a la jornada</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tipo de Producto</Label>
              <div className="flex gap-2">
                <Button 
                  type="button"
                  variant={productType === "Pizza" ? "default" : "outline"}
                  onClick={() => setProductType("Pizza")}
                  className="w-full"
                >
                  Pizza
                </Button>
                <Button 
                  type="button"
                  variant={productType === "Hamburguesa" ? "default" : "outline"}
                  onClick={() => setProductType("Hamburguesa")}
                  className="w-full"
                >
                  Hamburguesa
                </Button>
              </div>
            </div>

            {productType === "Pizza" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tamaño</Label>
                    <Select value={pizzaSize} onValueChange={(v: PizzaSize) => setPizzaSize(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="X6">X6</SelectItem>
                        <SelectItem value="X4">X4</SelectItem>
                        <SelectItem value="Oso">Oso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Sabor</Label>
                    <Select value={pizzaFlavor} onValueChange={(v: PizzaFlavor) => setPizzaFlavor(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bob Esponja">Bob Esponja</SelectItem>
                        <SelectItem value="Mario Bros">Mario Bros</SelectItem>
                        <SelectItem value="Tom y Jerry">Tom y Jerry</SelectItem>
                        <SelectItem value="Mickey Mouse">Mickey Mouse</SelectItem>
                        <SelectItem value="Simpson">Simpson</SelectItem>
                        <SelectItem value="Scooby Doo">Scooby Doo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Cantidad</Label>
                  <Input 
                    type="number" 
                    min={pizzaSize === "X6" ? "0.5" : "1"} 
                    step={pizzaSize === "X6" ? "0.5" : "1"} 
                    value={pizzaQty}
                    onChange={(e) => setPizzaQty(e.target.value)}
                  />
                  {pizzaSize === "X6" && <p className="text-xs text-muted-foreground">Permite mitades (0.5, 1.5, etc)</p>}
                </div>
              </div>
            )}

            {productType === "Hamburguesa" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tamaño</Label>
                    <Select value={burgerSize} onValueChange={(v: BurgerSize) => setBurgerSize(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="Mini">Mini</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Sabor</Label>
                    <Select value={burgerFlavor} onValueChange={(v: BurgerFlavor) => setBurgerFlavor(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mario Bros">Mario Bros</SelectItem>
                        <SelectItem value="Tom y Jerry">Tom y Jerry</SelectItem>
                        <SelectItem value="Mickey Mouse">Mickey Mouse</SelectItem>
                        <SelectItem value="Simpson">Simpson</SelectItem>
                        <SelectItem value="Scooby Doo">Scooby Doo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Cantidad</Label>
                  <Input 
                    type="number" 
                    min="1" 
                    step="1" 
                    value={burgerQty}
                    onChange={(e) => setBurgerQty(e.target.value)}
                  />
                </div>
              </div>
            )}

            <Button onClick={handleAddProduct} className="w-full font-semibold">
              <Plus className="w-4 h-4 mr-2" /> Añadir a la lista
            </Button>
          </CardContent>
        </Card>

        {/* Fries Form */}
        <div className="space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border pb-4">
              <CardTitle className="text-lg">Porciones de Papas</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label>Cantidad de porciones</Label>
                <Input 
                  type="number" 
                  min="1" 
                  step="1" 
                  value={friesQty}
                  onChange={(e) => setFriesQty(e.target.value)}
                />
              </div>
              <Button onClick={handleAddFries} variant="secondary" className="w-full">
                <Plus className="w-4 h-4 mr-2" /> Añadir papas
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      {/* List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold tracking-tight">Ventas del Día</h2>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAll} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
              <Trash className="w-4 h-4 mr-2" /> Limpiar todo
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-12 bg-card border border-border rounded-lg shadow-sm">
            <p className="text-muted-foreground">No se han registrado ventas hoy.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-4 bg-card border border-border rounded-lg shadow-sm group hover:border-primary/50 transition-colors">
                <div>
                  {item.type === "Papas" ? (
                    <span className="font-medium text-foreground">Porción de Papas</span>
                  ) : (
                    <span className="font-medium text-foreground">
                      {item.type} {item.size} - {item.flavor}
                    </span>
                  )}
                  <span className="ml-3 inline-flex items-center justify-center bg-muted text-muted-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                    Cant: {item.quantity}
                  </span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
