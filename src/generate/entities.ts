import { RegistryRefIndex } from '../ref-index.js'
import type { HassSnapshot } from '../snapshot.js'
import { jsdocLines, joinParagraphs } from './jsdoc.js'
import type { Section } from './section.js'
import { byCodePoint, byId } from './util.js'

export interface EntityOptions {
  /**
   * Only include entities with at least one of these labels, by ref (`HassLabelRef`: ID or name; `id:` / `name:`
   * force one). Empty/unset = all. In strict mode
   * this is an allowlist: entities left out are type errors (use `loose` to accept them).
   */
  labels?: string[]
}

export interface EntityIdEntry {
  entity_id: string
  /** JSDoc lines */
  docs: string[]
}

/** List the entities to include in the generated types, sorted by entity ID */
export function collectEntities(snapshot: HassSnapshot, options: EntityOptions = {}): EntityIdEntry[] {
  const registry = byId(snapshot.entities, (e) => e.entity_id)
  const devices = byId(snapshot.devices, (d) => d.id)
  const areas = byId(snapshot.areas, (a) => a.area_id)
  const labels = byId(snapshot.labels, (l) => l.label_id)

  let ids = snapshot.states.map((s) => s.entity_id)

  if (options.labels?.length) {
    const index = new RegistryRefIndex(snapshot.labels.map((l) => ({ id: l.label_id, name: l.name })))
    const labelIds = new Set(options.labels.flatMap((ref) => index.resolve(ref)))
    ids = ids.filter((id) => registry.get(id)?.labels.some((l) => labelIds.has(l)))
  }

  const states = byId(snapshot.states, (s) => s.entity_id)
  return ids.sort(byCodePoint).map((entity_id) => {
    const attrs = states.get(entity_id)?.attributes ?? {}
    const reg = registry.get(entity_id)
    const device = reg?.device_id ? devices.get(reg.device_id) : undefined
    const ownArea = reg?.area_id ? areas.get(reg.area_id)?.name : undefined
    const deviceArea = device?.area_id ? areas.get(device.area_id)?.name : undefined
    const area = reg?.area_id ? ownArea : deviceArea && `${deviceArea} (device)`
    const name = (attrs.friendly_name as string | undefined) || reg?.name || reg?.original_name

    const details: [string, unknown][] = [
      ['Area', area],
      ['Device', device && (device.name_by_user || device.name)],
      ['Integration', reg?.platform],
      ['Labels', reg?.labels.map((l) => labels.get(l)?.name ?? l).join(', ')],
      ['Device class', attrs.device_class],
      ['Unit', attrs.unit_of_measurement],
    ]
    const detailLines = details.filter(([, v]) => v).map(([k, v]) => `- ${k}: ${String(v)}`)
    return { entity_id, docs: joinParagraphs(name ? [`**${name}**`] : [], detailLines) }
  })
}

/** The `HassEntityIdRegistry` augmentation */
export function entitySection(entities: EntityIdEntry[]): Section {
  const members = entities.flatMap(({ entity_id, docs }) => [
    ...jsdocLines(docs),
    `    ${JSON.stringify(entity_id)}: true;`,
  ])
  return { lines: ['interface HassEntityIdRegistry {', ...members, '}'] }
}
