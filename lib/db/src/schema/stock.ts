import { pgTable, text, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const stockTable = pgTable("stock", {
  ingredient: text("ingredient").primaryKey(),
  amountG: numeric("amount_g", { precision: 12, scale: 2 }).notNull().default("0"),
  unit: text("unit").notNull().default("g"),
});

export const insertStockSchema = createInsertSchema(stockTable);
export type InsertStock = z.infer<typeof insertStockSchema>;
export type StockEntry = typeof stockTable.$inferSelect;
