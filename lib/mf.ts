// archive is the bare file paths fd printed, not ArchiveEntry objects
export type MfResult = { output: string[]; archive?: string[] }

class Mf {
  static async run(args: string[]): Promise<MfResult> {
    const command = new Deno.Command('fd', { args })
    const { stdout } = await command.output()
    const formattedStdout = new TextDecoder().decode(stdout).trim().split('\n').filter((l) => l)
    if (formattedStdout.length === 0) {
      return { output: ['No results'] }
    }
    return {
      output: formattedStdout.map((line, index) => `  ${index + 1}\t${line}`),
      archive: formattedStdout
    }
  }
}

export default Mf
