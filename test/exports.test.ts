import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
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

// Same, via require(): must load the CommonJS build (dist/cjs), not require(esm) of the ESM one, so CJS runtimes that
// can't load ESM (eg Jest's) work too.
const requires = (spec: string) =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        '-e',
        `const p = require.resolve(${JSON.stringify(spec)}); const m = require(p); ` +
          `console.log(JSON.stringify({ path: p, keys: Object.keys(m).sort() }))`,
      ],
      { cwd: root, encoding: 'utf8' },
    ),
  ) as { path: string; keys: string[] }

describe('package exports', () => {
  it('"." resolves (types + RegistryRefIndex)', () => {
    expect(resolves('ha-typegen')).toBe('RegistryRefIndex')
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

  describe('require() loads the CommonJS build', () => {
    it.each([
      ['ha-typegen', ['RegistryRefIndex']],
      ['ha-typegen/generate', expect.arrayContaining(['generate', 'collectEntities'])],
      ['ha-typegen/fetch', ['fetchSnapshot', 'generate']],
    ])('%s', (spec, keys) => {
      const { path, keys: got } = requires(spec)
      expect(path).toMatch(/[\\/]dist[\\/]cjs[\\/]/)
      expect(got).toEqual(keys)
    })

    it('dist/cjs is marked CommonJS', () => {
      expect(JSON.parse(readFileSync(new URL('../dist/cjs/package.json', import.meta.url), 'utf8'))).toEqual({
        type: 'commonjs',
      })
    })
  })
})
