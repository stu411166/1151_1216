const STORAGE_KEY = "daily-field-notes";

const starterNotes = [
  {
    id: "starter-1",
    text: "i'm not gay",
    date: "2026-12-16",
    saved: false
  },
  {
    id: "starter-2",
    text: "feeling good",
    date: "2026-12-23",
    saved: true
  },
  {
    id: "starter-3",
    text: "留下一點今天的餘韻",
    date: "2026-12-23",
    saved: false
  }
];

let notes = loadNotes();
let activeFilter = "all";

const dateLabel = document.querySelector("#current-date");
const form = document.querySelector("#note-form");
const input = document.querySelector("#note-input");
const characterCount = document.querySelector("#character-count");
const notesGrid = document.querySelector("#notes-grid");
const noteTemplate = document.querySelector("#note-template");
const noteCount = document.querySelector("#note-count");

const today = new Date();
dateLabel.textContent = new Intl.DateTimeFormat("zh-TW", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long"
}).format(today);

function loadNotes() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : starterNotes;
  } catch {
    return starterNotes;
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat("zh-TW", {
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

function filteredNotes() {
  if (activeFilter === "saved") return notes.filter((note) => note.saved);
  if (activeFilter === "today") {
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    return notes.filter((note) => note.date === todayString);
  }
  return notes;
}

function renderNotes() {
  const visibleNotes = filteredNotes();
  notesGrid.replaceChildren();
  noteCount.textContent = `${visibleNotes.length} 筆`;

  if (!visibleNotes.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = activeFilter === "saved" ? "還沒有收藏的紀錄" : "今天還沒有紀錄";
    notesGrid.append(empty);
    return;
  }

  visibleNotes.forEach((note) => {
    const card = noteTemplate.content.cloneNode(true);
    const article = card.querySelector(".note-card");
    const time = card.querySelector("time");
    const text = card.querySelector(".note-text");
    const saveButton = card.querySelector(".save-button");

    article.dataset.id = note.id;
    time.dateTime = note.date;
    time.textContent = formatDate(note.date);
    text.textContent = note.text;
    saveButton.classList.toggle("is-saved", note.saved);
    saveButton.setAttribute("aria-label", note.saved ? "取消收藏紀錄" : "收藏紀錄");
    saveButton.setAttribute("aria-pressed", String(note.saved));

    saveButton.addEventListener("click", () => {
      note.saved = !note.saved;
      saveNotes();
      renderNotes();
    });

    notesGrid.append(card);
  });
}

input.addEventListener("input", () => {
  characterCount.textContent = `${input.value.length} / 180`;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  notes.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    date,
    saved: false
  });

  saveNotes();
  input.value = "";
  characterCount.textContent = "0 / 180";
  activeFilter = "all";
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === "all");
  });
  renderNotes();
});

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });
    renderNotes();
  });
});

renderNotes();
