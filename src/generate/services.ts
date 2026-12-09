import type { HassService } from 'home-assistant-js-websocket'
import type { HassSnapshot } from '../snapshot.js'
import type { EntityIdEntry } from './entities.js'
import { jsdocLines, joinParagraphs } from './jsdoc.js'
import type { Section } from './section.js'
import { isObject, json, SelectorTypeMapper } from './selector.js'
import { responseTypes } from '../responses/table.js'
import { byCodePoint } from './util.js'

export interface ServiceOptions {
  /** Generate service types (default `true`); `false` omits `HassServiceRegistry` entirely (CLI `--no-services`) */
  services?: boolean
  /** Only include services of these domains. Empty/unset = all. In strict mode, others are not callable. */
  serviceDomains?: string[]
}

type Field = HassService['fields'][string]

/** Fields with collapsible sections (`{ collapsed, fields }`, no selector) flattened into one list */
function flattenFields(fields: Record<string, unknown>): [string, Field][] {
  return Object.entries(fields).flatMap(([key, f]): [string, Field][] =>
    isObject(f) && !('selector' in f) && isObject(f.fields) ? flattenFields(f.fields) : [[key, f as Field]],
  )
}

/** Shared head of service and field docs: bold name, then description */
const nameAndDescription = (d: { name?: string; description?: string }) => [
  d.name ? [`**${d.name}**`] : [],
  d.description ? d.description.split('\n') : [],
]

function serviceDocs(s: HassService): string[] {
  const response = s.response ? [`- Response: ${s.response.optional ? 'optional' : 'always'}`] : []
  return joinParagraphs(...nameAndDescription(s), response)
}

function fieldDocs(f: Field): string[] {
  const details: [string, unknown][] = [
    ['Example', f.example],
    ['Default', f.default],
  ]
  const lines = details.filter(([, v]) => v !== undefined).map(([k, v]) => `- ${k}: ${json(v)}`)
  return joinParagraphs(...nameAndDescription(f), lines)
}

/** Curated response type for service `name` (recording it for import), else `unknown` */
function responseType(name: string, imports: Set<string>): string {
  const type = responseTypes[name]
  if (!type) return 'unknown'
  imports.add(type)
  return type
}

function unionLines(key: string, members: string[]): string[] {
  if (!members.length) return [`    ${key}: never;`]
  if (members.length <= 3) return [`    ${key}: ${members.join(' | ')};`]
  return [`    ${key}:`, ...members.map((m, i) => `        | ${m}${i === members.length - 1 ? ';' : ''}`)]
}

/**
 * The `HassServiceRegistry` augmentation (`'domain.service': { data, target?, response? }`) and, for
 * integration-filtered entity selectors, `HassIntegrationEntityRegistry` (limited to `entities`, the included ones).
 */
export function serviceSection(
  snapshot: HassSnapshot,
  entities: EntityIdEntry[],
  options: ServiceOptions = {},
): Section {
  if (options.services === false) return { lines: [] }
  const wanted = options.serviceDomains?.length ? new Set(options.serviceDomains) : undefined
  const mapper = new SelectorTypeMapper()
  const responseImports = new Set<string>()

  const services: [string, HassService][] = Object.entries(snapshot.services)
    .filter(([domain]) => !wanted || wanted.has(domain))
    .flatMap(([domain, domainServices]) =>
      Object.entries(domainServices).map(([service, s]): [string, HassService] => [
        `${domain}.${service}`,
        s,
      ]),
    )
    .sort(([a], [b]) => byCodePoint(a, b))

  const lines = services.flatMap(([name, s]) => {
    const fields = flattenFields(s.fields ?? {}).flatMap(([key, f]) => [
      ...jsdocLines(fieldDocs(f), 12),
      `            ${json(key)}${f.required ? '' : '?'}: ${mapper.selector(f.selector)};`,
    ])
    return [
      ...jsdocLines(serviceDocs(s)),
      `    ${json(name)}: {`,
      ...(fields.length ? ['        data: {', ...fields, '        };'] : ['        data: {};']),
      ...(s.target != null ? [`        target: ${mapper.target(s.target)};`] : []),
      ...(s.response ? [`        response: ${responseType(name, responseImports)};`] : []),
      '    };',
    ]
  })

  const section = ['interface HassServiceRegistry {', ...lines, '}']
  const imports = [...mapper.helpers, ...responseImports]
  if (!mapper.integrations.size) return { imports, lines: section }

  const included = new Set(entities.map((e) => e.entity_id))
  const integrationLines = [...mapper.integrations].sort(byCodePoint).flatMap((integration) => {
    const ids = snapshot.entities
      .filter((e) => e.platform === integration && included.has(e.entity_id))
      .map((e) => e.entity_id)
      .sort(byCodePoint)
    return unionLines(
      json(integration),
      ids.map((id) => json(id)),
    )
  })
  return {
    imports,
    lines: [...section, 'interface HassIntegrationEntityRegistry {', ...integrationLines, '}'],
  }
}
