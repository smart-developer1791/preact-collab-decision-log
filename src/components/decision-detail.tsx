import {
  CalendarClock,
  Check,
  ChevronRight,
  Link2,
  MessageSquare,
  Scale,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from 'lucide-preact'
import { format } from 'date-fns'
import { useEffect, useState } from 'preact/hooks'
import type { Decision, DecisionStatus } from '../domain/decisions'
import { MarkdownContent } from './markdown-content'

const statusStyles: Record<DecisionStatus, string> = {
  proposed: 'bg-[#fff1d6] text-[#855b13]',
  accepted: 'bg-[#e2f0e9] text-[#176d4f]',
  rejected: 'bg-[#f9e5e3] text-[#a43d43]',
  superseded: 'bg-[#e9edef] text-[#59666d]',
}

export function DecisionDetail({
  item,
  busy,
  onStatus,
  onVote,
  onComment,
}: {
  item: Decision
  busy: boolean
  onStatus: (status: DecisionStatus) => void
  onVote: (vote: 'support' | 'concern' | 'abstain') => void
  onComment: (text: string) => Promise<boolean>
}) {
  const [comment, setComment] = useState('')
  const yourVote = item.votes.find(vote => vote.id === 'you')?.vote

  useEffect(() => setComment(''), [item.id])

  return (
    <main class="min-w-0 bg-white">
      <header class="flex flex-col gap-5 border-b border-[#d6dee2] px-4 py-6 sm:px-7 lg:flex-row lg:items-start">
        <div class="min-w-0 flex-1">
          <span class="font-mono text-xs font-semibold text-[#2f6f8b]">
            ADR-{String(item.number).padStart(3, '0')} · {item.scope}
          </span>
          <h1 class="mt-2 max-w-4xl text-2xl leading-tight font-bold sm:text-[28px]">
            {item.title}
          </h1>
          <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5f6d75]">
            <span class={`rounded px-2 py-1 font-bold capitalize ${statusStyles[item.status]}`}>
              {item.status}
            </span>
            <span class="flex items-center gap-1.5">
              <UserRound size={15} aria-hidden="true" />
              {item.owner}
            </span>
            <span class="flex items-center gap-1.5">
              <CalendarClock size={15} aria-hidden="true" />
              Review by {format(new Date(item.reviewBy), 'MMM d')}
            </span>
          </div>
        </div>
        <label class="grid w-full gap-2 text-xs font-bold uppercase text-[#66737a] lg:w-48">
          Status
          <select
            class="h-11 rounded-md border border-[#cbd5da] bg-white px-3 text-sm font-semibold normal-case text-[#202a30] focus:border-[#2f6f8b] focus:outline-none disabled:opacity-55"
            value={item.status}
            onChange={event => onStatus(event.currentTarget.value as DecisionStatus)}
            disabled={busy}
          >
            <option value="proposed">Proposed</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="superseded">Superseded</option>
          </select>
        </label>
      </header>

      <nav
        class="flex overflow-x-auto border-b border-[#d6dee2] px-4 sm:px-7"
        aria-label="Decision sections"
      >
        {['context', 'decision', 'consequences', 'alternatives'].map(section => (
          <a
            class="min-h-12 shrink-0 border-b-2 border-transparent px-3 py-3 text-xs font-semibold capitalize text-[#5f6d75] hover:border-[#2f6f8b] hover:text-[#2f6f8b]"
            href={`#${section}`}
            key={section}
          >
            {section}
          </a>
        ))}
      </nav>

      <article class="mx-auto grid max-w-5xl gap-0 px-4 sm:px-7">
        <RecordSection number="01" title="Context" id="context">
          <p>{item.context}</p>
        </RecordSection>
        <RecordSection number="02" title="Decision" id="decision">
          <p>{item.decision}</p>
        </RecordSection>
        <RecordSection number="03" title="Consequences" id="consequences">
          <MarkdownContent content={item.consequences} />
        </RecordSection>
        <RecordSection number="04" title="Alternatives considered" id="alternatives">
          <div class="grid gap-3 sm:grid-cols-2">
            {item.alternatives.map(alternative => (
              <article
                class="rounded-md border border-[#d8e0e3] bg-[#f8fafb] p-4"
                key={alternative.title}
              >
                <strong class="text-sm text-[#202a30]">{alternative.title}</strong>
                <p class="mt-2 text-sm leading-6 text-[#526068]">{alternative.reason}</p>
              </article>
            ))}
          </div>
        </RecordSection>
      </article>

      <section class="mx-4 rounded-md border border-[#d6dee2] bg-[#f8fafb] sm:mx-7">
        <div class="flex flex-col gap-4 border-b border-[#d6dee2] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3 text-[#2f6f8b]">
            <Scale size={20} aria-hidden="true" />
            <span class="flex flex-col text-xs text-[#66737a]">
              <strong class="text-sm text-[#202a30]">Team review</strong>
              {item.votes.length} recorded votes
            </span>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <VoteButton
              active={yourVote === 'support'}
              tone="support"
              onClick={() => onVote('support')}
            >
              <ThumbsUp size={15} aria-hidden="true" /> Support
            </VoteButton>
            <VoteButton
              active={yourVote === 'concern'}
              tone="concern"
              onClick={() => onVote('concern')}
            >
              <ThumbsDown size={15} aria-hidden="true" /> Concern
            </VoteButton>
            <VoteButton active={yourVote === 'abstain'} onClick={() => onVote('abstain')}>
              Abstain
            </VoteButton>
          </div>
        </div>
        <div class="grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-4">
          {item.votes.map(vote => (
            <div class="flex items-center gap-3 rounded-md bg-white p-3" key={vote.id}>
              <span class="grid size-9 shrink-0 place-items-center rounded-full bg-[#dfe9ed] text-xs font-bold text-[#2f6f8b]">
                {vote.initials}
              </span>
              <span class="min-w-0">
                <strong class="block truncate text-xs">{vote.name}</strong>
                <small
                  class={`text-[11px] font-semibold capitalize ${
                    vote.vote === 'support'
                      ? 'text-[#176d4f]'
                      : vote.vote === 'concern'
                        ? 'text-[#a43d43]'
                        : 'text-[#66737a]'
                  }`}
                >
                  {vote.vote}
                </small>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section class="mx-4 mt-5 sm:mx-7">
        <div class="flex items-center gap-2 border-b border-[#d6dee2] pb-3">
          <MessageSquare class="text-[#2f6f8b]" size={18} aria-hidden="true" />
          <h2 class="text-lg font-bold">Discussion</h2>
          <span class="rounded bg-[#e8edef] px-2 py-0.5 text-xs font-semibold text-[#59666d]">
            {item.comments.length}
          </span>
        </div>
        <form
          class="grid grid-cols-[36px_1fr] gap-3 py-4 sm:grid-cols-[36px_1fr_auto]"
          onSubmit={async event => {
            event.preventDefault()
            if (await onComment(comment)) setComment('')
          }}
        >
          <span class="grid size-9 place-items-center rounded-full bg-[#e2b969] text-xs font-bold text-[#493713]">
            AM
          </span>
          <textarea
            class="min-h-20 resize-y rounded-md border border-[#cbd5da] p-3 text-sm leading-6 placeholder:text-[#7a868d] focus:border-[#2f6f8b] focus:outline-none"
            value={comment}
            onInput={event => setComment(event.currentTarget.value)}
            placeholder="Add evidence, a concern, or a follow-up..."
            rows={3}
          />
          <button
            class="col-start-2 flex min-h-10 items-center justify-center gap-2 self-end rounded-md bg-[#2f6f8b] px-4 text-sm font-bold text-white hover:bg-[#275f77] disabled:opacity-55 sm:col-start-auto"
            disabled={busy}
          >
            <Check size={16} aria-hidden="true" />
            Comment
          </button>
        </form>
        {item.comments.map(entry => (
          <article
            class="grid grid-cols-[36px_1fr] gap-3 border-t border-[#e0e6e9] py-4"
            key={entry.id}
          >
            <span class="grid size-9 place-items-center rounded-full bg-[#dfe9ed] text-xs font-bold text-[#2f6f8b]">
              {entry.initials}
            </span>
            <div class="min-w-0">
              <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <strong class="text-sm">{entry.author}</strong>
                <time class="text-xs text-[#56636a]">
                  {format(new Date(entry.createdAt), 'MMM d, HH:mm')}
                </time>
              </header>
              <p class="mt-2 text-sm leading-6 text-[#526068]">{entry.text}</p>
            </div>
          </article>
        ))}
      </section>

      <footer class="mx-4 mt-4 mb-8 flex min-h-16 flex-wrap items-center gap-2 border-t border-[#d6dee2] pt-4 text-xs text-[#5f6d75] sm:mx-7">
        <Link2 size={17} aria-hidden="true" />
        <span class="mr-1 font-semibold">Linked decisions</span>
        {item.linked.map(number => (
          <button
            class="flex min-h-9 items-center gap-1 rounded-md border border-[#d2dbe0] bg-white px-3 font-mono text-xs font-semibold hover:bg-[#f4f7f8]"
            type="button"
            key={number}
          >
            ADR-{String(number).padStart(3, '0')}
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        ))}
      </footer>
    </main>
  )
}

function RecordSection({
  number,
  title,
  id,
  children,
}: {
  number: string
  title: string
  id: string
  children: preact.ComponentChildren
}) {
  return (
    <section
      class="grid scroll-mt-4 grid-cols-[32px_1fr] gap-3 border-b border-[#e0e6e9] py-7"
      id={id}
    >
      <span class="font-mono text-xs font-bold text-[#5f6d75]">{number}</span>
      <div class="min-w-0 text-sm leading-7 text-[#4c5a62]">
        <h2 class="mb-3 text-lg font-bold text-[#202a30]">{title}</h2>
        {children}
      </div>
    </section>
  )
}

function VoteButton({
  active,
  tone,
  onClick,
  children,
}: {
  active: boolean
  tone?: 'support' | 'concern'
  onClick: () => void
  children: preact.ComponentChildren
}) {
  const activeStyle =
    tone === 'support'
      ? 'border-[#176d4f] bg-[#e2f0e9] text-[#176d4f]'
      : tone === 'concern'
        ? 'border-[#a43d43] bg-[#f9e5e3] text-[#a43d43]'
        : 'border-[#2f6f8b] bg-[#e5f0f4] text-[#2f6f8b]'

  return (
    <button
      class={`flex min-h-10 items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors ${
        active ? activeStyle : 'border-[#cbd5da] bg-white text-[#5f6d75] hover:bg-[#f2f5f6]'
      }`}
      type="button"
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
