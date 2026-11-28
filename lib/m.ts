// archive is what m records for mr; undefined means leave mr alone
export type MResult = { archive: string[] | undefined }

class M {
  static run(args: string[]): MResult {
    // no args just opens nvim, so there's nothing to record for mr
    return { archive: args.length > 0 ? args : undefined }
  }
}

export default M
