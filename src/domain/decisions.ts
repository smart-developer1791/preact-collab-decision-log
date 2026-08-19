import { z } from 'zod'

export const decisionStatusSchema = z.enum(['proposed', 'accepted', 'rejected', 'superseded'])
export const decisionSchema = z.object({
  id: z.string(),
  number: z.number().int().positive(),
  title: z.string(),
  status: decisionStatusSchema,
  owner: z.string(),
  ownerInitials: z.string(),
  team: z.string(),
  scope: z.enum(['Product', 'Engineering', 'Operations']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  reviewBy: z.string().datetime(),
  tags: z.array(z.string()),
  context: z.string(),
  decision: z.string(),
  consequences: z.string(),
  alternatives: z.array(z.object({ title: z.string(), reason: z.string() })),
  votes: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      initials: z.string(),
      vote: z.enum(['support', 'concern', 'abstain']),
    }),
  ),
  comments: z.array(
    z.object({
      id: z.string(),
      author: z.string(),
      initials: z.string(),
      createdAt: z.string().datetime(),
      text: z.string(),
    }),
  ),
  linked: z.array(z.number().int().positive()),
})
export const decisionFixtureSchema = z.object({ decisions: z.array(decisionSchema) })
export type Decision = z.infer<typeof decisionSchema>
export type DecisionStatus = z.infer<typeof decisionStatusSchema>
export type DecisionFilter = 'all' | DecisionStatus | 'mine'

export function decisionSummary(decisions: Decision[]) {
  return {
    proposed: decisions.filter(item => item.status === 'proposed').length,
    accepted: decisions.filter(item => item.status === 'accepted').length,
    reviewDue: decisions.filter(
      item =>
        item.status === 'proposed' &&
        new Date(item.reviewBy).getTime() < Date.now() + 3 * 86_400_000,
    ).length,
    concerns: decisions.reduce(
      (sum, item) => sum + item.votes.filter(vote => vote.vote === 'concern').length,
      0,
    ),
  }
}
