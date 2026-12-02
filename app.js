const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const form = document.getElementById("message-form");
const input = document.getElementById("message-input");
const messages = document.getElementById("messages");

async function loadMessages() {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    return;
  }

  messages.innerHTML = "";

  data.forEach(msg => {
    const el = document.createElement("div");
    el.className = "message " +
      (msg.sender === "Jean" ? "sent" : "received");
    el.textContent = msg.content;
    messages.appendChild(el);
  });

  messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const content = input.value.trim();
  if (!content) return;

  const { error } = await supabase
    .from("messages")
    .insert([{ sender: "Jean", content }]);

  if (error) {
    alert("Couldn't send message. Check the console.");
    console.error(error);
    return;
  }

  input.value = "";
});

loadMessages();

supabase
  .channel("messages-live")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "messages" },
    loadMessages
  )
  .subscribe();
