import type { ArchiveEntry } from './archive.ts'

// archive is the args handed to nvim, which m.ts stores in the mr archive
export type MoResult = { output: string; archive: string[] }

// a selection item is "N" or an inclusive range "A-B"
const expand = (item: string): number[] => {
  const match = item.match(/^(\d+)(?:-(\d+))?$/)
  const a = Number(match?.[1])
  const b = Number(match?.[2] ?? a)
  if (!match || a > b) {
    throw new Error(`bad selection '${item}' (expected e.g. 3, 1,4 or 6-10)`)
  }
  return Array.from({ length: b - a + 1 }, (_, i) => a + i)
}

// mo's selection, e.g. "3" or "1,4,6-10": the chosen results, in the order
// typed, each result once
const select = (spec: string, archive: ArchiveEntry[]): ArchiveEntry[] =>
  [...new Set(spec.split(',').flatMap(expand))].map((n) => {
    const res = archive[n - 1]
    if (!res) {
      throw new Error(`no result ${n} (last search had ${archive.length})`)
    }
    return res
  })

const openOne = (res: ArchiveEntry) => res.n === undefined ? [res.file] : [`+${res.n}`, res.file]

const openFiles = (entries: ArchiveEntry[]) => [...new Set(entries.map(({ file }) => file))]

// nvim applies every +N to the first file, so several matches with lines go
// into a quickfix list instead (:cnext / :cprev step through them)
const openQuickfix = (entries: ArchiveEntry[]) => {
  // inside a Vim single-quoted string, ' is written ''
  const vimString = (s: string) => `'${s.replaceAll("'", "''")}'`
  const items = entries.map(({ file, n }) => `{'filename': ${vimString(file)}, 'lnum': ${n ?? 1}}`)
  return ['-c', `call setqflist([${items.join(', ')}])`, '-c', 'cfirst']
}

const openMany = (entries: ArchiveEntry[]) =>
  entries.some(({ n }) => n !== undefined) ? openQuickfix(entries) : openFiles(entries)

class Mo {
  static run(args: string[], archive: ArchiveEntry[]): MoResult {
    const selected = args[0] ? select(args[0], archive) : archive
    const strs = !args[0]
      ? openFiles(selected)
      : selected.length === 1
      ? openOne(selected[0])
      : openMany(selected)
    return { output: strs.join(' '), archive: strs }
  }
}

export default Mo
