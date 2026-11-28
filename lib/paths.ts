// Archived paths must be absolute so mo/mr still open the right file after a cd.
// The file may not exist yet (m can create it), so this is pure string work, not realPath.
export const absolutePath = (cwd: string, file: string) => {
  const parts: string[] = []
  for (const part of (file.startsWith('/') ? file : `${cwd}/${file}`).split('/')) {
    if (part === '..') {
      parts.pop()
    } else if (part && part !== '.') {
      parts.push(part)
    }
  }
  return `/${parts.join('/')}`
}

// m args: +N line jumps and -flags pass through, everything else is a file.
export const absoluteArgs = (cwd: string, args: string[]) =>
  args.map((arg) => /^[+-]/.test(arg) ? arg : absolutePath(cwd, arg))
