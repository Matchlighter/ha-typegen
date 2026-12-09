// Testable CLI core: no process/global access; all I/O comes in through `deps`.
import { parseArgs } from 'node:util'
import type { GenerateOptions, HassUrlSource } from './fetch/index.js'

export interface CliDeps {
  /** Fetch a snapshot and generate the `.d.ts` text (`ha-typegen/fetch`'s `generate`) */
  generate: (source: HassUrlSource, options: GenerateOptions) => Promise<string>
  writeFile: (path: string, content: string) => Promise<void>
  stdout: (text: string) => void
  stderr: (text: string) => void
}

const DEFAULT_OUT = 'ha-types.d.ts'

export const usage = `Usage: ha-typegen [options]

Generate TypeScript types from a live Home Assistant.

Environment:
  HASS_URL     Home Assistant base URL (overridden by --url)
  HASS_TOKEN   Long-lived access token (env only)

Options:
  --out <file>       Output file (default ${DEFAULT_OUT})
  --url <url>        Home Assistant URL (overrides HASS_URL)
  --labels <a,b>     Only include entities with one of these labels (ID or name)
  --domains <a,b>    Only include services of these domains
  --no-services      Omit service types
  --loose            Accept unknown entity IDs, service names and area/floor/label
                     refs (known ones are still checked)
  -h, --help         Show this help

Strict by default: anything not generated is a type error, so --labels and
--domains act as allowlists (entities/services left out are rejected). Add
--loose to allow them.
`

const list = (v: string | undefined) =>
  (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/** Run the CLI; resolves to the process exit code. */
export async function run(
  argv: string[],
  env: Record<string, string | undefined>,
  deps: CliDeps,
): Promise<number> {
  const fail = (msg: string) => {
    deps.stderr(`ha-typegen: ${msg}\n`)
    return 1
  }

  let values
  try {
    ;({ values } = parseArgs({
      args: argv,
      strict: true,
      options: {
        out: { type: 'string' },
        url: { type: 'string' },
        labels: { type: 'string' },
        domains: { type: 'string' },
        'no-services': { type: 'boolean' },
        loose: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    }))
  } catch (err) {
    return fail(`${err instanceof Error ? err.message.split('\n')[0] : String(err)} (see --help)`)
  }

  if (values.help) {
    deps.stdout(usage)
    return 0
  }

  const url = values.url || env.HASS_URL
  if (!url) return fail('missing Home Assistant URL (set HASS_URL or pass --url)')
  const token = env.HASS_TOKEN
  if (!token) return fail('missing access token (set HASS_TOKEN)')

  const out = values.out ?? DEFAULT_OUT
  let content: string
  try {
    content = await deps.generate(
      { url, token },
      {
        labels: list(values.labels),
        services: !values['no-services'],
        serviceDomains: list(values.domains),
        loose: !!values.loose,
      },
    )
  } catch (err) {
    return fail(err instanceof Error ? err.message : String(err))
  }

  try {
    await deps.writeFile(out, content)
  } catch (err) {
    return fail(`failed to write ${out}: ${err instanceof Error ? err.message : String(err)}`)
  }
  deps.stdout(`ha-typegen: wrote ${out}\n`)
  return 0
}
