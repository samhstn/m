#!/bin/zsh

# Where this file lives, recorded when it is sourced, so run_m can find m.ts
# without any configuration. %x is the file being sourced (unlike $0, it holds
# even inside functions and under emulation); :A resolves symlinks.
typeset -g _m_dir=${${(%):-%x}:A:h}

# m-version: which release of m this is (or the commit, between releases)
function m-version() {
  git -C "$_m_dir" describe --tags --always 2>/dev/null || print -r -- unknown
}

# m-update [version]: update a copy of m installed by install.sh to the latest
# release, or to the given one, then reload it in this shell
function m-update() {
  if [[ $(git -C "$_m_dir" config --get m.installed) != true ]]; then
    print -r -- "m-update: $_m_dir wasn't installed by install.sh, update it with git pull" >&2
    return 1
  fi
  M_VERSION=${1:-} M_INSTALL_DIR=$_m_dir _M_UPDATING=1 sh "$_m_dir/install.sh" &&
    source "$_m_dir/m.zsh"
}

function _mr_usage() {
  cat << EOF
usage: re-runs the last m or mo command which opened an file in vim
EOF
}

function _mg_usage() {
  cat << EOF
usage: mg [-clE] <pattern> [<directory 1> <directory 2> ...]
    mg -E      regex search for <pattern>
    mg -c      case sensitive match of <pattern>
    mg -l      only show files in output
EOF
}

function _mo_usage() {
  cat << EOF
usage: mo [selection]
    mo           opens in vim all of the last files returned from mg or mf
    mo n         opens in vim the nth result and jumps to its line
    mo 1,4,6-10  opens several results; mg matches open as a quickfix
                 list, step through them with :cnext and :cprev
EOF
}

function _mf_usage() {
  cat << EOF
usage: mf <filename> [<directory 1> <directory 2> ...]
EOF
}

function run_m() {
  deno run \
    --allow-env=HOME \
    --allow-read="$HOME/.m-archive" \
    --allow-write="$HOME/.m-archive" \
    --allow-run=rg,fd \
    "$_m_dir/m.ts" "$@"
}

# m, mo and mr: on success m.ts prints nvim's arguments NUL-separated and
# exits 0; on failure it prints a message to stderr and exits non-zero, in
# which case nvim is not launched. See lib/contract.ts.
function _m_nvim() {
  local out
  out=$(run_m "$@") || return
  local args=(${(0)out})
  nvim "${args[@]}"
}

function m() {
  _m_nvim m "$@"
}

function mg() {
  if [[ $# -eq 0 ]];then
    _mg_usage
    return 1
  fi

  local OPTIND=1
  while getopts ":clE" opt;do
    if [[ $opt == "?" ]];then
      _mg_usage
      return 1
    fi
  done

  run_m mg $@
}

function mo() {
  if [[ $# -eq 0 ]] || ([[ $# -eq 1 ]] && [[ $1 =~ '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$' ]]); then
    _m_nvim mo "$@"
  else
    _mo_usage
    return 1
  fi
}

function mr() {
  if [[ $# -ne 0 ]];then
    _mr_usage
    return 1
  fi

  _m_nvim mr
}

function mf() {
  if [[ $# -eq 0 ]];then
    _mf_usage
    return 1
  fi

  run_m mf $@
}

function ml() {
  read -r first rest <<< $(fc -lnr | head -1)

  m "${(Q@)${(z)rest}}"
}
