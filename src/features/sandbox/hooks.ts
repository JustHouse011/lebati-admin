import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
  return now
}
export function useTab(tabs: readonly string[]) {
  const [params, setParams] = useSearchParams()
  const tab = tabs.includes(params.get('tab') ?? '') ? params.get('tab')! : tabs[0]
  const setTab = (next: string) => { const copy = new URLSearchParams(params); copy.set('tab', next); setParams(copy, { replace: true }) }
  return { tab, setTab }
}
