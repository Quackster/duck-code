# Duck Code CLI

[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![Docs](https://img.shields.io/badge/docs-online-blue)](https://quackster.github.io/duck-code/en/) [![Release](https://img.shields.io/github/v/release/Quackster/duck-code)](https://github.com/Quackster/duck-code/releases)

[Documentation](https://quackster.github.io/duck-code/en/) · [Issues](https://github.com/Quackster/duck-code/issues)

<img width="888" height="534" alt="image" src="https://github.com/user-attachments/assets/a0cdf6e3-787b-4549-baca-b3d132f08abe" />

## What is Duck Code CLI

Duck Code CLI is an AI coding agent that runs in your terminal. It can read and edit code, run shell commands, search files, fetch web pages, and decide the next step from the feedback it receives. It works out of the box with the built-in managed model service, and can also connect to any compatible provider you configure.

## Install

### Prebuilt binary

Duck Code ships as a self-contained executable. You do not need Node.js or a package manager.

1. Open [GitHub Releases](https://github.com/Quackster/duck-code/releases).
2. Download the archive for your platform:

   - macOS Apple silicon: `duck-code-darwin-arm64.tar.gz`
   - macOS Intel: `duck-code-darwin-x64.tar.gz`
   - Linux x64: `duck-code-linux-x64.tar.gz`
   - Linux arm64: `duck-code-linux-arm64.tar.gz`
   - Windows x64: `duck-code-win32-x64.zip`

3. Extract the archive and put the `duck` executable on your `PATH`.
4. Verify the install:

   ```sh
   duck --version
   ```

For example, on Linux x64:

```sh
tar -xzf duck-code-linux-x64.tar.gz
mkdir -p ~/.local/bin
mv duck ~/.local/bin/
export PATH="$HOME/.local/bin:$PATH"
duck --version
```

Add the `export PATH` line to your shell profile to make it permanent.

Windows (PowerShell):

```powershell
$dir = "$env:LOCALAPPDATA\Programs\duck-code"
New-Item -ItemType Directory -Force $dir | Out-Null
Expand-Archive .\duck-code-win32-x64.zip -DestinationPath $dir -Force
$env:Path = "$dir;$env:Path"
[Environment]::SetEnvironmentVariable("Path", "$dir;" + [Environment]::GetEnvironmentVariable("Path", "User"), "User")
duck --version
```

On Windows, install [Git for Windows](https://gitforwindows.org/) before the first launch. Duck Code CLI uses its bundled Bash as the shell environment.

To upgrade, download the new release and replace the existing `duck` executable.

### From source

Source builds require Node.js 24.16.0 or newer and pnpm 10.33.0. The prebuilt binary above is the only method that does not require Node.js or pnpm.

Install pnpm if you do not already have it:

```sh
npm install -g pnpm@10.33.0
```

Clone the repository and install its dependencies:

```sh
git clone https://github.com/Quackster/duck-code.git
cd duck-code
pnpm install --frozen-lockfile
```

This step installs dependencies only; it does not install the `duck` command.

Run Duck Code from the checkout:

```sh
pnpm -C apps/duck-code run dev
```

Or build and install a standalone binary:

```sh
pnpm --filter @moonshot-ai/duck-code run build:native:sea
mkdir -p ~/.local/bin
cp apps/duck-code/dist-native/bin/linux-x64/duck ~/.local/bin/duck
duck --version
```

Replace `linux-x64` with your target: `darwin-arm64`, `darwin-x64`, `linux-arm64`, or `win32-x64`. On Windows, copy `duck.exe` into a folder on your `PATH` instead.

## Uninstall

Remove the executable. Your settings and session data are stored separately, so you can choose whether to delete them too.

macOS and Linux:

```sh
rm "$(command -v duck)"
```

Windows (PowerShell):

```powershell
Remove-Item "$env:LOCALAPPDATA\Programs\duck-code" -Recurse -Force
```

If you added Duck Code's folder to your `PATH`, remove that entry after deleting the executable.

To also remove settings, sessions, credentials, and logs:

```sh
rm -rf ~/.duck-code
```

On Windows:

```powershell
Remove-Item "$env:USERPROFILE\.duck-code" -Recurse -Force
```

## Quick Start

Open a project and start the interactive UI:

```sh
cd your-project
duck
```

On first launch, run `/login` inside Duck Code CLI and follow the browser flow. Then try your first task:

```
Take a look at this project and explain its main directories.
```

## Key Features

- **Single-binary distribution.** A self-contained executable with no Node.js runtime requirement on the target machine.
- **Blazing-fast startup.** The TUI is ready in milliseconds, so starting a session never feels heavy.
- **Purpose-built TUI.** A carefully tuned interface, optimized end to end for long, focused agent sessions.
- **Video input.** Drop a screen recording or demo clip into the chat and let the agent watch what is hard to describe in words: turn a reference clip into a LUT, a long video into a short, a screen recording into working code, and more.
- **AI-native MCP configuration.** Add, edit, and authenticate Model Context Protocol servers conversationally with `/mcp-config`, without hand-editing JSON.
- **Rich plugin ecosystem.** Install skills, MCP servers, and data sources from the marketplace or any GitHub repository, with each install's trust level surfaced up front.
- **Subagents for focused, parallel work.** Dispatch built-in `coder`, `explore`, and `plan` subagents in isolated contexts while keeping the main conversation clean.
- **Lifecycle hooks.** Run local commands at key points to gate risky tool calls, audit decisions, trigger desktop notifications, or connect to your own automation.
- **Editor and IDE integration (ACP).** Drive a Duck Code CLI session straight from Zed, JetBrains, or any [Agent Client Protocol](https://agentclientprotocol.com/) client with `duck acp`.

## Use it in your editor (ACP)

Duck Code CLI speaks the [Agent Client Protocol](https://agentclientprotocol.com/), so ACP-compatible editors and IDEs (Zed, JetBrains, and others) can drive a session over stdio. Log in once, then point your editor at the `duck acp` subcommand. No extra login is needed.

For Zed, add this to `~/.config/zed/settings.json`:

```json
{
  "agent_servers": {
    "Duck Code CLI": {
      "type": "custom",
      "command": "duck",
      "args": ["acp"],
      "env": {}
    }
  }
}
```

Then open a new conversation in Zed's Agent panel. See [Using in IDEs](https://quackster.github.io/duck-code/en/customization/ides) for JetBrains setup and troubleshooting, and the [`duck acp` reference](https://quackster.github.io/duck-code/en/reference/duck-acp) for the full capability matrix.

## Docs

- [Getting Started](https://quackster.github.io/duck-code/en/guides/getting-started)
- [Interaction and approvals](https://quackster.github.io/duck-code/en/guides/interaction)
- [Sessions](https://quackster.github.io/duck-code/en/guides/sessions)
- [Using in IDEs (ACP)](https://quackster.github.io/duck-code/en/customization/ides)
- [Configuration](https://quackster.github.io/duck-code/en/configuration/config-files)
- [Command reference](https://quackster.github.io/duck-code/en/reference/duck-command)

## Develop

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development setup, build, and test commands.

## Community

- [Issues](https://github.com/Quackster/duck-code/issues)
- For security vulnerabilities, see [SECURITY.md](SECURITY.md).

## Acknowledgements

Our TUI is built on top of [`pi-tui`](https://github.com/earendil-works/pi-mono/tree/main/packages/tui). We thank the authors of `pi-tui` for their valuable work.

## License

Released under the [MIT License](LICENSE).
