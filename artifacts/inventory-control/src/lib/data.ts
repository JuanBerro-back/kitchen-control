export type PizzaSize = "X6" | "X4" | "Oso";
export type PizzaFlavor = "Bob Esponja" | "Mario Bros" | "Tom y Jerry" | "Mickey Mouse" | "Simpson" | "Scooby Doo";
export type BurgerSize = "Normal" | "Mini";
export type BurgerFlavor = "Mario Bros" | "Tom y Jerry" | "Mickey Mouse" | "Simpson" | "Scooby Doo";

export interface PizzaItem {
  type: "Pizza";
  size: PizzaSize;
  flavor: PizzaFlavor;
  quantity: number; // Can be 0.5 step for X6, 1 step for others
}

export interface BurgerItem {
  type: "Hamburguesa";
  size: BurgerSize;
  flavor: BurgerFlavor;
  quantity: number;
}

export interface FriesItem {
  type: "Papas";
  quantity: number;
}

export type OrderItem = (PizzaItem | BurgerItem | FriesItem) & { id: string; timestamp: number };

export const PIZZA_BASE = {
  X6: { masa: 240, salsa: 122, queso: 148 },
  X4: { masa: 140, salsa: 80, queso: 100 },
  Oso: { masa: 80, salsa: 35, queso: 40 },
};

export const PIZZA_FLAVORS = {
  "Bob Esponja": {
    "Piña": { X6: 130, X4: 80, Oso: 30 },
    "Jamón": { X6: 80, X4: 40, Oso: 10 },
  },
  "Mario Bros": {
    "Pepperoni": { X6: 100, X4: 60, Oso: 25 },
    "Champiñones": { X6: 60, X4: 35, Oso: 15 },
  },
  "Tom y Jerry": {
    "Pollo": { X6: 120, X4: 70, Oso: 28 },
    "Pimentón": { X6: 50, X4: 30, Oso: 12 },
  },
  "Mickey Mouse": {
    "Jamón": { X6: 90, X4: 55, Oso: 20 },
    "Maíz": { X6: 50, X4: 30, Oso: 12 },
  },
  "Simpson": {
    "Carne molida": { X6: 120, X4: 70, Oso: 28 },
    "Cebolla": { X6: 40, X4: 25, Oso: 10 },
  },
  "Scooby Doo": {
    "Salchicha": { X6: 100, X4: 60, Oso: 25 },
    "Maíz": { X6: 50, X4: 30, Oso: 12 },
  }
};

export const BURGER_BASE = {
  Normal: { pan: 80, carne: 135, tocineta: 50, quesoLonchas: 2, cebolla: 25 },
  Mini: { pan: 50, carne: 50, tocineta: 16, quesoLonchas: 0.67, cebolla: 8 },
};

export const FRIES_PORTION = 135;
