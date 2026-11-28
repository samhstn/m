# m

A zsh command line tool to help with using your terminal and `vim` as your ide.

```bash
# open a file for editing
$ m <filename>

# find a pattern in a project
$ mg <search pattern>

# find a file in a project
$ mf <file pattern>

# open a search result from the above 2 commands
$ mo <n>

# open several results, e.g. 1,4,6-10 (step through mg matches with :cnext / :cprev)
$ mo <selection>

# open the most recently viewed file
$ mr

# run m on the last command args
$ ml

# show which version of m you have, and update to the latest release
$ m-version
$ m-update
```

## Requirements

[`deno`](https://deno.com/) (Deno 2 or later)

[`nvim`](https://neovim.io/)

[`rg`](https://github.com/BurntSushi/ripgrep)

[`fd`](https://github.com/sharkdp/fd)

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/samhstn/m/main/install.sh | sh
```

Then open a new terminal.

The installer clones m into `~/.m`, checks out the latest
[release](https://github.com/samhstn/m/releases) and adds a line to your
`~/.zshrc` that loads m. It warns about any missing requirements, but doesn't
install them. Running it again is safe.

Installer settings, all optional:

```bash
M_VERSION=v0.2.0       # install this release instead of the latest (or "main")
M_INSTALL_DIR=~/tools/m  # install somewhere other than ~/.m
M_NO_MODIFY_ZSHRC=1    # leave ~/.zshrc alone and print the line to add instead
```

For example:
`curl -fsSL https://raw.githubusercontent.com/samhstn/m/main/install.sh | M_VERSION=v0.1.0 sh`

## Update

```bash
m-version          # which release you have, e.g. v0.1.0
m-update           # update to the latest release and reload m in this shell
m-update v0.1.0    # or go to a specific release
```

Re-running the install command also updates m.

## Develop

To work on m itself, clone it anywhere and load your checkout instead of an
installed copy:

```bash
git clone git@github.com:samhstn/m.git && cd m
echo "source $(pwd)/m.zsh" >> ~/.zshrc
source ~/.zshrc
```

Update a checkout with `git pull`. `m-update` only updates copies installed by
the installer.

To cut a release, see [docs/releasing.md](docs/releasing.md).

## Uninstall

```bash
rm -rf ~/.m              # or your M_INSTALL_DIR
rm -rf ~/.m-archive      # m's history of searches and opened files
```

Then delete the `# m: …` comment and the `source ".../m.zsh"` line from `~/.zshrc`.
