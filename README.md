# Duck Code CLI

[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![Docs](https://img.shields.io/badge/docs-online-blue)](https://quackster.github.io/duck-code/en/) [![Release](https://img.shields.io/github/v/release/Quackster/duck-code)](https://github.com/Quackster/duck-code/releases)

[Documentation](https://quackster.github.io/duck-code/en/) · [Issues](https://github.com/Quackster/duck-code/issues)

![Demo of using Duck Code](./docs/media/intro.gif)

## What is Duck Code CLI

Duck Code CLI is an AI coding agent that runs in your terminal. It can read and edit code, run shell commands, search files, fetch web pages, and decide the next step from the feedback it receives. It works out of the box with the built-in managed model service, and can also connect to any compatible provider you configure.

## Install

Packaged builds are published on [GitHub Releases](https://github.com/Quackster/duck-code/releases). Download the archive for your platform, put the `duck` executable on your `PATH`, and verify it with:

```sh
duck --version
```

On Windows, install [Git for Windows](https://gitforwindows.org/) before the first launch. Duck Code CLI uses its bundled Bash as the shell environment.

Package-manager installation, upgrades, and uninstalls are covered in [Getting Started](https://quackster.github.io/duck-code/en/guides/getting-started).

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

Requirements: Node.js ≥ 24.16.0 and pnpm 10.33.0.

```sh
git clone https://github.com/Quackster/duck-code.git
cd duck-code
pnpm install
```

```sh
pnpm dev:cli    # run the CLI in dev mode
pnpm test       # run tests
pnpm typecheck  # TypeScript check
pnpm lint       # oxlint
pnpm build      # build all packages
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution guide.

## Community

- [Issues](https://github.com/Quackster/duck-code/issues)
- For security vulnerabilities, see [SECURITY.md](SECURITY.md).

## Acknowledgements

Our TUI is built on top of [`pi-tui`](https://github.com/earendil-works/pi-mono/tree/main/packages/tui). We thank the authors of `pi-tui` for their valuable work.

## License

Released under the [MIT License](LICENSE).
