/**
 * Backend local (offline) para la build móvil.
 *
 * Implementa los mismos endpoints que `artifacts/api-server` sobre
 * `localStorage`, así la app funciona sin servidor ni internet. Los datos
 * viven en el dispositivo y persisten entre sesiones.
 */
import { setFetchImpl } from "@workspace/api-client-react";

type ReportItem = {
  id: string;
  type: string;
  quantity: number;
  size?: string;
  flavor?: string;
  burgerType?: string;
};

type ReportRecord = {
  id: number;
  createdAt: string;
  items: ReportItem[];
  totals: Record<string, unknown>;
};

type StockEntry = {
  ingredient: string;
  amountG: number;
  unit: string;
};

const REPORTS_KEY = "kitchen-control.reports.v1";
const STOCK_KEY = "kitchen-control.stock.v1";
const SEQ_KEY = "kitchen-control.seq.v1";

function readReports(): ReportRecord[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ReportRecord[]) : [];
  } catch {
    return [];
  }
}

function readStock(): StockEntry[] {
  try {
    const raw = localStorage.getItem(STOCK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as StockEntry[]) : [];
  } catch {
    return [];
  }
}

function nextId(): number {
  const current = Number(localStorage.getItem(SEQ_KEY) ?? "0") || 0;
  const next = current + 1;
  localStorage.setItem(SEQ_KEY, String(next));
  return next;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function empty(status = 204): Response {
  return new Response(null, { status });
}

function parseBody<T>(init: RequestInit): T | null {
  if (typeof init.body !== "string" || init.body.trim() === "") return null;
  try {
    return JSON.parse(init.body) as T;
  } catch {
    return null;
  }
}

export function installLocalBackend(): void {
  setFetchImpl(async (url, init) => {
    const method = (init.method ?? "GET").toUpperCase();
    const path = url.replace(/^[a-z]+:\/\/[^/]+/i, "").split("?")[0];

    if (path === "/api/healthz") {
      return json({ status: "ok" });
    }

    // ---- reports ---------------------------------------------------------
    if (path === "/api/reports" && method === "GET") {
      const reports = readReports()
        .slice()
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((r) => ({
          id: r.id,
          createdAt: r.createdAt,
          totalUnits: r.items.reduce((acc, item) => acc + item.quantity, 0),
        }));
      return json(reports);
    }

    if (path === "/api/reports" && method === "POST") {
      const body = parseBody<{ items: ReportItem[]; totals: Record<string, unknown> }>(init);
      if (!body || !Array.isArray(body.items) || typeof body.totals !== "object") {
        return json({ error: "Invalid body" }, 400);
      }
      const report: ReportRecord = {
        id: nextId(),
        createdAt: new Date().toISOString(),
        items: body.items,
        totals: body.totals,
      };
      const reports = readReports();
      reports.push(report);
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
      return json(report, 201);
    }

    const reportMatch = path.match(/^\/api\/reports\/(\d+)$/);
    if (reportMatch) {
      const id = Number(reportMatch[1]);
      const reports = readReports();
      if (method === "GET") {
        const found = reports.find((r) => r.id === id);
        return found ? json(found) : json({ error: "Not found" }, 404);
      }
      if (method === "DELETE") {
        localStorage.setItem(
          REPORTS_KEY,
          JSON.stringify(reports.filter((r) => r.id !== id)),
        );
        return empty();
      }
    }

    // ---- stock -----------------------------------------------------------
    if (path === "/api/stock" && method === "GET") {
      const stock = readStock()
        .slice()
        .sort((a, b) => a.ingredient.localeCompare(b.ingredient));
      return json(stock);
    }

    if (path === "/api/stock" && method === "PUT") {
      const entries = parseBody<StockEntry[]>(init);
      if (!Array.isArray(entries)) return json({ error: "Invalid body" }, 400);
      localStorage.setItem(STOCK_KEY, JSON.stringify(entries));
      return json(entries);
    }

    return json({ error: `No local handler for ${method} ${path}` }, 404);
  });
}
