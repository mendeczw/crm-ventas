import { pgTable, serial, text, timestamp, numeric } from "drizzle-orm/pg-core";

export const sales = pgTable("sales", {
  id: serial().primaryKey(),
  cliente: text().notNull(),
  cedula: text().notNull(),
  ejecutivo: text().notNull(),
  sede: text().notNull(),
  campana: text().notNull(),
  fechaVenta: timestamp("fecha_venta", { mode: "date" }).notNull(),
  monto: numeric({ precision: 14, scale: 2 }).notNull(),
  estado: text().notNull().default("abierta"),
  observacion: text().notNull().default(""),
  origen: text().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Sale = typeof sales.$inferSelect;
export type NewSale = typeof sales.$inferInsert;
