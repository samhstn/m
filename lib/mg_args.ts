// Turns mg's arguments into rg arguments. Mirrors the zsh `getopts ":clE"`
// guard in m.zsh: flags may be separate (-c -l) or grouped (-cl), parsing
// stops at the first non-flag argument, and `--` ends the flags so the
// pattern can start with `-`.
export const parseArgs = (args: string[]) => {
  let regex = false
  let caseSensitive = false
  let filesOnly = false
  let i = 0
  for (; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--' || !arg.startsWith('-') || arg === '-') {
      break
    }
    for (const flag of arg.slice(1)) {
      if (flag === 'E') {
        regex = true
      } else if (flag === 'c') {
        caseSensitive = true
      } else if (flag === 'l') {
        filesOnly = true
      } else {
        throw `unknown flag: -${flag}`
      }
    }
  }
  return {
    filesOnly,
    rgArgs: [
      ...(regex ? [] : ['--fixed-strings', caseSensitive ? '--case-sensitive' : '--smart-case']),
      ...(filesOnly ? ['--files-with-matches'] : ['--json']),
      ...args.slice(i)
    ]
  }
}
