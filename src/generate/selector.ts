// HA selector -> TS type expression (as text). Helper types referenced are collected for import by the generated file.

type Config = Record<string, unknown>

/** Entity filter of entity/target selectors (`domain` and `integration` are used; others don't narrow) */
interface EntityFilter {
  domain?: string | readonly string[]
  integration?: string
}

export const json = JSON.stringify
const toArray = <T>(v: T | readonly T[] | undefined | null): T[] =>
  v == null ? [] : Array.isArray(v) ? [...(v as T[])] : [v as T]
export const isObject = (v: unknown): v is Config => typeof v === 'object' && v !== null && !Array.isArray(v)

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

/**
 * Selectors whose type doesn't depend on their config, except `multiple` where `multiple: true` (arrays allowed).
 * `helper`: the type is a `ha-typegen` export.
 */
const staticSelectors = new Map<string, { type: string; multiple?: boolean; helper?: boolean }>(
  Object.entries({
    number: { type: 'number' },
    color_temp: { type: 'number' },
    boolean: { type: 'boolean' },
    area: { type: 'HassAreaIdLike', multiple: true, helper: true },
    floor: { type: 'HassFloorIdLike', multiple: true, helper: true },
    label: { type: 'HassLabelIdLike', multiple: true, helper: true },
    duration: { type: 'HassDuration', helper: true },
    color_rgb: { type: 'HassColorRGB', helper: true },
    location: { type: 'HassLocation', helper: true },
    object: { type: 'Record<string, unknown>', multiple: true },
    ...Object.fromEntries(
      ['text', 'device', 'state', 'statistic', 'media_player'].map((k) => [
        k,
        { type: 'string', multiple: true },
      ]),
    ),
    ...Object.fromEntries(
      [
        'time',
        'date',
        'datetime',
        'template',
        'icon',
        'theme',
        'language',
        'country',
        'timezone',
        'attribute',
        'config_entry',
        'conversation_agent',
        'assist_pipeline',
        'addon',
        'app',
        'backup_location',
        'tts',
        'tts_voice',
        'stt',
        'navigation',
      ].map((k) => [k, { type: 'string' }]),
    ),
  }),
)

export class SelectorTypeMapper {
  /** Integrations referenced by entity filters (emitted in `HassIntegrationEntityRegistry`) */
  readonly integrations = new Set<string>()
  /** `ha-typegen` helper types referenced (to be imported by the generated file) */
  readonly helpers = new Set<string>()

  /** Reference to a `ha-typegen` helper type */
  private ref(name: string): string {
    this.helpers.add(name)
    return name
  }

  /**
   * Type expression of the entity IDs accepted for `filters` (any filter may match), per mode (`*Like` types);
   * `undefined` if they don't narrow (any entity)
   */
  private entityIds(filters: EntityFilter[], include: string[] = []): string | undefined {
    const types = new Set<string>()
    for (const f of filters.length ? filters : [{}]) {
      const domains = toArray(f.domain)
      if (f.integration) {
        this.integrations.add(f.integration)
        const integration = json(f.integration)
        const args = domains.length
          ? domains.map((d) => `<${integration}, ${json(d)}>`)
          : [`<${integration}>`]
        for (const a of args) types.add(`${this.ref('HassIntegrationEntityIdLike')}${a}`)
      } else if (domains.length) {
        for (const d of domains) types.add(`${this.ref('HassEntityIdLike')}<${json(d)}>`)
      } else {
        return undefined
      }
    }
    for (const id of include) types.add(json(id))
    return [...types].join(' | ')
  }

  /** Type of a service `target` / target selector config */
  target(target: unknown): string {
    const ids = isObject(target) ? this.entityIds(toArray(target.entity as EntityFilter)) : undefined
    return ids ? `${this.ref('HassEntityServiceTarget')}<${ids}>` : this.ref('HassEntityServiceTarget')
  }

  /** TS type of a field's value, from its selector (`unknown` for unknown selectors) */
  selector(selector: unknown): string {
    if (!isObject(selector)) return 'unknown'
    const [kind = '', rawConfig] = Object.entries(selector)[0] ?? []
    const config: Config = isObject(rawConfig) ? rawConfig : {}
    const orMany = (t: string) => (config.multiple ? arrayOf(t) : t)

    const known = staticSelectors.get(kind)
    if (known) {
      const type = known.helper ? this.ref(known.type) : known.type
      return known.multiple ? orMany(type) : type
    }
    switch (kind) {
      case 'select': {
        const values = toArray(config.options as unknown[]).map((o) =>
          json(isObject(o) ? String(o.value) : String(o)),
        )
        const union = values.length ? [...new Set(values)].join(' | ') : 'string'
        return orMany(config.custom_value && values.length ? `${this.ref('StringLike')}<${union}>` : union)
      }
      case 'constant':
        return isObject(rawConfig) && 'value' in rawConfig ? json(rawConfig.value) : 'unknown'
      case 'entity': {
        // Legacy form: filter keys directly on the selector config
        const filters = 'filter' in config ? toArray(config.filter as EntityFilter) : [config as EntityFilter]
        const ids = this.entityIds(filters, toArray(config.include_entities as string[]))
        return orMany(ids ?? this.ref('HassEntityIdLike'))
      }
      case 'target':
        return this.target(config)
      default:
        return 'unknown'
    }
  }
}
