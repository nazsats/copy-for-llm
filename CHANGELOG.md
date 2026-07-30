# Changelog

## [0.1.0] — 2026-07-31

First release.

- **Copy for LLM** (`Ctrl+Alt+C`) — copies the selection with its file path and line range.
  With no selection, copies the whole file. Multiple cursors produce one block each, ordered
  top to bottom.
- **Copy All Open Files for LLM** — copies every open tab as a single context block.
- Settings for path style (`relative` / `absolute` / `basename`) and whether to include line
  numbers.
- Warns in the status bar when a copy exceeds ~100k characters.
