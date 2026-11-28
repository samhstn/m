// The contract between m.ts and the zsh wrappers in m.zsh (m, mo, mr):
// on success m.ts prints nvim's arguments NUL-separated and exits 0, so an
// argument containing spaces stays one nvim argument; on failure it prints a
// one-line message to stderr and exits non-zero, and nvim is not launched.
// mg and mf print human-readable, newline-separated listings instead.

export const nvimArgs = (args: string[]) => args.join('\0')

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : String(err)
