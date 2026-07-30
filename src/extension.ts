import * as vscode from "vscode";

/** Roughly where an LLM context window starts to hurt. Warn, don't block. */
const LARGE_PASTE_CHARS = 100_000;

type PathStyle = "relative" | "absolute" | "basename";

function config() {
  const c = vscode.workspace.getConfiguration("copyForLlm");
  return {
    pathStyle: c.get<PathStyle>("pathStyle", "relative"),
    includeLineNumbers: c.get<boolean>("includeLineNumbers", true),
  };
}

function displayPath(uri: vscode.Uri, style: PathStyle): string {
  if (style === "absolute") return uri.fsPath;
  if (style === "basename") return uri.path.split("/").pop() ?? uri.fsPath;
  // asRelativePath falls back to the full path when the file is outside any
  // open workspace folder, which is the behaviour we want anyway.
  return vscode.workspace.asRelativePath(uri, false);
}

/**
 * One fenced block: a header naming the file (and line range, if this is a
 * partial selection) followed by the code itself.
 *
 * The header is the whole point of the extension — a bare snippet makes the
 * model guess at which file it came from.
 */
function buildBlock(
  document: vscode.TextDocument,
  range: vscode.Range | null
): string {
  const { pathStyle, includeLineNumbers } = config();
  const path = displayPath(document.uri, pathStyle);
  const lang = document.languageId;

  const isPartial = range !== null && !range.isEmpty;
  const text = isPartial ? document.getText(range) : document.getText();

  let header = `\`${path}\``;
  if (isPartial && includeLineNumbers) {
    const start = range.start.line + 1;
    const end = range.end.line + 1;
    header += start === end ? ` line ${start}` : ` lines ${start}–${end}`;
  }

  return `${header}\n\n\`\`\`${lang}\n${text.replace(/\s+$/, "")}\n\`\`\``;
}

async function writeClipboard(blocks: string[], what: string) {
  if (blocks.length === 0) {
    vscode.window.showWarningMessage("Copy for LLM: nothing to copy.");
    return;
  }

  const payload = blocks.join("\n\n");
  await vscode.env.clipboard.writeText(payload);

  const size = payload.length;
  const note =
    size > LARGE_PASTE_CHARS
      ? `  ⚠ ${Math.round(size / 1000)}k characters — may exceed the context window`
      : "";

  vscode.window.setStatusBarMessage(`Copied ${what} for LLM${note}`, 4000);
}

/**
 * Copy the current selection. With no selection, copies the whole file —
 * so one shortcut covers both cases instead of making you pick a command.
 * Multiple cursors produce one block each.
 */
async function copyCommand() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage("Copy for LLM: no active editor.");
    return;
  }

  const selections = editor.selections.filter((s) => !s.isEmpty);

  if (selections.length === 0) {
    await writeClipboard([buildBlock(editor.document, null)], "whole file");
    return;
  }

  // Editor order, not click order — a top-to-bottom paste reads better.
  const ordered = [...selections].sort((a, b) => a.start.compareTo(b.start));
  const blocks = ordered.map((s) => buildBlock(editor.document, s));

  const lines = ordered.reduce(
    (n, s) => n + (s.end.line - s.start.line + 1),
    0
  );
  await writeClipboard(
    blocks,
    `${lines} line${lines === 1 ? "" : "s"}`
  );
}

/**
 * Copy every open text tab as one context dump — for when the question is
 * about how several files fit together rather than one snippet.
 */
async function copyOpenTabsCommand() {
  const uris: vscode.Uri[] = [];

  for (const group of vscode.window.tabGroups.all) {
    for (const tab of group.tabs) {
      const input = tab.input;
      if (input instanceof vscode.TabInputText) {
        if (!uris.some((u) => u.toString() === input.uri.toString())) {
          uris.push(input.uri);
        }
      }
    }
  }

  if (uris.length === 0) {
    vscode.window.showWarningMessage("Copy for LLM: no open files.");
    return;
  }

  const blocks: string[] = [];
  for (const uri of uris) {
    try {
      const doc = await vscode.workspace.openTextDocument(uri);
      blocks.push(buildBlock(doc, null));
    } catch {
      // Unreadable or binary — skip it rather than failing the whole copy.
    }
  }

  await writeClipboard(
    blocks,
    `${blocks.length} file${blocks.length === 1 ? "" : "s"}`
  );
}

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand("copyForLlm.copy", copyCommand),
    vscode.commands.registerCommand("copyForLlm.copyOpenTabs", copyOpenTabsCommand)
  );
}

export function deactivate() {
  // Nothing to clean up — no listeners, timers or processes.
}
