import { readArchiveFile, writeArchiveFile } from './archive_file.ts'

const fullFile = (f) => `${Deno.env.get('HOME')}/.m-archive/${f}.json`

class Archive {
  static async write(archive, contents) {
    if (!['mr', 'mo'].includes(archive)) {
      throw `unknown archive: ${archive}`
    }
    if (contents) {
      await writeArchiveFile(fullFile(archive), contents)
    }
  }

  static async read(archive) {
    if (!['mr', 'mo'].includes(archive)) {
      throw `unknown archive: ${archive}`
    }
    return await readArchiveFile(fullFile(archive))
  }
}

export default Archive
