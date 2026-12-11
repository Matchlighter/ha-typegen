// Type-check cost on a large house (htg-8lq): inferring a helper's domain `D` from an expected entity-ID type (eg
// `<D extends string>(id: string) => HassEntityIdLike<D>` passed where a `HassEntityIdLike` is expected) must stay
// linear in the registry size. It was quadratic: minutes per call on ~2k IDs. Compiles against the built package (needs
// a prior build). TS counts no inference work (instantiations stayed linear, ~220 per ID, while the check took 5 min),
// so this bounds the check time too, with a wide margin: ~4 s now vs minutes when broken.
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('..', import.meta.url))
const file = '/virtual/use.ts'
const DOMAINS = [
  'sensor',
  'switch',
  'number',
  'button',
  'select',
  'binary_sensor',
  'light',
  'media_player',
  'cover',
]

function check(n: number, { loose = false } = {}) {
  const ids = Array.from({ length: n }, (_, i) => `'${DOMAINS[i % DOMAINS.length]}.e_${i}': true`).join('\n')
  const src = `import type { HassEntityIdLike, HassIntegrationEntityIdLike } from 'ha-typegen'
declare module 'ha-typegen' {
  ${loose ? 'interface HassTypegenConfig { loose: true }' : ''}
  interface HassEntityIdRegistry { ${ids} }
  interface HassIntegrationEntityRegistry { esphome: ${Array.from({ length: n / 2 }, (_, i) => `'${DOMAINS[(2 * i) % DOMAINS.length]}.e_${2 * i}'`).join(' | ')} }
}
const asEntityId = <D extends string = string>(id: string): HassEntityIdLike<D> => id as HassEntityIdLike<D>
const asEsphome = <D extends string = string>(id: string): HassIntegrationEntityIdLike<'esphome', D> =>
  id as HassIntegrationEntityIdLike<'esphome', D>
declare function any(id: HassEntityIdLike): void
declare function light(id: HassEntityIdLike<'light'>): void
declare function many(...ids: HassEntityIdLike[]): void
declare function esphome(id: HassIntegrationEntityIdLike<'esphome'>): void
declare function inferDomain<D extends string>(id: HassEntityIdLike<D>): D
declare const id: string
any(asEntityId(id))
light(asEntityId(id))
many(...[id].map(asEntityId))
esphome(asEsphome(id))
export const domain: 'light' = inferDomain('light.e_6')
export const known: HassEntityIdLike<'light'> = 'light.e_6'
// @ts-expect-error an ID of another domain
export const wrong: HassEntityIdLike<'light'> = 'sensor.e_0'
`
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noEmit: true,
    types: [],
    paths: { 'ha-typegen': [`${root}dist/index.d.ts`] },
  }
  const host = ts.createCompilerHost(options)
  const getSourceFile = host.getSourceFile
  host.getSourceFile = (name, lang, ...rest) =>
    name === file ? ts.createSourceFile(file, src, lang) : getSourceFile(name, lang, ...rest)
  const fileExists = host.fileExists
  host.fileExists = (name) => name === file || fileExists(name)
  const program = ts.createProgram([file], options, host)
  const start = performance.now()
  const errors = ts
    .getPreEmitDiagnostics(program)
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
  // Internal (what `--extendedDiagnostics` prints), untyped.
  const checker = program.getTypeChecker() as ts.TypeChecker & { getInstantiationCount(): number }
  return { errors, ms: performance.now() - start, instantiations: checker.getInstantiationCount() }
}

const IDS = 3000

describe(`type-check cost on a large registry (${IDS} entity IDs)`, () => {
  it.each([
    ['strict', false],
    ['loose', true],
  ])('%s: inferring a domain from an expected ID type stays fast', { timeout: 600_000 }, (_, loose) => {
    const { errors, ms, instantiations } = check(IDS, { loose })
    expect(errors).toEqual([])
    expect(instantiations).toBeLessThan(300 * IDS)
    expect(ms).toBeLessThan(15_000)
  })
})
