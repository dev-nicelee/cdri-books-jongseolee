import { describe, expect, it } from 'vitest'
import { createActor } from 'xstate'
import { detailSearchMachine } from './machine'

describe('상세검색의 화면 전환', () => {
  // AC-DFLOW-001/002
  it('탐색 중인 메뉴는 닫고 모바일에서 선택한 조건은 유지한다', () => {
    const actor = createActor(detailSearchMachine).start()
    actor.send({ type: 'MOVE', step: 1 })
    actor.send({ type: 'MOVE', step: 1 })
    expect(actor.getSnapshot().context.activeIndex).toBe(1)
    actor.send({ type: 'MOBILE' })
    actor.send({ type: 'CHOOSE', field: 'person' })
    actor.send({ type: 'DESKTOP' })
    expect(actor.getSnapshot().matches({ desktop: 'editing' })).toBe(true)
    expect(actor.getSnapshot().context).toEqual({ field: 'person', activeIndex: null })
    actor.stop()
  })

  // AC-DFLOW-003
  it('드래그 취소와 경계값을 구분하고 닫는 중에는 새 입력을 무시한다', () => {
    const actor = createActor(detailSearchMachine).start()
    actor.send({ type: 'MOBILE' })
    actor.send({ type: 'DRAG_START' })
    actor.send({ type: 'DRAG_CANCEL' })
    expect(actor.getSnapshot().matches({ mobile: 'editing' })).toBe(true)
    actor.send({ type: 'DRAG_START' })
    actor.send({ type: 'DRAG_END', distance: 63 })
    expect(actor.getSnapshot().matches({ mobile: 'editing' })).toBe(true)
    actor.send({ type: 'DRAG_START' })
    actor.send({ type: 'DRAG_END', distance: 64 })
    actor.send({ type: 'DRAG_START' })
    actor.send({ type: 'CHOOSE', field: 'person' })
    expect(actor.getSnapshot().matches({ mobile: 'closing' })).toBe(true)
    expect(actor.getSnapshot().context.field).toBe('title')
    actor.stop()
  })
})
