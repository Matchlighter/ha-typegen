// Loose mode must still suggest known IDs: *Like types must not absorb them into a plain `string` / pattern. Uses the
// TS language service against the built package (needs a prior build).
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('..', import.meta.url))
const file = '/virtual/use.ts'

function completions(type: string): string[] | undefined {
  const head = `import type * as T from 'ha-typegen'
declare module 'ha-typegen' {
  interface HassTypegenConfig { loose: true }
  interface HassEntityIdRegistry { 'light.kitchen': true; 'sensor.temp': true }
  interface HassAreaRegistry { kitchen: { name: 'Kitchen' } }
  interface HassServiceRegistry { 'light.turn_on': { data: {} } }
}
export const x: ${type} = '`
  const src = `${head}'`
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    types: [],
    paths: { 'ha-typegen': [`${root}dist/index.d.ts`] },
  }
  const read = (name: string) => (name === file ? src : ts.sys.readFile(name))
  const service = ts.createLanguageService({
    getScriptFileNames: () => [file],
    getScriptVersion: () => '1',
    getScriptSnapshot: (name) => {
      const text = read(name)
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text)
    },
    getCurrentDirectory: () => root,
    getCompilationSettings: () => options,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    fileExists: (name) => name === file || ts.sys.fileExists(name),
    readFile: read,
  })
  return service.getCompletionsAtPosition(file, head.length, {})?.entries.map((e) => e.name)
}

describe('loose mode suggests known values', () => {
  it.each([
    ['T.HassEntityIdLike', ['light.kitchen', 'sensor.temp']],
    ["T.HassEntityIdLike<'light'>", ['light.kitchen']],
    ['T.HassAreaIdLike', ['kitchen']],
    ['T.HassServiceNameLike', ['light.turn_on']],
  ])('%s', (type, expected) => {
    expect(completions(type)).toEqual(expected)
  })
})
