import { expect, it, vi } from 'vitest'
import { createActor } from 'xstate'
import { createSearchScrollMachine } from './machine'

const href = '/?query=봄'
const ready = { type: 'CONTENT', href, ready: true } as const

function waitingSession() {
  const restore = vi.fn()
  const actor = createActor(createSearchScrollMachine(restore)).start()
  actor.send({ type: 'SAVE', href, scrollY: 640 })
  actor.send(ready)
  expect(restore).not.toHaveBeenCalled()
  actor.send({ type: 'RETURN' })
  return { actor, restore }
}

// AC-RESTORE-001
it('같은 주소에서 준비된 첫 화면에만 좌표를 적용한다', () => {
  const { actor, restore } = waitingSession()
  actor.send({ ...ready, ready: false })
  expect(restore).not.toHaveBeenCalled()
  actor.send(ready)
  actor.send(ready)
  expect(restore).toHaveBeenCalledExactlyOnceWith(640)
  actor.stop()
})

// AC-RESTORE-002
it('다른 주소로 이동하면 이전 화면의 완료 이벤트를 무시한다', () => {
  const { actor, restore } = waitingSession()
  actor.send({ ...ready, href: '/?query=봄&target=title', ready: false })
  actor.send(ready)
  expect(restore).not.toHaveBeenCalled()
  actor.stop()
})

// AC-RESTORE-002/003
it('초기화하면 같은 주소를 다시 열어도 복원하지 않는다', () => {
  const { actor, restore } = waitingSession()
  actor.send({ type: 'RESET' })
  actor.send({ type: 'RETURN' })
  actor.send(ready)
  expect(actor.getSnapshot().context.href).toBe('/')
  expect(restore).not.toHaveBeenCalled()
  actor.stop()
})
