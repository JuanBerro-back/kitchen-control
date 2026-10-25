import React, { createContext, useContext, useState, ReactNode } from "react";
import { OrderItem } from "@/lib/data";

type WithoutId<T> = T extends { id: string } ? Omit<T, "id"> : never;
type NewOrderItem = WithoutId<OrderItem>;

interface InventoryStateContextType {
  items: OrderItem[];
  addItem: (item: NewOrderItem) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
}

const InventoryStateContext = createContext<InventoryStateContextType | undefined>(undefined);

export function InventoryStateProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);

  const addItem = (item: NewOrderItem) => {
    const newItem = { ...item, id: crypto.randomUUID() } as OrderItem;
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearAll = () => setItems([]);

  return (
    <InventoryStateContext.Provider value={{ items, addItem, removeItem, clearAll }}>
      {children}
    </InventoryStateContext.Provider>
  );
}

export function useInventoryState() {
  const ctx = useContext(InventoryStateContext);
  if (!ctx) throw new Error("useInventoryState must be used within InventoryStateProvider");
  return ctx;
}
