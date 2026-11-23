/**
 * process-fold Definition: tracks each tool call and reasoning segment
 * (match/start/update) to supply counts to the Turn-level process button.
 * buildViewNode returns null — process steps are exposed via Turn-level
 * disclosure, not per-step boxes.
 */
import { describe, expect, it } from 'vitest'
import { brandString } from '@deepseek-ai/dsh-brand'
import type { MessageId, ToolCallId } from '@deepseek-ai/dsh-llm/types'
import { SessionSeq, type SessionEvent } from '@deepseek-ai/dsh-session/types'
import type {
  ConversationMatch, ConversationNodeContext, ConversationNodeDefinition, ConversationStartMatch,
} from '@deepseek-ai/dsh-client-ui-conversation/client'
import {
  processFoldDefinition, clipSummary, SUMMARY_LIMIT,
  type ProcessFoldState,
} from '../src/client/process-fold.ts'

type Def = ConversationNodeDefinition<ProcessFoldState>
type Event = Parameters<Def['match']>[0]
function toolCall(seq: number, call: { id: string; name: string; arguments: string }): SessionEvent<'tool/call'> {
  return {
    type: 'tool/call', seq: SessionSeq(seq), time: 1000 + seq,
    data: { turn: 1, step: 1, callId: brandString<ToolCallId>(call.id), name: call.name, arguments: call.arguments },
  }
}

function toolResult(seq: number, id: string, isError: boolean): SessionEvent<'tool/result'> {
  const callId = brandString<ToolCallId>(id)
  return {
    type: 'tool/result', seq: SessionSeq(seq), time: 1000 + seq, surfaceOp: 'append',
    data: {
      turn: 1, step: 1,
      message: {
        id: brandString<MessageId>(`result-${seq}`), role: 'tool', source: { kind: 'tool', callId },
        toolCallId: callId, content: [{ type: 'text', text: isError ? 'boom' : 'ok' }], isError,
      },
    },
  }
}

function reasoningMessage(seq: number, reasoning: string, reply = ''): SessionEvent<'assistant/message'> {
  return {
    type: 'assistant/message', seq: SessionSeq(seq), time: 1000 + seq, surfaceOp: 'append',
    data: {
      turn: 1, step: 1, stream: [],
      message: {
        id: brandString<MessageId>(`message-${seq}`), role: 'assistant',
        source: { kind: 'model', provider: 'test', model: 'test' },
        content: [
          ...(reasoning === '' ? [] : [{ type: 'reasoning' as const, text: reasoning }]),
          ...(reply === '' ? [] : [{ type: 'text' as const, text: reply }]),
        ],
      },
    },
  }
}

function matchOf(definition: Def, candidate: Event): ConversationMatch {
  const match = definition.match(candidate)
  if (match === null) {
    throw new Error(`event ${JSON.stringify(candidate.type)} did not match`)
  }
  return { role: match.role, event: candidate, location: { kind: 'unresolved' } }
}

function context(state: ProcessFoldState | undefined, start?: ConversationStartMatch): ConversationNodeContext<ProcessFoldState> {
  return { key: 'k', id: '1', kind: 'process-fold', matches: start === undefined ? [] : [start], start, state, current: new Map() }
}

function start(definition: Def, candidate: Event): ProcessFoldState {
  const match = matchOf(definition, candidate)
  if (match.role !== 'start') {
    throw new Error('Expected a start match')
  }
  return definition.start(context(undefined, match), match, { previous: () => undefined })
}

function update(definition: Def, state: ProcessFoldState, candidate: Event): ProcessFoldState {
  return definition.update({ ...context(state), state }, matchOf(definition, candidate))
}

describe('processFoldDefinition.match', () => {
  it('starts one fold per tool call keyed by call id', () => {
    expect(processFoldDefinition.match(toolCall(2, { id: 'c', name: 'bash', arguments: '' })))
      .toMatchObject({ id: 'tool:c', role: 'start' })
    expect(processFoldDefinition.match(toolResult(3, 'c', false)))
      .toMatchObject({ id: 'tool:c', role: 'update' })
  })

  it('starts one fold per distinct reasoning segment', () => {
    expect(processFoldDefinition.match(reasoningMessage(4, 'think')))
      .toMatchObject({ id: 'reason:4', role: 'start' })
    expect(processFoldDefinition.match(reasoningMessage(5, 'think again')))
      .toMatchObject({ id: 'reason:5', role: 'start' })
  })

  it('ignores answer-only messages so the result stays outside the box', () => {
    expect(processFoldDefinition.match(reasoningMessage(4, '', 'final answer'))).toBeNull()
  })

  it('ignores unrelated events', () => {
    const out: SessionEvent<'turn/start'> = { type: 'turn/start', seq: SessionSeq(5), time: 1005, data: { turn: 1 } }
    expect(processFoldDefinition.match(out)).toBeNull()
  })
})

describe('processFoldDefinition folding', () => {
  it('builds a tool row with truncated args', () => {
    const state = start(processFoldDefinition, toolCall(2, { id: 'c1', name: 'bash', arguments: '{"command":"ls"}' }))
    expect(state).toMatchObject({ kind: 'tool', error: false })
    expect(state.summary).toContain('bash(')
  })

  it('highlights a failed tool result', () => {
    let state = start(processFoldDefinition, toolCall(2, { id: 'c1', name: 'bash', arguments: '{"command":"ls"}' }))
    state = update(processFoldDefinition, state, toolResult(3, 'c1', true))
    expect(state).toMatchObject({ error: true })
    expect(state.summary.startsWith('⚠')).toBe(true)
  })

  it('keeps a successful result non-error', () => {
    let state = start(processFoldDefinition, toolCall(2, { id: 'c1', name: 'bash', arguments: '{}' }))
    state = update(processFoldDefinition, state, toolResult(3, 'c1', false))
    expect(state).toMatchObject({ error: false })
    expect(state.summary.startsWith('⚠')).toBe(false)
  })

  it('folds reasoning blocks but never the reply text', () => {
    const state = start(processFoldDefinition, reasoningMessage(2, 'step through', 'looking'))
    expect(state).toMatchObject({ kind: 'reasoning', error: false, summary: 'step through' })
  })
})

describe('processFoldDefinition.buildViewNode', () => {
  it('returns null — process steps are revealed by the Turn-level button, not per-step boxes', () => {
    const state = start(processFoldDefinition, toolCall(2, { id: 'c1', name: 'write', arguments: '{"file_path":"a"}' }))
    const node = processFoldDefinition.buildViewNode?.(context(state))
    expect(node).toBeNull()
  })
})

describe('clipSummary', () => {
  it('collapses whitespace and clips long values with an ellipsis', () => {
    expect(clipSummary('a\n b')).toBe('a b')
    expect(clipSummary('x'.repeat(SUMMARY_LIMIT + 50))).toHaveLength(SUMMARY_LIMIT + 1)
  })
})
