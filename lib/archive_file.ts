type ReadFs = {
  readTextFile: (path: string) => Promise<string>
}

type WriteFs = {
  mkdir: (path: string, options: { recursive: boolean }) => Promise<void>
  writeTextFile: (path: string, data: string) => Promise<void>
}

// A missing archive file is treated as an empty archive. Any other error
// (permissions, corrupt JSON, ...) is left to surface.
export const readArchiveFile = async (path: string, fs: ReadFs = Deno) => {
  let contentsStr
  try {
    contentsStr = await fs.readTextFile(path)
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) {
      return []
    }
    throw e
  }
  return JSON.parse(contentsStr)
}

// Creates the archive directory if needed, so the first write on a fresh
// install doesn't fail.
export const writeArchiveFile = async (path: string, contents: unknown, fs: WriteFs = Deno) => {
  await fs.mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  await fs.writeTextFile(path, JSON.stringify(contents))
}
