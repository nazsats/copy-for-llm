# Copy for LLM

**Copy code with its file path attached — so the AI knows what it's looking at.**

You paste a snippet into Claude or ChatGPT. It asks which file that's from. You type the path
by hand. Again.

This fixes that. Select some code, press **Ctrl+Alt+C**, and your clipboard has:

````
`src/api/contact/route.ts` lines 24–39

```ts
export async function POST(request: NextRequest) {
  const body = await request.json();
  ...
}
```
````

Paste it. The model already knows the file, the line numbers and the language.

---

## What it does

**Copy for LLM** — `Ctrl+Alt+C` (`Cmd+Alt+C` on Mac)

Copies your selection with its path and line range. No selection? It copies the whole file.
Multiple cursors? One block per selection, in top-to-bottom order.

**Copy All Open Files for LLM** — from the Command Palette

Dumps every open tab as one context block. For when the question is *"how do these fit
together?"* rather than *"what's wrong with this function?"*

Both commands are in the Command Palette under **Copy for LLM**, and the first one is in the
editor right-click menu.

---

## Settings

| Setting | Default | What it does |
|---|---|---|
| `copyForLlm.pathStyle` | `relative` | `relative`, `absolute`, or `basename` |
| `copyForLlm.includeLineNumbers` | `true` | Include the line range for partial selections |

---

## Why bother

Two reasons a bare snippet gets you a worse answer:

**The model can't see your project.** File path is the cheapest possible context — it tells the
model this is a Next.js route handler, not a random async function, without you explaining it.

**Line numbers make replies actionable.** "Change line 31" beats "change the line with the
regex on it."

It's a small thing you do fifty times a day, which is exactly the kind of thing worth
automating.

---

## Install

Search **Copy for LLM** in the Extensions panel, or:

```
ext install nazsats.copy-for-llm
```

Also on [Open VSX](https://open-vsx.org/extension/nazsats/copy-for-llm) for Cursor, Windsurf
and VSCodium.

---

## Privacy

The extension reads the file you're looking at and writes to your clipboard. That's all.

No telemetry, no network calls, no dependencies. Nothing leaves your machine — where you paste
it afterwards is up to you.

---

## Contributing

Bugs and ideas: [github.com/nazsats/copy-for-llm/issues](https://github.com/nazsats/copy-for-llm/issues)

```bash
git clone https://github.com/nazsats/copy-for-llm.git
cd copy-for-llm
npm install
# press F5 in VS Code to launch a window with the extension loaded
```

---

MIT © [Nazrul Ansari](https://nazsats.com)
