import { readArchiveFile, writeArchiveFile } from './archive_file.ts'

export type ArchiveEntry = { file: string; n?: number }

export type ArchiveName = 'mr' | 'mo'

// mr holds the args last handed to nvim (from m or mo), mo holds the last mg/mf results
type Archives = {
  mr: string[]
  mo: ArchiveEntry[]
}

const fullFile = (f: ArchiveName) => `${Deno.env.get('HOME')}/.m-archive/${f}.json`

class Archive {
  static async write<A extends ArchiveName>(archive: A, contents?: Archives[A]) {
    if (!['mr', 'mo'].includes(archive)) {
      throw `unknown archive: ${archive}`
    }
    if (contents) {
      await writeArchiveFile(fullFile(archive), contents)
    }
  }

  static async read<A extends ArchiveName>(archive: A): Promise<Archives[A]> {
    if (!['mr', 'mo'].includes(archive)) {
      throw `unknown archive: ${archive}`
    }
    return await readArchiveFile(fullFile(archive))
  }
}

export default Archive
