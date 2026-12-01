import { useState, type FormEvent } from 'react'
import { useSandbox } from '../sandbox/context'
import { Chart, DataTable, Drawer, Field, Metrics, Page, Phone, Status, Tabs } from '../sandbox/shared'
import { group } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import type { Curriculum, EducationQuestion } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'
import InterventionPanel from '../interventions/InterventionPanel'

const educationCategories = ['Financial literacy', 'Budgeting', 'Savings', 'Responsible gambling', 'Responsible spending', 'Fraud awareness', 'Cybersecurity', 'Merchant awareness']
const languages = ['English', 'isiZulu', 'Sesotho', 'Afrikaans', 'isiXhosa']
function QuestionEditor({ question, close }: { question?: EducationQuestion; close: () => void }) {
  const { state, dispatch } = useSandbox()
  const [draft, setDraft] = useState<EducationQuestion>(question ?? { id: 'Q-' + crypto.randomUUID().slice(0, 8), title: '', options: ['', ''], correct: 0, explanation: '', category: 'Budgeting', difficulty: 'Introductory', language: 'English', active: true })
  const [choice, setChoice] = useState<number | null>(null)
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dispatch({ type: 'question', input: draft })) close()
  }
  const used = state.interventions.some((item) => item.question === draft.id && !item.completedAt)
  return <Drawer wide title={question ? 'Edit education question' : 'Create education question'} onClose={close}>
    <div className="sb-form-preview"><form className="space-y-4" onSubmit={save}>
      <Field label="Question"><textarea required className="settings-input" maxLength={240} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Category"><select className="settings-input" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{educationCategories.map((category) => <option key={category}>{category}</option>)}</select></Field>
        <Field label="Difficulty"><select className="settings-input" value={draft.difficulty} onChange={(event) => setDraft({ ...draft, difficulty: event.target.value })}><option>Introductory</option><option>Intermediate</option></select></Field>
        <Field label="Language"><select className="settings-input" value={draft.language} onChange={(event) => setDraft({ ...draft, language: event.target.value })}>{languages.map((language) => <option key={language}>{language}</option>)}</select></Field>
        <Field label="Question format"><select className="settings-input" value={draft.options.join('|') === 'True|False' ? 'Boolean' : 'Multiple choice'} onChange={(event) => setDraft({ ...draft, options: event.target.value === 'Boolean' ? ['True', 'False'] : ['', '', ''], correct: 0 })}><option>Multiple choice</option><option value="Boolean">True or false</option></select></Field>
      </div>
      {draft.language !== 'English' && <p className="sb-sandbox-note">Sample language configuration. Translation has not been reviewed; the preview retains authored content.</p>}
      {draft.options.map((option, index) => <Field key={index} label={'Option ' + (index + 1)}><input required className="settings-input" maxLength={160} value={option} onChange={(event) => setDraft({ ...draft, options: draft.options.map((entry, position) => index === position ? event.target.value : entry) })} /></Field>)}
      <Field label="Correct answer"><select className="settings-input" value={draft.correct} onChange={(event) => setDraft({ ...draft, correct: Number(event.target.value) })}>{draft.options.map((entry, index) => <option key={index} value={index}>{entry || 'Option ' + (index + 1)}</option>)}</select></Field>
      <Field label="Educational explanation"><textarea required className="settings-input" maxLength={500} value={draft.explanation} onChange={(event) => setDraft({ ...draft, explanation: event.target.value })} /></Field>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Active question</label>
      {used && <p className="text-xs opacity-70">Existing challenges reference this question. Editing affects the sandbox learning content.</p>}
      <button className="settings-button" type="submit">Save question</button>
    </form>
    <Phone channel="Learning"><p>{draft.title || 'Question preview'}</p>{draft.options.map((option, index) => <button key={index} type="button" className="sb-answer mt-2 w-full" onClick={() => setChoice(index)}>{option || 'Option ' + (index + 1)}</button>)}{choice !== null && <p role="status" className="mt-3 text-sm">{choice === draft.correct ? 'Correct. ' : 'Try again. '}{draft.explanation}</p>}</Phone></div>
  </Drawer>
}
function CurriculumEditor({ curriculum, close }: { curriculum?: Curriculum; close: () => void }) {
  const { state, dispatch } = useSandbox()
  const [selected, setSelected] = useState(curriculum?.questions ?? state.questions.filter((question) => question.active).map((question) => question.id))
  return <Drawer title={curriculum ? 'Edit curriculum' : 'Create curriculum'} onClose={close}><form className="space-y-4" onSubmit={(event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (dispatch({ type: 'curriculum', input: {
      id: curriculum?.id ?? 'CUR-' + crypto.randomUUID().slice(0, 8), name: String(form.get('name')), category: String(form.get('category')),
      status: String(form.get('status')) as Curriculum['status'], language: String(form.get('language')), policy: String(form.get('policy')), questions: selected,
    } })) close()
  }}>
    <Field label="Curriculum name"><input required className="settings-input" name="name" defaultValue={curriculum?.name} /></Field>
    <Field label="Category"><select className="settings-input" name="category" defaultValue={curriculum?.category}>{educationCategories.map((category) => <option key={category}>{category}</option>)}</select></Field>
    <Field label="Status"><select className="settings-input" name="status" defaultValue={curriculum?.status}>{['Draft', 'Published', 'Archived'].map((status) => <option key={status}>{status}</option>)}</select></Field>
    <Field label="Language"><select className="settings-input" name="language" defaultValue={curriculum?.language}>{languages.map((language) => <option key={language}>{language}</option>)}</select></Field>
    <Field label="Sandbox policy reference"><input className="settings-input" name="policy" defaultValue={curriculum?.policy ?? 'LB-SBX-01'} required /></Field>
    <fieldset className="space-y-2"><legend className="mb-2 text-sm">Included questions</legend>{state.questions.map((question) => <label key={question.id} className="flex items-start gap-2 text-sm"><input type="checkbox" checked={selected.includes(question.id)} onChange={(event) => setSelected(event.target.checked ? [...selected, question.id] : selected.filter((entry) => entry !== question.id))} />{question.title}</label>)}</fieldset>
    <button className="settings-button" type="submit">Save curriculum</button>
  </form></Drawer>
}
export default function EducationPage({ workspace }: { workspace: Workspace }) {
  const { state } = useSandbox()
  const tabs = ['Education overview', 'Curriculum', 'Question bank', 'Learning campaigns', 'Intervention challenges', 'Completion analytics']
  const { tab, setTab } = useTab(tabs)
  const [question, setQuestion] = useState<EducationQuestion | 'new' | null>(null)
  const [curriculum, setCurriculum] = useState<Curriculum | 'new' | null>(null)
  const [challenge, setChallenge] = useState('')
  const rows = state.interventions.filter((entry) => workspace === 'global' || entry.institution === workspace)
  const complete = rows.filter((entry) => entry.completedAt)
  const average = complete.length ? Math.round(complete.reduce((total, item) => total + (item.completedAt! - (item.startedAt ?? item.completedAt!)), 0) / complete.length / 1000) : 0
  return <Page title="Financial Education" description="Manage learning content, review sample language options and measure intervention engagement." prompt="Explain how educational intervention outcomes should be interpreted.">
    <Metrics items={[{ label: 'Learning challenges', value: rows.length }, { label: 'Completed', value: complete.length }, { label: 'Completion rate', value: (rows.length ? (complete.length / rows.length * 100).toFixed(1) : '0') + '%' }, { label: 'Average completion', value: average + 's' }]} />
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {['Education overview', 'Completion analytics'].includes(tab) && <div className="grid gap-4 xl:grid-cols-2"><Chart title="Learning outcomes" points={group(rows, (entry) => entry.completedAt ? 'Completed' : 'Pending')} /><Chart title="Channel engagement" points={group(complete, (entry) => entry.channel)} /><Chart title="Question completions" points={group(complete, (entry) => entry.question)} /><Chart title="Curriculum language configuration" points={group(state.curricula, (entry) => entry.language)} /></div>}
    {['Curriculum', 'Learning campaigns'].includes(tab) && <><button className="settings-button" type="button" onClick={() => setCurriculum('new')}>Create curriculum</button><DataTable title="Curriculum and learning campaigns" rows={state.curricula} onOpen={setCurriculum} columns={[{ label: 'Name', value: (item) => item.name }, { label: 'Category', value: (item) => item.category }, { label: 'Policy', value: (item) => item.policy }, { label: 'Language', value: (item) => item.language }, { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> }]} /></>}
    {tab === 'Question bank' && <><button className="settings-button" type="button" onClick={() => setQuestion('new')}>Create question</button><DataTable title="Question bank" rows={state.questions} onOpen={setQuestion} columns={[{ label: 'Question', value: (item) => item.title }, { label: 'Category', value: (item) => item.category }, { label: 'Language', value: (item) => item.language }, { label: 'Difficulty', value: (item) => item.difficulty }, { label: 'Status', value: (item) => item.active ? 'Active' : 'Inactive' }]} /></>}
    {tab === 'Intervention challenges' && <DataTable title="Intervention learning challenges" rows={rows} onOpen={(item) => setChallenge(item.id)} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Question', value: (item) => item.question }, { label: 'Channel', value: (item) => item.channel }, { label: 'Status', value: (item) => item.status }]} />}
    {question && <QuestionEditor question={question === 'new' ? undefined : question} close={() => setQuestion(null)} />}
    {curriculum && <CurriculumEditor curriculum={curriculum === 'new' ? undefined : curriculum} close={() => setCurriculum(null)} />}
    {challenge && <Drawer title="Learning challenge" onClose={() => setChallenge('')}><InterventionPanel id={challenge} /></Drawer>}
  </Page>
}
