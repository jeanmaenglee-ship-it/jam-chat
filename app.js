// The anon key is safe to use in the browser.
const SUPABASE_URL = "https://japgemfcapzblenrkdpd.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImphcGdlbWZjYXB6YmxlbnJrZHBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxODA1NjQsImV4cCI6MjExMTc1NjU2NH0.Vwquh3XqVjtIzF-uniNY1C_njyasMg9ahUIPOwGoOtw";

const DEFAULT_THEME = {
  "chat-bg": "#ffffff",
  "sent-bg": "#e5e5e5",
  "sent-text": "#222222",
  "received-bg": "#f2f2f2",
  "received-text": "#222222",
};

const form = document.getElementById("message-form");
const input = document.getElementById("message-input");
const messages = document.getElementById("messages");
const who = document.getElementById("who");
const settings = document.getElementById("settings");
const settingsButton = document.getElementById("settings-button");
const colorInputs = settings.querySelectorAll("input[type=color]");

let currentUser = localStorage.getItem("jam-user");
let db = null;
let localChannel = null;
const shownIds = new Set();

function themeKey() {
  return "jam-theme-" + currentUser;
}

function loadTheme() {
  const saved = JSON.parse(localStorage.getItem(themeKey()) || "{}");
  return { ...DEFAULT_THEME, ...saved };
}

function applyTheme(theme) {
  for (const [name, value] of Object.entries(theme)) {
    document.documentElement.style.setProperty("--" + name, value);
  }
  colorInputs.forEach((el) => (el.value = theme[el.dataset.var]));
}

function addMessage(message) {
  if (message.id && shownIds.has(message.id)) return;
  if (message.id) shownIds.add(message.id);

  const el = document.createElement("div");
  el.className = "message " + (message.sender === currentUser ? "sent" : "received");
  el.textContent = message.content;

  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
}

async function connect() {
  if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data } = await db
      .from("messages")
      .select("id, sender, content, created_at")
      .order("created_at", { ascending: true })
      .limit(500);
    (data || []).forEach(addMessage);

    db.channel("jam-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) =>
        addMessage(payload.new)
      )
      .subscribe();
  } else if ("BroadcastChannel" in window) {
    localChannel = new BroadcastChannel("jam-chat");
    localChannel.onmessage = (event) => addMessage(event.data);
  }
}

async function sendMessage(content) {
  const message = { id: crypto.randomUUID(), sender: currentUser, content };
  addMessage(message);

  if (db) {
    const { error } = await db.from("messages").insert(message);
    if (error) console.error("Message failed to send:", error.message);
  } else if (localChannel) {
    localChannel.postMessage(message);
  }
}

function start() {
  who.hidden = true;
  messages.hidden = false;
  form.hidden = false;
  settingsButton.hidden = false;
  applyTheme(loadTheme());
  connect();
  input.focus();
}

who.addEventListener("click", (event) => {
  const user = event.target.dataset.user;
  if (!user) return;
  currentUser = user;
  localStorage.setItem("jam-user", user);
  start();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = input.value.trim();
  if (!content) return;

  sendMessage(content);
  input.value = "";
  input.focus();
});

settingsButton.addEventListener("click", () => settings.showModal());

colorInputs.forEach((el) => {
  el.addEventListener("input", () => {
    const theme = { ...loadTheme(), [el.dataset.var]: el.value };
    localStorage.setItem(themeKey(), JSON.stringify(theme));
    applyTheme(theme);
  });
});

document.getElementById("reset-theme").addEventListener("click", () => {
  localStorage.removeItem(themeKey());
  applyTheme(DEFAULT_THEME);
});

document.getElementById("switch-user").addEventListener("click", () => {
  localStorage.removeItem("jam-user");
  location.reload();
});

if (currentUser === "Jean" || currentUser === "Moses") start();
