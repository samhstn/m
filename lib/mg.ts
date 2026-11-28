import { formatLine } from './utils.ts'
import { parseArgs } from './mg_args.ts'

class Mg {
  static async run(args) {
    const { filesOnly, rgArgs } = parseArgs(args)
    const command = new Deno.Command('rg', { args: rgArgs })
    const { stdout } = await command.output()
    const formattedStdout = new TextDecoder().decode(stdout).trim().split('\n').filter(l => l)
    let commandData
    if (filesOnly) {
      commandData = formattedStdout.map((file) => ({ file }))
    } else {
      commandData = 
        formattedStdout
          .map(line => JSON.parse(line))
          .filter(line => line.type === 'match')
          .map(({ data }) => {
            return {
              file: data.path.text,
              n: data.line_number,
              match: data.lines.text.replace(/\n$/, ''),
              submatches: data.submatches.map(s => ({ start: s.start, end: s.end }))
            }
          })
    }

    if (commandData.length === 0) {
      return [['No results']]
    }

    return [
      commandData.map(formatLine),
      commandData.map(line => {
        return {
          file: line.file,
          ...(
            line.n
              ? { n: line.n }
              : {}
          )
        }
      })
    ]
  }
}

export default Mg
