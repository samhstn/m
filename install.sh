#!/bin/sh
# Installs or updates m (https://github.com/samhstn/m):
#
#   curl -fsSL https://raw.githubusercontent.com/samhstn/m/main/install.sh | sh
#
# It clones m into ~/.m, checks out the latest GitHub release and adds a line
# to your .zshrc that loads m. Running it again updates an existing install.
#
# Optional settings:
#   M_VERSION=v0.2.0      install this release instead of the latest (or "main")
#   M_INSTALL_DIR=<dir>   install somewhere other than ~/.m
#   M_NO_MODIFY_ZSHRC=1   leave .zshrc alone and print the line to add instead
set -eu

repo=${M_REPO:-samhstn/m}
repo_url=${M_REPO_URL:-https://github.com/$repo.git}
dir=${M_INSTALL_DIR:-$HOME/.m}
zshrc=${ZDOTDIR:-$HOME}/.zshrc

say() { printf 'm: %s\n' "$*"; }
warn() { printf 'm: warning: %s\n' "$*" >&2; }
die() {
  printf 'm: error: %s\n' "$*" >&2
  exit 1
}

# m needs these when it runs, not to install, so a missing one is a warning
check_requirements() {
  command -v zsh >/dev/null 2>&1 || warn "zsh not found: m is a set of zsh functions"
  if command -v deno >/dev/null 2>&1; then
    deno_major=$(deno --version | sed -n 's/^deno \([0-9][0-9]*\)\..*/\1/p')
    [ "${deno_major:-0}" -ge 2 ] || warn "m needs Deno 2 or later, found: $(deno --version | head -n 1)"
  else
    warn "deno not found, install it from https://deno.com"
  fi
  for tool in rg fd nvim; do
    command -v "$tool" >/dev/null 2>&1 || warn "$tool not found, m needs it"
  done
}

# The tag of the latest published GitHub release (drafts and pre-releases are
# excluded), or nothing if there is none or GitHub can't be reached.
latest_release() {
  command -v curl >/dev/null 2>&1 || return 0
  curl -fsSL "https://api.github.com/repos/$repo/releases/latest" 2>/dev/null |
    sed -n 's/^ *"tag_name": *"\([^"]*\)".*/\1/p' | head -n 1
}

command -v git >/dev/null 2>&1 || die "git is required to install m"
check_requirements

if [ -e "$dir/.git" ]; then
  [ -z "$(git -C "$dir" status --porcelain)" ] ||
    die "$dir has local changes, commit or discard them and run this again"
elif [ -e "$dir" ]; then
  die "$dir already exists and isn't a git clone, move it or set M_INSTALL_DIR"
fi

version=${M_VERSION:-$(latest_release)}
if [ -z "$version" ]; then
  warn "couldn't find a GitHub release of $repo, installing the latest main instead"
  version=main
fi

if [ -e "$dir/.git" ]; then
  say "updating $dir"
  git -C "$dir" fetch --quiet --tags --force origin
else
  say "installing into $dir"
  git clone --quiet "$repo_url" "$dir"
fi

if [ "$version" = main ]; then
  git -C "$dir" checkout --quiet main
  git -C "$dir" merge --quiet --ff-only origin/main
else
  git -C "$dir" rev-parse --quiet --verify "refs/tags/$version^{commit}" >/dev/null ||
    die "no release $version in $repo_url"
  git -C "$dir" -c advice.detachedHead=false checkout --quiet "refs/tags/$version"
fi
# marks this clone as installed (not a development checkout), for m-update
git -C "$dir" config m.installed true

line="source \"$dir/m.zsh\""
reload_hint="open a new terminal, or run: source $zshrc"
if [ "${_M_UPDATING:-}" = 1 ]; then
  : # m-update: the shell already loads m
elif [ "${M_NO_MODIFY_ZSHRC:-}" = 1 ]; then
  say "left $zshrc alone, add this line to load m: $line"
  reload_hint=
elif [ -f "$zshrc" ] && grep -qxF "$line" "$zshrc"; then
  say "$zshrc already loads m"
else
  if [ -f "$zshrc" ] && grep -qE '(^|/)m\.zsh' "$zshrc"; then
    warn "$zshrc already mentions an m.zsh, check m isn't loaded twice"
  fi
  printf '\n# m: https://github.com/%s\n%s\n' "$repo" "$line" >>"$zshrc"
  say "added m to $zshrc"
fi

say "installed m $(git -C "$dir" describe --tags --always) in $dir"
if [ "${_M_UPDATING:-}" != 1 ] && [ -n "$reload_hint" ]; then
  say "$reload_hint"
fi
