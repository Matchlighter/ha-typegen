// Node snapshot fetcher. Node >=22 provides the global WebSocket that home-assistant-js-websocket uses.
import {
  createConnection,
  createLongLivedTokenAuth,
  ERR_CANNOT_CONNECT,
  ERR_CONNECTION_LOST,
  ERR_HASS_HOST_REQUIRED,
  ERR_INVALID_AUTH,
  ERR_INVALID_HTTPS_TO_HTTP,
  type Connection,
} from 'home-assistant-js-websocket'
import type { HassSnapshot } from '../snapshot.js'

export type { HassSnapshot } from '../snapshot.js'

export interface FetchSnapshotOptions {
  /** HA base URL, e.g. http://homeassistant.local:8123 */
  url: string
  /** Long-lived access token */
  token: string
  /** Override how the connection is made (tests / custom sockets) */
  connect?: (opts: { url: string; token: string }) => Promise<Connection>
}

const connectionErrors: Record<number, string> = {
  [ERR_CANNOT_CONNECT]: 'cannot connect',
  [ERR_INVALID_AUTH]: 'invalid auth (bad or expired access token)',
  [ERR_CONNECTION_LOST]: 'connection lost',
  [ERR_HASS_HOST_REQUIRED]: 'host URL required',
  [ERR_INVALID_HTTPS_TO_HTTP]: 'https page cannot connect to http host',
}

const defaultConnect: NonNullable<FetchSnapshotOptions['connect']> = async ({ url, token }) =>
  createConnection({ auth: createLongLivedTokenAuth(url, token) })

function describe(err: unknown): string {
  if (typeof err === 'number') return connectionErrors[err] ?? `error code ${err}`
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object' && 'message' in err) return String(err.message)
  return String(err)
}

/** Fetch states, registries and services from a live Home Assistant. Always closes the connection. */
export async function fetchSnapshot(opts: FetchSnapshotOptions): Promise<HassSnapshot> {
  const { url, token, connect = defaultConnect } = opts
  let conn: Connection
  try {
    conn = await connect({ url, token })
  } catch (err) {
    throw new Error(`Failed to connect to Home Assistant at ${url}: ${describe(err)}`, { cause: err })
  }
  try {
    const send = async <T>(type: string): Promise<T> => {
      try {
        return await conn.sendMessagePromise<T>({ type })
      } catch (err) {
        throw new Error(`Home Assistant request "${type}" failed: ${describe(err)}`, { cause: err })
      }
    }
    const [states, entities, devices, areas, floors, labels, services] = await Promise.all([
      send<HassSnapshot['states']>('get_states'),
      send<HassSnapshot['entities']>('config/entity_registry/list'),
      send<HassSnapshot['devices']>('config/device_registry/list'),
      send<HassSnapshot['areas']>('config/area_registry/list'),
      send<HassSnapshot['floors']>('config/floor_registry/list'),
      send<HassSnapshot['labels']>('config/label_registry/list'),
      send<HassSnapshot['services']>('get_services'),
    ])
    return { states, entities, devices, areas, floors, labels, services }
  } finally {
    conn.close()
  }
}
