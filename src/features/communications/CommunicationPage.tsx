import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { channels } from '../sandbox/engine'
import { AuditTimeline, Chart, DataTable, Drawer, Field, Metrics, Page, Phone, RecordFields, Status, Tabs } from '../sandbox/shared'
import { dateTime, group } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import type { Channel, MessageTemplate } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'

export default function CommunicationPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const tabs = ['Overview', 'Message history', 'Templates', 'Delivery analytics', 'USSD flows', 'Channel configuration']
  const { tab, setTab } = useTab(tabs)
  const [selected, setSelected] = useState('')
  const [template, setTemplate] = useState<MessageTemplate | 'new' | null>(null)
  const [channel, setChannel] = useState<Channel>('SMS')
  const [text, setText] = useState('Your sandbox learning challenge is ready.')
  const rows = state.messages.filter((entry) => workspace === 'global' || entry.institution === workspace)
  const message = state.messages.find((entry) => entry.id === selected)
  const delivered = rows.filter((entry) => entry.status === 'Delivered').length
  return <Page title="Communication Centre" description="Preview channel experiences and inspect fictional delivery events. No external messages are sent." prompt="Explain communication delivery monitoring and fallback handling.">
    <Metrics items={[{ label: 'Messages generated', value: rows.length }, { label: 'Simulated deliveries', value: delivered }, { label: 'Pending', value: rows.filter((entry) => entry.status === 'Queued').length }, { label: 'Failed', value: rows.filter((entry) => entry.status === 'Failed').length }, { label: 'Delivery rate', value: (rows.length ? (delivered / rows.length * 100).toFixed(1) : '0') + '%' }]} />
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {['Overview', 'Delivery analytics'].includes(tab) && <div className="grid gap-4 xl:grid-cols-2"><Chart title="Delivery outcomes" points={group(rows, (entry) => entry.status)} /><Chart title="Channel activity" points={group(rows, (entry) => entry.channel)} /></div>}
    {['Overview', 'Message history'].includes(tab) && <DataTable title="Message history" rows={rows} onOpen={(entry) => setSelected(entry.id)} columns={[{ label: 'Reference', value: (entry) => entry.id }, { label: 'Masked recipient', value: (entry) => entry.recipient }, { label: 'Channel', value: (entry) => entry.channel }, { label: 'Purpose', value: (entry) => entry.purpose }, { label: 'Related record', value: (entry) => entry.related }, { label: 'Created', value: (entry) => entry.at, render: (entry) => dateTime(entry.at) }, { label: 'Delivery', value: (entry) => entry.status, render: (entry) => <Status value={entry.status} /> }]} />}
    {tab === 'Templates' && <><button className="settings-button" type="button" onClick={() => { setChannel('SMS'); setText(''); setTemplate('new') }}>Create template</button><DataTable title="Communication templates" rows={state.templates} onOpen={(entry) => { setChannel(entry.channel); setText(entry.body); setTemplate(entry) }} columns={[{ label: 'Name', value: (entry) => entry.title }, { label: 'Channel', value: (entry) => entry.channel }, { label: 'Content', value: (entry) => entry.body }, { label: 'State', value: (entry) => entry.active ? 'Active' : 'Inactive' }]} /></>}
    {tab === 'USSD flows' && <section className="settings-card"><div className="grid gap-5 lg:grid-cols-2"><div><h3 className="mb-4 text-lg">Channel preview</h3><Field label="Channel"><select className="settings-input" value={channel} onChange={(event) => setChannel(event.target.value as Channel)}>{channels.map((entry) => <option key={entry}>{entry}</option>)}</select></Field><Field label="Preview content"><textarea className="settings-input mt-2" value={text} onChange={(event) => setText(event.target.value)} maxLength={500} /></Field><p className="mt-3 text-sm opacity-70">Use the intervention simulator for a complete interactive education flow.</p></div><Phone channel={channel}><p className="sb-message-bubble">{channel === 'USSD' ? '*134*000#\n1. Learning\n2. Support\n' : ''}{text}</p></Phone></div></section>}
    {tab === 'Channel configuration' && <div className="grid gap-4 sm:grid-cols-2">{[...channels, 'Push notifications'].map((entry) => <section key={entry} className="settings-card"><h3>{entry}</h3><Status value="Not configured" /><p className="mt-3 text-sm opacity-70">Provider provisioning, approved templates and server credentials are required.</p></section>)}</div>}
    {message && <Drawer title={message.id} onClose={() => setSelected('')}>
      <RecordFields fields={{ Recipient: message.recipient, Channel: message.channel, Purpose: message.purpose, Related: message.related, Created: dateTime(message.at), Status: message.status }} /><Phone channel={message.channel}><p className="sb-message-bubble">{message.body}</p></Phone>
      <div className="flex flex-wrap gap-2"><button type="button" className="settings-button" disabled={message.status === 'Delivered'} onClick={() => dispatch({ type: 'delivery', id: message.id, status: 'Delivered' })}>Simulate delivery</button><button type="button" className="settings-button secondary" disabled={message.status === 'Failed'} onClick={() => dispatch({ type: 'delivery', id: message.id, status: 'Failed' })}>Simulate failure</button></div><AuditTimeline resource={message.id} />
    </Drawer>}
    {template && <Drawer title="Message template editor" onClose={() => setTemplate(null)}><form className="space-y-4" onSubmit={(event) => {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      if (dispatch({ type: 'template', input: { id: template === 'new' ? 'TPL-' + crypto.randomUUID().slice(0, 8) : template.id, title: String(form.get('title')), channel: channel, body: text, active: true } })) setTemplate(null)
    }}>
      <Field label="Template name"><input className="settings-input" name="title" required defaultValue={template === 'new' ? '' : template.title} /></Field>
      <Field label="Delivery channel"><select className="settings-input" value={channel} onChange={(event) => setChannel(event.target.value as Channel)}>{channels.map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
      <Field label="Message content"><textarea className="settings-input" required value={text} onChange={(event) => setText(event.target.value)} maxLength={500} /></Field>
      <Phone channel={channel}><p className="sb-message-bubble">{text}</p></Phone><button className="settings-button" type="submit">Save template</button>
    </form></Drawer>}
  </Page>
}
