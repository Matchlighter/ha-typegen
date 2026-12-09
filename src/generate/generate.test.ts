import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { snapshotFixture } from '../../test/fixtures/snapshot.js'
import { generate } from './index.js'

const root = fileURLToPath(new URL('../..', import.meta.url))

describe('generate', () => {
  const out = generate(snapshotFixture)

  it('is a module augmenting ha-typegen', () => {
    expect(out).toContain('export {};')
    expect(out).toContain('declare module "ha-typegen" {')
    expect(out).toContain('"light.kitchen_ceiling": true;')
    expect(out).not.toContain('@td')
  })

  it('applies the labels filter', () => {
    const filtered = generate(snapshotFixture, { labels: ['Lighting'] })
    expect(filtered).toContain('"light.kitchen_ceiling"')
    expect(filtered).not.toContain('"sensor.living_room_temperature"')
  })

  it('compiles and augments the registry (needs a prior build)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'hatg-'))
    writeFileSync(join(dir, 'ha-types.d.ts'), out)
    writeFileSync(
      join(dir, 'use.ts'),
      `import type { HassAreaRef, HassFloorRef, HassLabelRef, HassEntityIds, HassLightIds } from 'ha-typegen'
const a: HassEntityIds = 'light.kitchen_ceiling'
const b: HassLightIds = 'light.kitchen_ceiling'
// @ts-expect-error unknown entity
const c: HassEntityIds = 'light.typo'
const area1: HassAreaRef = 'kitchen'
const area2: HassAreaRef = 'Kitchen'
const area3: HassAreaRef = 'name:Living Room'
const area4: HassAreaRef = 'id:garage'
// @ts-expect-error unknown area
const area5: HassAreaRef = 'Kithcen'
const floor1: HassFloorRef = 'Ground Floor'
// @ts-expect-error unknown floor
const floor2: HassFloorRef = 'attic'
const label1: HassLabelRef = 'label_lighting'
// @ts-expect-error unknown label
const label2: HassLabelRef = 'nope'
export { a, b, c, area1, area2, area3, area4, area5, floor1, floor2, label1, label2 }
`,
    )
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          strict: true,
          noEmit: true,
          skipLibCheck: false,
          paths: { 'ha-typegen': [join(root, 'dist/index.d.ts')] },
          types: [],
        },
        include: ['*.ts'],
      }),
    )
    execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', dir], {
      encoding: 'utf8',
    })
  })
})
