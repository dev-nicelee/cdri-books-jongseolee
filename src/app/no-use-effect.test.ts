/** @vitest-environment node */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

// AC-EFF-001 AC-EFF-002
it('Oxlint가 useEffect 직접 가져오기와 React.useEffect 호출을 모두 차단한다', ({ onTestFinished }) => {
  const directory = mkdtempSync(join(tmpdir(), 'cdri-lint-'))
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }))
  const probe = join(directory, 'probe.tsx')
  writeFileSync(probe, `import React, { useEffect } from 'react'
export function Probe() {
  useEffect(() => {}, [])
  React.useEffect(() => {}, [])
  return null
}`)

  const result = spawnSync(resolve('node_modules/.bin/oxlint'), [
    '--config', '.oxlintrc.json', probe,
  ], { encoding: 'utf8' })

  expect(result.status).toBe(1)
  const output = result.stdout + result.stderr
  expect(output).toContain('no-restricted-imports')
  expect(output).toContain('no-restricted-properties')
})
