import Archive, { type ArchiveEntry } from './lib/archive.ts'
import Mg from './lib/mg.ts'
import Mf from './lib/mf.ts'
import Mo from './lib/mo.ts'

const [head, ...tail] = Deno.args

switch (head) {
  case 'm':
    await Archive.write('mr', tail)
    console.log(tail.join(' '))
    break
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
    const { output, archive } = Mo.run(tail, await Archive.read('mo'))
    await Archive.write('mr', archive)
    console.log(output)
    break
  }
  case 'mr': {
    const archive = await Archive.read('mr')
    console.log(archive.join(' '))
    break
  }
  default:
    console.log('unknown!')
}
