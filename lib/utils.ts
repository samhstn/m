const reset = '\x1b[0m'
const gold = '\x1b[38;5;136m'

type Line = {
  match?: string
  submatches?: Submatch[]
  file: string
}

type Submatch = {
  start: number
  end: number
}

export const formatLine = (line: Line, index: number) => {
  if (!line.match || !line.submatches) {
    return `  ${index + 1}\t${line.file}`
  }
  // rg reports submatch offsets in UTF-8 bytes, so slice bytes, not JS string indices
  const bytes = new TextEncoder().encode(line.match)
  const decoder = new TextDecoder()
  const slice = (from: number, to?: number) => decoder.decode(bytes.subarray(from, to))
  let match = ''
  let lastIndex = 0
  for (const { start, end } of line.submatches) {
    match += slice(lastIndex, start)
    match += gold + slice(start, end) + reset
    lastIndex = end
  }
  match += slice(lastIndex)

  return `  ${index + 1}\t${line.file}:${match}`
}
