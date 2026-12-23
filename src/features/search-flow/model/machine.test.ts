import { createActor } from 'xstate'
import { describe, expect, it } from 'vitest'
import { searchFlowMachine } from './machine'

describe('search flow machine', () => {
  it('AC-SM-001: keeps transition rules in the machine and runs without components', () => {
    const actor = createActor(searchFlowMachine).start()
    expect(actor.getSnapshot().value).toBe('idle')
    actor.send({ type: 'FOCUS' })
    expect(actor.getSnapshot().value).toBe('history')
    actor.stop()
  })

  it('AC-SM-002: does not store the book list in machine context', () => {
    const actor = createActor(searchFlowMachine).start()
    expect(actor.getSnapshot().context).toEqual({ searchMode: 'none' })
    expect(actor.getSnapshot().context).not.toHaveProperty('books')
    actor.stop()
  })

  it('AC-SM-003: opens the popup, searches, and closes it', () => {
    const actor = createActor(searchFlowMachine).start()
    actor.send({ type: 'OPEN_POPUP' })
    expect(actor.getSnapshot().value).toBe('popup')
    actor.send({ type: 'DETAIL_SEARCH' })
    expect(actor.getSnapshot().value).toBe('idle')
    expect(actor.getSnapshot().context.searchMode).toBe('detail')
    actor.stop()
  })

  it('AC-SM-004: clears detail mode when a full search event arrives', () => {
    const actor = createActor(searchFlowMachine).start()
    actor.send({ type: 'DETAIL_SEARCH' })
    expect(actor.getSnapshot().context.searchMode).toBe('detail')
    actor.send({ type: 'FULL_SEARCH' })
    expect(actor.getSnapshot().context.searchMode).toBe('full')
    actor.stop()
  })
})
