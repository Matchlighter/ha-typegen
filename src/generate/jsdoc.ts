/** Lines of an indented JSDoc block from text lines; comment terminators are escaped. Empty input = no block. */
export function jsdocLines(docs: string[], indent = 4): string[] {
  if (!docs.length) return []
  const pad = ' '.repeat(indent)
  return [`${pad}/**`, ...docs.map((d) => `${pad} * ${d.replaceAll('*/', '*\\/')}`.trimEnd()), `${pad} */`]
}
