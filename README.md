# Not3

[Open Not3 in Safari](https://amarasades.github.io/Not3/) · [N3twork dashboard](https://amarasades.github.io/n3twork-web/) · [Open Tabl3](https://amarasades.github.io/tabl3/)

Not3 has desktop and browser editions. This folder contains the browser version. Keep desktop packaging and native file handling in the desktop release. Use a single `.not3` file to move a note between compatible versions. The browser edition requires no account, package installation or build step.

## Try it

Open `index.html` with its sibling files intact or serve this folder over HTTPS. On iPhone, use Safari. Tap **+** for a new note or **Menu → Open .not3** to open a file from Files. On desktop you can also drop a file on the page.

- **Save .not3** downloads an independent copy. Opening a file creates a new local note. Edits autosave in this browser. Save a new file to keep an updated copy outside the browser.
- **Share → Share file** opens the system share sheet when the browser supports sharing this file type. Otherwise use **Save .not3**, then share the download from Files.
- **Share → Copy for tabl3** prepares a coloured card for pasting on an existing Tabl3 canvas. Use the header’s **tabl3** button to copy the current search or filtered view. Empty and trashed notes are excluded.
- **Share → Send to tabl3** opens the Tabl3 board picker when both apps share a browser origin. Choose a board, then tap **Add note**. Cancel to leave the board unchanged.
- An optional HTTPS webhook is available under **Share → Send via custom webhook**. This sends the individual note ID, title, body, tag and edit time to the configured endpoint. The URL is remembered in this browser. Use a trusted endpoint that allows cross-origin JSON requests.

Try [Field notes.not3](examples/Field%20notes.not3). The [file format](FORMAT.md) is readable without either app.

## Storage

Local notes live in this browser’s `localStorage`. Keep file backups before clearing website data or switching browsers. Apps served on the same origin share access to browser storage. Only host trusted code there. The site source contains demonstration notes, never the contents of a visitor’s library.

The handoff uses a single-use entry in this tab’s session storage. The note text stays out of URLs. The reader rejects transfers older than five minutes. After adding a card, the board follows its existing storage and N3twork pairing settings. The original Not3 note remains separate.

## N3twork and Tabl3

Not3 is developed and served from this repository. [N3twork Web](https://github.com/amarasades/n3twork-web) links here and opens individual browser notes using a local ID. The [Tabl3 repository](https://github.com/amarasades/tabl3) owns its reader. Use **Boards → Add .not3 notes** on an open canvas. Several notes can be added in one undoable operation.

The share screen shows the paired device’s current board access when available. Viewer edits stay local. Editors and admins can sync all browser boards. Standalone notes stay in Not3. [Device roles](https://github.com/amarasades/n3twork-web/blob/main/docs/DEVICE_ACCESS.md) are assigned by the main server.

## Publishing

Use GitHub Pages from the root of `main`. The path is case-sensitive. Keep the capital N in `/Not3/`. For a free public release, the repository must be public and Pages must be enabled. See [the release rule](AGENTS.md). Bump the Not3 cache name in `sw.js` after changing any shell asset.

## Checks

Run `node --test tests/not3-file.test.js` with a current Node.js installation. No dependencies are required. Before publishing, try the example on a phone, save it to Files, reopen it and send it to a test board. Verify Cancel and Undo, including with a long note. Test the desktop edition separately with a browser-created note, and reopen a desktop export in Safari.

Not3 is [MIT licensed](LICENSE). Icons are bundled under the [Lucide licence](lucide-LICENSE.txt).
