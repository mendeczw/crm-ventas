CREATE TABLE "sales" (
	"id" serial PRIMARY KEY,
	"cliente" text NOT NULL,
	"cedula" text NOT NULL,
	"ejecutivo" text NOT NULL,
	"sede" text NOT NULL,
	"campana" text NOT NULL,
	"fecha_venta" timestamp NOT NULL,
	"monto" numeric(14,2) NOT NULL,
	"estado" text DEFAULT 'abierta' NOT NULL,
	"observacion" text DEFAULT '' NOT NULL,
	"origen" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
