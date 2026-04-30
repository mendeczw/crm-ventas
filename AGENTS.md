# AGENTS.md

Notas para agentes de IA y desarrolladores que trabajen en este repo.

## Resumen del proyecto

CRM ligero de ventas: una sola página donde se listan, buscan, crean y editan ventas. Persistencia en Netlify Database (Postgres) usando Drizzle ORM. Construido sobre TanStack Start.

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | TanStack Start |
| Routing | TanStack Router (file-based) |
| Frontend | React 19 + TypeScript strict |
| Build | Vite 7 |
| Estilos | Tailwind CSS 4 |
| Iconos | lucide-react |
| Datos | Netlify Database + Drizzle ORM (`@beta`) |
| Validación | Zod |
| Deploy | Netlify |

## Directorios clave

```
db/                            # Esquema y cliente Drizzle
  schema.ts                    # Tabla `sales`
  index.ts                     # Cliente Drizzle (Netlify Database)
drizzle.config.ts              # Drizzle Kit config (salida en netlify/database/migrations)
netlify/database/migrations/   # Migraciones SQL aplicadas automáticamente por Netlify
src/
  routes/
    __root.tsx                 # Layout raíz, <head>, estilos
    index.tsx                  # Pantalla principal del CRM
  server/
    sales.functions.ts         # Server functions: listSales, getSummary, createSale, updateSale, deleteSale
  router.tsx                   # Configuración del router
  styles.css                   # Tailwind import + base
```

## Modelo de datos

Tabla `sales` (Drizzle, columnas en snake_case en Postgres):

- `id` serial PK
- `cliente`, `cedula`, `ejecutivo`, `sede`, `campana`, `origen` — text not null
- `fecha_venta` timestamp not null
- `monto` numeric(14,2) not null (se maneja como string para preservar precisión)
- `estado` text not null, default `abierta`. Valores válidos: `abierta` | `ganada` | `perdida`
- `observacion` text not null, default `''`
- `created_at`, `updated_at` timestamps con default `now()`

`estado` no usa enum de Postgres a propósito: agregar nuevos valores no requiere migración compleja, sólo actualizar `ESTADOS` en `src/server/sales.functions.ts`.

## Decisiones no obvias

- **Server functions sobre API routes.** Toda la persistencia se hace con `createServerFn` desde `src/server/sales.functions.ts`. Permite llamadas tipadas desde el componente sin escribir endpoints HTTP a mano.
- **`monto` como `numeric` y serializado como string.** Drizzle devuelve `numeric` como string para no perder precisión. La UI lo formatea con `Intl.NumberFormat` y el formulario lo envía como string.
- **Búsqueda con `ilike`.** La búsqueda por cliente o cédula usa `ILIKE %term%` (case-insensitive). Suficiente para volúmenes pequeños; para crecer, considerar índices `gin` con `pg_trgm`.
- **Resumen agregado en SQL.** `getSummary` hace `GROUP BY estado` con `count(*)` y `sum(monto)`; los totales se devuelven como string para evitar pérdidas de precisión.
- **Filtros en estado del cliente, no en la URL.** La búsqueda y el filtro de estado son estado local de React; refrescan los datos llamando a `listSales`. Si se quieren links compartibles con filtros aplicados, mover a `searchParams` del router.

## Convenciones

- Componentes: PascalCase. Helpers/hooks: camelCase. Rutas (archivos): kebab-case salvo `index.tsx` y `__root.tsx`.
- Imports con alias `@/*` cuando aplica.
- Tailwind utility-first; no hay sistema de componentes UI todavía.
- TypeScript strict.

## Cambios al esquema

1. Editar `db/schema.ts`.
2. Ejecutar `npx drizzle-kit generate`.
3. Comitear la migración generada en `netlify/database/migrations/`.
4. **No** correr `drizzle-kit migrate` ni `push` — Netlify aplica las migraciones automáticamente en el deploy.

## Comandos

```bash
npm run dev        # Servidor de desarrollo (puerto 3000)
npm run build      # Build de producción
netlify dev        # Desarrollo con emulación completa de Netlify (puerto 8888)
```
