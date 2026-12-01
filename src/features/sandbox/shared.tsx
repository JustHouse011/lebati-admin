import { ArrowDownUp, ArrowUpRight, Bot, Download, Search, X } from 'lucide-react'
import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AssistantContext } from '../assistant/assistantContext'
import { downloadCsv } from '../dashboard/workspaceRecords'
import { categories, provinces, type Transaction } from './types'
import { useSandbox } from './context'
import { count, dateTime, money, readable } from './selectors'

export function Tabs({ items, value, onChange, label = 'Page views' }: { items: readonly string[]; value: string; onChange: (tab: string) => void; label?: string }) {
  return <nav aria-label={label} className="sb-tabs">{items.map((tab) => <button key={tab} type="button" aria-current={value === tab ? 'page' : undefined} onClick={() => onChange(tab)}>{tab}</button>)}</nav>
}
export function Page({ title, description, children, actions, prompt }: { title: string; description: string; children: ReactNode; actions?: ReactNode; prompt?: string }) {
  const { error, clearError } = useSandbox()
  const openAI = useContext(AssistantContext)
  return <section className="sandbox-area space-y-5">
    <header className="sb-page-heading">
      <div><p className="sb-eyebrow">Financial intelligence</p><h2>{title}</h2><p className="sb-description">{description}</p></div>
      <div className="flex flex-wrap items-center gap-2">{actions}{prompt && <button type="button" className="settings-button secondary" onClick={() => openAI(prompt + ' Explain only the server-authorised fictional dataset. The new frontend sandbox is separate from server analytics.')}><Bot size={16} aria-hidden="true" /> Ask Lebati AI</button>}</div>
    </header>
    <p className="sb-sandbox-note"><span aria-hidden="true" /> Sandbox · Fictional records and browser-only actions. No live funds, messages or institutional connections.</p>
    {error && <div role="alert" className="sb-error flex items-start justify-between gap-3"><span>{error}</span><button type="button" onClick={clearError} aria-label="Dismiss sandbox error"><X size={17} /></button></div>}
    {children}
  </section>
}
export function Metrics({ items }: { items: { label: string; value: string | number; note?: string; href?: string }[] }) {
  return <dl className="sb-metrics">{items.map((item) => {
    const content = <><dt>{item.label}</dt><dd>{typeof item.value === 'number' ? count(item.value) : item.value}</dd>{item.note && <p>{item.note}</p>}{item.href && <ArrowUpRight className="sb-metric-arrow" size={15} aria-hidden="true" />}</>
    return <div key={item.label} className="sb-metric">{item.href ? <Link to={item.href}>{content}</Link> : content}</div>
  })}</dl>
}
export function Status({ value }: { value: string }) {
  const positive = ['verified', 'completed', 'approved', 'delivered', 'eligible', 'active', 'published', 'resolved', 'issued', 'education_completed', 'release_eligible', 'retry_eligible']
  const tone = positive.includes(value.toLowerCase()) ? 'positive' : /fail|reject|expired|locked|escalat|declined|suspended/i.test(value) ? 'negative' : 'neutral'
  return <span className={'sb-status ' + tone}>{readable(value)}</span>
}
export function Drawer({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} className="workspace-drawer settings-card sandbox-area" aria-labelledby={headingId} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4"><h2 id={headingId} className="text-2xl">{title}</h2><button className="settings-button secondary !p-2" aria-label="Close details" type="button" onClick={onClose}><X size={18} /></button></div>
    <div className="space-y-5">{children}</div>
  </dialog>
}
export function Confirm({ title, children, onConfirm, onCancel }: { title: string; children: ReactNode; onConfirm: () => void; onCancel: () => void }) {
  return <Drawer title={title} onClose={onCancel}><div className="text-sm leading-6">{children}</div><div className="flex gap-3"><button type="button" className="settings-button" onClick={onConfirm}>Confirm</button><button type="button" className="settings-button secondary" onClick={onCancel}>Cancel</button></div></Drawer>
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm"><span>{label}</span>{children}</label>
}
export function RecordFields({ fields }: { fields: Record<string, string | number> }) {
  return <dl className="grid gap-4 sm:grid-cols-2">{Object.entries(fields).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs opacity-65">{label}</dt><dd className="mt-1 break-words text-sm">{value === '' ? 'Not recorded' : value}</dd></div>)}</dl>
}
export function AuditTimeline({ resource }: { resource: string }) {
  const { state } = useSandbox()
  const events = state.audit.filter((event) => event.resource === resource).toReversed()
  return <section><h3 className="mb-3 text-base">Event timeline</h3>{events.length ? <ol className="sb-timeline">{events.map((event) => <li key={event.id}><p>{event.action}</p><p className="mt-1 text-xs opacity-65">{dateTime(event.at)} · {event.actor}</p><p className="text-xs">{event.before && readable(event.before) + ' → '}{readable(event.after)}</p></li>)}</ol> : <p className="text-sm opacity-65">Baseline record. No additional actions recorded.</p>}</section>
}
export type Column<T> = { label: string; value: (row: T) => string | number; render?: (row: T) => ReactNode }
export function DataTable<T extends { id: string }>({ title, rows, columns, onOpen, filename = 'sandbox-records', exportable = true }: {
  title: string; rows: T[]; columns: Column<NoInfer<T>>[]; onOpen?: (row: NoInfer<T>) => void; filename?: string; exportable?: boolean
}) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ index: 0, ascending: true })
  const [page, setPage] = useState(0)
  const filtered = rows.filter((row) => columns.some((column) => String(column.value(row)).toLowerCase().includes(search.trim().toLowerCase())))
    .sort((a, b) => {
      const left = columns[sort.index].value(a), right = columns[sort.index].value(b)
      const compare = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), 'en-ZA', { numeric: true })
      return compare * (sort.ascending ? 1 : -1)
    })
  const activePage = Math.min(page, Math.max(0, Math.ceil(filtered.length / 12) - 1))
  return <section className="settings-card min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg">{title}</h3><div className="flex flex-wrap items-center gap-2">
      <label className="relative"><span className="sr-only">Search {title.toLowerCase()}</span><Search size={15} className="pointer-events-none absolute left-3 top-3.5 opacity-60" /><input type="search" className="settings-input w-52 max-w-full pl-9 text-sm" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0) }} /></label>
      {exportable && <button type="button" className="settings-button secondary" aria-label={'Export ' + title.toLowerCase()} onClick={() => downloadCsv(filename, [columns.map((column) => column.label), ...filtered.map((row) => columns.map((column) => column.value(row)))])}><Download size={16} aria-hidden="true" /> CSV</button>}
    </div></div>
    <p className="my-3 text-xs opacity-65" aria-live="polite">{count(filtered.length)} records</p>
    {filtered.length ? <div className="overflow-x-auto"><table className="sb-table"><caption className="sr-only">{title}</caption><thead><tr>
      {columns.map((column, index) => <th key={column.label} scope="col" aria-sort={index === sort.index ? sort.ascending ? 'ascending' : 'descending' : undefined}>
        <button type="button" className="inline-flex items-center gap-1 text-left" onClick={() => setSort({ index, ascending: index === sort.index ? !sort.ascending : true })}>{column.label}<ArrowDownUp size={12} aria-hidden="true" /></button>
      </th>)}
    </tr></thead><tbody>{filtered.slice(activePage * 12, activePage * 12 + 12).map((row) => <tr key={row.id}>{columns.map((column, index) => <td key={column.label}>
      {index === 0 && onOpen ? <button type="button" className="sb-table-link" onClick={() => onOpen(row)}>{column.render?.(row) ?? column.value(row)}<ArrowUpRight size={13} aria-hidden="true" /></button> : column.render?.(row) ?? column.value(row)}
    </td>)}</tr>)}</tbody></table></div> : <div className="sb-empty"><Search size={24} aria-hidden="true" /><p>No records match this view.</p><button type="button" className="underline text-sm" onClick={() => setSearch('')}>Clear search</button></div>}
    {filtered.length > 12 && <div className="mt-4 flex items-center justify-between gap-2 text-xs"><button type="button" className="settings-button secondary" disabled={activePage === 0} onClick={() => setPage(activePage - 1)}>Previous</button><span>{activePage * 12 + 1}–{Math.min(filtered.length, activePage * 12 + 12)} of {filtered.length}</span><button type="button" className="settings-button secondary" disabled={activePage * 12 + 12 >= filtered.length} onClick={() => setPage(activePage + 1)}>Next</button></div>}
  </section>
}
export function Chart({ title, points, moneyValues = false }: { title: string; points: { name: string; value: number }[]; moneyValues?: boolean }) {
  return <section className="settings-card min-w-0"><h3 className="mb-4 text-lg">{title}</h3>{points.some((point) => point.value) ? <>
    <div className="h-56 min-w-0"><ResponsiveContainer width="100%" height="100%" minWidth={0}><BarChart data={points} margin={{ left: -15, right: 12 }}>
      <CartesianGrid vertical={false} stroke="#94a3b8" strokeOpacity={0.2} /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} tickFormatter={(value) => Intl.NumberFormat('en-ZA', { notation: 'compact' }).format(value)} />
      <Tooltip formatter={(value) => moneyValues ? money(Number(value)) : count(Number(value))} contentStyle={{ background: '#102235', color: 'white', borderRadius: 12 }} itemStyle={{ color: 'white' }} />
      <Bar dataKey="value" name={moneyValues ? 'ZAR' : 'Count'} fill="#244aca" radius={[5, 5, 0, 0]} />
    </BarChart></ResponsiveContainer></div><details className="mt-3 text-xs"><summary className="cursor-pointer">View chart data</summary><ul className="mt-2 space-y-1">{points.map((point) => <li key={point.name}>{point.name} · {moneyValues ? money(point.value) : count(point.value)}</li>)}</ul></details>
  </> : <p className="sb-empty">No activity matches these filters.</p>}</section>
}
export function Phone({ channel, children }: { channel: string; children: ReactNode }) {
  return <section className="sb-phone" aria-label={channel + ' mobile preview'}><div className="sb-phone-top"><span />{channel} preview</div><div className="sb-phone-content"><p className="mb-4 text-xs opacity-65">Sandbox interaction · no message is sent</p>{children}</div></section>
}
export function SandboxFilters({ workspace, forcedCategory, forcedInstitution }: { workspace: string; forcedCategory?: Transaction['category']; forcedInstitution?: Transaction['institution'] }) {
  const [params, setParams] = useSearchParams()
  const set = (key: string, value: string) => { const copy = new URLSearchParams(params); if (value) copy.set(key, value); else copy.delete(key); setParams(copy, { replace: true }) }
  return <section className="sb-filterbar" aria-label="Reporting filters">
    {!forcedInstitution && workspace === 'global' && <Field label="Institution"><select aria-label="Institution" className="settings-input" value={params.get('institution') ?? ''} onChange={(event) => set('institution', event.target.value)}><option value="">All institutions</option><option value="nsfas">NSFAS</option><option value="sassa">SASSA</option></select></Field>}
    <Field label="From"><input type="date" className="settings-input" value={params.get('from') ?? ''} onChange={(event) => set('from', event.target.value)} /></Field>
    <Field label="To"><input type="date" className="settings-input" min={params.get('from') || undefined} value={params.get('to') ?? ''} onChange={(event) => set('to', event.target.value)} /></Field>
    <Field label="Province"><select aria-label="Province" className="settings-input" value={params.get('province') ?? ''} onChange={(event) => set('province', event.target.value)}><option value="">All provinces</option>{provinces.map((province) => <option key={province}>{province}</option>)}</select></Field>
    {!forcedCategory && <Field label="Category"><select aria-label="Category" className="settings-input" value={params.get('category') ?? ''} onChange={(event) => set('category', event.target.value)}><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></Field>}
    <button type="button" className="settings-button secondary" onClick={() => { const next = new URLSearchParams(); if (params.get('tab')) next.set('tab', params.get('tab')!); setParams(next) }}>Reset filters</button>
  </section>
}
