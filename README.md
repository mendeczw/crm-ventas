# CRM de Ventas

Aplicación CRM para registrar y dar seguimiento a ventas, construida con TanStack Start y Netlify Database.

## Funcionalidad

- Registrar ventas con: cliente, cédula, ejecutivo, sede, campaña, fecha de venta, monto, estado, observación y origen.
- Buscar registros por cliente o cédula.
- Filtrar por estado (abiertas, ganadas, perdidas).
- Editar y eliminar registros.
- Resumen agregado de ventas ganadas, perdidas y abiertas (cantidad y monto).

## Tecnologías

- TanStack Start + TanStack Router (file-based routing, server functions)
- React 19 + Vite 7 + TypeScript (strict)
- Tailwind CSS 4
- Netlify Database (Postgres) con Drizzle ORM
- Validación con Zod
- Iconografía con lucide-react
- Despliegue en Netlify

## Estructura

```
db/
  schema.ts         # Tabla `sales` (Drizzle)
  index.ts          # Cliente Drizzle conectado a Netlify Database
drizzle.config.ts   # Salida de migraciones a netlify/database/migrations
netlify/database/migrations/
                    # Migración generada automáticamente por Drizzle Kit
src/
  routes/
    __root.tsx      # Layout raíz + meta
    index.tsx       # Página CRM (lista, filtros, formulario modal)
  server/
    sales.functions.ts  # Server functions: list, summary, create, update, delete
```

## Desarrollo local

```bash
npm install
npm run dev
```

El servidor de desarrollo se levanta en el puerto 3000. Para ejecutar con emulación completa de Netlify (incluida la base de datos):

```bash
netlify dev
```

## Build

```bash
npm run build
```

Las migraciones de la base de datos en `netlify/database/migrations/` se aplican automáticamente durante el deploy a Netlify (tanto en previews como en producción).

## Cambios al esquema

1. Edita `db/schema.ts`.
2. Ejecuta `npx drizzle-kit generate` para crear una nueva migración.
3. Comitea la migración. Netlify la aplicará en el próximo deploy.
