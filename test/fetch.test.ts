import type { Connection } from 'home-assistant-js-websocket'
import { fetchSnapshot } from '../src/fetch/index.js'
import type { HassSnapshot } from '../src/snapshot.js'
import { snapshotFixture } from './fixtures/snapshot.js'

const responses: Record<string, keyof HassSnapshot> = {
  get_states: 'states',
  get_services: 'services',
  'config/entity_registry/list': 'entities',
  'config/device_registry/list': 'devices',
  'config/area_registry/list': 'areas',
  'config/floor_registry/list': 'floors',
  'config/label_registry/list': 'labels',
}

function fakeConnection(fail?: string) {
  const sent: string[] = []
  const conn = {
    closed: 0,
    close() {
      this.closed++
    },
    async sendMessagePromise(msg: { type: string }) {
      sent.push(msg.type)
      if (msg.type === fail) throw { code: 'unknown_command', message: 'nope' }
      const key = responses[msg.type]
      if (!key) throw new Error(`unexpected ${msg.type}`)
      return snapshotFixture[key]
    },
  }
  return { conn, sent, connect: async () => conn as unknown as Connection }
}

describe('fetchSnapshot', () => {
  it('fetches every dataset and closes the connection', async () => {
    const { conn, sent, connect } = fakeConnection()
    const snap = await fetchSnapshot({ url: 'http://ha.local:8123', token: 't', connect })
    expect(snap).toEqual(snapshotFixture)
    expect(sent.sort()).toEqual(Object.keys(responses).sort())
    expect(conn.closed).toBe(1)
  })

  it('closes and reports which request failed', async () => {
    const { conn, connect } = fakeConnection('config/floor_registry/list')
    await expect(fetchSnapshot({ url: 'http://x', token: 't', connect })).rejects.toThrow(
      /config\/floor_registry\/list.*nope/,
    )
    expect(conn.closed).toBe(1)
  })

  it('wraps connection errors with a clear message', async () => {
    const connect = async () => {
      throw 2 // ERR_INVALID_AUTH
    }
    await expect(fetchSnapshot({ url: 'http://x', token: 'bad', connect })).rejects.toThrow(/invalid.*auth/i)
  })
})
