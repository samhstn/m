import Archive, { type ArchiveEntry } from './lib/archive.ts'
import M from './lib/m.ts'
import Mg from './lib/mg.ts'
import Mf from './lib/mf.ts'
import Mo from './lib/mo.ts'
import { errorMessage, nvimArgs } from './lib/contract.ts'

const [head, ...tail] = Deno.args

// Contract with m.zsh (see lib/contract.ts): m, mo and mr print nvim's
// arguments NUL-separated and exit 0. Any failure, including an uncaught
// exception, prints a one-line message to stderr and exits 1.
const fail = (err: unknown) => {
  console.error(`${head ?? 'm'}: ${errorMessage(err)}`)
  Deno.exit(1)
}
globalThis.addEventListener('error', (e) => {
  e.preventDefault()
  fail(e.error)
})
globalThis.addEventListener('unhandledrejection', (e) => {
  e.preventDefault()
  fail(e.reason)
})

switch (head) {
  case 'm': {
    const { archive } = M.run(tail)
    await Archive.write('mr', archive)
    console.log(nvimArgs(tail))
    break
  }
  case 'mg': {
    const { output, archive } = await Mg.run(tail)
    await Archive.write('mo', archive)
    console.log(output.join('\n'))
    break
  }
  case 'mf': {
    const { output, archive } = await Mf.run(tail)
    // Mf archives bare file paths rather than ArchiveEntry objects; this cast
    // keeps that existing behaviour as-is until it is fixed separately
    await Archive.write('mo', archive as unknown as ArchiveEntry[] | undefined)
    console.log(output.join('\n'))
    break
  }
  case 'mo': {
    const { archive } = Mo.run(tail, await Archive.read('mo'))
    await Archive.write('mr', archive)
    console.log(nvimArgs(archive))
    break
  }
  case 'mr': {
    const archive = await Archive.read('mr')
    console.log(nvimArgs(archive))
    break
  }
  default:
    throw `unknown command: ${head ?? '(none)'}; usage: m.ts <m|mg|mf|mo|mr> [args...]`
}
