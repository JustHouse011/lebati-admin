import type { SandboxState, Transaction } from './types'

export const money = (amount: number) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(amount)
export const count = (amount: number) => new Intl.NumberFormat('en-ZA').format(amount)
export const dateTime = (value: string | number) => new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' }).format(new Date(value))
export const readable = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
export const sum = (values: Transaction[]) => values.reduce((total, entry) => total + entry.amount, 0)
export const route = (page: string) => page === 'overview' ? '/dashboard' : '/dashboard/' + page
export function group<T>(rows: T[], key: (row: T) => string, value: (row: T) => number = () => 1) {
  const groups = new Map<string, number>()
  rows.forEach((row) => groups.set(key(row), (groups.get(key(row)) ?? 0) + value(row)))
  return [...groups].map(([name, value]) => ({ name, value }))
}
export function filterTransactions(state: SandboxState, workspace: string, params: URLSearchParams, category?: Transaction['category'], institution?: Transaction['institution']) {
  const allowedInstitution = institution ?? (workspace !== 'global' ? workspace : params.get('institution'))
  return state.transactions.filter((transaction) =>
    (!allowedInstitution || transaction.institution === allowedInstitution) &&
    (!(category ?? params.get('category')) || transaction.category === (category ?? params.get('category'))) &&
    (!params.get('province') || transaction.province === params.get('province')) &&
    (!params.get('from') || transaction.at.slice(0, 10) >= params.get('from')!) &&
    (!params.get('to') || transaction.at.slice(0, 10) <= params.get('to')!))
}
