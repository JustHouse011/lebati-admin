import { Search, X, ArrowUpRight } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { navigationGroups } from './navigation'

export default function RouteSearch() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const id = useId()
  const show = () => { dialog.current?.showModal(); input.current?.focus() }
  const close = () => { dialog.current?.close(); trigger.current?.focus(); setQuery('') }
  useEffect(() => {
    const listener = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key === 'k') { event.preventDefault(); dialog.current?.showModal(); input.current?.focus() } }
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [])
  const matches = navigationGroups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.name }))).filter((item) => (item.label + item.group).toLowerCase().includes(query.trim().toLowerCase()))
  return <><button ref={trigger} type="button" className="sb-search-trigger" aria-label="Find a page" aria-haspopup="dialog" onClick={show}><Search size={17} /><span>Find a page</span><kbd>⌘ / Ctrl K</kbd></button>
    <dialog ref={dialog} className="sb-search-dialog settings-card" aria-labelledby={id} onCancel={(event) => { event.preventDefault(); close() }}>
      <div className="flex items-center justify-between gap-3"><h2 id={id} className="text-lg">Find your workspace</h2><button className="settings-button secondary !p-2" aria-label="Close page search" onClick={close}><X size={18} /></button></div>
      <label className="grid gap-2 my-4 text-sm">Search pages<input ref={input} className="settings-input" type="search" placeholder="Transactions, education, merchants…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <p className="mb-2 text-xs opacity-70" role="status">{matches.length} pages · Navigation search only</p><ul className="sb-search-results">{matches.map((item) => <li key={item.path}><Link to={item.path} onClick={close}><item.icon size={17} /><span>{item.label}<small>{item.group}</small></span><ArrowUpRight size={14} /></Link></li>)}</ul>{!matches.length && <p className="sb-empty">No pages match. Try a different name.</p>}
    </dialog></>
}
