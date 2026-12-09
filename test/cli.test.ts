import { run, type CliDeps } from '../src/cli-run.js'
import { generate } from '../src/generate/index.js'
import { snapshotFixture } from './fixtures/snapshot.js'

function setup(over: Partial<CliDeps> = {}) {
  const calls: { fetch: { url: string; token: string }[]; writes: [string, string][] } = {
    fetch: [],
    writes: [],
  }
  const out: string[] = []
  const err: string[] = []
  const deps: CliDeps = {
    generate: async (source, options) => {
      calls.fetch.push(source)
      return generate(snapshotFixture, options)
    },
    writeFile: async (p, c) => void calls.writes.push([p, c]),
    stdout: (s) => out.push(s),
    stderr: (s) => err.push(s),
    ...over,
  }
  return { deps, calls, out, err }
}

const env = { HASS_URL: 'http://ha:8123', HASS_TOKEN: 'secret-token' }

describe('cli run', () => {
  it('writes generated types to default path', async () => {
    const { deps, calls, out } = setup()
    expect(await run([], env, deps)).toBe(0)
    expect(calls.writes).toEqual([
      ['ha-types.d.ts', generate(snapshotFixture, { labels: [], services: true, serviceDomains: [] })],
    ])
    expect(calls.fetch).toEqual([{ url: 'http://ha:8123', token: 'secret-token' }])
    expect(out.join('')).toContain('ha-types.d.ts')
    expect(out.join('')).not.toContain('secret-token')
  })

  it('honours --out, --labels, --no-services, --domains, --url', async () => {
    const { deps, calls } = setup()
    const code = await run(
      ['--out', 'x.d.ts', '--labels', 'a,b', '--no-services', '--url', 'http://other'],
      env,
      deps,
    )
    expect(code).toBe(0)
    expect(calls.fetch[0]?.url).toBe('http://other')
    expect(calls.writes[0]).toEqual([
      'x.d.ts',
      generate(snapshotFixture, { labels: ['a', 'b'], services: false, serviceDomains: [] }),
    ])
    const d = setup()
    await run(['--domains', 'light'], env, d.deps)
    expect(d.calls.writes[0]?.[1]).toBe(
      generate(snapshotFixture, { labels: [], services: true, serviceDomains: ['light'] }),
    )
  })

  it('--loose generates loose types', async () => {
    const { deps, calls } = setup()
    expect(await run(['--loose'], env, deps)).toBe(0)
    expect(calls.writes[0]?.[1]).toBe(
      generate(snapshotFixture, { labels: [], services: true, serviceDomains: [], loose: true }),
    )
    expect(calls.writes[0]?.[1]).toContain('loose: true')
  })

  it('--help prints usage, exit 0, no fetch', async () => {
    const { deps, calls, out } = setup()
    expect(await run(['--help'], {}, deps)).toBe(0)
    expect(out.join('')).toContain('Usage: ha-typegen')
    expect(out.join('')).toContain('--loose')
    expect(calls.fetch).toEqual([])
  })

  it.each([
    ['missing url', { HASS_TOKEN: 'x' }, /HASS_URL/],
    ['missing token', { HASS_URL: 'http://ha' }, /HASS_TOKEN/],
  ])('%s fails with one-line message', async (_n, e, re) => {
    const { deps, err, calls } = setup()
    expect(await run([], e, deps)).toBe(1)
    expect(err.join('').trim().split('\n')).toHaveLength(1)
    expect(err.join('')).toMatch(re)
    expect(calls.fetch).toEqual([])
  })

  it('unknown flag (incl. --token) fails', async () => {
    const { deps, err } = setup()
    expect(await run(['--token', 'abc'], env, deps)).toBe(1)
    expect(err.join('')).toContain('ha-typegen:')
    expect(err.join('')).not.toContain('abc')
  })

  it('fetch failure reports message, never the token', async () => {
    const { deps, err, calls } = setup({
      generate: async () => {
        throw new Error(
          'Failed to connect to Home Assistant at http://ha:8123: invalid auth (bad or expired access token)',
        )
      },
    })
    expect(await run([], env, deps)).toBe(1)
    expect(err.join('')).toMatch(/^ha-typegen: Failed to connect.*invalid auth/)
    expect(err.join('')).not.toContain('secret-token')
    expect(calls.writes).toEqual([])
  })

  it('write failure exits 1', async () => {
    const { deps, err } = setup({
      writeFile: async () => {
        throw new Error('EACCES')
      },
    })
    expect(await run([], env, deps)).toBe(1)
    expect(err.join('')).toMatch(/failed to write ha-types.d.ts: EACCES/)
  })
})
