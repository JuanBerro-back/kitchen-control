import React, { createContext, useContext, useState, ReactNode } from 'react';
import { OrderItem } from '@/lib/data';

interface InventoryStateContextType {
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, 'id' | 'timestamp'>) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
}

const InventoryStateContext = createContext<InventoryStateContextType | undefined>(undefined);

export function InventoryStateProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);

  const addItem = (item: Omit<OrderItem, 'id' | 'timestamp'>) => {
    const newItem: OrderItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    } as OrderItem;
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setItems([]);
  };

  return (
    <InventoryStateContext.Provider value={{ items, addItem, removeItem, clearAll }}>
      {children}
    </InventoryStateContext.Provider>
  );
}

export function useInventoryState() {
  const context = useContext(InventoryStateContext);
  if (context === undefined) {
    throw new Error('useInventoryState must be used within an InventoryStateProvider');
  }
  return context;
}
