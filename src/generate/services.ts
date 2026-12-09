import type { HassService } from 'home-assistant-js-websocket'
import type { HassSnapshot } from '../snapshot.js'
import { collectEntities, type EntityOptions } from './entities.js'
import { jsdocLines } from './jsdoc.js'
import type { Section } from './section.js'

export interface ServiceOptions {
  /** Generate service types (default `true`); `false` omits `HassServiceRegistry` entirely (CLI `--no-services`) */
  services?: boolean
  /** Only include services of these domains. Empty/unset = all. */
  serviceDomains?: string[]
}

type Field = HassService['fields'][string]
type Cfg = Record<string, unknown>

/** Entity filter of entity/target selectors (`domain` and `integration` are used; others don't narrow) */
interface EntityFilter {
  domain?: string | readonly string[]
  integration?: string
}

const str = JSON.stringify
const toArray = <T>(v: T | readonly T[] | undefined | null): T[] =>
  v == null ? [] : Array.isArray(v) ? [...(v as T[])] : [v as T]
const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
const isObject = (v: unknown): v is Cfg => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Fields with collapsible sections (`{ collapsed, fields }`, no selector) flattened into one list */
function flattenFields(fields: Cfg): [string, Field][] {
  return Object.entries(fields).flatMap(([key, f]): [string, Field][] =>
    isObject(f) && !('selector' in f) && isObject(f.fields) ? flattenFields(f.fields) : [[key, f as Field]],
  )
}

/** `T[]`, parenthesising a top-level union */
function arrayOf(type: string): string {
  let depth = 0
  for (let i = 0; i < type.length; i++) {
    const c = type[i]
    if (c === '<' || c === '(' || c === '[' || c === '{') depth++
    else if (c === '>' || c === ')' || c === ']' || c === '}') depth--
    else if (c === '|' && depth === 0) return `(${type})[]`
  }
  return `${type}[]`
}

class ServiceTypeMapper {
  /** Integrations referenced by entity filters (emitted in `HassIntegrationEntityRegistry`) */
  readonly integrations = new Set<string>()
  /** `ha-typegen` helper types referenced (to be imported by the generated file) */
  readonly helpers = new Set<string>()

  /** Reference to a `ha-typegen` helper type */
  private h(name: string): string {
    this.helpers.add(name)
    return name
  }

  /** Type expression of the entity IDs matching any of `filters`; `undefined` if they don't narrow (any entity) */
  entityIds(filters: EntityFilter[], include: string[] = []): string | undefined {
    const types = new Set<string>()
    for (const f of filters.length ? filters : [{}]) {
      const domains = toArray(f.domain)
      if (f.integration) {
        this.integrations.add(f.integration)
        const i = str(f.integration)
        for (const t of domains.length ? domains.map((d) => `<${i}, ${str(d)}>`) : [`<${i}>`])
          types.add(`${this.h('HassIntegrationEntityIds')}${t}`)
      } else if (domains.length) {
        for (const d of domains) types.add(`${this.h('HassEntityIdsOf')}<${str(d)}>`)
      } else {
        return undefined
      }
    }
    for (const id of include) types.add(str(id))
    return [...types].join(' | ')
  }

  target(target: unknown): string {
    const ids = isObject(target) ? this.entityIds(toArray(target.entity as EntityFilter)) : undefined
    return ids ? `${this.h('HassEntityServiceTarget')}<${ids}>` : this.h('HassEntityServiceTarget')
  }

  /** TS type of a field's value, from its selector (`unknown` for unknown selectors) */
  selector(selector: unknown): string {
    if (!isObject(selector)) return 'unknown'
    const [kind, rawCfg] = Object.entries(selector)[0] ?? []
    const cfg: Cfg = isObject(rawCfg) ? rawCfg : {}
    const many = (t: string) => (cfg.multiple ? arrayOf(t) : t)
    switch (kind) {
      case 'number':
      case 'color_temp':
        return 'number'
      case 'boolean':
        return 'boolean'
      case 'select': {
        const values = toArray(cfg.options as unknown[]).map((o) =>
          str(isObject(o) ? String(o.value) : String(o)),
        )
        const union = values.length ? [...new Set(values)].join(' | ') : 'string'
        return many(cfg.custom_value && values.length ? `${this.h('StringLike')}<${union}>` : union)
      }
      case 'constant':
        return isObject(rawCfg) && 'value' in rawCfg ? str(rawCfg.value) : 'unknown'
      case 'entity': {
        // Legacy form: filter keys directly on the selector config
        const filters = 'filter' in cfg ? toArray(cfg.filter as EntityFilter) : [cfg as EntityFilter]
        const ids = this.entityIds(filters, toArray(cfg.include_entities as string[]))
        return many(ids ? `${this.h('StringLike')}<${ids}>` : this.h('HassEntityIdLike'))
      }
      case 'area':
        return many(this.h('HassAreaIdLike'))
      case 'floor':
        return many(this.h('HassFloorIdLike'))
      case 'label':
        return many(this.h('HassLabelIdLike'))
      case 'target':
        return this.target(cfg)
      case 'duration':
        return this.h('HassDuration')
      case 'color_rgb':
        return this.h('HassColorRGB')
      case 'location':
        return this.h('HassLocation')
      case 'object':
        return many('Record<string, unknown>')
      case 'text':
      case 'device':
      case 'state':
      case 'statistic':
      case 'media_player':
        return many('string')
      case 'time':
      case 'date':
      case 'datetime':
      case 'template':
      case 'icon':
      case 'theme':
      case 'language':
      case 'country':
      case 'timezone':
      case 'attribute':
      case 'config_entry':
      case 'conversation_agent':
      case 'assist_pipeline':
      case 'addon':
      case 'app':
      case 'backup_location':
      case 'tts':
      case 'tts_voice':
      case 'stt':
      case 'navigation':
        return 'string'
      default:
        return 'unknown'
    }
  }
}

function serviceDocs(s: HassService): string[] {
  const docs: string[] = []
  if (s.name) docs.push(`**${s.name}**`)
  if (s.description) docs.push(...(docs.length ? [''] : []), ...s.description.split('\n'))
  if (s.response)
    docs.push(...(docs.length ? [''] : []), `- Response: ${s.response.optional ? 'optional' : 'always'}`)
  return docs
}

function fieldDocs(f: Field): string[] {
  const docs: string[] = []
  if (f.name) docs.push(`**${f.name}**`)
  if (f.description) docs.push(...(docs.length ? [''] : []), ...f.description.split('\n'))
  const details: [string, unknown][] = [
    ['Example', f.example],
    ['Default', f.default],
  ]
  const lines = details.filter(([, v]) => v !== undefined).map(([k, v]) => `- ${k}: ${str(v)}`)
  if (lines.length) docs.push(...(docs.length ? [''] : []), ...lines)
  return docs
}

function unionLines(key: string, members: string[]): string[] {
  if (!members.length) return [`    ${key}: never;`]
  if (members.length <= 3) return [`    ${key}: ${members.join(' | ')};`]
  return [`    ${key}:`, ...members.map((m, i) => `        | ${m}${i === members.length - 1 ? ';' : ''}`)]
}

/**
 * Lines (unindented) of the `HassServiceRegistry` augmentation (`'domain.service': { data, target?, response? }`)
 * and, for integration-filtered entity selectors, `HassIntegrationEntityRegistry`.
 */
export function serviceSection(
  snapshot: HassSnapshot,
  options: ServiceOptions & EntityOptions = {},
): Section {
  if (options.services === false) return { lines: [] }
  const wanted = options.serviceDomains?.length ? new Set(options.serviceDomains) : undefined
  const mapper = new ServiceTypeMapper()

  const entries: [string, HassService][] = Object.entries(snapshot.services)
    .filter(([domain]) => !wanted || wanted.has(domain))
    .flatMap(([domain, services]) =>
      Object.entries(services).map(([service, s]): [string, HassService] => [`${domain}.${service}`, s]),
    )
    .sort(([a], [b]) => byCodePoint(a, b))

  const lines = entries.flatMap(([name, s]) => {
    const fields = flattenFields(s.fields ?? {}).flatMap(([key, f]) => [
      ...jsdocLines(fieldDocs(f), 12),
      `            ${str(key)}${f.required ? '' : '?'}: ${mapper.selector(f.selector)};`,
    ])
    return [
      ...jsdocLines(serviceDocs(s)),
      `    ${str(name)}: {`,
      ...(fields.length ? ['        data: {', ...fields, '        };'] : ['        data: {};']),
      ...(s.target != null ? [`        target: ${mapper.target(s.target)};`] : []),
      ...(s.response ? ['        response: unknown;'] : []),
      '    };',
    ]
  })

  const section = ['interface HassServiceRegistry {', ...lines, '}']
  const imports = [...mapper.helpers]
  if (!mapper.integrations.size) return { imports, lines: section }

  const included = new Set(collectEntities(snapshot, options).map((e) => e.entity_id))
  const integrationLines = [...mapper.integrations].sort(byCodePoint).flatMap((integration) => {
    const ids = snapshot.entities
      .filter((e) => e.platform === integration && included.has(e.entity_id))
      .map((e) => e.entity_id)
      .sort(byCodePoint)
    return unionLines(
      str(integration),
      ids.map((id) => str(id)),
    )
  })
  return {
    imports,
    lines: [...section, 'interface HassIntegrationEntityRegistry {', ...integrationLines, '}'],
  }
}
