/** Lines of an indented JSDoc block from text lines; comment terminators are escaped. Empty input = no block. */
export function jsdocLines(docs: string[], indent = 4): string[] {
  if (!docs.length) return []
  const pad = ' '.repeat(indent)
  return [`${pad}/**`, ...docs.map((d) => `${pad} * ${d.replaceAll('*/', '*\\/')}`.trimEnd()), `${pad} */`]
}

/** Doc paragraphs (each a list of lines) joined by blank lines; empty paragraphs are skipped */
export function joinParagraphs(...paragraphs: string[][]): string[] {
  return paragraphs.filter((p) => p.length).flatMap((p, i) => (i ? ['', ...p] : p))
}
