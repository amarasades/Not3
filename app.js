const colors = {
  Project: ["#ffebae", "#edae29"],
  Ideas: ["#e8dfff", "#a586e9"],
  Personal: ["#d9efdf", "#5bbb87"],
  Work: ["#dceaff", "#709deb"],
  Design: ["#ffddd3", "#ef876f"],
  General: ["#f1efe9", "#aaa"],
};
const drawings = [
  "M4 69 Q51 66 118 70 M8 67 L39 22 55 42 73 13 113 68 M25 43 L38 35 44 42 48 36 M61 33 L74 24 78 31 84 29 M37 67 L55 42 M42 65 L50 54 M49 64 L54 57 M90 14 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M12 25 h16 M15 20 h8",
  "M49 63 Q48 53 38 44 C15 4 97 -12 84 34 Q82 42 70 53 L69 61 Z M50 68 L69 66 M54 73 L66 72 M56 61 L50 31 Q55 42 60 31 Q65 42 71 29 L63 61 M23 10 l8 8 M13 33 l12 1 M19 55 l11 -6 M92 47 l11 6 M95 29 l13 -3 M86 11 l7 -8",
  "M9 65 Q53 57 115 68 M29 29 Q28 72 61 63 Q86 62 87 28 C83 19 29 20 29 29 C29 38 86 37 87 28 M87 34 C115 20 105 53 83 52 M45 18 C52 12 38 11 47 3 M60 17 C68 10 54 9 63 1 M35 42 l4 10 M16 71 Q59 77 103 72",
  "M7 28 L112 5 78 71 53 48 34 63 35 39 Z M35 39 L112 5 53 48 M34 63 L45 44 M6 56 l17 -9 M11 67 l10 -6",
];
let loadFailed = false;
function readNotes() {
  try {
    const saved = JSON.parse(localStorage.not3 || "null");
    if (saved === null) return null;
    if (!Array.isArray(saved) || !saved.every((n) => n &&
      typeof n.title === "string" && typeof n.body === "string" &&
      typeof n.tag === "string" && Object.hasOwn(colors, n.tag) &&
      Number.isFinite(n.time))) throw new Error("Unreadable notes");
    return saved;
  } catch {
    loadFailed = true;
    return [];
  }
}
let notes = readNotes() ??
  [
    [
      "n3twork roadmap",
      "A shared space for tools that work together. Keep the first release focused and simple.",
      "Project",
      0,
    ],
    [
      "Ideas for not3",
      "Quick capture from anywhere, voice memos, and a way to connect related thoughts.",
      "Ideas",
      1,
    ],
    [
      "Weekend list",
      "☑  Pick up coffee beans\n☑  Water the plants\n☐  Visit the bookshop\n☐  Bike ride by the river\n☐  Call Sam",
      "Personal",
    ],
    [
      "Team sync",
      "Monday standup\n\n•  Review onboarding flow\n•  Finalize tabl3 fields\n•  Schedule usability tests",
      "Work",
    ],
    [
      "Coffee spots",
      "Try the new roastery on 5th. Window seats, good light, open till six.",
      "Design",
      2,
    ],
    [
      "tabl3 integration",
      "Save a .not3 file to share a note, or copy it to a tabl3 board. Use the tabl3 menu to copy a whole view.",
      "Project",
      3,
    ],
  ].map(([title, body, tag, art], i) => ({
    id: crypto.getRandomValues(new Uint32Array(4)).join("-"),
    title,
    body,
    tag,
    art,
    pin: i < 2,
    time: Date.now() - i * 86400000,
  }));
let view = "All notes",
  list = false,
  reverse = false,
  timer;
const icon = (name) => '<i data-lucide="' + name + '"></i>',
  refresh = () => lucide.createIcons();
let savedLocally = false;
function save() {
  const warning = document.getElementById("storageWarning");
  try {
    if (loadFailed) throw new Error("Previous notes unavailable");
    localStorage.not3 = JSON.stringify(notes);
    savedLocally = true;
    warning.hidden = true;
  } catch {
    savedLocally = false;
    warning.textContent = loadFailed
      ? "Couldn’t load local notes. Existing data was left alone. Save new notes as .not3 files before closing."
      : "Browser storage is full or unavailable. Save changes as .not3 files before closing.";
    warning.hidden = false;
  }
}
function say(s) {
  toast.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.textContent = ""), 3600);
}
function match(n, v) {
  return v === "Trash"
    ? n.trash
    : !n.trash && (v === "All notes" || (v === "Pinned" ? n.pin : n.tag === v));
}
function go(v) {
  view = v;
  q.value = "";
  side.classList.remove("open");
  render();
}
function visibleNotes() {
  return notes
    .filter(
      (n) =>
        match(n, view) &&
        (n.title + " " + n.body + " " + n.tag)
          .toLowerCase()
          .includes(q.value.toLowerCase()),
    )
    .sort((a, b) => (reverse ? 1 : -1) * (a.time - b.time));
}
function render() {
  const nav = (v, i) =>
    `<button class="${view === v ? "active" : ""}" onclick="go('${v}')">${i}${v}<small>${notes.filter((n) => match(n, v)).length}</small></button>`;
  side.innerHTML =
    `<strong><svg viewBox="0 0 36 36"><rect x="4" y="4" width="27" height="28" rx="6" fill="#ec5037" transform="rotate(-10 17 18)"/><path d="M10 13l15 -3M11 18l15 -3M12 23l10 -2" stroke="white" stroke-width="2.6" stroke-linecap="round"/></svg>not3</strong><button class=primary onclick="create()">${icon("plus")}New note</button><button class="openFile" onclick="picker.click()">${icon("folder-open")}Open .not3</button>` +
    nav("All notes", icon("files")) +
    nav("Pinned", icon("pin")) +
    nav("Trash", icon("trash-2")) +
    "<hr><label>TAGS</label>" +
    Object.keys(colors)
      .map((v) =>
        nav(
          v,
          '<span class=dot style="background:' + colors[v][1] + '"></span>',
        ),
      )
      .join("") +
    '<div id=profile><button onclick="openSettings()">' + icon("settings") +
    'Webhook settings</button><a href="https://amarasades.github.io/n3twork-web/"><span class=avatar>n3</span>N3twork home</a></div>';
  heading.textContent = view;
  sort.innerHTML =
    icon("arrow-down-wide-narrow") +
    (reverse ? "Oldest first" : "Newest first") +
    icon("chevron-down");
  sort.title = reverse ? "Oldest first" : "Newest first";
  grid.className = list ? "list" : "";
  rows.className = list ? "active" : "";
  tiles.className = list ? "" : "active";
  grid.innerHTML = "";
  for (const n of visibleNotes()) {
    let card = document.createElement("article");
    card.style.background = colors[n.tag][0];
    card.tabIndex = 0;
    card.innerHTML = `<div class=row><span class=tag>${n.tag}</span>${n.trash ? "" : `<button title="${n.pin ? "Unpin" : "Pin"}" style="opacity:${n.pin ? 1 : 0.5}"><i data-lucide=pin fill="${n.pin ? "currentColor" : "none"}"></i></button>`}<button title="Edit note">${icon("ellipsis")}</button></div><h2></h2><p></p>${n.art == null ? "" : `<svg class=art viewBox="0 0 120 80" fill=none stroke="#302e29" stroke-linejoin=round stroke-linecap=round style="stroke-width:2.4"><path d="${drawings[n.art]}"/></svg>`}<footer>${new Date(n.time).toLocaleDateString("en-US", { month: "short", day: "numeric" })}<button title="${n.trash ? "Restore" : "Share note or send to tabl3"}">${icon(n.trash ? "undo" : "share-2")}</button></footer>`;
    card.querySelector("h2").textContent = n.title || "Untitled";
    card.querySelector("p").textContent = n.body;
    card.onclick = () => edit(n);
    card.onkeydown = (e) => {
      if (e.target === card && e.key === "Enter") edit(n);
    };
    if (!n.trash)
      card.querySelector("button").onclick = (e) => {
        e.stopPropagation();
        n.pin = !n.pin;
        save();
        render();
      };
    card.querySelector("footer button").onclick = (e) => {
      e.stopPropagation();
      if (n.trash) {
        n.trash = false;
        save();
        render();
      } else connect(n);
    };
    grid.append(card);
  }
  if (!grid.children.length)
    grid.textContent = q.value ? "No matching notes" : "No notes here yet";
  refresh();
}
function create() {
  let n = {
    id: crypto.getRandomValues(new Uint32Array(4)).join("-"),
    title: "",
    body: "",
    tag: colors[view] ? view : "General",
    pin: view === "Pinned",
    time: Date.now(),
  };
  notes.unshift(n);
  save();
  go(view === "Trash" ? "All notes" : view);
  edit(n);
}
function show(html, label = "Note editor") {
  modal.innerHTML = html;
  modal.scrollTop = 0;
  modal.setAttribute("aria-label", label);
  refresh();
  if (!modal.open) modal.showModal();
  else modal.querySelector("button")?.focus();
}
function edit(n) {
  show(`
    <div class="row">
      <select aria-label="Tag">${Object.keys(colors).map((tag) => "<option>" + tag + "</option>").join("")}</select>
      <small role="status"></small>
      <button title="Close" onclick="modal.close()">${icon("x")}</button>
    </div>
    <input id="title" aria-label="Title" placeholder="Untitled">
    <textarea aria-label="Note text" placeholder="Start writing…"></textarea>
    <div class="row editorActions">
      <button id="remove" title="${n.trash ? "Delete permanently" : "Move to trash"}">
        ${icon("trash-2")}${n.trash ? "Delete permanently" : ""}
      </button>
      ${n.trash ? "" : '<button id="download" title="Save a .not3 file">' + icon("download") + 'Save .not3</button>'}
      <button class="primary">${n.trash ? "Restore" : icon("share-2") + "Share"}</button>
    </div>
  `);
  const download = modal.querySelector("#download");
  function updateStatus() {
    modal.querySelector("small").textContent = savedLocally ? "Saved locally" : "In memory only";
    if (download) download.disabled = !n.title.trim() && !n.body.trim();
  }
  updateStatus();
  if (download) download.onclick = () => downloadNote(n);
  for (let [selector, key] of [
    ["select", "tag"],
    ["input", "title"],
    ["textarea", "body"],
  ]) {
    let el = modal.querySelector(selector);
    el.value = n[key];
    el.disabled = !!n.trash;
    el.oninput = () => {
      n[key] = el.value;
      n.time = Date.now();
      save();
      updateStatus();
      render();
    };
  }
  modal.querySelector("input").focus();
  modal.querySelector("#remove").onclick = () => {
    if (n.trash) {
      if (!confirm("Permanently delete this note?")) return;
      notes = notes.filter((x) => x !== n);
    } else n.trash = true;
    save();
    modal.close();
    render();
  };
  modal.querySelector(".primary").onclick = () => {
    if (!n.trash) return connect(n, true);
    n.trash = false;
    save();
    modal.close();
    render();
  };
}
function noteFile(note) {
  return new File([Not3File.stringify(note)], Not3File.fileName(note.title), {
    type: "application/json",
  });
}

function downloadNote(note) {
  if (!note.title.trim() && !note.body.trim()) return;
  const file = noteFile(note);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function openNoteFile(file) {
  if (!file) return;
  let data;
  try {
    data = Not3File.parse(await file.text());
  } catch (error) {
    say(error.message || "Couldn’t open this note.");
    return;
  }
  const note = {
    ...data,
    id: crypto.getRandomValues(new Uint32Array(4)).join("-"),
    pin: false,
  };
  notes.unshift(note);
  save();
  go("All notes");
  edit(note);
}

const picker = document.getElementById("notePicker");
picker.onchange = () => {
  openNoteFile(picker.files[0]);
  picker.value = "";
};
document.addEventListener("dragover", (e) => {
  if (e.dataTransfer.types.includes("Files")) e.preventDefault();
});
document.addEventListener("drop", (e) => {
  if (!e.dataTransfer.files.length) return;
  e.preventDefault();
  if (modal.open) return;
  if (e.dataTransfer.files.length !== 1) return say("Open one .not3 file at a time.");
  openNoteFile(e.dataTransfer.files[0]);
});

// A sibling Pages app can receive a file in this tab without putting it in the URL.
async function showServerAccess(panel) {
  const hint = panel.querySelector("#serverAccess");
  try {
    const client = JSON.parse(localStorage.getItem("tabl3:n3twork"));
    if (!client || !/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(client.url)) return;
    hint.textContent = "Checking paired device access…";
    const response = await fetch(client.url + "/me", {
      headers: { Authorization: "Bearer " + client.token },
      credentials: "omit", redirect: "error", cache: "no-store",
      referrerPolicy: "no-referrer", signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) {
      hint.textContent = "This server uses legacy board sync. Added cards can sync to it.";
      return;
    }
    if (!response.ok) throw Error();
    const access = await response.json();
    if (!["viewer", "editor", "admin"].includes(access.role)) throw Error();
    hint.textContent = access.paused ? "Server paused. Cards can sync later if permitted."
      : access.role === "viewer" ? "Viewer access. Your card will stay in this browser."
      : "Device role · " + access.role + ". Added cards can sync with the paired server.";
  } catch {
    hint.textContent = "Couldn’t check access. Added cards may sync later if permitted.";
  }
}

function setupTabl3(panel, note) {
  const send = panel.querySelector("#sendToBoard");
  const link = panel.querySelector("a");
  if (!/^https?:$/.test(location.protocol) || !/\/not3\/(index\.html)?$/i.test(location.pathname)) return;
  const target = new URL("../tabl3/", location.href);
  link.href = target.href;
  if (!note || !send || !savedLocally) return;
  send.hidden = false;
  showServerAccess(panel);
  send.onclick = () => {
    try {
      sessionStorage.setItem("n3twork:pending-note", JSON.stringify({
        created: Date.now(), file: Not3File.stringify(note),
      }));
      target.searchParams.set("from", "not3");
      location.assign(target.href);
    } catch {
      panel.querySelector("#copyStatus").textContent =
        "Couldn’t open tabl3. Save this note as a .not3 file to transfer it.";
    }
  };
}

function setupFileActions(panel, note) {
  const file = noteFile(note);
  const share = panel.querySelector("#shareFile");
  const status = panel.querySelector("#fileStatus");
  panel.querySelector("#saveFile").onclick = () => downloadNote(note);
  const data = { files: [file] };
  try {
    if (!navigator.share || !navigator.canShare?.(data)) return;
  } catch {
    return;
  }
  share.hidden = false;
  share.onclick = async () => {
    share.disabled = true;
    try {
      await navigator.share(data);
    } catch (error) {
      if (error.name !== "AbortError") {
        status.textContent = "Couldn’t share this file. Save it and attach it manually.";
      }
    } finally {
      share.disabled = false;
    }
  };
}

function openSettings() {
  connect();
  modal.querySelector("details").open = true;
  modal.querySelector("input").focus();
}

function connect(note, fromEditor = false) {
  side.classList.remove("open");
  const source = note ? [note] : visibleNotes();
  const cards = source
    .filter((n) => !n.trash && (n.title.trim() || n.body.trim()))
    .map(Not3File.card);
  const count = cards.length;
  const label = note ? "Share note" : "Send to tabl3";

  show(`
    <section class="transfer">
      <div class="row">
        ${fromEditor ? '<button title="Back to note" id="back">' + icon("arrow-left") + "</button>" : ""}
        <h1>${label}</h1>
        <button title="Close" onclick="modal.close()">${icon("x")}</button>
      </div>
      <div class="selection row">
        <span class="swatch">${icon(note ? "sticky-note" : "layout-dashboard")}</span>
        <div><h2></h2><small></small></div>
      </div>
      ${note && count ? `
        <div class="row fileActions">
          <button class="primary" id="saveFile">${icon("download")}Save .not3</button>
          <button id="shareFile" hidden>${icon("share-2")}Share file</button>
        </div>
        <p id="fileStatus" role="status">Send this file to someone or open it later in Not3.</p>
      ` : ""}
      ${count ? `
        ${note ? '<button id="sendToBoard" hidden>' + icon("send") + 'Send to tabl3</button>' : ""}
        <button id="copyCards" class="${note ? "" : "primary"}">
          ${icon("copy")}Copy for tabl3
        </button>
        <p id="copyStatus" role="status">Paste on a tabl3 canvas to add ${count === 1 ? "an editable card" : "these notes as editable cards"}.</p>
      ` : ""}
      <p role="status" id="serverAccess"></p>
      <a href="https://amarasades.github.io/tabl3/" target="_blank" rel="noopener noreferrer">
        Open tabl3 ${icon("arrow-up-right")}
      </a>
      ${!note || count ? `
        <details>
          <summary>${note ? "Send via custom webhook" : "Webhook settings"}</summary>
          <form>
            <p>${note ? "This sends the title, text, tag, ID and edit time to the address below." : "Optional for individual notes. Enter a trusted HTTPS address or leave it blank to clear it."} The address is saved in this browser.</p>
            <input aria-label="Webhook URL" type="url" placeholder="https://…" ${note ? "required" : ""}>
            <p role="alert"></p>
            <button class="primary">${note ? "Send note" : "Save settings"}</button>
          </form>
        </details>
      ` : ""}
    </section>
  `, label);
  const panel = modal.querySelector(".transfer");
  panel.querySelector("h2").textContent = note
    ? Not3File.fileName(note.title)
    : view + (q.value ? " (filtered)" : "");
  const summary = panel.querySelector("small");
  if (count) {
    summary.textContent = note ? note.tag + " · Not3 file"
      : count + (count === 1 ? " note" : " notes") + (count < source.length ? " · Empty notes skipped" : "");
  } else {
    summary.textContent = note ? "Write something before sharing." : view === "Trash"
      ? "Restore a note before sending it."
      : "No notes to send in this view.";
  }
  setupTabl3(panel, note);
  if (fromEditor) panel.querySelector("#back").onclick = () => edit(note);
  if (note && count) {
    panel.querySelector(".swatch").style.background = cards[0].color;
    setupFileActions(panel, note);
  }
  if (count) {
    const copy = panel.querySelector("#copyCards");
    const status = panel.querySelector("#copyStatus");
    if (note && !panel.querySelector("#sendToBoard").hidden) {
      status.textContent = "Send to choose a board, or copy and paste on a canvas.";
    }
    copy.onclick = async () => {
      copy.disabled = true;
      try {
        await navigator.clipboard.writeText("tabl3:" + JSON.stringify(cards));
        copy.innerHTML = icon("check") + "Copied";
        refresh();
        status.textContent = "Paste on the tabl3 canvas with Ctrl+V or ⌘V. Click outside any text editor first.";
      } catch {
        status.textContent = note
          ? "Clipboard unavailable. Save the .not3 file and open it in a compatible version of tabl3."
          : "Clipboard unavailable. Allow clipboard access or save individual notes as .not3 files.";
        copy.textContent = "Try copying again";
      } finally {
        copy.disabled = false;
      }
    };
  }
  const form = panel.querySelector("form");
  if (form) setupWebhook(form, note);
}

function setupWebhook(form, n) {
  const url = form.querySelector("input"),
    error = form.querySelector("[role=alert]"),
    submit = form.querySelector(".primary");
  try {
    url.value = localStorage.tabl3 || "";
  } catch {
    error.textContent = "This browser cannot remember the address.";
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (url.value && !/^https:\/\//i.test(url.value)) {
      error.textContent = "Use an HTTPS address.";
      return;
    }
    try {
      localStorage.tabl3 = url.value;
    } catch {
      if (!n) {
        error.textContent = "Couldn’t save the address in this browser.";
        return;
      }
    }
    if (!n) {
      modal.close();
      say("Settings saved");
      return;
    }
    url.readOnly = true;
    submit.disabled = true;
    submit.textContent = "Sending…";
    error.textContent = "";
    try {
      const { id, title, body, tag, time } = n;
      const r = await fetch(url.value, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title,
          body,
          tag,
          updatedAt: new Date(time).toISOString(),
        }),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) throw Error();
      if (form.isConnected && modal.open) modal.close();
      say("Webhook accepted the note");
    } catch {
      error.textContent =
        "Delivery unconfirmed. Check the endpoint before retrying.";
      url.readOnly = false;
      submit.disabled = false;
      submit.textContent = "Retry";
      if (!modal.open || !form.isConnected) say("Delivery unconfirmed");
    }
  };
}
q.oninput = render;
document.onkeydown = (e) => {
  if (modal.open) return;
  if (e.key === "Escape") side.classList.remove("open");
  if ((e.metaKey || e.ctrlKey) && e.key === "k") {
    e.preventDefault();
    q.focus();
  }
};
document.querySelector("main").addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) side.classList.remove("open");
});
save();
render();

// Dashboard links use a local note ID in the fragment, never a note title or body.
function openLinkedNote() {
  if (!location.hash.startsWith("#note=")) return;
  const note = notes.find(n => !n.trash && "#note=" + encodeURIComponent(n.id) === location.hash);
  history.replaceState(null, "", location.pathname + location.search);
  if (note) edit(note);
  else say("Note not found in this browser.");
}
window.addEventListener("hashchange", openLinkedNote);
openLinkedNote();
