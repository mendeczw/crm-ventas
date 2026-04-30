import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { sales } from "../../db/schema.js";

const ESTADOS = ["abierta", "ganada", "perdida"] as const;

const SaleInput = z.object({
  cliente: z.string().min(1, "Cliente requerido"),
  cedula: z.string().min(1, "Cédula requerida"),
  ejecutivo: z.string().min(1, "Ejecutivo requerido"),
  sede: z.string().min(1, "Sede requerida"),
  campana: z.string().min(1, "Campaña requerida"),
  fechaVenta: z.string().min(1, "Fecha requerida"),
  monto: z.union([z.string(), z.number()]).transform((v) => String(v)),
  estado: z.enum(ESTADOS).default("abierta"),
  observacion: z.string().default(""),
  origen: z.string().min(1, "Origen requerido"),
});

const ListInput = z
  .object({
    search: z.string().optional().default(""),
    estado: z.enum(["all", ...ESTADOS]).optional().default("all"),
  })
  .default({ search: "", estado: "all" });

export const listSales = createServerFn({ method: "GET" })
  .inputValidator(ListInput)
  .handler(async ({ data }) => {
    const search = data.search.trim();
    const conditions = [];
    if (search) {
      conditions.push(
        or(ilike(sales.cliente, `%${search}%`), ilike(sales.cedula, `%${search}%`)),
      );
    }
    if (data.estado !== "all") {
      conditions.push(eq(sales.estado, data.estado));
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const rows = await db
      .select()
      .from(sales)
      .where(where)
      .orderBy(desc(sales.fechaVenta), desc(sales.id));
    return rows.map((r) => ({
      ...r,
      fechaVenta: r.fechaVenta.toISOString(),
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  });

export const getSummary = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await db
    .select({
      estado: sales.estado,
      count: sql<number>`count(*)::int`,
      total: sql<string>`coalesce(sum(${sales.monto}),0)::text`,
    })
    .from(sales)
    .groupBy(sales.estado);

  const summary = {
    ganada: { count: 0, total: "0" },
    perdida: { count: 0, total: "0" },
    abierta: { count: 0, total: "0" },
  } as Record<(typeof ESTADOS)[number], { count: number; total: string }>;

  for (const r of rows) {
    if (r.estado in summary) {
      summary[r.estado as keyof typeof summary] = {
        count: r.count,
        total: r.total,
      };
    }
  }
  return summary;
});

export const createSale = createServerFn({ method: "POST" })
  .inputValidator(SaleInput)
  .handler(async ({ data }) => {
    const [row] = await db
      .insert(sales)
      .values({
        cliente: data.cliente,
        cedula: data.cedula,
        ejecutivo: data.ejecutivo,
        sede: data.sede,
        campana: data.campana,
        fechaVenta: new Date(data.fechaVenta),
        monto: data.monto,
        estado: data.estado,
        observacion: data.observacion,
        origen: data.origen,
      })
      .returning();
    return row.id;
  });

export const updateSale = createServerFn({ method: "POST" })
  .inputValidator(SaleInput.extend({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { id, ...rest } = data;
    await db
      .update(sales)
      .set({
        cliente: rest.cliente,
        cedula: rest.cedula,
        ejecutivo: rest.ejecutivo,
        sede: rest.sede,
        campana: rest.campana,
        fechaVenta: new Date(rest.fechaVenta),
        monto: rest.monto,
        estado: rest.estado,
        observacion: rest.observacion,
        origen: rest.origen,
        updatedAt: new Date(),
      })
      .where(eq(sales.id, id));
    return { ok: true };
  });

export const deleteSale = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await db.delete(sales).where(eq(sales.id, data.id));
    return { ok: true };
  });
