import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Briefcase,
} from 'lucide-react'
import {
  listSales,
  getSummary,
  createSale,
  updateSale,
  deleteSale,
} from '../server/sales.functions'

type Estado = 'abierta' | 'ganada' | 'perdida'

type Sale = {
  id: number
  cliente: string
  cedula: string
  ejecutivo: string
  sede: string
  campana: string
  fechaVenta: string
  monto: string
  estado: Estado
  observacion: string
  origen: string
  createdAt: string
  updatedAt: string
}

type Summary = Record<Estado, { count: number; total: string }>

type Filters = { search: string; estado: 'all' | Estado }

export const Route = createFileRoute('/')({
  component: CRM,
  loader: async () => {
    const [items, summary] = await Promise.all([
      listSales({ data: { search: '', estado: 'all' } }),
      getSummary(),
    ])
    return { items: items as Sale[], summary: summary as Summary }
  },
})

const ESTADO_STYLES: Record<Estado, string> = {
  ganada: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  perdida: 'bg-rose-100 text-rose-700 ring-rose-200',
  abierta: 'bg-amber-100 text-amber-700 ring-amber-200',
}

const ESTADO_LABEL: Record<Estado, string> = {
  ganada: 'Ganada',
  perdida: 'Perdida',
  abierta: 'Abierta',
}

const formatMoney = (value: string | number) => {
  const n = typeof value === 'string' ? Number(value) : value
  if (Number.isNaN(n)) return '$0'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(n)
}

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

function CRM() {
  const { items: initialItems, summary: initialSummary } = Route.useLoaderData()
  const router = useRouter()

  const [items, setItems] = useState<Sale[]>(initialItems)
  const [summary, setSummary] = useState<Summary>(initialSummary)
  const [filters, setFilters] = useState<Filters>({ search: '', estado: 'all' })
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<Sale | null>(null)
  const [showForm, setShowForm] = useState(false)

  const refresh = async (next: Filters = filters) => {
    setLoading(true)
    try {
      const [rows, s] = await Promise.all([
        listSales({ data: next }),
        getSummary(),
      ])
      setItems(rows as Sale[])
      setSummary(s as Summary)
    } finally {
      setLoading(false)
    }
  }

  const onFilterChange = (next: Partial<Filters>) => {
    const merged = { ...filters, ...next }
    setFilters(merged)
    refresh(merged)
  }

  const openNew = () => {
    setEditing(null)
    setShowForm(true)
  }

  const openEdit = (sale: Sale) => {
    setEditing(sale)
    setShowForm(true)
  }

  const onDelete = async (sale: Sale) => {
    if (!confirm(`¿Eliminar la venta de ${sale.cliente}?`)) return
    await deleteSale({ data: { id: sale.id } })
    await refresh()
    router.invalidate()
  }

  const stats = useMemo(
    () => [
      {
        title: 'Ganadas',
        count: summary.ganada.count,
        amount: summary.ganada.total,
        icon: TrendingUp,
        accent: 'bg-emerald-500',
        ring: 'ring-emerald-100',
      },
      {
        title: 'Perdidas',
        count: summary.perdida.count,
        amount: summary.perdida.total,
        icon: TrendingDown,
        accent: 'bg-rose-500',
        ring: 'ring-rose-100',
      },
      {
        title: 'Abiertas',
        count: summary.abierta.count,
        amount: summary.abierta.total,
        icon: Clock,
        accent: 'bg-amber-500',
        ring: 'ring-amber-100',
      },
      {
        title: 'Total registrado',
        count:
          summary.ganada.count + summary.perdida.count + summary.abierta.count,
        amount: String(
          Number(summary.ganada.total) +
            Number(summary.perdida.total) +
            Number(summary.abierta.total),
        ),
        icon: DollarSign,
        accent: 'bg-blue-500',
        ring: 'ring-blue-100',
      },
    ],
    [summary],
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                CRM de Ventas
              </h1>
              <p className="text-sm text-slate-500">
                Registro y seguimiento de ventas
              </p>
            </div>
          </div>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Nueva venta
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((s) => (
            <div
              key={s.title}
              className={`bg-white rounded-xl shadow-sm ring-1 ${s.ring} p-5`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-medium">
                    {s.title}
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {formatMoney(s.amount)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {s.count} {s.count === 1 ? 'registro' : 'registros'}
                  </p>
                </div>
                <div className={`${s.accent} p-2.5 rounded-lg`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-xl shadow-sm ring-1 ring-slate-100">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => onFilterChange({ search: e.target.value })}
                placeholder="Buscar por cliente o cédula..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">
                Estado:
              </span>
              {(['all', 'abierta', 'ganada', 'perdida'] as const).map((e) => (
                <button
                  key={e}
                  onClick={() => onFilterChange({ estado: e })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition ${
                    filters.estado === e
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {e === 'all' ? 'Todas' : ESTADO_LABEL[e]}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-left text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Cédula</th>
                  <th className="px-4 py-3 font-medium">Ejecutivo</th>
                  <th className="px-4 py-3 font-medium">Sede</th>
                  <th className="px-4 py-3 font-medium">Campaña</th>
                  <th className="px-4 py-3 font-medium">Origen</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium text-right">Monto</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      Cargando...
                    </td>
                  </tr>
                )}
                {!loading && items.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-12 text-center text-slate-400"
                    >
                      No hay ventas registradas. Crea la primera con "Nueva
                      venta".
                    </td>
                  </tr>
                )}
                {!loading &&
                  items.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {s.cliente}
                        </div>
                        {s.observacion && (
                          <div
                            className="text-xs text-slate-500 line-clamp-1"
                            title={s.observacion}
                          >
                            {s.observacion}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{s.cedula}</td>
                      <td className="px-4 py-3 text-slate-700">
                        {s.ejecutivo}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{s.sede}</td>
                      <td className="px-4 py-3 text-slate-700">{s.campana}</td>
                      <td className="px-4 py-3 text-slate-700">{s.origen}</td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {formatDate(s.fechaVenta)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900 whitespace-nowrap">
                        {formatMoney(s.monto)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${ESTADO_STYLES[s.estado]}`}
                        >
                          {ESTADO_LABEL[s.estado]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(s)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDelete(s)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {showForm && (
        <SaleForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={async () => {
            setShowForm(false)
            await refresh()
            router.invalidate()
          }}
        />
      )}
    </div>
  )
}

function SaleForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Sale | null
  onClose: () => void
  onSaved: () => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState(() => ({
    cliente: initial?.cliente ?? '',
    cedula: initial?.cedula ?? '',
    ejecutivo: initial?.ejecutivo ?? '',
    sede: initial?.sede ?? '',
    campana: initial?.campana ?? '',
    fechaVenta: initial
      ? new Date(initial.fechaVenta).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    monto: initial?.monto ?? '',
    estado: (initial?.estado ?? 'abierta') as Estado,
    observacion: initial?.observacion ?? '',
    origen: initial?.origen ?? '',
  }))

  const update =
    <K extends keyof typeof form>(key: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value as (typeof form)[K] }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        fechaVenta: new Date(form.fechaVenta).toISOString(),
        monto: String(form.monto),
      }
      if (initial) {
        await updateSale({ data: { id: initial.id, ...payload } })
      } else {
        await createSale({ data: payload })
      }
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-lg font-semibold text-slate-900">
            {initial ? 'Editar venta' : 'Nueva venta'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Cliente">
              <input
                required
                value={form.cliente}
                onChange={update('cliente')}
                className={inputCls}
              />
            </Field>
            <Field label="Cédula">
              <input
                required
                value={form.cedula}
                onChange={update('cedula')}
                className={inputCls}
              />
            </Field>
            <Field label="Ejecutivo">
              <input
                required
                value={form.ejecutivo}
                onChange={update('ejecutivo')}
                className={inputCls}
              />
            </Field>
            <Field label="Sede">
              <input
                required
                value={form.sede}
                onChange={update('sede')}
                className={inputCls}
              />
            </Field>
            <Field label="Campaña">
              <input
                required
                value={form.campana}
                onChange={update('campana')}
                className={inputCls}
              />
            </Field>
            <Field label="Origen de venta">
              <input
                required
                value={form.origen}
                onChange={update('origen')}
                placeholder="Ej. Web, Referido, Llamada..."
                className={inputCls}
              />
            </Field>
            <Field label="Fecha de venta">
              <input
                type="date"
                required
                value={form.fechaVenta}
                onChange={update('fechaVenta')}
                className={inputCls}
              />
            </Field>
            <Field label="Monto">
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.monto}
                onChange={update('monto')}
                className={inputCls}
              />
            </Field>
            <Field label="Estado">
              <select
                value={form.estado}
                onChange={update('estado')}
                className={inputCls}
              >
                <option value="abierta">Abierta</option>
                <option value="ganada">Ganada</option>
                <option value="perdida">Perdida</option>
              </select>
            </Field>
          </div>

          <Field label="Observación">
            <textarea
              value={form.observacion}
              onChange={update('observacion')}
              rows={3}
              className={inputCls}
            />
          </Field>

          {error && (
            <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : initial ? 'Guardar cambios' : 'Crear venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm'

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-slate-600 mb-1">
        {label}
      </span>
      {children}
    </label>
  )
}
