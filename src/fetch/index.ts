// Snapshot fetcher (home-assistant-js-websocket). In Node, >=22 provides the global WebSocket the library uses.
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
import { generate as generateFromSnapshot, type GenerateOptions } from '../generate/index.js'
import type { HassSnapshot } from '../snapshot.js'

export type { GenerateOptions } from '../generate/index.js'
export type { HassSnapshot } from '../snapshot.js'

/** Connect with a long-lived token; the connection is closed when done (also on error) */
export interface HassUrlSource {
  /** HA base URL, e.g. http://homeassistant.local:8123 */
  url: string
  /** Long-lived access token */
  token: string
}

/** Use an existing connection as-is: no auth, never closed */
export interface HassConnectionSource {
  connection: Connection
}

/** Where to fetch the snapshot from */
export type HassSource = HassUrlSource | HassConnectionSource

const connectionErrors: Record<number, string> = {
  [ERR_CANNOT_CONNECT]: 'cannot connect',
  [ERR_INVALID_AUTH]: 'invalid auth (bad or expired access token)',
  [ERR_CONNECTION_LOST]: 'connection lost',
  [ERR_HASS_HOST_REQUIRED]: 'host URL required',
  [ERR_INVALID_HTTPS_TO_HTTP]: 'https page cannot connect to http host',
}

/** Human-readable message of a home-assistant-js-websocket error (numeric codes, `{ message }` objects, Errors) */
function errorMessage(err: unknown): string {
  if (typeof err === 'number') return connectionErrors[err] ?? `error code ${err}`
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object') {
    // The lib rejects lost/queued requests with a whole result message: { type: 'result', success: false, error }
    if ('error' in err && err.error && typeof err.error === 'object') return errorMessage(err.error)
    if ('message' in err)
      return 'code' in err ? `${String(err.message)} (${String(err.code)})` : String(err.message)
  }
  try {
    return JSON.stringify(err) ?? String(err)
  } catch {
    return String(err)
  }
}

async function connect({ url, token }: HassUrlSource): Promise<Connection> {
  try {
    return await createConnection({ auth: createLongLivedTokenAuth(url, token) })
  } catch (err) {
    throw new Error(`Failed to connect to Home Assistant at ${url}: ${errorMessage(err)}`, { cause: err })
  }
}

/** What to fetch */
export interface FetchOptions {
  /** Fetch service schemas (`get_services`); default true. Off → `services` is empty */
  services?: boolean
}

async function snapshotOf(
  connection: Connection,
  { services: withServices = true }: FetchOptions,
): Promise<HassSnapshot> {
  const send = async <T>(type: string): Promise<T> => {
    try {
      return await connection.sendMessagePromise<T>({ type })
    } catch (err) {
      throw new Error(`Home Assistant request "${type}" failed: ${errorMessage(err)}`, { cause: err })
    }
  }
  const [states, entities, devices, areas, floors, labels, services] = await Promise.all([
    send<HassSnapshot['states']>('get_states'),
    send<HassSnapshot['entities']>('config/entity_registry/list'),
    send<HassSnapshot['devices']>('config/device_registry/list'),
    send<HassSnapshot['areas']>('config/area_registry/list'),
    send<HassSnapshot['floors']>('config/floor_registry/list'),
    send<HassSnapshot['labels']>('config/label_registry/list'),
    withServices ? send<HassSnapshot['services']>('get_services') : {},
  ])
  return { states, entities, devices, areas, floors, labels, services }
}

/**
 * Fetch states, registries and services from a live Home Assistant. A `{ url, token }` source gets its own connection,
 * closed when done; a `{ connection }` source is used as-is and left open.
 */
export async function fetchSnapshot(source: HassSource, options: FetchOptions = {}): Promise<HassSnapshot> {
  if ('connection' in source) return snapshotOf(source.connection, options)
  const connection = await connect(source)
  try {
    return await snapshotOf(connection, options)
  } finally {
    connection.close()
  }
}

/** Fetch a snapshot from `source` and generate the `.d.ts` text from it (see `ha-typegen/generate`) */
export async function generate(source: HassSource, options: GenerateOptions = {}): Promise<string> {
  return generateFromSnapshot(await fetchSnapshot(source, { services: options.services }), options)
}
