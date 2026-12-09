import { describe, expect, it } from 'vitest'
import { snapshotFixture } from '../../test/fixtures/snapshot.js'
import type { HassSnapshot } from '../snapshot.js'
import { registrySections } from './registries.js'

const text = (s: HassSnapshot) => registrySections(s).flat().join('\n')

describe('registrySections', () => {
  const out = text(snapshotFixture)

  it('emits area entries with name, aliases and floor docs', () => {
    expect(out).toContain('interface HassAreaRegistry {')
    expect(out).toContain(
      [
        '    /**',
        '     * **Kitchen**',
        '     *',
        '     * - Floor: Ground Floor',
        '     */',
        '    "kitchen": { name: "Kitchen"; aliases: ["Cooking Area"] };',
      ].join('\n'),
    )
    expect(out).toContain('    "garage": { name: "Garage" };')
  })

  it('emits floors with level and labels with description', () => {
    expect(out).toContain('interface HassFloorRegistry {')
    expect(out).toContain('- Level: 0')
    expect(out).toContain('"ground": { name: "Ground Floor"; aliases: ["Downstairs"] };')
    expect(out).toContain('interface HassLabelRegistry {')
    expect(out).toContain('All lights')
    expect(out).toContain('"label_lighting": { name: "Lighting" };')
  })

  it('escapes JSDoc terminators and sorts by id', () => {
    const snap = {
      ...snapshotFixture,
      areas: [
        { area_id: 'b', name: 'B */ x', aliases: [], floor_id: null },
        { area_id: 'a', name: 'A', aliases: [], floor_id: null },
      ],
    }
    const o = text(snap)
    expect(o).toContain('B *\\/ x')
    expect(o.indexOf('"a":')).toBeLessThan(o.indexOf('"b":'))
  })
})
