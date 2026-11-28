import { formatLine } from './utils.ts'
import type { ArchiveEntry } from './archive.ts'
import { absolutePath } from './paths.ts'
import { parseArgs } from './mg_args.ts'

type Submatch = { start: number; end: number }

type Match = ArchiveEntry & {
  match?: string
  submatches?: Submatch[]
}

export type MgResult = { output: string[]; archive?: ArchiveEntry[] }

class Mg {
  static async run(args: string[]): Promise<MgResult> {
    const { filesOnly, rgArgs } = parseArgs(args)
    const command = new Deno.Command('rg', { args: rgArgs })
    const { stdout } = await command.output()
    const formattedStdout = new TextDecoder().decode(stdout).trim().split('\n').filter((l) => l)
    let commandData: Match[]
    if (filesOnly) {
      commandData = formattedStdout.map((file) => ({ file }))
    } else {
      commandData = formattedStdout
        .map((line) => JSON.parse(line))
        .filter((line) => line.type === 'match')
        .map(({ data }) => {
          return {
            file: data.path.text,
            n: data.line_number,
            match: data.lines.text.replace(/\n$/, ''),
            submatches: data.submatches.map((s: Submatch) => ({ start: s.start, end: s.end }))
          }
        })
    }

    if (commandData.length === 0) {
      return { output: ['No results'] }
    }

    return {
      output: commandData.map(formatLine),
      archive: commandData.map((line) => {
        return {
          file: absolutePath(Deno.cwd(), line.file),
          ...(
            line.n ? { n: line.n } : {}
          )
        }
      })
    }
  }
}

export default Mg
