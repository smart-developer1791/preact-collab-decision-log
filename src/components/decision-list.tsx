import { CheckCircle2, CircleDot, Search, UserRound } from 'lucide-preact'
import { formatDistanceToNowStrict } from 'date-fns'
import type { Decision, DecisionFilter } from '../domain/decisions'

const filterLabels: Record<DecisionFilter, string> = {
  all: 'All',
  proposed: 'Proposed',
  accepted: 'Accepted',
  rejected: 'Rejected',
  superseded: 'Superseded',
  mine: 'Mine',
}

export function DecisionList({
  items,
  selectedId,
  query,
  filter,
  onQuery,
  onFilter,
  onSelect,
}: {
  items: Decision[]
  selectedId: string
  query: string
  filter: DecisionFilter
  onQuery: (value: string) => void
  onFilter: (value: DecisionFilter) => void
  onSelect: (id: string) => void
}) {
  const normalizedQuery = query.trim().toLowerCase()
  const filtered = items.filter(
    item =>
      (filter === 'all' ||
        item.status === filter ||
        (filter === 'mine' && item.owner === 'Alex Morgan')) &&
      [item.title, item.owner, item.team, ...item.tags].some(value =>
        value.toLowerCase().includes(normalizedQuery),
      ),
  )

  return (
    <aside class="min-w-0 border-b border-[#d6dee2] bg-[#f8fafb] lg:border-r lg:border-b-0">
      <div class="px-4 pt-5 sm:px-5">
        <span class="text-xs font-bold uppercase text-[#66737a]">Knowledge base</span>
        <div class="mt-1 flex items-baseline justify-between gap-3">
          <h2 class="text-lg font-bold">Decision records</h2>
          <span class="text-xs text-[#66737a]">{filtered.length} shown</span>
        </div>
      </div>

      <div class="px-4 pt-4 sm:px-5">
        <label class="relative block">
          <span class="sr-only">Search decisions</span>
          <Search
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#718087]"
            size={17}
            aria-hidden="true"
          />
          <input
            class="h-11 w-full rounded-md border border-[#cbd5da] bg-white pr-11 pl-10 text-sm placeholder:text-[#7a868d] focus:border-[#2f6f8b] focus:outline-none"
            value={query}
            onInput={event => onQuery(event.currentTarget.value)}
            placeholder="Search decisions"
            type="search"
          />
          <span class="absolute top-1/2 right-3 -translate-y-1/2 rounded bg-[#e8edef] px-1.5 py-0.5 text-xs font-semibold text-[#5c6970]">
            {filtered.length}
          </span>
        </label>
      </div>

      <div class="mx-4 mt-3 grid grid-cols-2 gap-1 rounded-md bg-[#e9eef0] p-1 sm:mx-5 sm:grid-cols-4 lg:grid-cols-2">
        {(['all', 'proposed', 'accepted', 'mine'] as const).map(value => (
          <button
            class={`min-h-9 rounded px-2 text-xs font-semibold transition-colors ${
              filter === value
                ? 'bg-white text-[#2f6f8b] shadow-sm'
                : 'text-[#5f6d75] hover:bg-white/60'
            }`}
            type="button"
            aria-pressed={filter === value}
            onClick={() => onFilter(value)}
            key={value}
          >
            {filterLabels[value]}
          </button>
        ))}
      </div>

      <div class="mt-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:px-5 lg:grid lg:max-h-[calc(100vh-242px)] lg:gap-0 lg:overflow-y-auto lg:px-0 lg:pb-0">
        {filtered.map(item => {
          const active = selectedId === item.id
          return (
            <button
              class={`min-w-[280px] border rounded-md p-4 text-left transition-colors lg:min-w-0 lg:rounded-none lg:border-x-0 lg:border-t-0 ${
                active
                  ? 'border-[#8db2c1] bg-[#edf5f7] shadow-[inset_3px_0_#2f6f8b]'
                  : 'border-[#d8e0e3] bg-white hover:bg-[#f3f7f8]'
              }`}
              type="button"
              onClick={() => onSelect(item.id)}
              key={item.id}
            >
              <span class="flex items-center gap-2">
                <span class={item.status === 'accepted' ? 'text-[#176d4f]' : 'text-[#a06817]'}>
                  {item.status === 'accepted' ? (
                    <CheckCircle2 size={16} aria-hidden="true" />
                  ) : (
                    <CircleDot size={16} aria-hidden="true" />
                  )}
                </span>
                <strong class="font-mono text-xs text-[#2f6f8b]">
                  ADR-{String(item.number).padStart(3, '0')}
                </strong>
                <time class="ml-auto text-xs text-[#56636a]">
                  {formatDistanceToNowStrict(new Date(item.updatedAt), { addSuffix: true })}
                </time>
              </span>
              <h3 class="mt-3 line-clamp-2 text-sm leading-5 font-bold text-[#202a30]">
                {item.title}
              </h3>
              <p class="mt-2 flex items-center gap-1.5 text-xs text-[#627078]">
                <UserRound size={14} aria-hidden="true" />
                {item.owner} · {item.team}
              </p>
              <span class="mt-3 flex flex-wrap gap-1.5">
                {item.tags.slice(0, 2).map(tag => (
                  <span
                    class="rounded bg-[#e8edef] px-2 py-1 text-[11px] font-semibold text-[#56636a]"
                    key={tag}
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
