# Releasing m

A release is a git tag such as `v0.1.0` plus a GitHub Release published from it.
`install.sh` and `m-update` install the newest published release. They ignore
drafts and pre-releases, and fall back to `main` when there are no releases.

Versions follow [semantic versioning](https://semver.org): `vMAJOR.MINOR.PATCH`.

- **Patch** (`v0.1.1`): bug fixes only.
- **Minor** (`v0.2.0`): new commands or options. Existing usage keeps working.
- **Major** (`v1.0.0`): existing usage changes, e.g. a command is removed or behaves differently.

While the version is `v0.x`, minor releases may also contain breaking changes.

## 1. Check `main` is ready

```bash
git checkout main && git pull
gh run list --branch main --limit 1   # the latest CI run on main should be "success"
gh release list --limit 1             # the previous release, to pick the next version
```

## 2. Publish the release

**With the `gh` CLI**, run this from your checkout:

```bash
gh release create v0.1.0 --target main --title v0.1.0 --generate-notes
```

This creates the `v0.1.0` tag on `main` and publishes the release. Its notes
list the pull requests merged since the previous release. To review the notes
before anyone can install the release, add `--draft`. Then run
`gh release edit v0.1.0 --draft=false` to publish it.

**Or on github.com:**

1. Open <https://github.com/samhstn/m/releases/new>.
2. Click **Choose a tag**, type the new version (e.g. `v0.1.0`) and choose **Create new tag: v0.1.0 on publish**.
3. Set **Target** to `main`.
4. Set **Release title** to the version, e.g. `v0.1.0`.
5. Click **Generate release notes** and edit them if you like.
6. Leave **Set as a pre-release** unticked, and keep **Set as the latest release** ticked.
7. Click **Publish release**.

## 3. Check it installs

```bash
m-update && m-version   # in a terminal using an installed copy; should print v0.1.0
```

Or try a fresh install in a throwaway home directory, which leaves your real setup alone:

```bash
HOME=$(mktemp -d) sh -c 'curl -fsSL https://raw.githubusercontent.com/samhstn/m/main/install.sh | sh'
```

## Fixing a bad release

Releases are permanent for anyone who has already installed them, so don't
move or reuse a tag. Fix the problem on `main` and publish a new patch release,
e.g. `v0.1.1`. `m-update` will move everyone to it. Only delete a release if
nobody can have installed it yet: `gh release delete v0.1.1 --cleanup-tag`.
