---
"@moonshot-ai/duck-code": patch
---

Fix MCP servers and background commands being left running when the CLI, `duck web` or `duck acp` exits on a closed terminal, a second Ctrl+C, a crash or a termination signal.
