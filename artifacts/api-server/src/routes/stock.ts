import { Router, type IRouter } from "express";
import { db, stockTable } from "@workspace/db";
import { z } from "zod";

const router: IRouter = Router();

const StockEntryInputSchema = z.object({
  ingredient: z.string(),
  amountG: z.number(),
  unit: z.string(),
});

router.get("/stock", async (req, res) => {
  try {
    const rows = await db.select().from(stockTable).orderBy(stockTable.ingredient);
    res.json(
      rows.map((r) => ({
        ingredient: r.ingredient,
        amountG: Number(r.amountG),
        unit: r.unit,
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get stock");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/stock", async (req, res) => {
  try {
    const entries = z.array(StockEntryInputSchema).parse(req.body);
    await db.delete(stockTable);
    if (entries.length === 0) {
      res.json([]);
      return;
    }
    const rows = await db
      .insert(stockTable)
      .values(entries.map((e) => ({ ingredient: e.ingredient, amountG: String(e.amountG), unit: e.unit })))
      .returning();
    res.json(rows.map((r) => ({ ingredient: r.ingredient, amountG: Number(r.amountG), unit: r.unit })));
  } catch (err) {
    req.log.error({ err }, "Failed to update stock");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
