import { useSignal } from '@preact/signals'
import {
  BookOpen,
  CheckCircle2,
  Clock3,
  MessageCircleWarning,
  Plus,
  RotateCcw,
  Scale,
  X,
} from 'lucide-preact'
import { useEffect, useState } from 'preact/hooks'
import { DecisionDetail } from './components/decision-detail'
import { DecisionList } from './components/decision-list'
import {
  decisionSummary,
  type Decision,
  type DecisionFilter,
  type DecisionStatus,
} from './domain/decisions'
import {
  addComment,
  castVote,
  createDecision,
  listDecisions,
  resetDecisions,
  setDecisionStatus,
} from './services/decision-store'

export function App() {
  const query = useSignal('')
  const filter = useSignal<DecisionFilter>('all')
  const [items, setItems] = useState<Decision[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [busy, setBusy] = useState(false)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    void listDecisions().then(values => {
      setItems(values)
      setSelectedId(values[0]?.id ?? '')
    })
  }, [])

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2400)
  }

  async function mutate(action: () => Promise<Decision[]>, message: string) {
    setBusy(true)
    try {
      const values = await action()
      setItems(values)
      notify(message)
      return true
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : 'Something went wrong.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const selected = items.find(item => item.id === selectedId)
  const summary = decisionSummary(items)

  return (
    <div class="min-h-screen overflow-x-hidden bg-[#edf1f3] text-sm text-[#202a30]">
      <header class="border-b border-white/10 bg-[#1b3541] text-white">
        <div class="mx-auto flex min-h-16 max-w-[1700px] items-center gap-4 px-4 sm:px-6">
          <div class="flex min-w-0 items-center gap-3">
            <span class="grid size-10 shrink-0 place-items-center rounded-md bg-[#367f98]">
              <Scale size={21} aria-hidden="true" />
            </span>
            <div class="min-w-0">
              <strong class="block truncate text-base">Ledger</strong>
              <span class="block truncate text-xs text-[#b9c9d0]">Decision intelligence</span>
            </div>
          </div>

          <span class="hidden border-l border-white/15 pl-4 text-sm font-semibold text-[#d9e4e8] sm:block">
            Decisions
          </span>

          <div class="ml-auto flex items-center gap-2">
            <button
              class="grid size-10 place-items-center rounded-md border border-[#4d646f] text-[#d7e2e6] transition-colors hover:bg-white/5 disabled:opacity-50"
              type="button"
              title="Reset sample"
              aria-label="Reset sample"
              onClick={() => void mutate(resetDecisions, 'Sample decisions restored')}
              disabled={busy}
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
            <span
              class="grid size-10 place-items-center rounded-full bg-[#e2b969] text-xs font-bold text-[#493713]"
              title="Alex Morgan"
            >
              AM
            </span>
            <button
              class="flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#367f98] px-3 text-sm font-bold text-white transition-colors hover:bg-[#2d6d83] sm:px-4"
              type="button"
              onClick={() => setModal(true)}
            >
              <Plus size={17} aria-hidden="true" />
              <span class="hidden sm:inline">New decision</span>
              <span class="sr-only sm:hidden">New decision</span>
            </button>
          </div>
        </div>
      </header>

      <section class="border-b border-[#d6dee2] bg-white" aria-label="Decision log summary">
        <div class="mx-auto grid max-w-[1700px] grid-cols-2 gap-px bg-[#dce3e6] sm:grid-cols-4 lg:grid-cols-[repeat(4,180px)_1fr]">
          <SummaryItem icon={BookOpen} value={items.length} label="Total records" />
          <SummaryItem icon={Clock3} value={summary.proposed} label="Proposed" />
          <SummaryItem icon={CheckCircle2} value={summary.accepted} label="Accepted" />
          <SummaryItem
            icon={MessageCircleWarning}
            value={summary.concerns}
            label="Open concerns"
            warning={summary.concerns > 0}
          />
          <p class="col-span-2 flex min-h-14 items-center bg-white px-4 text-xs text-[#5f6d75] sm:col-span-4 lg:col-span-1 lg:justify-end lg:px-6">
            {summary.reviewDue} reviews due in the next 3 days
          </p>
        </div>
      </section>

      <div class="mx-auto grid max-w-[1700px] bg-white lg:grid-cols-[340px_minmax(0,1fr)] lg:border-x lg:border-[#d6dee2]">
        <DecisionList
          items={items}
          selectedId={selectedId}
          query={query.value}
          filter={filter.value}
          onQuery={value => (query.value = value)}
          onFilter={value => (filter.value = value)}
          onSelect={setSelectedId}
        />
        {selected ? (
          <DecisionDetail
            item={selected}
            busy={busy}
            onStatus={(status: DecisionStatus) =>
              void mutate(() => setDecisionStatus(selected.id, status), 'Decision status updated')
            }
            onVote={vote =>
              void mutate(() => castVote(selected.id, vote), 'Your review was recorded')
            }
            onComment={text => mutate(() => addComment(selected.id, text), 'Comment added')}
          />
        ) : (
          <main class="grid min-h-[520px] place-content-center justify-items-center gap-3 text-[#2f6f8b]">
            <BookOpen size={30} aria-hidden="true" />
            <strong class="text-sm text-[#202a30]">Preparing decision records...</strong>
          </main>
        )}
      </div>

      {modal && (
        <NewDecisionModal
          busy={busy}
          onClose={() => setModal(false)}
          onCreate={async (title, scope, context) => {
            const ok = await mutate(
              () => createDecision(title, scope, context),
              'Decision proposal created',
            )
            if (ok) {
              const values = await listDecisions()
              setSelectedId(values[0].id)
              setModal(false)
            }
          }}
        />
      )}

      {toast && (
        <div
          class="fixed inset-x-4 bottom-4 z-50 rounded-md bg-[#274b5b] px-4 py-3 text-sm font-semibold text-white shadow-xl sm:right-5 sm:left-auto sm:max-w-sm"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  )
}

function SummaryItem({
  icon: Icon,
  value,
  label,
  warning = false,
}: {
  icon: typeof BookOpen
  value: number
  label: string
  warning?: boolean
}) {
  return (
    <div class="flex min-h-16 items-center gap-3 bg-white px-4">
      <Icon class={warning ? 'text-[#a06817]' : 'text-[#2f6f8b]'} size={19} aria-hidden="true" />
      <span class="flex flex-col text-xs text-[#65727a]">
        <strong class={`text-lg leading-5 ${warning ? 'text-[#a06817]' : 'text-[#202a30]'}`}>
          {value}
        </strong>
        {label}
      </span>
    </div>
  )
}

function NewDecisionModal({
  busy,
  onClose,
  onCreate,
}: {
  busy: boolean
  onClose: () => void
  onCreate: (title: string, scope: Decision['scope'], context: string) => Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [scope, setScope] = useState<Decision['scope']>('Engineering')
  const [context, setContext] = useState('')

  return (
    <div
      class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#152229]/70 p-4"
      role="presentation"
      onMouseDown={event => {
        if (event.currentTarget === event.target) onClose()
      }}
    >
      <form
        class="grid w-full max-w-lg gap-4 rounded-md bg-white p-5 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-decision-title"
        onSubmit={event => {
          event.preventDefault()
          void onCreate(title, scope, context)
        }}
      >
        <header class="flex items-start justify-between gap-4">
          <div>
            <span class="text-xs font-bold uppercase text-[#626f76]">New proposal</span>
            <h2 class="mt-1 text-xl font-bold" id="new-decision-title">
              Record a decision
            </h2>
          </div>
          <button
            class="grid size-10 place-items-center rounded-md border border-[#d3dce0] text-[#64727a] hover:bg-[#f2f5f6]"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <label class="grid gap-2 text-xs font-bold uppercase text-[#626f76]">
          Decision title
          <input
            class="h-11 rounded-md border border-[#cbd5da] px-3 text-sm font-normal normal-case text-[#202a30] focus:border-[#2f6f8b] focus:outline-none"
            value={title}
            onInput={event => setTitle(event.currentTarget.value)}
            placeholder="Use a durable, outcome-focused title"
            autoFocus
          />
        </label>
        <label class="grid gap-2 text-xs font-bold uppercase text-[#626f76]">
          Scope
          <select
            class="h-11 rounded-md border border-[#cbd5da] bg-white px-3 text-sm font-normal normal-case text-[#202a30] focus:border-[#2f6f8b] focus:outline-none"
            value={scope}
            onChange={event => setScope(event.currentTarget.value as Decision['scope'])}
          >
            <option>Engineering</option>
            <option>Product</option>
            <option>Operations</option>
          </select>
        </label>
        <label class="grid gap-2 text-xs font-bold uppercase text-[#626f76]">
          Context
          <textarea
            class="w-full resize-y rounded-md border border-[#cbd5da] p-3 text-sm leading-6 font-normal normal-case text-[#202a30] focus:border-[#2f6f8b] focus:outline-none"
            rows={6}
            value={context}
            onInput={event => setContext(event.currentTarget.value)}
            placeholder="What problem, constraint, or opportunity requires a decision?"
          />
        </label>
        <footer class="flex justify-end gap-2">
          <button
            class="min-h-10 rounded-md border border-[#cbd5da] bg-white px-4 text-sm font-semibold text-[#5f6d75] hover:bg-[#f4f6f7]"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            class="flex min-h-10 items-center gap-2 rounded-md bg-[#2f6f8b] px-4 text-sm font-bold text-white hover:bg-[#275f77] disabled:opacity-55"
            disabled={busy}
          >
            <Plus size={16} aria-hidden="true" />
            Create proposal
          </button>
        </footer>
      </form>
    </div>
  )
}
