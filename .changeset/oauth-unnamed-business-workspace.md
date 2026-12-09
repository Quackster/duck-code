---
"@moonshot-ai/duck-code-oauth": patch
"@moonshot-ai/agent-core-v2": patch
"@moonshot-ai/kap-server": patch
"@moonshot-ai/duck-code": patch
"duck-code-app": patch
"duck-code": patch
---

Accept empty business workspace names from the OAuth workspaces endpoint instead of failing with a malformed-response or schema validation error, and display unnamed business workspaces as "Not set" across the CLI, Desktop, Web, and VS Code workspace menus.
