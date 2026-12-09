import type { HassSnapshot } from '../snapshot.js'
import { jsdocLines } from './jsdoc.js'

interface RegistryItem {
  id: string
  name: string
  aliases: string[]
  docs: string[]
}

function registry(name: string, items: RegistryItem[]): string[] {
  const lines = [...items]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .flatMap(({ id, name, aliases, docs }) => {
      const props = [`name: ${JSON.stringify(name)}`]
      if (aliases.length) props.push(`aliases: [${aliases.map((a) => JSON.stringify(a)).join(', ')}]`)
      return [...jsdocLines(docs), `    ${JSON.stringify(id)}: { ${props.join('; ')} };`]
    })
  return [`interface ${name} {`, ...lines, '}']
}

/**
 * `HassAreaRegistry` / `HassFloorRegistry` / `HassLabelRegistry` augmentations (`id: { name, aliases? }`).
 * Not label-filtered: refs should cover everything, since `*Like` types are lenient anyway.
 */
export function registrySections(snapshot: HassSnapshot): string[][] {
  const floors = new Map(snapshot.floors.map((f) => [f.floor_id, f]))
  const areas = snapshot.areas.map((a) => {
    const floor = a.floor_id ? floors.get(a.floor_id) : undefined
    return {
      id: a.area_id,
      name: a.name,
      aliases: a.aliases,
      docs: [`**${a.name}**`, ...(floor ? ['', `- Floor: ${floor.name}`] : [])],
    }
  })
  const floorItems = snapshot.floors.map((f) => ({
    id: f.floor_id,
    name: f.name,
    aliases: f.aliases,
    docs: [`**${f.name}**`, ...(f.level != null ? ['', `- Level: ${f.level}`] : [])],
  }))
  const labels = snapshot.labels.map((l) => ({
    id: l.label_id,
    name: l.name,
    aliases: [],
    docs: [`**${l.name}**`, ...(l.description ? ['', l.description] : [])],
  }))
  return [
    registry('HassAreaRegistry', areas),
    registry('HassFloorRegistry', floorItems),
    registry('HassLabelRegistry', labels),
  ]
}
