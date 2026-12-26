import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '../..')
const srcRoot = resolve(repoRoot, 'src')
const productLayers = ['app', 'pages', 'features', 'entities', 'shared']
function collectProductFiles(directory: string): string[] {
  const files: string[] = []

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'test') {
        continue
      }
      files.push(...collectProductFiles(path))
      continue
    }

    if (!/\.(ts|tsx)$/.test(entry.name) || /\.test\.(ts|tsx)$/.test(entry.name)) {
      continue
    }

    files.push(path)
  }

  return files
}

function lintFile(path: string) {
  return spawnSync(resolve(repoRoot, 'node_modules/.bin/oxlint'), ['--config', '.oxlintrc.json', path], {
    cwd: repoRoot,
    encoding: 'utf8',
  })
}

describe('no useEffect in product code', () => {
  // AC-EFF-001
  it('product slices do not contain useEffect', () => {
    const files = productLayers.flatMap((layer) =>
      collectProductFiles(join(srcRoot, layer)),
    )

    expect(files.length).toBeGreaterThan(0)

    const offenders = files.filter((file) =>
      /\buseEffect\b/.test(readFileSync(file, 'utf8')),
    )

    expect(offenders.map((file) => relative(repoRoot, file))).toEqual([])
  })

  // AC-EFF-002
  it('lint blocks useEffect import in a product slice', ({ onTestFinished }) => {
    const directory = mkdtempSync(join(tmpdir(), 'cdri-lint-'))
    const probePath = join(directory, 'probe.tsx')
    onTestFinished(() => rmSync(directory, { recursive: true, force: true }))
    writeFileSync(
      probePath,
      [
        "import { useEffect } from 'react'",
        'export function Probe() {',
        '  useEffect(() => {}, [])',
        '  return null',
        '}',
        '',
      ].join('\n'),
    )

    const result = lintFile(probePath)
    const output = `${result.stdout}${result.stderr}`

    expect(result.status).not.toBe(0)
    expect(output).toContain('no-restricted-imports')
    expect(output).toContain('useEffect')
  })
})
