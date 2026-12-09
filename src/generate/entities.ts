import type { HassSnapshot } from '../snapshot.js'

export interface EntityOptions {
  /** Only include entities with at least one of these labels (by label ID or name). Empty/unset = all. */
  labels?: string[]
}

export interface EntityIdEntry {
  entity_id: string
  /** JSDoc lines */
  docs: string[]
}

const byId = <T>(items: T[], key: (t: T) => string) => new Map(items.map((i) => [key(i), i]))

/** List the entities to include in the generated types, sorted by entity ID */
export function collectEntities(snapshot: HassSnapshot, options: EntityOptions = {}): EntityIdEntry[] {
  const registry = byId(snapshot.entities, (e) => e.entity_id)
  const devices = byId(snapshot.devices, (d) => d.id)
  const areas = byId(snapshot.areas, (a) => a.area_id)
  const labels = byId(snapshot.labels, (l) => l.label_id)

  let ids = snapshot.states.map((s) => s.entity_id)

  if (options.labels?.length) {
    const wanted = new Set(options.labels)
    const labelIds = new Set(
      snapshot.labels.filter((l) => wanted.has(l.label_id) || wanted.has(l.name)).map((l) => l.label_id),
    )
    ids = ids.filter((id) => registry.get(id)?.labels.some((l) => labelIds.has(l)))
  }

  const states = byId(snapshot.states, (s) => s.entity_id)
  return ids.sort().map((entity_id) => {
    const attrs = states.get(entity_id)?.attributes ?? {}
    const reg = registry.get(entity_id)
    const device = reg?.device_id ? devices.get(reg.device_id) : undefined
    const areaId = reg?.area_id ?? device?.area_id
    const name = (attrs.friendly_name as string | undefined) || reg?.name || reg?.original_name

    const docs: string[] = []
    if (name) docs.push(`**${name}**`, '')
    const details: [string, unknown][] = [
      ['Area', areaId && areas.get(areaId)?.name],
      ['Device', device && (device.name_by_user || device.name)],
      ['Integration', reg?.platform],
      ['Labels', reg?.labels.map((l) => labels.get(l)?.name ?? l).join(', ')],
      ['Device class', attrs.device_class],
      ['Unit', attrs.unit_of_measurement],
    ]
    for (const [k, v] of details) if (v) docs.push(`- ${k}: ${String(v)}`)
    return { entity_id, docs }
  })
}

/** Lines (unindented) of the `HassEntityIdRegistry` augmentation, for inclusion in the `declare module` block */
export function entitySection(entities: EntityIdEntry[]): string[] {
  const lines: string[] = []
  for (const { entity_id, docs } of entities) {
    if (docs.length) {
      lines.push('    /**')
      for (const d of docs) lines.push(`     * ${d.replaceAll('*/', '*\\/')}`.trimEnd())
      lines.push('     */')
    }
    lines.push(`    ${JSON.stringify(entity_id)}: true;`)
  }
  return ['interface HassEntityIdRegistry {', ...lines, '}']
}
