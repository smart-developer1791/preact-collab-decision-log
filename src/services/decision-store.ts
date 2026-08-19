import { del, get, set } from 'idb-keyval'
import { nanoid } from 'nanoid'
import { decisionFixtureSchema, type Decision, type DecisionStatus } from '../domain/decisions'
const KEY = 'ledger-decision-log-v1'
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
async function fixture() {
  const response = await fetch('/sample-decisions.json')
  if (!response.ok) throw new Error('The sample decision log could not be loaded.')
  return decisionFixtureSchema.parse(await response.json()).decisions
}
async function read() {
  const saved = decisionFixtureSchema.safeParse({ decisions: await get(KEY) })
  if (saved.success) return saved.data.decisions
  const items = await fixture()
  await set(KEY, items)
  return items
}
async function commit(update: (items: Decision[]) => Decision[]) {
  const items = decisionFixtureSchema.parse({ decisions: update(await read()) }).decisions
  await set(KEY, items)
  return items
}
export async function listDecisions() {
  await wait(350)
  return read()
}
export async function setDecisionStatus(id: string, status: DecisionStatus) {
  await wait(400)
  return commit(items =>
    items.map(item =>
      item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item,
    ),
  )
}
export async function castVote(id: string, vote: 'support' | 'concern' | 'abstain') {
  await wait(320)
  return commit(items =>
    items.map(item =>
      item.id === id
        ? {
            ...item,
            updatedAt: new Date().toISOString(),
            votes: [
              { id: 'you', name: 'Alex Morgan', initials: 'AM', vote },
              ...item.votes.filter(entry => entry.id !== 'you'),
            ],
          }
        : item,
    ),
  )
}
export async function addComment(id: string, text: string) {
  if (text.trim().length < 3) throw new Error('Write a longer comment.')
  await wait(300)
  return commit(items =>
    items.map(item =>
      item.id === id
        ? {
            ...item,
            updatedAt: new Date().toISOString(),
            comments: [
              {
                id: nanoid(),
                author: 'Alex Morgan',
                initials: 'AM',
                createdAt: new Date().toISOString(),
                text: text.trim(),
              },
              ...item.comments,
            ],
          }
        : item,
    ),
  )
}
export async function createDecision(title: string, scope: Decision['scope'], context: string) {
  if (title.trim().length < 8 || context.trim().length < 20)
    throw new Error('Add a clear title and at least 20 characters of context.')
  const items = await read()
  const now = new Date()
  const item: Decision = {
    id: nanoid(),
    number: Math.max(...items.map(item => item.number)) + 1,
    title: title.trim(),
    status: 'proposed',
    owner: 'Alex Morgan',
    ownerInitials: 'AM',
    team: 'Platform',
    scope,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    reviewBy: new Date(now.getTime() + 7 * 86_400_000).toISOString(),
    tags: ['draft'],
    context: context.trim(),
    decision: 'Decision statement pending review.',
    consequences: '- Document expected benefits\n- Capture risks and follow-up work',
    alternatives: [],
    votes: [],
    comments: [],
    linked: [],
  }
  return commit(current => [item, ...current])
}
export async function resetDecisions() {
  await del(KEY)
  const items = await fixture()
  await set(KEY, items)
  return items
}
