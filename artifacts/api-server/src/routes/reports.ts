import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reportsTable } from "@workspace/db";
import { SaveReportBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/reports", async (req, res) => {
  try {
    const rows = await db
      .select({
        id: reportsTable.id,
        createdAt: reportsTable.createdAt,
        totalUnits: reportsTable.totalUnits,
      })
      .from(reportsTable)
      .orderBy(reportsTable.createdAt);
    res.json(
      rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt,
        totalUnits: Number(r.totalUnits),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list reports");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/reports", async (req, res) => {
  try {
    const body = SaveReportBody.parse(req.body);
    const totalUnits = body.items.reduce((acc, i) => acc + i.quantity, 0);
    const [row] = await db
      .insert(reportsTable)
      .values({
        items: body.items,
        totals: body.totals,
        totalUnits: String(totalUnits),
      })
      .returning();
    res.status(201).json({
      id: row.id,
      createdAt: row.createdAt,
      items: row.items,
      totals: row.totals,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save report");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/reports/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(reportsTable)
      .where(eq(reportsTable.id, id));
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({
      id: row.id,
      createdAt: row.createdAt,
      items: row.items,
      totals: row.totals,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get report");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/reports/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(reportsTable).where(eq(reportsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete report");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
