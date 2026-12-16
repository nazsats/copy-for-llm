# Copy for LLM

Copy a selection from VS Code as Markdown with its file path, syntax highlighting and original line numbers. The extension builds the text locally and writes it to the clipboard.

## Use the extension

Select code and press **Ctrl+Alt+C** on Windows or Linux, or **Cmd+Alt+C** on macOS. The same command is available in the editor context menu and Command Palette.

- With no selection, the command copies the current file.
- With several selections, it creates one block per selection in document order.
- **Copy All Open Files for LLM** combines open files in one clipboard entry.

For example, selecting a line from a TypeScript file produces this Markdown.

````
`src/format.ts` line 12

```typescript
export const label = (name: string) => name.trim();
```
````

## Settings

| Setting | Default | Effect |
| --- | --- | --- |
| `copyForLlm.pathStyle` | `relative` | Choose `relative`, `absolute` or `basename` for the file header. |
| `copyForLlm.includeLineNumbers` | `true` | Include line numbers for partial selections. |

Use `basename` to omit directory names. Files outside a workspace can show absolute paths even in relative mode. Review the clipboard for private paths, keys and unrelated files before sharing it.

## Run from source

```sh
git clone https://github.com/nazsats/copy-for-llm.git
cd copy-for-llm
npm ci
npm run compile
```

Open the folder in VS Code and press **F5** to launch an Extension Development Host. The [extension entry point](src/extension.ts) contains the formatter and command handlers.

[Report an issue](https://github.com/nazsats/copy-for-llm/issues) · [MIT license](LICENSE)
