import type { ArchiveEntry } from './archive.ts'

// archive is the args handed to nvim, which m.ts stores in the mr archive
export type MoResult = { output: string; archive: string[] }

class Mo {
  static run(args: string[], archive: ArchiveEntry[]): MoResult {
    if (args[0]) {
      const n = parseInt(args[0])
      const res = archive[n - 1]
      if (!res) {
        throw new Error(`no result ${n} (last search had ${archive.length})`)
      }
      let strs: string[]
      if (res.n === undefined) {
        strs = [res.file]
      } else {
        strs = [`+${res.n}`, res.file]
      }
      return { output: strs.join(' '), archive: strs }
    } else {
      const files = [...new Set(archive.map(({ file }) => file))]
      return { output: files.join(' '), archive: files }
    }
  }
}

export default Mo
