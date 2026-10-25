export type PizzaSize = "X6" | "X4" | "Oso" | "Promo4";
export type PizzaFlavor =
  | "Mario Bros"
  | "Bob Esponja"
  | "Tom y Jerry"
  | "Mickey Mouse"
  | "Los Simpson"
  | "Scooby Doo";
export type PizzaTopping =
  | "Pollo"
  | "Champiñones"
  | "Piña"
  | "Jamón"
  | "Tocineta"
  | "Cabano"
  | "Chorizo"
  | "Queso Parmesano"
  | "Queso Holandés"
  | "Maíz"
  | "Maduro"
  | "Carne Molida"
  | "Jalapeño"
  | "Nachos";
export type BurgerType = "Normal" | "Mini";

export interface PizzaItem {
  type: "Pizza";
  size: PizzaSize;
  flavor: PizzaFlavor;
  quantity: number;
}

export interface BurgerItem {
  type: "Hamburguesa";
  burgerType: BurgerType;
  quantity: number;
}

export interface FriesItem {
  type: "Papas";
  quantity: number;
}

export type OrderItem = (PizzaItem | BurgerItem | FriesItem) & { id: string };

export const PIZZA_BASE: Record<PizzaSize, { masa: number; salsa: number }> = {
  X6:     { masa: 240, salsa: 122 },
  X4:     { masa: 140, salsa: 80  },
  Oso:    { masa: 80,  salsa: 35  },
  Promo4: { masa: 100, salsa: 70  },
};

export const PIZZA_CHEESE_BY_FLAVOR: Record<PizzaFlavor, Record<PizzaSize, number>> = {
  "Mario Bros":  { X6: 160, X4: 120, Oso: 40, Promo4: 80 },
  "Bob Esponja": { X6: 160, X4: 120, Oso: 40, Promo4: 80 },
  "Tom y Jerry": { X6: 160, X4: 120, Oso: 40, Promo4: 80 },
  // Mickey Mouse is not included in the standardization table; keep its prior cheese amounts.
  "Mickey Mouse":{ X6: 148, X4: 100, Oso: 40, Promo4: 80 },
  "Los Simpson": { X6: 160, X4: 120, Oso: 40, Promo4: 80 },
  "Scooby Doo":  { X6: 0,   X4: 0,   Oso: 0,  Promo4: 0  },
};

export const PIZZA_FLAVORS: Record<
  PizzaFlavor,
  Partial<Record<PizzaTopping, Record<PizzaSize, number>>>
> = {
  "Mario Bros": {
    "Pollo":       { X6: 120, X4: 80, Oso: 40, Promo4: 60 },
    "Champiñones": { X6: 80,  X4: 60, Oso: 20, Promo4: 40 },
  },
  "Bob Esponja": {
    "Piña":  { X6: 120, X4: 80, Oso: 40, Promo4: 60 },
    "Jamón": { X6: 80,  X4: 60, Oso: 20, Promo4: 40 },
  },
  "Tom y Jerry": {
    "Tocineta": { X6: 60, X4: 40, Oso: 20, Promo4: 30 },
    "Jamón":    { X6: 60, X4: 40, Oso: 20, Promo4: 30 },
    "Cabano":   { X6: 50, X4: 35, Oso: 15, Promo4: 25 },
    "Chorizo":  { X6: 60, X4: 40, Oso: 20, Promo4: 30 },
  },
  "Mickey Mouse": {
    "Queso Parmesano": { X6: 80, X4: 50, Oso: 20, Promo4: 10 },
    "Queso Holandés":  { X6: 80, X4: 50, Oso: 20, Promo4: 20 },
  },
  "Los Simpson": {
    "Maíz":    { X6: 50, X4: 40, Oso: 20, Promo4: 30 },
    "Maduro":  { X6: 100, X4: 80, Oso: 40, Promo4: 50 },
    "Chorizo": { X6: 100, X4: 60, Oso: 30, Promo4: 40 },
  },
  "Scooby Doo": {
    "Jalapeño": { X6: 40, X4: 30, Oso: 10, Promo4: 20 },
  },
};

export const PIZZA_FLAVOR_LIST: PizzaFlavor[] = [
  "Mario Bros",
  "Bob Esponja",
  "Tom y Jerry",
  "Mickey Mouse",
  "Los Simpson",
  "Scooby Doo",
];

export const BURGER_RECIPES = {
  Normal: {
    panBrioche:          80,
    carne:               135,
    mozzarellaLonchas:   1,
    cheddarLonchas:      1,
    cebollaCaramelizada: 25,
    tocineta:            50,
    salsaBBQ:            15,
    salsaTocineta:       20,
  },
  Mini: {
    panBrioche:    50,
    carne:         50,
    mozzarellaG:   8.5,
    cheddarG:      8.5,
    cebolla:       8,
    tocineta:      16,
    salsaBBQ:      5,
    salsaTocineta: 8,
  },
};

export const FRIES_PORTION = 135;

export interface InventoryTotals {
  masa: number;
  salsa: number;
  quesoPizza: number;
  toppings: Record<string, number>;
  panBrioche: number;
  carneHamburguesa: number;
  mozzarellaLonchas: number;
  cheddarLonchas: number;
  mozzarellaG: number;
  cheddarG: number;
  cebollaCaramelizada: number;
  cebolaHamburguesa: number;
  tocineta: number;
  salsaBBQ: number;
  salsaTocineta: number;
  papas: number;
}

export interface StockIngredientDef {
  label: string;
  unit: string;
  getTotal: (t: InventoryTotals) => number;
}

export const STOCK_INGREDIENT_DEFS: StockIngredientDef[] = [
  { label: "Masa",                    unit: "g",       getTotal: (t) => t.masa },
  { label: "Salsa",                   unit: "g",       getTotal: (t) => t.salsa },
  { label: "Queso (Pizza)",           unit: "g",       getTotal: (t) => t.quesoPizza },
  { label: "Pollo",                   unit: "g",       getTotal: (t) => t.toppings["Pollo"] ?? 0 },
  { label: "Champiñones",             unit: "g",       getTotal: (t) => t.toppings["Champiñones"] ?? 0 },
  { label: "Piña",                    unit: "g",       getTotal: (t) => t.toppings["Piña"] ?? 0 },
  { label: "Jamón",                   unit: "g",       getTotal: (t) => t.toppings["Jamón"] ?? 0 },
  { label: "Tocineta (Pizza)",        unit: "g",       getTotal: (t) => t.toppings["Tocineta"] ?? 0 },
  { label: "Cabano",                  unit: "g",       getTotal: (t) => t.toppings["Cabano"] ?? 0 },
  { label: "Chorizo",                 unit: "g",       getTotal: (t) => t.toppings["Chorizo"] ?? 0 },
  { label: "Queso Parmesano",         unit: "g",       getTotal: (t) => t.toppings["Queso Parmesano"] ?? 0 },
  { label: "Queso Holandés",          unit: "g",       getTotal: (t) => t.toppings["Queso Holandés"] ?? 0 },
  { label: "Maíz",                    unit: "g",       getTotal: (t) => t.toppings["Maíz"] ?? 0 },
  { label: "Maduro",                  unit: "g",       getTotal: (t) => t.toppings["Maduro"] ?? 0 },
  { label: "Carne Molida",            unit: "g",       getTotal: (t) => t.toppings["Carne Molida"] ?? 0 },
  { label: "Jalapeño",                unit: "g",       getTotal: (t) => t.toppings["Jalapeño"] ?? 0 },
  { label: "Nachos",                  unit: "g",       getTotal: (t) => t.toppings["Nachos"] ?? 0 },
  { label: "Pan Brioche",             unit: "g",       getTotal: (t) => t.panBrioche },
  { label: "Carne (Hamburguesa)",     unit: "g",       getTotal: (t) => t.carneHamburguesa },
  { label: "Mozzarella (Normal)",     unit: "lonchas", getTotal: (t) => t.mozzarellaLonchas },
  { label: "Cheddar (Normal)",        unit: "lonchas", getTotal: (t) => t.cheddarLonchas },
  { label: "Mozzarella (Mini)",       unit: "g",       getTotal: (t) => t.mozzarellaG },
  { label: "Cheddar (Mini)",          unit: "g",       getTotal: (t) => t.cheddarG },
  { label: "Cebolla caramelizada",    unit: "g",       getTotal: (t) => t.cebollaCaramelizada },
  { label: "Cebolla (Mini)",          unit: "g",       getTotal: (t) => t.cebolaHamburguesa },
  { label: "Tocineta (Hamburguesa)",  unit: "g",       getTotal: (t) => t.tocineta },
  { label: "Salsa BBQ",               unit: "g",       getTotal: (t) => t.salsaBBQ },
  { label: "Salsa Tocineta",          unit: "g",       getTotal: (t) => t.salsaTocineta },
  { label: "Papas",                   unit: "g",       getTotal: (t) => t.papas },
];

export function calculateTotals(items: OrderItem[]): InventoryTotals {
  const totals: InventoryTotals = {
    masa: 0, salsa: 0, quesoPizza: 0, toppings: {},
    panBrioche: 0, carneHamburguesa: 0,
    mozzarellaLonchas: 0, cheddarLonchas: 0,
    mozzarellaG: 0, cheddarG: 0,
    cebollaCaramelizada: 0, cebolaHamburguesa: 0,
    tocineta: 0, salsaBBQ: 0, salsaTocineta: 0, papas: 0,
  };

  for (const item of items) {
    if (item.type === "Papas") {
      totals.papas += item.quantity * FRIES_PORTION;
    } else if (item.type === "Pizza") {
      const base = PIZZA_BASE[item.size];
      totals.masa       += base.masa  * item.quantity;
      totals.salsa      += base.salsa * item.quantity;
      totals.quesoPizza += PIZZA_CHEESE_BY_FLAVOR[item.flavor][item.size] * item.quantity;
      for (const [name, weights] of Object.entries(PIZZA_FLAVORS[item.flavor])) {
        totals.toppings[name] = (totals.toppings[name] ?? 0) + weights[item.size] * item.quantity;
      }
    } else if (item.type === "Hamburguesa") {
      if (item.burgerType === "Normal") {
        const r = BURGER_RECIPES.Normal;
        totals.panBrioche          += r.panBrioche          * item.quantity;
        totals.carneHamburguesa    += r.carne               * item.quantity;
        totals.mozzarellaLonchas   += r.mozzarellaLonchas   * item.quantity;
        totals.cheddarLonchas      += r.cheddarLonchas      * item.quantity;
        totals.cebollaCaramelizada += r.cebollaCaramelizada * item.quantity;
        totals.tocineta            += r.tocineta            * item.quantity;
        totals.salsaBBQ            += r.salsaBBQ            * item.quantity;
        totals.salsaTocineta       += r.salsaTocineta       * item.quantity;
      } else {
        const r = BURGER_RECIPES.Mini;
        totals.panBrioche        += r.panBrioche    * item.quantity;
        totals.carneHamburguesa  += r.carne         * item.quantity;
        totals.mozzarellaG       += r.mozzarellaG   * item.quantity;
        totals.cheddarG          += r.cheddarG      * item.quantity;
        totals.cebolaHamburguesa += r.cebolla       * item.quantity;
        totals.tocineta          += r.tocineta      * item.quantity;
        totals.salsaBBQ          += r.salsaBBQ      * item.quantity;
        totals.salsaTocineta     += r.salsaTocineta * item.quantity;
      }
    }
  }

  return totals;
}
