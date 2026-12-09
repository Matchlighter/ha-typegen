import type { HassSnapshot } from '../snapshot.js'
import { jsdocLines, joinParagraphs } from './jsdoc.js'
import type { Section } from './section.js'
import { byCodePoint, byId } from './util.js'

interface RegistryItem {
  id: string
  name: string
  aliases: string[]
  docs: string[]
}

function registry(name: string, items: RegistryItem[]): string[] {
  const lines = [...items]
    .sort((a, b) => byCodePoint(a.id, b.id))
    .flatMap(({ id, name, aliases, docs }) => {
      const props = [`name: ${JSON.stringify(name)}`]
      if (aliases.length) props.push(`aliases: [${aliases.map((a) => JSON.stringify(a)).join(', ')}]`)
      return [...jsdocLines(docs), `    ${JSON.stringify(id)}: { ${props.join('; ')} };`]
    })
  return [`interface ${name} {`, ...lines, '}']
}

/**
 * `HassAreaRegistry` / `HassFloorRegistry` / `HassLabelRegistry` augmentations (`id: { name, aliases? }`).
 * Not label-filtered: refs cover every area/floor/label (unknown refs are type errors in strict mode).
 */
export function registrySection(snapshot: HassSnapshot): Section {
  const floors = byId(snapshot.floors, (f) => f.floor_id)
  const areas = snapshot.areas.map((a) => {
    const floor = a.floor_id ? floors.get(a.floor_id) : undefined
    return {
      id: a.area_id,
      name: a.name,
      aliases: a.aliases,
      docs: joinParagraphs([`**${a.name}**`], floor ? [`- Floor: ${floor.name}`] : []),
    }
  })
  const floorItems = snapshot.floors.map((f) => ({
    id: f.floor_id,
    name: f.name,
    aliases: f.aliases,
    docs: joinParagraphs([`**${f.name}**`], f.level != null ? [`- Level: ${f.level}`] : []),
  }))
  const labels = snapshot.labels.map((l) => ({
    id: l.label_id,
    name: l.name,
    aliases: [],
    docs: joinParagraphs([`**${l.name}**`], l.description ? [l.description] : []),
  }))
  return {
    lines: [
      ...registry('HassAreaRegistry', areas),
      ...registry('HassFloorRegistry', floorItems),
      ...registry('HassLabelRegistry', labels),
    ],
  }
}
