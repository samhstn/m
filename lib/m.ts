class M {
  static run(args: string[]): [string, string[] | undefined] {
    // no args just opens nvim, so there's nothing to record for mr
    return [args.join(' '), args.length > 0 ? args : undefined]
  }
}

export default M
