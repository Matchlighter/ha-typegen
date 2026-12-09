import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

// Resolve via package self-reference (exports map) in plain Node, against the built dist/.
const resolves = (spec: string) =>
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `const m = await import(${JSON.stringify(spec)}); console.log(Object.keys(m).join(','))`,
    ],
    { cwd: root, encoding: 'utf8' },
  ).trim()

describe('package exports', () => {
  it('"." resolves (types-only, no runtime exports)', () => {
    expect(resolves('ha-typegen')).toBe('')
  })
  it('"./generate" resolves', () => {
    expect(resolves('ha-typegen/generate')).toContain('generate')
  })
  it('"./fetch" resolves', () => {
    expect(resolves('ha-typegen/fetch').split(',').sort()).toEqual(['fetchSnapshot', 'generate'])
  })
  it('bin target is built', () => {
    expect(existsSync(new URL('../dist/cli.js', import.meta.url))).toBe(true)
  })
})
