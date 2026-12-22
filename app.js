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
let notes =
  JSON.parse(localStorage.not3 || "null") ||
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
      "Send a note straight to a table. Map the title, content and tag to a new row.",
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
function save() {
  try {
    localStorage.not3 = JSON.stringify(notes);
  } catch {
    alert("Storage full or unavailable. Changes are only in memory.");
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
function render() {
  const nav = (v, i) =>
    `<button class="${view === v ? "active" : ""}" onclick="go('${v}')">${i}${v}<small>${notes.filter((n) => match(n, v)).length}</small></button>`;
  side.innerHTML =
    `<strong><svg viewBox="0 0 36 36"><rect x="4" y="4" width="27" height="28" rx="6" fill="#ec5037" transform="rotate(-10 17 18)"/><path d="M10 13l15 -3M11 18l15 -3M12 23l10 -2" stroke="white" stroke-width="2.6" stroke-linecap="round"/></svg>not3</strong><button class=primary onclick="create()">${icon("plus")}New note</button>` +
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
    '<div id=profile><button onclick="connect()"><span class=avatar>n3</span>n3twork<small>' +
    icon("settings") +
    "</small></button></div>";
  heading.textContent = view;
  sort.innerHTML =
    icon("arrow-down-wide-narrow") +
    (reverse ? "Oldest first" : "Newest first") +
    icon("chevron-down");
  grid.className = list ? "list" : "";
  rows.className = list ? "active" : "";
  tiles.className = list ? "" : "active";
  grid.innerHTML = "";
  for (const n of notes
    .filter(
      (n) =>
        match(n, view) &&
        (n.title + " " + n.body + " " + n.tag)
          .toLowerCase()
          .includes(q.value.toLowerCase()),
    )
    .sort((a, b) => (reverse ? -1 : 1) * (a.time - b.time))) {
    let card = document.createElement("article");
    card.style.background = colors[n.tag][0];
    card.tabIndex = 0;
    card.innerHTML = `<div class=row><span class=tag>${n.tag}</span>${n.trash ? "" : `<button title="${n.pin ? "Unpin" : "Pin"}" style="opacity:${n.pin ? 1 : 0.5}"><i data-lucide=pin fill="${n.pin ? "currentColor" : "none"}"></i></button>`}<button title="Edit note">${icon("ellipsis")}</button></div><h2></h2><p></p>${n.art == null ? "" : `<svg class=art viewBox="0 0 120 80" fill=none stroke="#302e29" stroke-linejoin=round stroke-linecap=round style="stroke-width:2.4"><path d="${drawings[n.art]}"/></svg>`}<footer>${new Date(n.time).toLocaleDateString("en-US", { month: "short", day: "numeric" })}<button title="${n.trash ? "Restore" : "Send to tabl3"}">${icon(n.trash ? "undo" : "send")}</button></footer>`;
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
function show(html) {
  modal.innerHTML = html;
  refresh();
  if (!modal.open) modal.showModal();
}
function edit(n) {
  show(
    `<div class=row><select aria-label=Tag>${Object.keys(colors)
      .map((v) => "<option>" + v + "</option>")
      .join(
        "",
      )}</select><small>Saved locally</small><button title=Close onclick="modal.close()">${icon("x")}</button></div><input id=title placeholder=Untitled><textarea placeholder="Start writing…"></textarea><div class=row><button id=remove title="Move to trash">${icon("trash-2")}${n.trash ? "Delete permanently" : ""}</button><button class=primary style="margin-left:auto">${n.trash ? "Restore" : icon("send") + "Send to tabl3"}</button></div>`,
  );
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
      render();
    };
  }
  modal.querySelector("input").focus();
  remove.onclick = () => {
    if (n.trash) {
      if (!confirm("Permanently delete this note?")) return;
      notes = notes.filter((x) => x !== n);
    } else n.trash = true;
    save();
    modal.close();
    render();
  };
  modal.querySelector(".primary").onclick = () => {
    if (!n.trash) return connect(n);
    n.trash = false;
    save();
    modal.close();
    render();
  };
}
function connect(n) {
  side.classList.remove("open");
  show(
    `<form><div class=row><h1>${n ? "Send to tabl3" : "tabl3 settings"}</h1><button type=button onclick="modal.close()">${icon("x")}</button></div><h2></h2><p>${n ? "Send this note’s title, text, tag, ID and edit time to the endpoint below." : "Enter a trusted tabl3 webhook that accepts JSON. This URL is saved in this browser."}</p><input aria-label="Webhook URL" type=url placeholder="https://…" ${n ? "required" : ""}><p role=alert></p><button class=primary>${n ? "Send note" : "Save settings"}</button></form>`,
  );
  const form = modal.querySelector("form"),
    url = form.querySelector("input"),
    error = form.querySelector("[role=alert]"),
    submit = form.querySelector(".primary");
  url.value = localStorage.tabl3 || "";
  form.querySelector("h2").textContent = n
    ? n.title || "Untitled"
    : "Webhook URL";
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (url.value && !/^https:\/\//i.test(url.value)) {
      error.textContent = "Use an HTTPS address.";
      return;
    }
    localStorage.tabl3 = url.value;
    if (!n) {
      modal.close();
      say("Settings saved");
      return;
    }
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
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) throw Error();
      if (form.isConnected) modal.close();
      say("Sent to tabl3");
    } catch {
      error.textContent =
        "Delivery unconfirmed. Check the endpoint and tabl3 before retrying.";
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
