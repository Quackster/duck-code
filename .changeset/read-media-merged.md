---
'@moonshot-ai/agent-core-v2': patch
'@moonshot-ai/duck-code': patch
'duck-code-app': patch
---

Add an experimental `read_media_merged` option to read images and videos directly with `Read` instead of a separate `ReadMediaFile` tool in new sessions. Enable it in `/lab`, Settings > Lab, or via `DUCK_CODE_EXPERIMENTAL_READ_MEDIA_MERGED=1`.
