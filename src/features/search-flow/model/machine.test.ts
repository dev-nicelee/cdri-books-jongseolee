import { createActor } from 'xstate'
import { describe, expect, it } from 'vitest'
import { searchFlowMachine } from './machine'

describe('search flow machine', () => {
  // AC-SM-001 AC-SMFLOW-002
  it('검색 기록과 팝업은 함께 열리지 않는다', () => {
    const actor = createActor(searchFlowMachine).start()
    expect(actor.getSnapshot().value).toBe('idle')
    actor.send({ type: 'FOCUS' })
    expect(actor.getSnapshot().value).toBe('history')
    actor.send({ type: 'OPEN_POPUP' })
    actor.send({ type: 'BLUR' })
    expect(actor.getSnapshot().value).toBe('popup')
    actor.send({ type: 'CLOSE_POPUP' })
    expect(actor.getSnapshot().value).toBe('idle')
    actor.stop()
  })

  it.each(['FOCUS', 'OPEN_POPUP'] as const)(
    // AC-SM-002/003 AC-SMFLOW-001/002
    '%s 이후 검색하면 조건이나 결과를 남기지 않고 닫는다',
    (type) => {
      const actor = createActor(searchFlowMachine).start()
      actor.send({ type })
      expect(actor.getSnapshot().value).not.toBe('idle')
      actor.send({ type: 'SEARCH' })
      expect(actor.getSnapshot().value).toBe('idle')
      expect(actor.getSnapshot().context).toEqual({})
      actor.stop()
    },
  )
})
