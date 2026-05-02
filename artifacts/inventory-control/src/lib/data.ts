export type PizzaSize = "X6" | "X4" | "Oso";
export type PizzaFlavor =
  | "Mario Bros"
  | "Bob Esponja"
  | "Tom y Jerry"
  | "Mickey Mouse"
  | "Los Simpson"
  | "Scooby Doo";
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

export const PIZZA_BASE: Record<PizzaSize, { masa: number; salsa: number; queso: number }> = {
  X6:  { masa: 240, salsa: 122, queso: 148 },
  X4:  { masa: 140, salsa: 80,  queso: 100 },
  Oso: { masa: 80,  salsa: 35,  queso: 40  },
};

export const PIZZA_FLAVORS: Record<PizzaFlavor, Record<string, Record<PizzaSize, number>>> = {
  "Mario Bros": {
    "Pollo":       { X6: 120, X4: 70, Oso: 28 },
    "Champiñones": { X6: 60,  X4: 35, Oso: 15 },
  },
  "Bob Esponja": {
    "Piña":  { X6: 130, X4: 80, Oso: 30 },
    "Jamón": { X6: 80,  X4: 40, Oso: 10 },
  },
  "Tom y Jerry": {
    "Tocineta": { X6: 80, X4: 50, Oso: 20 },
    "Jamón":    { X6: 80, X4: 40, Oso: 10 },
    "Cabano":   { X6: 60, X4: 35, Oso: 15 },
    "Chorizo":  { X6: 60, X4: 35, Oso: 15 },
  },
  "Mickey Mouse": {
    "Queso Parmesano": { X6: 80, X4: 50, Oso: 20 },
    "Queso Holandés":  { X6: 80, X4: 50, Oso: 20 },
  },
  "Los Simpson": {
    "Maíz":    { X6: 50, X4: 30, Oso: 12 },
    "Maduro":  { X6: 80, X4: 50, Oso: 20 },
    "Chorizo": { X6: 60, X4: 35, Oso: 15 },
  },
  "Scooby Doo": {
    "Carne Molida": { X6: 120, X4: 70, Oso: 28 },
    "Chorizo":      { X6: 60,  X4: 35, Oso: 15 },
    "Jalapeño":     { X6: 30,  X4: 18, Oso: 8  },
    "Nachos":       { X6: 50,  X4: 30, Oso: 12 },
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
    panBrioche:         80,
    carne:              135,
    mozzarellaLonchas:  1,
    cheddarLonchas:     1,
    cebollaCaramelizada: 25,
    tocineta:           50,
    salsaBBQ:           15,
    salsaTocineta:      20,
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

export function calculateTotals(items: OrderItem[]): InventoryTotals {
  const totals: InventoryTotals = {
    masa: 0,
    salsa: 0,
    quesoPizza: 0,
    toppings: {},
    panBrioche: 0,
    carneHamburguesa: 0,
    mozzarellaLonchas: 0,
    cheddarLonchas: 0,
    mozzarellaG: 0,
    cheddarG: 0,
    cebollaCaramelizada: 0,
    cebolaHamburguesa: 0,
    tocineta: 0,
    salsaBBQ: 0,
    salsaTocineta: 0,
    papas: 0,
  };

  for (const item of items) {
    if (item.type === "Papas") {
      totals.papas += item.quantity * FRIES_PORTION;
    } else if (item.type === "Pizza") {
      const base = PIZZA_BASE[item.size];
      totals.masa       += base.masa  * item.quantity;
      totals.salsa      += base.salsa * item.quantity;
      totals.quesoPizza += base.queso * item.quantity;
      const flavorToppings = PIZZA_FLAVORS[item.flavor];
      for (const [name, weights] of Object.entries(flavorToppings)) {
        const grams = weights[item.size] * item.quantity;
        totals.toppings[name] = (totals.toppings[name] ?? 0) + grams;
      }
    } else if (item.type === "Hamburguesa") {
      if (item.burgerType === "Normal") {
        const r = BURGER_RECIPES.Normal;
        totals.panBrioche           += r.panBrioche          * item.quantity;
        totals.carneHamburguesa     += r.carne               * item.quantity;
        totals.mozzarellaLonchas    += r.mozzarellaLonchas   * item.quantity;
        totals.cheddarLonchas       += r.cheddarLonchas      * item.quantity;
        totals.cebollaCaramelizada  += r.cebollaCaramelizada * item.quantity;
        totals.tocineta             += r.tocineta            * item.quantity;
        totals.salsaBBQ             += r.salsaBBQ            * item.quantity;
        totals.salsaTocineta        += r.salsaTocineta       * item.quantity;
      } else {
        const r = BURGER_RECIPES.Mini;
        totals.panBrioche           += r.panBrioche    * item.quantity;
        totals.carneHamburguesa     += r.carne         * item.quantity;
        totals.mozzarellaG          += r.mozzarellaG   * item.quantity;
        totals.cheddarG             += r.cheddarG      * item.quantity;
        totals.cebolaHamburguesa    += r.cebolla       * item.quantity;
        totals.tocineta             += r.tocineta      * item.quantity;
        totals.salsaBBQ             += r.salsaBBQ      * item.quantity;
        totals.salsaTocineta        += r.salsaTocineta * item.quantity;
      }
    }
  }

  return totals;
}
