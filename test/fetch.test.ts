import { createConnection, createLongLivedTokenAuth, type Connection } from 'home-assistant-js-websocket'
import { fetchSnapshot, generate } from '../src/fetch/index.js'
import { generate as generatePure } from '../src/generate/index.js'
import type { HassSnapshot } from '../src/snapshot.js'
import { snapshotFixture } from './fixtures/snapshot.js'

vi.mock('home-assistant-js-websocket', async (importOriginal) => ({
  ...(await importOriginal<typeof import('home-assistant-js-websocket')>()),
  createConnection: vi.fn(),
  createLongLivedTokenAuth: vi.fn((url: string, token: string) => ({ url, token })),
}))

const responses: Record<string, keyof HassSnapshot> = {
  get_states: 'states',
  get_services: 'services',
  'config/entity_registry/list': 'entities',
  'config/device_registry/list': 'devices',
  'config/area_registry/list': 'areas',
  'config/floor_registry/list': 'floors',
  'config/label_registry/list': 'labels',
}

function fakeConnection(fail?: string, rejection: unknown = { code: 'unknown_command', message: 'nope' }) {
  const sent: string[] = []
  const fake = {
    closed: 0,
    close() {
      this.closed++
    },
    async sendMessagePromise(msg: { type: string }) {
      sent.push(msg.type)
      if (msg.type === fail) throw rejection
      const key = responses[msg.type]
      if (!key) throw new Error(`unexpected ${msg.type}`)
      return snapshotFixture[key]
    },
  }
  return { fake, sent, connection: fake as unknown as Connection }
}

beforeEach(() => {
  vi.mocked(createConnection).mockReset()
})

describe('fetchSnapshot({ url, token })', () => {
  it('connects with a long-lived token, fetches every dataset, and closes', async () => {
    const { fake, sent, connection } = fakeConnection()
    vi.mocked(createConnection).mockResolvedValue(connection)
    const snap = await fetchSnapshot({ url: 'http://ha.local:8123', token: 't' })
    expect(snap).toEqual(snapshotFixture)
    expect(sent.sort()).toEqual(Object.keys(responses).sort())
    expect(createLongLivedTokenAuth).toHaveBeenCalledWith('http://ha.local:8123', 't')
    expect(createConnection).toHaveBeenCalledWith({ auth: { url: 'http://ha.local:8123', token: 't' } })
    expect(fake.closed).toBe(1)
  })

  it('closes and reports which request failed', async () => {
    const { fake, connection } = fakeConnection('config/floor_registry/list')
    vi.mocked(createConnection).mockResolvedValue(connection)
    await expect(fetchSnapshot({ url: 'http://x', token: 't' })).rejects.toThrow(
      /config\/floor_registry\/list.*nope/,
    )
    expect(fake.closed).toBe(1)
  })

  it('reports a lost connection (lib rejects pending requests with a whole result message)', async () => {
    const lost = { type: 'result', success: false, error: { code: 3, message: 'Connection lost' } }
    const { connection } = fakeConnection('get_states', lost)
    vi.mocked(createConnection).mockResolvedValue(connection)
    await expect(fetchSnapshot({ url: 'http://x', token: 't' })).rejects.toThrow(
      /get_states.*Connection lost/,
    )
  })

  it('wraps connection errors with a clear message', async () => {
    vi.mocked(createConnection).mockImplementation(async () => {
      throw 2 // ERR_INVALID_AUTH
    })
    await expect(fetchSnapshot({ url: 'http://x', token: 'bad' })).rejects.toThrow(
      /http:\/\/x.*invalid.*auth/i,
    )
  })
})

describe('fetchSnapshot({ connection })', () => {
  it("uses the caller's connection as-is and leaves it open", async () => {
    const { fake, connection } = fakeConnection()
    expect(await fetchSnapshot({ connection })).toEqual(snapshotFixture)
    expect(createConnection).not.toHaveBeenCalled()
    expect(fake.closed).toBe(0)
  })

  it('leaves it open on a failed request', async () => {
    const { fake, connection } = fakeConnection('get_states')
    await expect(fetchSnapshot({ connection })).rejects.toThrow(/get_states.*nope/)
    expect(fake.closed).toBe(0)
  })
})

describe('generate(source, options)', () => {
  it('skips get_services when services are off', async () => {
    const { sent, connection } = fakeConnection()
    const out = await generate({ connection }, { services: false })
    expect(sent).not.toContain('get_services')
    expect(out).toBe(generatePure({ ...snapshotFixture, services: {} }, { services: false }))
  })

  it('fetches and generates the .d.ts in one call', async () => {
    const { fake, connection } = fakeConnection()
    const options = { labels: ['Lighting'], serviceDomains: ['light'], loose: true }
    const out = await generate({ connection }, options)
    expect(out).toBe(generatePure(snapshotFixture, options))
    expect(out).toContain('loose: true')
    expect(fake.closed).toBe(0)
  })

  it('closes its own connection', async () => {
    const { fake, connection } = fakeConnection()
    vi.mocked(createConnection).mockResolvedValue(connection)
    expect(await generate({ url: 'http://x', token: 't' })).toBe(generatePure(snapshotFixture))
    expect(fake.closed).toBe(1)
  })
})
